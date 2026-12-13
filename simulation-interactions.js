/* Copyright (c) 2026 Yuli Liu — YAO LAB. See LICENSE and NOTICE. */
(()=>{
'use strict';
const $=s=>document.querySelector(s), G=window.YaoGeometry, A=window.YaoAtelier;
const T=(z,e)=>window.YaoI18n.label(z,e), reduce=matchMedia('(prefers-reduced-motion: reduce)');
const local=$('#studio-alternatives'), btn=$('#show-local-ai');
btn.onclick=()=>{local.open=!local.open;if(local.open)$('#model-load').scrollIntoView({block:'nearest'});};
local.addEventListener('toggle',()=>btn.setAttribute('aria-expanded',String(local.open)));
const svg=$('#prob-cube'), toggle=$('#prob-motion'), caption=$('#prob-caption'), state=$('#lab-simulation');
const outcomes=Array.from({length:8},(_,n)=>[n&1,(n>>1)&1,(n>>2)&1]);
let yaw=.53,pitch=.43,sum=7,on=!reduce.matches,raf=0,last=0;
const coord=n=>G.project(outcomes[n].map(v=>v?.67:-.67),yaw,pitch,70,160,84);
const fmt=n=>Number(n).toFixed(1);
function draw(){
 const pts=outcomes.map((_,n)=>coord(n)), sel=n=>outcomes[n].reduce((s,v)=>s+v,6)===sum;
 const edges=pts.flatMap((v,i)=>[1,2,4].filter(d=>(i&d)===0).map(d=>[v,pts[i|d]])).sort(([a,b],[c,d])=>a[2]+b[2]-c[2]-d[2]);
 svg.innerHTML=edges.map(([a,b])=>'<path d="M'+fmt(a[0])+' '+fmt(a[1])+'L'+fmt(b[0])+' '+fmt(b[1])+'" fill="none" stroke="'+(a[2]+b[2]>=0?'#83c4ad':'#597971')+'" stroke-width="'+(a[2]+b[2]>=0?2:1.15)+'"/>').join('')+
 pts.map((v,n)=>({v,n})).sort((a,b)=>a.v[2]-b.v[2]).map(({v,n})=>'<circle data-outcome="'+n+'" cx="'+fmt(v[0])+'" cy="'+fmt(v[1])+'" r="'+(sel(n)?6.5:4.1)+'" fill="'+(sel(n)?'#f4cc84':'#31584d')+'" stroke="'+(sel(n)?'#ffecbc':'#94b6a5')+'"><title>'+outcomes[n].map(i=>i+2).join(' + ')+'</title></circle>').join('');
}
function label(){
 toggle.textContent=on?T('暂停转动','Pause rotation'):T('继续转动','Resume rotation');
 toggle.setAttribute('aria-pressed',String(!on));
 const k=[1,3,3,1][sum-6];
 caption.textContent=T('和为 '+sum+'：'+k+' / 8 种等可能组合。','Sum '+sum+': '+k+' of 8 equally likely outcomes.');
 document.querySelectorAll('[data-sum]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.sum===sum)));
}
function tick(t){
 raf=0;
 if(t-last>42){if(svg.dataset.holding!=='true'){yaw+=Math.min(t-last,60)*.00035;draw();}last=t;}
 request();
}
function request(){if(on&&!raf&&!document.hidden&&!state.hidden&&!$('#science').hidden)raf=requestAnimationFrame(tick);}
A.interactiveScene(svg,320,172,(x,y)=>{yaw+=x;pitch=Math.max(-1.35,Math.min(1.35,pitch+y));draw();});
function choose(n){sum=n;label();draw();}
document.querySelectorAll('[data-sum]').forEach(b=>b.onclick=()=>choose(+b.dataset.sum));
svg.addEventListener('click',e=>{const n=e.target.closest('[data-outcome]');if(n)choose(outcomes[+n.dataset.outcome].reduce((s,v)=>s+v,6));});
toggle.onclick=()=>{on=!on;if(!on){cancelAnimationFrame(raf);raf=0;}label();request();};
reduce.addEventListener('change',()=>{if(reduce.matches&&on)toggle.click();});
document.querySelectorAll('[data-lab]').forEach(b=>b.addEventListener('click',request));
addEventListener('yao-folio-change',request);addEventListener('yao-language-change',label);
document.addEventListener('visibilitychange',request);
label();draw();request();
})();
