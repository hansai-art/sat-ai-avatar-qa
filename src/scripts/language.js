import bank from '../data/tutor-en.json';
const words=new Map(Object.entries({
  "關於講師": "YOUR INSTRUCTOR",
  "林思翰 Hans Lin": "Hans Lin",
  "AI 品牌動畫導演、科技翰林院主理人，累積超過 14 年廣告動態設計經驗，曾為 NVIDIA、Adobe、ASUS 等企業授課，學員超過 1 萬人。作品曾獲金點設計獎與德國 iF 設計獎。": "Hans is an AI and brand animation director with over 14 years in advertising and motion design. He has taught more than 10,000 students and led training for NVIDIA, Adobe and ASUS. His work has received Golden Pin and iF Design awards.",
  "科技翰林院": "Hans’s articles (Chinese)",
  "AI 分身｜打造替你工作的高效自動化團隊": "AI Avatar · Build an automated team that works for you",
  "從手機操作 Hermes 開始，把工作筆記整理成知識庫，再用 Skill 教 AI 依照你的習慣做事。課程以客戶開發、社群內容和政府標案為例，帶你練習交代任務、核對資料與驗收成果。": "Start by connecting Hermes to your phone. Then give your assistant a knowledge base and teach it your working methods with Skills. Apply the workflow to a client proposal, a content calendar or a public tender, and learn how to check the result before delivery. The course is taught in Mandarin.",
  "課程介紹與報名": "Course overview",
  "進入上課教室": "Enter classroom",
  "zh": "en",
  "問 AI 助教": "Ask the AI tutor",
  "會送到 OpenAI 處理，請勿輸入個資或密碼": "One question at a time, up to 300 characters. OpenAI processes your question. Leave out personal data, passwords and keys.",
  "例如，手機傳訊息都沒回應怎麼辦？": "Why is my Telegram bot silent?",
  "送出問題": "Ask a question",
  "AI 回答，可能有錯，請對照出處": "AI answers can be wrong. Check the sources.",
  "有，解決了": "Solved",
  "還沒解決": "Still stuck",
  "補好以下內容，複製到知識衛星課程留言": "Complete this template and paste it into the course discussion.",
  "複製提問": "Copy question",
  "前往知識衛星留言 ↗": "Course discussion ↗",
  "知識衛星": "SAT",
  "AI 分身": "AI Avatar",
  "AI 分身問答庫": "AI Avatar Q&A",
  "課程問答庫": "Course Q&A",
  "問答首頁": "Q&A home",
  "全部問題": "All questions",
  "課程章節": "Chapters",
  "安裝卡關": "Setup",
  "教材與範例": "Materials",
  "第一次上課": "Start here",
  "課程更新": "Updates",
  "講師與課程": "Instructor & course",
  "回到課程": "Classroom",
  "回到課程 ↗": "Classroom ↗",
  "深色": "Dark",
  "淺色": "Light",
  "切換深色模式": "Dark mode",
  "切換淺色模式": "Light mode",
  "選單": "Menu",
  "主選單": "Main menu",
  "跳到主要內容": "Skip to content",
  "依課程章節": "By chapter",
  "安裝卡關地圖": "Setup guide",
  "依工具查找": "By tool",
  "依問題類型查找": "By issue",
  "單元導覽": "Lessons",
  "找不到答案？": "Still stuck?",
  "回課程留言提問 ↗": "Ask in the course ↗",
  "，請附上錯誤訊息與操作步驟。": " — Include the error message and steps you tried.",
  "知識衛星 AI 分身課程問答庫": "SAT AI Avatar Q&A",
  "知識衛星委託，方城市行銷建置與營運": "Built and operated by 方城市行銷 for SAT",
  "內容整理：Hans 林思翰": "Edited by Hans Lin",
  "來源與更新說明": "Sources and updates",
  "AI 分身課程問答資料庫": "AI Avatar course Q&A",
  "輸入問題或錯誤訊息": "Enter a question or error message",
  "搜尋問題": "Search questions",
  "用截圖找": "Screenshot",
  "用截圖找（截圖轉文字，非 AI 判讀）": "Search screenshot text",
  "截圖": "Image",
  "搜尋": "Search",
  "依章節瀏覽": "By chapter",
  "看正在上的那一章": "Find your current chapter",
  "依問題類型找": "By issue",
  "從卡住的情況找": "Choose what went wrong",
  "更多篩選": "More filters",
  "清除篩選": "Clear filters",
  "套用篩選": "Apply filters",
  "全部章節": "All chapters",
  "問題分類": "Issue type",
  "全部分類": "All issues",
  "使用工具": "Tool",
  "全部工具": "All tools",
  "依學員上課後實際提問的次數排列。": "Ranked by how often students asked.",
  "完整問題列表": "All questions",
  "瀏覽順序": "Sort by",
  "新手卡關優先": "Beginner questions first",
  "常見優先": "Most asked",
  "課程順序": "Course order",
  "查看全部問題": "View all questions",
  "這個主題在課程裡的單元": "Related lessons",
  "裝 Hermes 卡住了？": "Stuck setting up Hermes?",
  "從安裝到手機能對話共 5 步，點你停住的那一步。": "Choose the step where you got stuck.",
  "安裝 Hermes": "Install Hermes",
  "登入模型並測試": "Sign in and test your model",
  "建立 Telegram bot": "Create a Telegram bot",
  "把 bot 接上 Hermes": "Connect it to Hermes",
  "手機傳訊息測試": "Test from your phone",
  "看完整安裝卡關地圖": "Full setup guide",
  "卡關星圖": "Question map",
  "每個點是一題，點章節進入瀏覽": "Each dot is a question. Select a chapter to explore.",
  "其他": "Other",
  "通用問題": "General",
  "一般問題": "General",
  "48 個單元導覽": "Browse 48 lessons",
  "開課後的課程更新": "Course updates",
  "加入課程專屬 LINE 群組": "Join the course LINE group",
  "學員可以在群組提問。加入密碼請查看": "Ask questions here. Find the password in the ",
  "課程公告": "course announcements",
  "直播重點回顧": "Live session recaps",
  "讓 AI 接著做：課程筆記與知識庫": "Course notes and knowledge bases",
  "三個 AI 工作流程案例": "Three AI workflows",
  "兩個實作案例與四個判斷原則": "Two cases and four principles",
  "AI 分身要讀懂什麼？": "What should your AI avatar know?",
  "學": "Q",
  "學員提問": "Student question",
  "複製連結": "Copy link",
  "林思翰": "Hans Lin",
  "講師回覆": "Instructor reply",
  "重點回答": "Key points",
  "延伸補充": "Additional notes",
  "其他同學也遇到": "Similar issues",
  "同學問過": "Student question",
  "對照錯誤訊息原文": "Original error message",
  "影片補充": "Video",
  "其他同學也問過": "Related questions",
  "看完整回答 ›": "Full answer ›",
  "回課程對照": "Course material",
  "來源與核對紀錄": "Sources and verification",
  "上一頁": "Previous",
  "下一頁": "Next",
  "首頁": "Home",
  "課程單元": "Lessons",
  "上一單元": "Previous lesson",
  "下一單元": "Next lesson",
  "沒有符合的問題": "No matching questions",
  "換個說法試試：": "Try another search",
  "清除篩選，保留關鍵字": "Clear filters",
  "讓解答可以再被找到": "Find answers again",
  "整理知識衛星 AI 分身課程的常見問題，提供可分享、可查找的答案。": "Search and share answers from the SAT AI Avatar course.",
  "怎麼找答案": "Finding answers",
  "答案頁怎麼看": "Reading an answer",
  "裝 Hermes 卡住時": "Hermes setup",
  "提問與參考資料": "Questions and sources",
  "第 0 章": "Chapter 0",
  "先導：先知道自己為什麼學 AI": "Why learn AI?",
  "課程定位與 AI 導入三大痛點": "Course goals and three common adoption problems",
  "五層學習地圖＆編排工程 Harness Engineering": "The five learning layers and harness engineering",
  "AI 課程回本三場景：時間、收入、資產": "Measuring time, revenue and reusable assets",
  "第 1 章": "Chapter 1",
  "安裝你的 AI 分身": "Install your AI avatar",
  "Hermes Agent 完整流程 Demo 展示": "A complete Hermes Agent demo",
  "先看地圖：HERMES 完整框架": "The Hermes architecture",
  "Hermes Agent 下載安裝": "Download and install Hermes",
  "Hermes Agent 終端機 CLI 與 TUI 安裝教學": "Terminal setup with the CLI and TUI",
  "手機操控、語音輸入與介面翻譯": "Mobile control, voice input and translation",
  "將你的記憶匯入 AI 分身人格": "Import your preferences and memory",
  "如何切換模型？讓 AI 分身給你判斷建議": "Choose and switch models",
  "讓 AI 自己規劃任務？SMART 五原則": "Plan tasks with SMART goals",
  "搬家可攜帶的 LLM Wiki 知識庫架構": "Build a portable LLM Wiki",
  "第 2 章": "Chapter 2",
  "公司大腦：知識庫與 Skill": "Knowledge bases and Skills",
  "Obsidian 黑曜石知識庫安裝入門": "Get started with Obsidian",
  "AI 分身的離線知識庫建立": "Create an offline knowledge base",
  "年度目標時間管理：把時間買回來的 DRIP 四象限": "Prioritize annual goals with the DRIP matrix",
  "什麼是 Skill 技能？把顧問型 Agent 變成可重複使用的工作流": "Turn an agent workflow into a Skill",
  "AI 寫的文案不像你？訓練個人與品牌專屬 Skill": "Teach AI your personal or brand voice",
  "如何蒸餾個人或團隊的創意思考框架？": "Document creative decision making",
  "將品牌視覺設計也拆解成可重複使用的 Skill 技能": "Build a reusable visual identity Skill",
  "第 3 章": "Chapter 3",
  "編排工程：讓工具真的接起來": "Connect your tools",
  "什麼是 MCP？一次搞懂 MCP、API、Skill 差別": "Compare MCP, APIs and Skills",
  "MCP 實戰操作：台灣政府公開資料 MCP Hub": "Explore Taiwan’s public data with MCP",
  "全自動寫文章上架網站 WordPress：自動 SEO 優化": "Publish to WordPress and review SEO",
  "Hermes 串接 OpenAI Image OAuth 訂閱生圖功能：免用 API": "Generate images with OpenAI OAuth in Hermes",
  "Hermes 為什麼越用越慢？減肥及加速": "Diagnose a slow Hermes session",
  "第 4 章": "Chapter 4",
  "找出人們願意付錢的地方": "Find paying customers",
  "從雜訊留言中找出能賣錢的痛點與商業需求": "Discover customer needs in comments",
  "用 AI 把雜訊留言變成 VOC、JTBD 與四步需求地圖": "Map customer feedback with VOC and JTBD",
  "從付費證據反推可賣的服務與產品": "Look for evidence of willingness to pay",
  "用 POC 避開四個致命錯誤：先拆需求，再叫 AI 執行": "Test demand with a proof of concept",
  "用 AI 分身寄陌生開發信：用客製化創意提高回信率": "Write personalized outreach emails",
  "自動寫信串接 Gmail：Google Cloud 控制台授權流程示範": "Connect Gmail through Google Cloud",
  "第 5 章": "Chapter 5",
  "選定值得你投入的 AI 主戰場": "Choose your AI focus",
  "選定值得你投入的 AI 主戰場：導入四條件＋AI 授權矩陣": "Choose tasks and set AI permissions",
  "什麼時候 Hermes 不夠用？Build、Buy、Skip 決策三問": "Decide whether to build, buy or skip",
  "行銷情報雷達全自動化：n8n、Skill、MCP 精選連結": "Monitor marketing trends with n8n, Skills and MCP",
  "第 6 章": "Chapter 6",
  "政府標案完整實戰": "Public tenders",
  "自動監控政府標案：從電子採購網找案到 Go／No-Go 三道閘門": "Monitor public tenders and decide whether to bid",
  "標案知識庫四區架構與提案武器庫": "Organize a proposal knowledge base",
  "AI 提案產出與驗收：從標書拆解到交出去的完整流程": "Draft and verify a bid",
  "模擬、復盤、驗收、留規則：從錯誤中不斷學習進化": "Rehearse, review and improve your rules",
  "第 7 章": "Chapter 7",
  "讓客戶自己找上門：被動接案系統": "Inbound leads",
  "讓客戶自己找上門？內容飛輪與 KLT 信任漏斗": "Attract clients with content and trust",
  "AI 量產內容前先過品牌關：品牌診斷表與 AI 審稿規則": "Review AI content against brand standards",
  "內容高效生產線：Podcast、短影音、長文、社群短文一魚多吃": "Adapt podcasts into video, articles and posts",
  "客戶從信任到成交？KLT 信任漏斗": "Move from trust to a purchase decision",
  "第 8 章": "Chapter 8",
  "把 AI 帶進公司：治理、風險與導入節奏": "AI governance and adoption",
  "公司資料哪些能餵 AI？資料分級與模型選擇矩陣": "Classify company data and select models",
  "資安問題想要完全離線？雲端地端混合架構與 AI 分身的未來": "Combine local and cloud AI",
  "學習國外公司導入 AI：AI Champion 領航員、SEED 種子導入四標準": "Introduce AI champions and the SEED framework",
  "AI 版權與商用合法性：素材來源、模型授權、判決案例": "Check copyright and commercial usage rights",
  "第 9 章": "Chapter 9",
  "90 天行動路線圖": "90-day roadmap",
  "課後行動指南：反待辦清單、先建評測、生產力 J 曲線": "Plan your next 90 days",
  "老闆行動指南：投入成本、ROI 檢驗、什麼先不要做": "Evaluate investment and return",
  "超級懶人包：延伸資源連結＋全課 Skill 資源打包下載": "Download the course resources and Skills",
  "跨章與通用": "General",
  "安裝與設定": "Setup",
  "錯誤排除": "Troubleshooting",
  "帳號與費用": "Billing",
  "觀念釐清": "Concepts",
  "課程範圍與資源": "Course resources",
  "實際應用": "Use cases",
  "搜尋結果": "Search results",
  "依搜尋關聯排序": "By relevance",
  "依章節與小節順序": "By chapter and lesson",
  "依最近更新": "Recently updated",
  "AI 分身課程問答庫首頁": "AI Avatar Q&A home",
  "AI 分身課程問答庫": "AI Avatar Q&A",
  "搜尋與全部問題": "Search questions",
  "手機操控 & 語音輸入 & 介面翻譯（Telegram 安卓系統替代方案）": "Mobile control, voice input and translation",
  "把 Hermes 接上 Telegram，出門用手機就能交辦，並把操控權限鎖定只給自己的帳號，再設定語音輸入與把介面翻成台灣中文。": "Connect Hermes to Telegram, restrict access to your account, and set up voice input and interface translation.",
  "直接在搜尋框輸入你卡住的地方，或貼上錯誤訊息。不知道怎麼描述，就從首頁的「依章節瀏覽」找你正在上的那一章，或看新手最常卡住的 10 題。": "Describe the problem or paste an error. You can also browse by chapter or start with the ten most common questions.",
  "每一題跟知識衛星討論區一樣分成兩塊：上面灰色色塊是同學當時的提問，裡面的白色卡片是老師在課程裡的原始回覆。分隔線下方的「延伸補充」是整理者依課程內容與官方文件補充的步驟，不是老師的原話，想看更細的做法再往下讀。": "The gray panel shows the student’s question. The white card contains the instructor’s original reply. Additional notes are editorial guidance based on course materials and official documentation.",
  "公開頁面統一以「學員提問」匿名標示，原討論連結與核對紀錄收合在頁尾。官方文件、講師說明及社群討論分別標示，方便判斷來源；外部平台可能仍需要登入。延伸問題不會掛上學員姓名，答案仍需核對來源後才發布。": "Student questions are anonymous. Open the sources section for the original discussion and verification record. Some sources require sign-in. Additional questions are verified editorial examples.",
  "按搜尋框右邊的截圖按鈕選一張畫面，網站會讀出圖上的文字，找到問答庫收錄過的錯誤訊息就直接幫你帶進搜尋。圖片只在你的瀏覽器處理，不會上傳，也不會通知老師。第一次使用要下載辨識資料，大約等 30 秒，之後幾秒就好。": "Select a screenshot beside the search bar to extract error text locally. The image stays in your browser. The first download takes about 30 seconds.",
  "網站預設白底，右上角的「深色」按鈕可以切換，下次打開會記住你的選擇。": "Use the theme button in the header. Your browser remembers the setting.",
  "每題的「來源與核對紀錄」保留內容更新時間、編輯核對日期與資料來源，點開即可查看。工具版本改變時，舊做法可能不再適用；看到「待更新」提醒，先確認題目提到的版本與前提。": "Check the sources section for review dates and applicable versions. Older instructions may no longer apply.",
  "圖片保留操作重點，移除學員姓名、帳號和金鑰等私人資訊。影片提供外部連結與內容說明，觀看權限仍依原平台設定。": "Screenshots omit private details. Video access depends on the original platform.",
  "問答公開閱讀，不需要登入。站內搜尋在瀏覽器執行，不會呼叫 AI 產生新答案。使用「問 AI 助教」時，系統會將遮蔽後的問題交給 OpenAI，提問紀錄保留 90 天。請勿填寫個人資料、密碼或金鑰。託管服務仍可能保留一般存取紀錄。": "No sign-in is required. Search runs locally. The AI tutor sends masked questions to OpenAI. Question records are kept for 90 days. Do not enter personal data, passwords or keys. Hosting providers may retain access logs.",
  "公開閱讀不代表問答與圖片可任意轉載。引用請註明來源；教材及第三方素材依各自權利與授權使用。": "Credit the source when quoting. Course materials, images and third-party content remain subject to their respective licenses.",
  "只有截圖，沒有錯誤文字": "Search by screenshot",
  "深色模式": "Dark mode",
  "答案有適用條件": "Version compatibility",
  "圖片與影片": "Images and videos",
  "公開閱讀與查詢": "Access and privacy",
  "回報問題": "Report an issue",
  "內容使用": "Using this material",
  "打開": "Open the ",
  "，從安裝到手機能對話分成 5 步，每一步列出檢查點與最常見的卡關，先找到你停在哪一步，再點那一步的問題。答案頁下方也會標出這題在安裝流程的第幾步。": " to find the five steps from installation to your first mobile message. Choose a step to see its checklist and questions.",
  "如果答案過期，或沒有找到相同情況，請到": "Report missing or outdated answers in the ",
  "課程留言區": "course discussion",
  "提供問題網址、工具版本與完整錯誤文字。截圖請先遮蔽個人資料與金鑰。": ". Include the URL, version and error text. Hide private information and keys first."
}));
const button=document.querySelector('#language-toggle');
if(button){
 for(const [id,title,summary] of JSON.parse(document.querySelector('#locale-data').dataset.items)){
  if(!bank[id])continue;
  const [name,answer]=bank[id];
  words.set(title,name);
  words.set('出處 · '+title,'Source · '+name);
  words.set(summary,answer);
  words.set(summary.split(/(?<=[。！？])/u)[0],answer);
 }
 let english=false;
 try{english=localStorage.getItem('qa-language')==='en'}catch{}
 const original=new WeakMap();
 function translate(raw){
  const key=raw.trim();
  if(!words.has(key)){
   const count=key.match(/^(.+)（(\d+) 題）$/);
   if(count)return raw.replace(key,()=>translate(count[1])+' ('+count[2]+')');
   if(key.includes('・'))return key.split('・').map(translate).join(' · ');
   if(key.endsWith(' ↗'))return translate(key.slice(0,-2))+' ↗';
  }
  const value=words.get(key)??key
   .replace(/^新手最常卡住的 (\d+) 題$/,'Top $1 beginner questions')
   .replace(/^看全部 (\d+) 題$/,'All $1 questions')
   .replace(/^找到 (\d+) 個問題$/,'$1 results')
   .replace(/^第 (\d+) 步：/,'Step $1: ')
   .replace(/^第 (\d+) 章/,'Chapter $1')
   .replace(/^第 (\d+ \/ \d+) 頁$/,'Page $1')
   .replace(/^(\d+) 題$/,'$1 Qs')
   .replace(/^「(.*)」沒有找到答案。.*$/,'No results for “$1”. Try a tool name or error code.')
   .replace(/^(.+)（(\d+)）$/,(_,label,n)=>(words.get(label)||label)+' ('+n+')');
  return raw.replace(key,()=>value);
 }
 function update(node){
  const last=original.get(node);
  const zh=last&&last.en===node.nodeValue?last.zh:node.nodeValue;
  const en=translate(zh);
  if(zh!==en)original.set(node,{zh,en});
  const next=english?en:zh;
  if(node.nodeValue!==next)node.nodeValue=next;
 }
 const observer=new MutationObserver(render);
 function render(){
  observer.disconnect();
  const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(walk.nextNode()){
   const n=walk.currentNode;
   if(!n.parentElement.closest('script,style,code,pre,textarea,#language-toggle,[contenteditable]'))update(n);
  }
  for(const el of document.querySelectorAll('[placeholder],[aria-label],[title]')){
   if(el===button)continue;
   for(const name of ['placeholder','aria-label','title']){
    const attr=el.getAttributeNode(name);
    if(attr)update(attr);
   }
  }
  observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-label','placeholder','title']});
 }
 function apply(){
  document.documentElement.lang=english?'en':'zh-Hant-TW';
  button.textContent=english?'中文':'EN';
  button.setAttribute('aria-label',english?'切換為中文':'Switch to English');
  for(const root of document.querySelectorAll('#tutor'))root.dataset.lang=english?'en':'zh';
  render();
 }
 button.onclick=()=>{
  english=!english;
  try{localStorage.setItem('qa-language',english?'en':'zh')}catch{}
  apply();
 };
 apply();
}
