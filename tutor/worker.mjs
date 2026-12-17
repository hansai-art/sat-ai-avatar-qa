import {handle} from './api.mjs';
export default {
 async fetch(request,env){
  const path=new URL(request.url).pathname;
  if(path!=='/api/ask'&&path!=='/api/feedback')return env.ASSETS.fetch(request);
  if(request.method!=='POST')return new Response(null,{status:405,headers:{Allow:'POST'}});
  return handle({request,env},path==='/api/feedback');
 }
};
