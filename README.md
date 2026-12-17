# moonland.ai 說明中心

網址：https://r-ty-m1.github.io/moonland-docs/

純靜態網站，不需要安裝或建置。接手維護請先讀 [`docs/MAINTENANCE.md`](docs/MAINTENANCE.md)；編輯者的操作說明在編輯後台的「使用說明」分頁。要放到 moonland.ai 網域的靜態版怎麼打包、更新，見 [`docs/STATIC.md`](docs/STATIC.md)。推到 `main` 後，GitHub Pages 約 1～2 分鐘自動更新。

所有圖片、影片、音訊都放在網站自己的 `assets/media/`，不再依賴 Notion。

## 檔案結構

| 檔案 | 內容 |
| --- | --- |
| `index.html` | 頁面骨架，並依序載入下面的檔案 |
| `style.css` | 配色、字體與排版。最上方 `:root` 是深色配色，下面兩段是淺色配色。字級一律用 `rem`，右上角「字體大小」才能整站一起放大 |
| `data/sections.js` | 左側目錄與分類結構（`window.SECTIONS`） |
| `markup.js` | 說明中心和編輯後台共用：圖示、`T()`、文章標記語法轉成畫面 |
| `script.js` | 說明中心的顯示、搜尋、明暗模式、字體大小、首頁卡片縮圖、小黑貓「吉吉」等功能 |
| `model.js` | 編輯後台和伺服器共用：兩種內容格式互相轉換、檢查缺圖與壞連結、決定上傳圖片的區域資料夾 |
| `survey.js` | 說明中心、編輯後台和伺服器共用：小黑貓「吉吉」的訪客問卷題目、「你想做什麼？」選單、依答案推薦哪些文章 |
| `data/*.js` | 所有文章內容，依分類分檔 |
| `config.js` | 網站設定：回饋要存進 Google 試算表時填 Apps Script 網址 |
| `google-apps-script/` | 存回饋到 Google 試算表的程式與設定步驟 |
| `data/media.js` | 媒體編號 → 檔名與寬高比的對照表 |
| `assets/media/` | 所有圖片（WebP）、影片（MP4）、音訊（MP3），依區域分資料夾（見下方「圖片與影片」） |
| `data/snippets.js` | 多篇文章共用的長段落（例如歌詞） |
| `data/drafts.js` | 還沒公開的草稿（`window.DRAFTS`）。只有編輯後台載入，說明中心看不到；格式和文章一樣，另外用 `in`、`after` 指定位置 |
| `assets/` | logo（深色、淺色版）與網站圖示 |
| `server/` | 公司內部部署用的小型伺服器（`server.js`：檔案、回饋、問卷、閱讀流量；`editor.js`：編輯後台的公司帳號登入、內容存放、上傳、備份；`views.js`：閱讀流量的紀錄與統計；`board.js`：編輯後台的布告欄；`owners.json`：主管理員的員工編號）與自動測試 `test.js`（GitHub Pages 用不到） |
| `admin.html`、`admin.js`、`admin.css` | 回饋後台：統計、各頁回饋、意見列表、匯出 CSV |
| `edit.html`、`edit.js`、`edit.css` | 編輯後台：新增／修改頁面、拖曳排序、找頁面與收合、待辦清單（新增文章／修改文章）與功能許願池、首頁縮圖、訪客問卷統計、封存、上傳圖片、「草稿與封存」、圖庫、版本紀錄、修改紀錄（內容／網站程式）、檢查與備份、編輯者名單、給同事看的「使用說明」。公司網站上是正式版，GitHub Pages 上是示範版 |
| `Dockerfile`、`compose.yaml`、`vibe.yaml`、`.gitea/workflows/ci.yaml` | 部署到 MoonShine 內部環境的設定 |
| `docs/MAINTENANCE.md` | 維護手冊：給網站負責人與平台組，含發布與回復、問題排查、上線前清單 |

完整的 Starlight 版本保留在 `starlight` 分支。

## 新增或修改文章

> **公司網站上線後，文章改在編輯後台修改，不要改 `data/*.js`。** 伺服器第一次啟動時把 `data/*.js` 複製一份存起來，之後說明中心只讀伺服器存的內容（見下方〈編輯後台〉）。下面是預覽版（GitHub Pages）的改法。

1. 在對應的 `data/*.js` 新增一篇：

