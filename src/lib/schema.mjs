import { z } from 'astro/zod';
import { safeHttps } from './paths.mjs';

const text = (min, max) => z.string().trim().refine(s => [...s].length >= min && [...s].length <= max, `需為 ${min}～${max} 字元`).refine(s => !/<[^>]*>/.test(s), '此欄位只接受純文字');
export function isDate(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s; }
export const date = z.string().refine(isDate, '日期需為有效 YYYY-MM-DD，請加引號');
const nullableText = text(1, 500).nullable().default(null);
const refs = z.array(text(1,80)).refine(xs => new Set(xs).size === xs.length, '不可有重複值');
const https = z.string().refine(safeHttps, '需為不含憑證的 HTTPS 網址');
// 課堂原文保留換行與網址，頁面以純文字跳脫後顯示，不解讀 HTML 或 Markdown。
const originalText = z.string().trim().refine(s => [...s].length >= 1 && [...s].length <= 8000, '需為 1～8000 字元');
export const questionSchema = z.object({
  title: text(4,100), summary: text(15,240), chapterRefs: refs.min(1), lessonRefs: refs.default([]), toolRefs: refs.min(1),
  type: z.enum(['setup','account-billing','troubleshooting','concept','use-case','course-resources']),
  platforms: z.array(z.enum(['windows','macos','linux','ios','android','web'])).default([]),
  keywords: refs.max(12).default([]), errorMessages: z.array(z.string().max(2000)).max(5).default([]),
  publication: z.enum(['draft','published','archived']).default('draft'),
  answerStatus: z.enum(['unverified','verified','needs-update']).default('unverified'),
  contentOrigin: z.enum(['real','demo']).default('real'),
  questionOrigin: z.enum(['asked','anticipated']).default('asked'),
  intent: z.enum(['operation','concept','resources']).optional(), // Legacy fixture/import compatibility; never shown in the UI.
  faqOrder: z.number().int().min(1).max(99999).default(99999),
  firstStep: text(1,300).optional(),
  nextLinks: z.array(z.object({title:text(1,100),url:https}).strict()).max(3).default([]),
  uiPath: z.array(text(1,80)).max(6).default([]),
  caution: text(1,300).optional(),
  screenshots: z.array(z.object({
    file:z.string().regex(/^[a-z0-9][a-z0-9-]*\.(png|jpe?g|webp|avif)$/i),
    alt:text(1,160),caption:text(1,200),capturedAt:date,
    version:text(1,80),sourceRecord:text(1,80),
    // question：提問情境。before、after：解答正文前後的示範。
    placement:z.enum(['question','before','after']).default('before')
  }).strict()).max(6).default([]),
  // 學員原始提問與講師原始回覆，頁面分成「學員提問」「講師回覆」兩塊，整理後的說明另放延伸補充。
  originalThread: z.object({
    question: originalText, askedAt: date,
    replies: z.array(z.object({text:originalText,repliedAt:date}).strict()).min(1).max(6),
    excerpt: z.boolean().default(false)
  }).strict().optional(),
  // 其他同學問過同一件事的不同狀況。每張卡對應 sourceRefs 裡的真實留言紀錄，
  // question 是整理者轉述的同學狀況，answer 是整理者依講師回覆與課程內容寫的 Markdown，不是講師原話。
  peerCases: z.array(z.object({
    records: refs.min(1).max(4), askedAt: date, question: text(6,120),
    answer: z.string().trim().refine(s => [...s].length >= 10 && [...s].length <= 1500, '需為 10～1500 字元').refine(s => !/<[^>]*>/.test(s), '回答不接受 HTML')
  }).strict()).max(8).default([]),
  editorialNotes: z.array(text(1,800)).default([]),
  sourceRefs: z.array(z.object({recordId:text(1,80),part:text(1,120),askedAt:date}).strict()).default([]),
  askedBy: z.array(z.object({name:text(1,80),sourceUrl:https}).strict()).max(20).default([]),
  createdAt: date, updatedAt: date, verifiedAt: date.nullable().default(null),
  reviewedBy: nullableText, reviewNote: nullableText, appliesTo: nullableText,
  featured: z.boolean().default(false), related: refs.max(4).default([]), supersededBy: nullableText,
  sources: z.array(z.object({kind:z.enum(['official','instructor','course','community','other']),title:text(1,160),url:https.optional(),checkedAt:date.optional(),note:text(1,500).optional()}).strict()).default([]),
  videos: z.array(z.object({title:text(1,160),url:https,description:text(1,500),timestampLabel:text(1,80).optional()}).strict()).max(6).default([])
}).strict();

