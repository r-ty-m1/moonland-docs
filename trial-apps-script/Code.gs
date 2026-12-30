/**
 * @OnlyCurrentDoc
 * 上面這行讓程式只能讀寫「綁定的這一份」試算表，授權視窗就不會要求存取你所有的 Google 試算表。
 */
// moonland.ai 說明中心「體驗帳號專區」：發放一次性體驗帳號（2026-11-24）。
// 這份程式綁在「體驗帳號」試算表（和回饋試算表分開）。安裝步驟見同資料夾的 README.md。
// 改了這個檔案要在 Apps Script 重新「部署 → 管理部署作業 → 編輯 → 新版本」。
//
// 每個梯次一個分頁（選單「體驗帳號 → 新增梯次」建立），格式：
//   A1 單位      B1 神奕
//   A2 課程代號  B2 學員要輸入的代號（留空會自動產生）
//   A3 每日點數  B3 下拉選單
//   A4 使用開始  B4 2026/11/25 00:00（帳號可以使用的期間；2026-12-16 以前的分頁寫「開始」）
//   A5 使用結束  B5 2026/11/27 23:59:59（過了這個時間，隔天凌晨自動刪除分頁；只選日期會自動補 23:59:59）
//   A6 暫停發放  B6 勾選框
//   A7 （狀態：共幾組、已領幾組，自動）
//   D1 授課/使用單位、D2 申請組數、D3 課程開始、D4 課程結束、D5 提醒、D6 申請人信箱、D7 寄信紀錄（值在 E 欄；2026-12-16 起）
//     課程時間就是發放時間：課程開始才能領、課程結束就不能領；留空就照使用開始、使用結束。
//     已經領過的人，到使用結束之前都還看得到自己的帳號。
//   第 8 列是欄位名稱；第 9 列起 A 帳號（整串貼上會自動整理）、B 領取時間、C 領取者（瀏覽器代號）
//
// Google 表單（2026-12-16 起）：表單的回覆連結到這份試算表，有人送出申請就自動建立一個梯次分頁（見 onFormResponse），
// 帳號由管理員自己貼到 A9，貼好後按分頁上的「寄出課程代號」，把代號和領取方式寄給申請人（見 sendCourseMail）。
//
// 領取頁（2026-12-02 起）：打開這個網頁應用程式的網址（…/exec）就是學員領帳號的頁面，說明中心只放連結。
//   網址加 ?course=課程代號 會自動帶入代號。頁面在 PAGE_HTML，按「領取帳號」時呼叫 claimFromPage。
//   …/exec?ping=1 回傳 {"ok":true}，用來測試部署有沒有成功。
// 舊的說明中心領取頁送來：POST { action: 'claim', course, vid }（body 是 JSON，content-type 用 text/plain）
// 回覆：{ ok: true, account, points, start, end, again } 或 { error: 'notfound'|'notyet'|'paused'|'ended'|'empty'|'busy'|'bad' }（notyet 會附 start、ended 會附 end）

var ROW = { unit: 1, course: 2, points: 3, start: 4, end: 5, pause: 6, status: 7, head: 8, first: 9 };
var POINTS = ['3,000', '5,000', '6,000', '10,000', '20,000'];
// 右邊 D、E 欄的課程資訊（第幾列）
var SIDE = { target: 1, count: 2, start: 3, end: 4, note: 5, email: 6, mailed: 7 };
var SIDE_LABELS = ['授課/使用單位', '申請組數', '課程開始', '課程結束', '提醒', '申請人信箱', '寄信紀錄'];
// 領取頁的網址，寫在寄給申請人的信裡；和說明中心 config.js 的 trialScriptUrl 一樣（server/test.js 會檢查）
var CLAIM_URL = 'https://script.google.com/macros/s/AKfycbxvq7v0uwn2jZXMzt6H9mLpS8aePRU8qYipRu9t3gs6TImiFZl8KQn2UBSGwHz4r2C6/exec';
var DONE_HEAD = '已建立梯次';   // 表單回覆分頁最右邊自動加的一欄，記這筆回覆建立的課程代號
var LOG_SHEET = '紀錄';
var HELP_SHEET = '說明';
// 帳號代碼：英數字，中間至少一個 -（例 SY11241-GQUXDESD）
var CODE_RE = /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)+$/;
// 自動產生的課程代號不用容易看錯的 0 O 1 I L
var COURSE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

// ---------- 給說明中心 ----------
function doPost(e) {
  var body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json({ error: 'bad' }); }
  if (!body || body.action !== 'claim') return json({ error: 'bad' });
  var course = normCourse(body.course);
  var vid = typeof body.vid === 'string' ? body.vid.trim().slice(0, 40) : '';
  if (!course || !/^[\w-]{4,40}$/.test(vid)) return json({ error: 'bad' });
  // 程式出錯（例如授權不夠）時回傳原因，網頁會顯示出來；不然 Google 會回一頁錯誤網頁，網頁只能說「連線失敗」
  try {
    if (tooMany(vid)) return json({ error: 'busy' });
    return json(claim(course, vid, new Date()));
  } catch (err) {
    console.error(err);
    return json({ error: 'server', detail: String(err && err.message || err).slice(0, 200) });
  }
}

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.ping) return json({ ok: true, service: 'moonland trial accounts' });
  // 帶入網址上的課程代號（只留英數字），放進頁面時不會變成程式碼
  var course = String(p.course || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 20);
  return HtmlService.createHtmlOutput(PAGE_HTML.replace('__COURSE__', course))
    .setTitle('領取 moonland.ai 體驗帳號')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// 領取頁按「領取帳號」時呼叫（google.script.run），規則和 doPost 一樣
function claimFromPage(course, vid) {
  course = normCourse(course);
  vid = typeof vid === 'string' ? vid.trim().slice(0, 40) : '';
  if (!course) return { error: 'notfound' };
  if (!/^[\w-]{4,40}$/.test(vid)) return { error: 'bad' };
  try {
    if (tooMany(vid)) return { error: 'busy' };
    return claim(course, vid, new Date());
  } catch (err) {
    console.error(err);
    return { error: 'server', detail: String(err && err.message || err).slice(0, 200) };
  }
}

