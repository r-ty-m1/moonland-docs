// =========================================================
// 編輯後台（edit.html）
// - 正式版（公司網站）：伺服器有 /api/me 時，用公司帳號登入、內容存在伺服器（server/editor.js），儲存後說明中心立刻更新
// - 示範版（GitHub Pages 預覽，沒有伺服器）：登入是模擬的，修改只存在這台電腦的瀏覽器（localStorage ml-editor-demo）
// - 預覽用 markup.js 的 renderMarkup，和說明中心的畫面一樣；內容格式轉換與檢查在 model.js
// - 網址：#pages 頁面列表、#edit/代號 編輯、#new/位置 新增、#todo 待辦清單（#todo 新增文章、#todo/edit 修改文章、#todo/wish 功能許願池）、#shelf 草稿與封存（#drafts #archive #trash 跳到該區；封存與最近刪除可以多選）、#media 圖庫、
//   #survey 訪客問卷（吉吉問的匿名問卷統計）、#log 修改紀錄（內容）、#log/code 網站程式的修改紀錄（server/changelog.json）、#log/push 推上 Github版的紀錄（docs.moonland.ai/push-log.json）、#tools 檢查與備份、#editors 編輯者名單、#help 使用說明
// =========================================================

Object.assign(ICONS, {
  pencil: 'M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4 M13.5 6.5l4 4',
  down: 'M12 5l0 14 M18 13l-6 6 M6 13l6 6',
  trash: 'M4 7l16 0 M10 11l0 6 M14 11l0 6 M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12 M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3',
  plus: 'M12 5l0 14 M5 12l14 0',
  restore: 'M9 14l-4 -4l4 -4 M5 10h11a4 4 0 1 1 0 8h-1',
  logout: 'M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2 M9 12h12l-3 -3 M18 15l3 -3',
  bold: 'M7 5h6a3.5 3.5 0 0 1 0 7h-6z M13 12h1a3.5 3.5 0 0 1 0 7h-7v-7',
  heading: 'M7 12h10 M7 5v14 M17 5v14 M15 19h4 M15 5h4 M5 19h4 M5 5h4',
  link: 'M9 15l6 -6 M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464 M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463',
  list: 'M9 6l11 0 M9 12l11 0 M9 18l11 0 M5 6l0 .01 M5 12l0 .01 M5 18l0 .01',
  steps: 'M11 6h9 M11 12h9 M12 18h8 M4 16a2 2 0 1 1 4 0c0 .591 -.5 1 -1 1.5l-3 2.5h4 M6 10v-6l-2 2',
  bulb: 'M3 12h1m8 -9v1m8 8h1m-15.4 -6.4l.7 .7m12.1 -.7l-.7 .7 M9 16a5 5 0 1 1 6 0a3.5 3.5 0 0 0 -1 3a2 2 0 0 1 -4 0a3.5 3.5 0 0 0 -1 -3 M9.7 17l4.6 0',
  alert: 'M12 9v4 M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z M12 16h.01',
  table: 'M3 5a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14z M3 10h18 M10 3v18',
  prompt: 'M5 7l5 5l-5 5 M12 19l7 0',
  columns: 'M4 4h6v16h-6z M14 4h6v16h-6z',
  compare: 'M12 3v18 M8 5h-3a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h3 M16 5h3a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-3',
  folder: 'M5 4h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2',
  file: 'M14 3v4a1 1 0 0 0 1 1h4 M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z',
  lock: 'M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6z M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0 M8 11v-4a4 4 0 1 1 8 0v4',
  grip: 'M9 5m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0 M9 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0 M9 19m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0 M15 5m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0 M15 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0 M15 19m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0',
  listadd: 'M9 6h11 M9 12h11 M9 18h4 M5 6v.01 M5 12v.01 M5 18v.01 M18 15v6 M15 18h6',
  archive: 'M3 4m0 2a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v0a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-10 M10 12l4 0',
  megaphone: 'M18 8a3 3 0 0 1 0 6 M10 8v11a1 1 0 0 1 -1 1h-1a1 1 0 0 1 -1 -1v-5 M12 8h0l4.524 -3.77a.9 .9 0 0 1 1.476 .692v12.156a.9 .9 0 0 1 -1.476 .692l-4.524 -3.77h-8a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1h8',
  pin: 'M15 4.5l-4 4l-4 1.5l-1.5 1.5l7 7l1.5 -1.5l1.5 -4l4 -4 M9 15l-4.5 4.5 M14.5 4l5.5 5.5',
});

const STORE = 'ml-editor-demo';
const WHO = 'ml-editor-demo-user';
const ROLES = { owner: '主管理員', editor: '編輯者' };
const OUTSIDER = { no: 'A0003', name: '陳大同' };   // 示範「登入了但不在名單上」的同事
const LEVELS = ['', '新手', '進階', '團隊'];
// 圖示挑選區預設收合（2026-12-04 使用者要求，不要佔編輯畫面），摘要列顯示目前選的圖示
const ICON_ZH = { rocket: '火箭', coin: '錢幣', key: '鑰匙', grid: '格子', chat: '對話', image: '圖片', video: '影片', flask: '燒瓶', music: '音樂', planet: '星球', sparkles: '星光', layers: '圖層', users: '多人', shield: '盾牌', help: '問號', history: '紀錄', mail: '信件', message: '訊息', globe: '地球', clock: '時鐘', book: '書本', bulb: '燈泡', wand: '魔術棒', palette: '調色盤', camera: '相機', film: '底片', mic: '麥克風', code: '程式', folder: '資料夾', briefcase: '公事包', chart: '長條圖', sliders: '調整', bell: '鈴鐺', inbox: '收件匣', calendar: '日曆', user: '個人', school: '學校', lock: '鎖', card: '信用卡', gift: '禮物', heart: '愛心', star: '星星', target: '目標', map: '地圖', link: '連結', download: '下載' };
const iconNow = (k) => (k && ICONS[k] ? `${ic(k)}<b>${ICON_ZH[k] || k}</b>` : '<b>無</b>');
const ICON_CHOICES = ['rocket', 'coin', 'key', 'grid', 'chat', 'image', 'video', 'flask', 'music', 'planet', 'sparkles', 'layers', 'users', 'shield', 'help', 'history', 'mail', 'message', 'globe', 'clock',
  'book', 'bulb', 'wand', 'palette', 'camera', 'film', 'mic', 'code', 'folder', 'briefcase', 'chart', 'sliders', 'bell', 'inbox', 'calendar', 'user', 'school', 'lock', 'card', 'gift', 'heart', 'star', 'target', 'map', 'link', 'download'];
const app = document.getElementById('app');
const clone = (x) => JSON.parse(JSON.stringify(x));
const now = () => new Date().toISOString();
const fmt = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

// ---------------------------------------------------------
// 1. 資料：格式見 model.js
//    sections：[{ label, rows: [{ id, groups?: [{ g, items: [頁面代號] }] }] }]
//    pages：{ 代號: { t 標題, n 目錄名稱, d 摘要, tag, icon, level, minutes, models, tool, body, system? } }
//    正式版從伺服器讀（boot），示範版第一次開啟時從說明中心目前的內容（data/*.js）複製一份
// ---------------------------------------------------------
let LIVE = null;   // 正式版：{ login: 'oidc'|'dev'|'none', user, role }；示範版是 null
function initialState() {
  return {
    v: 2, ...Model.fromSite(window.ARTICLES || {}, window.SECTIONS, window.DRAFTS), history: {}, log: [], trash: [], archive: [], todos: [], wishes: [], uploads: {}, nextMedia: 9001,
    editors: [
      { no: 'A0001', name: '王小明', role: 'owner', at: now() },
      { no: 'A0002', name: '林小華', role: 'editor', at: now() },
    ],
  };
}

let S = null;
let me = null;
// 最近刪除只留 30 天（伺服器存檔時也會清）
const TRASH_DAYS = 30;
const freshTrash = (arr) => (arr || []).filter((x) => x && Date.parse(x.at) > Date.now() - TRASH_DAYS * 864e5);
function loadDemo() {
  try { S = JSON.parse(localStorage.getItem(STORE)); } catch (e) {}
  if (!S || S.v !== 2) S = initialState();
  S.archive = S.archive || [];
  S.todos = S.todos || [];
  S.wishes = S.wishes || [];
  S.trash = freshTrash(S.trash);
  Object.assign(MEDIA, S.uploads);
  try { me = JSON.parse(localStorage.getItem(WHO)); } catch (e) {}
}

// 正式版的讀寫都帶 x-ml-editor 標頭（伺服器用它擋掉別的網站偽造的請求）
const api = (url, opt = {}) => fetch(url, { cache: 'no-store', ...opt, headers: { 'x-ml-editor': '1', ...(opt.headers || {}) } })
  .catch(() => { throw new Error(`連不到網站伺服器（${errTime()}），請確認網路`); });
// 錯誤訊息帶上代碼與時間（2026-12-01 使用者要求，同事存檔失敗時才查得出原因）。
// 我們的伺服器回的錯誤一定是 JSON；不是 JSON 表示請求沒到網站伺服器（正在部署新程式，或被網路、Proxy、瀏覽器擴充功能、Cloudflare 擋下）
const errTime = () => new Date().toLocaleTimeString('zh-TW', { hour12: false });
// 讀回應：是 JSON 就解析；不是（別的地方擋下回的網頁）就留下原文，錯誤訊息才看得出是誰擋的
async function jsonOf(r) {
  const t = await r.text().catch(() => '');
  try { return JSON.parse(t); } catch (e) { return { __raw: t }; }
}
function errOf(r, j, fallback) {
  const ours = /json/.test(r.headers.get('content-type') || '');
  const why = (j && j.error) || (ours ? fallback : '請求沒有到達網站伺服器（可能剛好在更新程式，或被網路、瀏覽器擴充功能擋下）');
  // 不是我們的伺服器回的：附上回應者（server 標頭、Cloudflare 的 Ray ID）和網頁標題或前幾個字（2026-12-01 查同事存檔被 400／403 擋下）
  let who = '';
  if (!ours) {
    const raw = String((j && j.__raw) || '');
    const title = (raw.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1];
    const text = (title || raw.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim().slice(0, 80);
    who = [r.headers.get('server') && `回應者 ${r.headers.get('server')}`, r.headers.get('cf-ray') && `Ray ${r.headers.get('cf-ray')}`, text && `「${text}」`].filter(Boolean).join('，');
  }
  return `${why}（代碼 ${r.status}，${errTime()}${who ? `，${who}` : ''}）`;
}
async function loadLive() {
  const r = await api('api/editor/state');
  if (!r.ok) throw new Error(`state ${r.status}`);
  S = await r.json();
  S.archive = S.archive || [];
  S.todos = S.todos || [];
  S.wishes = S.wishes || [];
  S.trash = freshTrash(S.trash);
  Object.assign(MEDIA, S.uploads);
}

// 存檔。示範版存在瀏覽器；正式版送到伺服器，一次只送一個，回傳 Promise<是否成功>
let saveChain = Promise.resolve(true);
function persist() {
  if (!LIVE) {
    try { localStorage.setItem(STORE, JSON.stringify(S)); return true; }
    catch (e) { toast('這台電腦的瀏覽器空間不夠，剛才的修改沒有存起來。示範版容量有限，請少放幾張大圖。'); return false; }
  }
  saveChain = saveChain.then(async () => {
    let msg;
    // 儲存中要看得出來；網路卡住時最多等 2 分鐘就放棄並說明（2026-12-01：同事按儲存後畫面完全沒反應）
    const st = document.getElementById('edState');
    if (st) st.textContent = '儲存中…';
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 120e3);
    try {
      const r = await api('api/editor/state', { method: 'PUT', signal: ac.signal, headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ rev: S.rev, sections: S.sections, pages: S.pages, history: S.history, log: S.log, trash: S.trash, archive: S.archive, todos: S.todos, wishes: S.wishes, editors: S.editors }) });
      const j = await jsonOf(r);
      if (r.ok) { S.rev = j.rev; S.editors = j.editors; return true; }
      msg = r.status === 409 ? '其他人剛剛也改了內容，已載入最新的版本；你剛才的動作沒有存到，請再做一次。'
        : r.status === 401 ? '登入已經過期，請重新整理頁面再登入一次。'
        : `沒有存成功：${errOf(r, j, '伺服器出了問題')}`;
    } catch (e) {
      msg = ac.signal.aborted ? `等了 2 分鐘伺服器都沒有回應（${errTime()}），剛才的修改可能沒有存起來。已重新載入伺服器上的內容，請確認後再試一次；一直這樣請換個網路或瀏覽器試試。`
        : `連不到伺服器（${errTime()}），剛才的修改沒有存起來。請確認網路後再試一次。`;
    } finally { clearTimeout(timer); if (st && st.textContent === '儲存中…') st.textContent = dirty ? '有尚未儲存的修改' : ''; }
    // 沒存成功：重新讀伺服器的內容，畫面才不會顯示沒存到的修改（正在編輯的內容會保留）
    try { await loadLive(); } catch (e) {}
    render(!!draft);
    toast(msg);
    return false;
  });
  return saveChain;
}

const myRole = () => {
  if (LIVE) return LIVE.role;
  const e = me && S.editors.find((x) => x.no === me.no);
  return e ? e.role : null;
};
function addLog(action, id, title) {
  S.log.unshift({ at: now(), by: me.name, action, id, t: title });
  S.log.length = Math.min(S.log.length, 300);
}

// ---------------------------------------------------------
// 2. 位置：頁面放在「大分類底下直接列出」(s0) 或「某個分類的某個小標底下」(c:分類代號:第幾個小標)
// ---------------------------------------------------------
function allLists() {
  const out = [];
  S.sections.forEach((sec, si) => {
    out.push({ key: `s${si}`, label: `${sec.label}（直接列在目錄上）`, arr: sec.rows, top: true });
    sec.rows.forEach((r) => (r.groups || []).forEach((g, gi) => {
      out.push({ key: `c:${r.id}:${gi}`, label: `${sec.label} › ${S.pages[r.id].t}${g.g ? ` › ${g.g}` : ''}`, arr: g.items, top: false });
    }));
  });
  return out;
}
const listOf = (key) => allLists().find((l) => l.key === key);
const idOf = (x) => (typeof x === 'string' ? x : x.id);
function locate(id) {
  for (const l of allLists()) {
    const i = l.arr.findIndex((x) => idOf(x) === id);
    if (i >= 0) return { ...l, i };
  }
  return null;
}
const rowOf = (id) => { const l = locate(id); return l && l.top ? l.arr[l.i] : null; };
const isCat = (id) => !!(rowOf(id) || {}).groups;

// 搬到另一個位置：放到該處最後面
function moveTo(id, key) {
  const from = locate(id);
  if (!from || from.key === key) return;
  const [x] = from.arr.splice(from.i, 1);
  const to = listOf(key);
  to.arr.push(to.top ? (typeof x === 'string' ? { id: x } : x) : idOf(x));
}

