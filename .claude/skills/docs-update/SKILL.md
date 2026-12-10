---
name: docs-update
description: 依 moonland.ai 更新日誌更新說明中心：抓新的更新 → 判斷要改哪些文章 → 改寫或新增文章 → 英文版 → 檢查 → 推 Github版。使用者打 /docs-update，或說「跑更新流程」「依更新日誌更新說明中心」時使用。
---

# /docs-update：依更新日誌更新說明中心

一個指令跑完整段流程，**中間只停兩次**問使用者：①要處理哪些項目、②要不要推 Github版（只有主管理員會問到這一步）。其他步驟直接做，不要每一步都問。

## 兩種身分

開始時用 `/api/me` 的 `role` 決定這次怎麼跑：

| `role` | 身分 | 這次做到哪裡 |
| --- | --- | --- |
| `owner` | 主管理員 | 全部：改文章 → 寫進度到 git → 推 Github版 |
| `editor` | 編輯者 | **只存在編輯後台**：改文章、開待辦，進度記在「[待推送]」待辦；**不 commit、不 push、不跑 `build-static.js`** |

編輯者跑的時候，就算這台電腦有推送權限也不要推；要推請主管理員來跑。

全程用**繁體中文**回覆。開始時用 update_plan 列出五個步驟。

## 名詞與位置

- **Gitea版**：https://moonland-docs-vibe.moonshine-studio.net ，有編輯後台（`/edit.html`），存檔後立刻生效。
- **Github版**：https://docs.moonland.ai ，用 `node tools/build-static.js --push` 打包推送後才會更新。
- **更新日誌**：https://moonland.ai/change-logs 。Cloudflare 會擋 curl，**一定要用內建瀏覽器**（`mcp__Claude_Browser__navigate` 加 `get_page_text`）讀。
- **進度**：`docs/changelog-progress.json` 的 `lastDate`。這天**之後**的項目才算新的。
- repo 就是這個 skill 所在的 repo（`.claude/skills/docs-update` 往上兩層）。

## 0. 開始前

1. 在內建瀏覽器打開 Gitea版的 `/edit.html`，執行 `await (await fetch('/api/me')).json()`。`user` 是空的，就請使用者在瀏覽器裡登入公司帳號，登好再繼續。**不要代填帳號密碼、不要按 OAuth 授權。** `role` 是空的代表不在編輯者名單上，請他找主管理員加入名單，然後停止。記下 `role`（見〈兩種身分〉）。
2. `git pull` repo（gitea 與 origin 是同一份，pull 其中一個即可；編輯者 pull 失敗也沒關係，用現有的檔案繼續），讀 `docs/changelog-progress.json`。
3. **決定進度**：讀 `/api/editor/state` 的 `todos`，找標題開頭是「[待推送] 更新日誌處理到」、狀態不是 `done` 的待辦（`upTo` 欄位是 YYYY-MM-DD；沒有 `upTo` 就從標題的 M/D 推，年份取今年）。進度 = `lastDate` 和這些待辦 `upTo` 裡**最晚**的日期。有這種待辦，代表編輯者改過、還沒推 Github版。
4. **主管理員才做**：有「[待推送]」待辦時，先跟使用者說「編輯者已處理到 M/D，還沒推 Github版」，列出待辦備註裡改過的文章，然後照常往下跑；第 5、6 步會把它們一起處理。

## 1. 抓更新

- 用瀏覽器讀更新日誌，列出日期晚於**進度**（第 0 步第 3 點）的每一個項目（一個標題算一項，標題下的子項目跟著它）。
- 沒有新項目：跟使用者說「沒有新的更新」，然後**直接跳到第 5 步**跑一次檢查，有問題才列出來（主管理員有「[待推送]」待辦時，第 5、6 步照樣處理）。

## 2. 判斷（停一）

讀現有內容：在編輯後台頁面 `await (await fetch('/api/editor/state')).json()`（`pages` 是所有文章，含草稿；`todos` 是待辦）。對每個新項目，搜尋相關文章（工具名稱、功能名稱、按鈕名稱），決定：

| 動作 | 什麼時候 |
| --- | --- |
| 改文章 | 已有文章講到這個功能，內容要跟著變（新增選項、改名、下架、價格） |
| 新增文章 | 全新功能、而且現有文章放不下 |
| 補截圖待辦 | 介面變了、或新文章需要截圖（截圖要真人操作平台，不能自己生） |
| 不用改 | 和說明中心無關（例如純內部修正），寫一句原因 |

另外查：**同一天的更新是不是已經處理過**（文章已經提到、或待辦備註有「來源：moonland.ai 更新日誌 該日期」），處理過就標「已處理」。

用一張編號表格列給使用者：`編號｜日期｜更新項目｜建議動作｜要改的文章｜原因`。然後**停下來**，請使用者回「全部」或編號（例如「1、3」）。使用者也可能改動作，照他說的做。

## 3. 撰寫

