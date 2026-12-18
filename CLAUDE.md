# moonland.ai 說明中心

moonland.ai（AI 生成平台）的使用手冊網站，由 Notion 手冊改寫而成。純靜態網站，不需要建置或安裝套件。

- 預覽網址：https://r-ty-m1.github.io/moonland-docs/ （GitHub Pages，`main` 分支推上去約 1～2 分鐘更新）
- Starlight 版本保留在 `starlight` 分支，已不使用
- 完整的檔案結構、文章標記語法、新增媒體步驟都在 `README.md`，改內容前先讀它

## 工作方式

- **用正體中文回覆。** 提示詞本身（例如影片生成提示詞）維持英文。
- 使用者不熟悉程式與部署，解釋時用白話，避免未解釋的術語。
- 改完直接推到 `main`，不用每次詢問。
- **改了程式就在 `server/changelog.json` 最前面加一筆白話說明**（後台「修改紀錄 › 網站程式修改」顯示，2026-11-19 使用者要求）；只改內容不用加。
- **推到 gitea 後要確認部署成功**（`runtime_secrets.py status . --commit HEAD --wait 900`）：公司 CI 會跑 `server/test.js`，失敗就不會部署，公司網站停在舊版（2026-11-24 曾因此讓兩次修改沒上線）。公司 CI 是 **UTC 時區**，測試裡跟日期時間有關的要固定時區（體驗帳號那段用 `process.env.TZ = 'Asia/Taipei'`）。
- 推送前跑 `node server/test.js`（檢查每篇文章引用的媒體都有對照、檔案都在，伺服器運作正常）。
- **改了 css 或 js 就換版本號**：`index.html` 裡 `?v=` 後面的數字（例如 `20261110c`；`edit.html`、`admin.html` 也要一起換），並同步 `README.md` 的範例。否則 GitHub Pages 的訪客會讀到瀏覽器快取的舊檔。公司內部部署不受影響，伺服器會自動用檔案雜湊。
- 驗證要實際看：用 Playwright 開頁面截圖、逐頁檢查，不要只看程式碼。手機寬度至少測 360 和 390，並測三種字體大小。

## 架構重點

