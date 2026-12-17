#!/usr/bin/env node
// 檢查說明中心的文章內容（/docs-update 流程的「檢查」那一步，平常也可以單獨跑）
//
// 用法（在 repo 資料夾裡）：
//   node tools/check-content.js                       檢查公司網站上所有公開的文章
//   node tools/check-content.js --pages montage,blueprint   只列這幾篇的問題（其他篇照樣讀，連結檢查才準）
//   node tools/check-content.js --no-images           不檢查圖片尺寸（比較快）
//   node tools/check-content.js --site <網址>          內容從別的網站讀（預設公司網站）
//   node tools/check-content.js --from-repo           改讀 repo 裡的 data/*.js（測試用）
//   node tools/check-content.js --json                輸出 JSON（給其他程式用）
//
// 讀的是網站公開的 /content.js（不用登入，只有已公開的頁面）。草稿、英文待更新要在編輯後台看，見 .claude/skills/docs-update。
// 「錯誤」要改；「請確認」不一定是錯，看過再決定。有錯誤時結束代碼是 1。
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Model = require('../model.js');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 && args[i + 1] ? args[i + 1] : def; };
const has = (name) => args.includes(name);
const SITE = opt('--site', 'https://moonland-docs-vibe.moonshine-studio.net').replace(/\/+$/, '');
const ONLY = new Set(opt('--pages', '').split(',').map((x) => x.trim()).filter(Boolean));

// ---------- 規則 ----------
const CJK = '\\u3400-\\u9fff';
// 中文：平台的名稱是 Credit、Gem（2026-12-07 使用者決定，單數、和中文之間空一格）
const ZH_RULES = [
  { level: 'error', re: /點數|登月幣/, msg: '舊名稱：請改成 Credit、Gem', skip: (l) => /「(點數|登月幣)」/.test(l) },
  { level: 'error', re: new RegExp(`[${CJK}]\\s*\\b(Credits|Gems)\\b|\\b(Credits|Gems)\\b\\s*[${CJK}]`), msg: '中文裡要寫單數 Credit、Gem' },
  { level: 'warn', re: new RegExp(`[${CJK}](Credit|Gem)\\b|\\b(Credit|Gem)[${CJK}]`), msg: 'Credit、Gem 和中文之間要空一格' },
  // 文章直接寫現在的樣子，不寫「某日起取代／改名」這類歷程（使用者要求）
  { level: 'warn', re: /取代原本|已改名|已更名|改名為|更名為|\d{4}-\d{1,2}-\d{1,2}\s*(起|推出|新增|上線)|日起/, msg: '寫了取代／改名／日期歷程，確認是否要拿掉' },
  { level: 'warn', re: /TODO|待補|XXX|（補圖）|\?\?\?/, msg: '還有待補的記號' },
];
// 英文：Credits、Gems（複數）；以前叫 Points、Coins、Moon Coins
const EN_RULES = [
  { level: 'error', re: /\b(Points?|Moon ?Coins?|Coins?)\b/, msg: 'Old name: use Credits / Gems', skip: (l, id) => id === 'faq' },
  // 提示詞、歌詞範例（> 引用、``` 區塊）本來就可能是中文，不算
  { level: 'error', re: /[㐀-鿿]/, msg: '英文版裡有中文字', skip: (l, id, quoted) => quoted },
];
const SMALL_IMG = 320; // 原圖寬度小於這個，字通常看不清楚

