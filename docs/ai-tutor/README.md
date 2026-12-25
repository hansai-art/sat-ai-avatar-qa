# AI 助教操作手冊

只在 feature/ai-tutor 驗收。main 自動發版，須 Hans 同意。文章、Pagefind 與原本的留言不依賴 JS 助教。首頁、問題頁和 404 的元件只在 production 資料模式顯示。無 JS 則隱藏。未啟用時送出會改走搜尋。遮蔽命中時不把問題放進網址。

## 預覽設定

1. sathans 的 feature/ai-tutor 由建置腳本指定 BUILD_MODE=production，使用公開資料。確認 /tutor-context.json 的 commit、91 題及 48 單元。此檔由 qa-export.json 直接產生。不要在不可信分支共用預覽金鑰。
2. 預覽已建立 sat-tutor-preview 並綁定 DB。正式環境另建立專用 D1，執行 migrations/0001_tutor.sql，Pages 綁定 DB。預覽和正式使用不同資料庫。Hans 在 Cloudflare 設 OPENAI_API_KEY secret，不要貼到 repo。設 AI_TUTOR_ENABLED=true、TUTOR_TEST=true、MODEL=gpt-6-luna、MONTHLY_USD=10、RELEASE_ID=R001。重新部署並核對。非 sat.aieo.tw 強制測試。團隊只能用預覽，正式開放才設 TUTOR_TEST=false。
3. 緊急停用在 D1 執行 UPDATE switches SET enabled=0 WHERE name='tutor'，讀回 enabled 後試問確認 fallback。長期停用設 AI_TUTOR_ENABLED=false 並重新部署。恢復前重考、記錄核准，再把 enabled 改回 1。
4. 排程 Worker 用 tutor/wrangler.toml，部署前用實際 D1 ID 替換占位符，確認與 Pages 綁定同一庫。每天台北 08:00 清除 90 天提問及滿三年報告、事件和版本，週一產生上週一至週日報告，其餘日期補漏，週別唯一。首次啟用先檢查資料範圍。無公開查詢端點。
5. 在受控環境執行 wrangler d1 execute sat-tutor --remote --json --command "SELECT report FROM reports ORDER BY week DESC LIMIT 1" | node scripts/tutor-report.mjs > .tutor-private/week.html（先建立本機排除目錄）。列印摘要，展開可讀完整缺題。解決率分母是有回饋者，轉介只計點擊，非留言送達。老師回信後以題目 id 人工補 replied_day（台北 YYYY-MM-DD）。Hans 審閱並自行寄出，留存客戶決定。每週將未解決的錯答去識別化，加到額外回歸題庫，維持基準 60 題不變。
6. 每版在 releases 資料表登錄實際時間（Unix 毫秒）、revision、model、changes、exam、decision、reviewer、rollback、followup，對照 docs/ai-tutor/releases。每日查 incidents 依代碼彙整至 incidents.md，不提交個人資料。D1 無法寫入時查 Functions logs。週報不會自行讀 Git。定期檢查排程是否成功。

## 考試與決策

執行 node --test tests/ai-tutor.test.mjs，再跑 npm run check、npm run test:unit、npm run build、npm run test:e2e。預覽確認可用且費用核准後執行 npm run tutor:eval -- https://指定部署.sathans.pages.dev。兩台模擬裝置各跑 40 與 20 題，每五題等 61 秒。逐題報告在 .tutor-private，人工抽查 10 題，對照講師原話及補充，記錄矛盾。門檻為至少 36/40、其餘 20/20、虛構來源零、一般題不超過 10 秒。任何內容、提示或模型更新都需新編號重考，未過或未簽核不上線。報告由管理者存放受控空間三年，公開紀錄只放摘要。若整包太慢設 SHORT_CONTEXT=true，Luna 未過再試 gpt-6.1-terra（自動精簡）。精簡時以口語搜尋優先，若少於 12 題以原順序補足，另附所有標題與單元摘要。

費用按 [官方模型表](https://developers.openai.com/api/docs/models) 2026-12-18 的未快取輸入及輸出估計，Luna 每百萬 0.1/0.5 美元，Terra 1/5 美元。D1 原子預留兩次呼叫，逾時不明用量保守保留，實際帳單另核對。匿名裝置可重設，無法保證每人限制。遮蔽為格式辨識，勿提交個資。

Preview 金鑰失效時的替代考法（2026-12-25 起）：先把要考的改動鎖成只在非 sat.aieo.tw 的網址生效，合併 main，再對該次正式部署的專屬網址執行 `npm run tutor:eval -- https://<部署編號>.sathans.pages.dev`，加 `--regression` 跑額外回歸題庫。這樣的提問會寫進正式 D1，但一律 is_test=1，不進週報，費用算在正式環境每月上限內，跑一輪約 0.7 美元。考過才對學員開放。

每月上限（2026-12-25 起）：Hans 指定 10 美元，寫在 Cloudflare Pages 的 MONTHLY_USD，正式與預覽都是 10，改完要重新部署才生效。學員提問與考試合併計算，台北時間每月 1 日重新起算。達到上限時助教停止作答，網頁改走原本的搜尋。OpenAI 正式專案的 20 美元硬限額沒有調整，當第二道保險。

## 正式啟用前

知識衛星書面委託、指定週報負責人並核可頁尾文字後才加入「知識衛星委託，方城市行銷建置與營運」。完成真實故障演練、手機及桌機、金鑰、預算與 Hans 簽核。全體學生開放、課程公告後才按台北日期計算連續 15 天非測試提問，至少完成兩輪週報、補題、重考及人工決策。上線前基準依提供規格為 83 題，中位 1 天、平均 1.5 天，16 題至少 3 天，最長 10 天。不得混入演練。