- `data/sections.js`：`SECTIONS` 決定左側目錄與分類。`markup.js`：圖示、`T()`、文章標記語法 → HTML（說明中心與編輯後台共用，要在 `script.js`／`edit.js` 之前載入）。`script.js`：搜尋、明暗模式、字體大小、側欄等說明中心功能。
- `data/*.js`：文章內容，每篇是 `window.ARTICLES` 裡的一個物件，內文用自訂標記語法寫（見 README）。多篇共用的長段落放 `data/snippets.js`。
- `data/media.js`：媒體編號 → `["檔案路徑", 寬高比]`。檔案在 `assets/media/<區域資料夾>/<文章代號>-<序號>.<副檔名>`（區域：start chat image video lab recipes models team support unused；2026-10-30 整理，規則見 README「圖片與影片」，`server/test.js` 會檢查）。圖片 WebP、影片 H.264 MP4、音訊 MP3。文章用編號引用，編號不改，搬檔只改路徑。文章裡用 `[i 編號]`、`[v 編號]`、`[a 編號]` 引用。新增媒體時用沒用過的編號，並寫對寬高比，這樣圖片載入前就先保留位置，頁內跳轉才不會跑掉。
- **瀏覽器相容**（2026-11-24 檢查）：說明中心目標是 iOS 12／Safari 12、Android Chrome 73、桌機 Chrome／Edge 80、Firefox 78 以上（不支援 IE）。不要用 `?.`、`??`、`replaceAll`、`.at()`、regex 後顧 `(?<=`（舊 Safari 會整支程式解析失敗）。`<dialog>` 一律用 `openDialog()`／`closeDialog()`（iOS 15.4 以前沒有 showModal）；`aspect-ratio` 撐高的區塊要在 style.css 最後的 `@supports not (aspect-ratio: 1)` 補 padding；`inset` 前面先寫 top/left。
- **所有字級用 `rem`**，不要寫 `px`，否則右上角「字體大小」（標準 100%、大 115%、特大 130%）放大不到。
- 手機（寬度 620px 以下）表格會改成一列一張卡片，靠每個儲存格的 `data-label`；只有圖片的並排會維持兩欄。
- 連結寫法：`[文字](#文章代號)` 到別的文章，`[文字](#h-錨點)` 跳到本頁段落，`https://` 開新分頁。連結文字可以含方括號（例如 `FLUX.2 [Klein]`）。
- 回饋：「這篇有幫助嗎？」投票與「意見回饋」頁（`VIEWS.feedback`）。瀏覽器一律先 POST 到 `api/feedback`（2026-11-18 起）：伺服器存一份、`config.js` 的 `googleScriptUrl` 有值時轉存 Google Apps Script（`google-apps-script/Code.gs`，存進公司 Google 試算表，body 用 text/plain 避免跨網域預檢）。伺服器回 404/405（GitHub Pages）時，有 Google 網址就直接送過去，沒有就存 localStorage `ml-feedback-preview`。後台 `admin.html` 依同樣順序讀取，讀不到就進預覽模式（示範資料＋本機資料）。回饋類型的代號（stuck／unclear／suggest／other）在 `script.js`、`admin.js`、`server/server.js`、`google-apps-script/Code.gs` 四處要一致。改了 `Code.gs` 要提醒使用者在 Apps Script 重新部署新版本。2026-10-29 使用者還沒建立試算表，`googleScriptUrl` 仍是空的。
- 「聯絡我們」頁下方的寫信表單（2026-11-10）是程式產生的（`script.js` 的 `mailForm`），不在文章內容裡：按「寄出」用 `mailto:` 開啟使用者的郵件程式寄到 support@moonland.ai（使用者選的做法，網站本身不寄信），並顯示可複製的內容作為備案。
- **吉吉與訪客問卷**（2026-11-20 使用者要求）：說明中心右下角的小黑貓「吉吉」（使用者決定的名字與形象，圖是使用者提供的像素黑貓，左右翻轉後轉成向量，放在 `script.js` 的 `CAT_SVG`）。第一次來的訪客自動打開，問身分、AI 經驗與工具、用過 moonland 沒、得知管道、為什麼來（題目由使用者指定，在 `survey.js`），答完推薦文章；之後點吉吉是「你想做什麼？」問答選單（不是 AI，使用者決定先做選單式；真的 AI 助手要公司提供 AI 服務，見對話紀錄）。答案存 `DATA_DIR/survey.jsonl`，後台「訪客問卷」看統計。
- **吉吉問卷改成畫面中間的視窗**（2026-11-20 使用者要求「主動明顯出現」）：第一次來的訪客，打招呼、作答、推薦都在畫面中間（後面半透明底），答完或略過就不再出現；之後點右下角吉吉的選單仍是右下角小視窗。
- **閱讀流量**（2026-11-20 使用者要求）：放在回饋後台的「閱讀流量」分頁（使用者指定回饋後台）。不用外部統計服務；記瀏覽、閱讀時間、捲動深度、來源、搜尋找不到的字；編輯者自己看的預設不算。正式站沒有設 `ADMIN_TOKEN`（回饋存在 Google 試算表），所以閱讀流量改用編輯後台的公司帳號登入來看。
- **布告欄**（2026-11-20 使用者要求）：編輯後台「布告欄」，主管理員的公告置頂且顯示在頁面列表上方，大家討論文章缺什麼、可以調整什麼。
- **新編輯器（Notion 式）暫停中**：半成品在本機分支 `editor-rich`（沒有推上去），使用者說暫緩；要繼續時從那個分支接著做（剩下：樣式、瀏覽器實測、試用開關上線）。
- **首頁縮圖**（2026-11-20）：預設值是 AI 依文章圖片挑的（`markup.js` 的 `HOME_THUMBS`），使用者會上線替換不適合的。
- **英文版**（2026-11-23 使用者要求加回；2026-10-30 曾移除，舊版在 git tag `english-version`）：使用者決定翻譯先存成「英文草稿」（同事看過才公開）、預設中文、全部頁面都翻、閱讀流量分語言。切換鍵在所有寬度都放在右上角（2026-11-26 起，手機不再收進目錄）。**功能名稱一律照 moonland.ai 本站英文版**（點數 Points、登月幣 Coins、交談 Chat、主題 Topics、剪輯 Montages、藍圖 Blueprints、素材庫 Library、社群藝廊 Gallery，對照表 `data/en/terms.json`），不要再用 credits、Moon Coins（測試會擋）。設計見 README〈英文版〉。
- **2026-11-25**：使用者要求英文「由 AI 檢查確認後直接發布，不再存英文草稿」，59 頁英文已公開（後台版本 185）。moonland.ai 同日把「實驗室」改名「主題」（英文 Topics）、移除「合併影片」改用「剪輯」，網站已跟著改；藍圖、剪輯、Vibe API 三篇介紹在草稿箱（缺截圖，待同事補）。`data/*.js` 只是初始內容，還寫著實驗室，不影響網站。