// ---------- 領取頁（學員看到的網頁） ----------
// 學員的瀏覽器會記住自己的代號（ml-vid）和領過的帳號（ml-trial），同一個瀏覽器再領會拿到同一組
// ===== PAGE_HTML 開始：由 tools/build-trial-page.js 從 trial-apps-script/page.html 產生，不要手動改 =====
var PAGE_HTML = "<!doctype html>\n<html lang=\"zh-Hant-TW\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><base target=\"_top\">\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700&family=Zilla+Slab:wght@700&family=JetBrains+Mono:wght@400;700&display=swap\">\n<style>\n:root {\n  --bg: #09090b; --surface: #18181b; --raised: #27272a;\n  --line: rgba(255, 255, 255, 0.1); --line-strong: rgba(255, 255, 255, 0.15);\n  --fg: #fafafa; --fg-2: #d4d4d8; --muted: #9f9fa9;\n  --brand: #00ff6a; --brand-ic: #4ade80; --accent: #4ade80; --accent-ink: #86efac;\n  --accent-soft: rgba(74, 222, 128, 0.1); --accent-line: rgba(74, 222, 128, 0.35);\n  --warn-soft: rgba(255, 185, 0, 0.12); --warn-ink: #ffc933; --warn-line: rgba(255, 185, 0, 0.4);\n  --logo-on-dark: inline-block; --logo-on-light: none;\n  --sans: 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', system-ui, sans-serif;\n  --display: 'Zilla Slab', 'Noto Serif TC', 'Songti TC', serif;\n  --mono: 'JetBrains Mono', ui-monospace, 'SFMono-Regular', Consolas, monospace;\n  color-scheme: dark;\n}\n@media (prefers-color-scheme: light) {\n  :root {\n    --bg: #f5f7f6; --surface: #ffffff; --raised: #f0f3f1;\n    --line: #e1e7e3; --line-strong: #cdd6d1;\n    --fg: #111613; --fg-2: #3b4641; --muted: #66726c;\n    --brand-ic: #00964a; --accent: #00803d; --accent-ink: #05592e;\n    --accent-soft: #e2f7ea; --accent-line: #9ddcb9;\n    --warn-soft: #fdf3df; --warn-ink: #7a4c06; --warn-line: #e8c27a;\n    --logo-on-dark: none; --logo-on-light: inline-block;\n    color-scheme: light;\n  }\n}\n* { box-sizing: border-box; }\nbody { margin: 0; background: var(--bg); color: var(--fg); font: 1rem/1.8 var(--sans); -webkit-font-smoothing: antialiased; }\na { color: var(--accent); text-underline-offset: 3px; }\n:focus-visible { outline: 2px solid var(--brand-ic); outline-offset: 2px; border-radius: 6px; }\n[hidden] { display: none !important; }\n.ic { width: 18px; height: 18px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; }\n.top { height: 60px; display: flex; align-items: center; gap: 12px; padding: 0 18px; background: var(--surface); border-bottom: 1px solid var(--line); }\n.top a { display: flex; align-items: center; gap: 12px; text-decoration: none; color: var(--muted); font-size: 0.875rem; }\n.logo { height: 21px; width: auto; }\n.logo-on-dark { display: var(--logo-on-dark); }\n.logo-on-light { display: var(--logo-on-light); }\n.top span { padding-left: 12px; border-left: 1px solid var(--line-strong); white-space: nowrap; }\nmain { max-width: 760px; margin: 0 auto; padding: 40px 20px 64px; }\n.cat-head { display: flex; align-items: center; gap: 16px; margin-bottom: 8px; }\n.cat-icon { width: 52px; height: 52px; border-radius: 16px; flex: none; display: grid; place-items: center; background: var(--accent-soft); color: var(--brand-ic); }\n.cat-icon .ic { width: 26px; height: 26px; }\nh1 { font-family: var(--display); font-weight: 700; font-size: clamp(1.7rem, 5vw, 2.4rem); line-height: 1.3; letter-spacing: .01em; margin: 0; }\n.lead { font-size: 1.0625rem; color: var(--fg-2); max-width: 40rem; margin: 14px 0 26px; }\nform { display: grid; gap: 12px; max-width: 40rem; }\nlabel { font-weight: 500; }\ninput { width: 100%; max-width: 16rem; font: inherit; font-family: var(--mono); font-size: 1.125rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--fg); padding: 10px 12px; border: 1px solid var(--line-strong); border-radius: 10px; background: var(--surface); }\ninput:focus { outline: none; border-color: var(--accent-line); box-shadow: 0 0 0 3px var(--accent-soft); }\n.err { margin: 0; color: var(--warn-ink); font-size: 0.875rem; }\n.err:empty { display: none; }\n.note { margin: 0; padding: 10px 14px; border: 1px solid var(--accent-line); border-radius: 10px; background: var(--accent-soft); color: var(--accent-ink); font-size: 0.9375rem; }\n.note:empty { display: none; }\n.card.flash { animation: flash 1.2s ease; }\n@keyframes flash { 0%, 40% { box-shadow: 0 0 0 4px var(--accent-line); } 100% { box-shadow: none; } }\n.submit { justify-self: start; display: inline-flex; align-items: center; gap: 6px; font: inherit; font-weight: 500; cursor: pointer; text-decoration: none; padding: 10px 22px; border: 0; border-radius: 10px; background: var(--brand); color: #04140a; }\n.submit:disabled { opacity: 0.6; cursor: default; }\n.submit .ic { width: 1rem; height: 1rem; }\n.card { display: grid; gap: 14px; max-width: 40rem; margin-top: 28px; padding: 22px; border: 1px solid var(--accent-line); border-radius: 14px; background: var(--accent-soft); }\n.k { font-weight: 500; }\n.k small { margin-left: 10px; font-weight: 400; color: var(--muted); font-size: 0.8125rem; }\n.acc { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }\n.acc code { font-family: var(--mono); font-size: 1.375rem; font-weight: 700; letter-spacing: 0.04em; color: var(--fg); padding: 8px 14px; border-radius: 10px; background: var(--bg); border: 1px solid var(--line); word-break: break-all; user-select: all; }\n.btn { display: inline-flex; align-items: center; gap: 6px; font: inherit; font-size: 0.9375rem; cursor: pointer; padding: 9px 14px; border-radius: 10px; border: 1px solid var(--accent-line); background: var(--bg); color: var(--accent-ink); }\n.btn.done { color: var(--brand-ic); }\n.meta { margin: 0; padding-left: 1.2em; color: var(--fg-2); line-height: 1.8; }\n.steps { display: grid; grid-template-columns: 1fr 13rem; gap: 18px; align-items: start; }\n.steps-l { display: grid; gap: 16px; justify-items: start; align-content: start; }\n.steps ol { margin: 0; padding-left: 1.3em; line-height: 1.9; color: var(--fg-2); }\n.steps img { width: 100%; height: auto; border-radius: 10px; }\n.callout { padding: 14px 18px; border: 1px solid var(--warn-line); border-radius: 14px; background: var(--warn-soft); color: var(--warn-ink); font-size: 0.9375rem; line-height: 1.75; }\n.shot { display: grid; gap: 10px; }\n.shot p { margin: 0; color: var(--fg-2); font-size: 0.9375rem; }\n.shot img { width: 100%; max-width: 30rem; border-radius: 12px; border: 1px solid var(--line); }\n.help { max-width: 40rem; margin-top: 36px; border: 1px solid var(--line-strong); border-radius: 14px; background: var(--surface); }\n.help summary { padding: 14px 18px; cursor: pointer; font-weight: 700; }\n.help dl { margin: 0; padding: 0 18px 8px; }\n.help dt { margin-top: 12px; font-weight: 700; font-size: 0.9375rem; }\n.help dd { margin: 4px 0 0; color: var(--fg-2); font-size: 0.9375rem; line-height: 1.75; }\n.help p { margin: 8px 18px 16px; font-size: 0.875rem; color: var(--muted); }\n.help a, .foot a { color: var(--accent); }\n.err.big { padding: 10px 14px; border: 1px solid var(--warn-line); border-radius: 10px; background: var(--warn-soft); line-height: 1.75; }\n.foot { margin-top: 48px; color: var(--muted); font-size: 0.8125rem; }\n@media (max-width: 620px) {\n  main { padding-top: 28px; }\n  .steps { grid-template-columns: 1fr; }\n  .steps img { max-width: 15rem; }\n  .acc code { font-size: 1.125rem; }\n  .submit { justify-self: stretch; justify-content: center; }\n}\n</style></head><body>\n<header class=\"top\"><a href=\"https://docs.moonland.ai/\" target=\"_blank\" rel=\"noopener\">\n  <img class=\"logo logo-on-dark\" src=\"data:image/png;base64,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\" alt=\"moonland.ai\" width=\"952\" height=\"118\">\n  <img class=\"logo logo-on-light\" src=\"data:image/png;base64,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\" alt=\"moonland.ai\" width=\"952\" height=\"118\">\n  <span>說明中心</span></a></header>\n<main>\n  <div class=\"cat-head\"><span class=\"cat-icon\"><svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M16.555 3.843l3.602 3.602a2.877 2.877 0 0 1 0 4.069l-2.643 2.643a2.877 2.877 0 0 1 -4.069 0l-.301 -.301l-6.558 6.558a2 2 0 0 1 -1.239 .578l-.175 .008h-1.172a1 1 0 0 1 -.993 -.883l-.007 -.117v-1.172a2 2 0 0 1 .467 -1.284l.119 -.13l.414 -.414h2v-2h2v-2l2.144 -2.144l-.301 -.301a2.877 2.877 0 0 1 0 -4.069l2.643 -2.643a2.877 2.877 0 0 1 4.069 0z M15 9h.01\"/></svg></span><h1>領取體驗帳號</h1></div>\n  <p class=\"lead\">輸入課程上拿到的課程代號，就能領到一組 moonland.ai 一次性體驗帳號。</p>\n  <form id=\"f\" novalidate>\n    <label for=\"c\">課程代號</label>\n    <input id=\"c\" maxlength=\"20\" autocomplete=\"off\" autocapitalize=\"characters\" spellcheck=\"false\" placeholder=\"例如：K7M2QX\" value=\"__COURSE__\">\n    <p class=\"err\" id=\"err\" role=\"alert\"></p>\n    <p class=\"note\" id=\"note\" role=\"status\"></p>\n    <button class=\"submit\" id=\"go\" type=\"submit\">領取帳號</button>\n  </form>\n  <div id=\"out\"></div>\n  <details class=\"help\" id=\"help\">\n    <summary>領取時遇到問題？</summary>\n    <dl>\n      <dt>按「領取帳號」後顯示「連線失敗」、一直轉圈，或頁面打不開</dt>\n      <dd>瀏覽器同時登入了好幾個 Google 帳號時，這一頁常會出錯。請改用<b>無痕視窗</b>打開這一頁（Chrome 按 Ctrl+Shift+N，Mac 按 ⌘+Shift+N），或用手機打開。</dd>\n      <dt>無痕視窗也打不開</dt>\n      <dd>有些學校、公司的網路會擋 Google 的服務。請換成手機網路再試一次。</dd>\n      <dt>「找不到這個課程代號」</dt>\n      <dd>再對一次代號，小心 0 和 O、1 和 I 這類容易看錯的字。大小寫不用管。</dd>\n      <dt>「這個課程從 ○/○ ○○:○○ 開始發放」</dt>\n      <dd>還沒到開放時間，到了上面寫的時間再領。</dd>\n      <dt>「已經結束發放」「目前暫停發放」「帳號已經發完了」</dt>\n      <dd>請洽提供課程代號的單位。</dd>\n      <dt>「嘗試太多次了」</dt>\n      <dd>短時間內輸入錯太多次，等幾分鐘再試。</dd>\n      <dt>按「複製帳號」沒反應</dt>\n      <dd>直接用滑鼠（手機長按）選取帳號文字，再複製。</dd>\n      <dt>換了瀏覽器、用了無痕視窗，或清除過瀏覽紀錄</dt>\n      <dd>會被當成新的人，又領到一組新帳號。之前領過的話，請回到原本的瀏覽器使用原本那組，不要重複領取，以免占用其他人的名額。</dd>\n    </dl>\n    <p>完整說明：<a href=\"https://docs.moonland.ai/#trial-login\" target=\"_blank\" rel=\"noopener\">體驗帳號：領取、登入與使用規範</a></p>\n  </details>\n  <p class=\"foot\">使用教學請看 <a href=\"https://docs.moonland.ai/\" target=\"_blank\" rel=\"noopener\">moonland.ai 說明中心</a>。</p>\n</main>\n<script>\nvar GUIDE = 'data:image/webp;base64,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';\nvar IC = {\n  copy: 'M7 7m0 2.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667z M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1',\n  image: 'M15 8h.01 M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12z M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5 M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3',\n  ext: 'M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6 M11 13l9 -9 M15 4h5v5'\n};\nfunction ic(n) { return '<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"' + IC[n] + '\"/></svg>'; }\nvar ERR = {\n  notfound: '找不到這個課程代號，請確認有沒有打錯。', paused: '這個課程目前暫停發放，請洽講師。',\n  ended: '這個課程已結束，無法領取帳號。', empty: '這個課程的帳號已經發完了，請洽講師。',\n  busy: '嘗試太多次了，請過幾分鐘再試。', bad: '送出的資料不正確，請重新整理頁面再試一次。', server: '體驗帳號系統出了問題，請洽講師。'\n};\nfunction ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }\n// 瀏覽器代號：同一個瀏覽器再領會拿回同一組（換瀏覽器、無痕視窗會被當成新的人）\nfunction vid() { var v = ls('ml-vid'); if (!v || !/^[\\w-]{4,40}$/.test(v)) { v = 'v-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10); ls('ml-vid', v); } return v; }\nfunction saved() { try { var n = Date.now(); return (JSON.parse(ls('ml-trial') || '[]') || []).filter(function (x) { return x && x.account && new Date(x.end).getTime() > n; }); } catch (e) { return []; } }\nfunction keep(r) { var l = saved().filter(function (x) { return x.course !== r.course; }); l.unshift(r); ls('ml-trial', JSON.stringify(l.slice(0, 5))); }\nfunction esc(s) { return String(s == null ? '' : s).replace(/[&<>\"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;' }[c]; }); }\nfunction p2(n) { return (n < 10 ? '0' : '') + n; }\nfunction tm(s) { var d = new Date(s); return isNaN(d) ? '' : d.getFullYear() + '/' + p2(d.getMonth() + 1) + '/' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); }\nfunction pts(p) { return Number(String(p).replace(/,/g, '')).toLocaleString('en-US'); }\nvar CARDS = [];\nfunction card(r, i) {\n  return '<section class=\"card\" data-i=\"' + i + '\"><div class=\"k\">你的體驗帳號<small>課程代號 ' + esc(r.course) + '</small></div>' +\n    '<div class=\"acc\"><code>' + esc(r.account) + '</code><button class=\"btn\" type=\"button\" data-copy=\"' + esc(r.account) + '\">' + ic('copy') + '<span>複製帳號</span></button></div>' +\n    '<ul class=\"meta\">' + (r.points ? '<li>每日 ' + pts(r.points) + ' Credit（每日 Credit 不累加，00:00 刷新）</li>' : '') + '<li>可以使用：' + tm(r.start) + ' ～ ' + tm(r.end) + '</li></ul>' +\n    '<a class=\"submit\" href=\"https://moonland.ai/\" target=\"_blank\" rel=\"noopener\">前往 moonland.ai 登入' + ic('ext') + '</a>' +\n    '<div class=\"steps\"><div class=\"steps-l\"><ol><li>按「複製帳號」，再按「前往 moonland.ai 登入」。</li><li>在登入畫面選「一次性體驗帳號登入」。</li><li>貼上帳號，登入。</li></ol>' +\n    '<button class=\"btn\" type=\"button\" data-shot=\"' + i + '\">' + ic('image') + '<span>儲存成圖片</span></button></div>' +\n    '<img src=\"' + GUIDE + '\" width=\"564\" height=\"723\" alt=\"登入畫面：選「一次性體驗帳號登入」\"></div>' +\n    '<div class=\"shot\" hidden></div>' +\n    '<div class=\"callout\">一組帳號同時只能一個人使用：別人用同一組登入，會把你登出。請不要把帳號給別人。</div></section>';\n}\nfunction show(list) { CARDS = list; document.getElementById('out').innerHTML = list.map(card).join(''); }\n// 同一個瀏覽器再領同一個課程：還是原本那一組（2026-12-02 使用者回報按了沒反應，其實是同一張卡片又顯示一次）\nfunction showAgain(r) {\n  show([r]);\n  document.getElementById('note').textContent = '已領取過「' + r.course + '」的帳號，請使用下面的帳號登入。';\n  var el = document.querySelector('.card');\n  if (el) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }\n}\n\n// 複製：沙盒裡的頁面有時不能用剪貼簿，就改用舊方法，再不行請學員自己選取\nfunction copy(t, b) {\n  var label = b.querySelector('span');\n  function ok() { label.textContent = '已複製'; b.classList.add('done'); setTimeout(function () { label.textContent = '複製帳號'; b.classList.remove('done'); }, 1500); }\n  function old() { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy') ? ok() : (label.textContent = '請手動選取帳號複製'); } catch (e) { label.textContent = '請手動選取帳號複製'; } a.remove(); }\n  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, old); else old();\n}\n\n// 儲存成圖片：把帳號卡片畫成 PNG（和說明中心一樣的排版），手機用分享選單、電腦下載；\n// 這個頁面放在 Google 的框架裡，有些瀏覽器會擋下載，所以也把圖片顯示在下方，可以右鍵（手機長按）另存\nfunction draw(r) {\n  var cs = getComputedStyle(document.documentElement);\n  function v(n, d) { return cs.getPropertyValue(n).trim() || d; }\n  var col = { bg: getComputedStyle(document.body).backgroundColor || '#fff', fg: v('--fg', '#111'), fg2: v('--fg-2', '#333'), muted: v('--muted', '#777'),\n    soft: v('--accent-soft', '#e8f8ef'), line: v('--accent-line', '#7fd3a5'), box: v('--line', '#ddd'),\n    warnSoft: v('--warn-soft', '#fff6dd'), warnLine: v('--warn-line', '#e8c66a'), warnInk: v('--warn-ink', '#7a5300') };\n  var sans = getComputedStyle(document.body).fontFamily || 'sans-serif', mono = v('--mono', 'monospace');\n  function atMost(p, ms) { return Promise.race([Promise.resolve(p).catch(function () {}), new Promise(function (res) { setTimeout(res, ms); })]); }\n  var img = new Image();\n  img.src = GUIDE;\n  return atMost(document.fonts ? document.fonts.ready : null, 1500).then(function () {\n    return atMost(img.decode ? img.decode() : new Promise(function (res) { img.onload = img.onerror = res; }), 3000);\n  }).then(function () {\n    var W = 680, P = 32, S = 2, IMGW = 200, IMGH = img.naturalWidth ? Math.round(IMGW * img.naturalHeight / img.naturalWidth) : 0;\n    var c = document.createElement('canvas'), g = c.getContext('2d');\n    function wrap(text, maxW) {\n      var lines = [], line = '', parts = String(text).match(/[⺀-鿿豈-﫿＀-￯]|[^\\s⺀-鿿豈-﫿＀-￯]+\\s*|\\s+/g) || [];\n      parts.forEach(function (t) {\n        if (line && !/^[，。、；：！？）」』〉》,.;:!?)]/.test(t) && g.measureText(line + t).width > maxW) { lines.push(line.replace(/\\s+$/, '')); line = t.replace(/^\\s+/, ''); } else line += t;\n      });\n      if (line) lines.push(line);\n      return lines;\n    }\n    function rr(x, y, w, h, rad) { g.beginPath(); g.moveTo(x + rad, y); g.arcTo(x + w, y, x + w, y + h, rad); g.arcTo(x + w, y + h, x, y + h, rad); g.arcTo(x, y + h, x, y, rad); g.arcTo(x, y, x + w, y, rad); g.closePath(); }\n    function layout(paint) {\n      var y = P;\n      function text(t, x, yy, font, color) { g.font = font; if (paint) { g.fillStyle = color; g.fillText(t, x, yy); } return g.measureText(t).width; }\n      g.textBaseline = 'top';\n      var tw = text('你的體驗帳號', P, y, '600 20px ' + sans, col.fg);\n      text('課程代號 ' + r.course, P + tw + 12, y + 5, '400 14px ' + sans, col.muted);\n      y += 40;\n      g.font = '700 30px ' + mono;\n      var aw = g.measureText(r.account).width + 40;\n      if (paint) { rr(P, y, aw, 60, 12); g.fillStyle = col.bg; g.fill(); g.strokeStyle = col.box; g.lineWidth = 1; g.stroke(); }\n      text(r.account, P + 20, y + 15, '700 30px ' + mono, col.fg);\n      y += 80;\n      var bullets = [];\n      if (r.points) bullets.push('每日 ' + pts(r.points) + ' Credit（每日 Credit 不累加，00:00 刷新）');\n      bullets.push('可以使用：' + tm(r.start) + ' ～ ' + tm(r.end));\n      bullets.forEach(function (b) {\n        g.font = '400 16px ' + sans;\n        wrap(b, W - 2 * P - 18).forEach(function (l, i) { if (i === 0) text('•', P, y, '400 16px ' + sans, col.fg2); text(l, P + 18, y, '400 16px ' + sans, col.fg2); y += 28; });\n      });\n      y += 14;\n      var top = y, colW = W - 2 * P - (IMGH ? IMGW + 24 : 0);\n      ['按「複製帳號」，再按「前往 moonland.ai 登入」。', '在登入畫面選「一次性體驗帳號登入」。', '貼上帳號，登入。'].forEach(function (st, n) {\n        g.font = '400 16px ' + sans;\n        wrap(st, colW - 24).forEach(function (l, i) { if (i === 0) text((n + 1) + '.', P, y, '400 16px ' + sans, col.fg2); text(l, P + 24, y, '400 16px ' + sans, col.fg2); y += 28; });\n      });\n      y += 10;\n      text('登入網址：moonland.ai', P, y, '600 16px ' + sans, col.fg);\n      y += 28;\n      if (IMGH) {\n        if (paint) { g.save(); rr(W - P - IMGW, top, IMGW, IMGH, 10); g.clip(); g.drawImage(img, W - P - IMGW, top, IMGW, IMGH); g.restore(); }\n        y = Math.max(y, top + IMGH);\n      }\n      y += 20;\n      g.font = '500 15px ' + sans;\n      var warn = wrap('一組帳號同時只能一個人使用：別人用同一組登入，會把你登出。請不要把帳號給別人。', W - 2 * P - 36), wh = warn.length * 26 + 28;\n      if (paint) { rr(P, y, W - 2 * P, wh, 12); g.fillStyle = col.warnSoft; g.fill(); g.strokeStyle = col.warnLine; g.stroke(); }\n      warn.forEach(function (l, i) { text(l, P + 18, y + 14 + i * 26, '500 15px ' + sans, col.warnInk); });\n      y += wh + 16;\n      text('moonland.ai 說明中心', P, y, '400 13px ' + sans, col.muted);\n      return y + 18 + P - 8;\n    }\n    var H = layout(false);\n    c.width = W * S; c.height = H * S;\n    g = c.getContext('2d'); g.scale(S, S);\n    g.fillStyle = col.bg; g.fillRect(0, 0, W, H);\n    rr(0.5, 0.5, W - 1, H - 1, 16); g.fillStyle = col.soft; g.fill(); g.strokeStyle = col.line; g.lineWidth = 1; g.stroke();\n    layout(true);\n    return new Promise(function (res, rej) { c.toBlob(function (b) { b ? res(b) : rej(new Error('toBlob')); }, 'image/png'); });\n  });\n}\nfunction saveShot(b) {\n  var label = b.querySelector('span'), sec = b.closest('.card'), r = CARDS[+b.getAttribute('data-shot')], box = sec.querySelector('.shot');\n  function done(t) { label.textContent = t; setTimeout(function () { label.textContent = '儲存成圖片'; }, 1800); }\n  label.textContent = '製作中…';\n  draw(r).then(function (blob) {\n    var name = 'moonland-' + r.account + '.png', url = URL.createObjectURL(blob);\n    box.innerHTML = '<p>沒有開始下載的話：在下面的圖片上按右鍵選「另存圖片」（手機長按圖片儲存）。</p><img alt=\"體驗帳號圖片\" src=\"' + url + '\">';\n    box.hidden = false;\n    var file = typeof File === 'function' ? new File([blob], name, { type: 'image/png' }) : null;\n    var touch = window.matchMedia && matchMedia('(pointer: coarse)').matches;\n    if (file && touch && navigator.canShare && navigator.canShare({ files: [file] })) {\n      return navigator.share({ files: [file] }).then(function () { done('已儲存'); }, function () { done('儲存成圖片'); });\n    }\n    try { var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); } catch (e) {}\n    done('已製作');\n  }).catch(function () { done('儲存失敗'); });\n}\n\ndocument.addEventListener('click', function (e) {\n  var b = e.target.closest && e.target.closest('[data-copy]');\n  if (b) { copy(b.getAttribute('data-copy'), b); return; }\n  var s = e.target.closest && e.target.closest('[data-shot]');\n  if (s) saveShot(s);\n});\nfunction connFail(err, waiting) {\n  err.className = 'err big';\n  err.innerHTML = (waiting ? '等了很久還沒有回應。' : '連線失敗，沒有領到帳號。') +\n    '<br>瀏覽器同時登入好幾個 Google 帳號時常會這樣：請改用<b>無痕視窗</b>（Chrome 按 Ctrl+Shift+N）或手機打開這一頁，再領一次。' +\n    '<br>還是不行的話，可能是網路擋了 Google 的服務，請換成手機網路再試。';\n  var h = document.getElementById('help'); if (h) h.open = true;\n}\ndocument.getElementById('f').addEventListener('submit', function (e) {\n  e.preventDefault();\n  var c = document.getElementById('c').value.replace(/[^A-Za-z0-9]/g, '').toUpperCase(), err = document.getElementById('err'), go = document.getElementById('go');\n  err.textContent = ''; document.getElementById('note').textContent = '';\n  if (!c) { err.textContent = '請輸入課程代號。'; return; }\n  var have = saved().filter(function (x) { return x.course === c; })[0];\n  if (have) { showAgain(have); return; }\n  go.disabled = true; go.textContent = '領取中…';\n  err.className = 'err';\n  // 多個 Google 帳號同時登入時，Google 的連線常常失敗或一直沒有回應：20 秒沒回應就先顯示解法\n  var done = false, slow = setTimeout(function () { if (!done) connFail(err, true); }, 20000);\n  google.script.run.withSuccessHandler(function (r) {\n    done = true; clearTimeout(slow);\n    go.disabled = false; go.textContent = '領取帳號'; err.className = 'err'; err.textContent = '';\n    if (r && r.ok) { r.course = c; keep(r); if (r.again) showAgain(r); else show([r]); return; }\n    if (r && r.error === 'notyet') {\n      var d = new Date(r.start);\n      err.textContent = isNaN(d) ? '這個課程還沒開始發放，請在上課時再試一次。' : '這個課程從 ' + (d.getMonth() + 1) + '/' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()) + ' 開始發放。';\n      return;\n    }\n    if (r && r.error === 'ended' && r.end && !isNaN(new Date(r.end))) {\n      err.className = 'err big';\n      err.textContent = '這個課程已在 ' + tm(r.end) + ' 結束，無法領取帳號。';\n      return;\n    }\n    err.textContent = (ERR[r && r.error] || ERR.server) + (r && r.error === 'server' && r.detail ? '（' + r.detail + '）' : '');\n  }).withFailureHandler(function () {\n    done = true; clearTimeout(slow);\n    go.disabled = false; go.textContent = '領取帳號';\n    connFail(err, false);\n  }).claimFromPage(c, vid());\n});\nshow(saved());\n</script></body></html>\n";
// ===== PAGE_HTML 結束 =====