// ---------- 讀內容 ----------
async function load() {
  const ctx = vm.createContext({});
  ctx.window = ctx;
  if (has('--from-repo')) {
    const dir = path.join(ROOT, 'data');
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'drafts.js');
    const order = ['media.js', 'snippets.js', ...files.filter((f) => !['media.js', 'snippets.js', 'sections.js'].includes(f)).sort(), 'sections.js'];
    for (const f of order) if (files.includes(f)) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
    return { MEDIA: ctx.MEDIA, ARTICLES: ctx.ARTICLES, SECTIONS: ctx.SECTIONS, ARTICLES_EN: ctx.ARTICLES_EN || {}, from: 'repo 裡的 data/*.js' };
  }
  const r = await fetch(`${SITE}/content.js`, { cache: 'no-store' });
  if (!r.ok) throw new Error(`讀不到 ${SITE}/content.js（${r.status}）`);
  const js = await r.text();
  vm.runInContext(js, ctx, { filename: 'content.js' });
  const rev = (js.match(/版本 (\d+)/) || [])[1];
  return { MEDIA: ctx.MEDIA, ARTICLES: ctx.ARTICLES, SECTIONS: ctx.SECTIONS, ARTICLES_EN: ctx.ARTICLES_EN || {}, from: `${SITE}/content.js${rev ? `（版本 ${rev}）` : ''}` };
}

// ---------- 圖片尺寸：只讀檔頭 ----------
function sizeOf(buf) {
  if (buf.length > 30 && buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP') {
    const kind = buf.toString('latin1', 12, 16);
    if (kind === 'VP8 ') return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
    if (kind === 'VP8L') { const b = buf.readUInt32LE(21); return [(b & 0x3fff) + 1, ((b >> 14) & 0x3fff) + 1]; }
    if (kind === 'VP8X') return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
  }
  if (buf[0] === 0x89 && buf.toString('latin1', 1, 4) === 'PNG') return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) { i++; continue; }
      const m = buf[i + 1];
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }
  return null;
}
async function imageSize(base, rel) {
  const url = `${base}/assets/media/${rel.split('/').map(encodeURIComponent).join('/')}`;
  const ext = rel.split('.').pop();
  const r = await fetch(url, { headers: { range: `bytes=0-${ext === 'jpg' ? 65535 : 63}` } });
  if (!r.ok) return { err: `讀不到（${r.status}）` };
  return { size: sizeOf(Buffer.from(await r.arrayBuffer())) };
}
async function pool(items, n, fn) {
  const out = new Array(items.length);
  let k = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (k < items.length) { const i = k++; out[i] = await fn(items[i]); } }));
  return out;
}