// ---------------------------------------------------------
// 3. 畫面共用
// ---------------------------------------------------------
const tagHtml = (tag) => (tag ? `<span class="tag">${esc(tag)}</span>` : '');
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 4000);
}
// 上方的功能列：常用的排成一排（有圖示，數量用小圓點），不常用的收在「更多」；使用說明在右上角
// 2026-11-23 使用者覺得原本 10 個分頁太亂、會折成兩排，改成這樣
function tabs(cur) {
  const drafts = Object.values(S.pages).filter((p) => p.draft).length;
  const todo = S.todos.filter((t) => t.status !== 'done').length;
  const bn = boardNew();
  const num = (n, label, cls = '') => (n ? `<span class="ed-tabn${cls}" aria-label="${label}">${n}</span>` : '');
  const main = [
    ['pages', 'file', '頁面'],
    ['board', 'megaphone', '布告欄', num(bn, `${bn} 則新內容`, ' new')],
    ['todo', 'listadd', '待辦', num(todo, `${todo} 項還沒完成`)],
    ['media', 'image', '圖庫'],
    ['shelf', 'archive', '草稿與封存', num(drafts, `${drafts} 篇草稿`)],
    ['log', 'history', '修改紀錄'],
  ];
  const more = [['survey', 'message', '訪客問卷'], ['tools', 'shield', '檢查與備份']];
  if (myRole() === 'owner') more.push(['editors', 'users', '編輯者名單']);
  const inMore = more.find(([k]) => k === cur);
  const link = ([k, icon, t, extra = ''], cls = '') => `<a class="${cls}" href="#${k}"${k === cur ? ' aria-current="page"' : ''}>${ic(icon)}<span>${t}</span>${extra}</a>`;
  return `<nav class="ed-tabs" aria-label="後台功能">${main.map((x) => link(x)).join('')}
    <details class="ed-tabmore">
      <summary${inMore ? ' aria-current="page"' : ''}>${ic(inMore ? inMore[1] : 'grid')}<span>${inMore ? inMore[2] : '更多'}</span>${ic('chev', 'ic ed-tabmore-chev')}</summary>
      <div class="ed-tabmenu" role="menu">${more.map((x) => link(x, 'ed-tabitem')).join('')}</div>
    </details></nav>`;
}
function paintWho() {
  const who = document.getElementById('who');
  if (!me) { who.innerHTML = ''; return; }
  const r = myRole();
  who.innerHTML = `${r ? `<a class="ed-helplink" href="#help" title="使用說明"${/^#help/.test(location.hash) ? ' aria-current="page"' : ''}>${ic('help')}<span>使用說明</span></a>` : ''}
    ${r ? bellHtml() : ''}
    <span class="ed-me"><b>${esc(me.name)}</b><small>${r ? ROLES[r] : '沒有編輯權限'}</small></span>
    <button type="button" class="icon-btn" data-act="logout" aria-label="登出" title="登出">${ic('logout')}</button>`;
}

// ---------------------------------------------------------
// 4. 登入：正式版用公司帳號（伺服器處理），示範版是模擬的
// ---------------------------------------------------------
function viewLogin() {
  if (LIVE) {
    const next = encodeURIComponent(location.pathname + location.hash);
    return `<div class="ed-login">
      <span class="ed-login-ic">${ic('lock')}</span>
      <h1>登入編輯後台</h1>
      ${LIVE.login === 'none'
        ? '<div class="ed-note"><b>還沒接上公司帳號登入</b>網站要部署到公司平台、開啟公司帳號登入後才能編輯。請聯絡網站負責人或平台組。</div>'
        : `<p>用<b>公司帳號</b>登入，不用另外記密碼。</p>
          ${LIVE.login === 'dev' ? '<div class="ed-note"><b>本機測試模式</b>這台伺服器還沒接公司帳號，登入時直接輸入員工編號。</div>' : ''}
          <p><a class="ed-btn ed-primary" href="api/auth/login?next=${next}">用公司帳號登入</a></p>`}
    </div>`;
  }
  const people = [...S.editors, ...(S.editors.some((e) => e.no === OUTSIDER.no) ? [] : [{ ...OUTSIDER, role: null }])];
  const desc = { owner: '可以編輯頁面，也能決定誰是編輯者', editor: '可以新增、修改、刪除與排序頁面', null: '公司同事，但不在編輯者名單上' };
  return `<div class="ed-login">
    <span class="ed-login-ic">${ic('lock')}</span>
    <h1>登入編輯後台</h1>
    <p>正式版會直接用<b>公司帳號</b>登入，不用另外記密碼。</p>
    <div class="ed-note"><b>示範版還沒接上公司帳號</b>請選一個身分模擬登入，看看不同權限的人會看到什麼。</div>
    <div class="ed-people">${people.map((p) => `<button type="button" class="ed-person" data-act="login" data-no="${esc(p.no)}" data-name="${esc(p.name)}">
      <b>${esc(p.name)}<span class="chip${p.role ? ' brand' : ''}">${p.role ? ROLES[p.role] : '沒有權限'}</span></b>
      <small>員工編號 ${esc(p.no)}｜${desc[p.role]}</small></button>`).join('')}</div>
  </div>`;
}
function viewDenied() {
  return `<div class="ed-login">
    <span class="ed-login-ic">${ic('lock')}</span>
    <h1>你目前沒有編輯權限</h1>
    <p>${esc(me.name)}，你已經用公司帳號登入（員工編號 ${esc(me.no)}），但不在編輯者名單上。</p>
    <p>需要編輯說明中心的話，請主管理員把你的員工編號加進「編輯者名單」。</p>
    <p><a href="./">回到說明中心 →</a>　<button type="button" class="ed-link" data-act="logout">${LIVE ? '登出' : '換個身分登入'}</button></p>
  </div>`;
}

// ---------------------------------------------------------
// 5. 頁面列表：新增、刪除、排序
// ---------------------------------------------------------
// 「已修改」只標今天（這台電腦的日期）改過的頁面，隔天就不再顯示（2026-11-26 使用者要求，原本改過就一直留著）
const dayOf = (t) => { const d = new Date(t); return isNaN(d) ? '' : `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const modToday = (id) => { const h = S.history[id]; return !!(S.pages[id] && h && h[0] && h[0].at && dayOf(h[0].at) === dayOf(Date.now())); };
const enStale = (id) => !!S.pages[id] && Model.enState(S.pages[id]) === 'stale';
function badge(id) {
  const p = S.pages[id];
  const en = enBadge(id);
  if (p.draft) return '<span class="chip ed-draft">草稿</span>' + en;
  if (p.isNew) return '<span class="chip ed-new">新頁面</span>' + en;
  if (modToday(id)) return '<span class="chip ed-mod" title="今天改過">今天修改</span>' + en;
  return en;
}
// 英文版的狀態（model.js 的 enState）：EN 草稿、EN 待更新（中文改過）、EN（已公開）
function enBadge(id) {
  const st = Model.enState(S.pages[id]);
  if (st === 'draft') return '<span class="chip ed-en" title="英文版還是草稿，說明中心切到英文時先顯示中文">EN 草稿</span>';
  if (st === 'stale') return '<span class="chip ed-en stale" title="中文在翻譯之後改過，英文要跟著更新">EN 待更新</span>';
  if (st === 'ok') return '<span class="chip ed-en ok" title="英文版已公開">EN</span>';
  return '';
}
// 封存鈕：從目錄拿下來放進封存（要刪除請到「草稿與封存」）
function acts(id, canDelete) {
  const name = esc(S.pages[id].n || S.pages[id].t);
  const n = fixesFor(id).length;
  return `<span class="ed-acts">
    ${n ? `<a class="chip ed-fixn" href="#todo/edit" title="這頁有 ${n} 個還沒完成的修改待辦">待修改 ${n}</a>` : ''}
    ${S.pages[id].system ? '' : `<button type="button" class="icon-btn sm" data-act="todo-fix" data-id="${id}" aria-label="記下「${name}」要修改的地方" title="記下要修改的地方（加進待辦清單）">${ic('listadd')}</button>`}
    <button type="button" class="icon-btn sm ed-del" data-act="del" data-id="${id}" aria-label="封存「${name}」" title="${canDelete === true ? '封存' : esc(canDelete)}"${canDelete === true ? '' : ' disabled'}>${ic('archive')}</button>
  </span>`;
}
// 拖曳把手：滑鼠或手指按住拖到別的位置（可以跨分類）；鍵盤聚焦後按上下鍵移動
function grip(id) {
  const name = esc(S.pages[id].n || S.pages[id].t);
  return `<button type="button" class="ed-grip" data-drag="${id}" aria-label="調整「${name}」的位置：拖曳，或按上下鍵" title="按住拖曳，調整順序或搬到別的分類">${ic('grip')}</button>`;
}
function itemLi(id) {
  const p = S.pages[id];
  if (p.system) {
    return `<li class="ed-item" data-id="${id}">${grip(id)}<span class="ed-name is-sys">${p.icon ? ic(p.icon) : ic('file')}<span><b>${esc(p.t)}</b><small>系統頁面，內容不能在這裡修改</small></span></span>${acts(id, '系統頁面不能刪除')}</li>`;
  }
  return `<li class="ed-item" data-id="${id}">${grip(id)}<a class="ed-name" href="#edit/${id}">${ic(p.icon || 'file')}<span><b>${esc(p.n || p.t)}${tagHtml(p.tag)}${badge(id)}</b>${p.n && p.n !== p.t ? `<small>${esc(p.t)}</small>` : ''}</span></a>${acts(id, true)}</li>`;
}
// 摺疊：記在這台電腦（sec:大分類序號、cat:分類代號），搜尋時全部展開
const FOLD = 'ml-editor-fold';
let folded = new Set();
try { folded = new Set(JSON.parse(localStorage.getItem(FOLD) || '[]')); } catch (x) {}
function saveFold() { try { localStorage.setItem(FOLD, JSON.stringify([...folded])); } catch (x) {} }
const foldBtn = (key, label) => `<button type="button" class="ed-fold" data-act="fold" data-fold="${key}" aria-expanded="${!folded.has(key)}" aria-label="${folded.has(key) ? '展開' : '收合'}「${esc(label)}」" title="${folded.has(key) ? '展開' : '收合'}">${ic('chev')}</button>`;
let pageQuery = '';
let pageFilter = '';   // '' 全部、'today' 今天修改、'stale' EN 待更新（2026-11-26 使用者要求）
let pagesScroll = 0;
function catLi(r) {
  const p = S.pages[r.id];
  const count = r.groups.reduce((n, g) => n + g.items.length, 0);
  const many = r.groups.length > 1;
  const fk = `cat:${r.id}`;
  return `<li class="ed-cat${folded.has(fk) ? ' is-folded' : ''}" data-id="${r.id}" data-fold-box="${fk}">
    <div class="ed-item">${grip(r.id)}${foldBtn(fk, p.t)}<a class="ed-name" href="#edit/${r.id}">${ic(p.icon || 'folder')}<span><b>${esc(p.t)}<span class="chip">分類・${count} 頁</span>${tagHtml(p.tag)}${badge(r.id)}</b></span></a>${acts(r.id, count ? '分類裡還有頁面，先把頁面搬走或封存，才能封存分類' : true)}</div>
    <div class="ed-kids">${r.groups.map((g, gi) => {
      const k = `c:${r.id}:${gi}`;
      return `${many || g.g ? `<div class="ed-sub">${esc(g.g || '（沒有小標）')}</div>` : ''}
        <ul class="ed-list" data-key="${k}">${g.items.map((id) => itemLi(id)).join('')}</ul>
        <a class="ed-add" href="#new/${k}">${ic('plus')}在${esc(g.g ? `「${g.g}」` : `「${p.t}」`)}新增頁面</a>`;
    }).join('')}</div>
  </li>`;
}
function viewPages() {
  const ids = Object.keys(S.pages).filter((k) => !S.pages[k].system);
  const changed = ids.filter(modToday).length;
  const stale = ids.filter(enStale).length;
  const fbtn = (key, label, n) => `<button type="button" class="ed-filter" data-act="page-filter" data-f="${key}" aria-pressed="${pageFilter === key}">${label}<span>${n}</span></button>`;
  return `${tabs('pages')}${noticeBar()}${dueBar()}
    <div class="ed-head"><div><h1>頁面</h1><p class="ed-hint">點頁面名稱開始編輯；按住左邊的 ${ic('grip', 'ic sm')} 拖曳，可以調整在左側目錄裡的順序，或拖進別的分類。按 ${ic('listadd', 'ic sm')} 記下某篇要修改的地方。${LIVE ? '修改儲存後，說明中心馬上就會更新。' : '標示「今天修改」「新頁面」的是這台電腦上的示範修改。'}</p></div></div>
    <div class="ed-pagebar">
      <label class="ed-pageq">${ic('search')}<span class="vh">找頁面</span><input type="search" id="pageQ" placeholder="找頁面：輸入標題或網址代號" value="${esc(pageQuery)}" autocomplete="off"></label>
      <span class="ed-row-acts"><button type="button" class="ed-btn" data-act="fold-all">全部收合</button><button type="button" class="ed-btn" data-act="unfold-all">全部展開</button></span>
      <span class="ed-tagbar ed-pagefilter" role="group" aria-label="篩選頁面">${fbtn('today', '今天修改', changed)}${fbtn('stale', 'EN 待更新', stale)}</span>
      <nav class="ed-jump" aria-label="跳到大分類">${S.sections.map((sec, si) => `<button type="button" class="ed-filter" data-act="jump" data-si="${si}">${esc(sec.label)}</button>`).join('')}</nav>
    </div>
    <p class="ed-hint ed-noresult" id="pageNone" hidden>${pageFilter === 'today' ? '今天還沒有修改過的頁面。' : pageFilter === 'stale' ? '沒有要補英文的頁面。' : '找不到符合的頁面。'}</p>
    ${S.sections.map((sec, si) => `<section class="ed-sec${folded.has(`sec:${si}`) ? ' is-folded' : ''}" id="psec${si}" aria-labelledby="sec${si}" data-fold-box="sec:${si}">
      <div class="ed-sec-head">${foldBtn(`sec:${si}`, sec.label)}<h2 id="sec${si}">${esc(sec.label)}</h2>
        <button type="button" class="ed-link" data-act="rename-sec" data-si="${si}">改名稱</button>
        <button type="button" class="ed-link" data-act="rename-sec-en" data-si="${si}" title="說明中心切到英文時顯示的名稱">${sec.en ? `英文：${esc(sec.en)}` : '加英文名稱'}</button></div>
      <div class="ed-sec-body">
      <ul class="ed-list" data-key="s${si}" data-top="1">${sec.rows.map((r) => (r.groups ? catLi(r) : itemLi(r.id))).join('')}</ul>
      <div class="ed-adds"><a class="ed-add" href="#new/s${si}">${ic('plus')}新增頁面</a><button type="button" class="ed-add" data-act="add-cat" data-si="${si}">${ic('folder')}新增分類</button></div>
      </div>
    </section>`).join('')}
    <p class="ed-hint ed-count">${changed ? `今天有 ${changed} 頁${LIVE ? '在後台改過' : '在這台電腦上改過'}。` : ''}</p>`;
}
// 找頁面：只留下標題、目錄名稱或網址代號符合的頁面（分類符合就整個分類都留）
// 按了「今天修改」「EN 待更新」時，只留下符合的頁面（和搜尋字可以一起用）
function filterPages() {
  const text = pageQuery.trim().toLowerCase();
  const q = text || pageFilter;
  app.classList.toggle('is-searching', !!q);
  let hits = 0;
  const byFilter = (id) => (pageFilter === 'today' ? modToday(id) : pageFilter === 'stale' ? enStale(id) : true);
  const match = (id) => { const p = S.pages[id]; return !!p && byFilter(id) && (!text || [p.t, p.n, id].some((v) => v && String(v).toLowerCase().includes(text))); };
  app.querySelectorAll('.ed-sec').forEach((sec) => {
    let secHit = 0;
    sec.querySelectorAll(':scope > .ed-sec-body > ul > li[data-id]').forEach((li) => {
      if (li.classList.contains('ed-cat')) {
        const catHit = !q || match(li.dataset.id);
        let kid = 0;
        li.querySelectorAll('.ed-kids li[data-id]').forEach((k) => { const ok = catHit || match(k.dataset.id); k.hidden = !ok; if (ok) kid++; });
        li.hidden = !(catHit || kid);
        if (!li.hidden) { secHit++; hits += q ? (catHit ? 1 : 0) + kid : 1; }
      } else {
        li.hidden = !!q && !match(li.dataset.id);
        if (!li.hidden) { secHit++; hits++; }
      }
    });
    sec.hidden = !!q && !secHit;
  });
  const none = document.getElementById('pageNone');
  if (none) none.hidden = !q || hits > 0;
}

// 把頁面搬到某個位置（key 見 allLists）的第 i 個。分類只能放在大分類底下
const placeName = (key) => listOf(key).label.replace('（直接列在目錄上）', '');
function movePage(id, key, i) {
  const from = locate(id);
  const to = listOf(key);
  if (!from || !to || (isCat(id) && !to.top)) { render(); return; }
  if (from.key === key && from.i === i) { render(); return; }
  const [x] = from.arr.splice(from.i, 1);
  to.arr.splice(i, 0, to.top ? (typeof x === 'string' ? { id: x } : x) : idOf(x));
  addLog(from.key === key ? '調整順序' : `搬到「${placeName(key)}」`, id, S.pages[id].t);
  persist();
  render();
  if (from.key !== key) toast(`已把「${S.pages[id].t}」搬到「${placeName(key)}」。`);
  const g = app.querySelector(`.ed-grip[data-drag="${id}"]`);
  if (g) g.focus({ preventScroll: true });
}

// 拖曳：按住把手移動，經過的位置即時讓開；放開才存檔。按 Esc 取消
let drag = null;
app.addEventListener('pointerdown', (e) => {
  const g = e.target.closest('.ed-grip');
  if (!g || e.button > 0 || drag) return;
  const li = g.closest('li[data-id]');
  e.preventDefault();
  drag = { id: li.dataset.id, li, home: li.parentElement, list: li.parentElement.dataset.list || '', cat: li.classList.contains('ed-cat'), pid: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, started: false, timer: 0 };
  try { g.setPointerCapture(e.pointerId); } catch (x) {}
});
function placeDrag() {
  const el = document.elementFromPoint(drag.x, drag.y);
  if (!el) return;
  let ul = el.closest('ul.ed-list[data-key]');
  if (!ul || !app.contains(ul)) return;
  if (drag.list ? ul !== drag.home : ul.dataset.list) return;
  if (drag.cat && ul.dataset.top !== '1') ul = ul.parentElement.closest('ul.ed-list[data-top="1"]');
  // 停在分類的小標或「新增頁面」上：先不動，避免頁面在分類前後跳來跳去
  else if (!drag.cat && el.closest('.ed-kids') && !el.closest('.ed-kids ul.ed-list')) return;
  if (!ul) return;
  let before = null;
  for (const c of ul.children) {
    if (c === drag.li || !c.matches('li[data-id]')) continue;
    const box = (c.querySelector(':scope > .ed-item') || c).getBoundingClientRect();
    if (drag.y < box.top + box.height / 2) { before = c; break; }
  }
  if (drag.li.parentElement === ul && drag.li.nextElementSibling === before) return;
  ul.insertBefore(drag.li, before);
}
document.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.pid) return;
  drag.x = e.clientX; drag.y = e.clientY;
  if (!drag.started) {
    if (Math.abs(drag.y - drag.sy) + Math.abs(drag.x - drag.sx) < 5) return;
    drag.started = true;
    document.body.classList.add('ed-dragging');
    drag.li.classList.add('is-dragging');
    // 拖到畫面上下邊緣時自動捲動
    drag.timer = setInterval(() => {
      const edge = 70;
      const d = drag.y < edge ? -(edge - drag.y) / 4 : drag.y > innerHeight - edge ? (drag.y - innerHeight + edge) / 4 : 0;
      if (d) { scrollBy(0, d); placeDrag(); }
    }, 16);
  }
  placeDrag();
});
function endDrag(e, cancel) {
  if (!drag || (e && e.pointerId !== drag.pid)) return;
  const d = drag;
  drag = null;
  clearInterval(d.timer);
  document.body.classList.remove('ed-dragging');
  d.li.classList.remove('is-dragging');
  if (!d.started) return;
  if (cancel) { render(); return; }
  const ul = d.li.parentElement;
  if (d.list) { moveTodo(d.id, [...ul.children].filter((c) => c.matches('li[data-id]')).indexOf(d.li)); return; }
  movePage(d.id, ul.dataset.key, [...ul.children].filter((c) => c.matches('li[data-id]')).indexOf(d.li));
}
document.addEventListener('pointerup', (e) => endDrag(e));
document.addEventListener('pointercancel', (e) => endDrag(e, true));
document.addEventListener('keydown', (e) => {
  if (drag && e.key === 'Escape') { endDrag(null, true); return; }
  const g = e.target.closest && e.target.closest('.ed-grip');
  if (!g || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
  e.preventDefault();
  if (g.dataset.list) { const t = S.todos.find((x) => x.id === g.dataset.drag); const i = t ? openTodos(todoKind(t)).indexOf(t) : -1; moveTodo(g.dataset.drag, i + (e.key === 'ArrowUp' ? -1 : 1)); return; }
  const l = locate(g.dataset.drag);
  const j = l.i + (e.key === 'ArrowUp' ? -1 : 1);
  if (j < 0 || j >= l.arr.length) return;
  movePage(g.dataset.drag, l.key, j);
});

// 從目錄拿下來放進封存，記得原本的位置，之後可以放回
function takeDown(id) {
  const p = S.pages[id];
  const l = locate(id);
  const [row] = l.arr.splice(l.i, 1);
  S.archive.unshift({ id, key: l.key, row: clone(row), page: clone(p), at: now(), by: me.name });
  delete S.pages[id];
  addLog('封存', id, p.t);
  persist();
  toast(`已封存「${p.t}」，說明中心看不到了；可以在「草稿與封存」放回目錄或刪除。`);
  render();
}

// ---------------------------------------------------------
// 6. 編輯頁面
// ---------------------------------------------------------
let draft = null;   // 編輯中的頁面：{ id, isNew, where, groups?, ...頁面欄位 }
let dirty = false;

function newId() {
  let n = 1;
  while (S.pages[`page-${n}`] || S.trash.some((x) => x.id === `page-${n}`) || S.archive.some((x) => x.id === `page-${n}`)) n++;
  return `page-${n}`;
}
function startDraft(id, newKey) {
  if (newKey) {
    const l = listOf(newKey);
    if (!l) return null;
    return { id: newId(), isNew: true, where: newKey, t: '', n: '', d: '', tag: '', icon: l.top ? 'sparkles' : '', level: '', minutes: '', models: '', tool: '', body: '' };
  }
  const p = S.pages[id];
  if (!p || p.system) return null;
  const l = locate(id);
  const row = rowOf(id);
  return { ...clone(p), isNew: false, id, origId: id, where: l.key, lang: 'zh', groups: row && row.groups ? row.groups.map((g, gi) => ({ g: g.g, en: g.en || '', n: g.items.length, src: gi })) : null };
}

function whereOptions(d) {
  return allLists().filter((l) => (d.groups ? l.top : true) && !(l.key.startsWith(`c:${d.origId}:`)))
    .map((l) => `<option value="${l.key}"${l.key === d.where ? ' selected' : ''}>${esc(l.label)}</option>`).join('');
}
const TOOLS = [
  ['heading', '小標題', 'heading'], ['bold', '粗體', 'bold'], ['link', '連結', 'link'], ['list', '清單', 'list'],
  ['steps', '步驟', 'steps'], ['tip', '提示框', 'bulb'], ['warn', '注意框', 'alert'], ['table', '表格', 'table'],
  ['prompt', '提示詞', 'prompt'], ['image', '圖片', 'image'], ['compare', '前後比較', 'compare'], ['row', '並排', 'columns'], ['help', '寫法說明', 'help'],
];
// 英文版的編輯欄位：標題、目錄名稱、摘要、英文草稿；圖片、程度、放在哪裡等沿用中文
function enFields(d) {
  const e = d.en || { t: '', n: '', d: '', body: '', draft: true };
  const stale = e.src && e.src !== Model.zhSig(d);
  return `<div class="ed-fields">
      <p class="ed-hint wide">英文版只有標題、目錄名稱、摘要和內文要填；程度、閱讀時間、圖片、放在哪裡都沿用中文版。說明中心切到英文時，這頁還沒有英文或英文還是草稿，就先顯示中文。</p>
      ${e.by === 'AI 翻譯（待審）' && e.draft ? '<div class="ed-note wide"><b>這份英文是 AI 翻譯的</b>請對照中文看過一遍（特別是功能名稱要和 moonland.ai 英文版一致），沒問題再取消「英文草稿」並儲存。</div>' : ''}
      ${stale ? `<div class="ed-note ed-stale wide"><b>中文在英文翻譯之後改過</b>請對照中文，把改過的地方也更新到英文。
        <label class="ed-check"><input type="checkbox" name="ensync"${e.sync ? ' checked' : ''}><span>英文已經對照目前的中文更新好了<small>勾選後儲存，就不再標「英文待更新」</small></span></label></div>` : ''}
      <label class="ed-f"><span>英文標題<em>必填</em><small>中文：${esc(d.t)}</small></span><input name="t" maxlength="90" value="${esc(e.t)}" lang="en" spellcheck="true"></label>
      <label class="ed-f"><span>目錄上顯示的名稱<small>選填${d.n ? `；中文：${esc(d.n)}` : ''}</small></span><input name="n" maxlength="45" value="${esc(e.n)}" lang="en" spellcheck="true"></label>
      <label class="ed-f wide"><span>摘要<small>${d.d ? `中文：${esc(d.d)}` : '中文沒有摘要'}</small></span><textarea name="d" rows="2" maxlength="300" lang="en" spellcheck="true">${esc(e.d)}</textarea></label>
      <label class="ed-f ed-check wide"><input type="checkbox" name="draft"${e.draft ? ' checked' : ''}><span>英文草稿，先不公開<small>勾選時說明中心切到英文也看不到這份英文（顯示中文）；看過、確認沒問題後取消勾選再儲存就會公開</small></span></label>
      ${d.groups ? `<fieldset class="ed-f wide"><legend>分類裡小標的英文名稱</legend>
        <div class="ed-groups">${d.groups.map((g, gi) => `<div class="ed-group"><input name="ge${gi}" maxlength="40" value="${esc(g.en || '')}" lang="en" aria-label="第 ${gi + 1} 組小標的英文" placeholder="${esc(g.g || '（沒有小標）')}"><small>${esc(g.g || '')}</small></div>`).join('')}</div></fieldset>` : ''}
    </div>`;
}
function viewEdit() {
  const d = draft;
  const top = listOf(d.where) && listOf(d.where).top;
  const en = d.lang === 'en';
  const body = en ? (d.en ? d.en.body : '') : d.body;
  return `<div class="ed-bar">
      <a class="ed-back" href="#pages">← 所有頁面</a>
      <span class="ed-state" id="edState" aria-live="polite"></span>
      ${d.isNew ? '' : `<button type="button" class="ed-btn" data-act="history">${ic('history')}版本紀錄</button>`}
      <button type="submit" form="pageForm" class="ed-btn ed-primary">儲存</button>
    </div>
    <form id="pageForm" class="ed-form" novalidate>
      <h1 class="ed-title">${d.isNew ? '新增頁面' : `編輯「${esc(S.pages[d.origId].t)}」`}${d.groups ? '<span class="chip">分類</span>' : ''}</h1>
      ${d.isNew ? '' : fixBox(d.origId)}
      ${d.isNew ? '' : `<div class="ed-seg ed-seg-btn ed-langseg" role="group" aria-label="編輯哪個語言">
        <button type="button" data-act="lang" data-lang="zh" aria-pressed="${!en}">中文</button>
        <button type="button" data-act="lang" data-lang="en" aria-pressed="${en}">English ${enBadge(d.origId) || '<span class="chip">還沒有</span>'}</button></div>`}
      <div class="ed-spots" id="spotBox" hidden></div>
      ${en ? enFields(d) : `<div class="ed-fields">
        <label class="ed-f"><span>標題<em>必填</em></span><input name="t" maxlength="60" value="${esc(d.t)}" required></label>
        <label class="ed-f"><span>目錄上顯示的名稱<small>選填，標題太長時用</small></span><input name="n" maxlength="30" value="${esc(d.n)}"></label>
        <label class="ed-f wide"><span>摘要<small>顯示在標題下方，也會出現在分類列表和搜尋結果</small></span><textarea name="d" rows="2" maxlength="200">${esc(d.d)}</textarea></label>
        <label class="ed-f ed-check wide"><input type="checkbox" name="draft"${d.draft ? ' checked' : ''}><span>草稿，先不公開<small>勾選後說明中心看不到這頁${d.groups ? '（分類裡的頁面也一起隱藏）' : ''}；取消勾選再儲存就會公開</small></span></label>
        <label class="ed-f"><span>放在哪裡</span><select name="where">${whereOptions(d)}</select></label>
        <label class="ed-f"><span>標籤<small>選填，例如「新手」</small></span><input name="tag" maxlength="8" value="${esc(d.tag)}"></label>
        ${d.groups ? '' : `<label class="ed-f"><span>程度</span><select name="level">${LEVELS.map((l) => `<option value="${l}"${l === d.level ? ' selected' : ''}>${l || '不標示'}</option>`).join('')}</select></label>
        <label class="ed-f"><span>閱讀時間<small>分鐘，選填</small></span><input name="minutes" type="number" min="1" max="60" inputmode="numeric" value="${esc(d.minutes)}"></label>`}
        <details class="ed-more ed-iconbox wide"><summary>${top || d.groups ? '目錄圖示' : '標頭圖示'}：<span class="ed-icon-now">${iconNow(d.icon)}</span><small>${top || d.groups ? '也會顯示在標題左邊' : '選填，選了會顯示在文章標題左邊'}・點這裡展開挑選</small></summary><div class="ed-icons">${top || d.groups ? '' : `<label class="ed-icon ed-icon-none" title="不顯示圖示"><input type="radio" name="icon" value=""${!d.icon ? ' checked' : ''}><span>無</span></label>`}${ICON_CHOICES.map((k) => `<label class="ed-icon" title="${ICON_ZH[k] || k}"><input type="radio" name="icon" value="${k}"${k === d.icon ? ' checked' : ''}>${ic(k)}<span class="vh">${ICON_ZH[k] || k}</span></label>`).join('')}</div></details>
        ${d.groups ? `<fieldset class="ed-f wide"><legend>分類裡的小標<small>頁面依小標分組；只有一組時可以不寫</small></legend>
          <div class="ed-groups">${d.groups.map((g, gi) => `<div class="ed-group"><input name="g${gi}" maxlength="20" value="${esc(g.g)}" aria-label="第 ${gi + 1} 組小標" placeholder="（沒有小標）"><small>${g.n} 頁</small>
            <button type="button" class="icon-btn sm" data-act="del-group" data-gi="${gi}" aria-label="刪除第 ${gi + 1} 組" title="${g.n ? '這組還有頁面，不能刪除' : '刪除這組'}"${g.n || d.groups.length === 1 ? ' disabled' : ''}>${ic('trash')}</button></div>`).join('')}
            <button type="button" class="ed-add" data-act="add-group">${ic('plus')}新增一組小標</button></div></fieldset>` : ''}
        ${!d.isNew && HOME_THUMBS[d.origId] ? `<div class="ed-f wide"><span>首頁縮圖<small>首頁卡片上的圖片編號；空白就用預設的 #${HOME_THUMBS[d.origId]}</small></span>
          <div class="ed-thumbrow"><img class="ed-thumbpv" id="thumbPv" alt=""><input name="thumb" inputmode="numeric" pattern="[0-9]+" maxlength="6" value="${esc(d.thumb || '')}" placeholder="${HOME_THUMBS[d.origId]}" aria-label="首頁縮圖的圖片編號"><button type="button" class="ed-btn" data-pick-for="thumb">從圖庫挑選</button><small class="ed-hint" id="thumbMsg"></small></div></div>` : ''}
        <details class="ed-more wide"><summary>進階設定</summary>
          <label class="ed-f"><span>網址代號<small>只能用英文小寫、數字和 -；其他頁面連到這頁時會用到</small></span><input name="slug" maxlength="40" value="${esc(d.id)}" pattern="[a-z0-9-]+" spellcheck="false" autocapitalize="off"></label>
          ${d.groups ? '' : `<label class="ed-f"><span>相關模型<small>選填，用逗號分開，會顯示在標題下方</small></span><input name="models" maxlength="120" value="${esc(d.models)}"></label>`}
          ${d.isNew || S.pages[d.origId].draft ? '' : `<p class="ed-hint"><a href="./#${esc(d.origId)}" target="_blank" rel="noopener">在說明中心看這頁目前的樣子 ↗</a></p>`}
        </details>
      </div>`}
      <div class="ed-split" data-pane="write">
        <div class="ed-pane-tabs" role="tablist" aria-label="切換編輯與預覽">
          <button type="button" role="tab" data-pane-to="write" aria-selected="true">編輯</button>
          <button type="button" role="tab" data-pane-to="preview" aria-selected="false">預覽</button>
        </div>
        <div class="ed-write">
          <div class="ed-tools" role="toolbar" aria-label="插入格式">${TOOLS.map(([k, t, icn]) => `<button type="button" class="ed-tool" data-tool="${k}" title="${t}">${ic(icn)}<span>${t}</span></button>`).join('')}</div>
          <div class="ed-cheat" id="cheat" hidden>${cheatSheet()}</div>
          <label class="vh" for="body">內文</label>
          <textarea name="body" id="body" spellcheck="${en}"${en ? ' lang="en"' : ''}>${esc(body)}</textarea>
          <p class="ed-warn" id="linkWarn" role="status"></p>
        </div>
        <div class="ed-preview-wrap"><div class="ed-preview-label">${en ? `<span>${d.zhRef ? '中文原文（對照用）' : '英文預覽・點任何一段，左邊就跳到那段的語法'}</span><button type="button" class="ed-btn sm" data-act="zh-ref">${d.zhRef ? '看英文預覽' : '對照中文原文'}</button>` : '預覽（和說明中心看到的一樣）・點任何一段，左邊就跳到那段的語法'}</div><article class="content ed-preview" id="preview"${en && !d.zhRef ? ' lang="en"' : ''}></article></div>
      </div>
      <p class="ed-err" id="formErr" role="alert"></p>
    </form>`;
}
// 編輯頁上方：這頁還沒完成的修改待辦，改好按「完成」
function fixBox(id) {
  const list = fixesFor(id);
  if (!list.length) return '';
  return `<div class="ed-fixbox"><b>${ic('listadd')}這頁的修改待辦</b><ul>${list.map((t) => `<li><span><b>${esc(t.t)}</b>${t.note ? `<small>${esc(t.note)}</small>` : ''}</span><button type="button" class="ed-btn" data-act="todo-done" data-id="${t.id}">${ic('check')}完成</button></li>`).join('')}</ul></div>`;
}
function cheatSheet() {
  const rows = [
    ['## 小標題', '段落標題，會出現在右側「本頁目錄」'],
    ['**粗體**', '強調文字'],
    ['{{最常用}}', '小標誌，例如放在模型名稱後面'],
    ['[文字](#頁面代號)', '連到說明中心的其他頁面'],
    ['- 項目', '清單，一行一項'],
    ['（空兩行）', '想多留一段空白：中間空兩行以上，每多空一行就多一行空白'],
    ['文字<br>文字', '強制換行；表格格子裡也能用（在表格那一行按 Shift+Enter 會自動插入）'],
    [':::steps … :::', '步驟；每一步用「@ 」開頭'],
    [':::tip 標題 … :::', '綠色提示框；:::warn 是黃色注意框'],
    ['> 提示詞', '可以一鍵複製的提示詞框'],
    ['[i 編號 說明]', '圖片；v 是影片、a 是音訊、3d 是 3D 模型（.glb）'],
    ['[yt 網址 說明]', 'YouTube 影片；讀者點縮圖就在文章裡播放'],
    [':::row … ||| … :::', '並排，用 ||| 分欄'],
    [':::compare … :::', '前後比較；兩行 [i 編號 標籤]，?? 開頭是可展開的提示詞'],
  ];
  return `<table><tbody>${rows.map(([a, b]) => `<tr><th><code>${esc(a)}</code></th><td>${esc(b)}</td></tr>`).join('')}</tbody></table>`;
}

function crumbFor(where) {
  const l = listOf(where);
  if (!l) return '';
  const parts = l.label.replace('（直接列在目錄上）', '').split(' › ').slice(0, 2);
  return `<nav class="crumb" aria-label="位置">${parts.map((c) => `<span>${esc(c)}</span>`).join('<span class="sep">/</span>')}</nav>`;
}
// 預覽顯示的內容：編輯英文時是英文（小標用英文名稱），按「對照中文原文」時是中文
function shown() {
  const d = draft;
  if (d.lang !== 'en' || d.zhRef) return d;
  const e = d.en || {};
  return { ...d, t: e.t || '', n: e.n || '', d: e.d || '', body: e.body || '', groups: d.groups && d.groups.map((g) => ({ ...g, g: g.en || g.g })) };
}
function paintPreview() {
  const d = shown();
  const enView = draft.lang === 'en' && !draft.zhRef;
  const titleOf = (id) => (enView && S.pages[id].en && S.pages[id].en.t) || S.pages[id].t;
  const chips = [];
  if (d.level) chips.push(`<span class="chip${d.level === '新手' ? ' brand' : ''}">${esc(d.level)}</span>`);
  if (d.tool) chips.push(`<span class="chip">使用${esc(d.tool)}</span>`);
  String(d.models || '').split(/[,，、]/).map((m) => m.trim()).filter(Boolean).forEach((m) => chips.push(`<span class="chip">${esc(m)}</span>`));
  if (d.minutes) chips.push(`<span class="chip">${ic('clock', 'ic sm')}約 ${esc(d.minutes)} 分鐘</span>`);
  const hIcon = d.groups ? d.icon || 'folder' : d.icon && ICONS[d.icon] ? d.icon : '';
  const head = hIcon
    ? `<div class="cat-head"><span class="cat-icon">${ic(hIcon)}</span><h1>${esc(d.t || '（還沒有標題）')}</h1>${d.groups ? tagHtml(d.tag) : ''}</div>`
    : `<h1>${esc(d.t || '（還沒有標題）')}</h1>`;
  let list = '';
  if (d.groups) {
    const row = rowOf(d.origId);
    list = d.groups.map((g) => `<h2>${esc(g.g || '這個分類的文章')}</h2><div class="list">${((row && g.src != null && row.groups[g.src]) ? row.groups[g.src].items : []).map((id) =>
      `<span class="list-row"><span class="list-t"><b>${esc(titleOf(id))}</b>${S.pages[id].d ? `<small>${esc(S.pages[id].d)}</small>` : ''}</span>${ic('chev', 'ic chev')}</span>`).join('') || '<p class="ed-hint">這組還沒有頁面。</p>'}</div>`).join('');
  }
  document.getElementById('preview').innerHTML = `${crumbFor(d.where)}${head}${chips.length ? `<div class="meta">${chips.join('')}</div>` : ''}${d.d ? `<p class="lead">${esc(d.d)}</p>` : ''}<div class="prose">${renderMarkup(d.body, { lines: !(draft.lang === 'en' && draft.zhRef) })}</div>${list}`;
  markCaret(false);
  paintSpots();
  // 連到不存在的頁面時提醒
  const bad = [...new Set([...d.body.matchAll(/\]\(#([\w-]+)\)/g)].map((m) => m[1]).filter((k) => !k.startsWith('h-') && !S.pages[k] && k !== d.id))];
  document.getElementById('linkWarn').textContent = bad.length ? `提醒：這些連結找不到頁面：${bad.map((k) => `#${k}`).join('、')}` : '';
  const missing = [...new Set([...d.body.matchAll(/\[(?:i|v|a|3d)\s+(\d+)/g)].map((m) => m[1]).filter((n) => !MEDIA[n]))];
  if (missing.length) document.getElementById('linkWarn').textContent += `${bad.length ? '；' : '提醒：'}找不到圖片編號 ${missing.join('、')}`;
}
let previewTimer = 0;

// ---------- 預覽與語法對應：點預覽跳到語法那一行；游標移到哪一行，預覽就標出那一段 ----------
// 預覽的每一段有 data-ln（第幾行，markup.js 的 renderMarkup(…, { lines: true })）
let pendingSpot = null;   // 從「全站檢查」點進來：打開後跳到第幾個問題
let pendingLang = 'zh';   // 那個問題在中文還是英文版
function lineStart(text, ln) {
  let p = 0;
  for (let k = 0; k < ln; k++) { const n = text.indexOf('\n', p); if (n < 0) return text.length; p = n + 1; }
  return p;
}
// 量出 textarea 裡某個位置離頂端多遠（考慮自動換行），用來把那一行捲到看得到的地方
function caretTop(ta, pos) {
  const cs = getComputedStyle(ta);
  const div = document.createElement('div');
  ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'tabSize', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTopWidth', 'borderLeftWidth', 'borderRightWidth', 'boxSizing'].forEach((k) => { div.style[k] = cs[k]; });
  Object.assign(div.style, { position: 'absolute', visibility: 'hidden', top: '0', left: '-9999px', whiteSpace: 'pre-wrap', overflowWrap: 'break-word', width: `${ta.clientWidth}px` });
  div.textContent = ta.value.slice(0, pos);
  const mark = document.createElement('span');
  mark.textContent = '​';
  div.appendChild(mark);
  document.body.appendChild(div);
  const top = mark.offsetTop;
  div.remove();
  return top;
}
// 選取語法裡第 ln 行（有 needle 就只選那段文字），捲到看得到，預覽也標出那一段
function jumpToLine(ln, needle) {
  const ta = document.getElementById('body');
  if (!ta) return;
  const split = document.querySelector('.ed-split');
  if (split && split.dataset.pane === 'preview') {
    split.dataset.pane = 'write';
    split.querySelectorAll('[data-pane-to]').forEach((x) => x.setAttribute('aria-selected', String(x.dataset.paneTo === 'write')));
  }
  const v = ta.value;
  let s = lineStart(v, ln);
  let e = v.indexOf('\n', s);
  if (e < 0) e = v.length;
  if (needle) { const k = v.indexOf(needle, s); if (k >= 0 && k <= e) { s = k; e = k + needle.length; } }
  ta.focus({ preventScroll: true });
  ta.setSelectionRange(s, e);
  ta.scrollTop = Math.max(0, caretTop(ta, s) - ta.clientHeight / 3);
  const r = ta.getBoundingClientRect();
  if (r.top < 0 || r.top > innerHeight - 80) ta.scrollIntoView({ block: 'center' });
  ta.classList.remove('ed-flash'); void ta.offsetWidth; ta.classList.add('ed-flash');
  markCaret(true);
}
// 標出預覽裡游標所在的那一段（行號不超過游標所在行、最接近的那一段）
let caretLn = -1;
function markCaret(scroll) {
  const ta = document.getElementById('body');
  const pv = document.getElementById('preview');
  if (!ta || !pv) return;
  if (document.activeElement === ta || scroll) caretLn = ta.value.slice(0, ta.selectionStart).split('\n').length - 1;
  pv.querySelectorAll('.ed-here').forEach((x) => x.classList.remove('ed-here'));
  if (caretLn < 0) return;
  let best = null, bestLn = -1;
  pv.querySelectorAll('[data-ln]').forEach((el) => { const n = +el.dataset.ln; if (n <= caretLn && n >= bestLn) { best = el; bestLn = n; } });
  if (!best) return;
  best.classList.add('ed-here');
  if (scroll && pv.offsetParent) {
    const r = best.getBoundingClientRect();
    if (r.top < 80 || r.bottom > innerHeight) best.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
}
// 這頁要確認的地方（找不到的圖片、點不開的連結），每一個都可以「跳到這裡」
let spots = [];
function paintSpots() {
  const box = document.getElementById('spotBox');
  if (!box || !draft) return;
  spots = Model.problemSpots(draft.lang === 'en' ? (draft.en ? draft.en.body : '') : draft.body, draft.id, { ...S.pages, [draft.id]: draft }, MEDIA);
  box.hidden = !spots.length;
  box.innerHTML = spots.length ? `<b>${ic('alert')}這頁有 ${spots.length} 個地方要確認</b><ul>${spots.map((x, i) => `<li><span>${esc(x.msg)}<small>第 ${x.line + 1} 行</small></span><button type="button" class="ed-btn sm" data-act="spot-go" data-i="${i}">跳到這裡</button></li>`).join('')}</ul>` : '';
}
function setDirty(v) {
  dirty = v;
  const s = document.getElementById('edState');
  if (s) s.textContent = v ? '有尚未儲存的修改' : '';
}

function readForm(f) {
  const d = draft;
  // 編輯英文時，標題、目錄名稱、摘要、內文、草稿都寫進 d.en
  const en = d.lang === 'en';
  if (en && !d.en) d.en = { t: '', n: '', d: '', body: '', draft: true };
  const tgt = en ? d.en : d;
  ['t', 'n', 'd', 'body'].forEach((k) => { if (f.elements[k]) tgt[k] = f.elements[k].value; });
  ['tag', 'where'].forEach((k) => { if (f.elements[k]) d[k] = f.elements[k].value; });
  if (f.elements.slug) d.id = f.elements.slug.value;
  if (f.elements.level) d.level = f.elements.level.value;
  if (f.elements.minutes) d.minutes = f.elements.minutes.value;
  if (f.elements.models) d.models = f.elements.models.value;
  if (f.elements.thumb) d.thumb = f.elements.thumb.value.trim();
  if (f.elements.draft) tgt.draft = f.elements.draft.checked;
  if (en && f.elements.ensync) d.en.sync = f.elements.ensync.checked;
  const icon = f.querySelector('input[name="icon"]:checked');
  if (icon) d.icon = icon.value;
  if (d.groups) d.groups.forEach((g, gi) => {
    if (f.elements[`g${gi}`]) g.g = f.elements[`g${gi}`].value.trim();
    if (f.elements[`ge${gi}`]) g.en = f.elements[`ge${gi}`].value.trim();
  });
}
const FIELDS = ['t', 'n', 'd', 'tag', 'icon', 'level', 'minutes', 'models', 'tool', 'thumb', 'body', 'draft', 'en'];
// 首頁縮圖：顯示目前會用的圖（沒填就是預設的那張）
function paintThumb() {
  const img = document.getElementById('thumbPv');
  if (!img || !draft) return;
  const n = draft.thumb || HOME_THUMBS[draft.origId];
  const src = /^[0-9]+$/.test(String(n)) ? mediaUrl(n) : '';
  img.hidden = !src;
  if (src) img.src = src;
  document.getElementById('thumbMsg').textContent = src ? (draft.thumb ? '' : '目前用預設的圖') : '找不到這個圖片編號，首頁會用預設的圖';
}

let saving = false;
// 存檔過程出錯時一定要讓人看到（以前出錯會什麼反應都沒有）
async function savePage(f) {
  if (saving) { toast('還在儲存上一次的修改，請稍等。'); return; }
  try { await savePageNow(f); }
  catch (e) { saving = false; console.error(e); toast(`儲存時發生錯誤：${e.message}（${errTime()}）。請把這段訊息截圖給網站負責人。`); }
}
async function savePageNow(f) {
  readForm(f);
  const d = draft;
  const err = document.getElementById('formErr');
  // 錯誤在另一個語言的欄位時，先切過去再標出來
  const fail = (msg, lang, field) => {
    if (d.lang !== lang) { d.lang = lang; d.zhRef = false; render(true); setDirty(true); }
    document.getElementById('formErr').textContent = msg;
    const pf = document.getElementById('pageForm');
    if (field === 'slug') pf.querySelector('.ed-more').open = true;
    if (pf.elements[field]) pf.elements[field].focus();
  };
  d.t = d.t.trim(); d.id = d.id.trim();
  if (!d.t) return fail('請填寫標題。', 'zh', 't');
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(d.id)) return fail('網址代號只能用英文小寫、數字和 -。', 'zh', 'slug');
  if (d.id !== d.origId && (S.pages[d.id] || ['home', 'pages', 'feedback'].includes(d.id))) return fail(`網址代號「${d.id}」已經有其他頁面在用了。`, 'zh', 'slug');
  if (d.id !== d.origId && S.archive.some((x) => x.id === d.id)) return fail(`網址代號「${d.id}」是一篇封存的頁面在用，請換一個。`, 'zh', 'slug');
  // 英文版：什麼都沒填就當作沒有英文；有內容就要有英文標題
  if (d.en) {
    ['t', 'n', 'd'].forEach((k) => { d.en[k] = String(d.en[k] || '').trim(); });
    d.en.body = String(d.en.body || '').replace(/\s+$/, '');
    if (!d.en.t && !d.en.d && !d.en.body.trim()) d.en = undefined;
    else if (!d.en.t) return fail('請填寫英文標題。', 'en', 't');
  }
  err.textContent = '';
  // 儲存前檢查：找不到的圖片、連到不存在頁面的連結。可以照樣儲存，但先提醒
  const problems = Model.checkBody(d.body, d.id, { ...S.pages, [d.id]: d }, MEDIA);
  if (d.en) problems.push(...Model.checkBody(d.en.body, d.id, { ...S.pages, [d.id]: d }, MEDIA).map((x) => `英文版：${x}`));
  if (problems.length && !confirm(`這頁有些地方要確認：\n・${problems.join('\n・')}\n\n讀者會看到空白的圖片或點不開的連結。還是要儲存嗎？`)) return;

  const page = {};
  FIELDS.forEach((k) => { page[k] = typeof d[k] === 'string' ? d[k].trim() : d[k]; });
  page.body = d.body.replace(/\s+$/, '');
  if (!page.draft) delete page.draft;
  // 英文版：記下翻譯對照的是哪個版本的中文（中文之後再改就會標「英文待更新」）
  if (page.en) {
    const old = !d.isNew && S.pages[d.origId] && S.pages[d.origId].en;
    const e = { t: page.en.t, n: page.en.n || '', d: page.en.d || '', body: page.en.body || '', draft: !!page.en.draft, src: page.en.src || '', at: page.en.at || now(), by: page.en.by || me.name };
    const changed = !old || ['t', 'n', 'd', 'body', 'draft'].some((k) => (old[k] || '') !== (e[k] || ''));
    if (changed) { e.at = now(); e.by = me.name; }
    if (!e.src || page.en.sync) e.src = Model.zhSig(page);
    page.en = e;
  } else delete page.en;
  let action = '修改';
  if (d.isNew) {
    page.isNew = true;
    S.pages[d.id] = page;
    const l = listOf(d.where);
    l.arr.push(l.top ? { id: d.id } : d.id);
    action = '新增';
  } else {
    const old = S.pages[d.origId];
    if (old.isNew) page.isNew = true;
    const h = S.history[d.origId] || [];
    if (!h.length && !old.isNew) h.push({ at: null, by: '說明中心目前的版本', page: clone(old) });
    if (d.groups) {
      const row = rowOf(d.origId);
      row.groups = d.groups.map((g) => ({ g: g.g, ...(g.en ? { en: g.en } : {}), items: g.src != null && row.groups[g.src] ? row.groups[g.src].items : [] }));
    }
    if (d.where !== locate(d.origId).key) { moveTo(d.origId, d.where); action = '修改並搬移'; }
    delete S.pages[d.origId];
    S.pages[d.id] = page;
    if (d.id !== d.origId) {
      // 改了網址代號：目錄、版本紀錄和其他頁面裡的連結一起換
      const l = locate(d.origId);
      if (l.top) l.arr[l.i].id = d.id; else l.arr[l.i] = d.id;
      delete S.history[d.origId];
      Object.values(S.pages).forEach((p) => { if (p.body) p.body = p.body.split(`](#${d.origId})`).join(`](#${d.id})`); });
    }
    S.history[d.id] = h;
  }
  S.history[d.id] = S.history[d.id] || [];
  S.history[d.id].unshift({ at: now(), by: me.name, page: clone(page) });
  S.history[d.id].length = Math.min(S.history[d.id].length, 30);
  S.todos.forEach((t) => { if (t.id === d.todo || (t.page && t.page === d.origId)) t.page = d.id; });
  addLog(action, d.id, page.t);
  saving = true;
  const ok = await persist();
  saving = false;
  if (!ok) return;
  setDirty(false);
  toast(page.draft ? `已存成草稿「${page.t}」，說明中心看不到這頁。${LIVE ? '' : '（示範：只存在這台電腦）'}`
    : LIVE ? `已儲存「${page.t}」，說明中心已經更新。` : `已儲存「${page.t}」（示範：只存在這台電腦）`);
  if (d.isNew || d.id !== d.origId) { skipGuard = true; location.hash = `#edit/${d.id}`; }
  else {
    // 留在剛才編輯的語言，重畫一次讓「English」旁的狀態（EN 草稿、待更新）更新
    const lang = d.lang, zhRef = d.zhRef, y = window.scrollY;
    draft = startDraft(d.id);
    draft.lang = lang; draft.zhRef = zhRef;
    render(true);
    setDirty(false);
    window.scrollTo(0, y);
  }
}

function openHistory() {
  const h = S.history[draft.origId] || [];
  const list = document.getElementById('histList');
  list.innerHTML = h.length
    ? h.map((v, i) => `<li><span><b>${v.at ? fmt(v.at) : '原始版本'}</b><small>${esc(v.by)}${i === 0 && v.at ? '・目前的版本' : ''}</small><small>${esc(v.page.t)}・${plainText(v.page.body).replace(/\s+/g, ' ').trim().length} 字</small></span>
        <button type="button" class="ed-btn" data-load="${i}"${i === 0 && v.at ? ' disabled' : ''}>${ic('restore')}載入這個版本</button></li>`).join('')
    : '<li class="ed-hint">這頁還沒有在後台改過，目前就是說明中心的原始版本。</li>';
  document.getElementById('histDlg').showModal();
}
document.getElementById('histList').addEventListener('click', (e) => {
  const b = e.target.closest('[data-load]');
  if (!b) return;
  const v = S.history[draft.origId][+b.dataset.load];
  FIELDS.forEach((k) => { if (k in v.page) draft[k] = v.page[k]; });
  document.getElementById('histDlg').close();
  render(true);
  setDirty(true);
  toast(`已載入${v.at ? ` ${fmt(v.at)} ` : '原始'}的版本，按「儲存」才會還原。`);
});

// 插入格式
function insertAt(text, selectFrom, selectLen) {
  const ta = document.getElementById('body');
  const s = ta.selectionStart, e = ta.selectionEnd;
  ta.focus();
  // 用瀏覽器的「輸入文字」插入，Ctrl+Z 才復原得了；不支援時才直接改內容（這時無法復原）
  let ok = false;
  try { ok = document.execCommand('insertText', false, text); } catch (x) {}
  if (!ok || ta.value.slice(s, s + text.length) !== text) { ta.setRangeText(text, s, e, 'end'); ta.dispatchEvent(new Event('input', { bubbles: true })); }
  if (selectFrom != null) ta.setSelectionRange(s + selectFrom, s + selectFrom + selectLen);
}
function insertBlock(text, sel) {
  const ta = document.getElementById('body');
  const before = ta.value.slice(0, ta.selectionStart);
  const after = ta.value.slice(ta.selectionEnd);
  const pre = !before || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
  const post = after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n';
  const i = sel ? text.indexOf(sel) : -1;
  insertAt(`${pre}${text}${post}`, i >= 0 ? pre.length + i : null, sel ? sel.length : 0);
}
function wrapSel(mark, ph) {
  const ta = document.getElementById('body');
  const sel = ta.value.slice(ta.selectionStart, ta.selectionEnd) || ph;
  insertAt(`${mark}${sel}${mark}`, mark.length, sel.length);
}
const SNIPS = {
  heading: ['## 小標題', '小標題'],
  list: ['- 第一項\n- 第二項', '第一項'],
  steps: [':::steps\n@ 第一步\n說明文字\n\n@ 第二步\n說明文字\n:::', '第一步'],
  tip: [':::tip 小提醒\n內容寫在這裡\n:::', '內容寫在這裡'],
  warn: [':::warn 注意\n內容寫在這裡\n:::', '內容寫在這裡'],
  table: ['| 項目 | 說明 |\n| --- | --- |\n| 第一項 | 說明 |\n| 第二項 | 說明 |', '項目'],
  prompt: ['> 在這裡貼上提示詞', '在這裡貼上提示詞'],
  row: [':::row\n[i 圖片編號]\n|||\n[i 圖片編號]\n:::', '圖片編號'],
};
function tool(k) {
  if (k === 'bold') return wrapSel('**', '粗體文字');
  if (k === 'link') return openLink();
  if (k === 'image') return openImage();
  if (k === 'compare') return openCompare();
  if (k === 'help') { const c = document.getElementById('cheat'); c.hidden = !c.hidden; return; }
  insertBlock(...SNIPS[k]);
}

// 連結對話框
const linkDlg = document.getElementById('linkDlg');
const linkForm = document.getElementById('linkForm');
function syncKind(form) {
  const kind = form.elements.kind.value;
  form.querySelectorAll('[data-kind]').forEach((el) => { el.hidden = el.dataset.kind !== kind; });
}
function openLink() {
  const ta = document.getElementById('body');
  const f = linkForm;
  f.reset();
  f.elements.text.value = ta.value.slice(ta.selectionStart, ta.selectionEnd).trim();
  f.elements.page.innerHTML = allLists().map((l) => {
    const ids = l.arr.map(idOf).filter((id) => S.pages[id] && !S.pages[id].system);
    return ids.length ? `<optgroup label="${esc(l.label)}">${ids.map((id) => `<option value="${id}">${esc(S.pages[id].t)}</option>`).join('')}</optgroup>` : '';
  }).join('');
  f.querySelector('.ed-err').textContent = '';
  syncKind(f);
  linkDlg.showModal();
}
linkForm.addEventListener('change', (e) => { if (e.target.name === 'kind') syncKind(linkForm); });
linkForm.addEventListener('submit', (e) => {
  if (e.submitter && e.submitter.value === 'cancel') return;
  const f = linkForm;
  const url = f.elements.url.value.trim();
  const text = f.elements.text.value.trim() || (f.elements.kind.value === 'page' ? S.pages[f.elements.page.value].t : url);
  const href = f.elements.kind.value === 'page' ? `#${f.elements.page.value}` : url;
  if (f.elements.kind.value === 'url' && !/^https?:\/\/\S+$/.test(url)) { e.preventDefault(); f.querySelector('.ed-err').textContent = '請輸入 https:// 開頭的網址。'; return; }
  e.preventDefault();
  linkDlg.close();
  insertAt(`[${text.replace(/[\[\]]/g, '')}](${href})`);
});

// 圖片對話框：上傳的圖片縮到 1600px 寬、轉成 WebP，示範版存在瀏覽器裡；影片（正式版）直接傳到物件儲存；
// 音訊（正式版，MP3）和圖片一樣經伺服器存檔
const imgDlg = document.getElementById('imgDlg');
const imgForm = document.getElementById('imgForm');
let pendingImg = null;
let pendingVid = null;   // { file, ratio }：正式版才能上傳影片，直接傳到物件儲存
let pendingAud = null;   // File：正式版才能上傳音訊
const AUDIO_MAX = 20 * 1024 * 1024;
const isAudioFile = (f) => f.type.startsWith('audio/') || /\.mp3$/i.test(f.name);
const isVideoNum = (n) => MEDIA[n] && /\.mp4$/.test(MEDIA[n][0]);
const isAudioNum = (n) => MEDIA[n] && /\.mp3$/i.test(MEDIA[n][0]);
function openImage() {
  imgForm.reset();
  pendingImg = null;
  pendingVid = pendingAud = null;
  document.getElementById('imgThumb').innerHTML = '';
  imgForm.querySelector('.ed-err').textContent = '';
  syncKind(imgForm);
  imgDlg.showModal();
}
async function shrink(file) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / bmp.width);
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  let url = c.toDataURL('image/webp', 0.82);
  if (!url.startsWith('data:image/webp')) url = c.toDataURL('image/jpeg', 0.85);
  return [url, +(c.width / c.height).toFixed(3)];
}
imgForm.addEventListener('change', async (e) => {
  const f = imgForm;
  const thumb = document.getElementById('imgThumb');
  const err = f.querySelector('.ed-err');
  if (e.target.name === 'kind') { syncKind(f); thumb.innerHTML = ''; pendingImg = pendingVid = pendingAud = null; err.textContent = ''; return; }
  if (e.target.name === 'file' && f.elements.file.files[0]) {
    const file = f.elements.file.files[0];
    err.textContent = '';
    pendingImg = pendingVid = pendingAud = null;
    thumb.innerHTML = '';
    if (isAudioFile(file)) {
      if (!LIVE) { err.textContent = '示範版不能上傳音訊，正式版才可以。'; return; }
      if (!/\.mp3$/i.test(file.name) && !/^audio\/(mpeg|mp3)$/.test(file.type)) { err.textContent = '音訊只接受 MP3。'; return; }
      if (file.size > AUDIO_MAX) { err.textContent = '音訊超過 20 MB，請先壓縮或剪短。'; return; }
      pendingAud = file;
      thumb.innerHTML = `<audio src="${URL.createObjectURL(file)}" controls preload="metadata"></audio>`;
      return;
    }
    if (file.type.startsWith('video/')) {
      if (!LIVE) { err.textContent = '示範版不能上傳影片，正式版才可以。'; return; }
      if (file.type !== 'video/mp4') { err.textContent = '影片只接受 MP4。'; return; }
      if (file.size > 90 * 1024 * 1024) { err.textContent = '影片超過 90 MB，請先壓縮或剪短。'; return; }
      try { pendingVid = { file, ratio: await videoRatio(file) }; thumb.innerHTML = `<video src="${URL.createObjectURL(file)}" muted controls preload="metadata"></video>`; }
      catch (x) { err.textContent = '讀不到這支影片，請換一支試試。'; }
      return;
    }
    try { pendingImg = await shrink(file); thumb.innerHTML = `<img src="${pendingImg[0]}" alt="">`; }
    catch (x) { pendingImg = null; err.textContent = '讀不到這張圖片，請換一張試試。'; }
  }
});
imgForm.elements.num.addEventListener('input', () => {
  const n = imgForm.elements.num.value.trim();
  document.getElementById('imgThumb').innerHTML = isVideoNum(n) ? `<video src="${mediaUrl(n)}" muted controls preload="metadata"></video>`
    : isAudioNum(n) ? `<audio src="${mediaUrl(n)}" controls preload="metadata"></audio>`
    : MEDIA[n] && /\.(webp|png|jpe?g|gif)$|^data:/.test(MEDIA[n][0]) ? `<img src="${mediaUrl(n)}" alt="">` : MEDIA[n] ? '' : n ? '<p class="ed-hint">找不到這個編號的檔案。</p>' : '';
});
imgForm.elements.yt.addEventListener('input', () => {
  const v = imgForm.elements.yt.value.trim();
  const y = ytOf(v);
  imgForm.querySelector('.ed-err').textContent = '';
  document.getElementById('imgThumb').innerHTML = y ? `<img src="https://i.ytimg.com/vi/${y.id}/hqdefault.jpg" alt="影片縮圖">` : v ? '<p class="ed-hint">看不懂這個網址，請貼上單一影片的 YouTube 網址。</p>' : '';
});
function videoRatio(file) {
  return new Promise((ok, fail) => {
    const v = document.createElement('video');
    v.preload = 'metadata';
    v.onloadedmetadata = () => { URL.revokeObjectURL(v.src); v.videoWidth ? ok(+(v.videoWidth / v.videoHeight).toFixed(3)) : fail(new Error('no size')); };
    v.onerror = () => fail(new Error('bad video'));
    v.src = URL.createObjectURL(file);
  });
}
// 正式版上傳：伺服器依「區域／文章代號-序號」命名、給編號，回傳編號
function uploadPlace() {
  const d = draft;
  const pageId = (document.getElementById('pageForm').elements.slug.value.trim() || d.id);
  let area;
  if (!d.isNew) area = Model.areaFor(d.origId, S.sections, MEDIA);
  else {
    const [, si, rowId] = d.where.match(/^s(\d+)$/) || [];
    const c = d.where.match(/^c:([\w-]+):/);
    area = c ? Model.areaOfPlace(S.sections.findIndex((s) => s.rows.some((r) => r.id === c[1])), c[1]) : Model.areaOfPlace(+si, rowId);
  }
  return `page=${encodeURIComponent(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(pageId) ? pageId : d.id)}&area=${area}`;
}
async function uploadImage([dataUrl, ratio]) {
  const blob = await (await fetch(dataUrl)).blob();
  const r = await api(`api/editor/media?${uploadPlace()}&ratio=${ratio}`, { method: 'POST', headers: { 'content-type': blob.type }, body: blob });
  const j = await jsonOf(r);
  if (!r.ok) throw new Error(`上傳失敗：${errOf(r, j, '伺服器出了問題')}`);
  MEDIA[j.n] = [j.path, j.ratio];
  S.uploads[j.n] = MEDIA[j.n];
  return j.n;
}
async function uploadAudio(file) {
  const r = await api(`api/editor/media?${uploadPlace()}`, { method: 'POST', headers: { 'content-type': 'audio/mpeg' }, body: file });
  const j = await jsonOf(r);
  if (!r.ok) throw new Error(`上傳失敗：${errOf(r, j, '伺服器出了問題')}`);
  MEDIA[j.n] = [j.path];
  S.uploads[j.n] = MEDIA[j.n];
  return j.n;
}
// 影片：伺服器給一個只能放這個檔案的上傳網址，瀏覽器直接傳到物件儲存（不經過網站），傳完再請伺服器給編號
async function uploadVideo({ file, ratio }, progress) {
  const r = await api(`api/editor/video/start?${uploadPlace()}&ratio=${ratio}&size=${file.size}`, { method: 'POST' });
  const j = await jsonOf(r);
  if (!r.ok) throw new Error(`上傳失敗：${errOf(r, j, '伺服器出了問題')}`);
  await new Promise((ok, fail) => {
    const x = new XMLHttpRequest();
    x.open('PUT', j.uploadUrl);
    x.setRequestHeader('content-type', 'video/mp4');
    x.upload.onprogress = (e) => { if (e.lengthComputable) progress(Math.round((e.loaded / e.total) * 100)); };
    x.onload = () => (x.status >= 200 && x.status < 300 ? ok() : fail(new Error(/QuotaExceeded/.test(x.responseText) ? '儲存空間已滿' : '影片沒有傳上去')));
    x.onerror = () => fail(new Error('連不到儲存空間'));
    x.send(file);
  });
  const r2 = await api('api/editor/video/finish', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ path: j.path, ratio: j.ratio }) });
  const k = await jsonOf(r2);
  if (!r2.ok) throw new Error(`上傳失敗：${errOf(r2, k, '伺服器出了問題')}`);
  MEDIA[k.n] = [k.path, k.ratio];
  S.uploads[k.n] = MEDIA[k.n];
  return k.n;
}

imgForm.addEventListener('submit', async (e) => {
  if (e.submitter && e.submitter.value === 'cancel') return;
  const f = imgForm;
  const err = f.querySelector('.ed-err');
  let n;
  let k = 'i';   // 文章裡的語法：i 圖片、v 影片、a 音訊、3d 模型、yt YouTube
  if (f.elements.kind.value === 'yt') {
    const y = ytOf(f.elements.yt.value);
    if (!y) { e.preventDefault(); err.textContent = '請貼上單一影片的 YouTube 網址（播放清單和頻道的網址不行）。'; return; }
    n = y.url;
    k = 'yt';
  } else if (f.elements.kind.value === 'upload' && pendingVid) {
    e.preventDefault();
    err.textContent = '影片上傳中… 0%';
    try { n = await uploadVideo(pendingVid, (p) => { err.textContent = `影片上傳中… ${p}%`; }); } catch (x) { err.textContent = `${x.message}，請再試一次。`; return; }
    err.textContent = '';
    k = 'v';
  } else if (f.elements.kind.value === 'upload' && pendingAud) {
    e.preventDefault();
    err.textContent = '音訊上傳中…';
    try { n = await uploadAudio(pendingAud); } catch (x) { err.textContent = `${x.message}，請再試一次。`; return; }
    err.textContent = '';
    k = 'a';
  } else if (f.elements.kind.value === 'upload' && LIVE) {
    e.preventDefault();
    if (!pendingImg) { err.textContent = '請先選擇圖片、影片或音訊。'; return; }
    err.textContent = '上傳中…';
    try { n = await uploadImage(pendingImg); } catch (x) { err.textContent = `${x.message}，請再試一次。`; return; }
    err.textContent = '';
  } else if (f.elements.kind.value === 'upload') {
    if (!pendingImg) { e.preventDefault(); err.textContent = '請先選擇一張圖片。'; return; }
    n = String(S.nextMedia++);
    S.uploads[n] = pendingImg;
    MEDIA[n] = pendingImg;
    if (!persist()) { delete S.uploads[n]; delete MEDIA[n]; S.nextMedia--; e.preventDefault(); err.textContent = '瀏覽器空間不夠，示範版放不下這張圖片。'; return; }
  } else {
    n = f.elements.num.value.trim();
    if (!MEDIA[n]) { e.preventDefault(); err.textContent = '找不到這個編號的檔案。'; return; }
    k = KINDS[kindOf(MEDIA[n][0])][1];
  }
  const cap = f.elements.cap.value.trim().replace(/[\[\]]/g, '');
  e.preventDefault();
  imgDlg.close();
  insertBlock(`[${k} ${n}${cap ? ` ${cap}` : ''}]`);
});

// 前後比較對話框：左右各選一張（上傳或填編號），插入 :::compare 區塊
const cmpDlg = document.getElementById('cmpDlg');
const cmpForm = document.getElementById('cmpForm');
const cmpPending = { A: null, B: null };
function openCompare() {
  cmpForm.reset();
  cmpPending.A = cmpPending.B = null;
  document.getElementById('cmpThumbA').innerHTML = document.getElementById('cmpThumbB').innerHTML = '';
  cmpForm.querySelector('.ed-err').textContent = '';
  cmpDlg.showModal();
}
const isImageNum = (n) => MEDIA[n] && /\.(webp|png|jpe?g|gif)$|^data:/.test(MEDIA[n][0]);
cmpForm.addEventListener('change', async (e) => {
  const m = e.target.name.match(/^file([AB])$/);
  if (!m || !e.target.files[0]) return;
  const s = m[1];
  const err = cmpForm.querySelector('.ed-err');
  err.textContent = '';
  cmpForm.elements[`num${s}`].value = '';
  try { cmpPending[s] = await shrink(e.target.files[0]); document.getElementById(`cmpThumb${s}`).innerHTML = `<img src="${cmpPending[s][0]}" alt="">`; }
  catch (x) { cmpPending[s] = null; err.textContent = '讀不到這張圖片，請換一張試試。'; }
});
cmpForm.addEventListener('input', (e) => {
  const m = e.target.name.match(/^num([AB])$/);
  if (!m) return;
  const s = m[1], n = e.target.value.trim();
  cmpPending[s] = null;
  cmpForm.elements[`file${s}`].value = '';
  document.getElementById(`cmpThumb${s}`).innerHTML = isImageNum(n) ? `<img src="${mediaUrl(n)}" alt="">` : n ? '<p class="ed-hint">找不到這個編號的圖片。</p>' : '';
});
cmpForm.addEventListener('submit', async (e) => {
  if (e.submitter && e.submitter.value === 'cancel') return;
  e.preventDefault();
  const f = cmpForm.elements;
  const err = cmpForm.querySelector('.ed-err');
  const side = { A: '修改前', B: '修改後' };
  for (const s of ['A', 'B']) {
    if (!cmpPending[s] && !isImageNum(f[`num${s}`].value.trim())) { err.textContent = `請選擇${side[s]}的圖片（上傳或填編號）。`; return; }
  }
  // 兩張都檢查過才存上傳的圖，避免只存一半
  const nums = {}, added = [];
  for (const s of ['A', 'B']) {
    if (cmpPending[s] && LIVE) {
      err.textContent = '上傳中…';
      try { nums[s] = await uploadImage(cmpPending[s]); cmpPending[s] = null; f[`num${s}`].value = nums[s]; }
      catch (x) { err.textContent = `${side[s]}的圖片${x.message}，請再試一次。`; return; }
      err.textContent = '';
    } else if (cmpPending[s]) { const n = String(S.nextMedia++); S.uploads[n] = MEDIA[n] = cmpPending[s]; nums[s] = n; added.push(n); }
    else nums[s] = f[`num${s}`].value.trim();
  }
  if (added.length && !persist()) {
    added.forEach((n) => { delete S.uploads[n]; delete MEDIA[n]; S.nextMedia--; });
    err.textContent = '瀏覽器空間不夠，示範版放不下這些圖片。';
    return;
  }
  const label = (s) => f[`label${s}`].value.trim().replace(/[\[\]]/g, '') || (s === 'A' ? 'Before' : 'After');
  const lines = [':::compare', `[i ${nums.A} ${label('A')}]`, `[i ${nums.B} ${label('B')}]`];
  for (const s of ['A', 'B']) {
    const p = f[`prompt${s}`].value.trim();
    // 提示詞某一行若以 ::: 或 ?? 開頭會被當成區塊語法，換成全形符號
    if (p) lines.push(`?? Prompt(${label(s)})`, p.replace(/^(\s*):::/gm, '$1：：：').replace(/^(\s*)\?\? /gm, '$1？？ '));
  }
  lines.push(':::');
  cmpDlg.close();
  insertBlock(lines.join('\n'));
});

// ---------------------------------------------------------
// 6b. 圖庫：說明中心用到的所有媒體，依區域（assets/media 的資料夾）分類，可搜尋、複製；編輯時可直接挑圖
// ---------------------------------------------------------
const AREAS = { start: '開始使用', chat: '交談', image: '圖片生成', video: '影片生成', lab: '主題', recipes: '應用範例', models: '模型指南', team: '團隊管理', support: '支援', unused: '暫時沒用到', upload: '示範上傳' };
const KINDS = { image: ['圖片', 'i'], video: ['影片', 'v'], audio: ['音訊', 'a'], '3d': ['3D 模型', '3d'] };
const kindOf = (f) => (/\.glb$/i.test(f) ? '3d' : /\.mp4$/i.test(f) ? 'video' : /\.mp3$/i.test(f) ? 'audio' : 'image');
// 每個編號：檔名、區域、類型，以及用在哪些頁面的哪個段落（從目前的頁面內容即時算出）
function mediaIndex() {
  const uses = {};
  for (const [id, p] of Object.entries(S.pages)) {
    if (p.system || !p.body) continue;
    let h = '';
    for (const line of p.body.split('\n')) {
      const hm = line.trim().match(/^#{2,4}\s+(.+?)(?:\s+\{#[\w-]+\})?$/);
      if (hm) { h = hm[1].replace(/\*\*/g, ''); continue; }
      for (const m of line.matchAll(/\[(?:i|v|a|3d)\s+(\d+)(?:\s+([^\]]+))?\]/g)) {
        const list = uses[m[1]] = uses[m[1]] || [];
        if (!list.some((u) => u.id === id)) list.push({ id, t: p.t, h, c: m[2] || '' });
      }
    }
  }
  const order = Object.keys(AREAS);
  return Object.keys(MEDIA).map((n) => {
    const f = MEDIA[n][0];
    const up = /^data:/.test(f);
    return { n, f: up ? '' : f, area: up ? 'upload' : f.split('/')[0], kind: up ? 'image' : kindOf(f), uses: uses[n] || [] };
  }).sort((a, b) => order.indexOf(a.area) - order.indexOf(b.area) || a.f.localeCompare(b.f) || a.n - b.n);
}
// 圖庫刪除（2026-12-01 使用者要求）：只有後台上傳、沒有任何頁面（中英文內文、首頁縮圖、封存、最近刪除）用到的檔案可以刪
function usedMediaAll() {
  const used = new Set();
  const scan = (p) => {
    if (!p) return;
    for (const t of [p.body, p.en && p.en.body]) for (const m of String(t || '').matchAll(/\[(?:i|v|a|3d)\s+(\d+)/g)) used.add(m[1]);
    if (p.thumb) used.add(String(p.thumb));
  };
  Object.values(S.pages).forEach(scan);
  for (const x of [...(S.archive || []), ...(S.trash || [])]) if (x) { scan(x.page); if (x.row && x.row.thumb) used.add(String(x.row.thumb)); }
  for (const sec of S.sections || []) for (const r of sec.rows || []) if (r.thumb) used.add(String(r.thumb));
  return used;
}
const canDelMedia = (n, used) => !!(LIVE && S.uploads && S.uploads[n] && !used.has(String(n)));
function mediaFilters(list, pick) {
  const count = (a) => list.filter((m) => m.area === a).length;
  return `<div class="ed-mfilter">
    <label class="ed-msearch"><span class="vh">搜尋</span><input type="search" data-mf="q" placeholder="搜尋編號、檔名、頁面、段落或圖片說明"></label>
    <label><span class="vh">區域</span><select data-mf="area"><option value="">全部區域（${list.length}）</option>${Object.keys(AREAS).filter(count).map((a) => `<option value="${a}">${AREAS[a]}（${count(a)}）</option>`).join('')}<option value="none">沒有頁面使用</option></select></label>
    ${pick ? '' : `<label><span class="vh">類型</span><select data-mf="kind"><option value="">全部類型</option>${Object.entries(KINDS).map(([k, [t]]) => `<option value="${k}">${t}</option>`).join('')}</select></label>`}
    <span class="ed-hint" data-mf-count aria-live="polite"></span>
  </div>`;
}
function mediaCard(m, pick, used) {
  const url = mediaUrl(m.n);
  const thumb = m.kind === 'image' ? `<img src="${url}" alt="" loading="lazy" decoding="async">`
    : m.kind === 'video' ? `<video data-src="${url}" muted playsinline preload="none"></video><span class="ed-m-kind">${ic('video')}影片</span>`
    : m.kind === '3d' ? `<span class="ed-m-kind">${ic('cube')}3D 模型</span>`
    : `<span class="ed-m-kind">${ic('music')}音訊</span>`;
  const where = m.uses.length
    ? m.uses.map((u) => `${pick ? esc(u.t) : `<a href="#edit/${u.id}">${esc(u.t)}</a>`}${u.h ? ` › ${esc(u.h)}` : ''}`).join('<br>')
    : '沒有頁面使用';
  const q = [m.n, `#${m.n}`, m.f, ...m.uses.map((u) => `${u.t} ${u.h} ${u.c}`)].join(' ').toLowerCase();
  const del = !pick && used && canDelMedia(m.n, used);
  const data = `data-area="${m.area}" data-kind="${m.kind}" data-used="${m.uses.length ? 1 : 0}" data-q="${esc(q)}"${del ? ` data-del="${m.n}"` : ''}`;
  const info = `<b>#${m.n}</b><small class="ed-m-file">${m.f ? esc(m.f) : '示範上傳（正式版會依規則自動命名）'}</small><small>${where}</small>`;
  if (pick) return `<button type="button" class="ed-m" data-pick="${m.n}" ${data}><span class="ed-m-thumb">${thumb}</span><span class="ed-m-info">${info}</span></button>`;
  return `<div class="ed-m" ${data}><div class="ed-m-thumb">${thumb}${del ? `<label class="ed-m-sel" title="選取 #${m.n}"><input type="checkbox" data-msel="${m.n}" aria-label="選取 #${m.n}"></label>` : ''}</div><div class="ed-m-info">${info}
    <span class="ed-m-acts"><button type="button" class="ed-btn sm" data-act="copy-media" data-n="${m.n}" data-k="${KINDS[m.kind][1]}">${ic('copy')}複製</button>${del ? `<button type="button" class="ed-btn sm ed-m-del" data-act="media-del" data-n="${m.n}">刪除</button>` : ''}</span></div></div>`;
}
function filterMedia(root) {
  const v = (k) => { const el = root.querySelector(`[data-mf="${k}"]`); return el ? el.value.trim().toLowerCase() : ''; };
  const q = v('q'), area = v('area'), kind = v('kind');
  let shown = 0;
  root.querySelectorAll('.ed-m').forEach((c) => {
    const ok = (!q || c.dataset.q.includes(q)) && (!kind || c.dataset.kind === kind)
      && (!area || (area === 'none' ? c.dataset.used === '0' : c.dataset.area === area));
    c.hidden = !ok;
    if (ok) shown++;
  });
  root.querySelector('[data-mf-count]').textContent = `顯示 ${shown} 個`;
}
// 影片捲到畫面附近才開始讀第一格畫面，避免一次載入幾十支影片
const videoWatcher = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.preload = 'metadata';
  e.target.src = `${e.target.dataset.src}#t=0.5`;
  videoWatcher.unobserve(e.target);
}), { rootMargin: '300px' }) : null;
function wakeMedia(root) {
  filterMedia(root);
  root.querySelectorAll('video[data-src]').forEach((v) => (videoWatcher ? videoWatcher.observe(v) : (v.src = v.dataset.src)));
}
function viewMedia() {
  const list = mediaIndex();
  return `${tabs('media')}<div class="ed-head"><div><h1>圖庫</h1><p class="ed-hint">說明中心用到的所有圖片、影片和音訊，依網站的區域分類。文章裡用編號引用：按「複製」再貼到文章裡就會顯示。</p></div></div>
    <details class="ed-more ed-rules"><summary>檔案命名規則</summary>
      <p>每個檔案放在「區域資料夾」裡，檔名是<b>文章代號-序號</b>，例如 <code>image/img-basics-03.webp</code> 就是「圖片生成」區、img-basics 這篇的第 3 張。</p>
      <ul><li>區域資料夾：${Object.entries(AREAS).filter(([k]) => k !== 'upload').map(([k, t]) => `<code>${k}</code> ${t}`).join('、')}</li>
        <li>只用英文小寫、數字和 -，不用空白和中文；新圖接在那篇最大的序號後面。</li>
        <li>圖片轉成 WebP、寬度不超過 1600px；影片用 MP4、音訊用 MP3。</li>
        <li>正式版上傳時會依這個規則自動命名，不用自己取檔名。</li></ul>
    </details>
    ${LIVE ? `<div class="ed-mdelbar" id="mDelBar">
      <span class="ed-hint">只有<b>後台上傳、沒有任何頁面用到</b>的檔案可以刪除（勾選框在縮圖左上角）。刪除後檔案會從儲存空間移除，<b>不能復原</b>。</span>
      <span class="ed-row-acts"><button type="button" class="ed-btn sm" data-act="media-sel-all">全選可刪除的</button><button type="button" class="ed-btn sm" data-act="media-sel-none" hidden>取消選取</button><button type="button" class="ed-btn sm ed-m-del" data-act="media-del-sel" disabled>刪除已選（<span data-msel-n>0</span>）</button></span>
    </div>` : ''}
    <div class="ed-media">${mediaFilters(list)}<div class="ed-mgrid">${(() => { const used = usedMediaAll(); return list.map((m) => mediaCard(m, false, used)).join(''); })()}</div></div>`;
}
function mediaSelCount() {
  const n = app.querySelectorAll('[data-msel]:checked').length;
  const bar = document.getElementById('mDelBar');
  if (!bar) return;
  bar.querySelector('[data-msel-n]').textContent = n;
  bar.querySelector('[data-act="media-del-sel"]').disabled = !n;
  bar.querySelector('[data-act="media-sel-none"]').hidden = !n;
}
async function deleteMedia(ns) {
  if (!ns.length) return;
  const list = ns.map((n) => `#${n}`).join('、');
  if (!confirm(`確定要永久刪除 ${ns.length} 個檔案嗎？\n${list.length > 200 ? `${list.slice(0, 200)}…` : list}\n\n刪除後會從儲存空間移除，不能復原。`)) return;
  let r;
  try { r = await api('api/editor/media/delete', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ns }) }); }
  catch (e) { toast(`沒有刪除成功：${e.message}`); return; }
  const j = await jsonOf(r);
  if (!r.ok) { toast(`沒有刪除成功：${errOf(r, j, '伺服器出了問題')}`); return; }
  for (const n of j.deleted || []) { delete MEDIA[n]; delete S.uploads[n]; }
  try { await loadLive(); } catch (x) { if (j.rev) S.rev = j.rev; }
  render();
  const skip = (j.skipped || []).map((x) => `#${x.n}（${x.reason}）`).join('、');
  toast(`已刪除 ${(j.deleted || []).length} 個檔案。${skip ? `沒有刪除：${skip}` : ''}`);
}
async function copyMedia(b) {
  const code = `[${b.dataset.k} ${b.dataset.n}]`;
  try { await navigator.clipboard.writeText(code); toast(`已複製 ${code}，貼到文章裡就會顯示。`); }
  catch (x) { prompt('複製下面這段，貼到文章裡：', code); }
}

