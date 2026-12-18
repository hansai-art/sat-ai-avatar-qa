// 直播報名頁設定。直播連結不放在網站裡，學員送出 email 後才由 Apps Script 回傳並寄出。
// Apps Script 原始碼在 scripts/live-signup/Code.gs，部署成網頁應用程式後把網址填在這裡。
export const LIVE = {
  name: 'AI 分身小教室',
  title: 'AI 開始主動幫你做事？聊聊 ChatGPT dot，Muse 與 Claude Duet',
  timeText: '12/18（五）晚上 7:30',
  format: 'Google Meet 線上直播',
  prep: '電腦登入 ChatGPT，免費版就可以',
  endpoint: 'https://script.google.com/macros/s/AKfycbwbYX4Lo3szKIVDIcu5HIeoW97zfFOGX_Pz5eWOTFvHPoOmIuiBKLURDrcHdbHZTIMI/exec',
  agenda: [
    ['認識 ChatGPT dot，你的個人 AI 助理', 'OpenAI 推出的主動型助理，關掉視窗也會繼續做，重要的事先問你'],
    ['ChatGPT dot，Muse，Claude Duet 放在一起比較', '推出與台灣開放時間，費用，各自適合交辦什麼事'],
    ['要不要把信箱和行事曆交給它', '用課程第 8 章的資料分級來判斷'],
    ['課程的知識庫和 Skill 還能不能用', '換到新工具時，哪些可以直接帶過去'],
    ['實作一，用 ChatGPT 把問題問清楚', '跟著做一次，把卡住的地方整理成一句完整的提問'],
    ['實作二，拿去問課程 AI 助教', '今天正式開放，用 OpenAI API 讀課程問答庫回答，答案附出處'],
    ['討論區常見問題', '挑出大家最常問的問題，現場一起解答'],
  ],
  // 以下資料查詢日 2026-12-18，來源寫在 sources。dot 在台灣 9/29 起先開放 Pro，12/2 起分批開放 Plus。
  dot: [
    ['交代目標就好', '說你要什麼結果，它自己拆步驟往下做'],
    ['關掉視窗也在做', '它有自己的雲端電腦和瀏覽器，做完再通知你'],
    ['連得上你的工具', 'Gmail，Google 日曆，Google Drive，Slack，Teams 等'],
    ['重要的事先問你', '寄信，登入網站這類動作要你同意，規則可以自己訂'],
  ],
  dotStart: [
    ['確認方案', 'ChatGPT Plus 以上，年滿 18 歲。Plus 分批開放，還沒看到就過幾天再試'],
    ['打開 chatgpt.com/dots', '用電腦瀏覽器登入，幫你的 dot 取名字'],
    ['先交一件小事', '例如每天早上整理今天的行程，信件只起草，寄出前先問你'],
  ],
  compare: {
    head: ['', 'ChatGPT dot', 'Muse', 'Claude Duet'],
    rows: [
      ['公司', 'OpenAI', 'Meta', 'Anthropic'],
      ['推出', '2026/9/29', '2026/9/8', '2026/10/21'],
      ['台灣', 'Pro 9/29，Plus 12/2', '12/10', '12/10'],
      ['費用', 'ChatGPT Plus 以上', '免費，可加購', 'Claude Pro 以上'],
      ['適合', '個人與工作', '購物，訂位，旅遊', '信箱，行程，工作'],
      ['入口', 'chatgpt.com/dots', 'muse.ai', 'Claude Duet App'],
    ],
  },
  sources: [
    ['OpenAI：dots 介紹', 'https://openai.com/index/introducing-dots/'],
    ['OpenAI：開始使用 dot', 'https://help.openai.com/en/articles/20001530-getting-started-with-your-dot'],
    ['INSIDE：Muse 台灣上線', 'https://www.inside.com.tw/article/43131-meta-muse-taiwan-hands-on-free-cloud-computer-agent'],
    ['Anthropic：Claude Duet 說明', 'https://support.claude.com/en/articles/17631495-get-started-with-claude-duet'],
  ],
  prompt: `我在上《AI 分身》課程，現在有一件事卡住了。
請一次問我一個問題，最多問三個，問完再幫我整理成一句 100 字以內的提問。
提問要寫到：我的裝置，做到哪一步，畫面上的訊息。
不要寫進我的姓名，信箱，電話和密碼。
我卡住的事情是：`,
};