照使用者選的項目，**直接改正式文章**（使用者決定不另存草稿），每次存檔前都存修改歷史。

### 寫作規則（一定要遵守）

- 平台額度的名稱：中文寫 **Credit**、**Gem**（單數，和中文之間空一格），英文寫 **Credits**、**Gems**。不要寫點數、登月幣。
- **直接寫現在的樣子**，不要寫「某日起」「已改名為」「取代原本的…」這類歷程。被下架的工具直接從文章拿掉或改成新工具。
- 按鈕、分頁、選項名稱用平台畫面上的字，加「」；不確定畫面上叫什麼，就照更新日誌寫，並開待辦請人截圖時順便確認。
- 不要為了湊字數寫空話；一段說一件事。可以參考同分類其他文章的語氣與結構。
- 語法：`## 標題 {#h-英文代號}`、`:::steps`（每步 `@ 標題` 下一行說明）、`:::tip`、`:::warn`、`:::note`、`:::faq`（`?? 問題` 下一行答案）、`:::row` … `|||` … `:::`（並排）、表格、`[i 編號 說明]` 圖片、`[v 編號 說明]` 影片、連結 `[文字](#文章代號)` 或 `(#h-錨點)`。
- 每篇改完用 `Model.checkBody(body, id, pages, MEDIA)` 檢查（回傳空陣列才存）。

### 存檔（在編輯後台頁面執行）

先試跑（不送出）確認改的內容，再送出：

```js
const st = await (await fetch('/api/editor/state')).json();
const at = new Date().toISOString(), by = '<登入者名稱，/api/me 的 user.name>', clone = (x) => JSON.parse(JSON.stringify(x));
function edit(id, patch, why) {           // why 例如「依 moonland.ai 12/8 更新日誌」
  const old = st.pages[id];
  st.history[id] = st.history[id] || [];
  if (!st.history[id].length) st.history[id].push({ at: null, by: '說明中心目前的版本', page: clone(old) });
  st.history[id].unshift({ at, by, page: clone(old) });
  st.history[id] = st.history[id].slice(0, 30);
  st.pages[id] = { ...old, ...patch };
  st.log.unshift({ at, by, action: `修改（${why}）`, id, t: old.t });
}
// edit('blueprint', { body: newBody }, '依 moonland.ai 12/8 更新日誌');
const { rev, sections, pages, history, log, trash, archive, todos, wishes, editors } = st;
const r = await fetch('/api/editor/state', { method: 'PUT', headers: { 'content-type': 'application/json', 'x-ml-editor': '1' },
  body: JSON.stringify({ rev, sections, pages, history, log, trash, archive, todos, wishes, editors }) });
[r.status, await r.text()];
```

- 回 409（rev 不同）代表有人同時在改：重新讀 state、重做修改再存，不要硬蓋。
- **新增文章**：`st.pages[新代號] = { t, n: '', d, tag: '', icon: '', level: '', minutes: '', models: '', tool: '', body }`，再把代號放進 `st.sections` 對的位置（有分組的是 `rows[].groups[].items`，沒有的是 `rows` 裡加 `{ id }`）。log 的 action 寫「新增（…）」。新代號用小寫英文加連字號。

### 截圖待辦

需要截圖的，加進 `st.todos`（和文章一起存）：

```js
st.todos.unshift({ id: Math.random().toString(36).slice(2, 14), kind: 'edit', page: '<文章代號>', pri: 'mid',
  t: '[補截圖] <文章標題>', note: '要補的截圖：…。補圖時順便確認：…，和文章不一樣就改。（來源：moonland.ai 更新日誌 2026-12-08）',
  status: 'todo', by, byNo: '<登入者員編>', at });
```

使用者有交代負責人或期限，就加 `who`、`whoName`、`due`（YYYY-MM-DD）。

### 使用者提供截圖時（素材資料夾）

1. 每張圖用 Read 工具看過，記下要裁切、打馬賽克、加框的座標。**個資一定要打馬賽克**：帳號名稱、頭像、Credit／Gem 餘額、Email、瀏覽器網址列。能用裁切去掉的就裁掉。
2. 寫規格檔，跑 `python tools/shots.py <規格.json> <輸出資料夾>`（綠框、綠底編號，和平台原本的標記同色；輸出 WebP、寬最多 1600）。輸出的圖再用 Read 看一次，確認框和編號的位置。
3. 影片（MP4）不用處理，但要先看過內容沒有個資。
4. 上傳：用 Claude_Browser 的 preview_start 開一個本機伺服器跑 `node tools/serve-local.js <輸出資料夾> 8097`（或在 `.claude/launch.json` 加設定），然後在編輯後台頁面：
   - 圖片：`fetch('http://localhost:8097/x.webp')` 取 blob，`POST api/editor/media?page=<代號>&area=${Model.areaFor(id, S.sections, MEDIA)}&ratio=<寬高比>`，header 加 `x-ml-editor: 1`、`content-type: image/webp`，回傳的 `n` 就是 `[i n]` 的編號。
   - 影片：`POST api/editor/video/start?...&ratio=&size=` 拿 `uploadUrl`，`PUT` 上傳，再 `POST api/editor/video/finish`（body `{ path, ratio }`）拿編號。
   - 上傳後設 `MEDIA[n] = [path, ratio]`，checkBody 才認得新編號。
