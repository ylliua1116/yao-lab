/*
 * Copyright (c) 2026 Yuli Liu — YAO LAB / 爻间.
 * Original software: PolyForm Shield License 1.0.0; see LICENSE and NOTICE.
 * Classical text content and third-party materials have separate terms.
 */
(() => {
'use strict';
const WORKER_URL='https://yao-lab-ai.ylliua1116.workers.dev';
const TURNSTILE_SITE_KEY='0x4AAAAAAFYJqotK6ft1vC46'; // public key; the secret stays in Worker settings
const $=s=>document.querySelector(s);
const button=$('#run-cloud-ai'), cancel=$('#cancel-cloud-ai'), out=$('#insight-output');
const status=$('#ai-status'), hint=$('#studio-context'), container=$('#turnstile-box');
if(!button||!cancel||!out||!status||!hint||!container)return;
const EN=()=>window.YaoI18n?.english?.()===true;
const L=(zh,en)=>EN()?en:zh;
const error=(code,id)=>Object.assign(Error(code),{code,id});
const cache=new Map(), TTL=5*60*1000;
let active=null, approved=false, loadingScript=null, shown=null, lastStatus={state:'idle',zh:'可以先阅读离线解读。',en:'Start with an offline reading.'};
function setStatus(state,zh,en){lastStatus={state,zh,en};paintStatus();}
function paintStatus(){status.closest('.studio-status').dataset.state=lastStatus.state;status.textContent=L(lastStatus.zh,lastStatus.en);}
function controls(){button.disabled=!!active;cancel.hidden=!active;cancel.textContent=L('停止等待','Stop waiting');button.textContent=active?L('正在解读…','Reading…'):L('云端 AI 深度解读 ↗','Deep Reading with AI ↗');}
function collect(){
 const cur=window.YaoLabCore?.getCurrent?.();
 const value=id=>$(id)?.value.trim()||'';
 const p={locale:EN()?'en':'zh',question:value('#question'),context:value('#ai-context'),goal:value('#ai-goal'),timeframe:value('#ai-timeframe')};
 if(!cur||cur.preview)return null;
 return {...p,primary:cur.primary.name,changed:cur.transformed.name,changing:cur.moving,bits:cur.primary.bits,changedBits:cur.transformed.bits};
}
function key(){return JSON.stringify(collect());}
function refreshHint(){
 const p=collect();
 if(!p){hint.textContent=L('先写问题并完成六爻 ↗','Write a question and cast six lines ↗');return;}
 const lines=p.changing.join(L('、',', '));
 hint.textContent=L('本次卦象', 'Current casting')+' · '+p.primary+' → '+p.changed+' · '+(lines?L('动爻 ', 'Changing lines ')+lines:L('无动爻','No changing lines'))+' ↗';
}
function elem(tag,c,t){const n=document.createElement(tag);if(c)n.className=c;if(t)n.textContent=t;return n;}
function providerLabel(v){return v==='groq'?L('Groq 备用云端','Groq backup'): 'Cloudflare Workers AI';}
function show(result,k,cached){
 const card=elem('article','cloud-ai-result');
 const meta=elem('div','studio-output-meta',[providerLabel(result.provider),cached?L('本页缓存','Session cache'):''].filter(Boolean).join(' · '));
 card.append(meta,elem('h3',null,L('你的情境解读','Your reading')));
 let chapter=null;
 const parts=result.answer.trim().split(/\r?\n/);
 const heading=/^\s*(?:#{1,4}\s*)?(?:\*\*)?[【\[]?(本卦|动爻|变卦|之卦|综合与建议|Primary hexagram|Changing lines|Transformed hexagram|Reflection\s*(?:&|and)\s*next steps)[】\]]?(?:\*\*)?\s*[:：]?\s*(.*)$/i;
 for(const line of parts){
  if(!line.trim())continue;
  const hit=line.match(heading);
  if(hit){chapter=elem('section','studio-result-chapter');chapter.append(elem('h4',null,hit[1]));card.append(chapter);if(hit[2])chapter.append(elem('p',null,hit[2]));}
  else{if(!chapter){chapter=elem('section','studio-result-chapter');card.append(chapter);}chapter.append(elem('p',null,line));}
 }
 out.replaceChildren(card);
 shown={key:k};
 window.YaoInsight?.setLatest?.(result.answer);
 setStatus('done','解读完成 · 可在右侧阅读与复制','Reading ready · Read or copy the result');
}
function hasCurrentResult(){return shown?.key===key()&&!!out.querySelector('.cloud-ai-result');}
function loadTurnstile(){
 if(window.turnstile)return Promise.resolve(window.turnstile);
 if(loadingScript)return loadingScript;
 loadingScript=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  const fail=()=>{clearTimeout(timer);script.remove();reject(error('VERIFY_SCRIPT'));};
  const timer=setTimeout(fail,12000);
  script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.async=true;
  script.onload=()=>{clearTimeout(timer);window.turnstile?resolve(window.turnstile):fail();};
  script.onerror=fail;
  document.head.append(script);
 }).catch(e=>{loadingScript=null;throw e;});
 return loadingScript;
}
function withCancel(p,signal){
 if(signal.aborted)return Promise.reject(error('CANCELLED'));
 return new Promise((resolve,reject)=>{
  const abort=()=>reject(error('CANCELLED'));
  signal.addEventListener('abort',abort,{once:true});
  p.then(resolve,reject).finally(()=>signal.removeEventListener('abort',abort));
 });
}
async function humanToken(signal){
 const t=await withCancel(loadTurnstile(),signal);
 if(signal.aborted)throw error('CANCELLED');
 return new Promise((resolve,reject)=>{
  let id, ended=false;
  function done(e,token){
   if(ended)return;
   ended=true;
   clearTimeout(timer);
   signal.removeEventListener('abort',abort);
   queueMicrotask(()=>{try{if(id!=null)t.remove(id);}catch{}});
   e?reject(e):resolve(token);
  }
  const abort=()=>done(error('CANCELLED'));
  const timer=setTimeout(()=>done(error('VERIFY_TIMED_OUT')),65000);
  signal.addEventListener('abort',abort,{once:true});
  // A fresh widget binds new callbacks to this request, including retry after cache misses.
  try{
   id=t.render(container,{sitekey:TURNSTILE_SITE_KEY,action:'divine',appearance:'interaction-only',execution:'execute',theme:'dark',size:'flexible',retry:'never',
    callback:token=>done(null,token),'error-callback':()=>{done(error('VERIFY_WIDGET'));return true;},
    'expired-callback':()=>done(error('VERIFY_EXPIRED')),'timeout-callback':()=>done(error('VERIFY_TIMED_OUT'))});
   if(!ended)t.execute(id);
  }catch{done(error('VERIFY_WIDGET'));}
 });
}
async function fetchReading(p,token,signal){
 const time=AbortSignal.timeout(60000);
 const joint=AbortSignal.any([time,signal]);
 try{
  const res=await fetch(WORKER_URL+'/api/divine',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...p,turnstileToken:token}),cache:'no-store',signal:joint});
  const d=await res.json().catch(e=>{if(joint.aborted)throw e;return {};});
  if(!res.ok)throw error(d.primaryCode==='PRIMARY_TIMEOUT'&&d.code==='CLOUD_UNAVAILABLE'?'MODEL_TIMEOUT':d.code||('HTTP_'+res.status),d.requestId);
  if(typeof d.answer!=='string'||!d.answer.trim())throw error('EMPTY_CLOUD',d.requestId);
  return d;
 }catch(e){
  if(signal.aborted)throw error('CANCELLED');
  if(time.aborted)throw error('CLOUD_TIMED_OUT');
  throw (e.code&&typeof e.code==='string'?e:error('CLOUD_NETWORK'));
 }
}
const messages={
 VERIFY_SCRIPT:['加载不到验证组件。请检查网络或浏览器拦截设置。','Could not load verification. Check your network or browser blocking settings.'],
 VERIFY_TIMED_OUT:['人机验证超时，尚未调用模型。可重新验证。','Verification timed out before the AI was called. Try verifying again.'],
 VERIFY_EXPIRED:['验证已过期，请再点一次云端解读。','Verification expired. Start a fresh reading.'],
 VERIFY_WIDGET:['验证组件没有完成验证，尚未调用模型。','The verification widget did not complete. No model was called.'],
 TURNSTILE_FAILED:['服务端未通过这次验证，请再试一次。','The server could not confirm verification. Try again.'],
 TURNSTILE_NETWORK:['Worker 连接验证服务失败。','The Worker could not reach the verification service.'],
 NOT_CONFIGURED:['云端服务的必要配置未就绪。','Cloud service configuration is incomplete.'],
 RATE_LIMITED:['请求过于频繁，等一分钟再试。','Too many requests. Wait a minute before trying again.'],
 CLOUD_TIMED_OUT:['已完成人机验证，但云端没有及时返回。','Verification passed, but the cloud did not respond in time.'],
 CLOUD_NETWORK:['未能连接云端接口。可以检查网络，或继续离线读卦。','Could not reach the cloud endpoint. Check the network or keep reading offline.'],
 MODEL_TIMEOUT:['主模型没有按时生成，备用也未完成。','The primary model timed out and the backup did not finish.'],
 CLOUD_UNAVAILABLE:['云端模型暂未能生成解读。','The cloud models could not generate a reading.'],
 EMPTY_CLOUD:['云端返回了空白解读。','The cloud returned an empty reading.'],
 BAD_QUESTION:['请至少填写四个字符的具体问题。','Enter a specific question of at least four characters.'],
 BAD_HEXAGRAM:['卦象数据不完整，请重新起卦后再试。','Cast again; the hexagram could not be validated.'],
 CANCELLED:['已停止等待，仍可离线读卦。','Stopped waiting. Offline reading remains available.'],
 STALE:['问题或卦象已改变。请按当前内容重新生成。','Your question or casting changed. Start a new reading for the current inputs.']
};
function showIssue(e,k){
 const [zh,en]=messages[e.code]||['云端未能完成本次请求，请稍后再试。','The cloud could not complete this request. Try again later.'];
 const id=typeof e.id==='string'&&/^[\w-]{6,32}$/.test(e.id)?e.id:'';
 setStatus(e.code==='CANCELLED'?'idle':'error',zh+(id?' 请求号：'+id:''),en+(id?' Request ID: '+id:''));
 if(e.code==='CANCELLED'||e.code==='STALE'||e.code?.startsWith('BAD_')||key()!==k||hasCurrentResult())return;
 window.YaoInsight?.localInsight?.(true);
 out.prepend(elem('div','cloud-fallback-note',L('当前显示离线解读。','Showing the offline reading.')));
}
button.addEventListener('click',async()=>{
 if(active)return;
 const p=collect();
 if(!p){setStatus('error','请先写问题并完成六爻起卦。','Write a question and cast six lines first.');return;}
 const k=JSON.stringify(p);
 if(p.question.length<4){showIssue(error('BAD_QUESTION'),k);return;}
 for(const [k,v] of cache)if(Date.now()-v.created>=TTL)cache.delete(k);
 const memo=cache.get(k);
 if(memo){show(memo.result,k,true);return;}
 if(!approved){
  approved=confirm(L('云端解读会把本次问题、所填背景和卦象提交给 Cloudflare。若主模型不可用且站点启用了备用，可能改由 Groq 处理。请不要提交敏感信息，是否继续？','Your question, optional context and hexagram will be sent to Cloudflare and may go to Groq if a configured fallback is needed. Avoid sensitive information. Continue?'));
  if(!approved){setStatus('idle','没有上传内容，仍可离线读卦。','Nothing was uploaded. Offline reading is available.');return;}
 }
 const run=new AbortController();active=run;controls();
 try{
  setStatus('busy','正在做人机验证，尚未调用模型…','Verifying. The AI has not been called…');
  const token=await humanToken(run.signal);
  if(key()!==k)throw error('STALE');
  setStatus('busy','验证已通过，正在生成解读…','Verification passed. Generating your reading…');
  const d=await fetchReading(p,token,run.signal);
  if(key()!==k)throw error('STALE');
  cache.set(k,{result:d,created:Date.now()});
  if(cache.size>16)cache.delete(cache.keys().next().value);
  show(d,k,false);
 }catch(e){showIssue(e,k);}
 finally{if(active===run)active=null;controls();}
});
cancel.addEventListener('click',()=>active?.abort());
$('#run-local')?.addEventListener('click',()=>{active?.abort();shown=null;if(!active)setStatus('idle','当前显示离线解读。','Showing the offline reading.');},true);
$('#ask-ai')?.addEventListener('click',()=>{active?.abort();shown=null;},true);
['#ai-context','#ai-goal','#ai-timeframe'].forEach(s=>$(s)?.addEventListener('input',()=>{if(shown&&!hasCurrentResult()){shown=null;window.YaoInsight?.localInsight?.(true);setStatus('idle','已修改背景，可重新生成云端解读。','Context updated. Start a fresh reading when ready.');}}));
window.addEventListener('yao-reading-update',()=>{refreshHint();if(shown&&!hasCurrentResult()){shown=null;setStatus('idle','内容已更新，可以重新解读。','Inputs updated. A fresh reading is available.');}});
window.addEventListener('yao-language-change',()=>{controls();paintStatus();refreshHint();});
window.YaoCloudUI={hasCurrentResult};
controls();paintStatus();refreshHint();
})();