// 領一組帳號。同一個瀏覽器（vid）在同一梯次只會拿到同一組
function claim(course, vid, now) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return { error: 'busy' };
  try {
    var sh = findBatch(course);
    // 已經結束、分頁也刪掉了的課程：從「紀錄」查得到，一樣說課程已結束（2026-12-16）
    if (!sh) { var old = endedCourse(course); return old ? { error: 'ended', end: iso(old.end) } : { error: 'notfound' }; }
    var info = readBatch(sh);
    if (!info.end || now > info.end) return { error: 'ended', end: iso(info.claimEnd) };
    // 課程開始才能領（2026-11-24、2026-12-16 使用者要求），回傳開始時間讓網頁顯示「這個課程從 … 開始發放」
    if (!info.claimStart || now < info.claimStart) return { error: 'notyet', start: iso(info.claimStart) };
    var last = sh.getLastRow();
    var rows = last < ROW.first ? [] : sh.getRange(ROW.first, 1, last - ROW.first + 1, 3).getValues();
    var base = { ok: true, points: info.points, start: iso(info.start), end: iso(info.end) };
    for (var i = 0; i < rows.length; i++) {
      if (rows[i][0] && String(rows[i][2]) === vid) { base.account = String(rows[i][0]); base.again = true; return base; }
    }
    // 課程結束就不再發新的帳號；上面已經領過的人，使用期間內還是拿得回自己那組
    if (now > info.claimEnd) return { error: 'ended', end: iso(info.claimEnd) };
    if (info.paused) return { error: 'paused' };
    for (var j = 0; j < rows.length; j++) {
      if (rows[j][0] && !rows[j][1]) {
        sh.getRange(ROW.first + j, 2, 1, 2).setValues([[now, vid]]);
        SpreadsheetApp.flush();
        updateStatus(sh);
        base.account = String(rows[j][0]);
        return base;
      }
    }
    return { error: 'empty' };
  } finally {
    lock.releaseLock();
  }
}

