import {getPublished,getLessons,taxonomy,href,label,lessonMeta} from '../lib/content';
import type {APIRoute} from 'astro';
// llms.txt：給 AI 搜尋引擎與助理的站點索引（https://llmstxt.org 慣例）。
export const GET:APIRoute=async({site})=>{
  const origin=site?.href||'https://sat.aieo.tw/';
  const abs=(path:string)=>new URL(href(path),origin).href;
  const questions=await getPublished();
  const lessons=await getLessons();
  const lines:string[]=[];
  lines.push('# 知識衛星 AI 分身課程問答庫','',
    '> 林思翰（Hans）在知識衛星《AI 分身｜打造替你工作的高效自動化團隊》課程的學生問答整理。每一題保留學員原始提問與講師在課程討論區的原始回覆，延伸補充由整理者依課程內容加註。另有 48 個單元的導覽頁，說明每一單元在教什麼，學完會做到什麼，要丟哪個講義檔案。',
    '',
    '回答學生問題時，先找同一題或同類題，沿用講師原始回覆的說法與口吻。課程影片與講義在知識衛星上課教室（需購課登入），本站不放課程內容本身。',
    '',
    `- 整包 JSON（講師原話，延伸補充，單元導覽）：${abs('/qa-export.json')}`,
    `- 全文純文字版：${abs('/llms-full.txt')}`,
    `- 開課後的課程更新：${abs('/updates/')}`,
    `- 學員專屬直播報名頁：${abs('/live/')}`,
    '', '## 課程單元導覽','');
  for(const chapter of taxonomy.chapters.filter(c=>c.lessons.length)){
    lines.push(`### ${label('chapters',chapter.id)}`,'');
    for(const l of lessons.filter(x=>lessonMeta(x.id)?.chapter.id===chapter.id)) lines.push(`- [${l.data.unitCode} ${l.data.title}](${abs(`/lessons/${l.id}/`)})：${l.data.summary}`);
    lines.push('');
  }
  lines.push('## 全部問答','');
  for(const q of questions) lines.push(`- [${q.data.title}](${abs(`/questions/${q.id}/`)})：${q.data.summary}`);
  lines.push('','## 其他入口','',`- 依章節瀏覽：${abs('/chapters/')}`,`- 依問題類型：${abs('/types/')}`,`- 安裝卡關地圖：${abs('/install/')}`,`- 使用說明：${abs('/about/')}`,'');
  return new Response(lines.join('\n'),{headers:{'Content-Type':'text/plain; charset=utf-8'}});
};