```js
'文章代號': {
  t: '文章標題',
  d: '一句話摘要，會出現在分類頁與搜尋結果',
  level: '新手',        // 新手／進階／團隊（選填）
  minutes: 3,           // 預估閱讀分鐘數（選填）
  models: ['FLUX.2'],   // 適用模型（選填）
  tool: '交談',         // 使用的工具（選填）
  src: 'Notion 頁面 ID', // 原文出處（選填）
  body: `
（文章內容，寫法見下方）
`},
```

2. 在 `data/sections.js` 的 `SECTIONS` 把 `['文章代號', '目錄上顯示的名稱']` 加到想放的分類。

## 英文版

2026-11-23 加回（2026-10-30 曾移除，舊版在 git 標籤 `english-version`）。預設中文，右上角「EN」切換（手機也在右上角），網址加 `?lang=en` 直接開英文，選擇記在 `localStorage ml-lang`。

- **名稱照 moonland.ai 本站英文版**：Credit／Credits、Gem／Gems（中文也寫 Credit、Gem，不寫點數、登月幣）、交談 Chat、主題 Topics（2026-11-25 前叫實驗室 Lab）、剪輯 Montages、藍圖 Blueprints、社群藝廊 Gallery…。對照表在 `data/en/terms.json`（更新方法見 `tools/moonland-terms.js` 開頭：在瀏覽器打開本站、貼到主控台執行）。`server/test.js` 會擋下英文裡的舊說法（Points、Coins、Moon Coins）。
- **介面文字**：程式裡的中文包 `T()`，英文對照在 `data/en/ui.js`（`UI_EN`，查不到就顯示中文）。
- **文章的英文**：存在編輯後台每頁的「English」（`content.json` 頁面的 `en: { t, n, d, body, draft, src }`；大分類 `sections[].en`、小標 `groups[].en`）。說明中心只顯示公開的英文（`content.js` 的 `ARTICLES_EN`），還沒有英文或英文是草稿的頁面顯示中文並提示。
- **英文待更新**：`en.src` 是翻譯時中文的簽章（`model.js` 的 `zhSig`），中文之後改過就和現在不同，後台標「EN 待更新」；改好英文時勾「英文已經對照目前的中文更新好了」再存。
- **程式附的翻譯**：`data/en/*.js`（`EN_SEED`，不對外提供）。伺服器啟動時把還沒有英文的頁面匯入成英文草稿（`server/editor.js` 的 `importEnSeed`），已經有英文的不覆蓋。

## 文章標記語法

| 寫法 | 效果 |
| --- | --- |
| `## 標題`、`### 小標` | 標題；`## 標題 {#h-代號}` 可指定錨點 |
| 空一行 | 分段 |
| `- 項目`、`1. 項目` | 項目清單、編號清單 |
| `**粗體**` | 粗體 |
| `{{最常用}}` | 小標誌（10 個字以內），例如標示公司內最常用的模型 |
| `[文字](#文章代號)` | 連到其他文章；`[文字](#h-代號)` 跳到本頁錨點；`https://` 開頭會開新分頁 |
| `> 提示詞` | 可一鍵複製的提示詞框，連續多行會合成一個框 |
| `\| 欄 \| 欄 \|` | 表格，第一列是標題 |
| `[i 123 說明]` | 圖片（數字是 media.js 的編號，說明可省略） |
| `[v 123 說明]`、`[a 123 說明]` | 影片、音訊 |
| `[3d 123 說明]` | 3D 模型（.glb）：先顯示「點一下載入」按鈕，點了才下載，讀者可以拖曳旋轉、縮放。寬高比照 `data/media.js` 寫的比例 |
| `:::compare` … `:::` | 前後比較（拖曳分隔線）：前兩行寫 `[i 編號 Before]`、`[i 編號 After]`（左＝修改前、右＝修改後），可再用 `?? Prompt(After)` 加一段可展開的提示詞；框的比例跟左圖一樣，也可寫 `:::compare 3:4` |
| `[yt 網址 說明]` | YouTube 影片：先顯示縮圖，點了才載入播放器在文章裡播放。一般影片、Shorts（直式）、直播回放的網址都可以，`t=90` 會從第 90 秒開始 |
| `[embed 網址 說明]` | 嵌入其他網頁（目前沒有文章使用） |
| `:::tip 標題` … `:::` | 綠色提示框；`:::warn` 黃色警告；`:::note` 灰色說明 |
| `:::steps` … `:::` | 編號步驟，每一步用 `@ 步驟標題` 開頭 |
| `:::row` … `:::` | 並排，每一欄用一行 `\|\|\|` 隔開 |
| `:::details 標題` … `:::` | 可展開的段落（適合長提示詞、歌詞） |
| `:::faq` … `:::` | 常見問題，每題用 `?? 問題` 開頭 |

