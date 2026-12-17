const day=86400000;
export async function weekly(db,now){
 const local=new Date(now+8*3600000);
 const end=Math.floor(+local/day)*day-28800000-((local.getUTCDay()+6)%7)*day;
 const start=end-7*day,week=new Date(start+28800000).toISOString().slice(0,10);
 const run=(query,...args)=>db.prepare(query).bind(...args);
 const range=' WHERE created_at>=? AND created_at<? ';
 const ask=' FROM asks '+range+' AND is_test=0 ';
 const rows=async query=>(await run(query,start,end).all()).results;
 const totals=(await rows(`SELECT count(*) questions,count(distinct anon_id) devices,
 count(CASE WHEN status='answered' THEN 1 END) answered,
 count(CASE WHEN feedback='yes' THEN 1 END) resolved,count(feedback) votes,
 coalesce(sum(referred),0) referrals,coalesce(sum(cost_usd),0) usd,
 avg(CASE WHEN status='answered' THEN latency_ms END) response_ms,
 avg(julianday(replied_day)-julianday(date(created_at/1000,'unixepoch','+8 hours'))) wait_days`+ask))[0];
 const report={week,...totals,answerRate:totals.questions?totals.answered/totals.questions:null,
 resolutionRate:totals.votes?totals.resolved/totals.votes:null,
 missing:await rows("SELECT question_masked,count(*) n"+ask+" AND status='not_found' GROUP BY question_masked ORDER BY n DESC"),
 corrections:await rows("SELECT question_masked,source_ids"+ask+" AND feedback='no'"),
 releases:await rows('SELECT id,changes,exam,decision FROM releases'+range),
 events:await rows('SELECT code,sum(affected) n FROM incidents'+range+' AND is_test=0 GROUP BY code')};
 const cutoff=new Date(now);
 cutoff.setUTCFullYear(cutoff.getUTCFullYear()-3);
 await db.batch([
  run('INSERT OR IGNORE INTO reports VALUES(?,?,?)',week,now,JSON.stringify(report)),
  run('DELETE FROM asks WHERE created_at<?',now-90*day),
  ...['reports','incidents','releases'].map(table=>run('DELETE FROM '+table+' WHERE created_at<?',+cutoff))
 ]);
 return report;
}
export default {async scheduled(event,env){await weekly(env.DB,event.scheduledTime)}};