// 簡單的防洗版：同一個瀏覽器 10 分鐘內最多試 20 次（猜課程代號也算）
function tooMany(vid) {
  var cache = CacheService.getScriptCache();
  var key = 'c-' + vid;
  var n = Number(cache.get(key) || 0) + 1;
  cache.put(key, String(n), 600);
  return n > 20;
}

// ---------- 試算表操作 ----------
// 打開（或重新整理）試算表時，順便把每個梯次的狀態更新成現在的時間（2026-12-01 使用者回報：時間到了狀態還停在「還沒開始」）
function onOpen() {
  SpreadsheetApp.getUi().createMenu('體驗帳號')
    .addItem('新增梯次', 'newBatch')
    .addItem('把選取的表單回覆建立成梯次', 'batchFromSelection')
    .addItem('整理這個分頁的帳號', 'tidyCurrent')
    .addItem('寄出課程代號給申請人', 'sendCourseMail')
    .addItem('更新所有梯次的狀態', 'refreshStatuses')
    .addSeparator()
    .addItem('現在清除已結束的梯次', 'cleanupNow')
    .addItem('開啟自動執行：表單、清除、狀態（只要做一次）', 'installCleanup')
    .addToUi();
  try { refreshStatuses(); } catch (e) { console.error(e); }
}

// 第 7 列的狀態只在改動試算表時更新，時間到了不會自己變：
// 打開試算表時、每小時（installCleanup 設定的自動執行）各更新一次
function refreshStatuses() {
  batches().forEach(function (sh) { updateStatus(sh); });
}