容器可以互相包，例如步驟裡放並排圖片。

前後比較的例子（圖片和網站其他圖片一樣放在 `assets/media/`，不需要外部服務或上傳權限）：

```
:::compare
[i 585 Before]
[i 588 After]
?? Prompt(After)
把燈籠改成南瓜燈
:::
```

## 圖片與影片

### 3D 模型（.glb）

- 檔案放法和圖片一樣（例如 `assets/media/models/m-3d-01.glb`），在 `data/media.js` 加一行 `["models/m-3d-01.glb", 1.5]`，文章寫 `[3d 編號]`。
- 每個檔案盡量在 **10 MB 以內**（Pixal3D 用「高相容」或 2K 材質匯出）。不要用 Draco／KTX2 壓縮的 GLB：解壓程式要從 Google 網站下載，公司內部網路可能連不到。
- 檢視程式是 Google 的 model-viewer 4.4.0（Apache-2.0），檔案在 `assets/vendor/model-viewer.min.js`，只有讀者點了按鈕才會載入。更新版本時，從 `https://cdn.jsdelivr.net/npm/@google/model-viewer@<版本>/dist/model-viewer.min.js` 下載換掉即可。
- 編輯後台可以上傳圖片、影片（MP4）和音訊（MP3），3D 檔還不行，要由平台組放進網站檔案。

### 分類與命名規則

文章裡一律用**編號**引用（`[i 123]`），編號一旦用了就不要改。檔案依網站區域放在 `assets/media/` 的資料夾裡，檔名是「文章代號-序號」：

```
assets/media/<區域資料夾>/<文章代號>-<序號>.<副檔名>
例：assets/media/image/img-basics-03.webp　→　「圖片生成」區、img-basics 這篇的第 3 張
```

| 資料夾 | 區域 |
| --- | --- |
| `start` | 開始使用 |
| `chat` | 交談 |
| `image` | 圖片生成 |
| `video` | 影片生成 |
| `lab` | 主題（舊稱實驗室） |
| `recipes` | 應用範例 |
| `models` | 模型指南 |
| `team` | 團隊管理 |
| `support` | 支援 |
| `unused` | 暫時沒有文章用到的檔案 |

- 檔名只用英文小寫、數字和 `-`，不用空白和中文。
- 序號兩位數（01、02…），新圖接在那篇目前最大的序號後面；之後調整文章順序不必改檔名。
- 圖片轉成 WebP、寬度不超過 1600px；影片用 H.264 的 MP4，最長邊不超過 1280px；音訊用 MP3。
- 找圖：編輯後台的「圖庫」可以依區域、類型篩選，用編號、檔名、頁面、段落標題或圖片說明搜尋；插入圖片和前後比較的對話框也能直接「從圖庫挑選」。
- 正式版的編輯後台上傳圖片時，會依這個規則自動命名、自動給編號。

### 手動新增一張圖

1. 依上面的規則命名，例如 `image/img-basics-12.webp`，放進 `assets/media/image/`。
2. 在 `data/media.js` 用一個沒用過的編號加一筆：`600:["image/img-basics-12.webp",1.5]`，第二個數字是寬 ÷ 高，讓圖片載入前先保留位置，頁內跳轉才不會跑掉。
3. 文章裡寫 `[i 600 說明文字]`。

`node server/test.js` 會檢查每個文章引用的編號都有對照、檔案都存在、檔名符合命名規則，而且資料夾裡沒有對照表以外的檔案。

## 發布更新時

`index.html`、`admin.html`、`edit.html` 引用的 css、js 檔名後面有版本號（例如 `script.js?v=20261201c`）。每次更新內容後把版本號改掉，GitHub Pages 的訪客才會抓到新版，而不是用快取的舊檔。

## 回饋與後台

文章底部「這篇有幫助嗎？」和「意見回饋」頁（`#feedback`）的資料：

1. **公司網站**：一律先送到網站伺服器（`server/server.js` 的 `/api/feedback`），存成 `DATA_DIR`（預設 `.data/`）裡的 `feedback.jsonl`。`config.js` 的 `googleScriptUrl` 有填網址時，伺服器再轉存到公司 Google 帳號的試算表（設定步驟見 [`google-apps-script/README.md`](google-apps-script/README.md)）。
2. **GitHub Pages 預覽版**（沒有伺服器）：有填 Google 網址就直接送到試算表；沒填就進預覽模式，見下方。