// 從圖庫挑圖：插入圖片、前後比較的對話框裡按「從圖庫挑選」
const pickDlg = document.getElementById('pickDlg');
const pickBody = document.getElementById('pickBody');
let pickTarget = null;
function openPicker(input) {
  pickTarget = input;
  const list = mediaIndex().filter((m) => m.kind === 'image');
  pickBody.innerHTML = `${mediaFilters(list, true)}<div class="ed-mgrid">${list.map((m) => mediaCard(m, true)).join('')}</div>`;
  wakeMedia(pickBody);
  pickDlg.showModal();
  pickBody.querySelector('[data-mf="q"]').focus();
}
pickBody.addEventListener('click', (e) => {
  const c = e.target.closest('[data-pick]');
  if (!c || !pickTarget) return;
  pickTarget.value = c.dataset.pick;
  pickTarget.dispatchEvent(new Event('input', { bubbles: true }));
  pickDlg.close();
});
document.addEventListener('input', (e) => { if (e.target.dataset.mf) filterMedia(e.target.closest('.ed-media')); });
document.addEventListener('change', (e) => { if (e.target.dataset.mf) filterMedia(e.target.closest('.ed-media')); if (e.target.dataset.msel) mediaSelCount(); });

// ---------------------------------------------------------
// 6c. 使用說明：給編輯者的操作手冊（工程師用的維護手冊在 docs/MAINTENANCE.md）
// ---------------------------------------------------------
function viewHelp() {
  const sec = (title, body, open) => `<details class="ed-help-sec"${open ? ' open' : ''}><summary>${title}</summary><div>${body}</div></details>`;
  return `${tabs('help')}<div class="ed-head"><div><h1>使用說明</h1><p class="ed-hint">編輯說明中心需要知道的事。點標題展開。</p></div></div>
    ${LIVE ? '' : '<div class="ed-note"><b>目前是示範版</b>登入是模擬的，修改只存在這台電腦的瀏覽器，不會改到說明中心。下面標「正式版」的地方，是之後上線後的做法。</div>'}
    <div class="ed-help">
    ${sec('1. 登入與權限', `<ul>
      <li>用<b>公司帳號</b>登入，不用另外記密碼${LIVE ? '' : '（正式版）'}。</li>
      <li>登入後，要在「編輯者名單」上才能編輯。不在名單上的人會看到「沒有編輯權限」，請找主管理員把你的員工編號加進去。</li>
      <li><b>編輯者</b>可以新增、修改、刪除與排序頁面；<b>主管理員</b>另外可以管理編輯者名單。</li>
      <li>上方的功能列：頁面、布告欄、待辦、圖庫、草稿與封存、修改紀錄；比較少用的<b>訪客問卷、檢查與備份、編輯者名單</b>在最右邊的「更多」裡。這份使用說明在右上角。</li>
      <li>用完記得按右上角的登出。</li></ul>`, true)}
    ${sec('2. 頁面與目錄', `<ul>
      <li>「頁面」分頁就是說明中心左側目錄的樣子，由上到下照順序排。</li>
      <li>點頁面名稱開始編輯。編輯完回到列表，會停在剛才看到的位置。</li>
      <li><b>找頁面</b>：在上方輸入標題或網址代號，只會留下符合的頁面。點大分類的名稱按鈕可以直接跳過去；大分類和分類左邊的 ${ic('chev', 'ic sm')} 可以收合或展開（這台電腦會記住），也可以按「全部收合」「全部展開」。</li>
      <li><b>調整順序、換分類</b>：按住頁面左邊的 ${ic('grip', 'ic sm')} 拖到想放的位置再放開，可以拖進別的分類或小標底下（手機一樣用手指按住拖）。拖到一半想取消就按 Esc。用鍵盤的話，按 Tab 移到 ${ic('grip', 'ic sm')} 再按上下鍵。也可以進入頁面，改「放在哪裡」再儲存，頁面會移到新位置的最後面。</li>
      <li>「分類」是一組頁面（例如「圖片生成」底下的多篇）。分類只能放在大分類底下；分類裡還有頁面時不能封存，要先把頁面搬走。</li>
      <li><b>封存鈕</b>：把頁面從目錄拿下來放進封存，讀者就看不到了。封存會一直保留，之後可以放回原位。不要的頁面，到「草稿與封存」勾選後按「刪除」，會先放在「最近刪除」30 天，之後自動永久清除。</li>
      <li>標示「今天修改」的是<b>今天</b>有人改過的頁面（隔天就不再顯示）；「新頁面」是新增的頁面；「EN 待更新」是中文改過、英文還沒跟上的頁面。</li>
      <li><b>篩選</b>：按「今天修改」或「EN 待更新」，列表只留下符合的頁面（數字是篇數），再按一次取消。可以和找頁面一起用。</li>
      <li><b>編輯後台有新版本</b>時，畫面上方會跳出提醒：先把正在編輯的內容儲存，再按「重新整理」。不會自動重新整理，編輯到一半的內容不會不見。</li>
      <li><b>草稿</b>：還沒寫完、不想讓讀者看到的頁面，在編輯畫面勾選「草稿，先不公開」再儲存。所有草稿都列在「草稿與封存」；寫好後取消勾選再儲存，就會公開。公開的頁面不要連到草稿，儲存時會提醒你。</li></ul>`)}
    ${sec('2-1. 待辦清單與功能許願池', `<ul>
      <li>待辦分成<b>新增文章</b>和<b>修改文章</b>兩類，用上方的切換鈕切換。</li>
      <li><b>新增文章</b>：先記下要寫、還沒寫的文章，填暫定標題、預計放的位置、優先級和備註。由上往下是預計的製作順序：<b>優先級「高」的會自動排在最上面</b>，其次中、低；同一個優先級裡可以按住 ${ic('grip', 'ic sm')} 拖曳調整（或聚焦後按上下鍵）。</li>
      <li>每一列可以直接改<b>優先級</b>和<b>製作狀態</b>（還沒開始、撰寫中、待確認、完成）。完成的會收到下方「已完成」。</li>
      <li>按<b>開始寫</b>會在預計的位置開一篇新頁面並帶入暫定標題，存檔後這個待辦會連到那一頁。</li>
      <li><b>修改文章</b>：已經有的文章想改但還沒空改，在「頁面」列表那篇右邊按 ${ic('listadd', 'ic sm')}，寫下要改什麼就加進待辦；有待辦的頁面會顯示「待修改」。打開那篇編輯時，上方會列出它的修改待辦，改好按「完成」。</li>
      <li><b>負責人與期限</b>：新增或修改待辦時可以選<b>負責人</b>、填<b>期限</b>。每一列會顯示負責人和還剩幾天：3 天內到期是黃色、已逾期是紅色。清單上方可以篩選「我負責的」「未指派」「7 天內到期」「已逾期」，或選某個人只看他負責的（篩選時不能拖曳排序）。</li>
      <li><b>@ 標註</b>：在待辦備註、布告欄的內容和回覆裡打 <b>@</b>，會列出編輯者可以選（上下鍵選、Enter 帶入）。被 @ 到的人會收到通知。</li>
      <li><b>通知</b>：被指派、被 @ 提到、自己負責的待辦 3 天內到期或已逾期，右上角的 ${ic('bell', 'ic sm')} 會出現數字，點開可以看全部。打開編輯後台時有新通知，會自動跳出來；快到期的提醒每天跳一次，「頁面」上方也會提醒。</li>
      <li><b>草稿</b>：「草稿與封存」裡每篇草稿都顯示負責人和期限，按「期限與負責人」設定（記在待辦清單，和這篇草稿連在一起）。</li>
      <li>布告欄最上方會列出 7 天內到期和已逾期的待辦，大家都看得到。</li>
      <li><b>功能許願池</b>：想讓網站或編輯後台新增、修改的功能寫在這裡，可以加標籤（例如 #新功能、#修正錯誤）。點標籤只看那一類；同意別人的想法按 <b>+1</b>，票多的排前面。</li>
      <li>願望的處理狀態由主管理員更新；自己寫的願望自己可以修改或刪除。</li></ul>`)}
    ${sec('2-2. 訪客問卷與吉吉', `<ul>
      <li>說明中心右下角的小黑貓是<b>吉吉</b>。訪客第一次來時，吉吉會問幾題不記名的問卷（身分、用過哪些 AI、從哪裡知道 moonland.ai、為什麼來看手冊），答完推薦適合的文章；每題都可以略過，答完或略過就不會再自動跳出來。</li>
      <li>之後點吉吉，可以從「你想做什麼？」選單找文章，或重新回答問卷。</li>
      <li><b>訪客問卷</b>分頁是統計結果：每個選項幾個人、占幾成，可以只看最近 7、30、90 天，也能按「下載 CSV」用 Excel 打開。同一台電腦重填只算最後一次。</li>
      <li>題目、選項和吉吉推薦哪些文章寫在程式裡（<code>survey.js</code>），要改請找負責網站程式的人。</li></ul>`)}
    ${sec('2-3. 布告欄', `<ul>
      <li><b>布告欄</b>是編輯者互相交流的地方：哪篇文章缺什麼、哪裡可以再調整、有什麼問題，都可以按「發起討論」寫下來，選類別和相關頁面，其他人可以回覆。</li>
      <li>主管理員可以發<b>公告</b>：公告會置頂，也會顯示在「頁面」最上方，每個人按「知道了」後就不再顯示（有新公告才會再出現）。主管理員也可以把任何一則置頂或取消置頂。</li>
      <li>別人發的新內容或新回覆，分頁上會出現數字；打開布告欄後就算看過了。</li>
      <li>討論出要做的事，按「加到修改待辦」會帶著標題和內容開一筆待辦（有相關頁面就是修改文章）。處理好按「標成已處理」。</li>
      <li>自己發的可以修改、刪除；主管理員可以刪除任何一則。回覆框按 Ctrl+Enter 也能送出。</li></ul>`)}
    ${sec('2-4. 閱讀流量', `<ul>
      <li>說明中心會記錄每篇文章被看了幾次、看了多久、有沒有讀到最後、讀者從哪裡來，以及大家在搜尋框打了什麼卻找不到。不記個人資料、不存網路位址（IP）。</li>
      <li>統計在<a href="admin.html#views" target="_blank" rel="noopener">回饋後台的「閱讀流量」</a>，用編輯後台的公司帳號登入就能看。</li>
      <li>在這台瀏覽器登入過編輯後台的人，之後看說明中心不會算進去（可以勾選「包含編輯者自己看的」）。</li>
      <li>可以只看中文版或英文版的流量。</li></ul>`)}
    ${sec('2-5. 英文版', `<ul>
      <li>說明中心右上角的「EN」可以切成英文（手機在目錄最下面）。預設是中文。</li>
      <li>每一頁的編輯畫面上方有「中文 / English」：切到 English 填英文標題、摘要和內文；圖片、程度、閱讀時間、放在哪裡都沿用中文。按「對照中文原文」可以在右邊看中文。</li>
      <li><b>英文草稿</b>：勾選時說明中心切到英文還是顯示中文。AI 翻譯的英文一開始都是草稿，請對照中文看過，沒問題再取消勾選並儲存。</li>
      <li>頁面列表上的標示：<b>EN 草稿</b>（還沒公開）、<b>EN 待更新</b>（中文改過，英文要跟著改）、<b>EN</b>（已公開）。英文改好後勾「英文已經對照目前的中文更新好了」再儲存，就不再標待更新。</li>
      <li>大分類的英文名稱：頁面列表大分類旁的「加英文名稱」。分類裡小標的英文：在那個分類的 English 填。</li>
      <li><b>功能名稱要和 moonland.ai 英文版一致</b>：Credit／Credits（中文寫 Credit，不寫點數）、Gem／Gems（中文寫 Gem，不寫登月幣）、交談 Chat、主題 Topics（舊稱實驗室 Lab）、剪輯 Montages、藍圖 Blueprints、社群藝廊 Gallery、素材庫 Library、體驗代碼 Trial code。不要寫 Points、Coins 或 Moon Coins。</li></ul>`)}
    ${sec('3. 編輯一篇文章', `<ol>
      <li>右邊的預覽點任何一段，左邊語法就會跳到那一段並選起來；在語法裡移動游標，預覽也會標出對應的那一段。</li>
      <li>填<b>標題</b>（必填）與<b>摘要</b>（一兩句話，會出現在搜尋結果）。</li>
      <li><b>標頭圖示</b>（選填）：選了會顯示在文章標題左邊，選「無」就不顯示。直接列在目錄上的頁面和分類，這裡是「目錄圖示」，左側目錄和標題左邊都會用到。</li>
      <li>內文用上方工具列插入格式：小標題、粗體、連結、清單、步驟、提示框、注意框、表格、提示詞、圖片、前後比較、並排。</li>
      <li>右邊（手機上切到「預覽」）就是讀者會看到的樣子。</li>
      <li>按<b>儲存</b>（或 Ctrl+S），說明中心馬上就會更新。還沒儲存就離開，會先問你。</li>
      <li>儲存時會自動檢查有沒有找不到的圖片、點不開的連結，有的話會先提醒你。</li>
      <li>內文的 Ctrl+Z 可以復原，用工具列插入的格式也一樣。想多留一段空白就空兩行以上；表格的格子裡要換行，在那一行按 Shift+Enter。</li>
      <li><b>首頁縮圖</b>：放在首頁卡片上的頁面（例如「交談」「PVC 公仔風格」）會多一個「首頁縮圖」欄位，填圖片編號或按「從圖庫挑選」；空白就用預設的圖。</li></ol>
      <p>不確定格式怎麼寫，按工具列最後的「寫法說明」，或看下面的速查表：</p>
      <div class="ed-cheat">${cheatSheet()}</div>
      <p>小提醒：連到別的頁面請用「連結」按鈕挑選，不要自己打網址；改了頁面的「網址代號」，其他頁面的連結會自動跟著改。</p>`)}
    ${sec('4. 圖片', `<ul>
      <li><b>插入圖片、影片或音訊</b>：工具列「圖片」→ 從電腦上傳，或「從圖庫挑選」網站上已經有的檔案。</li>
      <li>上傳的圖會自動縮小、轉成網頁用的格式，並自動取好檔名、給一個編號，<b>不用自己改檔名</b>${LIVE ? '' : '（正式版）'}。</li>
      <li>影片只接受 MP4，90 MB 以內（正式版）；太大請先壓縮或剪短。上傳時畫面會顯示進度，傳完才能插入。</li>
      <li><b>YouTube 影片</b>：工具列「圖片」→「YouTube 影片」，貼上影片網址（一般影片、Shorts、直播回放都可以；網址帶時間 <code>t=90</code> 就從那裡開始播）。影片要設成「公開」或「不公開」，而且允許嵌入。文章裡寫成 <code>[yt 網址 說明]</code>。</li>
      <li>音訊只接受 MP3，20 MB 以內（正式版）；其他格式（WAV、M4A…）請先轉成 MP3。</li>
      <li>截圖請盡量只截需要的部分，讀者在手機上才看得清楚；不要放有個人資料、密碼或公司機密的畫面。</li>
      <li>「圖片說明」會顯示在圖片下方，也能讓圖庫搜尋得到。</li>
      <li>文章裡圖片寫成 <code>[i 123 說明]</code>，123 是圖片編號；同一張圖可以用在很多篇。</li></ul>`)}
    ${sec('5. 前後比較', `<ul>
      <li>工具列「前後比較」：左邊放修改前、右邊放修改後，讀者可以拖曳中間的分隔線比較。</li>
      <li>兩張圖最好一樣大小。可以填修改後用的提示詞，讀者能展開、複製。</li></ul>`)}
    ${sec('6. 圖庫：找圖', `<ul>
      <li>「圖庫」分頁列出網站所有圖片、影片和音訊，依網站區域分類。</li>
      <li>可以用編號、頁面名稱、段落標題或圖片說明搜尋，也能篩選「沒有頁面使用」的圖。</li>
      <li>每張都寫著用在哪一頁，點頁名就能去編輯那頁；按「複製」再貼到文章裡就會顯示。</li>
      <li>檔名規則是「區域／文章代號-序號」，例如 <code>image/img-basics-03.webp</code>；上傳時會自動照規則命名。</li>
      <li><b>刪除</b>：只有<b>後台上傳、沒有任何頁面用到</b>的檔案（中文、英文、首頁縮圖、封存和最近刪除的頁面都算「有用到」）會出現「刪除」鈕和縮圖左上角的勾選框。可以勾選多個，或按「全選可刪除的」（只選目前篩選畫面上看得到的），再按「刪除已選」。刪除後檔案會從儲存空間移除，<b>不能復原</b>，修改紀錄會記下誰刪了哪幾個編號。網站程式附的圖片不能在這裡刪。</li></ul>`)}
    ${sec('7. 改錯了怎麼辦', `<ul>
      <li><b>版本紀錄</b>：編輯畫面右上角。每次儲存都會留一版，選一版載入、確認後再按儲存，就還原了。</li>
      <li><b>草稿與封存</b>：封存和最近刪除都可以勾選多篇（或全選）一起處理。封存按「放回目錄」回到原本的位置；最近刪除按「還原到封存」放回封存。誰在什麼時候封存、刪除，都記在修改紀錄裡。</li>
      <li><b>修改紀錄</b>：「內容修改」是誰在什麼時候改了哪一頁；「網站程式修改」是網站本身的版面、功能改了什麼（工程師更新程式時記的）。今天以前的日期會先收合，點日期展開；上方的搜尋框輸入關鍵字（頁面名稱、動作、編輯者、版本代號），只留下符合的紀錄，關鍵字會標黃。</li>
      <li><b>檢查與備份</b>：一次檢查全站的圖片和連結；下載整個網站的備份檔。網站的儲存空間不是備份，建議每個月、或大改之前下載一次，存到公司雲端硬碟。主管理員可以用備份檔還原整個網站。</li>
      <li>兩個人同時改內容時，後存的人會看到「其他人剛剛也改了內容」，畫面會換成最新版本；正在編輯的文字還在，再按一次儲存就好。</li></ul>`)}
    ${sec('8. 編輯者名單（主管理員）', `<ul>
      <li>輸入同事的<b>員工編號</b>和姓名、選權限，按「加入名單」。</li>
      <li>公司帳號不會告訴網站部門或職稱，所以誰能編輯要在這裡手動維護。</li>
      <li>同事離職或調職，記得移除。不能移除或降級自己，避免沒有人能管理名單。</li>
      <li>標「網站設定」的主管理員寫在網站程式裡（<code>server/owners.json</code>），要變更請找平台組。</li></ul>`)}
    ${sec('9. 遇到問題找誰', `<ul>
      <li>內容怎麼寫、誰能編輯：找網站負責人或主管理員。</li>
      <li>網站打不開、圖片全部不見、登入失敗：找平台組，並告訴他們網站網址和發生時間。工程師用的維護手冊在程式碼的 <code>docs/MAINTENANCE.md</code>。</li>
      <li>讀者的意見回饋在「回饋後台」（<a href="admin.html">admin.html</a>）。</li></ul>`)}
    ${sec('10. 更新對外網站 docs.moonland.ai（網站負責人）', `
      <p>在這裡儲存、公開的內容，只會馬上出現在<b>公司內部</b>的說明中心。對外的 <a href="https://docs.moonland.ai" target="_blank" rel="noopener">docs.moonland.ai</a> 是另外打包的「靜態版」：沒有後台、不會連回公司，要由網站負責人在共用槽 <code>U:\\_研發\\tznung\\moonland-docs</code> 打包、推送後才會更新（2026-11-25 從負責人的 F 槽搬過來，同事也能接手；完整步驟見那個資料夾裡的「推送到 GitHub 教學.pdf」）。</p>
      <p><b>位置</b></p>
      <ul>
        <li>程式：<code>U:\\_研發\\tznung\\moonland-docs\\repo</code></li>
        <li>打包好的靜態版：<code>U:\\_研發\\tznung\\moonland-docs\\moonland-docs-site</code>（不要手動改裡面的檔案）</li>
        <li>壓好的影片音樂：<code>U:\\_研發\\tznung\\moonland-docs\\static-cache</code>（不要刪，刪了下次要重壓很久）</li>
        <li>推送到：GitHub <code>MoonShineVFX/moonland-docs-site</code>（私人），工程師從這裡放上 docs.moonland.ai</li>
      </ul>
      <p><b>步驟</b></p>
      <ol>
        <li><b>確認內容</b>：同事改好的頁面已經公開（不是草稿），先在公司的說明中心看一遍。只有公開的頁面會進靜態版；3D 模型會自動拿掉，圖片轉 WebP、影片音樂會壓小。</li>
        <li><b>開終端機</b>：檔案總管打開 <code>U:\\_研發\\tznung\\moonland-docs\\repo</code>，在網址列輸入 <code>powershell</code> 按 Enter。</li>
        <li><b>打包（先不推送）</b>：輸入 <code>node tools/build-static.js</code> 按 Enter。最後出現「完成」和檔案數、大小就好了；有新影片時要等幾分鐘。</li>
        <li><b>預覽</b>：輸入 <code>python -m http.server 8091 -d ..\\moonland-docs-site</code>，用瀏覽器打開 <code>http://localhost:8091</code> 看改過的頁面。看完回終端機按 Ctrl + C。</li>
        <li><b>推送</b>：輸入 <code>node tools/build-static.js --push</code>。出現「已推送」就完成；出現「內容和上次一樣」表示沒有新內容，不會推送。推送紀錄會出現在「修改紀錄 › Github版推送」。</li>
        <li><b>確認上線</b>：用手機或公司外的網路打開 docs.moonland.ai（公司電腦連不到外部網址，不代表網站壞了）。推送後多久會更新，依工程師的設定。</li>
      </ol>
      <p><b>遇到狀況</b></p>
      <ul>
        <li><b>⚠ 發現公司網址，停止打包</b>：有文章貼了 moonshine-studio.net 等公司網址。照畫面列出的頁面，到後台拿掉網址、儲存，再打包一次。<b>對外網站絕不能出現公司網址。</b></li>
        <li><b>⚠ 找不到要拿掉的段落</b>：有人改了「Credit 3D 模型」介紹 3D 範例的文字。網站還能用，請負責程式的人更新 <code>tools/build-static.js</code> 的 <code>STATIC_EDITS</code>。</li>
        <li><b>找不到 ffmpeg</b>：新影片和音樂會用原檔，網站一樣能用，只是比較大。</li>
        <li><b>讀取內容失敗</b>：要在公司網路裡、公司說明中心打得開才能打包。</li>
        <li><b>推送失敗（403、Permission denied）</b>：登入的 GitHub 帳號沒有 MoonShineVFX/moonland-docs-site 的寫入權限，請組織管理員加。</li>
        <li><b>推送失敗（rejected、fetch first）</b>：有人直接改了 GitHub 上的內容。不要強制推送，請工程師處理。</li>
      </ul>
      <p>改的是<b>網站程式</b>（版面、功能、<code>config.js</code>）而不是內容時：要先把程式推到公司 Gitea、等公司網站部署成功，再照上面打包推送。詳細見程式裡的 <code>docs/STATIC.md</code>。</p>`)}
    ${sec('11. 發放體驗帳號', `
      <p>學員到說明中心左側目錄最上面的<b>「領取體驗帳號」</b>（網址 <code>#trial</code>），按「前往領取頁」打開 Google 的領取頁（2026-12-02 起說明中心不傳送資料，領取改在 Apps Script 自己的網頁），輸入課程代號，就能領到一組一次性體驗帳號，按「複製帳號」「前往 moonland.ai 登入」使用。也可以直接把領取頁網址（後面加 <code>?course=課程代號</code> 會自動帶入代號）給學員。公司內部連不到 Google 的電腦打不開領取頁。帳號放在<b>「moonland 體驗帳號」Google 試算表</b>（和意見回饋的試算表分開），由管理員在試算表裡管理。</p>
      <p><b>經銷商用 Google 表單申請時</b></p>
      <ol>
        <li>有人送出表單，「moonland 體驗帳號」試算表會自動多一個梯次分頁，單位（申請單位_授課/使用單位）、申請組數、每日點數、使用時間、課程時間都填好，課程代號也產生好了。</li>
        <li>看右上角紅字的<b>「提醒」</b>（E5）：看不懂的答案或前後矛盾的時間會寫在這裡，照表單回覆改好。空白就是沒問題。</li>
        <li>把帳號<b>整串貼到 A9</b>。</li>
        <li>確認<b>「申請人信箱」</b>（E6），按 C2 的綠色按鈕<b>「寄出課程代號」</b>（選單「體驗帳號」裡也有）。視窗會列出收件人和課程資料，按「是」才會寄出，寄完會記在「寄信紀錄」（E7）。</li>
      </ol>
      <p>表單回覆分頁最右邊的「已建立梯次」會記下課程代號。沒有自動建立的話，選取那一列，按<b>「體驗帳號 → 把選取的表單回覆建立成梯次」</b>。</p>
      <p>寄出的信有課程代號、領取時間、使用期間、領取與登入步驟和注意事項，不含帳號。信由<b>按按鈕的人</b>的 Google 帳號寄出，第一次按要同意授權。自己新增的梯次也可以寄，先在 E6 填信箱。</p>
      <p><b>自己新增梯次</b></p>
      <ol>
        <li>打開「moonland 體驗帳號」試算表，按上方選單<b>「體驗帳號 → 新增梯次」</b>，會開一個新分頁。</li>
        <li>填寫：
          <ul>
            <li><b>單位</b>：例如「神奕」。分頁名稱會依開始日期和單位自動改成「體驗1125_神奕」。</li>
            <li><b>課程代號</b>：已自動產生 6 碼，可以改成自己想要的（不分大小寫）。這就是要給學員的代號。不要用帳號的開頭（例如 SY11241），容易被猜到。</li>
            <li><b>每日點數</b>：下拉選 3,000／5,000／6,000／10,000／20,000，也可以直接打其他數字。</li>
            <li><b>使用開始、使用結束</b>：帳號可以使用的期間。雙擊會跳出日曆，選日期就好；開始自動是 00:00:00，結束自動是 23:59:59。要其他時間再自己打，例如 <code>2026/11/27 18:00</code>。</li>
            <li><b>課程開始、課程結束</b>（右邊 E3、E4）：學員可以領帳號的時間。留空就照使用開始、使用結束。</li>
          </ul></li>
        <li>把帳號<b>整串貼到 A9</b>：用空白、換行、逗號分隔都可以，從體驗帳號表單產生器或 Excel 表單連序號一起複製也行。貼上後會自動整理成一列一組，序號和重複的會略過。</li>
        <li>第 7 列「狀態」會顯示共幾組、已領幾組，以及目前是發放中、還沒開始、暫停或已結束。打開或重新整理試算表時會自動更新，也會每小時自動更新一次；想馬上更新按「體驗帳號 → 更新所有梯次的狀態」。這一格只是給管理員看的，學員能不能領一律照當下的時間判斷。</li>
        <li>上課時把課程代號給學員，請他們到 docs.moonland.ai 的「領取體驗帳號」領取。</li>
      </ol>
      <p><b>發放規則</b></p>
      <ul>
        <li><b>課程開始才能領</b>；之前輸入代號會顯示「這個課程從 11/25 00:00 開始發放」。<b>課程結束後就領不到</b>，會顯示「這個課程已在 2026/11/25 17:00 結束，無法領取帳號」。已經領過的人，到使用結束之前還看得到自己的帳號。</li>
        <li>每組帳號只發給一個人：兩個人同時按也不會拿到同一組（一組帳號重複登入會把前一個人踢出去）。</li>
        <li>同一個瀏覽器再按領取，會拿回原本那組。<b>注意：無痕模式、換瀏覽器或換手機會被當成新的人，可以再領一組</b>；用無痕模式領的學員關掉後也找不回原本的帳號，只能再領。請多準備幾組備用。</li>
        <li>領取紀錄記在 B、C 欄（領取時間、瀏覽器代號），不記學員姓名。</li>
      </ul>
      <p><b>發放中要調整</b></p>
      <ul>
        <li><b>停止發放</b>：勾「暫停發放」。已經領過的人回到網頁還看得到自己的帳號，新的人領不到。</li>
        <li><b>帳號不夠</b>：直接接在最後面貼上，會自動整理。</li>
        <li><b>提早結束</b>：把課程結束改早，新的人就領不到。</li>
        <li><b>結束後</b>：過了使用結束，隔天凌晨 1 點左右自動刪除梯次分頁，並在「紀錄」分頁留一行摘要（單位、代號、共幾組、領了幾組，不留帳號）。想馬上清掉可以按「體驗帳號 → 現在清除已結束的梯次」。刪錯可以從試算表的「版本記錄」救回。</li>
      </ul>
      <p><b>學員看到的訊息</b></p>
      <ul>
        <li><b>找不到這個課程代號</b>：代號打錯，或分頁被手動刪掉。</li>
        <li><b>這個課程從 ○/○○ 00:00 開始發放</b>：開始時間還沒到。</li>
        <li><b>這個課程已在 ○/○ 結束，無法領取帳號</b>：過了課程結束時間。分頁自動刪除後輸入舊代號，也會顯示這句。</li>
        <li><b>這個課程目前暫停發放／帳號已經發完了</b>：照字面處理；發完了就在分頁補貼帳號。</li>
        <li><b>體驗帳號系統出了問題（括號裡有原因）</b>：試算表程式出錯，把畫面截圖給負責程式的人。</li>
        <li><b>連線失敗，請檢查網路</b>：學員連不到 Google。公司電腦會擋 Google，請用手機行動網路測試。</li>
      </ul>
      <p><b>第一次設定與改程式</b>：試算表的建立、Apps Script 部署與授權步驟，在程式裡的 <code>trial-apps-script/README.md</code>。改了 <code>Code.gs</code> 要在 Apps Script「部署 → 管理部署作業 → 編輯 → 新版本」重新部署，網址不會變。</p>`)}
    </div>`;
}