function newBatch() {
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  var end = new Date(today.getTime());
  end.setDate(end.getDate() + 2);
  end.setHours(23, 59, 59, 0);
  var sh = makeBatch({ points: '5,000', start: today, end: end });
  sh.getRange(ROW.unit, 2).activate();
  SpreadsheetApp.getActiveSpreadsheet().toast('填好單位、點數與日期，再把帳號整串貼到 A9。', '新增梯次', 8);
}

// 建立一個梯次分頁並填好資料。f：unit、points、start、end、target、count、courseStart、courseEnd、note、email（都可以不給）
function makeBatch(f) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var code = newCourseCode();
  var name = '新梯次';
  for (var n = 2; ss.getSheetByName(name); n++) name = '新梯次 (' + n + ')';
  var sh = ss.insertSheet(name, 0);
  var v = function (x) { return x == null ? '' : x; };
  sh.getRange(ROW.start, 2, 2, 1).setNumberFormat('yyyy/mm/dd hh:mm:ss');
  sh.getRange(SIDE.start, 5, 2, 1).setNumberFormat('yyyy/mm/dd hh:mm:ss');
  sh.getRange(1, 1, 7, 2).setValues([
    ['單位', plain(f.unit)],
    ['課程代號', code],
    ['每日點數', v(f.points)],
    ['使用開始', v(f.start)],
    ['使用結束', v(f.end)],
    ['暫停發放', false],
    ['狀態', ''],
  ]);
  sh.getRange(1, 4, SIDE_LABELS.length, 2).setValues([
    [SIDE_LABELS[0], plain(f.target)],
    [SIDE_LABELS[1], v(f.count)],
    [SIDE_LABELS[2], v(f.courseStart)],
    [SIDE_LABELS[3], v(f.courseEnd)],
    [SIDE_LABELS[4], v(f.note)],
    [SIDE_LABELS[5], plain(f.email)],
    [SIDE_LABELS[6], ''],
  ]);
  sh.getRange(ROW.head, 1, 1, 3).setValues([['帳號（整串貼在下面）', '領取時間（自動）', '領取者（自動）']]);
  sh.getRange(1, 1, 7, 1).setFontWeight('bold').setBackground('#e0f7fa');
  sh.getRange(1, 4, SIDE_LABELS.length, 1).setFontWeight('bold').setBackground('#e0f7fa');
  sh.getRange(SIDE.note, 5).setFontColor('#c62828').setWrap(true);
  sh.getRange(ROW.head, 1, 1, 3).setFontWeight('bold').setBackground('#4dd0e1');
  sh.getRange(ROW.points, 2).setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(POINTS, true).setAllowInvalid(true)
    .setHelpText('從選單挑，或直接輸入其他點數').build());
  sh.getRange(ROW.start, 2, 2, 1)
    .setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false)
      .setHelpText('帳號可以使用的期間。雙擊選日期就好：開始自動是 00:00:00，結束自動是 23:59:59。要其他時間再自己打，例如 2026/11/27 18:00').build());
  sh.getRange(SIDE.start, 5, 2, 1)
    .setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false)
      .setHelpText('學員可以領帳號的時間：課程開始才能領，課程結束就不能領。留空就照左邊的使用開始、使用結束').build());
  sh.getRange(ROW.pause, 2).insertCheckboxes();
  sh.getRange(ROW.first, 2, 500, 1).setNumberFormat('yyyy/mm/dd hh:mm');
  sh.setColumnWidth(1, 220);
  sh.setColumnWidth(2, 190);
  sh.setColumnWidth(3, 120);
  sh.setColumnWidth(4, 90);
  sh.setColumnWidth(5, 260);
  sh.setFrozenRows(ROW.head);
  addSendButton(sh);
  renameBatch(sh);
  updateStatus(sh);
  return sh;
}

// 外面送來的文字（表單回覆）放進儲存格時，開頭是 = + - @ 的不能被當成公式
function plain(v) {
  var s = String(v == null ? '' : v).trim();
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

// ---------- Google 表單 → 梯次 ----------
// 表單回覆連結到這份試算表後，有人送出就自動執行（installCleanup 設定）
function onFormResponse(e) {
  if (!e || !e.range) return;
  batchFromRow(e.range.getSheet(), e.range.getRow());
}

// 選單：在表單回覆分頁選幾列，手動建立梯次（開啟自動執行以前就收到的回覆，或自動沒成功時用）
function batchFromSelection() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getActiveSheet(), range = sh.getActiveRange();
  var made = [], skipped = 0;
  if (range && !isBatch(sh)) {
    for (var r = Math.max(2, range.getRow()); r <= Math.min(range.getLastRow(), sh.getLastRow()); r++) {
      var code = batchFromRow(sh, r);
      if (code) made.push(code); else skipped++;
    }
  }
  ss.toast(made.length ? '已建立 ' + made.length + ' 個梯次' + (skipped ? '；略過 ' + skipped + ' 列（已經建立過，或看不懂欄位）' : '') + '。'
    : '沒有建立梯次：請切到表單回覆的分頁，選取還沒建立過的那一列。', '表單回覆', 8);
}