- 編輯後台 `edit.html`（2026-11-02 起有正式版）：同一份程式，伺服器回應 `/api/me` 就是正式版，否則（GitHub Pages）是示範版（模擬登入、存在 localStorage `ml-editor-demo`，給主管審核用）。正式版：公司帳號登入（`server/editor.js` 自己做 OIDC＋PKCE，請求 `employee_number`；本機用 `DEV_LOGIN=1` 假登入）、`server/owners.json` 是固定主管理員、其他編輯者存伺服器名單；內容存 `DATA_DIR/content.json`（第一次啟動從 `data/*.js` 複製，**之後 `data/*.js` 只是初始內容，改它不會影響公司網站**），說明中心讀伺服器產生的 `/content.js`（`index.html`／`edit.html` 的 `<!-- content -->` 區塊會被換掉）；上傳圖片存 `DATA_DIR/media/`，伺服器依命名規則命名、給編號；存檔帶版本號，衝突回 409；「檢查與備份」分頁可下載／還原備份；草稿（`draft: true`）只在後台「草稿箱」看得到，`toSite` 會跳過，初始草稿在 `data/drafts.js`（index.html 不載入、伺服器不對外提供）。內容格式轉換與檢查在 `model.js`（瀏覽器與伺服器共用）。`server/test.js` 會用假登入和模擬的 Authentik 測完整流程。

## 部署到公司內部（2026-11-18 第一次部署成功）

網站要放到公司內部的 Gitea 自動部署，部署設定都已備好：`Dockerfile`、`compose.yaml`、`vibe.yaml`、`.gitea/workflows/ci.yaml`、`server/server.js`（無相依套件的靜態伺服器）。

