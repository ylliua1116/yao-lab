/* Copyright (c) 2026 Yuli Liu — YAO LAB. See LICENSE and NOTICE. */
(()=>{
'use strict';
const root=document.querySelector('#forms-cards'), control=document.querySelector('#forms-motion'), room=document.querySelector('#eight-forms');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), T=(a,b)=>window.YaoI18n.english()?b:a;
const tau=2*Math.PI, sin=Math.sin, cos=Math.cos, mix=(a,b,t)=>a+(b-a)*t;
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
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
const L=300,H=164;let activeDpr=1;
const views=[];
function loadPlates(){if(views.length)return;for(let i=0;i<8;i++){const img=new Image();img.decoding='async';img.onload=()=>{if(!live&&visible())draw();};img.src='assets/plates/plate-'+i+'.webp';views.push(img);}}
function engraving(c,i,t,selected,yaw){
 const img=views[i];if(!img?.naturalWidth)return;
 c.setTransform(activeDpr,0,0,activeDpr,0,0);
 const w=c.canvas.width/activeDpr,h=c.canvas.height/activeDpr,zoom=Math.max(w/img.width,h/img.height)*1.025;
 const dw=img.width*zoom,dh=img.height*zoom;
 const px=(w-dw)*(.5+sin(yaw*.55+t*.21)*.37),py=(h-dh)*(.5+sin(t*.19)*.19);
 c.drawImage(img,px,py,dw,dh);
 const top=c.createLinearGradient(0,0,0,h);top.addColorStop(0,'rgba(9,26,23,.12)');top.addColorStop(.74,'rgba(12,30,25,.06)');top.addColorStop(1,'rgba(12,30,25,.28)');c.fillStyle=top;c.fillRect(0,0,w,h);
 for(let j=0;j<11;j++){
  const p=(t*(i===2?.31:.072)+j*.137)%1, bx=((j*17)%37)/37, x=w*(.11+(i===2?.44+bx*.20-.22:.75*bx)+.12*p),y=h*(i===2?.86-.76*p:.22+(j%7)*.091-.035*sin(p*6+j)),fade=sin(p*Math.PI)**2;
  dot(c,x,y,(i===2?.8:.55)+(j%3)*.33,'rgba(244,213,153,'+fade*(i===2?.85:.44)+')');
 }
 if(i===3){c.fillStyle='rgba(241,210,145,'+(.085*Math.max(0,sin(t*.67))**38)+')';c.fillRect(0,0,w,h);}
}
const bits=['111','110','101','100','011','010','001','000'];
const digits=bits.map(s=>[...s].map(b=>b==='1'?1:-1));
const diff=(a,b)=>[...bits[a]].reduce((n,x,j)=>n+(x!==bits[b][j]),0);
const sides=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]];
const graph=[]; for(let a=0;a<8;a++)for(let b=a+1;b<8;b++)if(diff(a,b)===1)graph.push([a,b]);
const axis=['#eac787','#90d5bc','#d8947b'];
const stateStage=document.querySelector('#forms-geometry-stage');
const cube=document.querySelector('#forms-cube');
let hits=[];
function pointMap(yaw,pitch,x0,y0,k){
 return ([x,y,z])=>{const X=x*cos(yaw)-z*sin(yaw),Z=x*sin(yaw)+z*cos(yaw),Y=y*cos(pitch)-Z*sin(pitch),D=y*sin(pitch)+Z*cos(pitch),s=k/(1-D*.105);return [x0+s*X,y0-s*Y,D];};
}
const p2=p=>p.slice(0,2);
const path3=(c,pts)=>{c.beginPath();c.moveTo(...p2(pts[0]));pts.slice(1).forEach(p=>c.lineTo(...p2(p)));c.closePath();};
function block(c, m, sel, group, t, focus){
 const p=digits.map(m),f=sides.map(q=>({q,z:q.reduce((s,j)=>s+p[j][2],0)/4})).sort((a,b)=>a.z-b.z);
 f.forEach((face,j)=>{
  const v=face.q.map(i=>p[i]);path3(c,v);
  const fill=c.createLinearGradient(v[0][0],v[0][1],(v[2][0]+v[1][0])*.5+.01,(v[2][1]+v[1][1])*.5+.01);
  fill.addColorStop(0,focus?'rgba(102,173,142,.25)':'rgba(101,163,145,.12)');fill.addColorStop(.55,'rgba(46,106,91,.14)');fill.addColorStop(1,'rgba(8,37,32,.25)');
  c.fillStyle=fill;c.fill();
  if(j>2){
   c.save();c.clip();
   const lerp=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)];
   for(let l=1;l<8;l++){
    const k=l/8,col=l===4?'rgba(172,206,174,.29)':'rgba(145,187,168,.16)';
    stroke(c,[lerp(v[0],v[1],k),lerp(v[3],v[2],k)],col,l===4?.6:.36);
    stroke(c,[lerp(v[0],v[3],k),lerp(v[1],v[2],k)],col,l===4?.6:.36);
   }
   c.restore();
  }
 });
 for(const [a,b] of graph){
  const near=(a===sel||b===sel), j=[...bits[a]].findIndex((v,i)=>v!==bits[b][i]), z=(p[a][2]+p[b][2])*.5;
  if(near){c.save();c.shadowBlur=4;c.shadowColor=axis[j];stroke(c,[p2(p[a]),p2(p[b])],axis[j],1.38);c.restore();
   if(focus){const pos=.12+.74*((t*.42+j*.295)%1),u=p[sel],v=p[a===sel?b:a];dot(c,mix(u[0],v[0],pos),mix(u[1],v[1],pos),1.25,'#ffefce');}
  }else{stroke(c,[p2(p[a]),p2(p[b])],z<0?'rgba(112,157,138,.49)':'rgba(138,195,175,.83)',z<0?.8:1.03);}
 }
 for(let j=0;j<8;j++){
  const [x,y,d]=p[j], a=j===sel,b=diff(j,sel)===1;
  hits.push({x,y,group,bits:bits[j],z:d});
  if(a){glow(c,x,y,12,'rgba(244,204,123,.36)');ellipse(c,x,y,6,6,'#e2bc78',.74);}
  dot(c,x,y,a?3.9:b?2.35:1.48,a?'#ffdfa1':b?'#c6e6ce':d<0?'#699583':'#8bc5af');
 }
 return p[sel];
}
function floor(c,x,y,s){for(let j=0;j<6;j++)ellipse(c,x,y,17+s*j,3+(s*j)*.28,'rgba(144,187,157,'+(.25-.025*j)+')',.55);}
function silhouette(points){
 const sorted=[...points].sort((a,b)=>a[0]-b[0]||a[1]-b[1]), cross=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
 function half(v){const h=[];for(const p of v){while(h.length>1&&cross(h.at(-2),h.at(-1),p)<=0)h.pop();h.push(p);}h.pop();return h;}
 return [...half(sorted),...half(sorted.reverse())];
}
let composeAmount=0,composeFrame=-1;
function projected(c,yaw,pitch,key,t,fraction){
 const G=window.YaoGeometry;
 const k=.81+fraction*.19, vectors=G.states.map(s=>G.rotate(G.vector(s),yaw,pitch));
 const scale=Math.min(41,60/Math.max(.4,...vectors.map(v=>Math.abs(v[1])/(1-v[2]*.058))));
 const left=pointMap(yaw,pitch,77,74,36), right=pointMap(yaw+.14,pitch-.04,223,74,36);
 const map=new Map(G.states.map((s,index)=>{
  const l=left(digits[bits.indexOf(s.slice(0,3))]), u=right(digits[bits.indexOf(s.slice(3))]);
  const start=[mix(l[0],u[0],.48),mix(l[1],u[1],.48),mix(l[2],u[2],.48)];
  const q=vectors[index], perspective=scale/(1-q[2]*.058);
  return [s,[mix(start[0],150+q[0]*perspective*k,fraction),mix(start[1],78-q[1]*perspective*k,fraction),mix(start[2],q[2],fraction)]];
 }));
 c.save();c.globalAlpha=fraction;
 floor(c,150,144,12);
 const outer=silhouette([...map.values()]);
 if(outer.length>2){path3(c,outer);const fill=c.createLinearGradient(93,30,197,129);fill.addColorStop(0,'rgba(113,184,157,.19)');fill.addColorStop(1,'rgba(44,110,91,.05)');c.fillStyle=fill;c.fill();c.strokeStyle='#7dac96';c.lineWidth=.66;c.stroke();}
 const hi=new Set(G.neighbors(key));
 const back=[],front=[];
 for(const [a,b,j] of G.edges){const l=map.get(a),r=map.get(b), selected=a===key||b===key;(selected?front:back).push({l,r,j,de:(l[2]+r[2])/2, origin:safeOrigin(a,b,key,l,r)});}
 for(const e of back.sort((a,b)=>a.de-b.de)){const {l,r,j,de}=e;stroke(c,[p2(l),p2(r)],j<3?(de<0?'#446d5d':'#709b85'):(de<0?'#4b6860':'#b39c6d'),de<0?.36:.5);}
 front.forEach(({l,r,j,origin},i)=>{
  c.save();c.shadowBlur=3.6;c.shadowColor=axis[j%3];stroke(c,[p2(l),p2(r)],axis[j%3],1.6);c.restore();
  const next=origin===l?r:l,u=(t*.34+i*.19)%1;
  dot(c,mix(origin[0],next[0],u),mix(origin[1],next[1],u),1.2,'#fff1c7');
 });
 for(const [s,[x,y,z]] of map){
  const active=s===key;if(active){glow(c,x,y,13,'rgba(234,193,110,.54)');ellipse(c,x,y,6.1,6.1,'#edc986',.85);}
  dot(c,x,y,active?3.9:hi.has(s)?2.31:1.03,active?'#ffdf9d':hi.has(s)?'#d0e9cc':z<0?'#557e6b':'#9dc7af');
 }
 c.restore();
}
const safeOrigin=(a,b,key,l,r)=>a===key?l:r;
function geometric(c,i,yaw,pitch,selected,t){
 const upper=stateStage.dataset.upper,lower=stateStage.dataset.lower,key=lower+upper;
 const a=bits.indexOf(lower),b=bits.indexOf(upper);
 if(a<0||b<0)return;
 hits=[];
 const target=stateStage.dataset.view==='product'?1:0;
 const now=performance.now(),dt=composeFrame<0?16:Math.min(55,now-composeFrame);composeFrame=now;
 if(!live||reduced.matches)composeAmount=target;
 else if(target!==composeAmount)composeAmount=Math.max(0,Math.min(1,composeAmount+(target?1:-1)*dt/650));
 const u=composeAmount**2*(3-2*composeAmount);
 if(u>.002)projected(c,yaw,pitch,key,t,u);
 if(u>.997){cube.dataset.morph='1.000';return;}
 cube.dataset.morph=u.toFixed(3);c.save();c.globalAlpha=1-u;
 const y=74,k=36, cx=[77,223];cx.forEach(x=>floor(c,x,137,6.7));
 const frontA=block(c,pointMap(yaw,pitch,cx[0],y,k),a,'lower',t,stateStage.dataset.part==='lower');
 const frontB=block(c,pointMap(yaw+.14,pitch-.04,cx[1],y,k),b,'upper',t,stateStage.dataset.part==='upper');
 // Clear visual boundary: × is a product, not an extra graph edge.
 c.fillStyle='#d6bd8b';c.font='17px Georgia';c.textAlign='center';c.fillText('×',150,80);
 for(const [j,p] of [frontA,frontB].entries()){
  const base=cx[j],x=base,y1=151;
  stroke(c,[[base-45,y1-6],[base-29,y1-6]],'#607e6c',.7);stroke(c,[[base+29,y1-6],[base+45,y1-6]],'#607e6c',.7);
  c.font='10px "Yao Coordinate", monospace';c.fillStyle='#ead7ab';c.fillText(j?upper:lower,x,y1-3);
 }
 c.restore();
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
  const m=Math.min(w/L,h/H);activeDpr=d;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
  c.setTransform(m,0,0,m,(w-m*L)*.5,(h-m*H)*.5);
  c.lineJoin='round';c.lineCap='round';
  const state=states[i], sel=geom||n.closest('button').getAttribute('aria-pressed')==='true';
  if(geom)geometric(c,bits.indexOf(root.querySelector('[aria-pressed=true]').dataset.trigram),state.yaw+(drag?.i===i?0:Math.sin(phase*.33+i)*.18),state.pitch,sel,phase);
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
 const geom=root.dataset.lens==='geometry';
 if(!geom&&root.childElementCount)loadPlates();
 const sources=geom?[document.querySelector('#forms-cube')]:Array.from(root.querySelectorAll('.form-card'),b=>{
  const n=document.createElement('canvas');n.className='form-plate';n.setAttribute('aria-hidden','true');
  if(!n.getContext('2d'))return null;
  b.querySelector('img,svg')?.replaceWith(n);return n;
 });
 canvases=sources.filter(Boolean);
 canvases.forEach((n,i)=>{
  if(n.dataset.lensBound)return;n.dataset.lensBound='true';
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
 });
 labels();if(visible())draw();schedule();
}
cube.addEventListener('click',e=>{
 if(stateStage.dataset.view==='product'||performance.now()-dragTime<350||!e.detail)return;
 const r=cube.getBoundingClientRect(),k=Math.min(r.width/L,r.height/H),x=(e.clientX-r.x-(r.width-k*L)/2)/k,y=(e.clientY-r.y-(r.height-k*H)/2)/k;
 const h=hits.filter(o=>Math.hypot(o.x-x,o.y-y)<8).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)||b.z-a.z)[0];
 if(h)window.dispatchEvent(new CustomEvent('yao-pick-figure',{detail:h}));
});
window.addEventListener('yao-projection-change',()=>{if(visible())draw();});
root.addEventListener('click',e=>{if(performance.now()-dragTime<350&&e.detail){e.preventDefault();e.stopImmediatePropagation();}},true);
control.addEventListener('click',()=>{live=!live;last=0;labels();schedule();});
reduced.addEventListener('change',e=>{live=!e.matches;last=0;labels();schedule();});
window.addEventListener('yao-forms-render',mount);
window.addEventListener('yao-folio-change',schedule);
window.addEventListener('resize',()=>{if(visible())draw();});
document.addEventListener('visibilitychange',()=>{last=0;schedule();});
mount();
})();
