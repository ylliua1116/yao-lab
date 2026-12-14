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
const L=300,H=164;
const art=[
 // Each plate has a foreground silhouette, an interior contour and a scene-specific detail.
 {back:'M19 132 Q55 104 84 121 T145 111 T217 127 Q246 110 281 121V155H19Z',body:'M33 134C74 114 84 88 119 87C127 70 156 70 167 87C186 83 202 98 213 108C233 105 252 117 268 134Q206 150 151 140Q87 154 33 134Z',detail:'M60 130Q89 129 113 104Q131 88 148 96Q172 106 193 103M124 114Q152 105 169 119T230 124'},
 {back:'M18 121Q66 96 98 108T166 108T282 108V152H18Z',body:'M20 108Q54 94 94 111Q133 125 169 110Q223 87 278 104L267 140Q214 147 166 138Q111 127 68 145L27 140Z',detail:'M37 119Q84 111 117 124T180 122T252 116M91 136Q109 132 139 138M201 130Q224 122 253 125'},
 {back:'M57 139Q142 105 245 138Q260 153 152 153Q57 152 57 139Z',body:'M149 141C93 141 71 115 96 85Q107 76 106 57Q132 66 129 89Q148 67 152 21Q193 43 188 77Q202 69 206 57C240 110 208 139 149 141Z',detail:'M147 133C121 130 109 113 128 98Q144 84 145 113Q162 99 169 72Q196 111 173 129'},
 {back:'M14 136 Q64 108 93 123 Q124 132 146 115 Q180 101 211 120 T286 124V153H14Z',body:'M34 71Q47 54 73 59Q77 36 106 43Q127 17 154 39Q182 23 201 48Q249 44 268 69Q230 83 191 71Q154 93 125 73Q95 90 72 75Q48 82 34 71Z',detail:'M57 66Q83 53 104 62Q132 42 148 54Q177 44 193 59Q224 51 245 66'},
 {back:'M13 143Q79 120 129 140Q178 153 287 131V157H13Z',body:'M16 99C63 46 120 89 155 60C174 43 158 26 134 37C164 10 200 18 198 46C192 88 131 100 96 91C54 80 37 91 16 99Z',detail:'M54 117Q94 93 131 112C178 129 207 95 191 87Q215 78 228 97Q219 135 165 134Q115 117 54 117Z'},
 {back:'M11 36Q35 25 93 45T192 45T290 38V151H11Z',body:'M19 75Q70 109 118 77Q162 38 193 55Q225 70 226 87Q202 76 186 89Q168 109 220 116Q247 111 281 101Q255 143 204 146Q156 155 116 123Q75 146 35 128Z',detail:'M42 102Q74 127 125 93Q168 61 198 67M138 111Q170 125 194 130Q225 134 248 122'},
 {back:'M15 132L62 86L104 109L145 66L177 80L225 53L286 132V152H15Z',body:'M18 139L71 110L104 78L124 91L166 34L193 49L241 114L282 138Q239 151 186 142Q109 155 18 139Z',detail:'M98 132L122 107L140 101L166 45L173 76L189 66L214 111L241 132M58 130L103 99L122 112L133 131M151 128L173 107L184 117L199 132'},
 {back:'M12 85 Q85 53 143 74 Q200 46 291 70V151H12Z',body:'M19 116Q99 56 179 68Q233 68 279 89L279 117Q226 117 197 142Q112 151 19 137Z',detail:'M37 119Q110 67 204 81L269 93M58 129Q133 83 221 91L268 103M83 134Q157 98 227 104L258 111M114 139Q185 109 231 114M148 139Q192 120 209 123'}
];
function wash(c,y1,y2,a,b){const g=c.createLinearGradient(0,y1,0,y2);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
function painted(c,d,fill,line,width){
 const shape=new Path2D(d);
 if(fill){c.fillStyle=fill;c.fill(shape);}
 if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(shape);}
 return shape;
}
function engraving(c,i,t,selected,yaw){
 const gold=selected?'#ffe2a0':'#ebcb8d', ink='#163934', jade='#a3d4b7', mint='#c4dec5';
 const {body,back,detail}=art[i], pan=sin(yaw)*8;
 c.save();c.translate(pan,0);
 glow(c,150,73,127,'rgba(120,167,124,.23)');
 // Soft wash behind the engraved surface; the plate edge stays clear of text.
 const mist=wash(c,15,155,'rgba(108,168,135,.44)','rgba(56,113,94,0)');
 painted(c,back,mist,null,0);
 if(i===0||i===1||i===6){
  const sunX=i===0?146:i===1?208:226,sunY=i===0?65:i===1?61:51,r=i===0?34:22;
  const rub=c.createRadialGradient(sunX-r*.28,sunY-r*.19,0,sunX,sunY,r);
  rub.addColorStop(0,'#e7c183');rub.addColorStop(.81,'#bb8f55');rub.addColorStop(1,'#ad7746');
  dot(c,sunX,sunY,r,rub);ellipse(c,sunX,sunY,r+5,r+5,'rgba(223,194,128,.51)',.65);
  if(i===0)for(let j=0;j<17;j++){const x=29+(j*59)%244,y=22+(j*29)%57;if(Math.hypot(x-sunX,y-sunY)<41)continue;dot(c,x,y,.7+(j%4)*.26,'rgba(243,219,169,'+(.35+.42*(1+sin(t*1.4+j))/2)+')');}
 }
 if(i===1||i===6||i===7){
  const faint=24+5*sin(t*.48);
  for(let j=0;j<4;j++){const y=104+j*9;stroke(c,seq(38,u=>[23+u*252,y+2*sin(u*13-j+t*.85)]),'rgba(183,211,186,.42)',j===0?1.1:.62);}
  if(i===1)ellipse(c,203+5*sin(t*.66),121,32+faint*.2,4.5,'rgba(236,202,127,.46)',1);
 }
 const warm=i===2, tone=warm?wash(c,24,145,'#f1c273','#9d5539'):wash(c,34,147,'#6e9f88','#234d41');
 const silhouette=painted(c,body,tone,null,0);
 c.save();c.clip(silhouette);
 // Stable, fine hatching beneath a continuous engraved contour.
 for(let n=0;n<45;n++){
  const x=-70+n*9;
  stroke(c,[[x,158],[x+124,24]],warm?'rgba(103,47,31,.28)':'rgba(10,35,28,.29)',n%4===0?.92:.51);
 }
 if(i===1||i===4||i===5||i===7)for(let j=0;j<5;j++){
  stroke(c,seq(58,u=>[16+266*u,85+j*13+5*sin(14*u+j+t*(i===4?1.4:.81))]),j===2?'rgba(243,211,144,.59)':'rgba(203,221,193,.35)',j===2?1.13:.68);
 }
 c.restore();
 painted(c,body,null,ink,3.9);
 painted(c,body,null,warm?gold:jade,1.57);
 painted(c,detail,null,warm?'#ffe3a8':mint,i===7?1.25:1.07);
 const p=(t*.22)%1;
 if(i===2)for(let j=0;j<12;j++){const a=(p+j*.171)%1;dot(c,151+sin(j*3+a*6)*(22+30*a),105-97*a,1+(j%3)*.46,'rgba(255,222,149,'+sin(Math.PI*a)*.9+')');}
 if(i===3){
  const d='M164 64 L138 102 L155 99 L132 137 L178 91 L158 94 L177 67 Z';
  painted(c,d,'#e7bd76','#f4dfa1',1.2);
  painted(c,'M155 93L121 111L105 110 M159 95L183 106L193 121',null,'rgba(248,218,152,'+(.42+.5*sin(t*.8)**8)+')',1);
  ellipse(c,150,143,20+p*59,3+p*5,'rgba(237,197,112,'+(.68*(1-p))+')',1);
 }
 if(i===4||i===5){
  for(let j=0;j<8;j++){const u=(p+j*.147)%1,x=31+239*u,y=(i===4?94:121)+8*sin(u*13+j*.72);ellipse(c,x,y,2.2+(j%2)*1.4,1.05,'rgba(248,223,160,'+(.74*sin(Math.PI*u))+')',.85);}
 }
 if(i===6)for(let j=0;j<3;j++){const x=35+((p*.7+j*.24)%1)*140;stroke(c,seq(41,u=>[x+72*u,104+j*11-4*sin(u*Math.PI)]),'rgba(189,219,182,.42)',.76);}
 c.restore();
}
const bits=['111','110','101','100','011','010','001','000'];
function geometric(c,i,yaw,pitch,selected){
 const nodes=bits.map(s=>[...s].map(d=>d==='1'?.78:-.78));
 const m=(p)=>{const [x,y,z]=p,X=x*cos(yaw)-z*sin(yaw),Z=x*sin(yaw)+z*cos(yaw),Y=y*cos(pitch)-Z*sin(pitch),D=y*sin(pitch)+Z*cos(pitch),k=45.5/(1-D*.09);return [150+k*X,82-k*Y,D];};
 const point=nodes.map(m), diff=(a,b)=>[...bits[a]].reduce((n,x,j)=>n+(x!==bits[b][j]),0);
 const edges=[];
 for(let a=0;a<8;a++)for(let b=a+1;b<8;b++)if(diff(a,b)===1)edges.push([a,b]);
 const colored=['#f3cb81','#96d9c0','#e49a7f'];
 for(const val of [-1,1]){const f=[[-1,val,-1],[1,val,-1],[1,val,1],[-1,val,1]].map(v=>m(v.map(x=>x*.78)));
  c.beginPath();c.moveTo(f[0][0],f[0][1]);f.slice(1).forEach(p=>c.lineTo(p[0],p[1]));c.closePath();c.fillStyle='rgba(119,193,160,.055)';c.fill();}
 for(const [a,b] of edges.sort((x,y)=>point[x[0]][2]+point[x[1]][2]-point[y[0]][2]-point[y[1]][2])){
  const active=a===i||b===i,k=[...bits[a]].findIndex((v,j)=>v!==bits[b][j]);
  stroke(c,[point[a].slice(0,2),point[b].slice(0,2)],active?colored[k]:(point[a][2]+point[b][2]>=0?'#7aa38f':'#3f6c5c'),active?2.35:1.06);
 }
 for(const k of point.keys()){
  const [x,y,d]=point[k],active=k===i,adj=diff(k,i)===1;
  if(active&&selected)ellipse(c,x,y,9,9,'rgba(252,215,143,.57)',1);
  dot(c,x,y,active?5.6:adj?3.5:2.35,active?'#ffe0a9':adj?'#d0e5cd':d>0?'#91b8a2':'#547f6f');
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
  const state=states[i], sel=geom||n.closest('button').getAttribute('aria-pressed')==='true';
  if(geom)geometric(c,bits.indexOf(root.querySelector('[aria-pressed=true]').dataset.trigram),state.yaw+(drag?.i===i?0:Math.sin(phase*.33+i)*.18),state.pitch,sel);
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
 const sources=geom?[document.querySelector('#forms-cube')]:Array.from(root.querySelectorAll('.form-card'),b=>{
  const n=document.createElement('canvas');n.className='form-plate';n.setAttribute('aria-hidden','true');
  if(!n.getContext('2d'))return null;
  b.querySelector('svg')?.replaceWith(n);return n;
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
root.addEventListener('click',e=>{if(performance.now()-dragTime<350&&e.detail){e.preventDefault();e.stopImmediatePropagation();}},true);
control.addEventListener('click',()=>{live=!live;last=0;labels();schedule();});
reduced.addEventListener('change',e=>{live=!e.matches;last=0;labels();schedule();});
window.addEventListener('yao-forms-render',mount);
window.addEventListener('yao-folio-change',schedule);
window.addEventListener('resize',()=>{if(visible())draw();});
document.addEventListener('visibilitychange',()=>{last=0;schedule();});
mount();
})();