- 說明中心不用登入、網址對外公開；編輯後台要公司帳號登入（`vibe.yaml` 的 `auth.mode: oidc`、`callback_path: /api/auth/callback/authentik`）。內容、上傳、回饋存在 persistence（`mount_path: /app/storage`，Dockerfile 的 `DATA_DIR`；不能用 `/app/data`，那是程式附的文章資料夾）。後台上傳的圖片與影片存物件儲存（2026-11-18 使用者要求，`vibe.yaml` 的 `storage: s3`，`server/s3.js` 自己實作 SigV4、不裝 SDK，簽章用 AWS 官方範例釘在 `server/test.js`）：圖片經伺服器 PUT、影片由瀏覽器拿預簽網址直接 PUT（單次、上限 90 MB，避開 Cloudflare 100 MB）、`/video/start` 先保留檔名、`/video/finish` HEAD 確認後才給編號；讀取時 302 到簽章時間取整到小時的預簽網址。沒有 `S3_*` 時圖片退回 `DATA_DIR/media`、影片回 503。程式附的 `assets/media/` 不搬。本機 `compose.yaml` 已併入 mason 的本機 Silo；Docker Desktop 在使用者電腦 2026-11-18 起不來，還沒用真的 Silo 測過。
- 回饋後台：使用者選用公司 Google 試算表（2026-11-18），後台讀試算表、密碼是 Apps Script 指令碼屬性 `ADMIN_TOKEN`。伺服器端的 `ADMIN_TOKEN` 沒有宣告在 `vibe.yaml`，所以沒設試算表時正式站的後台讀不到伺服器上的回饋。
- `ci.yaml` 由公司範本產生，不要手動改；要更新用 mason 的 containerize skill（`ci_template.py`），`deploy-site` 部署前會自動更新。2026-11-18 檢查是 `outdated`（舊的 vibe-deploy 範本），第一次部署時更新。
- 部署流程用 mason plugin（取代 vibe-deploy，原始碼 `U:\_研發\tznung\mason`，使用者已安裝）：assess-readiness → containerize → deploy-site；推送權限用 gitea-access。推送需要用使用者的公司帳號，所以要在使用者自己的電腦上做。工作用的 clone 在共用槽 `U:\_研發\tznung\moonland-docs\repo`（2026-11-25 從 `F:\RD\Moonland\moonland-docs` 搬來，F 槽的舊資料夾留著當備份，不要再在那裡改）。網站不需要 `.env`（2026-11-25 拿掉 Zulip 通知）。
- 2026-11-18 使用者決定：網址 `https://moonland-docs-vibe.moonshine-studio.net`（應用名稱 moonland-docs）、說明中心對外公開、登入沿用公司 SSO 不加「登出公司帳號」、上傳的圖片與影片改存 S3、正式站讓搜尋引擎收錄、主管理員是使用者本人（員編 20261004，`server/owners.json`）。`config.js` 已填 Google Apps Script 網址，但 2026-11-18 從公司網路打開回 403，要請使用者把部署的「誰可以存取」設成「任何人」。測試用環境變數 `GOOGLE_SCRIPT_URL=""` 關掉轉存。
- **Zulip 通知已拿掉**（2026-11-25 使用者要求，準備把資料夾移到共用槽）：`server/notify.js` 刪除、`vibe.yaml` 不再有 `environment.required`，網站不需要 `.env`。平台上之前送上去的四個值留著不影響。
- 容器映像已由公司 CI 建置並通過健康檢查（2026-11-18）。使用者電腦的 Docker Desktop 引擎回 500、起不來，本機的 compose（含 Silo）還沒跑過；真的 Silo 上傳要在正式站實測。
- 2026-11-18 第一次部署成功（commit `56ff68b`，用 mason deploy-site）。工作 clone 有兩個 remote：`origin` 是 GitHub（預覽版），`gitea` 是公司 Gitea `ufst47/moonland-docs`（推 `main` 就會部署）。改完兩邊都推，保持同步。
- 使用者的電腦擋外部連線（Google、chat、自己的正式網址都連不到），不要從這台驗證外部網址；請使用者用手機或別的網路確認。

## 靜態版（moonland.ai 網域，2026-11-23）