export function todayTaipei() { return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()); }
export function validateQuestions(entries, taxonomy, mode, today=todayTaipei()) {
  if (!['demo','production'].includes(mode)) throw new Error('BUILD_MODE 只接受 demo 或 production');
  const fail=(id,msg)=>{throw new Error(`${id}: ${msg}`);};
  const byId = new Map(entries.map(q=>[q.id,q]));
  if (byId.size!==entries.length) fail('questions','ID 重複');
  for (const key of ['chapters','tools','types','contributors']) {
    if(new Set(taxonomy[key].map(x=>x.id)).size!==taxonomy[key].length) fail(key,'分類 ID 重複');
    for(const item of taxonomy[key]) if(!/^[a-z0-9-]+$/.test(item.id)) fail(key,'分類 ID 需為小寫英文、數字或 -');
  }
  if(new Set(taxonomy.chapters.map(x=>x.order)).size!==taxonomy.chapters.length) fail('chapters','order 重複');
  const lessonPairs=taxonomy.chapters.flatMap(c=>c.lessons.map(l=>[l.id,c.id]));
  const lessons=new Map(lessonPairs);
  if(lessons.size!==lessonPairs.length) fail('lessons','小節 ID 重複');
  const aliasOwners=new Map();
  for(const tool of taxonomy.tools) for(const alias of [tool.name,...tool.aliases]) {
    const key=alias.normalize('NFKC').toLowerCase();
    if(aliasOwners.has(key) && aliasOwners.get(key)!==tool.id) fail(tool.id,'工具別名重複');
    aliasOwners.set(key,tool.id);
  }
  for(const chapter of taxonomy.chapters) {
    if(new Set(chapter.lessons.map(l=>l.order)).size!==chapter.lessons.length) fail(chapter.id,'小節 order 重複');
    if(mode==='production' && (!chapter.confirmed || chapter.lessons.some(l=>!l.confirmed))) fail(chapter.id,'請先核對課綱並設定 confirmed=true');
  }
  for(const q of entries) {
    const d=q.data, id=q.id;
    if(d.contentOrigin==='real' && d.askedBy.some(person=>person.name!=='學員提問')) fail(id,'公開題庫只保留「學員提問」匿名標示，姓名留在私人來源紀錄');
    if(new Set(d.sourceRefs.map(r=>r.recordId+'|'+r.part)).size!==d.sourceRefs.length) fail(id,'來源對照不可重複計入同一子問題');
    if(new Set(d.screenshots.map(s=>s.file)).size!==d.screenshots.length) fail(id,'截圖不可重複');
    for(const shot of d.screenshots) {
      if(!d.sourceRefs.some(ref=>ref.recordId===shot.sourceRecord)) fail(id,'截圖需對應此題的來源紀錄');
      if(shot.capturedAt>today) fail(id,'截圖日期不可在未來');
    }
    if(!/^qa-\d{6}$/.test(id)) fail(id,'檔名需為 qa-六位數字.md');
    for(const [field,key] of [['chapterRefs','chapters'],['toolRefs','tools']]) {
      if(d[field].includes('general') && d[field].length>1) fail(id,`${field} 的 general 不可混用`);
      if(d[field].some(x=>!taxonomy[key].some(v=>v.id===x))) fail(id,`${field} 有未知分類`);
    }
    if(!taxonomy.types.some(t=>t.id===d.type)) fail(id,'未知問題類型');
    if(d.lessonRefs.some(l=>!lessons.has(l) || !d.chapterRefs.includes(lessons.get(l)))) fail(id,'小節不存在或不屬於所選章節');
    if(d.reviewedBy && !taxonomy.contributors.some(c=>c.id===d.reviewedBy)) fail(id,'未知審核者');
    const thread=d.originalThread;
    for(const day of [d.createdAt,d.updatedAt,d.verifiedAt,...d.sources.map(s=>s.checkedAt),...d.sourceRefs.map(s=>s.askedAt),thread?.askedAt,...(thread?.replies||[]).map(r=>r.repliedAt),...d.peerCases.map(p=>p.askedAt)].filter(Boolean)) if(day>today) fail(id,'日期不可在未來');
    if(d.peerCases.length) {
      if(d.questionOrigin!=='asked') fail(id,'只有學員已問的題目可以列其他同學的提問');
      const refDates=new Map();
      for(const ref of d.sourceRefs) refDates.set(ref.recordId,[...(refDates.get(ref.recordId)||[]),ref.askedAt]);
      const used=new Set();
      for(const peer of d.peerCases) {
        for(const record of peer.records) {
          if(!refDates.has(record)) fail(id,`其他同學的提問 ${record} 需對應此題的來源紀錄`);
          if(used.has(record)) fail(id,`其他同學的提問 ${record} 不可重複出現在兩張卡`);
          used.add(record);
        }
        if(!peer.records.some(record=>refDates.get(record).includes(peer.askedAt))) fail(id,'其他同學提問的日期需和來源紀錄一致');
      }
    }
    if(thread) {
      if(d.questionOrigin!=='asked') fail(id,'只有學員已問的題目可以放原始問答');
      if(thread.replies.some(r=>r.repliedAt<thread.askedAt)) fail(id,'講師回覆日期不可早於提問日期');
      if([thread.question,...thread.replies.map(r=>r.text)].some(t=>/[\w.+-]+@[\w-]+\.[\w.]+/.test(t))) fail(id,'原始問答不可包含 Email');
    }
    if(d.createdAt>d.updatedAt || d.verifiedAt && (d.verifiedAt<d.createdAt || d.verifiedAt>d.updatedAt)) fail(id,'日期順序不正確');
    if(d.publication==='published') {
      if(d.answerStatus==='unverified' || !d.reviewedBy || !d.verifiedAt || !d.sources.length) fail(id,'已發布問答需要審核者、確認日與來源');
      if(!q.body?.trim() || q.body.trim()===d.summary) fail(id,'已發布問答需完整正文');
      if(d.contentOrigin==='real' && d.questionOrigin==='asked' && !d.askedBy.length) fail(id,'學員已問的正式問題需提供匿名提問標示與原討論網址');
      if(d.contentOrigin==='real' && d.questionOrigin==='asked' && (!d.firstStep || !d.sourceRefs.length)) fail(id,'正式 FAQ 需要第一步與來源對照');
    }
    if(d.questionOrigin==='anticipated' && d.askedBy.length) fail(id,'延伸問題不可標記為學員提問');
    if(Buffer.byteLength(q.body || '')>200*1024) fail(id,'正文超過 200KiB');
    if((d.publication==='archived' || d.answerStatus==='needs-update') && !d.reviewNote) fail(id,'請填寫公開提醒');
    if(d.featured && (d.publication!=='published' || d.answerStatus!=='verified')) fail(id,'只有已發布且已確認的問答可精選');
    for(const ref of [...d.related,...(d.supersededBy?[d.supersededBy]:[])]) {
      const target=byId.get(ref);
      if(!target || ref===id || target.data.publication==='draft' || target.data.contentOrigin!==d.contentOrigin) fail(id,`無效關聯 ${ref}`);
    }
    if(d.supersededBy && (d.publication!=='archived' || byId.get(d.supersededBy)?.data.publication!=='published')) fail(id,'替代題只用於封存題並指向已發布題');
    let current=q; const seen=new Set();
    while(current?.data.supersededBy) { if(seen.has(current.id)) fail(id,'替代題循環'); seen.add(current.id);current=byId.get(current.data.supersededBy); }
  }
  return entries;
}
export function visibleQuestions(entries,mode) { return entries.filter(q=>q.data.contentOrigin===(mode==='demo'?'demo':'real') && q.data.publication!=='draft'); }
export function publishedQuestions(entries) { return entries.filter(q=>q.data.publication==='published').sort((a,b)=>Number(a.data.questionOrigin==='anticipated')-Number(b.data.questionOrigin==='anticipated')||(a.data.faqOrder??99999)-(b.data.faqOrder??99999)||b.data.updatedAt.localeCompare(a.data.updatedAt)||a.id.localeCompare(b.id)); }