回饋後台標示「英文版」的回饋，是讀者在英文版送出的（頁面名稱一律存中文）。

- 後台在 `admin.html`（只有中文）。有 Google 試算表時讀試算表，密碼是 Apps Script 指令碼屬性 `ADMIN_TOKEN`，也可以直接打開試算表看。沒有試算表時讀伺服器：伺服器設了環境變數 `ADMIN_TOKEN` 就用它；沒設時只有在伺服器那台電腦本機（127.0.0.1）打開才看得到。
- **GitHub Pages 預覽版沒有伺服器**：回饋改存在送出者自己的瀏覽器，後台顯示示範資料加上這台電腦送出的回饋，方便展示流程，但收不到別人的回饋。
- 在自己電腦試真的流程：`node server/server.js`，打開 http://localhost:8080 送幾則，再開 http://localhost:8080/admin.html。

部署到公司內部時不用管這個版本號：`server/server.js` 啟動時會自動換成檔案內容的雜湊。

## 編輯後台

網址是說明中心後面加 `edit.html`。同一份程式，依有沒有伺服器分成兩種：伺服器回應 `/api/me` 就是正式版，否則是示範版。

### 正式版（公司網站）

- **公司帳號登入**：`vibe.yaml` 的 `auth.mode: oidc`，網站自己當 OIDC client（`server/editor.js`，授權碼流程＋PKCE，請求 `employee_number`）。平台部署時自動注入 `OIDC_ISSUER`、`OIDC_CLIENT_ID`、`OIDC_CLIENT_SECRET`。只有編輯後台要登入，說明中心照常不用。登出只登出本站，公司帳號維持登入。
- **誰能編輯**：`server/owners.json` 的員工編號永遠是主管理員（不能在後台移除，改了要重新部署）；其他人由主管理員在「編輯者名單」新增。權限判斷都在伺服器。
- **內容存在伺服器**：`DATA_DIR`（部署時是 `/app/storage`，`vibe.yaml` 的 persistence）裡的 `content.json`。第一次啟動時從 `data/*.js` 複製；之後說明中心讀伺服器產生的 `/content.js`（`index.html` 裡 `<!-- content -->` 那段會被換掉），存檔後立刻生效。
- **上傳圖片與影片**：圖片由瀏覽器先縮到 1600px 寬、轉成 WebP，再經伺服器存檔；影片（MP4、90 MB 以內）由瀏覽器拿伺服器簽好的網址直接傳到物件儲存，不經過網站；音訊（MP3、20 MB 以內）和圖片一樣經伺服器存檔。伺服器依命名規則取檔名（`區域/文章代號-序號.副檔名`）、給新編號，網址和程式附的檔案一樣是 `assets/media/...`。
  - 存在哪裡：平台有提供物件儲存（`vibe.yaml` 的 `storage: s3`，程式在 `server/s3.js`，只用 Node 內建模組）時存在 S3 的 `media/<區域>/<檔名>`，讀取時伺服器轉址到簽好的網址；沒有 S3 設定時（本機直接跑）圖片存在 `DATA_DIR/media/`，不能傳影片。
  - 程式附的媒體（`assets/media/`，約 220 MB）維持放在程式裡：GitHub Pages 預覽版要用，而且不會被後台改動。