- 使用者與工程師決定：公司網站（編輯後台）照舊；網站負責人用 `tools/build-static.js` 把已公開內容包成純靜態網站，推到另一個 GitHub repo（`moonland-docs-site`，輸出在 repo 旁的 `../moonland-docs-site`），工程師從那裡放上 moonland.ai。拔掉 3D、影片音樂重壓（快取在 `../static-cache`）。
- **靜態版不能連公司網域**（使用者 2026-11-23：換到 moonland.ai 就是為了讓外部沒有任何方式連進公司）。`config.js` 的 `noServer`（打包時設 true）：回饋與吉吉問卷只送 Google Apps Script（問卷存試算表「問卷」分頁，`Code.gs` 的 `SURVEY` 要和 `survey.js` 一致，測試會比對）、閱讀流量不記；公司網站不開放跨網域（曾短暫開過 CORS，已拿掉）。打包程式會檢查成品裡有沒有公司網址，有就停止。
- 之後放上 moonland.ai 不再用 mason 部署；公司網站本身仍用 mason。詳細見 `docs/STATIC.md`。
- 2026-11-24 上線 https://docs.moonland.ai；靜態版 repo 改到公司 GitHub 組織 `MoonShineVFX/moonland-docs-site`（私人，使用者是 outside collaborator），輸出資料夾 origin 已改。教學 PDF 在 `U:\_研發\tznung\moonland-docs\`（「推送到 GitHub 教學.pdf」是 2026-11-25 的新版，「網站更新教學.pdf」是 11-24 的舊版、路徑還是 F 槽）。
- **體驗帳號專區**（2026-11-24 使用者要求）：`#trial` 頁（`script.js` 的 `VIEWS.trial`），學員輸入課程代號領一組一次性體驗帳號（沒有密碼，代碼就是帳號；重複登入會踢掉前一人，所以絕不能重複發）。帳號放在**獨立**的「體驗帳號」Google 試算表（使用者不要和回饋混在一起），程式 `trial-apps-script/Code.gs`（每梯次一個分頁、貼上自動整理、分頁名依日期與單位自動改、每天凌晨刪除過期分頁），`config.js` 的 `trialScriptUrl` 有值才顯示。主站自動填帳號使用者決定先不做（只有複製＋前往登入）。
- **體驗帳號申請表單與課程時間**（2026-12-16 使用者要求）：經銷商的 Google 表單回覆連到體驗帳號試算表，`onFormResponse` 自動建立梯次分頁（照題目名稱認欄位），帳號由管理員手動貼。發放時間＝課程起訖（E3、E4，留空照使用起訖），課程結束後新的人領不到，領過的人到使用結束前還看得到；分頁刪掉後靠「紀錄」分頁繼續回「課程已結束」。表單題目「課程對象」改名為「授課/使用單位」（兩種都認）。貼好帳號後按分頁上的「寄出課程代號」（`sendCourseMail`）寄代號與領取方式給申請人（E6），信的文字在 `courseMail`，不寄帳號本身；第一行的 `getUi()` 不能移走（領取頁的人可以呼叫到沒有底線結尾的函式，這行讓他們寄不了信）。

## 維護手冊

- 上線到公司網站後**不再用 AI 維護**（使用者 2026-10-30），由同事用編輯後台、平台組工程師處理程式。所以上線前要做到不靠 AI 也能維護。
- `docs/MAINTENANCE.md`：給網站負責人與平台組（發布與回復、測試訊息、排查、上線前清單）。改了架構、部署、回饋或編輯後台時要同步更新，清單做完就打勾。
- 編輯後台「使用說明」分頁（`edit.js` 的 `viewHelp`）：給編輯者。後台功能改了要同步改說明。

## 已知待辦與注意事項

- **文章標頭圖示**（2026-12-04 使用者要求）：圖示在 `markup.js` 的 `ICONS`（Tabler 線條風格），可選的清單是 `edit.js` 的 `ICON_CHOICES`；頁面的 `icon` 會經 `model.js` 的 `toSite` 帶進 `ARTICLES`，`script.js` 的 `articleView` 有圖示就用 `.cat-head` 顯示在標題左邊（分類裡的文章選填，直接列在目錄上的文章用目錄圖示）。新增圖示要兩個地方都加。