// ---------- 寄課程代號給申請人 ----------
// 分頁上的「寄出課程代號」按鈕（或選單）。先檢查、再跳視窗確認，按「是」才寄；寄件人是按按鈕的那個 Google 帳號
function sendCourseMail() {
  var ui = SpreadsheetApp.getUi();   // 一定要放第一行：領取頁的人就算想辦法呼叫這個函式，也會在這裡出錯，不會寄信
  var sh = SpreadsheetApp.getActiveSheet();
  if (!isBatch(sh)) { ui.alert('寄出課程代號', '請先切到要寄的梯次分頁。', ui.ButtonSet.OK); return; }
  // 舊的分頁沒有信箱那兩列和按鈕，補上
  var labels = sh.getRange(SIDE.email, 4, 2, 1);
  labels.setValues([[SIDE_LABELS[5]], [SIDE_LABELS[6]]]);
  labels.setFontWeight('bold').setBackground('#e0f7fa');
  addSendButton(sh);
  var info = readBatch(sh), last = sh.getLastRow(), now = new Date();
  var total = last < ROW.first ? 0 : sh.getRange(ROW.first, 1, last - ROW.first + 1, 1).getValues().filter(function (r) { return r[0]; }).length;
  var stop = [], warn = [];
  if (!info.mail.text) stop.push('還沒有申請人信箱，請填在 E6。');
  else if (!info.mail.ok) stop.push('申請人信箱（E6）格式不對：' + info.mail.text);
  if (!total) stop.push('還沒有帳號，請先把帳號貼到 A9。');
  if (!info.course) stop.push('沒有課程代號（B2）。');
  else if (batches().filter(function (o) { return normCourse(o.getRange(ROW.course, 2).getValue()) === info.course; }).length > 1) stop.push('課程代號和其他分頁重複，請換一個（B2）。');
  if (!info.start || !info.end || !info.claimStart || !info.claimEnd) stop.push('使用開始、使用結束還沒填好。');
  else if (info.claimEnd <= info.claimStart || info.end <= info.start) stop.push('結束時間比開始時間早，請先改好。');
  else if (now > info.claimEnd) stop.push('課程已經結束，收到代號也不能領取。');
  if (stop.length) { ui.alert('還不能寄出', stop.join('\n'), ui.ButtonSet.OK); return; }
  if (info.mailed) warn.push('已經寄過了：' + info.mailed);
  if (info.count && total < info.count) warn.push('帳號只有 ' + total + ' 組，申請的是 ' + info.count + ' 組');
  if (info.paused) warn.push('目前勾了「暫停發放」，收到代號也不能領取');
  if (info.note) warn.push('提醒欄還有：' + info.note);
  var sig = mailSignature();
  if (!sig) warn.push('沒有讀到寄件人的 Gmail 簽名，信的最後不會有簽名（Apps Script 要在「服務」加上 Gmail API，Gmail 也要設好簽名）');
  var mail = courseMail(info, total, sig);
  var ask = '寄給：' + info.mail.text + '\n\n' + mail.facts.map(function (x) { return x[0] + '：' + x[1]; }).join('\n') +
    (sig ? '\n\n信的最後會加上你的 Gmail 簽名。' : '') +
    (warn.length ? '\n\n請先確認：\n・' + warn.join('\n・') : '') + '\n\n確定要寄出嗎？';
  if (ui.alert('寄出課程代號', ask, ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  try {
    MailApp.sendEmail({ to: info.mail.text, subject: mail.subject, body: mail.text, htmlBody: mail.html, name: 'moonland.ai 體驗帳號' });
  } catch (err) {
    console.error(err);
    ui.alert('沒有寄出', '寄信時出錯：' + String(err && err.message || err), ui.ButtonSet.OK);
    return;
  }
  sh.getRange(SIDE.mailed, 5).setValue(stamp(now) + ' 寄給 ' + info.mail.text);
  SpreadsheetApp.getActiveSpreadsheet().toast('已寄給 ' + info.mail.text + '。', '寄出課程代號', 8);
}

// 寄件人的 Gmail 簽名（HTML），接在課程代號信的最後。MailApp 用帳號的主要地址寄，所以讀那個地址的簽名
// （Gmail 有好幾個簽名時，是「新郵件」預設的那一個）。要在 Apps Script 左邊「服務」加上 Gmail API；
// 沒加、沒設簽名或讀不到就回傳空字串，信照常寄，只是沒有簽名
function mailSignature() {
  try {
    if (typeof Gmail === 'undefined') return '';
    var list = Gmail.Users.Settings.SendAs.list('me').sendAs || [];
    var main = list.filter(function (x) { return x.isPrimary; })[0] || list.filter(function (x) { return x.isDefault; })[0];
    return String(main && main.signature || '').trim();
  } catch (e) { console.error(e); return ''; }
}

// 簽名 HTML → 純文字版的信用的文字
function htmlToText(html) {
  return String(html)
    .replace(/<(br|\/p|\/div|\/tr|\/li|\/h\d)[^>]*>/gi, '\n')
    .replace(/<a [^>]*href="(https?:[^"]+)"[^>]*>([^<]*)<\/a>/gi, function (m, url, label) { return label && label.indexOf(url) < 0 && url.indexOf(label) < 0 ? label + ' ' + url : (label || url); })
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
    .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

// 信件內容：課程代號、領取與使用期間、領取和登入的步驟。要改信的文字改這裡；sig 是寄件人的 Gmail 簽名（HTML，可以是空的）
function courseMail(info, total, sig) {
  var page = CLAIM_URL + '?course=' + encodeURIComponent(info.course);
  var facts = [['課程代號', info.course]];
  if (info.unit) facts.push(['單位', info.unit]);
  facts.push(['帳號數量', total + ' 組']);
  if (info.points) facts.push(['每日點數', '每組 ' + comma(info.points) + ' 點（每天 00:00 重新補滿，不累積）']);
  facts.push(['領取時間', stamp(info.claimStart) + ' ～ ' + stamp(info.claimEnd)]);
  facts.push(['帳號使用期間', stamp(info.start) + ' ～ ' + stamp(info.end)]);
  var steps = [
    '打開領取頁（課程代號會自動填好）：' + page,
    '按「領取帳號」，畫面會出現一組自己的體驗帳號。建議按「儲存成圖片」存下來。',
    '按「複製帳號」，再按「前往 moonland.ai 登入」。',
    '在登入畫面選「一次性體驗帳號登入」，貼上帳號，按「登入」。',
  ];
  var other = '也可以到說明中心 https://docs.moonland.ai/ ，點左側目錄最上面的「領取體驗帳號」，按「前往領取頁」後輸入課程代號。';
  var notes = [
    '只有領取時間內可以領取，課程結束後就無法領取帳號。已經領到帳號的人，在使用期間內都可以登入。',
    '拿到課程代號的人都能領取，請只提供給參加課程的人。',
    '每個人領一組就好。換瀏覽器或用無痕視窗再領，會用掉另一組帳號。',
    '一組帳號同時只能一個人使用，別人用同一組登入會把原本的人登出。',
    '使用期間結束後就無法登入，也看不到之前生成的內容，請先把作品下載到自己的電腦。',
    '領取頁打不開或連線失敗時，請改用無痕視窗，或換成手機網路再試。',
  ];
  var guide = '完整圖文說明：https://docs.moonland.ai/#trial-login';
  var hello = '您好，您申請的 moonland.ai 體驗帳號已經準備好了。請在上課時把課程代號和下面的領取方式提供給參加課程的人。';
  var bye = '如有問題，請直接回覆這封信。';
  var text = [hello, '', facts.map(function (x) { return x[0] + '：' + x[1]; }).join('\n'), '',
    '【領取與登入方式】', steps.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n'), other, '',
    '【注意事項】', notes.map(function (x) { return '・' + x; }).join('\n'), '', guide, '', bye].join('\n') +
    (sig ? '\n\n-- \n' + htmlToText(sig) : '');
  var h = function (x) {
    return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };
  var link = function (x) { return h(x).replace(/https:\/\/[\w.\/?=#%-]+/g, '<a href="$&" style="color:#00803d;word-break:break-all">$&</a>'); };
  var list = function (tag, a) { return '<' + tag + ' style="margin:0 0 12px;padding-left:24px">' + a.map(function (x) { return '<li style="margin:4px 0">' + link(x) + '</li>'; }).join('') + '</' + tag + '>'; };
  var head = function (x) { return '<h3 style="margin:24px 0 8px;font-size:16px">' + x + '</h3>'; };
  var html = '<div style="max-width:600px;font-family:sans-serif;font-size:15px;line-height:1.7;color:#111613">' +
    '<p>' + h(hello) + '</p>' +
    '<table style="border-collapse:collapse;width:100%">' + facts.map(function (x, i) {
      return '<tr><td style="padding:8px 12px;border:1px solid #cdd6d1;background:#f0f3f1;white-space:nowrap">' + h(x[0]) + '</td>' +
        '<td style="padding:8px 12px;border:1px solid #cdd6d1' + (i ? '' : ';font-size:22px;font-weight:bold;letter-spacing:2px') + '">' + h(x[1]) + '</td></tr>';
    }).join('') + '</table>' +
    head('領取與登入方式') + list('ol', steps) + '<p>' + link(other) + '</p>' +
    head('注意事項') + list('ul', notes) +
    '<p>' + link(guide) + '</p><p>' + h(bye) + '</p>' +
    (sig ? '<div style="margin-top:24px">' + sig + '</div>' : '') + '</div>';
  return {
    subject: '【moonland.ai】體驗帳號課程代號 ' + info.course + (info.unit ? '（' + info.unit.replace(/\s+/g, ' ') + '）' : ''),
    text: text, html: html, facts: facts,
  };
}

function stamp(d) {
  return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy/MM/dd HH:mm');
}

// 在 C2 放「寄出課程代號」按鈕（圖片，按了執行 sendCourseMail）。放不上去也沒關係，選單裡有同樣的功能
function addSendButton(sh) {
  try {
    if (sh.getImages().some(function (x) { return x.getScript() === 'sendCourseMail'; })) return;
    var png = Utilities.newBlob(Utilities.base64Decode(SEND_BUTTON), 'image/png', 'send.png');
    sh.insertImage(png, 3, ROW.course, 4, 2).setWidth(112).setHeight(38).assignScript('sendCourseMail');
  } catch (e) { console.error(e); }
}

// 一列表單回覆 → 一個梯次分頁。回傳課程代號；已經建立過、或不是體驗帳號申請表單就回傳空字串
function batchFromRow(sh, row) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var width = sh.getLastColumn();
    if (row < 2 || !width) return '';
    var heads = sh.getRange(1, 1, 1, width).getValues()[0].map(String);
    var vals = sh.getRange(row, 1, 1, width).getValues()[0];
    var at = heads.indexOf(DONE_HEAD);
    if (at >= 0 && vals[at]) return '';
    var f = readForm(heads, vals, new Date());
    if (!f) return '';
    var code = readBatch(makeBatch(f)).course;
    if (at < 0) { at = width; sh.getRange(1, at + 1).setValue(DONE_HEAD); }
    sh.getRange(row, at + 1).setValue(code);
    return code;
  } finally {
    lock.releaseLock();
  }
}

// 依題目名稱認欄位，不管順序。起訖時間可以是一題（「2026/12/20 09:00～12/20 17:00」），
// 也可以拆成開始、結束，或再拆成日期、時間。認不出來或要確認的寫在 note（E5「提醒」）
function readForm(heads, vals, now) {
  var f = {}, time = { use: {}, course: {} }, note = [], any = false;
  heads.forEach(function (head, i) {
    var h = head.replace(/\s+/g, ''), v = vals[i];
    if (v === '' || v == null || h === DONE_HEAD || /時間戳記|timestamp/i.test(h)) return;
    // 申請人的信箱：表單設定「收集電子郵件地址」的那一欄，或自己問的 Email 題
    if (/e-?mail|電子郵件|信箱|郵件/i.test(h)) { if (!f.email && mailList(v).ok) f.email = mailList(v).text; return; }
    // 「授課/使用單位」（舊題目是「課程對象」）要先認，不然會被當成申請單位
    if (/對象/.test(h) || (/授課|使用|上課/.test(h) && /單位|學校|機構/.test(h) && !/申請/.test(h))) { if (!f.target) f.target = String(v); return; }
    if (/組數|數量|幾組/.test(h)) { if (!f.count) f.count = toCount(v); return; }
    if (/點數|方案/.test(h)) { if (!f.pointsRaw) f.pointsRaw = String(v); return; }
    if (/單位|學校|機構/.test(h)) { if (!f.unit) f.unit = String(v).trim(); return; }
    if (!/時間|日期|期間|起|訖|迄|開始|結束/.test(h)) return;
    var g = /使用/.test(h) ? 'use' : /課程|上課/.test(h) ? 'course' : /體驗|帳號/.test(h) ? 'use' : '';
    if (!g) return;
    any = true;
    putTime(time[g], h, v, now);
  });
  if (!any || !(f.unit || f.count || f.pointsRaw)) return null;
  var use = joinTime(time.use), course = joinTime(time.course);
  if (!f.unit) note.push('沒有申請單位');
  if (!f.count) note.push('看不出申請組數');
  if (!f.email) note.push('沒有申請人信箱，寄課程代號前請填 E6');
  // 單位填「申請單位_授課/使用單位」（2026-12-16 使用者要求），分頁名稱也會跟著帶
  f.unit = [f.unit, f.target].map(function (x) { return String(x || '').trim(); }).filter(Boolean).join('_');
  f.points = toPoints(f.pointsRaw);
  if (!f.points) note.push('請自己選每日點數（表單寫的是「' + (f.pointsRaw || '空白') + '」）');
  if (!course.start || !course.end) note.push('課程時間看不完整，請對照表單回覆');
  if (!use.start || !use.end) note.push('使用時間看不完整，請對照表單回覆');
  if (course.start && course.end && course.end < course.start) note.push('課程結束比開始早');
  if (use.start && use.end && use.end < use.start) note.push('使用結束比開始早');
  if (use.start && course.start && course.start < use.start) note.push('課程開始時帳號還不能用');
  if (use.end && course.end && course.end > use.end) note.push('課程還沒結束帳號就到期');
  f.start = use.start || course.start;
  f.end = use.end || course.end;
  f.courseStart = course.start;
  f.courseEnd = course.end;
  f.note = note.join('；');
  return f;
}

// 一格信箱 → { text: 'a@x.tw,b@x.tw', ok }；可以填好幾個，用逗號、分號或空白隔開
function mailList(v) {
  var list = String(v == null ? '' : v).split(/[\s,，;；、]+/).filter(Boolean);
  return { text: list.join(','), ok: list.length > 0 && list.every(function (x) { return /^[^@<>"']+@[^@<>"']+\.[^@<>"'.]+$/.test(x); }) };
}

function toCount(v) {
  var m = /\d[\d,]*/.exec(String(v));
  return m ? Number(m[0].replace(/,/g, '')) : '';
}

// 「標準方案 5,000 點」「1萬點」→ 選單裡的點數；選單沒有的數字照填，看不出來就留空
function toPoints(raw) {
  var s = String(raw || ''), list = [];
  s = s.replace(/(\d+(?:\.\d+)?)\s*萬/g, function (x, n) { return String(Math.round(Number(n) * 10000)) + ' '; });
  (s.match(/\d[\d,]*/g) || []).forEach(function (x) { list.push(Number(x.replace(/,/g, ''))); });
  var known = list.filter(function (n) { return POINTS.indexOf(comma(n)) >= 0; });
  var pick = known.length ? known[0] : list.filter(function (n) { return n >= 100; })[0];
  return pick ? comma(pick) : '';
}

function comma(n) {
  return String(n).replace(/\B(?=(\d{3})+$)/g, ',');
}

// 把一題的答案放進 t：sd、ed 是日期 [年, 月, 日]，st、et 是時間 [時, 分]
function putTime(t, head, v, now) {
  var items = v instanceof Date ? [fromDate(v)] : parseWhen(String(v), now);
  if (!items.length) return;
  var h = head.replace(/起[訖迄]|(?:開始|起始)[與和及到至、~～\/-]*結束/g, '');
  var isStart = /始|起/.test(h), isEnd = /結束|截止|訖|迄|終/.test(h);
  var put = function (side, it) {
    if (it.d && !t[side + 'd']) t[side + 'd'] = it.d;
    if (it.t && !t[side + 't']) t[side + 't'] = it.t;
  };
  if (items.length > 1) { put('s', items[0]); put('e', items[items.length - 1]); return; }
  if (isStart !== isEnd) { put(isStart ? 's' : 'e', items[0]); return; }
  // 題目沒寫是開始還是結束：先來的當開始，後來的當結束
  var it = items[0];
  put((it.d ? t.sd : t.st) ? 'e' : 's', it);
}

function fromDate(v) {
  var hm = [v.getHours(), v.getMinutes()];
  if (v.getFullYear() < 1901) return { t: hm };   // 表單的「時間」題：只有時間
  return { d: [v.getFullYear(), v.getMonth() + 1, v.getDate()], t: isMidnight(v) ? null : hm };
}

// 從文字找出日期與時間：2026/12/20 09:00、2026年12月20日 下午2點、12/20、115/12/20（民國）、17:00
function parseWhen(text, now) {
  var re = /(?:(\d{3,4})\s*[\/\-.年]\s*)?(\d{1,2})\s*[\/\-.月]\s*(\d{1,2})(?!\d)\s*日?(?:\s*[（(][^）)]*[）)])?(?:\s*(上午|早上|中午|下午|晚上|AM|PM)?\s*(\d{1,2})\s*[:：點]\s*(\d{2})?)?|(上午|早上|中午|下午|晚上|AM|PM)?\s*(\d{1,2})\s*[:：點]\s*(\d{2})?/gi;
  var out = [], m, year = 0;
  while ((m = re.exec(text))) {
    var it = {};
    if (m[2]) {
      var mo = Number(m[2]), d = Number(m[3]);
      if (mo < 1 || mo > 12 || d < 1 || d > 31) continue;
      if (m[1]) year = Number(m[1]) < 1000 ? Number(m[1]) + 1911 : Number(m[1]);
      var y = year || now.getFullYear();
      // 沒寫年份又已經過了很久：是明年（例如 12 月申請 1/5 的課）
      if (!year && now - new Date(y, mo - 1, d) > 60 * 86400000) y++;
      it.d = [y, mo, d];
    }
    var hh = m[5] || m[8];
    if (hh) {
      var ap = (m[4] || m[7] || '').toUpperCase(), n = Number(hh);
      if (/下午|晚上|中午|PM/.test(ap) && n < 12 && !(ap === '中午' && n === 11)) n += 12;
      if (/上午|早上|AM/.test(ap) && n === 12) n = 0;
      if (n < 25) it.t = [n, Number(m[6] || m[9] || 0)];
    }
    if (it.d || it.t) out.push(it);
  }
  return out;
}

// 開始沒寫時間是 00:00:00，結束沒寫時間是 23:59:59；結束只寫時間就是開始那天，整題只有一個日期就是那一天
function joinTime(t) {
  var ed = t.ed || (t.et || t.sd ? t.sd : null);
  var start = t.sd ? new Date(t.sd[0], t.sd[1] - 1, t.sd[2], t.st ? t.st[0] : 0, t.st ? t.st[1] : 0, 0) : null;
  var end = ed ? (t.et ? new Date(ed[0], ed[1] - 1, ed[2], t.et[0], t.et[1], 0) : new Date(ed[0], ed[1] - 1, ed[2], 23, 59, 59)) : null;
  return { start: start, end: end };
}

// 手動編輯時自動執行：整理貼上的帳號、依日期與單位改分頁名稱、檢查課程代號
function onEdit(e) {
  if (!e || !e.range) return;
  var sh = e.range.getSheet();
  if (!isBatch(sh)) return;
  var r = e.range.getRow(), lastR = e.range.getLastRow();
  if (lastR >= ROW.first) tidy(sh);
  if (r <= ROW.end) {
    if (r <= ROW.course && lastR >= ROW.course) checkCourse(sh);
    if (r <= ROW.end && lastR >= SIDE.end) fixEndTime(sh);
    renameBatch(sh);
  }
  updateStatus(sh);
}

function tidyCurrent() {
  var sh = SpreadsheetApp.getActiveSheet();
  if (!isBatch(sh)) { SpreadsheetApp.getActiveSpreadsheet().toast('請先切到梯次分頁。'); return; }
  tidy(sh);
  updateStatus(sh);
}

// 第 9 列以下：把貼上的內容（空白、換行、逗號分隔，或從 Excel 表單連序號一起複製）整理成一列一組。
// 純數字（舊序號）和重複的略過；已經領走的帳號保留領取紀錄
function tidy(sh) {
  var last = Math.max(sh.getLastRow(), ROW.first);
  var width = Math.max(sh.getLastColumn(), 3);
  var vals = sh.getRange(ROW.first, 1, last - ROW.first + 1, width).getValues();
  var claimed = {};
  vals.forEach(function (row) {
    var a = String(row[0]).trim();
    if (CODE_RE.test(a) && row[1] instanceof Date) claimed[a] = [row[1], row[2]];
  });
  var res = parseCodes(vals.map(function (row) {
    // B 欄平常是領取時間，只有像帳號的文字才算（從 Excel 表單整塊貼上時帳號會落在 B 欄）；
    // C 欄是領取者代號，一律不算（Excel 表單的 C 欄是空白間隔）；D 欄以後是貼上時溢出的內容
    return row.map(function (v, i) {
      if (i === 2 || v instanceof Date || v === true || v === false) return '';
      var s = String(v).trim();
      return i === 1 ? (CODE_RE.test(s) ? s : '') : s;
    }).join('\n');
  }).join('\n'));
  var out = res.codes.map(function (c) { var k = claimed[c] || ['', '']; return [c, k[0], k[1]]; });
  sh.getRange(ROW.first, 1, vals.length, width).clearContent();
  if (out.length) sh.getRange(ROW.first, 1, out.length, 3).setValues(out);
  var msg = [];
  if (res.dups.length) msg.push('略過重複 ' + res.dups.length + ' 組');
  if (res.nums) msg.push('略過 ' + res.nums + ' 個序號');
  if (res.bad.length) msg.push('略過不像帳號的文字：' + res.bad.slice(0, 3).join('、') + (res.bad.length > 3 ? '…' : ''));
  SpreadsheetApp.getActiveSpreadsheet().toast('共 ' + out.length + ' 組' + (msg.length ? '；' + msg.join('；') : ''), '整理帳號', 6);
}

// 和體驗帳號表單產生器同樣的規則（空白、換行、逗號、分號、頓號分隔；純數字是舊序號）
function parseCodes(raw) {
  var toks = String(raw).split(/[\s,，;；、]+/).map(function (t) { return t.trim(); }).filter(Boolean);
  var seen = {}, codes = [], dups = [], bad = [], nums = 0;
  toks.forEach(function (t) {
    if (/^\d+\.?$/.test(t)) { nums++; return; }
    if (!CODE_RE.test(t)) { bad.push(t); return; }
    if (seen[t]) { dups.push(t); return; }
    seen[t] = true;
    codes.push(t);
  });
  return { codes: codes, dups: dups, nums: nums, bad: bad };
}

// 分頁名稱照產生器：體驗 + 開始日期（月日）+ _單位，例「體驗1125_神奕」
function renameBatch(sh) {
  var info = readBatch(sh);
  if (!info.start) return;
  var md = Utilities.formatDate(info.start, Session.getScriptTimeZone(), 'MMdd');
  var unit = info.unit.replace(/[\[\]:*?\/\\]/g, '').slice(0, 40);
  var want = '體驗' + md + (unit ? '_' + unit : '');
  if (sh.getName() === want || sh.getName().indexOf(want + ' (') === 0) return;
  var ss = sh.getParent(), name = want;
  for (var n = 2; ss.getSheetByName(name); n++) name = want + ' (' + n + ')';
  sh.setName(name);
}

// 結束只選了日期（時間是 00:00:00）就改成當天 23:59:59（2026-11-24 使用者要求）；開始只選日期本來就是 00:00:00
function fixEndTime(sh) {
  [sh.getRange(ROW.end, 2), sh.getRange(SIDE.end, 5)].forEach(function (cell) {
    var v = cell.getValue();
    if (v instanceof Date && isMidnight(v)) cell.setValue(endOfDay(v));
  });
}

// 結束時間是 00:00:00 一律當成那天的 23:59:59（萬一沒經過 onEdit，例如整列貼上，也不會提早一天結束）
function endOfDay(d) {
  if (!isMidnight(d)) return d;
  var e = new Date(d.getTime());
  e.setHours(23, 59, 59, 0);
  return e;
}

function isMidnight(d) {
  return d.getHours() === 0 && d.getMinutes() === 0 && d.getSeconds() === 0;
}

// 課程代號：空白就產生一個；和其他梯次重複就提醒
function checkCourse(sh) {
  var cell = sh.getRange(ROW.course, 2);
  var code = normCourse(cell.getValue());
  if (!code) { code = newCourseCode(); }
  if (String(cell.getValue()) !== code) cell.setValue(code);
  var dup = batches().filter(function (o) { return o.getSheetId() !== sh.getSheetId() && normCourse(o.getRange(ROW.course, 2).getValue()) === code; });
  if (dup.length) SpreadsheetApp.getActiveSpreadsheet().toast('課程代號 ' + code + ' 和「' + dup[0].getName() + '」重複，請換一個。', '課程代號重複', 10);
}

function newCourseCode() {
  var used = {};
  batches().forEach(function (s) { used[normCourse(s.getRange(ROW.course, 2).getValue())] = true; });
  loggedCourses().forEach(function (o) { used[o.course] = true; });   // 用過的代號不再用，舊學員才不會領到別的課程的帳號
  for (;;) {
    var c = '';
    for (var i = 0; i < 6; i++) c += COURSE_CHARS.charAt(Math.floor(Math.random() * COURSE_CHARS.length));
    if (!used[c]) return c;
  }
}

function updateStatus(sh) {
  var last = sh.getLastRow(), total = 0, taken = 0;
  if (last >= ROW.first) {
    sh.getRange(ROW.first, 1, last - ROW.first + 1, 2).getValues().forEach(function (r) {
      if (r[0]) { total++; if (r[1]) taken++; }
    });
  }
  var info = readBatch(sh), now = new Date(), state;
  if (!total) state = '還沒有帳號';
  else if (!info.end || !info.start) state = '請填開始與結束時間';
  else if (now > info.end) state = '已結束（隔天凌晨自動刪除）';
  else if (now > info.claimEnd) state = '課程已結束，停止領取（已領的人可以用到使用結束）';
  else if (now < info.claimStart) state = '還沒開始（開始時間到了才能領）';
  else if (info.paused) state = '暫停發放中';
  else if (taken >= total) state = '已全部領完';
  else state = '發放中';
  sh.getRange(ROW.status, 2).setValue('共 ' + total + ' 組' + (info.count && info.count !== total ? '（申請 ' + info.count + ' 組）' : '') + '，已領 ' + taken + ' 組｜' + state);
}

// ---------- 到期自動刪除 ----------
// 每天凌晨 1 點左右執行（installCleanup 設定），刪掉結束時間已過的梯次，先在「紀錄」分頁留一行摘要（不留帳號）
function cleanupExpired() {
  var now = new Date(), removed = [];
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    batches().forEach(function (sh) {
      var info = readBatch(sh);
      if (!info.end || now <= info.end) return;
      var total = 0, taken = 0, last = sh.getLastRow();
      if (last >= ROW.first) sh.getRange(ROW.first, 1, last - ROW.first + 1, 2).getValues().forEach(function (r) { if (r[0]) { total++; if (r[1]) taken++; } });
      logSheet().appendRow([now, sh.getName(), plain(info.unit), info.course, info.points, info.claimStart, info.claimEnd, total, taken]);
      var ss = sh.getParent();
      if (ss.getSheets().length === 1) ss.insertSheet(HELP_SHEET);   // 試算表至少要留一個分頁
      ss.deleteSheet(sh);
      removed.push(info.course);
    });
  } finally {
    lock.releaseLock();
  }
  return removed;
}

function cleanupNow() {
  var removed = cleanupExpired();
  SpreadsheetApp.getActiveSpreadsheet().toast(removed.length ? '已刪除 ' + removed.length + ' 個已結束的梯次，摘要記在「紀錄」分頁。' : '沒有已結束的梯次。', '清除', 6);
}

// 設定自動執行：收到表單回覆時建立梯次、每天凌晨 1 點左右刪除已結束的梯次、每小時更新各梯次的狀態。
// 只要做一次（第一次會跳出 Google 授權視窗，之後不會再跳）；重做也沒關係，舊的設定會先刪掉
function installCleanup() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    var f = t.getHandlerFunction();
    if (f === 'cleanupExpired' || f === 'refreshStatuses' || f === 'onFormResponse') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('cleanupExpired').timeBased().everyDays(1).atHour(1).create();
  ScriptApp.newTrigger('refreshStatuses').timeBased().everyHours(1).create();
  ScriptApp.newTrigger('onFormResponse').forSpreadsheet(SpreadsheetApp.getActiveSpreadsheet()).onFormSubmit().create();
  refreshStatuses();
  SpreadsheetApp.getActiveSpreadsheet().toast('已設定：收到表單回覆自動建立梯次；每天凌晨 1 點左右自動刪除已結束的梯次；每小時自動更新各梯次的狀態。', '自動執行', 8);
}

function logSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(LOG_SHEET);
  if (!sh) {
    sh = ss.insertSheet(LOG_SHEET);
    sh.appendRow(['刪除時間', '分頁', '單位', '課程代號', '每日點數', '開始', '結束', '帳號數', '已領']);
    sh.setFrozenRows(1);
  }
  return sh;
}

// 「紀錄」分頁裡已經結束並刪除的課程（新的在後面）
function loggedCourses() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(LOG_SHEET), last = sh ? sh.getLastRow() : 0;
  if (last < 2) return [];
  return sh.getRange(2, 4, last - 1, 4).getValues().map(function (r) {
    return { course: normCourse(r[0]), end: r[3] instanceof Date ? r[3] : null };
  });
}

function endedCourse(course) {
  return loggedCourses().filter(function (o) { return o.course === course; }).pop() || null;
}

// ---------- 共用 ----------
function batches() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheets().filter(isBatch);
}

function isBatch(sh) {
  return sh.getRange(ROW.course, 1).getValue() === '課程代號' && /^(使用)?結束$/.test(String(sh.getRange(ROW.end, 1).getValue()));
}

function findBatch(course) {
  var list = batches();
  for (var i = 0; i < list.length; i++) {
    if (normCourse(list[i].getRange(ROW.course, 2).getValue()) === course) return list[i];
  }
  return null;
}

