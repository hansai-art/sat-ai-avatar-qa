import {getPublished,getLessons,taxonomy,href,label,lessonMeta,buildMode} from '../lib/content';
import type {APIRoute} from 'astro';
// 給 AI 讀的整包匯出：只收錄頁面上本來就公開的欄位。
// 沒有來源紀錄編號，姓名，草稿，編輯備註或截圖檔名；講師原話與延伸補充分開標示。
export const GET:APIRoute=async({site})=>{
  const origin=site?.href||'https://sat.aieo.tw/';
  const absolute=(path:string)=>new URL(href(path),origin).href;
  const questions=await getPublished();
  const lessons=await getLessons();
  const lessonTitle=(id:string)=>lessonMeta(id)?.lesson.title||id;
  const payload={
    site:'知識衛星 AI 分身課程問答庫',
    siteUrl:origin,
    generatedAt:new Date().toISOString().slice(0,10),
    mode:buildMode,
    notice:'questions[].instructorReplies 是林思翰在課程討論區的原始回覆（只去掉學員姓名與付費連結），supplement 是整理者依課程內容補充，不是講師原話。回答學生時沿用 instructorReplies 的說法與口吻，課程範圍以 lessons 為準。',
    counts:{questions:questions.length,lessons:lessons.length},
    taxonomy:{
      chapters:taxonomy.chapters.map(c=>({id:c.id,title:label('chapters',c.id),description:c.description||'',lessons:c.lessons.map(l=>({id:l.id,title:l.title}))})),
      types:taxonomy.types.map(t=>({id:t.id,name:t.name,description:t.description})),
      tools:taxonomy.tools.map(t=>({id:t.id,name:t.name,aliases:t.aliases})),
    },
    lessons:lessons.map(l=>({
      id:l.id,url:absolute(`/lessons/${l.id}/`),unitCode:l.data.unitCode,title:l.data.title,chapter:lessonMeta(l.id)?.chapter.id,
      summary:l.data.summary,outcomes:l.data.outcomes,terms:l.data.terms,handouts:l.data.handouts,practice:l.data.practice||null,
      update:l.data.update||null,duration:l.data.duration||null,keywords:l.data.keywords,guide:l.body||'',
      questionIds:questions.filter(q=>q.data.lessonRefs.includes(l.id)).map(q=>q.id),updatedAt:l.data.updatedAt,
    })),
    questions:questions.map(q=>{const d=q.data;return {
      id:q.id,url:absolute(`/questions/${q.id}/`),title:d.title,summary:d.summary,firstStep:d.firstStep||null,
      type:d.type,typeName:label('types',d.type),chapterRefs:d.chapterRefs,lessonRefs:d.lessonRefs,lessonTitles:d.lessonRefs.map(lessonTitle),
      toolRefs:d.toolRefs,platforms:d.platforms,keywords:d.keywords,errorMessages:d.errorMessages,
      askedAt:d.originalThread?.askedAt||d.sourceRefs.map(r=>r.askedAt).sort()[0]||d.createdAt,
      studentQuestion:d.originalThread?.question||null,
      instructorReplies:(d.originalThread?.replies||[]).map(r=>({text:r.text,repliedAt:r.repliedAt})),
      excerpt:d.originalThread?.excerpt||false,
      peerCases:d.peerCases.map(p=>({askedAt:p.askedAt,question:p.question,answer:p.answer})),
      supplement:q.body||'',caution:d.caution||null,uiPath:d.uiPath,nextLinks:d.nextLinks,videos:d.videos.map(v=>({title:v.title,url:v.url,description:v.description})),
      related:d.related,answerStatus:d.answerStatus,updatedAt:d.updatedAt,verifiedAt:d.verifiedAt,
    };}),
  };
  return new Response(JSON.stringify(payload),{headers:{'Content-Type':'application/json; charset=utf-8'}});
};
