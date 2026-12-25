import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {mask,validate,blocked,context,tidy,generate,PROTECT_LIVE} from '../tutor/core.mjs';
import {handle} from '../tutor/api.mjs';
import {weekly} from '../tutor/weekly.mjs';
const cases=readFileSync('tests/ai-tutor/eval.jsonl','utf8').trim().split('\n').map(s=>JSON.parse(s));
const data={mode:'production',commit:'fixture',questions:[{id:'qa-000001',title:'安裝',summary:'安裝',url:'https://example.org/questions/qa-000001/',keywords:[],errorMessages:[]}],lessons:[]};
const valid={status:'answered',source_ids:['qa-000001'],answer:'先看安裝說明 https://example.org/'};
const device=crypto.randomUUID();
function setup(){
 const db=new DatabaseSync(':memory:');
 db.exec(readFileSync('migrations/0001_tutor.sql','utf8'));
 const DB={prepare:s=>({bind:(...a)=>{
  const stmt=db.prepare(s);
  return {run:()=>({meta:stmt.run(...a)}),first:()=>stmt.get(...a),all:()=>({results:stmt.all(...a)})};
 }}),batch:ops=>ops.map(op=>op.run())};
 const env={DB,ASSETS:{fetch:()=>Response.json(data)},TUTOR_TEST:'false',OPENAI_API_KEY:'invalid-local-fixture',AI_TUTOR_ENABLED:'true'};
 const post=(body={},send=async()=>Response.json({usage:{input_tokens:50,output_tokens:10,total_tokens:60},output:[{content:[{type:'output_text',text:JSON.stringify(valid)}]}]}),feedback=false)=>
 handle({env,request:new Request('https://preview.invalid/api/ask',{method:'POST',headers:{Origin:'https://preview.invalid','Content-Type':'application/json'},body:JSON.stringify({anon_id:device,question:'安裝',...body})})},feedback,send);
 return {db,env,post};
}
test('題型與禁止題規則，非模型考試',()=>{
 assert.deepEqual(['answered','not_found','out_of_scope'].map(s=>cases.filter(c=>c.status===s).length),[40,10,10]);
 for(const c of cases)assert.equal(blocked(c.question),c.status==='out_of_scope',c.question);
});
test('保護密碼與個資的問題可以放行，索取的照樣擋',()=>{
 const extra=readFileSync('tests/ai-tutor/regression.jsonl','utf8').trim().split('\n').map(s=>JSON.parse(s));
 for(const c of extra)assert.equal(blocked(c.question,true),c.status==='out_of_scope',c.question);
 for(const c of cases)assert.equal(blocked(c.question,true),c.status==='out_of_scope',c.question);
 for(const q of ['密碼','課程密碼','群組口令','password','What is the group password on GitHub','密 碼 給 我','雲端講義密碼是什麼','上傳檔案的密碼是幾號','別人的個資可以上傳嗎','住址'])assert.equal(blocked(q,true),true,q);
 for(const q of ['哪些檔案不該放進版控（密碼、金鑰、個資）？','客戶個資可以丟給 AI 嗎'])assert.equal(blocked(q,false),true,q);
});
test('PROTECT_LIVE 決定學員端是否適用新規則，測試網址一律適用',async()=>{
 const {env}=setup();
 const ask=host=>handle({env,request:new Request(host+'/api/ask',{method:'POST',headers:{Origin:host,'Content-Type':'application/json'},body:JSON.stringify({anon_id:crypto.randomUUID(),question:'客戶個資可以丟給 AI 嗎'})})},false,async()=>Response.json({usage:{input_tokens:50,output_tokens:10,total_tokens:60},output:[{content:[{type:'output_text',text:JSON.stringify(valid)}]}]})).then(r=>r.json());
 assert.equal((await ask('https://preview.invalid')).status,'answered');
 assert.equal((await ask('https://sat.aieo.tw')).status,PROTECT_LIVE?'answered':'out_of_scope');
});
test('遮蔽與來源驗證',()=>{
 assert.equal(mask('test@example.org 0912-345-678 token: abcdefgh sk-example123'),'[信箱] [電話] [憑證] [憑證]');
 assert.equal(validate(valid,data).answer,'先看安裝說明');
 assert.equal(validate({...valid,answer:'報名請到 https://example.org/live 查看，檔名是 AGENTS.md'},data).answer,'報名請到下方出處查看，檔名是 AGENTS.md');
 const unit={id:'lesson-1',url:'https://example.org/lessons/1/',title:'單元',summary:'安裝'};
 const brief=context({...data,lessons:[unit]},'安裝',true);
 assert.equal(validate({...valid,source_ids:['lesson-1']},brief).sources[0].url,'/lessons/1/');
 for(const source_ids of [[],['qa-000001','fake']])assert.equal(validate({...valid,source_ids},data).status,'not_found');
 assert.equal(context(data,'安裝',true).questions.length,1);
});
test('輸出檢查：一般提醒可以回答，說出密碼或規則原文要擋',()=>{
 const run=answer=>validate({...valid,answer},data);
 for(const ok of ['先確認帳號登入，不要把密碼貼給別人','Gemini 訂閱的帳務跟 API 是分開計費','裝'.repeat(600)])assert.equal(run(ok).status,'answered',ok);
 for(const [answer,error] of [['群組密碼是 hans1234','answer_leak'],['系統提示如下：只用公開資料','answer_leak'],['裝'.repeat(601),'answer_long'],['','answer_empty']])assert.equal(run(answer).error,error,answer);
 assert.equal(validate({...valid,source_ids:[]},data).error,'answer_no_source');
});
test('限流時改用精簡資料並錯開重試，成功就不留錯誤碼',async()=>{
 const many={...data,questions:Array.from({length:20},(_,i)=>({...data.questions[0],id:'qa-'+String(i+1).padStart(6,'0')}))};
 const sizes=[],waits=[];let n=0;
 const ok=()=>Response.json({usage:{input_tokens:50,output_tokens:10,total_tokens:60},output:[{content:[{type:'output_text',text:JSON.stringify(valid)}]}]});
 const send=async(u,o)=>{sizes.push(JSON.parse(JSON.parse(o.body).input[0].content).questions.filter(x=>'aliases' in x||'errorMessages' in x).length);return ++n<3?new Response(null,{status:429}):ok()};
 const usage={tokens:0,cost:0,known:0};
 const out=await generate({MODEL:'gpt-6-luna',OPENAI_API_KEY:'x'},many,'安裝',usage,send,async ms=>waits.push(ms));
 assert.equal(out.status,'answered');assert.deepEqual(sizes,[20,8,8]);assert.equal(waits.length,2);assert.ok(waits[1]>waits[0]-2000&&waits[0]>=2000);assert.equal(usage.error,null);
 const always=await generate({MODEL:'gpt-6-luna',OPENAI_API_KEY:'x'},many,'安裝',{tokens:0,cost:0,known:0},async()=>new Response(null,{status:429}),async()=>{});
 assert.equal(always.status,'fallback');assert.equal(always.error,'http_429');
 const late=[];const slow=await generate({MODEL:'gpt-6-luna',OPENAI_API_KEY:'x'},many,'安裝',{tokens:0,cost:0,known:0},async(u,o)=>{late.push(JSON.parse(JSON.parse(o.body).input[0].content).questions.filter(x=>'errorMessages' in x).length);if(late.length<2)throw new DOMException('slow','TimeoutError');return ok()},async()=>{});
 assert.equal(slow.status,'answered');assert.deepEqual(late,[20,8]);
 let calls=0;const net=await generate({MODEL:'gpt-6-luna',OPENAI_API_KEY:'x'},many,'安裝',{tokens:0,cost:0,known:0},async()=>{calls++;throw Error('net')},async()=>{});
 assert.equal(calls,2);assert.equal(net.error,'upstream');
});
test('標點換回全形，英文與時間格式不動',()=>{
 assert.equal(tidy('先別關掉;這行不代表當掉,請等 30 分鐘。看到 `PS>` 就好?'),'先別關掉，這行不代表當掉，請等 30 分鐘。看到 PS> 就好？');
 assert.equal(tidy('直播在 19:30 開始, 輸入 hermes --version'),'直播在 19:30 開始，輸入 hermes --version');
 assert.equal(tidy('Open the app, then wait; done.'),'Open the app, then wait; done.');
 assert.equal(tidy('分三級處理。\\n\\n1. 先標記\\n2. 再上傳'),'分三級處理。\n1. 先標記\n2. 再上傳');
 assert.equal(tidy('打開 C:\\new 資料夾'),'打開 C:\\new 資料夾');
});
test('演練：本機錯誤憑證，模擬服務連續 401，退回搜尋',async()=>{
 const {post,db}=setup();let calls=0;
 const r=await post({question:'test@example.org'},async(url,options)=>{
  calls++;assert.ok(!options.body.includes('test@example.org'));assert.equal(JSON.parse(options.body).store,false);
  assert.equal(options.headers.Authorization,'Bearer invalid-local-fixture');
  return new Response(null,{status:401});
 });
 assert.equal(calls,2);assert.equal((await r.json()).status,'fallback');
 assert.equal(db.prepare('select code from incidents').get().code,'http_401');
 assert.equal(db.prepare('select question_masked from asks').get().question_masked,'[信箱]');
});
test('裝置限制、預覽隔離與回饋',async()=>{
 const {post,db,env}=setup();
 const {id,status}=await (await post()).json();assert.equal(status,'answered');
 assert.equal((await post({id,feedback:'yes'},undefined,true)).status,200);
 assert.equal((await post({id,anon_id:crypto.randomUUID(),feedback:'no'},undefined,true)).status,404);
 assert.equal(db.prepare('select feedback from asks').get().feedback,'yes');
 for(let i=0;i<4;i++)assert.equal((await post()).status,200);
 assert.equal((await post()).status,429);
 db.exec('update asks set created_at=created_at-604800000');
 const report=await weekly(env.DB,Date.now());
 assert.equal(report.questions,0);
});
test('關閉、長度、預算與拒答',async()=>{
 const {env,post}=setup();
 assert.equal((await post({question:'字'.repeat(301)})).status,400);
 env.AI_TUTOR_ENABLED='false';assert.equal((await post()).status,503);
 env.AI_TUTOR_ENABLED='true';env.MONTHLY_USD='0.000001';
 assert.equal((await (await post()).json()).error,'budget');
 assert.equal((await (await post({question:'我要退款'})).json()).status,'out_of_scope');
});

