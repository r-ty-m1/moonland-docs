// =========================================================
// 說明中心與編輯後台共用：圖示、語言 T()、媒體網址、文章標記語法 → HTML
// 說明中心（script.js）和編輯後台（edit.js）都在這個檔案之後載入
// =========================================================

const ICONS = {
  home: 'M5 12l-2 0l9 -9l9 9l-2 0 M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7 M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6',
  rocket: 'M4 13a8 8 0 0 1 7 7a6 6 0 0 0 3 -5a9 9 0 0 0 6 -8a3 3 0 0 0 -3 -3a9 9 0 0 0 -8 6a6 6 0 0 0 -5 3 M7 14a6 6 0 0 0 -3 6a6 6 0 0 0 6 -3 M15 9m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0',
  tag: 'M7.5 7.5m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0 M3 6v5.172a2 2 0 0 0 .586 1.414l7.71 7.71a2.41 2.41 0 0 0 3.408 0l5.592 -5.592a2.41 2.41 0 0 0 0 -3.408l-7.71 -7.71a2 2 0 0 0 -1.414 -.586h-5.172a3 3 0 0 0 -3 3z',
  // 幣別（2026-12-08，照主站的 Lucide 圖示）：Gem 寶石、Credit 閃電
  gem: 'M10.5 3 8 9l4 13 4-13-2.5-6 M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z M2 9h20',
  zap: 'M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z',
  coin: 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0 M14.8 9a2 2 0 0 0 -1.8 -1h-2a2 2 0 1 0 0 4h2a2 2 0 1 1 0 4h-2a2 2 0 0 1 -1.8 -1 M12 7v10',
  key: 'M16.555 3.843l3.602 3.602a2.877 2.877 0 0 1 0 4.069l-2.643 2.643a2.877 2.877 0 0 1 -4.069 0l-.301 -.301l-6.558 6.558a2 2 0 0 1 -1.239 .578l-.175 .008h-1.172a1 1 0 0 1 -.993 -.883l-.007 -.117v-1.172a2 2 0 0 1 .467 -1.284l.119 -.13l.414 -.414h2v-2h2v-2l2.144 -2.144l-.301 -.301a2.877 2.877 0 0 1 0 -4.069l2.643 -2.643a2.877 2.877 0 0 1 4.069 0z M15 9h.01',
  grid: 'M4 4h6v6h-6z M14 4h6v6h-6z M4 14h6v6h-6z M14 14h6v6h-6z',
  cube: 'M21 16.008v-8.018a1.98 1.98 0 0 0 -1 -1.717l-7 -4.008a2.016 2.016 0 0 0 -2 0l-7 4.008c-.619 .355 -1 1.01 -1 1.718v8.018c0 .709 .381 1.363 1 1.717l7 4.008a2.016 2.016 0 0 0 2 0l7 -4.008c.619 -.355 1 -1.01 1 -1.718z M12 22v-10 M12 12l8.73 -5.04 M3.27 6.96l8.73 5.04',
  chat: 'M8 9h8 M8 13h6 M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-5l-5 3v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12z',
  image: 'M15 8h.01 M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12z M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5 M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3',
  video: 'M15 10l4.553 -2.276a1 1 0 0 1 1.447 .894v6.764a1 1 0 0 1 -1.447 .894l-4.553 -2.276v-4z M3 8a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2z',
  flask: 'M9 3l6 0 M10 9l4 0 M10 3v6l-4 11a.7 .7 0 0 0 .5 1h11a.7 .7 0 0 0 .5 -1l-4 -11v-6',
  music: 'M3 17a3 3 0 1 0 6 0a3 3 0 0 0 -6 0 M13 17a3 3 0 1 0 6 0a3 3 0 0 0 -6 0 M9 17v-13h10v13 M9 8h10',
  planet: 'M18.816 13.58c2.292 2.138 3.546 4 3.092 4.9c-.745 1.46 -5.783 -.259 -11.255 -3.838c-5.47 -3.579 -9.304 -7.664 -8.56 -9.123c.464 -.91 2.926 -.444 5.803 .805 M12 12m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0',
  sparkles: 'M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm0 -12a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm-7 12a6 6 0 0 1 6 -6a6 6 0 0 1 -6 -6a6 6 0 0 1 -6 6a6 6 0 0 1 6 6z',
  layers: 'M12 4l-8 4l8 4l8 -4l-8 -4 M4 12l8 4l8 -4 M4 16l8 4l8 -4',
  users: 'M9 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0 M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2 M16 3.13a4 4 0 0 1 0 7.75 M21 21v-2a4 4 0 0 0 -3 -3.85',
  shield: 'M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3 M9 12l2 2l4 -4',
  help: 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0 M12 17l0 .01 M12 13.5a1.5 1.5 0 0 1 1 -1.5a2.6 2.6 0 1 0 -3 -4',
  history: 'M12 8l0 4l2 2 M3.05 11a9 9 0 1 1 .5 4m-.5 5v-5h5',
  mail: 'M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10z M3 7l9 6l9 -6',
  chev: 'M9 6l6 6l-6 6',
  menu: 'M4 6l16 0 M4 12l16 0 M4 18l16 0',
  sidebar: 'M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z M9 4v16',
  search: 'M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0 M21 21l-6 -6',
  sun: 'M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0 M3 12h1m8 -9v1m8 8h1m-9 8v1m-6.4 -15.4l.7 .7m12.1 -.7l-.7 .7m0 11.4l.7 .7m-12.1 -.7l-.7 .7',
  moon: 'M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454z',
  ext: 'M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6 M11 13l9 -9 M15 4h5v5',
  x: 'M18 6l-12 12 M6 6l12 12',
  copy: 'M7 7m0 2.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667z M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1',
  check: 'M5 12l5 5l10 -10',
  clock: 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0 M12 7v5l3 3',
  message: 'M8 9h8 M8 13h6 M9 18h-3a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-3l-3 3l-3 -3z',
  up: 'M12 5l0 14 M18 11l-6 -6 M6 11l6 -6',
  globe: 'M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0 M3.6 9h16.8 M3.6 15h16.8 M11.5 3a17 17 0 0 0 0 18 M12.5 3a17 17 0 0 1 0 18',
  arrows: 'M8 7l-5 5l5 5 M16 7l5 5l-5 5',
  // 以下是 2026-12-04 新增，給文章／分類標頭選用（Tabler Icons 風格：24×24、線條）
  book: 'M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0 M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0 M3 6l0 13 M12 6l0 13 M21 6l0 13',   // 書本、教學
  bulb: 'M3 12h1m8 -9v1m8 8h1m-15.4 -6.4l.7 .7m12.1 -.7l-.7 .7 M9 16a5 5 0 1 1 6 0a3.5 3.5 0 0 0 -1 3a2 2 0 0 1 -4 0a3.5 3.5 0 0 0 -1 -3 M9.7 17l4.6 0',   // 燈泡、小技巧
  wand: 'M6 21l15 -15l-3 -3l-15 15l3 3 M15 6l3 3 M9 3a2 2 0 0 0 2 2a2 2 0 0 0 -2 2a2 2 0 0 0 -2 -2a2 2 0 0 0 2 -2 M19 13a2 2 0 0 0 2 2a2 2 0 0 0 -2 2a2 2 0 0 0 -2 -2a2 2 0 0 0 2 -2',   // 魔術棒、自動
  palette: 'M12 21a9 9 0 0 1 0 -18c4.97 0 9 3.582 9 8c0 1.06 -.474 2.078 -1.318 2.828c-.844 .75 -1.989 1.172 -3.182 1.172h-2.5a2 2 0 0 0 -1 3.75a1.3 1.3 0 0 1 -1 2.25 M8.5 10.5m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0 M12.5 7.5m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0 M16.5 10.5m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0',   // 調色盤、風格
  camera: 'M5 7h1a2 2 0 0 0 2 -2a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2 M9 13a3 3 0 1 0 6 0a3 3 0 0 0 -6 0',   // 相機、拍攝
  film: 'M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z M8 4l0 16 M16 4l0 16 M4 8l4 0 M4 16l4 0 M4 12l16 0 M16 8l4 0 M16 16l4 0',   // 底片、影片製作
  mic: 'M9 5a3 3 0 0 1 3 -3a3 3 0 0 1 3 3v5a3 3 0 0 1 -3 3a3 3 0 0 1 -3 -3z M5 10a7 7 0 0 0 14 0 M8 21l8 0 M12 17l0 4',   // 麥克風、配音
  code: 'M7 8l-4 4l4 4 M17 8l4 4l-4 4 M14 4l-4 16',   // 程式、API
  folder: 'M5 4h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2',   // 資料夾、專案
  briefcase: 'M3 9a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z M8 7v-2a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v2 M12 12l0 .01 M3 13a20 20 0 0 0 18 0',   // 公事包、商業
  chart: 'M3 13a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v6a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z M15 9a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z M9 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v14a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z M4 20h14',   // 長條圖、數據
  sliders: 'M4 10a2 2 0 1 0 4 0a2 2 0 0 0 -4 0 M6 4v4 M6 12v8 M10 16a2 2 0 1 0 4 0a2 2 0 0 0 -4 0 M12 4v10 M12 18v2 M16 7a2 2 0 1 0 4 0a2 2 0 0 0 -4 0 M18 4v1 M18 9v11',   // 調整、設定
  bell: 'M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6 M9 17v1a3 3 0 0 0 6 0v-1',   // 鈴鐺、通知
  inbox: 'M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z M4 13h3l3 3h4l3 -3h3',   // 收件匣
  calendar: 'M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z M16 3v4 M8 3v4 M4 11h16',   // 日曆、期限
  user: 'M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0 M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2',   // 個人
  school: 'M22 9l-10 -4l-10 4l10 4l10 -4v6 M6 10.6v5.4a6 3 0 0 0 12 0v-5.4',   // 學校、課程
  lock: 'M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6z M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0 M8 11v-4a4 4 0 1 1 8 0v4',   // 鎖、權限
  card: 'M3 8a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z M3 10l18 0 M7 15l.01 0 M11 15l2 0',   // 信用卡、付款
  gift: 'M3 9a1 1 0 0 1 1 -1h16a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1z M12 8l0 13 M19 12v7a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-7 M7.5 8a2.5 2.5 0 0 1 0 -5a4.8 8 0 0 1 4.5 5a4.8 8 0 0 1 4.5 -5a2.5 2.5 0 0 1 0 5',   // 禮物、活動
  heart: 'M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572',   // 愛心、收藏
  star: 'M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873z',   // 星星、精選
  target: 'M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0 M7 12a5 5 0 1 0 10 0a5 5 0 1 0 -10 0 M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0',   // 目標
  map: 'M3 7l6 -3l6 3l6 -3v13l-6 3l-6 -3l-6 3v-13 M9 4v13 M15 7v13',   // 地圖、導覽
  link: 'M9 15l6 -6 M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464 M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463',   // 連結
  download: 'M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2 M7 11l5 5l5 -5 M12 4l0 12',   // 下載
};
const ic = (name, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------------------------------------------------------
// 0. 語言：中文（預設）／英文。index.html 開頭依 ?lang= 或上次的選擇設定 <html lang>（編輯後台一律中文）
//    介面文字一律寫中文、外面包 T()；英文對照在 data/en/ui.js（UI_EN），查不到就顯示中文
//    T('約 {n} 分鐘', { n: 5 })：大括號裡的名稱會換成對應的值
// ---------------------------------------------------------
const LANG = document.documentElement.lang === 'en' ? 'en' : 'zh';
const UI_EN = window.UI_EN || {};
function T(s, vars) {
  let r = (LANG === 'en' && s && UI_EN[s]) || s;
  if (vars) r = r.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  return r;
}

const MEDIA = window.MEDIA || {};

// ---------------------------------------------------------
// 2. 媒體網址：檔案放在 assets/media/（對照表見 data/media.js）
//    編輯後台上傳、還沒存成檔案的圖片是 data: 網址，直接使用
// ---------------------------------------------------------
function mediaUrl(n) {
  const e = MEDIA[n];
  return e ? (/^(data|blob):/.test(e[0]) ? e[0] : `assets/media/${e[0]}`) : '';
}
const mediaRatio = (n) => (MEDIA[n] && MEDIA[n][1]) || 0;

// 首頁卡片的縮圖：頁面代號 → 圖片編號（預設值，從各篇文章裡的圖挑的）
// 編輯後台每頁的「首頁縮圖」有填就用填的（頁面欄位 thumb），沒填用這裡的
const HOME_THUMBS = { 'quick-start': 503, chat: 522, image: 251, video: 422, lab: 358, 'music-3d': 278, models: 560, admin: 284, pvc: 565, logo: 515, outfit: 499 };

// ---------------------------------------------------------
// 3. 文章標記語法 → HTML（語法說明見 README.md）
// ---------------------------------------------------------
function inline(s) {
  let h = esc(s);
  // 寫 <br> 強制換行（表格格子裡也可以用）
  h = h.replace(/&lt;br\s*\/?&gt;/gi, '<br>');
  h = h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  // {{最常用}} 這類小標誌（10 個字以內）
  h = h.replace(/\{\{([^{}]{1,10})\}\}/g, '<span class="chip pick">$1</span>');
  h = h.replace(/\[((?:[^\[\]]|\[[^\]]*\])+)\]\(([^)\s]+)\)/g, (m, text, href) => {
    if (href.startsWith('#h-')) return `<a href="#" data-to="${href.slice(1)}">${text}</a>`;
    if (/^https?:/.test(href)) return `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
    return `<a href="${href}">${text}</a>`;
  });
  return h;
}

const isStarter = (t) => /^(:::|#{2,4}\s|>|\||\[(i|v|a|3d|yt|embed)\s|- |\d+\.\s|---$|@ |\?\? |\|\|\|$)/.test(t);

// 編輯後台的預覽：每個區塊加上 data-ln（來自內文第幾行，從 0 算），點預覽就能跳到那一行的語法
// 說明中心不開，畫面完全不變（renderMarkup 的第二個參數）
let MARK_LINES = false;
const markLn = (html, ln) => (MARK_LINES && html ? html.replace(/^<([a-z0-9]+)/i, `<$1 data-ln="${ln}"`) : html);

// at：這一段（有開頭的話是開頭那一行）在 lines 裡的位置
function splitAt(lines, test) {
  const parts = [];
  let cur = null, depth = 0;
  lines.forEach((line, k) => {
    const t = line.trim();
    if (/^:::\w/.test(t)) depth++;
    else if (t === ':::') depth--;
    if (depth === 0 && test(t)) { cur = { head: t, lines: [], at: k }; parts.push(cur); return; }
    if (!cur) { cur = { head: null, lines: [], at: k }; parts.push(cur); }
    cur.lines.push(line);
  });
  return parts;
}

// YouTube 網址 → { id, short（直式 Shorts）, start（從第幾秒開始）, url（整理過的網址） }；看不懂的回傳 null
// model.js 的存檔檢查也有同一條規則，兩邊要一樣（server/test.js 會比對）
const YT_RE = /^(?:https?:\/\/)?(?:(?:www\.|m\.|music\.)?youtube\.com\/(?:watch\?(?:[^\s#]*&)?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([\w-]{11})(?![\w-])/i;
function ytOf(src) {
  const s = String(src || '').trim();
  const m = s.match(YT_RE);
  if (!m) return null;
  const short = /\/shorts\//i.test(m[0]);
  const t = s.match(/[?&#](?:t|start)=(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?(?![\w])/);
  const start = t ? (+t[1] || 0) * 3600 + (+t[2] || 0) * 60 + (+t[3] || 0) : 0;
  return { id: m[1], short, start, url: `${short ? 'https://www.youtube.com/shorts/' : 'https://youtu.be/'}${m[1]}${start ? `?t=${start}` : ''}` };
}

let headingCount = 0;
function media(t) {
  let m = t.match(/^\[(i|v|a|3d)\s+(\d+)(?:\s+(.+))?\]$/);
  if (m) {
    const [, k, n, cap] = m;
    const url = mediaUrl(n);
    const ar = mediaRatio(n);
    const box = ar ? ` style="aspect-ratio:${ar}"` : '';
    const capHtml = cap ? `<figcaption>${inline(cap)}</figcaption>` : '';
    if (!url) return `<div class="media-missing">${T('找不到媒體 #{n}', { n })}</div>`;
    if (k === 'i') return `<figure class="fig"><img src="${url}" alt="${esc(cap || '')}" loading="lazy" decoding="async"${box} data-zoom>${capHtml}</figure>`;
    // 3D 模型：先放一個按鈕，點了才下載模型和檢視程式（檔案大，避免一打開文章就下載）
    if (k === '3d') return `<figure class="fig model3d"><button type="button" class="m3d-load" data-src="${url}" data-alt="${esc(plainText(cap || ''))}" style="aspect-ratio:${ar || 1}">${ic('cube', 'ic m3d-ic')}<span class="m3d-t">${T('點一下載入 3D 模型')}</span><span class="m3d-s">${T('載入後可以拖曳旋轉、雙指縮放')}</span></button>${capHtml}</figure>`;
    if (k === 'v') return `<figure class="fig"><video src="${url}" controls preload="metadata" playsinline${box}></video>${capHtml}</figure>`;
    return `<figure class="fig audio"><audio src="${url}" controls preload="none"></audio>${capHtml}</figure>`;
  }
  // YouTube 影片（2026-12-17）：先放縮圖和播放鈕，點了才載入 YouTube 播放器
  m = t.match(/^\[yt\s+(\S+?)(?:\s+(.+))?\]$/);
  if (m) {
    const y = ytOf(m[1]);
    if (!y) return `<div class="media-missing">${T('看不懂這個 YouTube 網址')}</div>`;
    const name = plainText(m[2] || '').trim();
    return `<figure class="fig yt${y.short ? ' short' : ''}"><button type="button" class="yt-load" data-yt="${y.id}" data-start="${y.start}" data-name="${esc(name)}" aria-label="${esc(name ? T('播放影片：{t}', { t: name }) : T('播放 YouTube 影片'))}"><img src="https://i.ytimg.com/vi/${y.id}/hqdefault.jpg" alt="" loading="lazy" decoding="async"><span class="yt-play" aria-hidden="true"></span></button><figcaption>${m[2] ? `${inline(m[2])}<span class="yt-sep">·</span>` : ''}<a href="${esc(y.url)}" target="_blank" rel="noopener">${T('在 YouTube 觀看')}</a></figcaption></figure>`;
  }
  m = t.match(/^\[embed\s+(\S+)(?:\s+(.+))?\]$/);
  if (m) return `<figure class="fig embed"><iframe src="${esc(m[1])}" loading="lazy" title="${esc(m[2] || T('前後比較'))}"></iframe>${m[2] ? `<figcaption>${inline(m[2])}</figcaption>` : ''}</figure>`;
  return '';
}

// 前後比較：:::compare 裡前兩行是 [i 編號 標籤]（左＝修改前、右＝修改後），?? 開頭是可展開的提示詞
// 框的比例預設跟左圖一樣，也可以寫 :::compare 3:4
function compare(arg, inner) {
  const parts = splitAt(inner, (t) => t.startsWith('?? '));
  const imgs = [];
  for (const p of parts) if (!p.head) for (const l of p.lines) {
    const m = l.trim().match(/^\[i\s+(\d+)(?:\s+(.+))?\]$/);
    if (m) imgs.push({ n: m[1], url: mediaUrl(m[1]), label: m[2] });
  }
  if (imgs.length < 2) return `<div class="media-missing">${T('前後比較需要兩張圖片')}</div>`;
  const [a, b] = imgs;
  const miss = [a, b].find((x) => !x.url);
  if (miss) return `<div class="media-missing">${T('找不到媒體 #{n}', { n: miss.n })}</div>`;
  const r = String(arg).match(/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/);
  const ar = r ? r[1] / r[2] : mediaRatio(a.n) || 0.75;
  const la = a.label || 'Before', lb = b.label || 'After';
  const prompts = parts.filter((p) => p.head).map((p) => {
    const text = p.lines.map((l) => l.trim()).join('\n').trim();
    return `<details class="cmp-p"><summary>${inline(p.head.slice(3))}</summary><div class="prompt"><pre>${esc(text)}</pre><button type="button" class="copy" aria-label="${T('複製提示詞')}">${ic('copy')}<span>${T('複製')}</span></button></div></details>`;
  }).join('');
  return `<figure class="cmp" style="--ar:${+ar.toFixed(4)}"><div class="cmp-view">`
    + `<img src="${b.url}" alt="${esc(lb)}" loading="lazy" decoding="async">`
    + `<img class="cmp-a" src="${a.url}" alt="${esc(la)}" loading="lazy" decoding="async">`
    + `<span class="cmp-tag l">${esc(la)}</span><span class="cmp-tag r">${esc(lb)}</span>`
    + `<span class="cmp-line"><span class="cmp-knob" role="slider" tabindex="0" aria-label="${T('拖曳分隔線比較前後')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">${ic('arrows')}</span></span>`
    + `</div>${prompts}</figure>`;
}

// off：inner 第一行在整篇內文的第幾行（給編輯後台的預覽標行號）
function container(type, arg, inner, off = 0) {
  if (type === 'compare') return compare(arg, inner);
  if (type === 'tip' || type === 'warn' || type === 'note') {
    return `<div class="callout ${type}">${arg ? `<b>${inline(arg)}</b>` : ''}${blocks(inner, off)}</div>`;
  }
  if (type === 'details') return `<details class="more"><summary>${inline(arg)}</summary><div>${blocks(inner, off)}</div></details>`;
  if (type === 'steps') {
    const items = splitAt(inner, (t) => t.startsWith('@ ')).filter((p) => p.head);
    return `<ol class="steps">${items.map((p) => markLn(`<li><div class="step-t">${inline(p.head.slice(2))}</div>${blocks(p.lines, off + p.at + 1)}</li>`, off + p.at)).join('')}</ol>`;
  }
  if (type === 'row') {
    const cells = [{ lines: [], at: 0 }];
    let depth = 0;
    inner.forEach((line, k) => {
      const t = line.trim();
      if (/^:::\w/.test(t)) depth++; else if (t === ':::') depth--;
      if (depth === 0 && t === '|||') { cells.push({ lines: [], at: k + 1 }); return; }
      cells[cells.length - 1].lines.push(line);
    });
    // 每一欄都只有一張圖或影片時，手機上維持兩欄並排
    const mediaOnly = cells.every((c) => { const ls = c.lines.map((l) => l.trim()).filter(Boolean); return ls.length === 1 && /^\[(i|v)\s+\d+/.test(ls[0]); });
    return `<div class="row${mediaOnly ? ' media' : ''}" style="--n:${cells.length}">${cells.map((c) => `<div class="cell">${blocks(c.lines, off + c.at)}</div>`).join('')}</div>`;
  }
  if (type === 'faq') {
    const qs = splitAt(inner, (t) => t.startsWith('?? ')).filter((p) => p.head);
    return qs.map((p) => markLn(`<details class="qa"><summary>${inline(p.head.slice(3))}</summary><div>${blocks(p.lines, off + p.at + 1)}</div></details>`, off + p.at)).join('');
  }
  return blocks(inner, off);
}

function blocks(lines, off = 0) {
  let out = '';
  let i = 0;
  while (i < lines.length) {
    const t = lines[i].trim();
    const at = off + i;
    // 連續空兩行以上：每多空一行就多留一行空間
    if (!t) {
      let k = 0;
      while (i < lines.length && !lines[i].trim()) { k++; i++; }
      if (out && i < lines.length) for (let x = 1; x < k; x++) out += '<div class="gap" aria-hidden="true"></div>';
      continue;
    }

    if (/^:::\w/.test(t)) {
      const [, type, arg] = t.match(/^:::(\w+)\s*(.*)$/);
      let depth = 1, j = i + 1;
      for (; j < lines.length; j++) {
        const tt = lines[j].trim();
        if (/^:::\w/.test(tt)) depth++;
        else if (tt === ':::' && --depth === 0) break;
      }
      out += markLn(container(type, arg, lines.slice(i + 1, j), at + 1), at);
      i = j + 1;
      continue;
    }
    let m;
    if ((m = t.match(/^(#{2,4})\s+(.+?)(?:\s+\{#([\w-]+)\})?$/))) {
      const lvl = m[1].length;
      const id = m[3] || `h${++headingCount}`;
      out += markLn(`<h${lvl} id="${id}">${inline(m[2])}</h${lvl}>`, at);
      i++; continue;
    }
    if (t === '---') { out += markLn('<hr>', at); i++; continue; }
    if (t.startsWith('>')) {
      const buf = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) { buf.push(lines[i].trim().replace(/^>\s?/, '')); i++; }
      out += markLn(`<div class="prompt"><pre>${esc(buf.join('\n'))}</pre><button type="button" class="copy" aria-label="${T('複製提示詞')}">${ic('copy')}<span>${T('複製')}</span></button></div>`, at);
      continue;
    }
    if (t.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const r = lines[i].trim();
        if (!/^\|[\s:|-]+\|$/.test(r)) rows.push(r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
        i++;
      }
      const [head, ...body] = rows;
      out += markLn(`<div class="tbl"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c, i) => `<td data-label="${esc(plainText(head[i] || ''))}">${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`, at);
      continue;
    }
    if (/^\[(i|v|a|3d|yt|embed)\s/.test(t)) { out += markLn(media(t), at); i++; continue; }
    if (t.startsWith('- ')) {
      const items = [];
      while (i < lines.length && lines[i].trim().startsWith('- ')) { items.push(lines[i].trim().slice(2)); i++; }
      out += markLn(`<ul>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`, at);
      continue;
    }
    if ((m = t.match(/^(\d+)\.\s/))) {
      const start = +m[1];
      const items = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) { items.push(lines[i].trim().replace(/^\d+\.\s/, '')); i++; }
      out += markLn(`<ol${start > 1 ? ` start="${start}"` : ''}>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</ol>`, at);
      continue;
    }
    const buf = [];
    while (i < lines.length && lines[i].trim() && !isStarter(lines[i].trim())) { buf.push(inline(lines[i].trim())); i++; }
    if (buf.length) out += markLn(`<p>${buf.join('<br>')}</p>`, at);
    else i++;
  }
  return out;
}
const renderMarkup = (src, opt) => {
  headingCount = 0;
  MARK_LINES = !!(opt && opt.lines);
  try { return blocks(String(src).replace(/\r/g, '').split('\n')); } finally { MARK_LINES = false; }
};
const plainText = (src) => String(src)
  .replace(/\[(i|v|a|3d|yt|embed)\s[^\]]*\]/g, ' ')
  .replace(/\[((?:[^\[\]]|\[[^\]]*\])+)\]\([^)]+\)/g, '$1')
  .replace(/\{\{([^{}]{1,10})\}\}/g, ' $1 ')
  .replace(/<br\s*\/?>/gi, ' ')
  .replace(/[*#>|:@?]/g, ' ');

// ---------------------------------------------------------
// 4. 前後比較的拖曳：滑鼠點哪裡分隔線就到哪裡；手指左右滑動才會移動（上下滑照常捲頁面）
//    鍵盤：focus 圓形把手後用方向鍵、Home、End
// ---------------------------------------------------------
function setCompare(view, pct) {
  pct = Math.max(0, Math.min(100, pct));
  view.style.setProperty('--x', `${pct}%`);
  view.querySelector('.cmp-knob').setAttribute('aria-valuenow', Math.round(pct));
}
const compareAt = (view, e) => { const r = view.getBoundingClientRect(); if (r.width) setCompare(view, ((e.clientX - r.left) / r.width) * 100); };
document.addEventListener('pointerdown', (e) => {
  const view = e.target.closest && e.target.closest('.cmp-view');
  if (!view || e.button > 0) return;
  if (e.pointerType === 'mouse') { e.preventDefault(); compareAt(view, e); }
  view.setPointerCapture(e.pointerId);
  view.classList.add('drag');
  const move = (ev) => compareAt(view, ev);
  const end = () => {
    view.classList.remove('drag');
    view.removeEventListener('pointermove', move);
    view.removeEventListener('pointerup', end);
    view.removeEventListener('pointercancel', end);
  };
  view.addEventListener('pointermove', move);
  view.addEventListener('pointerup', end);
  view.addEventListener('pointercancel', end);
});
document.addEventListener('keydown', (e) => {
  const knob = e.target.closest && e.target.closest('.cmp-knob');
  const step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, Home: -100, End: 100 }[e.key];
  if (!knob || step === undefined) return;
  e.preventDefault();
  setCompare(knob.closest('.cmp-view'), +knob.getAttribute('aria-valuenow') + step);
});

// ---------------------------------------------------------
// 5. 3D 模型：點按鈕才載入檢視程式（Google model-viewer，檔案在 assets/vendor/，不從外部網站載入）
// ---------------------------------------------------------
let modelViewerReady = null;
function loadModelViewer() {
  if (!modelViewerReady) {
    modelViewerReady = new Promise((ok, fail) => {
      const s = document.createElement('script');
      s.type = 'module';
      s.src = 'assets/vendor/model-viewer.min.js';
      s.onload = () => customElements.whenDefined('model-viewer').then(ok);
      s.onerror = () => { modelViewerReady = null; fail(new Error('load')); };
      document.head.appendChild(s);
    });
  }
  return modelViewerReady;
}
// YouTube：點縮圖才換成播放器。用 www.youtube.com：公司網路會擋 youtube-nocookie.com（2026-12-17 實測）
document.addEventListener('click', (e) => {
  const btn = e.target.closest && e.target.closest('.yt-load');
  if (!btn) return;
  const f = document.createElement('iframe');
  f.src = `https://www.youtube.com/embed/${btn.dataset.yt}?autoplay=1&rel=0&playsinline=1${+btn.dataset.start ? `&start=${btn.dataset.start}` : ''}`;
  f.title = btn.dataset.name || T('YouTube 影片');
  f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  f.allowFullscreen = true;
  f.referrerPolicy = 'strict-origin-when-cross-origin';   // YouTube 要看得到來源網站，否則會顯示錯誤 153
  btn.replaceWith(f);
  f.focus();
});
document.addEventListener('click', async (e) => {
  const btn = e.target.closest && e.target.closest('.m3d-load');
  if (!btn || btn.disabled) return;
  btn.disabled = true;
  btn.querySelector('.m3d-t').textContent = T('載入中…');
  try {
    await loadModelViewer();
  } catch {
    btn.disabled = false;
    btn.querySelector('.m3d-t').textContent = T('載入失敗，點一下再試一次');
    return;
  }
  const mv = document.createElement('model-viewer');
  mv.setAttribute('src', btn.dataset.src);
  mv.setAttribute('alt', btn.dataset.alt || T('3D 模型'));
  mv.setAttribute('camera-controls', '');
  mv.setAttribute('auto-rotate', '');
  mv.setAttribute('touch-action', 'pan-y');
  mv.setAttribute('shadow-intensity', '1');
  mv.setAttribute('environment-image', 'neutral');
  mv.style.aspectRatio = btn.style.aspectRatio;
  mv.addEventListener('error', () => mv.closest('.fig').classList.add('failed'));
  btn.replaceWith(mv);
});