5. 圖片說明（`[i 編號 說明]`）寫圖裡標的是什麼，例如「① 收合 ② 節點名稱」。

## 4. 英文版

每篇改過或新增的文章都要更新英文：

- 照中文全文翻成自然的英文（不是逐字），圖片與影片編號、錨點 `{#h-…}`、連結都和中文一樣。
- 平台按鈕名稱：英文介面用的名稱不確定時，用英文意譯並保持全篇一致。
- 存法：`patch.en = { t, n: '', d, body, draft: false, src: Model.zhSig({ ...st.pages[id], ...中文patch }), at, by }`，和中文一起存。`src` 一定要是**改好之後的中文**的簽章，否則後台會顯示「英文待更新」。

## 5. 檢查（停二）

1. `node tools/check-content.js --pages <這次改的代號,逗號分隔>`（讀 Gitea版公開內容，不用登入）。「錯誤」一定要修好再繼續；「請確認」看過，跟這次修改有關的處理掉，其他的列在報告裡。
2. 在編輯後台頁面確認英文沒有待更新：`Object.entries(st.pages).filter(([id, p]) => p.en && Model.enState(p) === 'stale').map(([id]) => id)`。
3. 用內建瀏覽器打開 Gitea版的文章（`/#代號`，重新整理一次）看過，圖片有出來、版面正常。
4. 記錄進度，依身分：
   - **編輯者**：不要動 git。在後台開（或更新）一條待辦，和其他修改一起存：

     ```js
     st.todos.unshift({ id: Math.random().toString(36).slice(2, 14), pri: 'high', status: 'todo', by, byNo: '<登入者員編>', at,
       t: '[待推送] 更新日誌處理到 M/D', upTo: 'YYYY-MM-DD', pages: ['<改過或新增的文章代號>'],
       note: '<處理了哪些項目、哪些決定不改>。已存在 Gitea版，請主管理員跑 /docs-update 推 Github版。' });
     // 指派給主管理員，對方打開編輯後台會收到通知
     const owner = st.editors.find((e) => e.role === 'owner');
     if (owner) Object.assign(st.todos[0], { who: owner.no, whoName: owner.name, whoBy: by, whoByNo: '<登入者員編>', whoAt: at });
     ```

     已經有一條沒完成的「[待推送]」待辦時，不要再開新的：把 `t`、`upTo` 改成新的日期，`pages` 合併，`note` 後面接這次的內容。
   - **主管理員**：更新 `docs/changelog-progress.json`：`lastDate` 改成進度和這次處理到的最新日期，`runs` 最前面加一筆（`date` 今天、`upTo`、`note` 寫處理了什麼、哪些項目決定不改；有「[待推送]」待辦的，把它的內容也寫進 `note`，註明是誰處理的）。commit（訊息「更新日誌進度：處理到 M/D」，結尾加 Co-Authored-By）並推到 gitea 與 origin。
5. 給使用者一份報告：改了哪些文章（連 Gitea版網址）、新增哪些、開了哪些待辦、檢查結果、還沒做的。
   - **編輯者**：最後說「已存在 Gitea版（說明中心內部版），請通知主管理員推到 docs.moonland.ai」，**流程到這裡結束**，不要問要不要推、不要做第 6 步。
   - **主管理員**：**停下來**問要不要推 Github版。

## 6. 推 Github版（只有主管理員，使用者說推才做）

- `node tools/build-static.js --push`（在 repo 資料夾）。這次只想更新內容、不想讓某些文章被標「更新」時，加 `--no-mark 代號,代號`。
- 推完用瀏覽器打開 https://docs.moonland.ai/ 的改過的文章確認（可能要重新整理一次才會拿到新內容）。有「[待推送]」待辦的，那些文章也要看。
- 推成功後，把「[待推送]」待辦標成完成（`status: 'done'`，`note` 後面加「（YYYY-MM-DD 已推 Github版）」）並存檔。
- **使用者沒說推，就不要推。** 不推的話「[待推送]」待辦留著，下次再處理。Github版不能連到任何公司網域（打包工具會檢查）。

## 不要做的事

- 不要改網站程式（script.js 等）；流程只改內容。真的發現程式問題，另外告訴使用者。
- 不要刪文章；要下架的文章用封存（後台的封存功能），而且先問使用者。
- 不要讀或印出 `.env`。
- 編輯者跑的時候，不要 commit、push、跑 `build-static.js`，也不要改 repo 裡的檔案。
- 使用者要的是待辦時，不要直接去改文章。