- **點數／登月幣的名稱**（2026-12-07 使用者決定）：moonland.ai 12/6 把點數改名 Credit、登月幣改名 Gem（中文介面也直接寫英文字）。說明中心跟著改（同日使用者再決定**中文版也改**）：中文寫「Credit」「Gem」（不加 s，前後和中文之間空一格，例如「Credit 圖片模型」「每張大約 2 Gem」），英文寫 Credits／Gems（當形容詞用單數：Credit models、Gem image models）。「AI 助理額度」的「2 點」不是 Credit，不要改。常見問題「Credit 與帳號」第一題說明以前的「點數」「登月幣」就是 Credit／Gem、舊紀錄顯示舊名稱（使用者同意放這一句）；除了這一題，中文不要再寫點數、登月幣（`server/test.js` 會擋程式附的文字）。
- **Github版的「新」「更新」標記**（2026-12-04 使用者要求）：`build-static.js` 的 `pushMarks` 拿輸出資料夾 git HEAD 的 `content.js`（＝上一次推送）跟這次比，寫成 `window.PUSH_MARKS = {at, zh:{id:'new'|'upd'}, en:{…}}`；`script.js` 的 `markOf`／`markHtml` 顯示在目錄、分類頁列表、文章標題下（分類列有標記的文章時加小圓點）。比的是標題、簡介、內文；文章都沒變就沿用上一批。公司網站沒有 `PUSH_MARKS`，不顯示。
- **會傳送資料的功能收起來了**（2026-12-02 使用者要求，公司網站設定調整）：`config.js` 的 `dataOff: true` 讓「這篇有幫助嗎？」、意見回饋頁、吉吉問卷、領取體驗帳號、閱讀流量都不顯示也不送出（Gitea版與Github版都是）；吉吉的選單找文章照常，「聯絡我們」的寫信表單只開使用者自己的郵件程式、網站不送資料，所以保留。程式與伺服器的 API 都還在，改回 `false` 就恢復。
- **待辦的期限、負責人與通知**（2026-12-07 使用者要求）：todo 多了 `due`、`who`／`whoName`、`whoBy`／`whoByNo`／`whoAt`（誰指派、何時，通知用）、`pings`（備註 @ 到的人）。草稿的負責人與期限記在連到那頁的待辦（`draftTodo`）。通知只在編輯後台裡（右上角鈴鐺、登入時跳出、頁面上方提醒），「看過了」記在瀏覽器的 localStorage（`ml-notif-seen:員工編號`）；沒有寄信或 Zulip。@ 用編輯者名稱比對，名稱長的先比。程式在 `edit.js` 7d。
- **體驗帳號領取時的問題**（2026-12-07）：瀏覽器同時登入多個 Google 帳號時，Apps Script 領取頁常打不開或 `google.script.run` 失敗（Google 的已知問題）。領取頁失敗或 20 秒沒回應會提示改用無痕視窗／手機，並展開「領取時遇到問題？」；說明中心 `#trial` 也有同樣的提示和常見問題（`script.js` 的 `TRIAL_HELP`）。完整教學在 `trial-login`（改名「體驗帳號：領取、登入與使用規範」，分領取、登入與使用、使用規範、常見問題）。
- **體驗帳號改在 Apps Script 自己的網頁領取**（2026-12-02 使用者選的 A 方案）：`trial-apps-script/Code.gs` 的 `doGet` 回傳領取頁（`PAGE_HTML`，按鈕呼叫 `claimFromPage`），`?course=` 帶入代號、`?ping=1` 回 JSON。`dataOff` 時說明中心 `#trial` 只放「前往領取頁」連結（`TRIAL_LINK`），不送資料。領取頁原始檔是 `trial-apps-script/page.html`（樣式照說明中心、含「儲存成圖片」），`node tools/build-trial-page.js` 把它連同 logo、登入說明圖（data: 網址，canvas 才畫得進去）寫進 `Code.gs` 的 `PAGE_HTML`；測試會檢查有沒有同步。公司內網電腦連不到 Google，打不開領取頁（使用者知道，先不做投影對照表）。

- **體驗帳號：無痕模式、換瀏覽器或換裝置可以再領一組**（2026-11-24 使用者要求先記下，暫不處理）。現在只用瀏覽器的 `ml-vid` 認人，Apps Script 拿不到 IP；無痕關掉後原本的帳號也找不回來。討論過的做法：領取時多填姓名或學號，同名拿回同一組、試算表記下誰領了哪組（擋不住故意換名字）。使用者還沒決定，要做時再問欄位名稱。

- **最常用標誌**（2026-11-06）：文章裡寫 `{{最常用}}` 會變成 `.chip.pick` 小標誌（`markup.js` 的 `inline`），放在總覽表的模型名稱與該模型的小標題後；本頁目錄不顯示標誌。依公司內部使用比例：點數圖片 Qwen Image 2.1、點數影片 MiniMax H3、點數建模 Pixal3D、登月幣圖片 GPT Image 2.5 Sunburst、登月幣影片 Seedance 2.5、登月幣建模 Tripo P2.0。
- 點數模型的介紹順序照平台「選擇生成工具」的清單（2026-11-06）。Krea 2 的動物範例圖在 Notion 原稿就是重複的人物圖，網站先只放兩張，等使用者重新生成。

