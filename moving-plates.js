/* Copyright (c) 2026 Yuli Liu — YAO LAB. See LICENSE and NOTICE. */
(()=>{
'use strict';
const root=document.querySelector('#forms-cards'), control=document.querySelector('#forms-motion'), room=document.querySelector('#eight-forms');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), T=(a,b)=>window.YaoI18n.english()?b:a;
const tau=2*Math.PI, sin=Math.sin, cos=Math.cos, mix=(a,b,t)=>a+(b-a)*t;
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
function gallery(i){
 const rows=[];
 const add=(f,n=40,accent=false)=>rows.push({p:seq(n,f),accent});
 const lattice=(f,m=10,k=8,accent=()=>false)=>{
  seq(m,(u,j)=>add(v=>f(u,v),21,accent(j,m)));
  seq(k,(v,j)=>add(u=>f(u,v),26,accent(j,k)));
 };
 const sphere=(y=0,r=.86)=>{
  seq(16,(u,j)=>add(v=>{const a=tau*u,b=Math.PI*(v-.5);return [r*cos(a)*cos(b),y+r*sin(b),r*sin(a)*cos(b)];},29,j%5===0));
  seq(12,(u,j)=>{const b=Math.PI*(u-.5)*.96;add(v=>[r*cos(tau*v)*cos(b),y+r*sin(b),r*sin(tau*v)*cos(b)],49,j===5||j===6);});
 };
 switch(i){
 case 0: sphere(); break;
 case 1:
  for(const h of [-.41,.02,.45])
   lattice((u,v)=>{const x=(u-.5)*1.9,z=(v-.5)*1.55;return[x,h+.25*x*x-.18*z*z,z];},11,9,j=>j===0||j===8);
  [[-.95,0],[.95,0],[0,-.77],[0,.77]].forEach(([x,z])=>add(v=>[x,(v-.5)*.86+.25*x*x-.18*z*z,z],2,true));
  break;
 case 2:
  seq(13,(u,j)=>{const y=(u-.5)*1.52;add(v=>[.66*cos(v*tau),y,.66*sin(v*tau)],49,j%4===0);});
  seq(14,(u,j)=>add(v=>[.66*cos(tau*u+v*tau*1.13),(v-.5)*1.52,.66*sin(tau*u+v*tau*1.13)],58,j%4===0));
  break;
 case 3:
  seq(10,(u,j)=>{const y=(u-.5)*1.5,x=.49*Math.exp(y),z=.49*Math.exp(-y);
   add(v=>[x*(2*v-1),y,-z],2,j%3===0);add(v=>[x*(2*v-1),y,z],2,j%3===0);
   add(v=>[-x,y,z*(2*v-1)],2,j%3===0);add(v=>[x,y,z*(2*v-1)],2,j%3===0);
   for(let k=1;k<7;k++){add(v=>[x*(k/3.5-1),y,z*(2*v-1)],2);add(v=>[x*(2*v-1),y,z*(k/3.5-1)],2);}
  });
  for(const x of [-1,-.67,-.33,0,.33,.67,1])for(const z of [-1,1])add(v=>{const y=(v-.5)*1.5;return [.49*x*Math.exp(y),y,.49*z*Math.exp(-y)];},34,Math.abs(x)===1);
  for(const z of [-.67,-.33,0,.33,.67])for(const x of [-1,1])add(v=>{const y=(v-.5)*1.5;return [.49*x*Math.exp(y),y,.49*z*Math.exp(-y)];});
  break;
 case 4:
  for(const h of [-.58,-.29,0,.29,.58]) lattice((u,v)=>{const x=(u-.5)*1.62,z=(v-.5)*1.42;return[x,h+.55*x*z,z];},9,9,(j,k)=>j===0||j===k-1);
  for(const x of [-.81,0,.81])for(const z of [-.71,0,.71])add(v=>[x,(v-.5)*1.16+.55*x*z,z],2,true);
  break;
 case 5:
  // Three orthogonal disk sections of the unit-ball model. Circles meet the disk boundary orthogonally.
  for(let axis=0;axis<3;axis++){
   const v3=(x,y)=>axis===0?[x,y,0]:axis===1?[x,0,y]:[0,x,y];
   add(u=>v3(.93*cos(tau*u),.93*sin(tau*u)),75,true);
   for(const d of [1.065,1.32,1.86]){const r=Math.sqrt(d*d-1),span=Math.acos(r/d);
    for(let j=0;j<6;j++){const a=j*tau/6+axis*.3;
     add(t=>{const b=Math.PI+span*(2*t-1),p=d+r*cos(b),q=r*sin(b);
      return v3(.93*(p*cos(a)-q*sin(a)),.93*(p*sin(a)+q*cos(a)));},33,j%3===0);
    }
   }
  }
  break;
 case 6:
  for(const y of [-.53,.53])sphere(y,.46);
  seq(12,(u,j)=>add(v=>[.46*cos(tau*u),(v-.5)*1.06,.46*sin(tau*u)],2,j%3===0));
  break;
 case 7:
  for(let axis=0;axis<3;axis++)for(const cross of [-.72,.72]){
   lattice((u,v)=>{const t=(u-.5)*1.44,k=(v-.5)*1.44;return axis===0?[cross,t,k]:axis===1?[t,cross,k]:[t,k,cross];},8,8,(j,k)=>j===0||j===k-1);
  }
  break;
 }
 return rows;
}
const meshes=Array.from({length:8},(_,i)=>gallery(i));
function glow(c,x,y,r,tone){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,tone);g.addColorStop(1,'rgba(56,122,94,0)');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function stroke(c,points,col,width=1){
 if(!points.length)return;c.beginPath();c.moveTo(...points[0]);points.slice(1).forEach(p=>c.lineTo(...p));c.strokeStyle=col;c.lineWidth=width;c.stroke();
}
function ellipse(c,x,y,rx,ry,col,l=1){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.strokeStyle=col;c.lineWidth=l;c.stroke();
}
function dot(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill();}
const L=300,H=164;
function engraving(c,i,t,selected,yaw){
 const warm=selected?'230,195,122':'212,189,133', cool='144,200,174';
 const w=(a)=>'rgba('+warm+','+a+')', g=(a)=>'rgba('+cool+','+a+')';
 const offset=sin(yaw)*13,s=t*.66, center=150+offset, x=u=>center+(u-.5)*216;
 const path=(str,col,l=1,fill)=>{const p=new Path2D(str);if(fill){c.fillStyle=fill;c.fill(p);}c.strokeStyle=col;c.lineWidth=l;c.stroke(p);};
 const wave=(u,a,scale,p)=>sin(u*tau*scale+p)*a;
 const ridge=(u,k)=>.55*sin(tau*u+k)+.23*sin(9.5*u+k*2)+.10*cos(18*u-k)+.06*sin(51*u+k);
 c.save();
 glow(c,selected?163:150,75,120,selected?'rgba(144,157,92,.19)':'rgba(77,142,110,.14)');
 switch(i){
 case 0:{
  for(let j=0;j<6;j++){
   const r=40+j*8;
   c.beginPath();c.arc(center,109,r,Math.PI*1.05,1.95*Math.PI);c.lineWidth=j===5?1.5:.6;
   c.strokeStyle=j===5?w(.78):g(.33+j*.052);c.stroke();
  }
  const a=4.2+s*.55;
  dot(c,center+80*cos(a),109+80*sin(a),2.3,w(.98));
  for(let j=0;j<25;j++){const px=x(((j*29)%43)/43),py=29+(j*23%58);dot(c,px,py,.7+(j%3)*.12,w(.18+.24*(1+sin(s*1.5+j))/2));}
  for(let j=0;j<5;j++)stroke(c,seq(44,u=>[x(u),116+j*5+wave(u,2,2,s+j*.5)]),g(.4-j*.06),.72);
  break;
 }
 case 1: {
  const px=center+40,py=56;
  for(let j=0;j<10;j++){
   const k=j/10;stroke(c,seq(70,u=>[x(u),77+7*j+wave(u,3+k*5,1.9+k,s+j*.65)+wave(u,2,3.3,-s*.7+j)]),j%3===1?w(.55):g(.59-k*.25),j===3?1.4:.85);
  }
  c.beginPath();c.arc(px,py,15,Math.PI,0);c.strokeStyle=w(.85);c.stroke();
  [0,1,2].forEach(j=>stroke(c,seq(17,u=>[center-83+j*14+19*u,45+j*7-4*sin(Math.PI*u)]),g(.48),1));
  break;
 }
 case 2:
  for(let j=0;j<7;j++){
   const v=j/6, k=.55+v*.55, meander=6*sin(s+j*.23);
   c.save();c.translate(center,104+v*4);c.scale(k,k);
   const p='M 0 10 C -34 7 -49 -9 -35 -36 C -25 -53 -19 -46 -14 -66 C -2 -52 -8 -42 -4 -31 C 12 -46 21 -62 '+(meander+11)+' -77 C 41 -57 36 -30 32 -19 C 44 -23 49 -32 49 -35 C 57 -12 42 6 0 10 Z';
   path(p,j%3===0?w(.75):g(.43+v*.29),j===6?1.35:.72,j===6?'rgba(214,145,72,.08)':null);
   c.restore();
  }
  for(let j=0;j<18;j++){const p=(t*.27+j*.141)%1;dot(c,center+(16+j%6*5)*sin(j*4+p*3),106-84*p,1.15,w(sin(p*Math.PI)*.68));}
  break;
 case 3: {
  for(let j=0;j<8;j++)stroke(c,seq(57,u=>[x(u),49+6*j+8*ridge(u,1+j*.18+sin(s)*.32)]),g(.48-j*.018),.68);
  const flick=2.8*sin(s*1.25), main='M'+(center+25)+' 28 l-36 32 25 1 -35 46 66 -53 -29 -2 25 -25';
  path(main,w(.89),1.5);
  stroke(c,[[center-12,60],[center-41,79+flick],[center-53,83]],g(.73),1);
  stroke(c,[[center+11,68],[center+37,77],[center+60,98-flick]],w(.54),.85);
  for(let j=0;j<3;j++){const p=((s*.32+j*.33)%1+1)%1;ellipse(c,center-4,116,16+86*p,4+7*p,w((1-p)*.51),.7);}
  break;
 }
 case 4:
  for(let j=0;j<10;j++){
   const dx=j*3,dy=j*7;
   stroke(c,seq(95,u=>[x(u)+7*sin(u*6+s+j*.35),43+dy+11*sin(6*u+j*.3+s)+4*sin(13*u-s+j)]),j%4===0?w(.74):g(.46),j%4===0?1.32:.83);
   const pos=(t*.12+.293*j)%1; ellipse(c,x(pos)+dx*.32,43+dy+11*sin(6*pos+j*.3+s)+4*sin(13*pos-s+j),4.5,1.5,w(.65),.8);
  }
  break;
 case 5:
  for(let j=0;j<12;j++){
   const m=j/11;
   stroke(c,seq(70,u=>{const drift=32*sin(5*u+j*.09+s*.52)+8*sin(11*u-s);return [center-64+128*m+drift*(.63+.43*u),26+108*u];}),j%4===1?w(.54):g(.58),j%4===1?1.25:.75);
  }
  for(let j=0;j<8;j++){
   const p=(j*.157+t*.127)%1;
   dot(c,center-48+12*j+32*sin(p*5+j*.12+s*.52)*(.63+.43*p),26+108*p,1.24,g(.72));
  }
  break;
 case 6:
  for(let j=5;j>=0;j--){
   const shift=j*3,pts=seq(91,u=>[x(u),120-((sin(Math.PI*u))**.83)*(23+9*j+19*ridge(u,j*.94))+shift*.19]);
   c.beginPath();c.moveTo(...pts[0]);pts.forEach(p=>c.lineTo(...p));c.lineTo(x(1),130);c.lineTo(x(0),130);c.closePath();
   c.fillStyle='rgba(33,77,61,'+(.15+(5-j)*.075)+')';c.fill();
   stroke(c,pts,j===0?w(.79):g(.74-j*.066),j===0?1.5:.83);
  }
  for(let j=0;j<4;j++){const shift=sin(s*.6+j)*13;stroke(c,seq(34,u=>[center-81+j*27+u*62+shift,110+j*6-3*sin(u*Math.PI)]),g(.25),.8);}
  dot(c,center+53,48,3.1,w(.78));
  break;
 case 7: {
  const field=(u,v)=>{const dx=(u-.5)*173,dy=(v-.5)*116;return [center+dx*.83+dy*.73,86+dx*.22-dy*.33+3*sin(u*9+s)*sin(v*8+s*.5)];};
  for(let i=0;i<12;i++){
   const k=i/11;
   stroke(c,seq(26,u=>field(u,k)),i%4===0?w(.76):g(.44),i%4===0?1.3:.8);
   stroke(c,seq(26,v=>field(k,v)),i%4===0?w(.72):g(.46),i%4===0?1.3:.8);
  }
  for(let i=0;i<11;i++){const [px,py]=field((t*.11+i*.21)%1,(i%6)/5);dot(c,px,py,1.15,w(.8));}
  break;
 }
 }
 c.restore();
}
function geometric(c,i,yaw,pitch,selected){
 const matrix=[cos(yaw),sin(yaw),cos(pitch),sin(pitch)];
 const [a,b,d,e]=matrix,k=i===4?61:63;
 glow(c,150,80,116,selected?'rgba(146,156,92,.22)':'rgba(78,145,114,.16)');
 const front=[],back=[],key=[],keyBack=[];
 for(const seg of meshes[i]){
  let prev;
  for(const p of seg.p){
   const [x,y,z]=p, X=x*a-z*b, Z=x*b+z*a,Y=y*d-Z*e,D=y*e+Z*d;
   const scale=k*(3.7/(3.7-D*.49)), next=[150+X*scale,80-Y*scale,D];
   if(prev){const ahead=prev[2]+next[2]>=0;(seg.accent?(ahead?key:keyBack):(ahead?front:back)).push([prev,next]);}
   prev=next;
  }
 }
 for(const [set,col,w] of [[back,'rgba(115,169,148,.24)',.62],[keyBack,'rgba(189,167,106,.36)',.8],[front,'rgba(153,208,179,.69)',.78],[key,selected?'rgba(245,204,130,.94)':'rgba(211,210,159,.83)',1.23]]){
  c.beginPath();for(const [p,q] of set){c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);}c.strokeStyle=col;c.lineWidth=w;c.stroke();
 }
}
const states=Array.from({length:8},(_,i)=>({yaw:.47+i*.16,pitch:.31+i%2*.08,offset:0}));
let canvases=[], raf=0,last=0,phase=2,live=!reduced.matches,drag=null,dragTime=-1000;
function visible(){return !document.hidden&&!room.hidden&&!document.querySelector('#atlas').hidden;}
function draw(){
 const geom=root.dataset.lens==='geometry';
 canvases.forEach((n,i)=>{
  const c=n.getContext('2d');if(!c)return;
  const r=n.getBoundingClientRect();if(!r.width||!r.height||r.bottom<0||r.top>window.innerHeight)return;
  const d=Math.min(devicePixelRatio||1,2),w=Math.round(r.width*d),h=Math.round(r.height*d);
  if(n.width!==w||n.height!==h){n.width=w;n.height=h;}
  const m=Math.min(w/L,h/H);
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
  c.setTransform(m,0,0,m,(w-m*L)*.5,(h-m*H)*.5);
  c.lineJoin='round';c.lineCap='round';
  const state=states[i], sel=n.closest('button').getAttribute('aria-pressed')==='true';
  if(geom)geometric(c,i,state.yaw+(drag?.i===i?0:Math.sin(phase*.33+i)*.18),state.pitch,sel);
  else engraving(c,i,phase+state.offset+i*.37,sel,state.yaw);
  n.dataset.frame=phase.toFixed(3);
 });
}
function tick(now){
 raf=0;if(!visible()||!live){last=0;return;}
 if(!last||now-last>=39){const dt=last?Math.min(.08,(now-last)/1000):.015;last=now;phase+=dt;
  if(root.dataset.lens==='geometry')states.forEach((v,i)=>{if(drag?.i!==i)v.yaw+=dt*(.115+.009*(i%4));});
  draw();
 }
 schedule();
}
function schedule(){if(!raf&&live&&visible())raf=requestAnimationFrame(tick);}
function labels(){
 control.setAttribute('aria-pressed',String(!live));
 control.textContent=live?T('暫停圖景','Pause scenes'):T('播放圖景','Play scenes');
}
function mount(){
 canvases=Array.from(root.querySelectorAll('.form-card'),(b,i)=>{
  const n=document.createElement('canvas');n.className='form-plate';n.setAttribute('aria-hidden','true');
  if(!n.getContext('2d'))return null;
  b.querySelector('svg')?.replaceWith(n);
  n.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;drag={i,x:e.clientX,y:e.clientY,distance:0,id:e.pointerId};});
  n.addEventListener('pointermove',e=>{
   if(drag?.i!==i||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   drag.distance+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;
   if(drag.distance<6)return;
   try{n.setPointerCapture(e.pointerId);}catch{}
   states[i].yaw+=dx*.013;states[i].pitch=Math.max(-1.09,Math.min(1.09,states[i].pitch+dy*.012));
   states[i].offset+=dx*.045;
   if(!live){phase+=.001;draw();}
  });
  const release=e=>{if(drag?.i!==i||drag.id!==e.pointerId)return;if(drag.distance>6)dragTime=performance.now();drag=null;};
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])n.addEventListener(ev,release);
  return n;
 }).filter(Boolean);
 labels();if(visible())draw();schedule();
}
root.addEventListener('click',e=>{if(performance.now()-dragTime<350&&e.detail){e.preventDefault();e.stopImmediatePropagation();}},true);
control.addEventListener('click',()=>{live=!live;last=0;labels();schedule();});
reduced.addEventListener('change',e=>{live=!e.matches;last=0;labels();schedule();});
window.addEventListener('yao-forms-render',mount);
window.addEventListener('yao-folio-change',schedule);
window.addEventListener('resize',()=>{if(visible())draw();});
document.addEventListener('visibilitychange',()=>{last=0;schedule();});
mount();
})();
