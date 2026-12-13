import {getLessons,href,lessonMeta} from '../lib/content';
// 給站內搜尋用的單元目錄：欄位跟 search-catalog.json 對齊，讓同一套口語比對能找單元。
export async function GET(){
  const lessons=await getLessons();
  return new Response(JSON.stringify(lessons.map(l=>({
    id:l.id,url:href(`/lessons/${l.id}/`),unitCode:l.data.unitCode,title:l.data.title,summary:l.data.summary,
    keywords:[...l.data.keywords,...l.data.terms],aliases:[l.data.unitCode,`CH ${l.data.unitCode.slice(1)}`,lessonMeta(l.id)?.code||''].filter(Boolean),
    chapterRefs:[lessonMeta(l.id)?.chapter.id||''],lessonRefs:[l.id],toolRefs:[],type:'lesson',
  }))),{headers:{'Content-Type':'application/json'}});
}