function readBatch(sh) {
  var v = sh.getRange(1, 2, ROW.pause, 1).getValues().map(function (r) { return r[0]; });
  // 右邊的課程資訊；2026-12-16 以前的分頁沒有，發放時間就照使用時間
  var s = sh.getRange(1, 4, SIDE_LABELS.length, 2).getValues();
  var side = function (n) { return s[n - 1][0] === SIDE_LABELS[n - 1] ? s[n - 1][1] : ''; };
  var start = v[ROW.start - 1] instanceof Date ? v[ROW.start - 1] : null;
  var end = v[ROW.end - 1] instanceof Date ? endOfDay(v[ROW.end - 1]) : null;
  var cs = side(SIDE.start), ce = side(SIDE.end);
  ce = ce instanceof Date ? endOfDay(ce) : end;
  return {
    unit: String(v[ROW.unit - 1]).trim(),
    course: normCourse(v[ROW.course - 1]),
    points: Number(String(v[ROW.points - 1]).replace(/[^\d]/g, '')) || 0,
    start: start,
    end: end,
    count: Number(side(SIDE.count)) || 0,
    // 可以領帳號的時間；帳號到期後就不能領，所以不會晚於使用結束
    claimStart: cs instanceof Date ? cs : start,
    claimEnd: end && ce > end ? end : ce,
    paused: v[ROW.pause - 1] === true,
    note: String(side(SIDE.note)).trim(),
    mail: mailList(side(SIDE.email)),
    mailed: String(side(SIDE.mailed)).trim(),
  };
}

// 課程代號不分大小寫、忽略空白
function normCourse(v) {
  return String(v == null ? '' : v).replace(/\s+/g, '').toUpperCase().slice(0, 20);
}

function iso(d) {
  return d ? d.toISOString() : '';
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// 「寄出課程代號」按鈕的圖片（PNG，224×76）
var SEND_BUTTON = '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';
