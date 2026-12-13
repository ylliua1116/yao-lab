// Node regression of cloud-ai.js in a minimal DOM/Turnstile/network fixture.
// No production verification or model calls occur in this test.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
class Element {
 constructor(){this.children=[];this.listeners={};this.dataset={};this.value='';this.hidden=false;this.textContent='';}
 addEventListener(event,fn){(this.listeners[event]??=[]).push(fn);}
 async act(event){for(const fn of this.listeners[event]||[])await fn();}
 append(...children){this.children.push(...children);}
 prepend(...children){this.children.unshift(...children);}
 replaceChildren(...children){this.children=children;}
 querySelector(sel){return this.children.find(x=>x.className===sel.slice(1));}
 closest(){return this;}
}
const ids=['run-cloud-ai','cancel-cloud-ai','insight-output','ai-status','studio-context','turnstile-box','question','ai-context','ai-goal','ai-timeframe','run-local','ask-ai'];
const el=Object.fromEntries(ids.map(n=>[n,new Element()]));
let count=0, copied, english=false, rejected=false, calls=[], pause=false, open;
const widgets=new Map();
const w=new Element();
Object.assign(w,{
 YaoLabCore:{getCurrent:()=>({primary:{name:'临',bits:'110000'},transformed:{name:'颐',bits:'100001'},moving:[2,6]})},
 YaoI18n:{english:()=>english},
 YaoInsight:{setLatest:v=>{copied=v;},localInsight:()=>el['insight-output'].replaceChildren(new Element())},
 turnstile:{render:(_el,o)=>{widgets.set(++count,o);return count;},execute:id=>{if(!pause)queueMicrotask(()=>widgets.get(id)?.callback('verify-'+id));},remove:id=>widgets.delete(id)}
});
const answer='【本卦】\n读原典。\n【动爻】\n看两处变化。\n【变卦】\n观察变化方向。\n【综合与建议】\n先查证。';
const ctx={window:w,document:{querySelector:s=>el[s.slice(1)],createElement:()=>new Element()},Date,Error,AbortSignal,AbortController,clearTimeout,setTimeout,queueMicrotask,confirm:()=>!rejected,fetch:async(_url,opts)=>{
 const req=JSON.parse(opts.body);calls.push(req);
 if(!req.question.includes('失败'))return new Response(JSON.stringify({answer,provider:'cloudflare'}));
 return new Response(JSON.stringify({primaryCode:'PRIMARY_TIMEOUT',code:'CLOUD_UNAVAILABLE',requestId:'sample-001'}),{status:503});
}};
runInNewContext(readFileSync(new URL('../cloud-ai.js',import.meta.url),'utf8'),ctx);
const click=()=>el['run-cloud-ai'].act('click');
await click();assert.equal(count,0);assert.match(el['ai-status'].textContent,/四个/);
el.question.value='真实问题文字足够';rejected=true;await click();assert.equal(count,0);
rejected=false;await click();assert.equal(count,1);assert.equal(calls.length,1);
assert.equal(copied,answer);assert.equal(el['insight-output'].children[0].children.filter(e=>e.className==='studio-result-chapter').length,4);
await click();assert.equal(count,1);assert.equal(calls.length,1);
el.question.value='第二个问题需要新验证';await click();assert.equal(count,2);assert.notEqual(calls[0].turnstileToken,calls[1].turnstileToken);assert.equal(widgets.size,0);
el.question.value='模拟主模型失败';await click();assert.match(el['ai-status'].textContent,/sample-001/);assert.equal(el['insight-output'].children[0].className,'cloud-fallback-note');
el.question.value='等待验证期间可以取消';pause=true;open=click();await Promise.resolve();await el['cancel-cloud-ai'].act('click');await open;assert.equal(calls.length,3);assert.equal(widgets.size,0);
el.question.value='What is a sensible next step?';english=true;pause=false;await w.act('yao-language-change');await click();assert.match(el['ai-status'].textContent,/Reading ready/);assert.equal(calls.at(-1).locale,'en');
console.log('PASS consent, no-upload validation, fresh widget for second reading, cache, four sections, copy payload, timeout message, cancellation, and English.');
