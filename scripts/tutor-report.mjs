// Pipe the JSON result of SELECT report FROM reports ORDER BY week DESC LIMIT 1.
import {readFileSync} from 'node:fs';
const raw=JSON.parse(readFileSync(0,'utf8'));
const r=JSON.parse(raw[0].results[0].report);
const escape=s=>String(s??'—').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const pct=n=>n==null?'無資料':(n*100).toFixed(1)+'%';
const list=(rows,fn)=>rows.map(x=>'<li>'+escape(fn(x))+'</li>').join('')||'無';
console.log(`<!doctype html><meta charset="utf-8"><title>AI 助教週報</title>
<style>body{font:16px/1.5 system-ui;color:#143437;max-width:850px;margin:auto;padding:2em}h2{font-size:18px;border-bottom:1px solid #ccd}li{overflow-wrap:anywhere}@media print{body{font-size:11pt;padding:0}details{display:none}}</style>
<h1>AI 助教週報 · ${escape(r.week)} 起七天</h1>
<p>提問 ${r.questions} 次，${r.devices} 台匿名裝置，答出 ${pct(r.answerRate)}，回饋解決率 ${pct(r.resolutionRate)}（${r.votes} 票），前往留言 ${r.referrals} 題，估計費用 US$ ${r.usd.toFixed(4)}</p>
<p>AI 平均回覆 ${r.response_ms==null?'無資料':(r.response_ms/1000).toFixed(1)+' 秒'}，老師平均等待 ${r.wait_days==null?'尚未登錄':r.wait_days.toFixed(1)+' 天'}，上線前 83 題平均 1.5 天。</p>
<h2>待補題目（共 ${r.missing.length} 種）</h2><ol>${list(r.missing.slice(0,5),x=>x.n+' 次 · '+x.question_masked.slice(0,55))}</ol>
<h2>問答異動與考試</h2>${list(r.releases,x=>[x.id,x.changes,x.exam,x.decision].join(' · '))}
<h2>事件</h2>${list(r.events,x=>x.code+' × '+x.n)}
<p>請回覆下週優先補充的題目。另有 ${r.corrections.length} 題回報未解決，待團隊核對。</p>
<details><summary>完整遮蔽題單</summary><ol>${list(r.missing,x=>x.question_masked)}</ol></details>`);