- Notion 之後會關閉。所有媒體已搬進網站，文章不再連 Notion。Notion 原始檔（三個 zip 和 manifest）在使用者電腦的「下載」資料夾，預計搬到 `F:\RD\Moonland\moonland-media` 保存。
- 前後比較（2026-10-30 起）改用網站內建的 `:::compare` 區塊（`markup.js` 的 `compare()`，拖曳程式也在 `markup.js`），圖片編號 585–593（`models/m-image-*`）。原本嵌入的外部工具 `Image_Compare`（使用者另一個 GitHub 公開專案，用 GitHub Token 從瀏覽器上傳圖片）已不再使用，使用者認為不安全；不要再嵌入它。編輯後台有「前後比較」按鈕可插入。
- **登月幣模型**（2026-11-06 使用者確認）：GPT Image、Kling、Seedance、MiniMax H3 Max／Max Turbo、FLUX 3 Image（FLUX.3 Image Klein 才是點數版；MiniMax H3 與 H3 Turbo 是點數版）等用登月幣計費，**不能寫進點數模型的頁面**（點數圖片模型、點數影片模型、模型指南）。2026-11-06 使用者同意：模型介紹都在「學習資源 › 模型指南」，用小標分「先看這篇／點數模型／登月幣模型」；登月幣頁的目錄項目帶標籤「付費」（`script.js` 的 `PAID`，顯示成紫色 `.tag.paid`／`.chip.paid`（`--coin-*` 色票，2026-11-06 使用者要求和平台月亮標籤一致），所在小標也變紫色）；登月幣頁 `credit-image`、`credit-video`、`credit-music`、`credit-3d`（文章在 `data/lab.js`；2026-11-06 由舊的 `credit-music-3d` 拆開，舊網址導到 `credit-3d`。點數模型也分圖片／影片／音樂／3D 四篇，`m-3d` 在 `data/models.js`）放在付費小標下，`credit-tools` 加值登月幣（2026-11-10 由「登月幣怎麼用」改名，只講購買；「一次要花多少」併入 `credits`，方案比較原本在 `pricing`，2026-11-19 使用者要求整頁與右上角「價目表」連結拔掉，舊網址導到 `credits`）放在「開始使用」的「點數與登月幣」後面。創作工具裡不再有登月幣分類。使用者不要放草稿箱，但要補完圖片才推送。模型清單是使用者從平台「選擇生成工具」（篩選月亮圖示）複製的 HTML 整理而來；月亮數字＝每張／每次大約花幾枚登月幣。點數模型的預估點數也照平台清單補在各總覽表。免費帳號每日 1,000 點；登月幣 1 元 = 1 枚、最少 1,000、無期限、每次加值附一年進階權益；價目表 https://moonland.ai/pricing。
- 多圖編輯的張數上限，Notion 原稿有 3 張和 9 張兩種說法，網站目前寫 9 張，待使用者確認。
- 手機上看截圖裡的介面文字會很小，只能點圖放大；若要改善，需要重新截放大局部的圖。
- **3D 模型**（2026-11-06）：文章寫 `[3d 編號]`（.glb），`markup.js` 先放按鈕，點了才載入 `assets/vendor/model-viewer.min.js`（Google model-viewer 4.4.0，放在網站裡、不從外部載入）。編輯後台還不能上傳 3D 檔。使用者會提供 Pixal3D 的 GLB 範例，放進「點數 3D 模型」。
- **YouTube 影片**（2026-12-17）：文章寫 `[yt 網址 說明]`，`markup.js` 先放縮圖，點了才換成播放器。用 `www.youtube.com`，不用 `youtube-nocookie.com`：公司網路會擋（proxy 回 403）。
- 搜尋引擎（2026-11-18 使用者決定）：正式網站可收錄；`index.html` 只在 `*.github.io`（預覽版）用 JS 加 `noindex`；`edit.html`、`admin.html` 一律 `noindex`。