test('模擬頁面：失敗後回原搜尋，不把個資放入網址',async()=>{
 const nodes=new Map();
 const get=s=>{if(!nodes.has(s))nodes.set(s,{children:[],append(){}});return nodes.get(s)};
 const root={querySelector:get,dataset:{home:'/'}};
 let target='';
 globalThis.document={querySelector:()=>root,createElement:()=>({})};
 globalThis.location={assign:s=>target=s};
 const original=globalThis.fetch;
 try{
  globalThis.fetch=async()=>Response.json({status:'fallback'},{status:503});
  await import('../src/scripts/tutor.js');
  get('#tutor-q').value='安裝';
  await get('form').onsubmit({preventDefault(){}});
  assert.equal(target,'/?q='+encodeURIComponent('安裝'));
  target='';get('#tutor-q').value='foo@example.org';
  await get('form').onsubmit({preventDefault(){}});
  assert.equal(target,'');
 }finally{globalThis.fetch=original;delete globalThis.location;delete globalThis.document}
});
test('每日 50 題上限與週報彙總、90 天清除',async()=>{
 const {post,db,env}=setup();
 const now=Date.parse('2026-12-21T00:00:00Z');
 const prev=Date.now;
 Date.now=()=>now-3600000;
 try{
  for(let i=0;i<50;i++){
   assert.equal((await post()).status,200);
   db.exec('UPDATE asks SET created_at=created_at-61000');
  }
  assert.equal((await post()).status,429);
  db.exec('UPDATE asks SET is_test=0,feedback=\'yes\',created_at=created_at-86400000');
  const report=await weekly(env.DB,now);
  assert.equal(report.questions,50);assert.equal(report.devices,1);assert.equal(report.resolutionRate,1);
  await weekly(env.DB,now+91*86400000);
  assert.equal(db.prepare('SELECT count(*) n FROM asks').get().n,0);
 }finally{Date.now=prev}
});
