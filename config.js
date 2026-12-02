// 網站設定（說明中心與後台共用）
// googleScriptUrl：回饋要存進 Google 試算表時，貼上 Apps Script「網頁應用程式」的網址
//   （以 https://script.google.com/macros/s/ 開頭、/exec 結尾，設定步驟見 google-apps-script/README.md）。
//   留空時回饋送到網站自己的伺服器（server/server.js）；兩者都沒有就進預覽模式。
// noServer：true = 沒有伺服器的靜態版（tools/build-static.js 打包時自動改成 true，這裡不用手動改）。
//   靜態版不連公司網域（2026-11-23 使用者要求）：回饋與吉吉問卷只送 Google 試算表，閱讀流量不記。
// trialScriptUrl：「體驗帳號」試算表的 Apps Script 網址（和回饋的試算表分開，步驟見 trial-apps-script/README.md）。
//   填了左側目錄最上面才會出現「領取體驗帳號」，網址是 #trial；留空就不顯示。
// dataOff：true = 會傳送資料的功能全部收起來（2026-12-02 使用者要求，公司網站設定調整）：
//   「這篇有幫助嗎？」、意見回饋頁、吉吉的問卷、領取體驗帳號、閱讀流量都不顯示也不送出；吉吉的「你想做什麼？」找文章照常。
//   程式都保留，改回 false 就恢復。
window.SITE_CONFIG = {
  dataOff: true,
  noServer: false,
  trialScriptUrl: 'https://script.google.com/macros/s/AKfycbxvq7v0uwn2jZXMzt6H9mLpS8aePRU8qYipRu9t3gs6TImiFZl8KQn2UBSGwHz4r2C6/exec',
  googleScriptUrl: 'https://script.google.com/macros/s/AKfycbwDj9cdYci6890hTGUk8vuPi1HBaBej6rTwxqW8jD5VePX_oZCm3bYORbmR7v31SqccpA/exec',
};