// ---------- 主程式 ----------
(async () => {
  const C = await load();
  const { pages } = Model.fromSite(C.ARTICLES, C.SECTIONS, {});
  const issues = [];
  const add = (level, id, where, msg, text) => { if (!ONLY.size || ONLY.has(id)) issues.push({ level, id, t: (pages[id] || C.ARTICLES[id] || {}).t || id, where, msg, text }); };

  const lines = (s) => String(s || '').replace(/\r/g, '').split('\n');
  // 每一行是不是在 > 引用或 ``` 區塊裡
  const quotedFlags = (s) => {
    let fence = false;
    return lines(s).map((l) => { const t = l.trim(); if (t.startsWith('```')) { fence = !fence; return true; } return fence || t.startsWith('>'); });
  };
  for (const [id, a] of Object.entries(C.ARTICLES)) {
    // 連結、媒體編號、錨點（和編輯後台存檔時的檢查一樣）
    for (const m of Model.checkBody(a.body, id, pages, C.MEDIA)) add('error', id, '中文', m);
    const zh = [['標題', a.t], ['說明', a.d], ...lines(a.body).map((l, i) => [`第 ${i + 1} 行`, l])];
    for (const [where, l] of zh) for (const r of ZH_RULES) if (l && r.re.test(l) && !(r.skip && r.skip(l, id))) add(r.level, id, where, r.msg, l);
    const en = C.ARTICLES_EN[id];
    if (!en) { add('warn', id, '英文', '沒有公開的英文版（英文讀者會看到中文）'); continue; }
    for (const m of Model.checkBody(en.body, id, pages, C.MEDIA)) add('error', id, '英文', m);
    const q = quotedFlags(en.body);
    const enLines = [['Title', en.t, false], ['Desc', en.d, false], ...lines(en.body).map((l, i) => [`EN 第 ${i + 1} 行`, l, q[i]])];
    for (const [where, l, quoted] of enLines) for (const r of EN_RULES) if (l && r.re.test(l) && !(r.skip && r.skip(l, id, quoted))) add(r.level, id, where, r.msg, l);
    // 中英文的圖片要一樣（英文版少了圖，通常是翻譯時漏掉）
    const nums = (s) => new Set([...String(s || '').matchAll(/\[(?:i|v|a|3d)\s+(\d+)/g)].map((m) => m[1]).concat([...String(s || '').matchAll(/\[yt\s+([^\s\]]+)/g)].map((m) => m[1])));
    const zhN = nums(a.body), enN = nums(en.body);
    const miss = [...zhN].filter((n) => !enN.has(n));
    if (miss.length) add('warn', id, '英文', `英文版少了這些媒體：${miss.join('、')}（中文改過、英文還沒跟上？）`);
  }

  // 圖片：太小、比例和登記的不同（比例不同會讓圖片載入前留錯位置）
  if (!has('--no-images') && !has('--from-repo')) {
    const used = new Map();
    for (const [id, a] of Object.entries(C.ARTICLES)) {
      if (ONLY.size && !ONLY.has(id)) continue;
      for (const m of String(a.body).matchAll(/\[i\s+(\d+)([^\]]*)\]/g)) if (C.MEDIA[m[1]] && !used.has(m[1])) used.set(m[1], { id, cap: m[2].trim() });
    }
    const list = [...used.entries()];
    const sizes = await pool(list, 8, ([n]) => imageSize(SITE, C.MEDIA[n][0]).catch((e) => ({ err: e.message })));
    list.forEach(([n, u], i) => {
      const s = sizes[i];
      const label = `[i ${n}] ${C.MEDIA[n][0]}${u.cap ? `「${u.cap}」` : ''}`;
      if (s.err) return add('error', u.id, '圖片', `${label} ${s.err}`);
      if (!s.size) return;
      const [w, h] = s.size;
      if (w < SMALL_IMG) add('warn', u.id, '圖片', `${label} 只有 ${w}×${h}，字可能太小看不清楚`);
      const ratio = C.MEDIA[n][1];
      if (ratio && Math.abs(w / h - ratio) / ratio > 0.03) add('warn', u.id, '圖片', `${label} 實際比例 ${(w / h).toFixed(3)}，登記的是 ${ratio}`);
    });
  }

  const errors = issues.filter((x) => x.level === 'error');
  const warns = issues.filter((x) => x.level === 'warn');
  if (has('--json')) {
    process.stdout.write(JSON.stringify({ from: C.from, pages: Object.keys(C.ARTICLES).length, errors, warns }, null, 2) + '\n');
  } else {
    console.log(`內容：${C.from}，${Object.keys(C.ARTICLES).length} 篇${ONLY.size ? `（只列 ${[...ONLY].join('、')}）` : ''}`);
    const show = (title, xs) => {
      if (!xs.length) return;
      console.log(`\n${title}（${xs.length}）`);
      let last = '';
      for (const x of xs) {
        if (x.id !== last) { console.log(`  ■ ${x.t}（#${x.id}）`); last = x.id; }
        console.log(`    - ${x.where}：${x.msg}${x.text ? `\n        ${x.text.trim().slice(0, 100)}` : ''}`);
      }
    };
    const byPage = (xs) => xs.sort((a, b) => a.id.localeCompare(b.id));
    show('錯誤，要改', byPage(errors));
    show('請確認', byPage(warns));
    console.log(errors.length || warns.length ? `\n共 ${errors.length} 個錯誤、${warns.length} 個請確認` : '\n沒有發現問題');
  }
  process.exitCode = errors.length ? 1 : 0;
})().catch((e) => { console.error(e.message); process.exitCode = 2; });
