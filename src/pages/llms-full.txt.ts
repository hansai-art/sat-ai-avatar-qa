import {getPublished,getLessons,href,label,lessonMeta} from '../lib/content';
import type {APIRoute} from 'astro';
// llms-full.txt：全站問答與單元導覽的純文字全文，欄位標示跟網頁一致。
export const GET:APIRoute=async({site})=>{
  const origin=site?.href||'https://sat.aieo.tw/';
  const abs=(path:string)=>new URL(href(path),origin).href;
  const questions=await getPublished();
  const lessons=await getLessons();
  const out:string[]=['# 知識衛星 AI 分身課程問答庫（全文）','','講師原始回覆＝林思翰在課程討論區的原話，只去掉學員姓名與付費連結。延伸補充＝整理者依課程內容與官方文件補充，不是講師原話。',''];
  out.push('## 一，課程單元導覽','');
  for(const l of lessons){
    const meta=lessonMeta(l.id);
    out.push(`### ${l.data.unitCode} ${l.data.title}`,`網址：${abs(`/lessons/${l.id}/`)}`,`章節：${meta?label('chapters',meta.chapter.id):''}${l.data.duration?`，影片 ${l.data.duration}`:''}`,`在教什麼：${l.data.summary}`,'學完會做到：',...l.data.outcomes.map(o=>`- ${o}`));
    if(l.data.terms.length)out.push(`名詞：${l.data.terms.join('，')}`);
    if(l.data.handouts.length)out.push('要丟給 AI 的講義檔案：',...l.data.handouts.map(h=>`- ${h.file}：${h.note}`));
    if(l.data.practice)out.push(`第一步：${l.data.practice}`);
    if(l.data.update)out.push(`開課後的更新：${l.data.update}`);
    out.push('導覽：',l.body?.trim()||'','');
  }
  out.push('## 二，全部問答','');
  for(const q of questions){
    const d=q.data,t=d.originalThread;
    out.push(`### ${d.title}`,`網址：${abs(`/questions/${q.id}/`)}`,`分類：${label('types',d.type)}，章節：${d.chapterRefs.map(id=>label('chapters',id)).join('，')}${d.lessonRefs.length?`，單元：${d.lessonRefs.map(id=>lessonMeta(id)?.lesson.title||id).join('，')}`:''}`,`簡答：${d.summary}`);
    if(d.firstStep)out.push(`第一步：${d.firstStep}`);
    if(t){out.push(`學員提問（${t.askedAt}）：`,t.question);for(const r of t.replies)out.push(`講師原始回覆（${r.repliedAt}）：`,r.text);}
    if(d.peerCases.length)out.push('其他同學也遇到：',...d.peerCases.flatMap(p=>[`- 同學問（${p.askedAt}）：${p.question}`,`  整理者回答：${p.answer.replace(/\n+/g,' ')}`]));
    out.push('延伸補充（整理者）：',q.body?.trim()||'');
    if(d.caution)out.push(`提醒：${d.caution}`);
    out.push('');
  }
  return new Response(out.join('\n'),{headers:{'Content-Type':'text/plain; charset=utf-8'}});
};
