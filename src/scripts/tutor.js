const root=document.querySelector('#tutor');
if(root){
 const get=s=>root.querySelector(s);
 const input=get('#tutor-q'), form=get('form'), status=get('[role=status]');
 const actions=get('.feedback-actions'), handoff=get('.handoff'), template=get('#tutor-template');
 let device=crypto.randomUUID(), current;
 try{
  device=localStorage.getItem('tutor-id')||device;
  localStorage.setItem('tutor-id',device);
 }catch{}
 const post=(path,payload)=>fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,anon_id:device}),keepalive:true});
 const feedback=feedback=>post('feedback',{feedback,id:current});
 root.hidden=false;
 form.onsubmit=async e=>{
  e.preventDefault();
  if(!input.value.trim()||get('form button').disabled)return;
  get('form button').disabled=true;
  actions.hidden=handoff.hidden=true;
  status.textContent='正在查詢問答庫…';
  try{
   const res=await post('ask',{question:input.value});
   const data=await res.json();
   if(!res.ok){
    if(data.question)input.value=data.question;
    throw Error(data.error);
   }
   current=data.id;
   status.textContent=data.answer;
   for(const item of data.sources){
    const link=document.createElement('a');
    link.href=item.url;link.textContent='出處 · '+item.title;
    status.append(document.createElement('br'),link);
   }
   template.value='我的問題：'+data.question+'\n裝置與軟體版本：\n操作步驟：\n卡住的地方或錯誤訊息：\n參考題號：'+data.sources.map(x=>x.id).join('、');
   actions.hidden=data.status!=='answered';
   handoff.hidden=!actions.hidden;
  }catch(err){
   status.textContent=err.message==='rate'?'已達提問次數上限，請先用搜尋。':'助教暫時無法使用，請用原本的搜尋。';
   const link=document.createElement('a');
   link.textContent='搜尋問答庫';
   link.href=root.dataset.home;
   // Mask again before constructing a search URL.
   try{
    const {mask}=await import('../../tutor/mask.mjs');
    const q=mask(input.value).trim();
    if(q&&!q.includes('['))link.href+='?q='+encodeURIComponent(q);
    status.append(' ',link);
    if(q&&!q.includes('['))location.assign(link.href);
   }catch{status.append(' ',link)}
  }finally{get('form button').disabled=false}
 };
 [...actions.children].forEach((button,i)=>button.onclick=async()=>{
  const id=current;
  if(i)handoff.hidden=false;
  let ok=false;
  try{ok=(await feedback(i?'no':'yes')).ok}catch{}
  if(id===current){
   actions.hidden=ok;
   status.append(ok?'\n已收到回饋，謝謝你。':'\n回饋未儲存，請再試一次。');
  }
 });
 get('.handoff button').onclick=async()=>{
  try{await navigator.clipboard.writeText(template.value);get('.handoff button').textContent='已複製'}
  catch{template.select()}
 };
 get('.handoff a').onclick=()=>{feedback('refer').catch(()=>{})};
}
