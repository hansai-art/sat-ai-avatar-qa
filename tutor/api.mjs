import {blocked,mask,generate,validate,context,PROTECT_LIVE} from './core.mjs';
const uuid=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const fallback=(error,status=503)=>reply({status:'fallback',error},status);
export async function handle({request,env},feedback=false,send=fetch){
 const url=new URL(request.url);
 if(request.headers.get('Origin')!==url.origin||!request.headers.get('Content-Type')?.startsWith('application/json'))return fallback('origin',403);
 const db=env.DB;
 const sql=(s,...values)=>db.prepare(s).bind(...values);
 const now=Date.now(),id=crypto.randomUUID();
 const test=Number(url.hostname!=='sat.aieo.tw'||env.TUTOR_TEST!=='false');
 const event=code=>sql('INSERT INTO incidents(id,created_at,code,affected,is_test) VALUES(?,?,?,?,?)',id,now,code,1,test);
 try{
  const raw=await request.text();
  if(raw.length>4096)return fallback('size',413);
  const b=JSON.parse(raw);
  if(!uuid.test(b.anon_id))return fallback('device',400);
  if(feedback){
   if(!uuid.test(b.id)||!['yes','no','refer'].includes(b.feedback))return fallback('feedback',400);
   const set=b.feedback==='refer'?'referred=1':'feedback=?';
   const args=b.feedback==='refer'?[]:[b.feedback];
   const result=await sql("UPDATE asks SET "+set+" WHERE id=? AND anon_id=? AND status IN ('answered','not_found','out_of_scope')",...args,b.id,b.anon_id).run();
   return reply({ok:!!result.meta.changes},result.meta.changes?200:404);
  }
  if(typeof b.question!=='string'||!b.question.trim()||[...b.question].length>300)return fallback('question',400);
  const q=mask(b.question.trim());
  if(env.AI_TUTOR_ENABLED!=='true'||!(await sql("SELECT enabled FROM switches WHERE name=?",'tutor').first()).enabled)return fallback('disabled');
  const model=env.MODEL||'gpt-6-luna';
  const cap=Number(env.MONTHLY_USD||10);
  if(!env.OPENAI_API_KEY||!['gpt-6-luna','gpt-6.1-terra'].includes(model)||!(cap>0&&cap<=20)){
   await event('configuration').run();return fallback('configuration');
  }
  const data=await (await env.ASSETS.fetch(new URL('/tutor-context.json',url))).json();
  if(data.mode!=='production'||!data.commit)throw Error();
  const protect=PROTECT_LIVE||!!test;
  const deny=blocked(q,protect);
  // Reserve both attempts atomically. UTF-8 byte length bounds token count with framing margin.
  const packed=context(data,q,model==='gpt-6.1-terra'||env.SHORT_CONTEXT==='true');
  const reserve=deny?0:2*(new TextEncoder().encode(JSON.stringify(packed)).length+12000)*(model==='gpt-6-luna'?0.1:1)/1e6;
  const local=new Date(now+28800000);
  const midnight=Math.floor((now+28800000)/86400000)*86400000-28800000;
  const month=Date.UTC(local.getUTCFullYear(),local.getUTCMonth(),1)-28800000;
  const result=await sql(`INSERT INTO asks(id,created_at,anon_id,question_masked,model,release_id,is_test,reserved)
   SELECT ?,?,?,?,?,?,?,? WHERE
   (SELECT count(*) FROM asks WHERE anon_id=? AND created_at>?)<5 AND
   (SELECT count(*) FROM asks WHERE anon_id=? AND created_at>=?)<50 AND
   (SELECT coalesce(sum(cost_usd+reserved),0) FROM asks WHERE created_at>=?)+?<=?`,
   id,now,b.anon_id,q,model,(env.RELEASE_ID||'R002')+'@'+data.commit,test,reserve,b.anon_id,now-60000,b.anon_id,midnight,month,reserve,cap).run();
  if(!result.meta.changes){
   const used=await sql('SELECT coalesce(sum(cost_usd+reserved),0) AS total FROM asks WHERE created_at>=?',month).first();
   if(used.total+reserve>cap){await event('budget').run();return fallback('budget')}
   return fallback('rate',429);
  }
  const usage={tokens:0,cost:0,known:0};
  // 直播或公告後常常很多人同時問。一分鐘超過 8 題就先用精簡資料，避免撞到 OpenAI 每分鐘用量上限。
  const recent=await sql('SELECT count(*) AS n FROM asks WHERE created_at>?',now-60000).first();
  const short=recent.n>8||(test&&request.headers.get('X-Tutor-Short')==='1');
  const out=deny?validate({status:'out_of_scope',source_ids:[]},data):await generate({...env,MODEL:model,EN:b.lang==='en',PROTECT:protect,SHORT_CONTEXT:short?'true':env.SHORT_CONTEXT},data,q,usage,send);
  const error=out.error||usage.error||null;
  const writes=[sql('UPDATE asks SET status=?,source_ids=?,latency_ms=?,tokens=?,cost_usd=?,reserved=?,error_code=? WHERE id=?',
   out.status,JSON.stringify(out.sources.map(s=>s.id)),Date.now()-now,usage.tokens,usage.cost,
   usage.error&&['timeout','upstream'].includes(usage.error)?reserve/2*(2-usage.known):0,error,id)];
  if(error)writes.push(event(error));
  await db.batch(writes);
  return reply({...out,id,question:q},out.status==='fallback'?503:200);
 }catch{
  try{await event('internal').run()}catch{console.error('tutor storage unavailable')}
  return fallback('internal');
 }
}