// ---------------------------------------------------------
// 7. 修改紀錄、最近刪除、編輯者名單
// ---------------------------------------------------------
// 網站程式的修改紀錄：正式版跟著後台內容一起讀；示範版直接讀 server/changelog.json
let codeChanges = null;
function loadChanges() {
  if (codeChanges || loadChanges.p) return;
  if (LIVE && Array.isArray(S.changes)) { codeChanges = S.changes; return; }
  loadChanges.p = fetch('server/changelog.json', { cache: 'no-cache' }).then((r) => r.json()).then((j) => { codeChanges = j.changes || []; })
    .catch(() => { codeChanges = []; }).then(() => { loadChanges.p = null; if (/^#log\/code/.test(location.hash)) render(); });
}
// 推上 Github版的紀錄（2026-12-11 使用者要求）：tools/build-static.js --push 每次寫進 Github版的 push-log.json，
// 這裡由瀏覽器直接讀 docs.moonland.ai（Github版不會連回公司；公司電腦連不到外部網址時顯示讀不到）
const GH_SITE = 'https://docs.moonland.ai';
const GH_REPO = 'https://github.com/MoonShineVFX/moonland-docs-site';
let ghPushes = null, ghPushErr = '';
function loadPushes(force) {
  if (loadPushes.p || (ghPushes && !force)) return;
  ghPushErr = '';
  loadPushes.p = fetch(`${GH_SITE}/push-log.json?t=${Date.now()}`, { cache: 'no-store' })
    .then(async (r) => {
      if (!r.ok && r.status !== 404) throw new Error(`HTTP ${r.status}`);
      // 還沒有紀錄檔時 docs.moonland.ai 會回首頁（不是 404），一樣當成還沒有
      try { return JSON.parse(await r.text()); } catch { throw new Error('Github版還沒有推送紀錄，下一次推送後就會有'); }
    })
    .then((j) => { ghPushes = j.pushes || []; })
    .catch((x) => { ghPushes = []; ghPushErr = x.message || String(x); })
    .then(() => { loadPushes.p = null; if (/^#log\/push/.test(location.hash)) render(); });
}
function viewPushLog(head, logHit, logMark, noHit) {
  loadPushes();
  const hint = `<p class="ed-hint">網站負責人把內容推上對外的 <a href="${GH_SITE}" target="_blank" rel="noopener">docs.moonland.ai</a>（Github版）的紀錄，新的在前。每次推送會帶上當時「內容修改」的所有已公開文章，這裡列出和上一次推送比起來新增、更新、移除的文章。<button type="button" class="ed-link" data-act="push-reload">重新讀取</button></p>`;
  if (!ghPushes) return `${head}${hint}<p class="ed-hint">讀取中…</p>`;
  if (/還沒有推送紀錄/.test(ghPushErr)) return `${head}${hint}<p class="ed-hint ed-empty">${esc(ghPushErr)}。之前的推送可以到 <a href="${GH_REPO}/commits/main" target="_blank" rel="noopener">GitHub 的 commit 紀錄</a>查看。</p>`;
  if (ghPushErr) return `${head}${hint}<div class="ed-note"><b>讀不到推送紀錄</b>${esc(ghPushErr)}。這台電腦可能連不到外部網址；也可以到 <a href="${GH_REPO}/commits/main" target="_blank" rel="noopener">GitHub 的 commit 紀錄</a>查看。</div>`;
  const last = ghPushes[0];
  const fmt = (iso) => { const d = new Date(iso); return isNaN(d) ? esc(iso || '') : `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const behind = last && last.rev && S.rev ? S.rev - last.rev : 0;
  const status = last ? `<div class="ed-note"><b>Github版目前是內容版本 ${last.rev || '？'}（${fmt(last.at)} 推送）</b>${behind > 0 ? `編輯後台目前是版本 ${S.rev}，之後的 ${behind} 次存檔還沒推上去（不一定都是文章，也包含待辦、布告欄等）。` : behind === 0 ? '和編輯後台目前的內容版本相同。' : ''}</div>` : '';
  const link = (id, t) => (S.pages[id] ? `<a href="#edit/${esc(id)}">${logMark(t)}</a>` : `<span>${logMark(t)}</span>`);
  const part = (label, arr) => (arr && arr.length ? `<div class="ed-push-part"><b>${label}</b> ${arr.map(([id, t]) => link(id, t)).join('、')}</div>` : '');
  const what = (x) => {
    const c = x.changes;
    if (x.first) return '<span class="ed-hint">第一次推送（建立 Github版）</span>';
    if (!c) return '<span class="ed-hint">—</span>';
    const html = part('中文新增', c.zhNew) + part('中文更新', c.zhUpd) + part('中文移除', c.zhDel) + part('英文新增', c.enNew) + part('英文更新', c.enUpd);
    return html || '<span class="ed-hint">文章沒有變動（只更新網站程式或版面）</span>';
  };
  const words = (x) => [x.rev, x.commit, fmt(x.at), ...Object.values(x.changes || {}).flat().map((a) => a[1])];
  const rows = ghPushes.filter((x) => logHit(...words(x)));
  return `${head}${hint}${status}
    <div class="ed-logbar">${logSearchBox('搜尋：輸入文章名稱、內容版本或 commit 代號')}</div>
    ${!rows.length ? noHit : `<div class="ed-tbl"><table class="ed-table ed-push-log"><thead><tr><th>推送時間</th><th>內容版本</th><th>和上一次比</th><th>commit</th></tr></thead><tbody>
    ${rows.map((x) => `<tr><td data-label="推送時間">${fmt(x.at)}</td><td data-label="內容版本">${x.rev ? logMark(String(x.rev)) : '—'}</td><td data-label="和上一次比">${what(x)}</td>
      <td data-label="commit">${x.commit ? `<a href="${GH_REPO}/commit/${esc(x.commit)}" target="_blank" rel="noopener"><code>${logMark(x.commit.slice(0, 7))}</code></a>` : '<span class="ed-hint">最新</span>'}</td></tr>`).join('')}
    </tbody></table></div>`}`;
}
// 修改紀錄（2026-11-26 使用者要求）：今天以前的日期一律收合；上方可以用關鍵字搜尋（頁面、動作、編輯者、程式修改的說明與版本代號），
// 搜尋時符合的日期全部展開、關鍵字標黃
const logDayKey = (iso) => { const d = new Date(iso); return isNaN(d) ? String(iso || '') : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function logMark(text) {
  const q = logF.q.trim();
  const h = esc(text);
  if (!q) return h;
  const e = esc(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return h.replace(new RegExp(e, 'gi'), (m) => `<mark>${m}</mark>`);
}
const logHit = (...vals) => { const q = logF.q.trim().toLowerCase(); return !q || vals.some((v) => v && String(v).toLowerCase().includes(q)); };
function logSearchBox(ph) {
  return `<label class="ed-pageq ed-logq">${ic('search')}<span class="vh">搜尋修改紀錄</span><input type="search" id="logQ" placeholder="${ph}" value="${esc(logF.q)}" autocomplete="off"></label>`;
}
function viewLog(sub) {
  const code = sub === 'code', push = sub === 'push';
  const segA = (href, on, t) => `<a href="${href}" role="tab" aria-selected="${on}"${on ? ' aria-current="page"' : ''}>${t}</a>`;
  const seg = `<div class="ed-seg" role="tablist" aria-label="修改紀錄的種類">
    ${segA('#log', !code && !push, '內容修改')}${segA('#log/code', code, '網站程式修改')}${segA('#log/push', push, 'Github版推送')}</div>`;
  const today = logDayKey(new Date().toISOString());
  const yest = logDayKey(new Date(Date.now() - 864e5).toISOString());
  const WEEK = '日一二三四五六';
  const dayName = (k) => { const [y, m, d] = k.split('-').map(Number); if (!d) return esc(k); const w = WEEK[new Date(y, m - 1, d).getDay()]; return `${k === today ? '今天・' : k === yest ? '昨天・' : ''}${y !== new Date().getFullYear() ? `${y}/` : ''}${m}/${d}（${w}）`; };
  const searching = !!logF.q.trim();
  const isOpen = (k) => searching || k === today;
  const group = (rows, keyOf) => { const days = []; for (const x of rows) { const k = keyOf(x); if (!days.length || days[days.length - 1].k !== k) days.push({ k, rows: [] }); days[days.length - 1].rows.push(x); } return days; };
  const foldBtn = (n) => (n > 1 ? '<button type="button" class="ed-btn sm" data-act="log-fold">全部收合／展開</button>' : '');
  const noHit = `<p class="ed-hint ed-empty">找不到含「${esc(logF.q.trim())}」的紀錄。</p>`;
  if (push) return viewPushLog(`${tabs('log')}<div class="ed-head"><div><h1>修改紀錄</h1></div></div>${seg}`, logHit, logMark, noHit);
  if (code) {
    loadChanges();
    const all = codeChanges;
    const head = `${tabs('log')}<div class="ed-head"><div><h1>修改紀錄</h1><p class="ed-hint">網站本身的程式（版面、功能、修正錯誤）改了什麼。這些修改由工程師或網站負責人更新程式，不是在後台改的；文章內容的修改在「內容修改」。今天以前的日期先收合，點日期展開。</p></div></div>${seg}`;
    if (!all) return `${head}<p class="ed-hint">讀取中…</p>`;
    if (!all.length) return `${head}<p class="ed-hint">還沒有網站程式的修改紀錄。</p>`;
    const days = group(all.filter((x) => logHit(x.text, x.commit, x.date)), (x) => logDayKey(x.date));
    return `${head}
      <div class="ed-logbar">${logSearchBox('搜尋：輸入關鍵字，例如 英文、體驗帳號、版本代號')}${foldBtn(days.length)}</div>
      ${!days.length ? noHit : days.map((g) => `<details class="ed-logday"${isOpen(g.k) ? ' open' : ''}>
        <summary><b>${dayName(g.k)}</b><span>${g.rows.length} 筆</span></summary>
        <div class="ed-tbl"><table class="ed-table ed-code-log"><thead><tr><th>改了什麼</th><th>版本</th></tr></thead><tbody>
        ${g.rows.map((x) => `<tr><td data-label="改了什麼"><span>${logMark(x.text || '')}</span></td><td data-label="版本">${x.commit ? `<code>${logMark(x.commit)}</code>` : '<span class="ed-hint">最新</span>'}</td></tr>`).join('')}
        </tbody></table></div></details>`).join('')}`;
  }
  // 內容修改：依日期分組（每天一段，可以收合），上方搜尋、篩選期間與編輯者
  const since = logF.days ? logDayKey(new Date(Date.now() - (logF.days - 1) * 864e5).toISOString()) : '';
  const people = [...new Set(S.log.map((x) => x.by).filter(Boolean))];
  const list = S.log.filter((x) => (!since || logDayKey(x.at) >= since) && (!logF.by || x.by === logF.by) && logHit(x.t, x.action, x.by, x.id));
  const days = group(list, (x) => logDayKey(x.at));
  const hm = (iso) => { const d = new Date(iso); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const filters = `<div class="ed-logbar">
      ${logSearchBox('搜尋：輸入頁面名稱、動作或編輯者')}
      <div class="ed-seg ed-seg-btn" role="group" aria-label="期間">${[[1, '今天'], [7, '最近 7 天'], [30, '最近 30 天'], [0, '全部']].map(([d, t]) => `<button type="button" data-act="log-days" data-days="${d}" aria-pressed="${logF.days === d}">${t}</button>`).join('')}</div>
      <label class="ed-logby"><span>編輯者</span><select data-act="log-by"><option value="">所有人</option>${people.map((p) => `<option${p === logF.by ? ' selected' : ''}>${esc(p)}</option>`).join('')}</select></label>
      ${foldBtn(days.length)}
    </div>`;
  return `${tabs('log')}<div class="ed-head"><div><h1>修改紀錄</h1><p class="ed-hint">誰在什麼時候改了哪一頁，依日期分組；今天以前的日期先收合，點日期展開。${LIVE ? '所有編輯者都看得到。' : '正式版會記在伺服器上，所有編輯者都看得到。'}</p></div></div>${seg}
    ${S.log.length ? filters : ''}
    ${!S.log.length ? '<p class="ed-hint">還沒有任何修改。</p>' : !days.length ? (searching ? noHit : `<p class="ed-hint ed-empty">${logF.days === 1 ? '今天' : '這段期間'}${logF.by ? `「${esc(logF.by)}」` : ''}沒有修改。</p>`)
      : days.map((g) => { const who = [...new Set(g.rows.map((x) => x.by))]; return `<details class="ed-logday"${isOpen(g.k) ? ' open' : ''}>
        <summary><b>${dayName(g.k)}</b><span>${g.rows.length} 筆・${esc(who.join('、'))}</span></summary>
        <div class="ed-tbl"><table class="ed-table"><thead><tr><th>時間</th><th>誰</th><th>做了什麼</th><th>頁面</th></tr></thead><tbody>
        ${g.rows.map((x) => `<tr><td data-label="時間">${hm(x.at)}</td><td data-label="誰"><span>${logMark(x.by || '')}</span></td><td data-label="做了什麼"><span>${logMark(x.action || '')}</span></td>
          <td data-label="頁面">${S.pages[x.id] && !S.pages[x.id].system ? `<a href="#edit/${x.id}">${logMark(x.t || '')}</a>` : `<span>${logMark(x.t || '')}</span>`}</td></tr>`).join('')}
        </tbody></table></div></details>`; }).join('')}`;
}
const logF = { days: 0, by: '', q: '' };
// ---------------------------------------------------------
// 訪客問卷：說明中心的吉吉問的匿名問卷（題目在 survey.js），這裡看統計、下載 CSV
// 同一個訪客重填只算最後一次（伺服器 /api/editor/survey 已經處理）
// ---------------------------------------------------------
let surveyRows = null;   // null 還沒讀、'err' 讀取失敗、陣列
let surveyDays = 0;      // 0 全部、7、30、90
function loadSurvey(force) {
  if (!LIVE || loadSurvey.p || (surveyRows && !force)) return;
  loadSurvey.p = api('api/editor/survey').then((r) => (r.ok ? r.json() : Promise.reject())).then((j) => { surveyRows = j.entries || []; })
    .catch(() => { surveyRows = 'err'; }).then(() => { loadSurvey.p = null; if (/^#survey/.test(location.hash)) render(); });
}
const surveyLabel = (q, code) => { const o = q.options.find((x) => x[0] === code); return o ? o[1] : code; };
function viewSurvey() {
  loadSurvey();
  const head = `${tabs('survey')}<div class="ed-head has-act"><div><h1>訪客問卷</h1><p class="ed-hint">說明中心的小黑貓「吉吉」會在訪客第一次來時，問幾題不記名的問卷（身分、AI 經驗、從哪裡知道我們、為什麼來），再推薦文章。這裡是統計結果；同一台電腦重填只算最後一次，每一題都可以略過，所以各題人數不一定一樣。</p></div>
    ${Array.isArray(surveyRows) && surveyRows.length ? '<button type="button" class="ed-btn" data-act="survey-csv">' + ic('down') + '下載 CSV</button>' : ''}</div>`;
  if (!LIVE) return `${head}<p class="ed-hint ed-empty">示範版沒有伺服器，看不到問卷結果。正式網站上訪客填的答案會出現在這裡。</p>`;
  if (surveyRows === 'err') return `${head}<p class="ed-hint ed-empty">讀不到問卷資料，請重新整理頁面。</p>`;
  if (!surveyRows) return `${head}<p class="ed-hint ed-empty">讀取中…</p>`;
  const since = surveyDays ? Date.now() - surveyDays * 864e5 : 0;
  const rows = surveyRows.filter((x) => !since || Date.parse(x.at) >= since);
  const range = `<div class="ed-tagbar" role="group" aria-label="時間範圍">${[[0, '全部'], [7, '最近 7 天'], [30, '最近 30 天'], [90, '最近 90 天']].map(([d, t]) => `<button type="button" class="ed-filter" data-act="survey-days" data-days="${d}" aria-pressed="${surveyDays === d}">${t}</button>`).join('')}</div>`;
  if (!rows.length) return `${head}${range}<p class="ed-hint ed-empty">${surveyRows.length ? '這段時間沒有人填問卷。' : '還沒有人填問卷。'}</p>`;
  const blocks = Survey.QUESTIONS.map((q) => {
    const answered = rows.filter((x) => (q.type === 'multi' ? (x[q.id] || []).length : x[q.id]));
    const count = {};
    answered.forEach((x) => [].concat(x[q.id]).forEach((c) => { count[c] = (count[c] || 0) + 1; }));
    const max = Math.max(1, ...Object.values(count));
    const texts = Object.keys(q.other || {}).flatMap((code) => rows.map((x) => x[`${q.id}_${code}`]).filter(Boolean).map((t) => `${surveyLabel(q, code)}：${t}`));
    return `<section class="ed-sv"><h2>${esc(q.q)}</h2><p class="ed-hint">${answered.length} 人回答${q.type === 'multi' ? '（可複選，百分比是回答的人裡有幾成選了）' : ''}</p>
      <ul class="ed-bars">${q.options.map(([code, label]) => { const n = count[code] || 0; const pct = answered.length ? Math.round((n / answered.length) * 100) : 0;
        return `<li><span class="ed-svb-t">${esc(label)}</span><span class="ed-svb" aria-hidden="true"><span style="width:${(n / max) * 100}%"></span></span><span class="ed-svb-n">${n} 人・${pct}%</span></li>`; }).join('')}</ul>
      ${texts.length ? `<details class="ed-done"><summary>填寫的文字（${texts.length}）</summary><ul class="ed-sv-txt">${texts.slice(0, 300).map((t) => `<li>${esc(t)}</li>`).join('')}</ul></details>` : ''}</section>`;
  }).join('');
  return `${head}${range}<p class="ed-sv-total"><b>${rows.length}</b> 份問卷${surveyDays ? `（最近 ${surveyDays} 天）` : ''}・最新一份在 ${fmt(rows[0].at)}</p>${blocks}`;
}
// 下載 CSV（Excel 開啟不會亂碼：前面加 BOM）
function surveyCsv() {
  const cols = ['填寫時間'];
  const getters = [(x) => fmt(x.at)];
  Survey.QUESTIONS.forEach((q) => {
    cols.push(q.q);
    getters.push((x) => [].concat(x[q.id] || []).map((c) => surveyLabel(q, c)).join('、'));
    Object.entries(q.other || {}).forEach(([code, label]) => { cols.push(`${q.q}（${surveyLabel(q, code)}：${label}）`); getters.push((x) => x[`${q.id}_${code}`] || ''); });
  });
  const cell = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = [cols.map(cell).join(','), ...surveyRows.map((x) => getters.map((g) => cell(g(x))).join(','))].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `moonland-docs-survey-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

// ---------------------------------------------------------
// 待辦清單：要寫的文章（由上往下是製作順序，可以拖曳）＋功能許願池
// - todos：{ id, t 暫定標題, key 預計位置, where 位置名稱（位置不在了還看得懂）, pri, status, note, page 開始寫之後的頁面, by, byNo, at }
// - wishes：{ id, t, note, tags[], status, votes[{ no, name }], by, byNo, at }
// ---------------------------------------------------------
const TODO_STATUS = { todo: '還沒開始', writing: '撰寫中', review: '待確認', done: '完成' };
const PRI = { high: '高', mid: '中', low: '低' };
const WISH_STATUS = { new: '新提出', planned: '排入計畫', doing: '製作中', done: '已完成', no: '暫不處理' };
const WISH_CLOSED = ['done', 'no'];
const WISH_TAGS = ['新功能', '修正錯誤', '版面', '編輯後台', '說明中心', '意見回饋'];
let wishTag = '';
let pendingTodo = null;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
// 待辦分兩種：kind 'new' 新增文章（舊資料沒有 kind，也算這種）、'edit' 修改文章（page 是要改的頁面）
const todoKind = (t) => (t.kind === 'edit' ? 'edit' : 'new');
// 未完成的待辦：優先「高」自動排到最上面，其次中、低（2026-11-26 使用者要求）；同一級照拖曳排好的順序
const PRI_RANK = { high: 0, mid: 1, low: 2 };
const priRank = (t) => (t.pri in PRI_RANK ? PRI_RANK[t.pri] : 1);
const openTodos = (kind) => S.todos.filter((t) => t.status !== 'done' && (!kind || todoKind(t) === kind))
  .map((t, i) => [t, i]).sort((a, b) => priRank(a[0]) - priRank(b[0]) || a[1] - b[1]).map((x) => x[0]);
const fixesFor = (id) => S.todos.filter((t) => t.status !== 'done' && todoKind(t) === 'edit' && t.page === id);
// 期限與負責人（2026-12-07 使用者要求）：待辦多了 due（YYYY-MM-DD）、who（負責人員工編號）、whoName、
// whoBy／whoByNo／whoAt（誰在什麼時候指派的，通知用）、pings（備註裡 @ 到的人：[{ no, by, byNo, at }]）
const SOON_DAYS = 3;   // 幾天內算「快到期」：通知、標成黃色
const WEEK_DAYS = 7;   // 布告欄「即將截止」、篩選「7 天內到期」
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const daysTo = (due) => {
  const [y, m, d] = String(due || '').split('-').map(Number);
  if (!y || !m || !d) return null;
  const t = new Date(); t.setHours(0, 0, 0, 0);
  return Math.round((new Date(y, m - 1, d) - t) / 864e5);
};
function dueText(due) {
  const n = daysTo(due);
  if (n == null) return '';
  const [, m, d] = due.split('-').map(Number);
  return n < 0 ? `已逾期 ${-n} 天（${m}/${d}）` : n === 0 ? `今天截止（${m}/${d}）` : n === 1 ? `明天截止（${m}/${d}）` : `${m}/${d} 截止${n <= WEEK_DAYS ? `（${n} 天後）` : ''}`;
}
const dueLevel = (t) => { const n = t.status === 'done' ? null : daysTo(t.due); return n == null ? '' : n < 0 ? ' over' : n <= SOON_DAYS ? ' soon' : ''; };
const dueChip = (t) => (t.due ? `<span class="chip ed-due${dueLevel(t)}">${ic('calendar', 'ic sm')}${dueText(t.due)}</span>` : '');
const editorName = (no, fallback) => { const e = S.editors.find((x) => x.no === no); return e ? e.name : fallback || ''; };
const whoChip = (t) => (t.who
  ? `<span class="chip ed-whochip${me && t.who === me.no ? ' mine' : ''}" title="負責人">${ic('user', 'ic sm')}${esc(editorName(t.who, t.whoName))}${me && t.who === me.no ? '（你）' : ''}</span>`
  : '<span class="chip ed-whochip none" title="還沒指派負責人">未指派</span>');
const todoHref = (t) => (todoKind(t) === 'edit' ? '#todo/edit' : '#todo');
// @ 標註：文字裡出現「@編輯者名稱」就算提到那個人
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// 名稱長的先比（「@測試編輯」不會被當成提到「測試」）
const atNames = () => S.editors.map((e) => e.name).filter(Boolean).sort((a, b) => b.length - a.length);
const atRe = (names) => new RegExp('@(' + names.map(reEsc).join('|') + ')', 'g');
function mentioned(text) {
  const names = atNames();
  if (!names.length) return [];
  const hit = new Set([...String(text || '').matchAll(atRe(names))].map((m) => m[1]));
  return S.editors.filter((e) => hit.has(e.name));
}
function atHtml(text) {
  const names = atNames().map(esc);
  const h = esc(text);
  return names.length ? h.replace(atRe(names), '<span class="ed-at">@$1</span>') : h;
}
// 待辦清單的篩選：'' 全部、me 我負責的、none 未指派、soon 7 天內到期、over 已逾期、p:員工編號 某人負責的
let todoF = '';
function todoMatch(t) {
  if (!todoF) return true;
  if (todoF === 'me') return t.who === me.no;
  if (todoF === 'none') return !t.who;
  if (todoF === 'soon') { const n = daysTo(t.due); return n != null && n <= WEEK_DAYS; }
  if (todoF === 'over') { const n = daysTo(t.due); return n != null && n < 0; }
  if (todoF.startsWith('p:')) return t.who === todoF.slice(2);
  return true;
}
// 可以選來修改的頁面（照目錄順序，不含系統頁面）
function pageChoices(cur) {
  const ids = [];
  S.sections.forEach((sec) => sec.rows.forEach((r) => { ids.push(r.id); (r.groups || []).forEach((g) => g.items.forEach((x) => ids.push(idOf(x)))); }));
  return ids.filter((id) => S.pages[id] && !S.pages[id].system)
    .map((id) => `<option value="${id}"${id === cur ? ' selected' : ''}>${esc(S.pages[id].t)}</option>`).join('');
}
const placeLabel = (key, fallback) => { const l = key && listOf(key); return l ? l.label.replace('（直接列在目錄上）', '') : fallback || '還沒決定位置'; };
const canEditWish = (w) => myRole() === 'owner' || w.byNo === me.no;
const opts = (map, cur) => Object.entries(map).map(([k, t]) => '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + t + '</option>').join('');
function parseTags(s) {
  return [...new Set(String(s).split(/[,，、\s]+/).map((x) => x.replace(/^#/, '').trim().slice(0, 12)).filter(Boolean))].slice(0, 6);
}

function viewTodo(sub) {
  const wish = sub === 'wish';
  const kind = sub === 'edit' ? 'edit' : 'new';
  const nNew = openTodos('new').length, nEdit = openTodos('edit').length, nWish = S.wishes.filter((w) => !WISH_CLOSED.includes(w.status)).length;
  const hint = wish
    ? '想讓網站或編輯後台多什麼功能、哪裡要修，都寫在這裡。同意別人的想法就按 +1，網站負責人會更新處理狀態。'
    : kind === 'edit'
      ? '已經有的文章要改什麼，先記在這裡，有空再改。在「頁面」列表每篇文章右邊按 ' + ic('listadd', 'ic sm') + ' 也能直接加。按住 ' + ic('grip', 'ic sm') + ' 拖曳調整順序。'
      : '還沒寫、正在寫的文章。由上往下是預計的製作順序，按住 ' + ic('grip', 'ic sm') + ' 拖曳調整；按「開始寫」會用暫定標題開一篇新頁面。';
  const add = wish ? ['wish-add', '許願'] : kind === 'edit' ? ['todo-fix', '新增要修改的文章'] : ['todo-add', '新增要寫的文章'];
  const seg = (href, on, label, n) => `<a href="${href}" role="tab" aria-selected="${on}"${on ? ' aria-current="page"' : ''}>${label}<span class="chip">${n}</span></a>`;
  return `${tabs('todo')}<div class="ed-head has-act"><div><h1>待辦清單</h1><p class="ed-hint">${hint}</p></div>
      <button type="button" class="ed-btn ed-primary" data-act="${add[0]}">${ic('plus')}${add[1]}</button></div>
    <div class="ed-seg" role="tablist" aria-label="待辦的種類">
      ${seg('#todo', !wish && kind === 'new', '新增文章', nNew)}${seg('#todo/edit', !wish && kind === 'edit', '修改文章', nEdit)}${seg('#todo/wish', wish, '功能許願池', nWish)}</div>
    ${wish ? wishList() : todoList(kind)}`;
}
function todoRow(t, canDrag = true) {
  const fix = todoKind(t) === 'edit';
  const page = t.page && S.pages[t.page];
  const done = t.status === 'done';
  const where = fix
    ? (page ? `要修改「${esc(page.n || page.t)}」` : '要修改的頁面已經不在目錄上')
    : `預計放在「${esc(placeLabel(t.key, t.where))}」`;
  return `<li data-id="${t.id}" class="ed-todo"><div class="ed-item">
    ${done || !canDrag ? '' : `<button type="button" class="icon-btn sm ed-grip" data-drag="${t.id}" data-list="todos" aria-label="拖曳調整「${esc(t.t)}」的順序（也可以按上下鍵）" title="拖曳調整順序">${ic('grip')}</button>`}
    <span class="ed-name"><span><b>${esc(t.t)}</b><span class="ed-todo-meta">${whoChip(t)}${dueChip(t)}</span><small>${where}・${esc(t.by)} 在 ${fmt(t.at)} 新增${t.who && t.whoBy ? `・${esc(t.whoBy)} 指派` : ''}</small>${t.note ? `<small class="ed-note-txt">${atHtml(t.note)}</small>` : ''}</span></span>
    <span class="ed-row-acts">
      <select class="ed-mini" data-act="todo-pri" data-id="${t.id}" data-pri="${t.pri}" aria-label="「${esc(t.t)}」的優先級">${opts({ high: '優先：高', mid: '優先：中', low: '優先：低' }, t.pri)}</select>
      <select class="ed-mini" data-act="todo-status" data-id="${t.id}" data-st="${t.status}" aria-label="「${esc(t.t)}」的製作狀態">${opts(TODO_STATUS, t.status)}</select>
      ${page ? `<a class="ed-btn" href="#edit/${t.page}">${ic(fix ? 'pencil' : 'file')}${fix ? '去修改' : '開啟頁面'}</a>` : !done && !fix ? `<button type="button" class="ed-btn" data-act="todo-start" data-id="${t.id}" title="在預計的位置開一篇新頁面，帶入暫定標題">${ic('pencil')}開始寫</button>` : ''}
      <button type="button" class="icon-btn sm" data-act="todo-edit" data-id="${t.id}" aria-label="修改待辦「${esc(t.t)}」" title="修改這個待辦">${ic('pencil')}</button>
      <button type="button" class="icon-btn sm ed-del" data-act="todo-del" data-id="${t.id}" aria-label="刪除待辦「${esc(t.t)}」" title="刪除這個待辦">${ic('trash')}</button>
    </span></div></li>`;
}
function todoList(kind) {
  const all = openTodos(kind);
  if (todoF.startsWith('p:') && !S.editors.some((e) => e.no === todoF.slice(2))) todoF = '';
  let open = all.filter(todoMatch);
  // 依期限篩選時，照期限先後排；其他時候照拖曳排好的順序
  if (todoF === 'soon' || todoF === 'over') open = open.slice().sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
  const done = S.todos.filter((t) => t.status === 'done' && todoKind(t) === kind && todoMatch(t));
  const empty = todoF ? '沒有符合篩選的待辦。' : kind === 'edit' ? '目前沒有要修改的文章。按「新增要修改的文章」，或在「頁面」列表文章右邊的按鈕記下要改的地方。' : '目前沒有待辦的文章。按「新增要寫的文章」記下想寫的主題。';
  const n = (f) => { const keep = todoF; todoF = f; const c = all.filter(todoMatch).length; todoF = keep; return c; };
  const btn = (f, label) => `<button type="button" class="ed-filter" data-act="tf" data-f="${f}" aria-pressed="${todoF === f}">${label}${f ? `<span>${n(f)}</span>` : ''}</button>`;
  const bar = all.length ? `<div class="ed-tagbar ed-tfbar" role="group" aria-label="篩選待辦">
      ${btn('', '全部')}${btn('me', '我負責的')}${btn('none', '未指派')}${btn('soon', `${WEEK_DAYS} 天內到期`)}${btn('over', '已逾期')}
      <label class="ed-tfwho"><span class="vh">依負責人篩選</span><select class="ed-mini" data-act="tf-who"><option value="">負責人：所有人</option>${S.editors.map((e) => `<option value="p:${esc(e.no)}"${todoF === 'p:' + e.no ? ' selected' : ''}>${esc(e.name)}</option>`).join('')}</select></label>
    </div>${todoF ? `<p class="ed-hint">篩選中只能看，不能拖曳排序；按「全部」回到完整清單。</p>` : ''}` : '';
  return `${bar}${open.length ? `<ul class="ed-list ed-todos" data-key="todos" data-list="todos">${open.map((t) => todoRow(t, !todoF)).join('')}</ul>` : `<p class="ed-hint ed-empty">${empty}</p>`}
    ${done.length ? `<details class="ed-done"><summary>已完成（${done.length}）</summary><ul class="ed-list ed-todos">${done.map((t) => todoRow(t)).join('')}</ul></details>` : ''}`;
}
// 拖曳或上下鍵：把待辦移到同一種（新增／修改）未完成清單的第 j 個，另一種的順序不變
function moveTodo(id, j) {
  const t = S.todos.find((x) => x.id === id);
  const kind = t ? todoKind(t) : 'new';
  const open = openTodos(kind);
  const i = open.findIndex((x) => x.id === id);
  if (i < 0 || j < 0 || j >= open.length) { render(); return; }
  if (i !== j) {
    open.splice(j, 0, open.splice(i, 1)[0]);
    let k = 0;
    S.todos = S.todos.map((x) => (x.status !== 'done' && todoKind(x) === kind ? open[k++] : x));
    persist();
  }
  render();
  const g = app.querySelector(`.ed-grip[data-drag="${id}"]`);
  if (g) g.focus({ preventScroll: true });
}
function wishRow(w) {
  const votes = w.votes || [];
  const voted = votes.some((v) => v.no === me.no);
  const owner = myRole() === 'owner';
  return `<li class="ed-item ed-wish">
    <button type="button" class="ed-vote${voted ? ' on' : ''}" data-act="wish-vote" data-id="${w.id}" aria-pressed="${voted}" aria-label="我也想要「${esc(w.t)}」，目前 ${votes.length} 票" title="${esc(votes.map((v) => v.name).join('、') || '還沒有人按')}">+1<b>${votes.length}</b></button>
    <span class="ed-name"><span><b>${esc(w.t)}</b>
      ${(w.tags || []).length ? `<span class="ed-tags">${w.tags.map((g) => `<button type="button" class="tag" data-act="wish-tag" data-tag="${esc(g)}" title="只看「${esc(g)}」">#${esc(g)}</button>`).join('')}</span>` : ''}
      <small>${esc(w.by)} 在 ${fmt(w.at)} 提出</small>${w.note ? `<small class="ed-note-txt">${esc(w.note)}</small>` : ''}</span></span>
    <span class="ed-row-acts">
      ${owner ? `<select class="ed-mini" data-act="wish-status" data-id="${w.id}" data-st="${w.status}" aria-label="「${esc(w.t)}」的處理狀態">${opts(WISH_STATUS, w.status)}</select>` : `<span class="chip" data-st="${w.status}">${WISH_STATUS[w.status] || ''}</span>`}
      ${canEditWish(w) ? `<button type="button" class="icon-btn sm" data-act="wish-edit" data-id="${w.id}" aria-label="修改「${esc(w.t)}」" title="修改">${ic('pencil')}</button>
      <button type="button" class="icon-btn sm ed-del" data-act="wish-del" data-id="${w.id}" aria-label="刪除「${esc(w.t)}」" title="刪除">${ic('trash')}</button>` : ''}
    </span></li>`;
}
function wishList() {
  const count = {};
  S.wishes.forEach((w) => (w.tags || []).forEach((g) => { count[g] = (count[g] || 0) + 1; }));
  if (wishTag && !count[wishTag]) wishTag = '';
  const match = (w) => !wishTag || (w.tags || []).includes(wishTag);
  const open = S.wishes.filter((w) => !WISH_CLOSED.includes(w.status) && match(w)).sort((a, b) => (b.votes || []).length - (a.votes || []).length);
  const closed = S.wishes.filter((w) => WISH_CLOSED.includes(w.status) && match(w));
  const tags = Object.keys(count).sort((a, b) => count[b] - count[a]);
  return `${tags.length ? `<div class="ed-tagbar" role="group" aria-label="依標籤篩選">
      <button type="button" class="ed-filter" data-act="wish-tag" data-tag="" aria-pressed="${!wishTag}">全部</button>
      ${tags.map((g) => `<button type="button" class="ed-filter" data-act="wish-tag" data-tag="${esc(g)}" aria-pressed="${wishTag === g}">#${esc(g)}<span>${count[g]}</span></button>`).join('')}</div>` : ''}
    ${open.length ? `<ul class="ed-list ed-wishes">${open.map(wishRow).join('')}</ul>` : `<p class="ed-hint ed-empty">${wishTag ? `沒有標「${esc(wishTag)}」的願望。` : '還沒有人許願。按「許願」寫下想要的功能。'}</p>`}
    ${closed.length ? `<details class="ed-done"><summary>已完成或暫不處理（${closed.length}）</summary><ul class="ed-list ed-wishes">${closed.map(wishRow).join('')}</ul></details>` : ''}`;
}

// 新增或修改待辦、願望的對話框
const itemDlg = document.getElementById('itemDlg');
const itemForm = document.getElementById('itemForm');
let itemEdit = null;
// 待辦的「負責人」「期限」欄位（新增文章、修改文章兩種都有）
const whoDueFields = (x) => `<div class="ed-fields-2">
        <label class="ed-f"><span>負責人</span><select name="who"><option value="">未指派</option>${S.editors.map((e) => `<option value="${esc(e.no)}"${x && x.who === e.no ? ' selected' : ''}>${esc(e.name)}${me && e.no === me.no ? '（我）' : ''}</option>`).join('')}</select></label>
        <label class="ed-f"><span>期限<small>（可不填）</small></span><input type="date" name="due" value="${esc((x && x.due) || '')}"></label></div>`;
// preset：從別的地方開新待辦時先帶入的內容（例如草稿的「期限與負責人」：{ t, key, page, status }）
function openItem(kind, id, fixPage, preset) {
  const x = id ? S[kind].find((v) => v.id === id) : null;
  if (id && !x) return;
  const fix = kind === 'todos' && (x ? todoKind(x) === 'edit' : fixPage !== undefined);
  itemEdit = { kind, id, fix, preset: x ? null : preset || null };
  const pre = itemEdit.preset || {};
  const acts = '<p class="ed-err" role="alert"></p><div class="ed-dlg-acts"><button class="ed-btn" value="cancel" formnovalidate>取消</button><button class="ed-btn ed-primary" value="ok">' + (x ? '儲存' : '新增') + '</button></div>';
  if (fix) {
    const cur = x ? x.page : fixPage;
    const others = cur ? fixesFor(cur).filter((t) => !x || t.id !== x.id) : [];
    itemForm.innerHTML = `<h2 id="itemDlgT">${x ? '修改待辦' : '記下要修改的地方'}</h2>
      <label class="ed-f"><span>要修改的頁面</span><select name="page" required>${cur && S.pages[cur] ? '' : '<option value="">請選擇</option>'}${pageChoices(cur)}</select></label>
      ${others.length ? `<p class="ed-hint">這頁已經有 ${others.length} 個修改待辦：${others.map((t) => `「${esc(t.t)}」`).join('、')}</p>` : ''}
      <label class="ed-f"><span>要改什麼</span><input name="t" required maxlength="80" placeholder="例如：第二步的截圖換成新版介面" value="${esc(x ? x.t : '')}"></label>
      <div class="ed-fields-2">
        <label class="ed-f"><span>優先級</span><select name="pri">${opts(PRI, x ? x.pri : 'mid')}</select></label>
        <label class="ed-f"><span>製作狀態</span><select name="status">${opts(TODO_STATUS, x ? x.status : 'todo')}</select></label></div>
      ${whoDueFields(x)}
      <label class="ed-f"><span>備註<small>（可不填；打 @ 可以標註編輯者，對方會收到通知）</small></span><textarea name="note" rows="3" maxlength="500" data-mention placeholder="在哪一段、要改成怎樣、參考資料…">${esc(x ? x.note || '' : '')}</textarea></label>${acts}`;
  } else if (kind === 'todos') {
    itemForm.innerHTML = `<h2 id="itemDlgT">${x ? '修改待辦' : '新增要寫的文章'}</h2>
      <label class="ed-f"><span>文章標題（暫定）</span><input name="t" required maxlength="80" value="${esc(x ? x.t : pre.t || '')}"></label>
      <label class="ed-f"><span>預計放在哪裡</span><select name="key"><option value="">還沒決定</option>${allLists().map((l) => `<option value="${l.key}"${(x ? x.key : pre.key) === l.key ? ' selected' : ''}>${esc(l.label)}</option>`).join('')}</select></label>
      <div class="ed-fields-2">
        <label class="ed-f"><span>優先級</span><select name="pri">${opts(PRI, x ? x.pri : 'mid')}</select></label>
        <label class="ed-f"><span>製作狀態</span><select name="status">${opts(TODO_STATUS, x ? x.status : pre.status || 'todo')}</select></label></div>
      ${whoDueFields(x)}
      <label class="ed-f"><span>備註<small>（可不填；打 @ 可以標註編輯者，對方會收到通知）</small></span><textarea name="note" rows="3" maxlength="500" data-mention placeholder="要寫的重點、參考資料…">${esc(x ? x.note || '' : '')}</textarea></label>${acts}`;
  } else {
    itemForm.innerHTML = `<h2 id="itemDlgT">${x ? '修改願望' : '許願：想要的功能'}</h2>
      <label class="ed-f"><span>想要什麼</span><input name="t" required maxlength="80" placeholder="例如：圖庫可以一次上傳多張" value="${esc(x ? x.t : '')}"></label>
      <label class="ed-f"><span>說明<small>（可不填）</small></span><textarea name="note" rows="4" maxlength="1000" placeholder="在哪裡、遇到什麼狀況、希望變成怎樣">${esc(x ? x.note || '' : '')}</textarea></label>
      <label class="ed-f"><span>標籤<small>（用逗號或空格分開，最多 6 個）</small></span><input name="tags" maxlength="100" value="${esc(x ? (x.tags || []).join('、') : '')}"></label>
      <div class="ed-tags ed-tag-pick">${[...new Set([...WISH_TAGS, ...S.wishes.flatMap((w) => w.tags || [])])].map((g) => `<button type="button" class="tag" data-act="add-tag" data-tag="${esc(g)}">+ ${esc(g)}</button>`).join('')}</div>
      ${myRole() === 'owner' ? `<label class="ed-f"><span>處理狀態</span><select name="status">${opts(WISH_STATUS, x ? x.status : 'new')}</select></label>` : ''}${acts}`;
  }
  itemDlg.returnValue = '';
  itemDlg.showModal();
  itemForm.elements.t.focus();
}
itemDlg.addEventListener('close', () => {
  const ed = itemEdit;
  itemEdit = null;
  if (itemDlg.returnValue !== 'ok' || !ed) return;
  const el = itemForm.elements;
  const v = { t: el.t.value.trim(), note: el.note.value.trim() };
  if (!v.t) return;
  if (ed.fix) { if (!S.pages[el.page.value]) return; Object.assign(v, { kind: 'edit', page: el.page.value, pri: el.pri.value, status: el.status.value }); }
  else if (ed.kind === 'todos') { Object.assign(v, { key: el.key.value, where: el.key.value ? placeLabel(el.key.value) : '', pri: el.pri.value, status: el.status.value }); }
  else { v.tags = parseTags(el.tags.value); if (el.status) v.status = el.status.value; }
  const x = ed.id && S[ed.kind].find((y) => y.id === ed.id);
  if (ed.kind === 'todos') {
    if (!x && ed.preset && ed.preset.page && S.pages[ed.preset.page]) v.page = ed.preset.page;
    v.due = /^\d{4}-\d{2}-\d{2}$/.test(el.due.value) ? el.due.value : '';
    // 負責人：換人時記下誰指派、什麼時候指派（被指派的人會收到通知）
    const who = S.editors.some((e) => e.no === el.who.value) ? el.who.value : '';
    v.who = who;
    v.whoName = who ? editorName(who) : '';
    if (who !== ((x && x.who) || '')) Object.assign(v, who ? { whoBy: me.name, whoByNo: me.no, whoAt: now() } : { whoBy: '', whoByNo: '', whoAt: '' });
    // @ 標註：備註裡新提到的人記進 pings（拿掉 @ 的人就移除）
    const names = mentioned(v.note);
    const old = ((x && x.pings) || []).filter((p) => names.some((e) => e.no === p.no));
    v.pings = [...old, ...names.filter((e) => !old.some((p) => p.no === e.no)).map((e) => ({ no: e.no, by: me.name, byNo: me.no, at: now() }))];
  }
  if (x) Object.assign(x, v);
  else {
    const item = { id: uid(), ...v, by: me.name, byNo: me.no, at: now() };
    if (ed.kind === 'todos') { const open = openTodos(); S.todos = [...open, item, ...S.todos.filter((t) => t.status === 'done')]; }
    else S.wishes.unshift({ status: 'new', votes: [], ...item });
  }
  persist();
  const told = v.whoAt && v.who && v.who !== me.no ? `已指派給 ${v.whoName}，對方打開編輯後台會收到通知。` : '';
  const pinged = (v.pings || []).filter((p) => p.byNo === me.no && p.no !== me.no && p.no !== v.who && Date.now() - Date.parse(p.at) < 5000).map((p) => editorName(p.no));
  const extra = told + (pinged.length ? `已通知 ${pinged.join('、')}。` : '');
  toast((x ? `已更新「${v.t}」。` : ed.fix ? `已加到「修改文章」待辦：「${v.t}」。` : ed.kind === 'todos' ? `已加到待辦清單的最後面：「${v.t}」。` : `已許願：「${v.t}」。`) + extra);
  render();
});
function todoAct(a, id) {
  const t = S.todos.find((x) => x.id === id);
  if (!t) return;
  if (a === 'todo-edit') openItem('todos', id);
  else if (a === 'todo-del') {
    if (!confirm(`確定要刪除待辦「${t.t}」嗎？${t.page ? '\n（已經寫的頁面不會被刪掉）' : ''}`)) return;
    S.todos.splice(S.todos.indexOf(t), 1); persist(); render();
  } else if (a === 'todo-start') {
    // 還沒決定位置：先打開修改視窗選位置
    if (!listOf(t.key)) { openItem('todos', id); itemForm.elements.key.focus(); itemForm.querySelector('.ed-err').textContent = '先選「預計放在哪裡」並儲存，再按「開始寫」。'; return; }
    if (t.status === 'todo') { t.status = 'writing'; persist(); }
    pendingTodo = id;
    location.hash = `#new/${t.key}`;
  }
}
function wishAct(a, id, b) {
  if (a === 'wish-tag') { wishTag = b.dataset.tag; render(); return; }
  const w = S.wishes.find((x) => x.id === id);
  if (!w) return;
  if (a === 'wish-edit') openItem('wishes', id);
  else if (a === 'wish-del') {
    if (!confirm(`確定要刪除「${w.t}」嗎？`)) return;
    S.wishes.splice(S.wishes.indexOf(w), 1); persist(); render();
  } else if (a === 'wish-vote') {
    w.votes = w.votes || [];
    const i = w.votes.findIndex((v) => v.no === me.no);
    if (i >= 0) w.votes.splice(i, 1); else w.votes.push({ no: me.no, name: me.name });
    persist(); render();
    const nb = app.querySelector(`[data-act="wish-vote"][data-id="${id}"]`);
    if (nb) nb.focus({ preventScroll: true });
  }
}

// 草稿與封存：說明中心看不到的頁面放在同一頁
// - 草稿：還在目錄裡的原位置，只是不公開；寫好取消勾選「草稿」就公開
// - 封存：從目錄拿下來長期保留（不會自動清掉），可以放回原位置
// - 最近刪除：從封存刪掉的頁面，保留 30 天後自動清掉，可以還原回封存
// 封存與最近刪除可以勾選多筆（或全選）一起處理
const picked = { archive: new Set(), trash: new Set() };
const pickKey = (x) => `${x.id}@${x.at}`;
function pickList(where, verb, btns) {
  const arr = S[where];
  const keys = new Set(arr.map(pickKey));
  for (const k of [...picked[where]]) if (!keys.has(k)) picked[where].delete(k);
  const n = picked[where].size;
  const all = n && n === arr.length;
  return `<div class="ed-bulk" data-bulk="${where}">
      <label class="ed-check"><input type="checkbox" data-pick-all="${where}"${all ? ' checked' : ''}><span>全選</span></label>
      <span class="ed-hint" data-pick-n>${n ? `已選 ${n} 篇` : '勾選要處理的頁面'}</span>
      <span class="ed-row-acts">${btns.map(([act, icon, label, cls]) => `<button type="button" class="ed-btn${cls ? ' ' + cls : ''}" data-act="${act}"${n ? '' : ' disabled'}>${ic(icon)}${label}</button>`).join('')}</span>
    </div>
    <ul class="ed-list ed-trash">${arr.map((x) => { const k = pickKey(x); return `<li class="ed-item"><label class="ed-pick"><input type="checkbox" data-pick="${where}" value="${esc(k)}" aria-label="選取「${esc(x.page.t)}」"${picked[where].has(k) ? ' checked' : ''}></label>${taken(x, verb)}</li>`; }).join('')}</ul>`;
}
// 勾選改變時只更新數字和按鈕，不重畫整頁
function syncPick(where) {
  const box = app.querySelector(`[data-bulk="${where}"]`);
  if (!box) return;
  const n = picked[where].size;
  box.querySelector('[data-pick-n]').textContent = n ? `已選 ${n} 篇` : '勾選要處理的頁面';
  box.querySelectorAll('button').forEach((b) => { b.disabled = !n; });
  const all = box.querySelector('[data-pick-all]');
  all.checked = !!n && n === S[where].length;
  all.indeterminate = !!n && n < S[where].length;
}
const taken = (x, verb) => `<span class="ed-name">${ic(x.page.icon || 'file')}<span><b>${esc(x.page.t)}</b><small>${esc(x.by)} 在 ${fmt(x.at)} ${verb}・原本在「${esc(listOf(x.key) ? placeName(x.key) : '已經不在的位置')}」${verb === '刪除' ? `・${daysLeft(x)}` : ''}</small></span></span>`;
const daysLeft = (x) => { const d = Math.ceil((Date.parse(x.at) + TRASH_DAYS * 864e5 - Date.now()) / 864e5); return d <= 1 ? '明天前自動清除' : `${d} 天後自動清除`; };
function viewShelf(route) {
  const drafts = Object.keys(S.pages).filter((id) => S.pages[id].draft && locate(id));
  const sec = (id, icon, title, hint, body) => `<section class="ed-sec" id="${id}" aria-labelledby="${id}-h"><div class="ed-sec-head"><h2 id="${id}-h">${ic(icon)}${title}</h2></div><p class="ed-hint">${hint}</p>${body}</section>`;
  return `${tabs('shelf')}<div class="ed-head"><div><h1>草稿與封存</h1><p class="ed-hint">說明中心看不到的頁面都在這裡。</p></div></div>
    <nav class="ed-jump" aria-label="跳到">${[['drafts', '草稿', drafts.length], ['archive', '封存', S.archive.length], ['trash', '最近刪除', S.trash.length]].map(([k, t, n]) => `<a href="#${k}"${route === k ? ' aria-current="true"' : ''}>${t}<span class="chip">${n}</span></a>`).join('')}</nav>
    ${sec('sh-drafts', 'pencil', `草稿（${drafts.length}）`, '還沒寫完、先不公開的頁面，留在目錄裡原本的位置。寫好後進入頁面，取消勾選「草稿」再儲存就會公開。',
      drafts.length ? `<ul class="ed-list">${drafts.map((id) => { const p = S.pages[id]; const t = draftTodo(id); return `<li class="ed-item"><a class="ed-name" href="#edit/${id}">${ic(p.icon || 'file')}<span><b>${esc(p.n || p.t)}<span class="chip ed-draft">草稿</span></b><span class="ed-todo-meta">${t ? whoChip(t) + dueChip(t) : '<span class="chip ed-whochip none">未指派</span>'}</span><small>${esc(placeName(locate(id).key))}</small></span></a>
        <span class="ed-row-acts"><button type="button" class="ed-btn sm" data-act="nt-assign" data-id="${id}" title="設定這篇草稿的負責人與期限（記在待辦清單）">${ic('user')}期限與負責人</button></span></li>`; }).join('')}</ul>` : '<p class="ed-hint">目前沒有草稿。</p>')}
    ${sec('sh-archive', 'archive', `封存（${S.archive.length}）`, '暫時不用、但可能還會用到的頁面。會一直保留，不會自動清掉。勾選後按「放回目錄」回到原本的位置，或按「刪除」移到最近刪除。',
      S.archive.length ? pickList('archive', '封存', [['unarchive', 'restore', '放回目錄'], ['archive-del', 'trash', '刪除', 'ed-del']]) : '<p class="ed-hint">沒有封存的頁面。在「頁面」按封存鈕，就會放到這裡。</p>')}
    ${sec('sh-trash', 'trash', `最近刪除（${S.trash.length}）`, `從封存刪掉的頁面。保留 ${TRASH_DAYS} 天，之後自動永久清除；這段期間勾選後按「還原」會放回封存。`,
      S.trash.length ? pickList('trash', '刪除', [['restore', 'restore', '還原到封存']]) : '<p class="ed-hint">沒有刪除的頁面。</p>')}`;
}
// 勾選的封存或最近刪除（照畫面上的順序）
const pickedOf = (where) => S[where].filter((x) => picked[where].has(pickKey(x)));
const names = (xs) => xs.length === 1 ? `「${xs[0].page.t}」` : `「${xs[0].page.t}」等 ${xs.length} 篇`;
// 封存的頁面放回原本的位置（位置不在了就放到第一個大分類）
function unarchivePicked() {
  const xs = pickedOf('archive');
  if (!xs.length) return;
  const done = [], blocked = [];
  for (const x of xs) {
    if (S.pages[x.id]) { blocked.push(x); continue; }
    let l = listOf(x.key);
    if (!l || (x.row.groups && !l.top)) l = listOf('s0');
    S.pages[x.id] = x.page;
    l.arr.push(l.top ? (typeof x.row === 'string' ? { id: x.id } : x.row) : x.id);
    S.archive.splice(S.archive.indexOf(x), 1);
    picked.archive.delete(pickKey(x));
    addLog('取消封存', x.id, x.page.t);
    done.push(x);
  }
  if (done.length) persist();
  toast([done.length ? `已把${names(done)}放回目錄原本的位置。` : '', blocked.length ? `${names(blocked)}的網址代號已經被其他頁面用了，無法放回。` : ''].join(''));
  render();
}
// 封存的頁面移到最近刪除（30 天後自動清掉）
function archiveToTrash() {
  const xs = pickedOf('archive');
  if (!xs.length || !confirm(`確定要刪除${names(xs)}嗎？\n會移到「最近刪除」，${TRASH_DAYS} 天內可以還原，之後自動永久清除。`)) return;
  for (const x of xs) {
    S.archive.splice(S.archive.indexOf(x), 1);
    S.trash.unshift({ ...x, at: now(), by: me.name });
    addLog('刪除', x.id, x.page.t);
  }
  picked.archive.clear();
  persist();
  toast(`已刪除${names(xs)}，${TRASH_DAYS} 天內可以在「最近刪除」還原。`);
  render();
}
// 最近刪除還原回封存
function restorePicked() {
  const xs = pickedOf('trash');
  if (!xs.length) return;
  for (const x of xs) {
    S.trash.splice(S.trash.indexOf(x), 1);
    S.archive.unshift({ ...x, at: now(), by: me.name });
    addLog('還原到封存', x.id, x.page.t);
  }
  picked.trash.clear();
  persist();
  toast(`已把${names(xs)}還原到封存，要公開請再按「放回目錄」。`);
  render();
}

// 檢查與備份：全站檢查缺圖、壞連結；正式版可以下載備份、主管理員可以從備份還原
function viewTools() {
  const problems = Model.checkAll(S.pages, MEDIA);
  return `${tabs('tools')}<div class="ed-head"><div><h1>檢查與備份</h1></div></div>
    <section class="ed-sec"><div class="ed-sec-head"><h2>全站檢查</h2></div>
      <p class="ed-hint">檢查每一頁有沒有找不到的圖片、點不開的站內連結。儲存單頁時也會自動檢查。</p>
      ${problems.length ? `<p class="ed-hint">點下面任何一項，會打開那一頁並直接跳到出問題的位置。</p><ul class="ed-list ed-checks">${problems.map((x) => {
        const pg = S.pages[x.id];
        const link = (lang) => (p, i) => `<button type="button" class="ed-spotlink" data-act="spot-open" data-id="${x.id}" data-lang="${lang}" data-i="${i}">${lang === 'en' ? '英文版：' : ''}${esc(p.msg)}<small>第 ${p.line + 1} 行・跳到這裡</small></button>`;
        const sp = Model.problemSpots(pg.body, x.id, S.pages, MEDIA).map(link('zh'));
        const spEn = pg.en ? Model.problemSpots(pg.en.body, x.id, S.pages, MEDIA).map(link('en')) : [];
        return `<li class="ed-item"><span class="ed-name">${ic('alert')}<span><a href="#edit/${x.id}"><b>${esc(x.t)}</b></a>${sp.join('')}${spEn.join('')}</span></span></li>`; }).join('')}</ul>`
        : `<p class="ed-ok">${ic('check')}全部 ${Object.values(S.pages).filter((p) => !p.system).length} 頁都沒有問題。</p>`}
    </section>
    <section class="ed-sec"><div class="ed-sec-head"><h2>備份</h2></div>
      ${LIVE ? `<p class="ed-hint">把所有頁面、目錄、版本紀錄、編輯者名單和後台上傳的圖片、影片，下載成一個檔案。<b>網站的儲存空間不是備份</b>，建議每個月、或大改之前下載一次，存到公司的雲端硬碟。</p>
        <p><a class="ed-btn" href="api/editor/backup" download>${ic('down')}下載備份檔</a></p>
        ${myRole() === 'owner' ? `<form class="ed-addform" id="restoreForm" novalidate>
          <h2>從備份還原（主管理員）</h2>
          <p class="ed-hint">會用備份檔的內容<b>整個取代</b>目前的網站內容。還原前建議先下載一份目前的備份。</p>
          <label class="ed-f"><span>備份檔（.json）</span><input type="file" name="file" accept=".json,application/json" required></label>
          <p class="ed-err" role="alert"></p>
          <button class="ed-btn" type="submit">${ic('restore')}還原</button></form>` : ''}`
        : '<p class="ed-hint">示範版的修改只存在這台電腦，沒有備份功能。正式版可以在這裡下載整個網站的備份檔。</p>'}
    </section>`;
}
async function restoreBackup(f) {
  const err = f.querySelector('.ed-err');
  const file = f.elements.file.files[0];
  if (!file) { err.textContent = '請先選擇備份檔。'; return; }
  if (!confirm(`確定要用「${file.name}」取代目前整個網站的內容嗎？`)) return;
  err.textContent = '還原中…';
  try {
    const r = await api('api/editor/restore', { method: 'POST', headers: { 'content-type': 'application/json' }, body: file });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || '還原失敗');
    await loadLive();
    toast('已從備份還原，說明中心已經更新。');
    location.hash = '#pages';
  } catch (x) { err.textContent = x.message; }
}

function viewEditors() {
  if (myRole() !== 'owner') return `${tabs('pages')}<p class="ed-hint">只有主管理員可以管理編輯者名單。</p>`;
  return `${tabs('editors')}<div class="ed-head"><div><h1>編輯者名單</h1></div></div>
    <div class="ed-note"><b>這份名單決定誰能編輯</b>${LIVE ? '' : '正式版裡，'}同事用公司帳號登入後，系統會拿到他的員工編號；在這份名單上的人才能進入後台。公司帳號不會告訴網站部門或職稱，所以名單要由主管理員在這裡維護。標「網站設定」的主管理員寫在網站程式裡，不能在這裡移除。</div>
    <div class="ed-tbl"><table class="ed-table"><thead><tr><th>姓名</th><th>員工編號</th><th>權限</th><th>加入時間</th><th><span class="vh">動作</span></th></tr></thead><tbody>
      ${S.editors.map((e, i) => `<tr><td data-label="姓名">${esc(e.name)}${e.no === me.no ? '<span class="chip">你</span>' : ''}${e.fixed ? '<span class="chip">網站設定</span>' : ''}</td><td data-label="員工編號">${esc(e.no)}</td>
        <td data-label="權限"><select data-act="role" data-i="${i}" aria-label="${esc(e.name)} 的權限"${e.no === me.no || e.fixed ? ' disabled' : ''}>${Object.entries(ROLES).map(([k, t]) => `<option value="${k}"${k === e.role ? ' selected' : ''}>${t}</option>`).join('')}</select></td>
        <td data-label="加入時間">${fmt(e.at)}</td>
        <td><button type="button" class="ed-btn" data-act="rm-editor" data-i="${i}"${e.no === me.no ? ' disabled title="不能移除自己"' : e.fixed ? ' disabled title="網站設定裡的主管理員，要請平台組修改 server/owners.json"' : ''}>移除</button></td></tr>`).join('')}
    </tbody></table></div>
    <form class="ed-addform" id="addEditor" novalidate>
      <h2>新增編輯者</h2>
      <div class="ed-fields">
        <label class="ed-f"><span>員工編號</span><input name="no" maxlength="20" autocapitalize="characters" spellcheck="false" required></label>
        <label class="ed-f"><span>姓名<small>顯示用</small></span><input name="name" maxlength="20" required></label>
        <label class="ed-f"><span>權限</span><select name="role">${Object.entries(ROLES).reverse().map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label>
      </div>
      <p class="ed-err" role="alert"></p>
      <button class="ed-btn ed-primary" type="submit">${ic('plus')}加入名單</button>
    </form>`;
}

// ---------------------------------------------------------
// 7c. 布告欄：主管理員的公告（置頂、頁面列表上方也會顯示），大家討論哪篇缺什麼、哪裡可以調整
//     正式版存在伺服器的 board.json（server/board.js），和文章內容分開；示範版存在這台電腦（S.board）
// ---------------------------------------------------------
const BOARD_TAGS = { missing: '缺什麼文章', adjust: '可以調整', question: '想問問題', other: '其他' };
const BOARD_SEEN = 'ml-board-seen';
const BOARD_HIDE = 'ml-board-hide';
let posts = null;          // null 還沒讀、'err' 讀取失敗、陣列
let boardEdit = null;      // 正在寫或修改的那一則：{ id?, kind, t, body, tag, page }
const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (x) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (x) {} };
function loadBoard(force) {
  if (!LIVE) { S.board = S.board || []; posts = S.board; return; }
  if (loadBoard.p || (Array.isArray(posts) && !force)) return loadBoard.p;
  loadBoard.p = api('api/editor/board').then((r) => (r.ok ? r.json() : Promise.reject())).then((j) => { posts = j.posts || []; })
    .catch(() => { if (!Array.isArray(posts)) posts = 'err'; }).then(() => {
      loadBoard.p = null;
      paintWho();
      maybePop();
      const h = location.hash || '#pages';
      if (!draft && (/^#board/.test(h) || isPagesHash(h))) render();
      else { const t = app.querySelector('.ed-tabs'); if (t) t.outerHTML = tabs(((h.match(/^#(\w+)/) || [])[1]) || 'pages'); }
    });
  return loadBoard.p;
}
// 送到伺服器（示範版直接改 S.board）；成功回傳 true
async function boardCall(act, body) {
  if (!LIVE) {
    const P = S.board = S.board || [];
    const p = P.find((x) => x.id === body.id);
    const owner = myRole() === 'owner';
    const mineX = (x) => owner || x.byNo === me.no;
    if (act === 'create') P.unshift({ id: uid(), kind: body.kind === 'notice' && owner ? 'notice' : 'post', t: body.t, body: body.body, tag: body.tag, page: body.page, by: me.name, byNo: me.no, at: now(), replies: [], ...(body.kind === 'notice' && owner ? { pinned: true } : {}) });
    else if (!p) { toast('找不到這則，可能已經被刪除。'); return false; }
    else if (act === 'reply') p.replies.push({ id: uid(), body: body.body, by: me.name, byNo: me.no, at: now() });
    else if (act === 'update') {
      if ('pinned' in body && owner) p.pinned = body.pinned;
      if ('done' in body && mineX(p)) p.done = body.done;
      if ('t' in body && mineX(p)) { Object.assign(p, { t: body.t, body: body.body, tag: body.tag, page: body.page, editedAt: now() }); }
    } else if (act === 'delete') {
      if (body.reply) p.replies = p.replies.filter((r) => r.id !== body.reply);
      else S.board = P.filter((x) => x !== p);
    }
    posts = S.board;
    return persist();
  }
  try {
    const r = await api('api/editor/board/' + act, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { toast(r.status === 401 ? '登入已經過期，請重新整理頁面再登入一次。' : (j.error || '沒有送出成功，請再試一次。')); if (r.status === 404) { posts = null; loadBoard(true); } return false; }
    posts = j.posts;
    return true;
  } catch (x) { toast('連不到伺服器，請確認網路後再試一次。'); return false; }
}
const lastAct = (p) => p.replies.reduce((m, r) => (r.at > m ? r.at : m), p.at);
// 別人發的、我還沒看過的則數（新的一則或新的回覆都算）
function boardNew() {
  if (!Array.isArray(posts) || !me) return 0;
  const seen = lsGet(BOARD_SEEN, '');
  let n = 0;
  for (const p of posts) {
    if (p.at > seen && p.byNo !== me.no) n++;
    for (const r of p.replies) if (r.at > seen && r.byNo !== me.no) n++;
  }
  return n;
}
// 頁面列表上方：置頂的公告（按「知道了」就收起來，有新公告才會再出現）
function noticeBar() {
  if (!Array.isArray(posts)) return '';
  const hide = lsGet(BOARD_HIDE, []);
  const list = posts.filter((p) => p.kind === 'notice' && p.pinned && !hide.includes(p.id));
  if (!list.length) return '';
  return `<div class="ed-notices" role="region" aria-label="公告">${list.map((p) => `<div class="ed-notice">${ic('megaphone')}
    <span><b>${esc(p.t)}</b>${p.body ? `<small>${esc(p.body.length > 140 ? p.body.slice(0, 140) + '…' : p.body)}</small>` : ''}<small class="ed-notice-by">${esc(p.by)}・${fmt(p.at)}</small></span>
    <span class="ed-row-acts"><a class="ed-btn sm" href="#board/notice">看公告</a><button type="button" class="ed-btn sm" data-act="notice-hide" data-id="${p.id}">知道了</button></span></div>`).join('')}</div>`;
}
const BOARD_SUBS = [['', '全部'], ['notice', '公告'], ['post', '討論'], ['open', '還沒處理']];
function viewBoard(sub) {
  loadBoard();
  sub = BOARD_SUBS.some(([k]) => k === sub) ? sub : '';
  const owner = myRole() === 'owner';
  const head = `${tabs('board')}<div class="ed-head has-act"><div><h1>布告欄</h1><p class="ed-hint">主管理員發的公告會置頂，也會顯示在「頁面」上方。大家可以在這裡討論哪篇文章缺什麼、哪裡可以再調整，或提出問題；討論出要做的事，可以按「加到修改待辦」。</p></div>
    <button type="button" class="ed-btn ed-primary" data-act="board-new">${ic('plus')}${owner ? '發公告或討論' : '發起討論'}</button></div>`;
  if (posts === null) return `${head}<p class="ed-hint">讀取中…</p>`;
  if (posts === 'err') return `${head}<p class="ed-hint ed-empty">讀不到布告欄，請重新整理頁面再試一次。</p>`;
  const cnt = { '': posts.length, notice: posts.filter((p) => p.kind === 'notice').length, post: posts.filter((p) => p.kind !== 'notice').length, open: posts.filter((p) => p.kind !== 'notice' && !p.done).length };
  const list = posts.filter((p) => (sub === 'notice' ? p.kind === 'notice' : sub === 'post' ? p.kind !== 'notice' : sub === 'open' ? p.kind !== 'notice' && !p.done : true))
    .slice().sort((a, b) => (!!b.pinned - !!a.pinned) || lastAct(b).localeCompare(lastAct(a)));
  const seen = lsGet(BOARD_SEEN, '');
  // 看過了：下次分頁上的「新」從現在算起
  setTimeout(() => { lsSet(BOARD_SEEN, now()); const t = app.querySelector('.ed-tabs'); if (t && /^#board/.test(location.hash)) t.outerHTML = tabs('board'); }, 1500);
  return `${head}
    <nav class="ed-seg" aria-label="篩選">${BOARD_SUBS.map(([k, t]) => `<a href="#board${k ? '/' + k : ''}"${k === sub ? ' aria-current="page"' : ''}>${t}<span class="chip">${cnt[k]}</span></a>`).join('')}</nav>
    ${dueBoard()}
    ${boardEdit && !boardEdit.id ? boardForm() : ''}
    ${list.length ? `<ul class="ed-board">${list.map((p) => postCard(p, seen)).join('')}</ul>` : `<p class="ed-hint ed-empty">${posts.length ? '這裡沒有符合的內容。' : '還沒有人發文。有想討論的事，按右上角的按鈕開始。'}</p>`}`;
}
function boardForm() {
  const e = boardEdit;
  const owner = myRole() === 'owner';
  return `<form class="ed-boardform" id="boardForm">
    <h2>${e.id ? '修改' : '發文'}</h2>
    ${owner && !e.id ? `<fieldset class="ed-f ed-radios"><legend>類型</legend><label><input type="radio" name="kind" value="post"${e.kind !== 'notice' ? ' checked' : ''}> 討論</label><label><input type="radio" name="kind" value="notice"${e.kind === 'notice' ? ' checked' : ''}> 公告（會置頂，所有編輯者打開後台就會看到）</label></fieldset>` : ''}
    <label class="ed-f"><span>標題<em>必填</em></span><input name="t" maxlength="80" value="${esc(e.t || '')}" required></label>
    <div class="ed-boardrow">
      <label class="ed-f" data-not-notice${e.kind === 'notice' ? ' hidden' : ''}><span>類別</span><select name="tag">${opts(BOARD_TAGS, e.tag || 'adjust')}</select></label>
      <label class="ed-f"><span>相關頁面<small>選填</small></span><select name="page"><option value="">（沒有特定頁面）</option>${pageChoices(e.page)}</select></label>
    </div>
    <label class="ed-f"><span>內容<small>打 @ 可以標註編輯者，對方會收到通知</small></span><textarea name="body" rows="5" maxlength="4000" data-mention>${esc(e.body || '')}</textarea></label>
    <p class="ed-err" role="alert"></p>
    <div class="ed-dlg-acts"><button type="button" class="ed-btn" data-act="board-cancel">取消</button><button type="submit" class="ed-btn ed-primary">${e.id ? '儲存' : '送出'}</button></div>
  </form>`;
}
function postCard(p, seen) {
  const owner = myRole() === 'owner';
  const mineP = owner || p.byNo === me.no;
  const isNew = (x) => x.at > seen && x.byNo !== me.no;
  const page = p.page && S.pages[p.page];
  if (boardEdit && boardEdit.id === p.id) return `<li class="ed-post">${boardForm()}</li>`;
  return `<li class="ed-post${p.kind === 'notice' ? ' is-notice' : ''}${p.pinned ? ' is-pinned' : ''}${p.done ? ' is-done' : ''}" id="post-${p.id}">
    <div class="ed-post-h">
      ${p.kind === 'notice' ? `<span class="chip brand">${ic('megaphone', 'ic sm')}公告</span>` : `<span class="chip">${esc(BOARD_TAGS[p.tag] || BOARD_TAGS.other)}</span>`}
      ${p.pinned ? `<span class="chip">${ic('pin', 'ic sm')}置頂</span>` : ''}${p.done ? '<span class="chip" data-st="done">已處理</span>' : ''}${isNew(p) ? '<span class="chip ed-new">新</span>' : ''}
      <b>${esc(p.t)}</b>
    </div>
    <small class="ed-post-by">${esc(p.by)}・${fmt(p.at)}${p.editedAt ? '・已修改' : ''}${p.page ? `・相關頁面：${page ? `<a href="#edit/${esc(p.page)}">${esc(page.t)}</a>` : `${esc(p.page)}（已不在）`}` : ''}</small>
    ${p.body ? `<p class="ed-post-b">${atHtml(p.body)}</p>` : ''}
    <div class="ed-row-acts ed-post-acts">
      ${owner ? `<button type="button" class="ed-btn sm" data-act="board-pin" data-id="${p.id}">${ic('pin')}${p.pinned ? '取消置頂' : '置頂'}</button>` : ''}
      ${p.kind !== 'notice' && mineP ? `<button type="button" class="ed-btn sm" data-act="board-done" data-id="${p.id}">${ic('check')}${p.done ? '重新打開' : '標成已處理'}</button>` : ''}
      ${p.kind !== 'notice' ? `<button type="button" class="ed-btn sm" data-act="board-todo" data-id="${p.id}">${ic('listadd')}加到${p.page && page ? '修改' : '新增'}待辦</button>` : ''}
      ${mineP ? `<button type="button" class="icon-btn sm" data-act="board-edit" data-id="${p.id}" aria-label="修改「${esc(p.t)}」" title="修改">${ic('pencil')}</button><button type="button" class="icon-btn sm ed-del" data-act="board-del" data-id="${p.id}" aria-label="刪除「${esc(p.t)}」" title="刪除">${ic('trash')}</button>` : ''}
    </div>
    ${p.replies.length ? `<ul class="ed-replies">${p.replies.map((r) => `<li${isNew(r) ? ' class="is-new"' : ''}><small><b>${esc(r.by)}</b>・${fmt(r.at)}${isNew(r) ? ' <span class="chip ed-new">新</span>' : ''}</small><p>${atHtml(r.body)}</p>
      ${owner || r.byNo === me.no ? `<button type="button" class="icon-btn sm ed-del" data-act="board-rdel" data-id="${p.id}" data-reply="${r.id}" aria-label="刪除這則回覆" title="刪除回覆">${ic('trash')}</button>` : ''}</li>`).join('')}</ul>` : ''}
    <form class="ed-reply" data-id="${p.id}"><label class="vh" for="rp-${p.id}">回覆「${esc(p.t)}」</label><textarea id="rp-${p.id}" name="body" rows="1" maxlength="2000" data-mention placeholder="回覆…（打 @ 可以標註編輯者，Ctrl+Enter 送出）"></textarea><button type="submit" class="ed-btn sm">回覆</button></form>
  </li>`;
}
async function boardAct(a, b) {
  const id = b.dataset.id;
  const p = Array.isArray(posts) && posts.find((x) => x.id === id);
  if (a === 'board-new') { boardEdit = { kind: 'post', tag: 'adjust' }; render(); const f = document.getElementById('boardForm'); if (f) f.elements.t.focus(); return; }
  if (a === 'board-cancel') { boardEdit = null; render(); return; }
  if (a === 'notice-hide') { lsSet(BOARD_HIDE, [...lsGet(BOARD_HIDE, []), id].slice(-200)); const n = b.closest('.ed-notice'); if (n) n.remove(); return; }
  if (!p) return;
  if (a === 'board-edit') { boardEdit = { id, kind: p.kind, t: p.t, body: p.body, tag: p.tag, page: p.page }; render(); return; }
  if (a === 'board-pin') { if (await boardCall('update', { id, pinned: !p.pinned })) render(); return; }
  if (a === 'board-done') { if (await boardCall('update', { id, done: !p.done })) render(); return; }
  if (a === 'board-del') { if (confirm(`確定要刪除「${p.t}」${p.replies.length ? `和底下 ${p.replies.length} 則回覆` : ''}嗎？刪除後無法復原。`) && await boardCall('delete', { id })) { render(); toast('已刪除。'); } return; }
  if (a === 'board-rdel') { if (confirm('確定要刪除這則回覆嗎？') && await boardCall('delete', { id, reply: b.dataset.reply })) render(); return; }
  if (a === 'board-todo') {
    // 帶著這則的標題開新的待辦；有相關頁面就是「修改文章」
    const page = p.page && S.pages[p.page] ? p.page : null;
    openItem('todos', null, page || undefined);
    const f = itemForm.elements;
    if (f.t && !f.t.value) f.t.value = p.t.slice(0, 60);
    if (f.note && !f.note.value) f.note.value = `布告欄：${p.t}${p.body ? `\n${p.body}` : ''}`.slice(0, 500);
  }
}
async function boardSubmit(f) {
  const e = boardEdit;
  const el = f.elements;
  const t = el.t.value.trim();
  const err = f.querySelector('.ed-err');
  if (!t) { err.textContent = '請寫標題。'; el.t.focus(); return; }
  const kind = el.kind ? el.kind.value : e.kind;
  const body = { t, body: el.body.value.trim(), tag: kind === 'notice' ? 'other' : el.tag.value, page: el.page.value };
  const btn = f.querySelector('[type="submit"]');
  btn.disabled = true;
  const ok = e.id ? await boardCall('update', { id: e.id, ...body }) : await boardCall('create', { kind, ...body });
  btn.disabled = false;
  if (!ok) return;
  boardEdit = null;
  if (!e.id) lsSet(BOARD_SEEN, now());
  render();
  toast(e.id ? '已儲存。' : kind === 'notice' ? '公告已發出，所有編輯者打開後台就會看到。' : '已發出。');
}
async function replySubmit(f) {
  const body = f.elements.body.value.trim();
  if (!body) { f.elements.body.focus(); return; }
  const btn = f.querySelector('[type="submit"]');
  btn.disabled = true;
  const ok = await boardCall('reply', { id: f.dataset.id, body });
  btn.disabled = false;
  if (!ok) return;
  lsSet(BOARD_SEEN, now());
  const y = window.scrollY;
  render();
  window.scrollTo(0, y);
}

// ---------------------------------------------------------
// 8. 切換畫面
// ---------------------------------------------------------
let skipGuard = false;
const isPagesHash = (h) => { const m = (h || '#pages').match(/^#(\w+)/); return !m || m[1] === 'pages'; };
// 收合或展開（不重畫整頁）
function setFold(keys, fold) {
  keys.forEach((k) => {
    if (fold) folded.add(k); else folded.delete(k);
    const box = app.querySelector('[data-fold-box="' + k + '"]');
    if (box) box.classList.toggle('is-folded', fold);
    const btn = app.querySelector('[data-fold="' + k + '"]');
    if (btn) { btn.setAttribute('aria-expanded', String(!fold)); btn.title = fold ? '展開' : '收合'; btn.setAttribute('aria-label', btn.getAttribute('aria-label').replace(/^(展開|收合)/, fold ? '展開' : '收合')); }
  });
  saveFold();
}
// ---------------------------------------------------------
// 7d. 期限、負責人與通知（2026-12-07 使用者要求）
// - 草稿的負責人與期限記在待辦清單（連到這篇的待辦），草稿列表顯示
// - 布告欄上方列出 7 天內到期與已逾期的待辦
// - 通知：被指派、被 @ 提到（待辦備註、布告欄）、自己負責的待辦快到期。右上角鈴鐺；打開後台有新通知會跳出來
//   「看過了」記在這台瀏覽器（和布告欄的「新」一樣）
// ---------------------------------------------------------
// 這篇草稿的待辦：還沒完成、連到這頁的，有期限的優先、期限早的優先
function draftTodo(id) {
  const list = S.todos.filter((t) => t.status !== 'done' && t.page === id);
  return list.sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : 1)[0] || null;
}
function assignDraft(id) {
  const p = S.pages[id];
  if (!p) return;
  const t = draftTodo(id);
  if (t) { openItem('todos', t.id); return; }
  const l = locate(id);
  openItem('todos', null, undefined, { t: p.t, key: l ? l.key : '', page: id, status: 'writing' });
  itemForm.elements.who.focus();
}
const soonTodos = (days) => S.todos.filter((t) => { const n = t.status === 'done' ? null : daysTo(t.due); return n != null && n <= days; })
  .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
function dueBoard() {
  const list = soonTodos(WEEK_DAYS);
  if (!list.length) return '';
  return `<section class="ed-duebox" aria-labelledby="dueBoardH"><h2 id="dueBoardH">${ic('clock')}即將截止的待辦<small>${WEEK_DAYS} 天內到期與已逾期，共 ${list.length} 項</small></h2>
    <ul>${list.map((t) => `<li><a href="${todoHref(t)}">${esc(t.t)}</a><span class="ed-todo-meta">${whoChip(t)}${dueChip(t)}</span></li>`).join('')}</ul></section>`;
}
// 頁面列表上方：自己負責、快到期的待辦
function dueBar() {
  if (!me) return '';
  const mine = myDue();
  if (!mine.length) return '';
  const over = mine.filter((t) => daysTo(t.due) < 0).length;
  return `<div class="ed-notices" role="region" aria-label="快到期的待辦"><div class="ed-notice ed-notice-due">${ic('clock')}
    <span><b>你負責的待辦有 ${mine.length} 項快到期${over ? `（${over} 項已逾期）` : ''}</b><small>${mine.slice(0, 3).map((t) => `「${esc(t.t)}」${dueText(t.due)}`).join('、')}${mine.length > 3 ? '…' : ''}</small></span>
    <span class="ed-row-acts"><button type="button" class="ed-btn sm" data-act="tf" data-f="me" data-go="todo">看我的待辦</button></span></div></div>`;
}
const myDue = () => (me ? soonTodos(SOON_DAYS).filter((t) => t.who === me.no) : []);
const seenKey = () => `ml-notif-seen:${me.no}`;
const popKey = () => `ml-notif-pop:${me.no}`;
// 指派給我、提到我的通知，新的在前
function notifs() {
  if (!me) return [];
  const out = [];
  for (const t of S.todos) {
    if (t.status === 'done') continue;
    if (t.who === me.no && t.whoByNo && t.whoByNo !== me.no && t.whoAt) out.push({ at: t.whoAt, icon: 'user', text: `${t.whoBy} 把待辦「${t.t}」指派給你`, href: todoHref(t), due: t });
    for (const p of t.pings || []) if (p.no === me.no && p.byNo !== me.no) out.push({ at: p.at, icon: 'listadd', text: `${p.by} 在待辦「${t.t}」提到你`, href: todoHref(t) });
  }
  if (Array.isArray(posts)) {
    const meIn = (text) => mentioned(text).some((e) => e.no === me.no);
    for (const p of posts) {
      if (p.byNo !== me.no && meIn(`${p.t}\n${p.body || ''}`)) out.push({ at: p.at, icon: 'megaphone', text: `${p.by} 在布告欄「${p.t}」提到你`, href: '#board', post: p.id });
      for (const r of p.replies || []) if (r.byNo !== me.no && meIn(r.body)) out.push({ at: r.at, icon: 'message', text: `${r.by} 回覆「${p.t}」時提到你`, href: '#board', post: p.id });
    }
  }
  return out.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0)).slice(0, 50);
}
function notifCount() {
  if (!me) return 0;
  const seen = lsGet(seenKey(), '');
  return notifs().filter((n) => n.at > seen).length + myDue().length;
}
const bellHtml = () => { const n = notifCount(); return `<button type="button" class="icon-btn ed-bell" data-act="nt-open" aria-label="通知${n ? `，${n} 則需要注意` : ''}" title="通知">${ic('bell')}${n ? `<span class="ed-tabn new">${n > 99 ? '99+' : n}</span>` : ''}</button>`; };
const notifDlg = document.getElementById('notifDlg');
const notifBody = document.getElementById('notifBody');
function openNotifs() {
  if (!me || !notifDlg) return;
  const seen = lsGet(seenKey(), '');
  const due = myDue(), list = notifs();
  notifBody.innerHTML = `<h2 id="notifDlgT">通知</h2>
    ${due.length ? `<section class="ed-nsec"><h3>${ic('clock')}你負責、快到期的待辦</h3><ul class="ed-notifs">${due.map((t) => `<li class="is-due"><span><a href="${todoHref(t)}" data-nt-go>${esc(t.t)}</a>${dueChip(t)}</span></li>`).join('')}</ul></section>` : ''}
    <section class="ed-nsec"><h3>${ic('bell')}指派給你、提到你的</h3>${list.length ? `<ul class="ed-notifs">${list.map((n) => `<li${n.at > seen ? ' class="is-new"' : ''}>${ic(n.icon)}<span><a href="${n.href}" data-nt-go${n.post ? ` data-post="${esc(n.post)}"` : ''}>${esc(n.text)}</a><small>${fmt(n.at)}${n.at > seen ? ' <span class="chip ed-new">新</span>' : ''}${n.due && n.due.due ? `・${dueText(n.due.due)}` : ''}</small></span></li>`).join('')}</ul>` : '<p class="ed-hint">目前沒有指派給你或提到你的內容。</p>'}</section>
    <div class="ed-dlg-acts"><button class="ed-btn ed-primary" value="ok">知道了</button></div>`;
  if (!notifDlg.open) notifDlg.showModal();
  lsSet(seenKey(), now());
  lsSet(popKey(), todayStr());
  paintWho();
}
if (notifDlg) notifDlg.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-nt-go]');
  if (!a) return;
  notifDlg.close();
  // 點到布告欄的通知：跳到那一則
  if (a.dataset.post) setTimeout(() => { const el = document.getElementById('post-' + a.dataset.post); if (el) el.scrollIntoView({ block: 'center' }); }, 300);
});
// 打開後台時：有新的指派／提到，或今天還沒提醒過的快到期待辦，就跳出通知（每次開啟最多一次）
let notifPopped = false;
function maybePop() {
  if (notifPopped || !me || !myRole() || draft || (notifDlg && notifDlg.open) || document.querySelector('dialog[open]')) return;
  const seen = lsGet(seenKey(), '');
  const fresh = notifs().some((n) => n.at > seen);
  const due = myDue().length && lsGet(popKey(), '') !== todayStr();
  if (!fresh && !due) return;
  notifPopped = true;
  openNotifs();
}

// @ 標註：在有 data-mention 的輸入框打 @，列出編輯者讓你選（上下鍵選、Enter 或 Tab 帶入、Esc 關掉）
const atPop = document.createElement('ul');
atPop.className = 'ed-atpop';
atPop.setAttribute('role', 'listbox');
atPop.hidden = true;
let atState = null;
function atQuery(el) {
  const before = el.value.slice(0, el.selectionStart);
  const m = before.match(/(^|[\s（(「、，,])@([^\s@]{0,20})$/);
  return m ? { start: before.length - m[2].length - 1, q: m[2].toLowerCase() } : null;
}
function atHide() { atPop.hidden = true; atState = null; }
function atShow(el) {
  const m = atQuery(el);
  const items = m ? S.editors.filter((e) => e.name && e.name.toLowerCase().includes(m.q)).slice(0, 8) : [];
  if (!items.length) { atHide(); return; }
  atState = { el, start: m.start, items, i: 0 };
  (el.closest('dialog') || document.body).appendChild(atPop);
  atPaint();
  const r = el.getBoundingClientRect();
  atPop.style.left = `${Math.max(8, Math.min(r.left, innerWidth - 260))}px`;
  atPop.style.top = `${Math.min(r.bottom + 4, innerHeight - 40)}px`;
  atPop.hidden = false;
}
function atPaint() {
  atPop.innerHTML = atState.items.map((e, i) => `<li role="option" data-i="${i}" aria-selected="${i === atState.i}">${ic('user', 'ic sm')}${esc(e.name)}${me && e.no === me.no ? '<small>（我）</small>' : ''}</li>`).join('');
}
function atPick(i) {
  const st = atState;
  if (!st) return;
  const e = st.items[i];
  const el = st.el;
  const end = el.selectionStart;
  const ins = '@' + e.name + ' ';
  el.value = el.value.slice(0, st.start) + ins + el.value.slice(end);
  const pos = st.start + ins.length;
  el.setSelectionRange(pos, pos);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  atHide();
  el.focus();
}
document.addEventListener('input', (e) => { if (e.target.matches && e.target.matches('[data-mention]')) atShow(e.target); });
document.addEventListener('keydown', (e) => {
  if (!atState || e.target !== atState.el) return;
  const n = atState.items.length;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); atState.i = (atState.i + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; atPaint(); }
  else if ((e.key === 'Enter' && !e.ctrlKey && !e.metaKey) || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); atPick(atState.i); }
  else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); atHide(); }
}, true);
atPop.addEventListener('mousedown', (e) => { const li = e.target.closest('li[data-i]'); if (li) { e.preventDefault(); atPick(+li.dataset.i); } });
document.addEventListener('focusout', (e) => { if (atState && e.target === atState.el) setTimeout(() => { if (atState && document.activeElement !== atState.el) atHide(); }, 150); });
addEventListener('scroll', () => { if (atState) atHide(); }, true);
addEventListener('resize', () => { if (atState) atHide(); });

let lastHash = location.hash;
function render(keepDraft) {
  paintWho();
  if (!me) { app.innerHTML = viewLogin(); return; }
  if (!myRole()) { app.innerHTML = viewDenied(); return; }
  // 這台瀏覽器是編輯者在用：說明中心的閱讀流量標成編輯者，回饋後台預設不算
  try { localStorage.setItem('ml-staff', '1'); } catch (x) {}
  const [, route, arg] = (location.hash || '#pages').match(/^#(\w+)(?:\/(.+))?$/) || [];
  document.body.classList.toggle('is-editing', route === 'edit' || route === 'new');
  if (route === 'edit' || route === 'new') {
    if (!keepDraft) draft = route === 'edit' ? startDraft(decodeURIComponent(arg || '')) : startDraft(null, decodeURIComponent(arg || ''));
    if (!keepDraft && draft && pendingSpot != null && pendingLang === 'en') draft.lang = 'en';
    // 從待辦按「開始寫」：帶入暫定標題，存檔後待辦會連到這頁
    if (!keepDraft && draft && draft.isNew && pendingTodo) { const t = S.todos.find((x) => x.id === pendingTodo); if (t) { draft.t = t.t; draft.todo = t.id; } }
    pendingTodo = null;
    if (!draft) { app.innerHTML = `${tabs('pages')}<p class="ed-hint">找不到這個頁面，可能已經被刪除。<a href="#pages">回到頁面列表</a></p>`; return; }
    app.innerHTML = viewEdit();
    paintPreview();
    paintThumb();
    if (!keepDraft) setDirty(false); else setDirty(dirty);
    if (pendingSpot != null) {
      const i = pendingSpot;
      pendingSpot = null;
      setTimeout(() => { if (spots[i]) jumpToLine(spots[i].line, spots[i].needle); }, 50);
    }
    document.title = `${draft.isNew ? '新增頁面' : `編輯「${draft.t}」`}｜編輯後台`;
    return;
  }
  draft = null;
  const shelf = ['shelf', 'drafts', 'archive', 'trash'].includes(route);
  app.innerHTML = shelf ? viewShelf(route) : route === 'log' ? viewLog(arg) : route === 'todo' ? viewTodo(arg) : route === 'survey' ? viewSurvey() : route === 'board' ? viewBoard(arg) : ({ media: viewMedia, help: viewHelp, tools: viewTools, editors: viewEditors }[route] || viewPages)();
  if (route === 'media') wakeMedia(app.querySelector('.ed-media'));
  if (app.querySelector('#pageQ')) filterPages(); else app.classList.remove('is-searching');
  if (shelf && route !== 'shelf') requestAnimationFrame(() => { const s = document.getElementById(`sh-${route}`); if (s) s.scrollIntoView(); });
  document.title = '編輯後台｜moonland.ai 說明中心';
}

addEventListener('hashchange', () => {
  if (dirty && !skipGuard && !confirm('這頁還有沒儲存的修改，確定要離開嗎？')) {
    skipGuard = true;
    location.hash = lastHash;
    return;
  }
  if (skipGuard && location.hash === lastHash) { skipGuard = false; return; }
  skipGuard = false;
  setDirty(false);
  // 從頁面列表點進去再回來：回到剛才捲到的位置
  if (isPagesHash(lastHash)) pagesScroll = window.scrollY;
  lastHash = location.hash;
  render();
  window.scrollTo(0, isPagesHash(location.hash) ? pagesScroll : 0);
  // 手機上功能列放不下時，捲到目前所在的分頁
  const nav = app.querySelector('.ed-tabs');
  const cur = nav && nav.querySelector('[aria-current]');
  if (cur && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = Math.max(0, (cur.closest('.ed-tabmore') || cur).offsetLeft - nav.offsetLeft - 24);
});
addEventListener('beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

// ---------------------------------------------------------
// 9. 按鈕與輸入
// ---------------------------------------------------------
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (b && b.tagName !== 'SELECT') {
    const a = b.dataset.act;
    if (a === 'login') {
      me = { no: b.dataset.no, name: b.dataset.name };
      try { localStorage.setItem(WHO, JSON.stringify(me)); } catch (x) {}
      render();
      app.focus();
    } else if (a === 'logout') {
      if (dirty && !confirm('這頁還有沒儲存的修改，確定要登出嗎？')) return;
      setDirty(false);
      if (LIVE) {
        // 只登出本站；公司帳號（SSO）維持登入
        api('api/auth/logout', { method: 'POST' }).finally(() => { location.href = location.pathname; });
        return;
      }
      me = null;
      try { localStorage.removeItem(WHO); } catch (x) {}
      history.replaceState(null, '', location.pathname);
      lastHash = '';
      render();
    } else if (a === 'del') takeDown(b.dataset.id);
    else if (a === 'restore') restorePicked();
    else if (a === 'unarchive') unarchivePicked();
    else if (a === 'archive-del') archiveToTrash();
    else if (a === 'todo-add') openItem('todos');
    else if (a === 'todo-fix') openItem('todos', null, b.dataset.id || '');
    else if (a === 'todo-done') { const t = S.todos.find((x) => x.id === b.dataset.id); if (t) { t.status = 'done'; persist(); toast('已把「' + t.t + '」標成完成。'); const box = b.closest('li'); if (box) box.remove(); } }
    else if (a === 'wish-add') openItem('wishes');
    else if (a === 'tf') { todoF = b.dataset.f || ''; if (b.dataset.go && location.hash !== '#' + b.dataset.go) location.hash = '#' + b.dataset.go; else render(); }
    else if (a === 'nt-open') openNotifs();
    else if (a === 'nt-assign') assignDraft(b.dataset.id);
    else if (a.startsWith('todo-')) todoAct(a, b.dataset.id);
    else if (a.startsWith('wish-')) wishAct(a, b.dataset.id, b);
    else if (a === 'add-tag') { const inp = itemForm.elements.tags; const tags = parseTags(inp.value); if (!tags.includes(b.dataset.tag)) inp.value = [...tags, b.dataset.tag].join('、'); }
    else if (a === 'copy-media') copyMedia(b);
    else if (a === 'media-del') deleteMedia([b.dataset.n]);
    else if (a === 'media-del-sel') deleteMedia([...app.querySelectorAll('[data-msel]:checked')].map((x) => x.dataset.msel));
    else if (a === 'media-sel-all') { app.querySelectorAll('.ed-m[data-del]:not([hidden]) [data-msel]').forEach((x) => { x.checked = true; }); mediaSelCount(); }
    else if (a === 'media-sel-none') { app.querySelectorAll('[data-msel]').forEach((x) => { x.checked = false; }); mediaSelCount(); }
    else if (a === 'survey-days') { surveyDays = +b.dataset.days; render(); }
    else if (a === 'survey-csv') surveyCsv();
    else if (a === 'log-days') { logF.days = +b.dataset.days; render(); }
    else if (a === 'push-reload') { ghPushes = null; loadPushes(true); render(); }
    else if (a === 'log-fold') { const ds = [...app.querySelectorAll('.ed-logday')]; const open = !ds.every((d) => d.open); ds.forEach((d) => { d.open = open; }); }
    else if (a === 'spot-go') { const x = spots[+b.dataset.i]; if (x) jumpToLine(x.line, x.needle); }
    else if (a === 'spot-open') { pendingSpot = +b.dataset.i; pendingLang = b.dataset.lang || 'zh'; location.hash = `#edit/${b.dataset.id}`; }
    else if (a.startsWith('board-') || a === 'notice-hide') boardAct(a, b);
    else if (a === 'fold') setFold([b.dataset.fold], !folded.has(b.dataset.fold));
    else if (a === 'page-filter') { pageFilter = pageFilter === b.dataset.f ? '' : b.dataset.f; render(); }
    else if (a === 'fold-all' || a === 'unfold-all') setFold([...app.querySelectorAll('[data-fold-box]')].map((x) => x.dataset.foldBox), a === 'fold-all');
    else if (a === 'jump') {
      setFold(['sec:' + b.dataset.si], false);
      const sec = document.getElementById('psec' + b.dataset.si);
      if (sec) { sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); const btn = sec.querySelector('.ed-fold'); if (btn) btn.focus({ preventScroll: true }); }
    }
    else if (a === 'rename-sec-en') {
      const sec = S.sections[+b.dataset.si];
      const v = prompt(`「${sec.label}」的英文名稱（說明中心切到英文時顯示；空白就用網站預設的翻譯）：`, sec.en || '');
      if (v === null) return;
      const t = v.trim();
      if (t !== (sec.en || '')) { addLog(`大分類「${sec.label}」的英文名稱改成「${t || '（預設）'}」`, '', sec.label); if (t) sec.en = t; else delete sec.en; persist(); render(); }
    }
    else if (a === 'lang' || a === 'zh-ref') {
      readForm(document.getElementById('pageForm'));
      if (a === 'lang') { if (draft.lang === b.dataset.lang) return; draft.lang = b.dataset.lang; draft.zhRef = false; }
      else draft.zhRef = !draft.zhRef;
      const keep = dirty;
      render(true);
      setDirty(keep);
    }
    else if (a === 'rename-sec') {
      const sec = S.sections[+b.dataset.si];
      const v = (prompt('大分類的新名稱：', sec.label) || '').trim();
      if (v && v !== sec.label) { addLog(`大分類改名（原本是「${sec.label}」）`, '', v); sec.label = v; persist(); render(); }
    } else if (a === 'add-cat') {
      const v = (prompt('新分類的名稱：') || '').trim();
      if (!v) return;
      const id = newId();
      S.pages[id] = { t: v, n: '', d: '', tag: '', icon: 'folder', level: '', minutes: '', models: '', tool: '', body: '', isNew: true };
      S.sections[+b.dataset.si].rows.push({ id, groups: [{ g: '', items: [] }] });
      addLog('新增分類', id, v);
      persist();
      location.hash = `#edit/${id}`;
    } else if (a === 'history') openHistory();
    else if (a === 'add-group' || a === 'del-group') {
      readForm(document.getElementById('pageForm'));
      if (a === 'add-group') draft.groups.push({ g: '', n: 0, src: null });
      else draft.groups.splice(+b.dataset.gi, 1);
      render(true);
      setDirty(true);
    } else if (a === 'rm-editor') {
      const ed = S.editors[+b.dataset.i];
      if (!confirm(`確定要把「${ed.name}」移出編輯者名單嗎？移除後他就不能再編輯。`)) return;
      S.editors.splice(+b.dataset.i, 1);
      addLog(`移除編輯者 ${ed.name}（${ed.no}）`, '', '編輯者名單');
      persist(); render();
    }
    return;
  }
  const pf = e.target.closest('[data-pick-for]');
  if (pf) { openPicker(pf.form.elements[pf.dataset.pickFor]); return; }
  const t = e.target.closest('[data-tool]');
  if (t) { tool(t.dataset.tool); return; }
  const p = e.target.closest('[data-pane-to]');
  if (p) {
    const split = p.closest('.ed-split');
    split.dataset.pane = p.dataset.paneTo;
    split.querySelectorAll('[data-pane-to]').forEach((x) => x.setAttribute('aria-selected', String(x === p)));
    return;
  }
  // 預覽裡的連結只是示意，不跳頁
  if (e.target.closest('#preview a')) e.preventDefault();
  // 點預覽的某一段：左邊語法跳到那一行（前後比較的拖曳、播放影片時不跳）
  const ln = e.target.closest('#preview [data-ln]');
  if (ln && !e.target.closest('.cmp-view, video, audio, .copy, .m3d-load, .yt-load')) jumpToLine(+ln.dataset.ln);
});

function logSearch(v) {
  logF.q = v;
  render();
  const i = app.querySelector('#logQ');
  if (i) { i.focus({ preventScroll: true }); i.setSelectionRange(i.value.length, i.value.length); }
}
app.addEventListener('compositionend', (e) => { if (e.target.id === 'logQ') logSearch(e.target.value); });
app.addEventListener('input', (e) => {
  if (e.target.id === 'pageQ') { pageQuery = e.target.value; filterPages(); return; }
  if (e.target.id === 'logQ') { if (!e.isComposing) logSearch(e.target.value); return; }
  const f = e.target.form;
  if (!f || f.id !== 'pageForm') return;
  setDirty(true);
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => { readForm(f); paintPreview(); paintThumb(); }, 150);
});
app.addEventListener('change', (e) => {
  const f = e.target.form;
  if (f && f.id === 'boardForm' && e.target.name === 'kind') { f.querySelectorAll('[data-not-notice]').forEach((x) => { x.hidden = e.target.value === 'notice'; }); return; }
  if (f && f.id === 'pageForm') {
    if (e.target.name === 'icon') { const now = f.querySelector('.ed-icon-now'); if (now) now.innerHTML = iconNow(e.target.value); }
    setDirty(true); readForm(f); paintPreview(); return;
  }
  const pk = e.target.dataset.pick, pa = e.target.dataset.pickAll;
  if (pk) { picked[pk][e.target.checked ? 'add' : 'delete'](e.target.value); syncPick(pk); return; }
  if (pa) {
    S[pa].forEach((x) => picked[pa][e.target.checked ? 'add' : 'delete'](pickKey(x)));
    app.querySelectorAll(`[data-pick="${pa}"]`).forEach((c) => { c.checked = e.target.checked; });
    syncPick(pa); return;
  }
  const sa = e.target.dataset.act;
  if (sa === 'log-by') { logF.by = e.target.value; render(); const s = app.querySelector('[data-act="log-by"]'); if (s) s.focus({ preventScroll: true }); return; }
  if (sa === 'tf-who') { todoF = e.target.value; render(); const s = app.querySelector('[data-act="tf-who"]'); if (s) s.focus({ preventScroll: true }); return; }
  if (sa === 'todo-pri' || sa === 'todo-status' || sa === 'wish-status') {
    const x = S[sa === 'wish-status' ? 'wishes' : 'todos'].find((y) => y.id === e.target.dataset.id);
    if (!x) return;
    x[sa === 'todo-pri' ? 'pri' : 'status'] = e.target.value;
    persist(); render();
    const s = app.querySelector(`[data-act="${sa}"][data-id="${x.id}"]`);
    if (s) s.focus({ preventScroll: true });
    return;
  }
  if (e.target.dataset.act === 'role') {
    const ed = S.editors[+e.target.dataset.i];
    ed.role = e.target.value;
    addLog(`${ed.name} 改成${ROLES[ed.role]}`, '', '編輯者名單');
    persist(); toast(`${ed.name} 現在是${ROLES[ed.role]}。`);
  }
});
app.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  if (f.id === 'pageForm') { savePage(f); return; }
  if (f.id === 'restoreForm') { restoreBackup(f); return; }
  if (f.id === 'boardForm') { boardSubmit(f); return; }
  if (f.classList.contains('ed-reply')) { replySubmit(f); return; }
  if (f.id === 'addEditor') {
    const el = f.elements;
    const no = el.no.value.trim().toUpperCase(), name = el.name.value.trim();
    const err = f.querySelector('.ed-err');
    if (!/^[A-Z0-9-]{2,20}$/.test(no)) { err.textContent = '請輸入員工編號（英文字母、數字）。'; el.no.focus(); return; }
    if (!name) { err.textContent = '請輸入姓名。'; el.name.focus(); return; }
    if (S.editors.some((x) => x.no === no)) { err.textContent = `員工編號 ${no} 已經在名單上了。`; el.no.focus(); return; }
    S.editors.push({ no, name, role: el.role.value, at: now() });
    addLog(`新增${ROLES[el.role.value]} ${name}（${no}）`, '', '編輯者名單');
    persist();
    toast(LIVE ? `已把 ${name} 加入名單，他用公司帳號登入後就能編輯。` : `已把 ${name} 加入名單。登出後可以用他的身分登入試試。`);
    render();
  }
});
// 表格那一行按 Shift+Enter：在格子裡換行（插入 <br>），不會變成新的一列
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || !e.shiftKey || e.isComposing || e.target.id !== 'body') return;
  const ta = e.target;
  const line = ta.value.slice(ta.value.lastIndexOf('\n', ta.selectionStart - 1) + 1, ta.selectionStart);
  if (!line.trim().startsWith('|')) return;
  e.preventDefault();
  insertAt('<br>');
});
// 在語法裡移動游標（點一下、方向鍵）：預覽標出對應的那一段
let caretTimer = 0;
const caretSoon = (e) => { if (e.target.id !== 'body') return; clearTimeout(caretTimer); caretTimer = setTimeout(() => markCaret(true), 120); };
document.addEventListener('click', caretSoon);
document.addEventListener('keyup', (e) => { if (/^(Arrow|Page|Home|End)/.test(e.key)) caretSoon(e); });
// 功能列的「更多」：選單貼在按鈕下方（功能列可以左右滑動，選單要用 fixed 才不會被裁掉）；點別的地方或按 Esc 收起
document.addEventListener('toggle', (e) => {
  const d = e.target;
  if (!(d instanceof HTMLDetailsElement) || !d.classList.contains('ed-tabmore') || !d.open) return;
  const r = d.querySelector('summary').getBoundingClientRect();
  const m = d.querySelector('.ed-tabmenu');
  m.style.top = `${r.bottom + 4}px`;
  m.style.left = `${Math.max(8, Math.min(r.right - m.offsetWidth, innerWidth - m.offsetWidth - 8))}px`;
}, true);
const closeTabMore = (e) => { document.querySelectorAll('.ed-tabmore[open]').forEach((d) => { if (!e || !d.contains(e.target)) d.open = false; }); };
document.addEventListener('click', closeTabMore);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeTabMore(); });
addEventListener('scroll', () => closeTabMore(), { passive: true });
addEventListener('resize', () => closeTabMore());
// 布告欄的回覆框：Ctrl+Enter 送出
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || !(e.ctrlKey || e.metaKey) || e.isComposing) return;
  const f = e.target.form;
  if (f && (f.classList.contains('ed-reply') || f.id === 'boardForm')) { e.preventDefault(); f.requestSubmit(); }
});
// Ctrl+S 儲存
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && document.getElementById('pageForm')) {
    e.preventDefault();
    document.getElementById('pageForm').requestSubmit();
  }
});

document.getElementById('resetDemo').addEventListener('click', () => {
  if (LIVE) return;
  if (!confirm('要清除這台電腦上所有示範修改、回到說明中心目前的內容嗎？')) return;
  dirty = false;
  try { localStorage.removeItem(STORE); localStorage.removeItem(WHO); } catch (x) {}
  location.href = location.pathname;
});

// ---------------------------------------------------------
// 10. 啟動：伺服器回應 /api/me 就是正式版，否則（GitHub Pages）是示範版
// ---------------------------------------------------------
async function boot() {
  try {
    const r = await fetch('api/me', { cache: 'no-store' });
    if (r.ok && (r.headers.get('content-type') || '').includes('json')) LIVE = await r.json();
  } catch (e) {}
  document.body.classList.toggle('is-live', !!LIVE);
  if (!LIVE) { loadDemo(); loadBoard(); }
  else {
    me = LIVE.user;
    S = { sections: [], pages: {}, history: {}, log: [], trash: [], archive: [], todos: [], wishes: [], editors: [], uploads: {} };
    if (me && LIVE.role) {
      try { await loadLive(); loadBoard(); }
      catch (e) { app.innerHTML = '<p class="ed-hint">讀不到網站內容，請重新整理頁面；一直失敗請聯絡平台組。</p>'; return; }
    }
  }
  render();
  if (!LIVE) maybePop();
  checkUpdate();
}
// 程式更新通知（2026-11-26 使用者要求）：每 5 分鐘、切回這個分頁時，問伺服器 api/build 的程式版本有沒有變
// （伺服器用程式檔案的雜湊產生，部署新程式就會變；原本看 edit.html 的 ETag，但 Cloudflare 會把它拿掉，2026-12-01 改）。變了就在畫面上方提醒「先儲存，再重新整理」；
// 不會自動重新整理，正在編輯的內容不會不見
let buildTag = '';
async function checkUpdate() {
  if (!LIVE || document.hidden || document.getElementById('edUpdate')) return;
  let tag = '';
  try { const r = await fetch('api/build', { cache: 'no-store' }); if (r.ok) tag = String((await r.json()).build || ''); } catch (e) { return; }
  if (!tag) return;
  if (!buildTag) { buildTag = tag; return; }
  if (tag === buildTag) return;
  const bar = document.createElement('div');
  bar.id = 'edUpdate';
  bar.className = 'ed-update';
  bar.setAttribute('role', 'status');
  bar.innerHTML = `<span>編輯後台有新版本。<b>請先儲存正在編輯的內容</b>，再重新整理頁面。</span>
    <button type="button" class="ed-btn ed-primary" id="edUpdateGo">重新整理</button>`;
  document.body.appendChild(bar);
  bar.querySelector('#edUpdateGo').addEventListener('click', () => {
    if (dirty && !confirm('你有還沒儲存的修改，重新整理會不見。\n要先回去按「儲存」的話，請按「取消」。')) return;
    dirty = false;
    location.reload();
  });
}
setInterval(checkUpdate, 5 * 60 * 1000);
document.addEventListener('visibilitychange', checkUpdate);

// 切回這個分頁時，順便讀一次最新內容（別人可能剛改過）；編輯到一半時不讀
document.addEventListener('visibilitychange', async () => {
  if (!LIVE || !LIVE.role || document.hidden || draft || dirty) return;
  try { await loadLive(); await loadBoard(true); render(); } catch (e) {}
});
boot();
