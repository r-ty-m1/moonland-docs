// 把體驗帳號領取頁（trial-apps-script/page.html）寫進 trial-apps-script/Code.gs 的 PAGE_HTML（2026-12-02）
// 這樣使用者只要把 Code.gs 一個檔案貼進 Apps Script。logo 與登入說明圖會轉成 data: 網址放進頁面
// （放在 Google 的頁面裡、又要畫進「儲存成圖片」的 canvas，用外部網址的圖會畫不進去）。
//
// 用法：node tools/build-trial-page.js        → 改寫 Code.gs
//       node tools/build-trial-page.js --check → 只檢查 Code.gs 是不是最新的（server/test.js 會跑）
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const GS = path.join(ROOT, 'trial-apps-script', 'Code.gs');
const START = '// ===== PAGE_HTML 開始：由 tools/build-trial-page.js 從 trial-apps-script/page.html 產生，不要手動改 =====';
const END = '// ===== PAGE_HTML 結束 =====';

function dataUrl(rel, type) {
  return `data:${type};base64,${fs.readFileSync(path.join(ROOT, rel)).toString('base64')}`;
}

function build() {
  let html = fs.readFileSync(path.join(ROOT, 'trial-apps-script', 'page.html'), 'utf8').replace(/\r/g, '');
  html = html.replace(/<!--[\s\S]*?-->\n?/, '');   // 開頭的說明註解不放進頁面
  const parts = {
    __LOGO_W__: dataUrl('assets/logo-white.png', 'image/png'),
    __LOGO_D__: dataUrl('assets/logo-dark.png', 'image/png'),
    __GUIDE__: dataUrl('assets/trial-guide.webp', 'image/webp'),
  };
  for (const [k, v] of Object.entries(parts)) {
    if (!html.includes(k)) throw new Error(`page.html 找不到 ${k}`);
    html = html.split(k).join(v);
  }
  if (html.split('__COURSE__').length !== 2) throw new Error('page.html 的 __COURSE__ 要剛好一個（doGet 會換成網址上的課程代號）');
  return `${START}\nvar PAGE_HTML = ${JSON.stringify(html)};\n${END}`;
}

function current(gs) {
  const a = gs.indexOf(START), b = gs.indexOf(END);
  if (a >= 0 && b > a) return { a, b: b + END.length };
  // 第一次：取代舊的手寫 PAGE_HTML（var PAGE_HTML = … 到 </html>';）
  const m = /var PAGE_HTML = [\s\S]*?<\/html>';/.exec(gs);
  if (!m) throw new Error('Code.gs 找不到 PAGE_HTML');
  return { a: m.index, b: m.index + m[0].length };
}

const gs = fs.readFileSync(GS, 'utf8');
const block = build();
const { a, b } = current(gs);
if (process.argv.includes('--check')) {
  if (gs.slice(a, b) !== block) { console.error('Code.gs 的 PAGE_HTML 不是最新的：請執行 node tools/build-trial-page.js'); process.exit(1); }
  console.log('Code.gs 的領取頁是最新的');
} else {
  fs.writeFileSync(GS, gs.slice(0, a) + block + gs.slice(b));
  console.log(`已更新 Code.gs 的領取頁（${Math.round(block.length / 1024)} KB）`);
}
