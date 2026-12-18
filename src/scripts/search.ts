import translations from '../data/tutor-en.json';
import {parseState,serializeState,queryOptions,PAGE_SIZE} from '../lib/search-state.mjs';
import {facetFilters} from '../lib/faq.mjs';
import {withBase} from '../lib/paths.mjs';
import {rankColloquial,searchSuggestions} from '../lib/colloquial-search.mjs';
import {chapterLabel} from '../lib/chapter-label.mjs';
import {matchesQuestion} from '../lib/faq.mjs';

const config=document.querySelector<HTMLElement>('#search-config')!;
const base=config.dataset.base!,taxonomy=JSON.parse(config.dataset.taxonomy!);
const root=withBase(config.dataset.root||'/questions/',base);
const form=document.querySelector<HTMLFormElement>('#search-form')!;
const input=form.elements.namedItem('q') as HTMLInputElement;
const staticResults=document.querySelector<HTMLElement>('#static-results')!;
const live=document.querySelector<HTMLElement>('#live-results')!;
const list=document.querySelector<HTMLElement>('#result-list')!;
const message=document.querySelector<HTMLElement>('#search-message')!;
// 單元導覽的補充結果：跟問題列表分開，用同一套口語比對從 lessons-catalog.json 找最相關的單元。
const lessonBox=document.querySelector<HTMLElement>('#lesson-matches'),lessonList=document.querySelector<HTMLElement>('#lesson-match-list');
let lessonCatalogPromise:Promise<any[]>|undefined;
function lessonCatalog(){return lessonCatalogPromise ||= fetch(withBase('/lessons-catalog.json',base)).then(r=>{if(!r.ok)throw new Error('lessons');return r.json();}).catch(error=>{lessonCatalogPromise=undefined;throw error;});}
function safeLessonUrl(value:string){const url=new URL(value,location.origin);if(url.origin!==location.origin||!url.pathname.startsWith(withBase('/lessons/',base)))throw new Error('不合法的單元網址');return url.pathname;}
function hideLessonMatches(){if(lessonBox){lessonBox.hidden=true;}lessonList?.replaceChildren();}
async function renderLessonMatches(query:string,ticket:number){
  if(!lessonBox||!lessonList)return;
  if(!query){hideLessonMatches();return;}
  try{
    const docs=await lessonCatalog();if(ticket!==sequence)return;
    const ranked=rankColloquial(query,docs).slice(0,3);
    lessonList.replaceChildren(...ranked.map(({doc}:any)=>{const link=element('a','','lesson-match');link.href=safeLessonUrl(doc.url);link.append(element('span',doc.unitCode,'lesson-match-code'),element('strong',doc.title),element('span',doc.summary,'lesson-match-summary'));return link;}));
    lessonBox.hidden=!ranked.length;
  }catch{hideLessonMatches();}
}
const count=document.querySelector<HTMLElement>('#result-count')!;
const pagination=document.querySelector<HTMLElement>('#search-pagination')!;
const notice=document.querySelector<HTMLElement>('#search-notice')!;
const resultsSection=document.querySelector<HTMLElement>('#all-questions')!;
const isHome=resultsSection.dataset.home==='true';
let scrollAfterSearch=false;
let state=parseState(location.search,taxonomy).state;
let sequence=0,composing=false,timer:ReturnType<typeof setTimeout>|undefined;
let enginePromise:Promise<any>|undefined;
let catalogPromise:Promise<any[]>|undefined;
function catalog(){return catalogPromise ||= fetch(withBase('/search-catalog.json',base)).then(r=>{if(!r.ok)throw new Error('catalog');return r.json();}).catch(error=>{catalogPromise=undefined;throw error;});}
const control=(name:string)=>form.elements.namedItem(name) as HTMLInputElement|HTMLSelectElement|RadioNodeList;
function engine(){return enginePromise ||= import(/* @vite-ignore */ withBase('/pagefind/pagefind.js',base)).then(async mod=>{await mod.options({baseUrl:base,excerptLength:32});await mod.filters();return mod;}).catch(error=>{enginePromise=undefined;throw error;});}
function element<K extends keyof HTMLElementTagNameMap>(tag:K,text='',className='') {
  const el=document.createElement(tag);el.textContent=text;if(className)el.className=className;return el;
}
function label(kind:string,id:string){const item=taxonomy[kind].find((x:any)=>x.id===id);return kind==='chapters'?chapterLabel(item)||id:item?.name||item?.title||id;}
function syncForm(){
  for(const key of ['q','chapter','lesson','tool','type'])control(key).value=state[key as keyof typeof state] as string;
  for(const radio of document.querySelectorAll<HTMLInputElement>('input[name=sort]'))radio.checked=radio.value===state.sort;
  syncFilters();
}
function syncFilters(){
  document.querySelector('.main-content')?.classList.toggle('search-mode',!!state.q);
  document.querySelector<HTMLElement>('.browse-switch')!.hidden=!!state.q;
  document.querySelector<HTMLElement>('#all-heading')!.textContent=state.q?'搜尋結果':'完整問題列表';
  document.querySelector<HTMLElement>('#sort-description')!.textContent=state.q?'依搜尋關聯排序':state.sort==='course'?'依章節與小節順序':state.sort==='updated'?'依最近更新':'新手卡關優先';
  const chosen=[state.chapter&&label('chapters',state.chapter),state.type&&label('types',state.type),state.tool&&label('tools',state.tool),state.lesson&&taxonomy.chapters.flatMap((c:any)=>c.lessons).find((l:any)=>l.id===state.lesson)?.title].filter(Boolean);
  document.querySelector<HTMLElement>('#active-filters')!.hidden=!chosen.length;
  document.querySelector<HTMLElement>('#active-filter-label')!.textContent=chosen.join(' · ');
  document.querySelector<HTMLElement>('#filter-summary')!.textContent=chosen.length?` · 已選 ${chosen.length} 項`:'';
  const starters=document.querySelector<HTMLElement>('#starter-questions');
  if(starters)starters.hidden=!!(state.q||chosen.length||state.page>1||state.sort!=='common');
  resultsSection.hidden=isHome&&!state.q&&!chosen.length&&state.page===1&&state.sort==='common';
}
function syncFacetCounts(responses:any[]){
  for(const [index,key] of ['chapter','type','tool'].entries()){
    const response=responses[index],select=control(key) as HTMLSelectElement;
    const counts=response.filters?.[key]||{};
    select.options[0].textContent=({chapter:'全部章節',type:'全部分類',tool:'全部工具'}[key]||'全部')+`（${response.results.length} 題）`;
    for(const option of [...select.options].slice(1)){
      const n=counts[option.value]||0,selected=state[key as keyof typeof state]===option.value;
      option.textContent=`${option.dataset.label}（${n} 題）`;
      option.hidden=!n&&!selected;option.disabled=!n&&!selected;
    }
  }
}
function clearFilters(){state={...state,chapter:'',lesson:'',tool:'',type:'',page:1};syncForm();void run('push');}
function updateUrl(mode:'push'|'replace') {
  const query=serializeState(state),next=root+(query?'?'+query:'');
  if(location.pathname+location.search!==next)history[mode==='push'?'pushState':'replaceState']({},'',next);
  try{sessionStorage.setItem('qa-last-search',next);}catch{}
}
function safeResultUrl(value:string) {
  const url=new URL(value,location.origin);
  if(url.origin!==location.origin||!url.pathname.startsWith(withBase('/questions/qa-',base)))throw new Error('不合法的結果網址');
  return url.pathname;
}
function resultCard(result:any) {
  const m=result.meta||{},card=element('article','','question-card');card.dataset.questionId=m.qaId||'';card.dataset.category=m.type||'';
  const link=element('a','','question-card-link');link.href=safeResultUrl(result.url);
  link.append(element('h2',m.title||'問題'),element('p',(m.summary||'').split(/(?<=[。！？])/u)[0],'card-conclusion'));
  const meta=element('span','','faq-meta'),category=element('span','','category-label');category.dataset.category=m.type||'';
  const dot=element('span','','category-dot');dot.setAttribute('aria-hidden','true');category.append(dot,document.createTextNode(label('types',m.type)));
  meta.append(category,element('span',label('chapters',(m.chapters||'').split(',')[0])+(m.answerStatus==='needs-update'?' · 待更新':'')+(m.contentOrigin==='demo'?' · 示範':'')+(m.questionOrigin==='anticipated'?' · 延伸問題':''),'meta-chapter'));
  link.append(meta);card.append(link);return card;
}
function restoreReadingPosition(){
  try {
    const saved=JSON.parse(sessionStorage.getItem('qa-reading-position')||'null');
    if(!saved||saved.url!==location.pathname+location.search)return;
    sessionStorage.removeItem('qa-reading-position');
    void document.fonts.ready.then(()=>requestAnimationFrame(()=>window.scrollTo({top:Math.max(0,Number(saved.y)||0),behavior:'instant'})));
  }catch{}
}
document.addEventListener('click',event=>{
  if(!(event.target instanceof Element)||!event.target.closest('.question-card-link'))return;
  try{sessionStorage.setItem('qa-last-search',location.pathname+location.search);sessionStorage.setItem('qa-reading-position',JSON.stringify({url:location.pathname+location.search,y:scrollY}));}catch{}
});
function hasActiveSearch(){
  return !!state.q||!!state.chapter||!!state.lesson||!!state.tool||!!state.type||state.page>1||state.sort!=='common';
}
async function run(mode:'push'|'replace'='replace',force=false) {
  const ticket=++sequence;
  updateUrl(mode);
  if(isHome&&resultsSection.hidden){list.replaceChildren();live.setAttribute('aria-busy','false');restoreReadingPosition();return;}
  if(!force&&!hasActiveSearch()){
    staticResults.hidden=false;live.hidden=true;message.hidden=true;pagination.hidden=true;hideLessonMatches();
    list.replaceChildren();syncFilters();restoreReadingPosition();return;
  }
  staticResults.hidden=true;live.hidden=false;message.hidden=true;pagination.hidden=true;list.replaceChildren();
  live.setAttribute('aria-busy','true');count.textContent='正在搜尋…';
  try {
    const pagefind=await engine();if(ticket!==sequence)return;
    const options=queryOptions(state);
    const searchWithFacets=(query:string)=>Promise.all([
      pagefind.search(query||null,options),
      ...['chapter','type','tool'].map(key=>pagefind.search(query||null,{filters:facetFilters(state,key)}))
    ]);
    let [response,...facets]=await searchWithFacets(state.q);
    if(ticket!==sequence)return;
    // Pagefind's index and browser segmenters disagree on 沒有 + 登入.
    // Retry the equivalent 沒 spelling only when the original has no matches
    // anywhere, preserving negation, the visible query and all facet counts.
    if(state.q.includes('沒有')&&response.unfilteredResultCount===0){
      [response,...facets]=await searchWithFacets(state.q.replaceAll('沒有','沒'));
    }
    if(ticket!==sequence)return;
    if(state.q){
      // Keep full-text matches; promote strong title/keyword matches and recover
      // colloquial queries. One candidate set drives results and all facet counts.
      try{
        const documents=await catalog();
        const lexical=rankColloquial(state.q,documents.map((d:any)=>{
          const pair=(translations as Record<string,string[]>)[d.id];
          return pair?{...d,title:d.title+' '+pair[0],summary:d.summary+' '+pair[1]}:d;
        }));
        const exact=await pagefind.search(state.q,{...options,filters:{}});
        const original=await Promise.all(exact.results.map((r:any)=>r.data()));
        // Include the existing negation retry's matches as well.
        const retried=await Promise.all(response.results.map((r:any)=>r.data()));
        const ids=[...new Set([...lexical.map((r:any)=>r.doc.id),...original.map((r:any)=>r.meta.qaId),...retried.map((r:any)=>r.meta.qaId)])];
        const candidates=ids.map(id=>documents.find((d:any)=>d.id===id)).filter(Boolean);
        const result=(doc:any)=>({data:async()=>({url:doc.url,meta:{...doc,qaId:doc.id,chapters:doc.chapterRefs.join(',')}})});
        response={results:candidates.filter(doc=>matchesQuestion({data:doc},state)).map(result)};
        facets=['chapter','type','tool'].map(key=>{
          const subset=candidates.filter(doc=>matchesQuestion({data:doc},state,key));
          const counts:Record<string,number>={};
          for(const doc of subset)for(const value of key==='type'?[doc.type]:doc[key==='chapter'?'chapterRefs':'toolRefs'])counts[value]=(counts[value]||0)+1;
          return {results:subset,filters:{[key]:counts}};
        });
      }catch{/* Pagefind remains available if the supplementary catalog fails. */}
    }
    if(ticket!==sequence)return;
    syncFacetCounts(facets);
    const total=response.results.length,totalPages=Math.max(1,Math.ceil(total/PAGE_SIZE));
    if(state.page>totalPages){state.page=totalPages;updateUrl('replace');}
    const details=await Promise.all(response.results.slice((state.page-1)*PAGE_SIZE,state.page*PAGE_SIZE).map((r:any)=>r.data()));
    if(ticket!==sequence)return;
    count.textContent=`找到 ${total} 個問題`;live.setAttribute('aria-busy','false');
    list.replaceChildren(...details.map(resultCard));syncFilters();restoreReadingPosition();void renderLessonMatches(state.q,ticket);
    if(scrollAfterSearch){scrollAfterSearch=false;form.scrollIntoView({block:'start',behavior:'instant'});}
    if(!total){
      message.hidden=false;
      message.replaceChildren(element('h2','沒有符合的問題'),element('p',state.q?`「${state.q}」沒有找到答案。試試工具名稱、錯誤碼，或放寬篩選條件。`:'試試減少篩選條件，或瀏覽其他章節。'));
      const suggestions=element('div','','search-suggestions');suggestions.append(element('p','換個說法試試：'));
      for(const query of searchSuggestions(state.q)){const button=element('button',query,'outline-button');button.type='button';button.addEventListener('click',()=>{state={...state,q:query,page:1};syncForm();scrollAfterSearch=true;void run('push');});suggestions.append(button);}message.append(suggestions);
      if(state.chapter||state.lesson||state.tool||state.type){const relax=element('button','清除篩選，保留關鍵字','outline-button');relax.type='button';relax.addEventListener('click',clearFilters);message.append(relax);}
      const clear=element('a','查看全部問題','outline-button');clear.href=withBase('/questions/',base);message.append(clear);const ask=element('a','回課程留言提問 ↗','answer-link');ask.href='https://sat.cool/course/201/comment';message.append(ask);
    }
    if(totalPages>1){pagination.hidden=false;pagination.replaceChildren();for(const delta of [-1,0,1]){
      if(delta===0){pagination.append(element('span',`第 ${state.page} / ${totalPages} 頁`));continue;}
      const button=element('button',delta<0?'上一頁':'下一頁','outline-button');button.type='button';button.disabled=state.page+delta<1||state.page+delta>totalPages;
      button.addEventListener('click',()=>{state.page+=delta;void run('push').then(()=>{count.tabIndex=-1;count.focus({preventScroll:true});window.scrollTo({top:count.getBoundingClientRect().top+scrollY-90,behavior:'instant'});});});pagination.append(button);
    }}
  }catch{
    if(ticket!==sequence)return;
    count.textContent='搜尋暫時無法載入';live.setAttribute('aria-busy','false');message.hidden=false;
    const retry=element('button','重試搜尋','outline-button');retry.type='button';retry.addEventListener('click',()=>void run());
    const browse=element('a','按章節瀏覽');browse.href=withBase('/chapters/',base);
    message.replaceChildren(element('h2','搜尋暫時無法載入'),element('p','請檢查連線後重試，或先從章節找到問題。'),retry,browse);
  }
}
function fromForm(mode:'push'|'replace') {
  clearTimeout(timer);sequence++;
  const params=new URLSearchParams();for(const [key,value] of new FormData(form))if(typeof value==='string')params.set(key,value);
  state=parseState(params.toString(),taxonomy).state;scrollAfterSearch=mode==='push'&&!!state.q;syncForm();void run(mode);
}
document.querySelector('#clear-filters')!.addEventListener('click',clearFilters);
form.addEventListener('submit',e=>{e.preventDefault();if(!composing)fromForm('push');});
input.addEventListener('focus',()=>{void engine().catch(()=>{});},{once:true});
input.addEventListener('compositionstart',()=>{composing=true;clearTimeout(timer);sequence++;});
input.addEventListener('compositionend',()=>{composing=false;clearTimeout(timer);sequence++;timer=setTimeout(()=>fromForm('replace'),250);});
input.addEventListener('input',()=>{sequence++;clearTimeout(timer);if(!composing)timer=setTimeout(()=>fromForm('replace'),250);});
for(const select of document.querySelectorAll<HTMLInputElement|HTMLSelectElement>('#search-form select,input[name=sort]'))select.addEventListener('change',()=>{if(select.name==='chapter')control('lesson').value='';fromForm('push');});
window.addEventListener('popstate',()=>{clearTimeout(timer);state=parseState(location.search,taxonomy).state;syncForm();if(isHome){if(hasActiveSearch())void run();else restoreReadingPosition();}else void run('replace',true);});
const initial=parseState(location.search,taxonomy);if(initial.notices.length){notice.hidden=false;notice.textContent=initial.notices.join('。');}
syncForm();if(isHome){if(hasActiveSearch())void run();else restoreReadingPosition();}else void run('replace',true);