// 單元導覽：每個課程單元一頁，只放公開安全的範圍說明（在教什麼、學完會做什麼、要丟哪個講義檔名），
// 不放逐字稿、講義內容或付費連結。檔名就是單元 ID（例如 ch02-03.md）。
export const lessonSchema = z.object({
  title: text(4,120), unitCode: z.string().regex(/^C\d-\d{1,2}$/,'單元代號需為 C 章-序，例如 C2-3'),
  summary: text(15,200), outcomes: z.array(text(4,120)).min(2).max(6),
  terms: z.array(text(1,40)).max(12).default([]),
  handouts: z.array(z.object({file:text(1,120),note:text(1,160)}).strict()).max(4).default([]),
  practice: text(1,200).optional(), update: text(1,400).optional(),
  duration: z.string().regex(/^\d{2}:\d{2}$/,'影片長度格式為 mm:ss').optional(),
  keywords: z.array(text(1,40)).max(12).default([]),
  updatedAt: date
}).strict();

export function validateLessons(entries, taxonomy, mode) {
  const fail=(id,msg)=>{throw new Error(`${id}: ${msg}`);};
  const lessonIds=new Map(taxonomy.chapters.flatMap(c=>c.lessons.map(l=>[l.id,c.id])));
  const seen=new Set();
  for(const entry of entries){
    if(!/^ch\d{2}-\d{2}$/.test(entry.id)) fail(entry.id,'單元導覽檔名需為 chXX-YY.md');
    if(!lessonIds.has(entry.id)) fail(entry.id,'課綱裡沒有這個單元');
    if(seen.has(entry.id)) fail(entry.id,'單元導覽重複'); seen.add(entry.id);
    if(!entry.body?.trim()) fail(entry.id,'單元導覽需要正文');
    if(/drive\.google\.com|docs\.google\.com/.test(entry.body+JSON.stringify(entry.data))) fail(entry.id,'單元導覽不可放講義雲端連結');
  }
  if(mode==='production') for(const id of lessonIds.keys()) if(!seen.has(id)) fail(id,'缺少單元導覽，正式建置要求 48 單元齊全');
  return entries;
}
