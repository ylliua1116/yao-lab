/* Copyright (c) 2026 Yuli Liu — YAO LAB. See LICENSE and NOTICE. */
(()=>{
'use strict';
const $=s=>document.querySelector(s), G=window.YaoGeometry, C=window.YaoLabCore, A=window.YaoAtelier;
const en=()=>window.YaoI18n.english(), T=(a,b)=>en()?b:a, reduce=matchMedia('(prefers-reduced-motion: reduce)');
const views=['#result-motion','#deep-motion','#study-motion'].map($);
const shapeNames=[
 ['一个顶点','one vertex'],['一条边','one edge'],['一个四边形','a four-sided face'],['一个立方子图','a cube subgraph']
];
function shape(k){return k<4?T(...shapeNames[k]):T(k+' 维子图',k+'-dimensional subgraph');}
const examine=()=>A.readMath();
let yaw=.58,pitch=.44,studyYaw=.64,studyPitch=.49,step=0,studyStep=0,key='',studyKey='',timer;
const main=$('#gallery-main'), deep=$('#deep-reading'), tray=$('#coin-tray');
const play=$('#result-play'), next=$('#result-step-next'), prev=$('#result-step-prev');
function sameTray(){tray.disabled=$('#cast-one').disabled;}
new MutationObserver(sameTray).observe($('#cast-one'),{attributes:true,attributeFilter:['disabled']});
tray.addEventListener('click',()=>$('#cast-one').click());sameTray();
function explain(tr,n){
 const i=tr.dims[n-1];
 const prefix=tr.dims.length?T('最短 '+tr.dims.length+' 步','Shortest path: '+tr.dims.length):T('六爻皆静','No moving lines');
 return prefix+' · '+(i!==undefined?T('第 '+(i+1)+' 爻：','Line '+(i+1)+': ')+tr.route[n-1][i]+' → '+tr.route[n][i]:T('本卦 '+tr.a,'Start '+tr.a));
}
function paint(){
 const {primary,transformed}=C.getCurrent(), a=primary.bits,b=transformed.bits,tr=G.transitions(a,b),m=tr.dims.length;
 for(const n of [0,1])views[n].innerHTML=G.routeLens(a,b,yaw,pitch,step);
 if(views[0].dataset.step!==String(step)) views[0].dataset.step=String(step);
 $('#result-step-caption').textContent=explain(tr,step);
 prev.disabled=step===0;next.disabled=step===m;play.disabled=m===0;
 play.textContent=timer?T('暂停走爻','Pause steps'):T('播放走爻','Play steps');
 const pane=$('#result-shell').dataset.readingTab||'interpret';
 $('#deep-diagram').hidden=pane==='classical';
 $('#deep-legend').textContent=pane==='math'?T('六位坐标与汉明距离','Six coordinates and Hamming distance'):
   pane==='change'?T('一边只改一爻','One line changes per edge'):T('从本卦到变卦','From the primary to the changed hexagram');
 $('#deep-caption').textContent=explain(tr,step)+' · '+T('金线是一条最短路径；可拖动换视角。','Gold traces one shortest path. Drag to rotate.');
 $('#deep-next').disabled=!m;
}
function stop(){
 if(timer){clearInterval(timer);timer=null;}
}
function bump(dx,wrap=false){
 const c=C.getCurrent(),m=c.moving.length;
 step=wrap&&step===m?0:Math.max(0,Math.min(m,step+dx));
 paint();
}
function begin(){
 const m=C.getCurrent().moving.length;
 if(timer){stop();paint();return;}
 if(!m)return;
 step=0;timer=setInterval(()=>{
  if(main.dataset.folio!=='divination'||document.hidden||$('#result-shell').hidden){stop();paint();return;}
  bump(1);if(step>=m){stop();paint();}
 },640);paint();
}
prev.onclick=()=>{stop();bump(-1);};
next.onclick=()=>{stop();bump(1);};
play.onclick=begin;
$('#deep-next').onclick=()=>{stop();bump(1,true);};
A.interactiveScene(views[0],320,172,(x,y)=>{yaw+=x;pitch=Math.max(-1.35,Math.min(1.35,pitch+y));paint();});
A.interactiveScene(views[1],320,172,(x,y)=>{yaw+=x;pitch=Math.max(-1.35,Math.min(1.35,pitch+y));paint();});
function readStudy(){
 const s=examine(),tr=G.transitions(s.baseline,s.current),m=tr.dims.length;
 const last=[...s.previous].findIndex((v,i)=>v!==s.current[i]);
 if(s.current!==studyKey){studyKey=s.current;studyStep=0;}
 views[2].innerHTML=G.routeLens(s.baseline,s.current,studyYaw,studyPitch,studyStep);
 const changed=m?tr.dims.map(i=>i+1).join('、'):'—';
 $('#study-caption').textContent=(last>=0?T('刚翻第 '+(last+1)+' 爻。','Last flip: line '+(last+1)+'. '):'')+
   T('与泰卦比：第 '+changed+' 位不同，H = '+m+'。这组变化形成'+shape(m)+'。','Compared with Tai: bits '+changed+' differ (H = '+m+'). They span '+shape(m)+'.')+
   (m>1?T(' 金线走 '+m+' 步，不把对角线当作单爻边。',' Gold follows '+m+' steps. The diagonal cannot flip only one line.'):'');
 $('#study-next').disabled=!m;$('#study-next').textContent=T('下一步 · '+studyStep+'/'+m,'Next step · '+studyStep+'/'+m);
}
A.interactiveScene(views[2],320,172,(x,y)=>{studyYaw+=x;studyPitch=Math.max(-1.35,Math.min(1.35,studyPitch+y));readStudy();});
$('#study-next').onclick=()=>{const s=examine(),m=G.transitions(s.baseline,s.current).dims.length;studyStep=(studyStep+1)%(m+1);readStudy();};
function update(auto=false){
 const c=C.getCurrent(),k=c.primary.bits+'|'+c.transformed.bits;
 if(k!==key){stop();key=k;step=0;if(auto&&c.moving.length&&!c.preview&&!reduce.matches&&main.dataset.folio==='divination'){begin();return;}}
 paint();
}
window.addEventListener('yao-cast-updated',()=>update(true));
window.addEventListener('yao-folio-change',()=>{if(main.dataset.folio!=='divination')stop();update();readStudy();});
window.addEventListener('yao-math-updated',readStudy);
window.addEventListener('yao-language-change',()=>{update();readStudy();});
const archive=$('#archive-modal'),plate=$('#archive-plate'),pic=$('#archive-picture');
const leaves=[13,20,23];
let leaf=0,large=false;
function photo(){
 pic.src='assets/archive/wuying-'+leaves[leaf]+'.jpg';
 pic.style.width=large?'145%':'100%';
 $('#archive-label').textContent=T('扫描第 '+leaves[leaf]+' 页','Scan page '+leaves[leaf]);
 $('#archive-zoom').textContent=large?T('缩小','Zoom out'):T('放大','Zoom in');
 $('#archive-prev').disabled=leaf===0;$('#archive-next').disabled=leaf===leaves.length-1;
 plate.scrollTo(0,0);
}
document.querySelectorAll('[data-archive]').forEach(b=>b.addEventListener('click',()=>{leaf=Number(b.dataset.archive);large=false;photo();archive.showModal();}));
$('#archive-prev').onclick=()=>{if(leaf){leaf--;photo();}};
$('#archive-next').onclick=()=>{if(leaf<leaves.length-1){leaf++;photo();}};
$('#archive-zoom').onclick=()=>{large=!large;photo();};
let sy=.6,sp=.43;
const print=$('#source-lens');
function printGraph(){print.innerHTML=G.graph(sy,sp,'111000','111001',{w:320,h:172,mode:'all',small:true});}
A.interactiveScene(print,320,172,(x,y)=>{sy+=x;sp=Math.max(-1.35,Math.min(1.35,sp+y));printGraph();});
printGraph();
const sourceMotion=$('#source-motion');let sourceA=0,sourceT=0,sourceRuns=!reduce.matches;
function sourceLabels(){sourceMotion.setAttribute('aria-pressed',String(!sourceRuns));sourceMotion.textContent=sourceRuns?T('暫停轉動','Pause rotation'):T('繼續轉動','Resume rotation');}
function wakeSource(){if(!sourceA&&sourceRuns&&!document.hidden&&!$('#methods').hidden)sourceA=requestAnimationFrame(spinSource);}
function spinSource(t){sourceA=0;if(!sourceRuns||document.hidden||$('#methods').hidden){sourceT=0;return;}
 if(!sourceT||t-sourceT>50){const dt=sourceT?Math.min(70,t-sourceT):16;sourceT=t;if(print.dataset.holding!=='true'){sy+=dt*.00034;printGraph();}}
 wakeSource();
}
sourceMotion.onclick=()=>{sourceRuns=!sourceRuns;sourceT=0;sourceLabels();wakeSource();};
reduce.addEventListener('change',()=>{sourceRuns=!reduce.matches;sourceLabels();wakeSource();});
window.addEventListener('yao-folio-change',wakeSource);window.addEventListener('yao-language-change',sourceLabels);
document.addEventListener('visibilitychange',wakeSource);sourceLabels();wakeSource();
let motion=[!reduce.matches,!reduce.matches], rf=0, lastFrame=0;
const sw=['#route-motion','#study-motion-toggle'].map($);
function switchText(){
 sw.forEach((b,i)=>{b.textContent=motion[i]?T('暂停转动','Pause rotation'):T('继续转动','Resume rotation');b.setAttribute('aria-pressed',String(!motion[i]));});
}
function active(i){return !document.hidden&&motion[i]&&!!views[i===0?0:2].getClientRects().length;}
function requestRot(){if(!rf&&(active(0)||active(1)))rf=requestAnimationFrame(rotateFrame);}
function rotateFrame(t){
 rf=0;
 if(t-lastFrame>55){
  const dt=Math.min(70,t-lastFrame);lastFrame=t;
  if(active(0)&&!views.slice(0,2).some(v=>v.dataset.holding==='true')){
   const c=C.getCurrent();
   if(c.moving.length){yaw+=dt*.00030;for(const i of [0,1])if(views[i].getClientRects().length)views[i].innerHTML=G.routeLens(c.primary.bits,c.transformed.bits,yaw,pitch,step);}
  }
  if(active(1)&&views[2].dataset.holding!=='true'){
   const s=examine();if(s.current!==s.baseline){studyYaw+=dt*.00030;views[2].innerHTML=G.routeLens(s.baseline,s.current,studyYaw,studyPitch,studyStep);}
  }
 }
 requestRot();
}
sw.forEach((b,i)=>b.onclick=()=>{motion[i]=!motion[i];switchText();requestRot();});
reduce.addEventListener('change',()=>{if(reduce.matches){motion=[false,false];switchText();}});
for(const event of ['yao-folio-change','yao-cast-updated','yao-math-updated'])window.addEventListener(event,requestRot);
window.addEventListener('yao-language-change',switchText);
document.addEventListener('visibilitychange',requestRot);
deep.addEventListener('toggle',paint);update();readStudy();switchText();requestRot();
})();
