/* Copyright (c) 2026 Yuli Liu — YAO LAB. See LICENSE and NOTICE. */
(()=>{
'use strict';
const $=s=>document.querySelector(s), G=window.YaoGeometry, Core=window.YaoLabCore, A=window.YaoAtelier;
const T=(z,e)=>window.YaoI18n.label(z,e), en=()=>window.YaoI18n.english();
const scene=$('#distance-scene'), room=$('#lab-distance'), motion=$('#distance-motion'), select=$('#distance-target'), order=$('#distance-order'), picker=$('#shell-picker'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
const hex=s=>{const x=Core.byBits.get(s);return en()?window.YaoEnReading.hex(x.num):x.name;};
const created=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;};
let k=2, origin='', target='', currentKey='', yaw=.54,pitch=.31,on=!reduce.matches,rf=0,last=0,all=[],route=[];
function routeFacts(){
 const c=Core.getCurrent(),dist=G.transitions(c.primary.bits,c.transformed.bits).dims.length;
 $('#route-fact').textContent=T('相差 '+dist+' 爻 · '+G.factorial(dist)+' 条最短路','H = '+dist+' · '+G.factorial(dist)+(dist===1?' shortest path':' shortest paths'));
}
function fromCast(){
 const c=Core.getCurrent(),a=c.primary.bits,b=c.transformed.bits,key=a+'|'+b+'|'+c.preview;
 if(key!==currentKey){
  currentKey=key;origin=a;all=G.shells(a);k=c.preview?2:G.transitions(a,b).dims.length;
  target=c.preview?all[k][0]:b;updatePicker();updateTarget();
 }
 routeFacts();request();
}
function updatePicker(){
 picker.replaceChildren(...all.map((items,i)=>{
  const b=created('button','');b.type='button';b.dataset.shell=i;
  b.append(created('small','H = '+i),created('strong',String(items.length)));
  b.setAttribute('aria-label',T('相差 '+i+' 爻，共 '+items.length+' 卦','Distance '+i+', '+items.length+' hexagrams'));
  b.setAttribute('aria-pressed',String(k===i));return b;
 }));
}
function updateTarget(){
 Array.from(picker.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===k)));
 select.replaceChildren(...all[k].map(bits=>{const n=created('option',hex(bits)+' · '+bits);n.value=bits;return n;}));
 select.value=target;feedback();
}
function feedback(){
 route=G.orderedRoute(origin,target,order.value==='desc');
 $('#distance-caption').textContent=hex(origin)+' '+origin+' → '+hex(target)+' '+target;
 $('#distance-count').textContent=T('此层 '+all[k].length+' 卦 · 最短 '+k+' 步 · '+G.factorial(k)+' 种走法','Shell: '+all[k].length+' hexagrams · '+k+' steps · '+G.factorial(k)+' shortest paths');
 const path=$('#distance-path');path.replaceChildren();
 route.forEach((bits,i)=>{
  if(i){
   const dim=[...bits].findIndex((v,j)=>v!==route[i-1][j])+1;
   path.append(created('small',T('第 '+dim+' 爻 →','Line '+dim+' →')));
  }
  path.append(created('code',bits));
 });draw();
}
function draw(){scene.innerHTML=G.graph(yaw,pitch,origin,target,{mode:'all',shell:k,markedRoute:route,names:s=>window.YaoI18n.escapeText(hex(s))});}
function active(){return !document.hidden&&!room.hidden&&!$('#science').hidden;}
function request(){if(!rf&&on&&active())rf=requestAnimationFrame(frame);}
function frame(t){
 rf=0;if(!on||!active())return;
 if(t-last>=50){if(scene.dataset.holding!=='true'){yaw+=Math.min(t-last,70)*.00024;draw();}last=t;}
 request();
}
function motionLabel(){motion.textContent=on?T('暂停转动','Pause rotation'):T('继续转动','Resume rotation');motion.setAttribute('aria-pressed',String(!on));}
motion.onclick=()=>{on=!on;if(!on&&rf){cancelAnimationFrame(rf);rf=0;}motionLabel();request();};
reduce.addEventListener('change',()=>{if(reduce.matches&&on)motion.click();});
picker.addEventListener('click',e=>{const n=e.target.closest('[data-shell]');if(!n)return;k=Number(n.dataset.shell);target=all[k][0];updateTarget();});
select.onchange=()=>{target=select.value;feedback();};
order.onchange=feedback;
A.interactiveScene(scene,720,500,(x,y)=>{yaw+=x;pitch=Math.max(-1.35,Math.min(1.35,pitch+y));draw();});
window.addEventListener('yao-cast-updated',fromCast);
window.addEventListener('yao-folio-change',request);
window.addEventListener('yao-language-change',()=>{updatePicker();updateTarget();motionLabel();routeFacts();});
document.querySelectorAll('[data-lab]').forEach(b=>b.addEventListener('click',request));
document.addEventListener('visibilitychange',request);
fromCast();motionLabel();
})();
