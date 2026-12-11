// 直播報名頁設定。直播連結不放在網站裡，學員送出 email 後才由 Apps Script 回傳並寄出。
// Apps Script 原始碼在 scripts/live-signup/Code.gs，部署成網頁應用程式後把網址填在這裡。
export const LIVE = {
  name: 'AI 分身小教室',
  title: 'AI 開始主動幫你做事？聊聊 Muse 與 Claude Duet',
  timeText: '12/18（五）晚上 7:30',
  format: 'Google Meet 線上直播',
  endpoint: 'https://script.google.com/macros/s/AKfycbwbYX4Lo3szKIVDIcu5HIeoW97zfFOGX_Pz5eWOTFvHPoOmIuiBKLURDrcHdbHZTIMI/exec',
  agenda: [
    ['Muse 和 Claude Duet 是什麼', '會主動接手工作的 AI 代理，跟平常開對話問 AI 差在哪裡'],
    ['台灣現在能不能用', '開放地區，費用，以及需要哪一種訂閱方案'],
    ['要不要把信箱和行事曆交給它', '用課程第 8 章的資料分級來判斷'],
    ['課程的知識庫和 Skill 還能不能用', '換到新工具時，哪些可以直接帶過去'],
    ['討論區常見問題', '挑出大家最常問的問題，現場一起解答'],
  ],
};