- **草稿**：頁面勾選「草稿，先不公開」就只在後台看得到（`draft: true`，`model.js` 的 `toSite` 會跳過），全部列在「草稿與封存」分頁。公開的頁面連到草稿，儲存時會提醒。
- **封存與刪除**：頁面上只有封存鈕，從目錄拿下來放進 `content.json` 的 `archive`（記得原本位置，最多 500 筆、不自動清）。在「草稿與封存」可以勾選多篇放回目錄或刪除；刪除移到 `trash`，保留 30 天後伺服器自動清掉（`server/editor.js` 的 `TRASH_DAYS`），期間可以還原回封存。
- **網站程式的修改紀錄**：`server/changelog.json`，顯示在後台「修改紀錄 › 網站程式修改」。**每次改程式就在最前面加一筆**（`date`、白話的 `text`，`commit` 可留空）；`server/test.js` 會檢查格式與日期由新到舊。
- **待辦清單**：`content.json` 的 `todos` 分兩種：`kind: 'edit'` 是「修改文章」（`page` 是要改的頁面，頁面列表會顯示「待修改」，編輯那頁時上方列出），沒有 `kind` 的是「新增文章」。`wishes` 是功能許願池。
- **首頁縮圖**：首頁卡片的圖。預設值在 `markup.js` 的 `HOME_THUMBS`（頁面代號 → 圖片編號）；後台在那幾頁的「首頁縮圖」填了編號就存在頁面的 `thumb`，優先使用。
- **訪客問卷（吉吉）**：說明中心右下角的小黑貓，第一次來的訪客會被問幾題匿名問卷，答案 POST 到 `/api/survey`，存在 `DATA_DIR/survey.jsonl`（只存答案、時間與瀏覽器隨機代號，不存 IP）。後台「訪客問卷」分頁讀 `/api/editor/survey` 看統計、下載 CSV。題目與推薦規則在 `survey.js`；**選項的代號存進資料，改文字可以，改代號會讓舊統計對不起來**。
- **布告欄**：編輯後台「布告欄」分頁，主管理員發公告（置頂，也顯示在「頁面」上方），大家發起討論、回覆。存在 `DATA_DIR/board.json`（`server/board.js`），和 `content.json` 分開，發文不會和別人存文章互相衝突；備份檔會一起帶著。
- **閱讀流量**：說明中心（`script.js` 第 8 段）在讀者換頁、切走分頁或關掉時用 `sendBeacon` 送一筆到 `/api/view`：頁面、看了幾秒（停留不到 3 秒不記）、捲到多深、來源（平台、Google、吉吉、站內搜尋…），搜尋找不到結果時也記下關鍵字。存在 `DATA_DIR/views/年-月.jsonl`，保存 13 個月；不存 IP 和瀏覽器資訊，搜尋引擎機器人不記。回饋後台「閱讀流量」（`admin.html#views`）讀 `/api/views`，用編輯後台登入（或回饋後台密碼）才看得到。登入過編輯後台的瀏覽器（`localStorage ml-staff`）會標成編輯者，預設不算。
- **儲存前檢查**：儲存單頁時檢查缺圖與壞連結（`model.js`），「檢查與備份」分頁可以檢查全站。
- **兩人同時修改**：每次存檔都帶版本號，版本不對伺服器回 409，後台會載入最新內容、請使用者再做一次（正在編輯的文字會保留）。
- **備份**：「檢查與備份」分頁下載整個網站（內容＋上傳的圖片）的 JSON 檔；主管理員可以用它還原。persistence 不是備份。
- **本機試正式版**：`DEV_LOGIN=1 EDITOR_OWNERS=T0001 node server/server.js`，打開 http://localhost:8080/edit.html，用員工編號 T0001 登入（假登入，有 OIDC 設定時自動關閉）。內容存在 `.data/`，刪掉就回到 `data/*.js` 的內容。

### 示範版（GitHub Pages）

給主管看編輯流程用。

- **登入是模擬的**：選一個身分登入（主管理員、編輯者、沒有權限的同事），看不同權限會看到什麼。
- **修改不會生效**：所有修改只存在這台電腦的瀏覽器（localStorage `ml-editor-demo`），說明中心的內容完全不受影響。頁面上方的「清除示範資料」可以回到說明中心目前的內容。
- 第一次打開時，從 `data/*.js` 與 `data/sections.js` 複製一份內容來編輯；預覽用 `markup.js`，和說明中心長得一樣。
- 上傳的圖片會縮到 1600px 寬、轉成 WebP，示範版存在瀏覽器裡（容量有限，大約只放得下十幾張截圖）。

## 部署到公司內部

- 本機測試：`docker compose up --build`，打開 http://localhost:8080
- 測試：`node server/test.js`（不需要安裝任何套件）
- 說明中心不需要登入、網址對外公開；只有編輯後台要公司帳號登入（`vibe.yaml` 的 `auth.mode: oidc`）。
- 內容、上傳檔案的對照表、回饋存在 persistence 磁碟（`vibe.yaml` 的 `mount_path: /app/storage`，`Dockerfile` 的 `DATA_DIR`）。不能掛在 `/app/data`，那是程式附的文章資料夾。上傳的圖片與影片存在平台的物件儲存（`storage: s3`）。
- 本機用 `docker compose up --build` 時會一起啟動本機的 Silo（S3），Console 在 http://localhost:9001（帳號 localroot）。
- 推到公司 Gitea 的預設分支後，CI 會自動測試、建置並部署。
