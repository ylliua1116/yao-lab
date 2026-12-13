/* Copyright (c) 2026 Yuli Liu — YAO LAB. See LICENSE and NOTICE. */
(()=>{'use strict';
const states=Object.freeze(Array.from({length:64},(_,n)=>n.toString(2).padStart(6,'0')));
const flip=(s,i)=>s.slice(0,i)+(s[i]==='1'?'0':'1')+s.slice(i+1);
const neighbors=s=>Array.from({length:6},(_,i)=>flip(s,i));
const edges=Object.freeze(states.flatMap(s=>neighbors(s).flatMap((t,i)=>s<t?[Object.freeze([s,t,i])]:[])));
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
const basis=[];
for(let v of [[2,.22,.11,1,.10,-.31],[-.16,2,.24,.40,1,.05],[.25,-.25,2,-.06,.40,1]]){
 for(const b of basis){const d=dot(v,b);v=v.map((x,i)=>x-d*b[i]);}
 const d=Math.hypot(...v);basis.push(Object.freeze(v.map(x=>x/d)));
}
Object.freeze(basis);
const vector=s=>basis.map(b=>dot(b,[...s].map(x=>x==='1'?1:-1)));
const vectors=Object.fromEntries(states.map(s=>[s,vector(s)]));
const rotate=([x,y,z],yaw,pitch)=>{
 const c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const a=c*x+s*z,b=-s*x+c*z;
 return [a,cp*y-sp*b,sp*y+cp*b];
};
const circle=(radius,segments,point)=>Array.from({length:segments+1},(_,i)=>point(2*Math.PI*i/segments,radius));
const sphere=[];
for(let i=1;i<12;i++){
 const a=Math.PI*i/12;
 sphere.push(circle(1,84,(t,r)=>[r*Math.sin(a)*Math.cos(t),r*Math.cos(a),r*Math.sin(a)*Math.sin(t)]));
}
for(let i=0;i<12;i++){
 const a=Math.PI*i/12;
 sphere.push(circle(1,84,(t,r)=>[r*Math.cos(a)*Math.sin(t),r*Math.cos(t),r*Math.sin(a)*Math.sin(t)]));
}
const lattice=[];
for(let axis=0;axis<3;axis++)for(let j=0;j<6;j++)for(let k=0;k<6;k++){
 const p=(side)=>{const a=[];a[axis]=side;a[(axis+1)%3]=-1+2*j/5;a[(axis+2)%3]=-1+2*k/5;return a;};
 lattice.push({points:[p(-1),p(1)],outer:(j===0||j===5)&&(k===0||k===5)});
}
const fmt=n=>n.toFixed(2);
const pt=p=>fmt(p[0])+' '+fmt(p[1]);
const path=(a,b)=>'M'+pt(a)+'L'+pt(b);
const project=(p,yaw,pitch,s,cx,cy)=>{
 const [a,b,z]=rotate(p,yaw,pitch);
 return [cx+a*s,cy-b*s,z];
};
function hero(yaw,pitch){
 const cx=253,rx=674,cy=252;
 let near='',far='',cubef='',cuben='',outline='';
 for(const poly of sphere)for(let i=1;i<poly.length;i++){
  const a=project(poly[i-1],yaw,pitch,155,cx,cy),b=project(poly[i],yaw,pitch,155,cx,cy);
  if(a[2]+b[2]>0)near+=path(a,b);else far+=path(a,b);
 }
 for(const l of lattice){
  const [a,b]=l.points.map(p=>project(p,yaw+.28,pitch+.10,112,rx,cy));
  if(l.outer)outline+=path(a,b);else if(a[2]+b[2]>0)cuben+=path(a,b);else cubef+=path(a,b);
 }
 const bridge=Array.from({length:7},(_,i)=>{const x=407+16*i;return '<path d="M '+x+' '+(cy-19-i*.4)+' v '+(38+i*.8)+'"/>';}).join('');
 return '<defs><radialGradient id="hero-halo"><stop offset="0" stop-color="#7a9b86" stop-opacity=".24"/><stop offset="1" stop-color="#eff0e7" stop-opacity="0"/></radialGradient></defs>'+
 '<ellipse cx="472" cy="253" rx="432" ry="218" fill="url(#hero-halo)"/>'+
 '<g fill="none" stroke="#70877a" stroke-width=".75" opacity=".36"><path d="M390 204C441 232 470 232 529 203 M390 220C444 241 478 240 534 218 M387 252H536 M390 285C444 264 478 265 534 287 M390 301C441 273 470 273 529 302"/>'+bridge+'</g>'+
 '<g fill="none"><path d="'+far+'" stroke="#526e60" stroke-width=".74" opacity=".31"/><path d="'+near+'" stroke="#4d7061" stroke-width="1.12" opacity=".78"/><circle cx="'+cx+'" cy="'+cy+'" r="155" stroke="#34574b" stroke-width="1.55" opacity=".92"/>'+
 '<path d="'+cubef+'" stroke="#5b7b68" stroke-width=".76" opacity=".42"/><path d="'+cuben+'" stroke="#527b69" stroke-width="1.05" opacity=".66"/><path d="'+outline+'" stroke="#365c4c" stroke-width="1.6" opacity=".95"/></g>'+
 '<g fill="#a35a48"><circle cx="454" cy="252" r="2.8"/><circle cx="472" cy="252" r="2.2"/><circle cx="490" cy="252" r="2.8"/></g>';
}
function graph(yaw,pitch,selected,peer,{w=720,h=500,small=false,names=()=>'',label=()=>'',nodes=true,interactive=false}={}){
 const sc=Math.min(w,h)*(small?.16:.195);
 const p=Object.fromEntries(states.map(s=>[s,project(vectors[s],yaw,pitch,sc,w/2,h/2)]));
 let back='',front='',active='';
 for(const [a,b] of edges){
  const d=path(p[a],p[b]);
  if((a===selected&&b===peer)||(b===selected&&a===peer))active+=d;
  else if(p[a][2]+p[b][2]>0)front+=d;else back+=d;
 }
 const ordered=[...states].sort((a,b)=>p[a][2]-p[b][2]);
 const rings=nodes?ordered.map(s=>{
  const [x,y,z]=p[s],chosen=s===selected,near=s===peer,hi=chosen||near;
  const color=chosen?'#9b4334':near?'#265e4a':z>0?'#5f7e70':'#829686';
  const r=hi?(small?3.6:6):small?1.5:2.3;
  return '<g'+(interactive?' class="atlas-node" data-bits="'+s+'"':'')+'>'+(interactive?'<title>'+label(s)+'</title>':'')+
   '<circle cx="'+fmt(x)+'" cy="'+fmt(y)+'" r="'+r+'" fill="'+color+'"/>'+
   (interactive?'<circle cx="'+fmt(x)+'" cy="'+fmt(y)+'" r="'+(hi?10:7)+'" fill="transparent" class="node-hit"/>':'')+
   (hi&&!small?'<circle cx="'+fmt(x)+'" cy="'+fmt(y)+'" r="10" fill="none" stroke="'+color+'" opacity=".55"/><text class="node-text" x="'+fmt(x+14)+'" y="'+fmt(y-10)+'" fill="'+color+'">'+names(s)+'</text>':'')+'</g>';
 }).join(''):'';
 return '<g fill="none"><path d="'+back+'" stroke="#779084" stroke-width="'+(small?.64:.86)+'" opacity=".39"/><path d="'+front+'" stroke="#547b69" stroke-width="'+(small?.85:1.18)+'" opacity=".68"/><path d="'+active+'" stroke="#9b4334" stroke-width="2.25"/></g>'+rings;
}
const theory=Object.freeze([1/8,3/8,3/8,1/8]);
const sample=(n,fill)=>{
 if(![1000,10000,100000].includes(n))throw RangeError('Unsupported sample size');
 const out=[0,0,0,0],bytes=new Uint8Array(Math.min(n,65536));
 // Each uniform byte has three independent low bits: exactly one three-coin trial per byte.
 let count=0;while(count<n){const chunk=bytes.subarray(0,Math.min(bytes.length,n-count));fill(chunk);
  for(const x of chunk)out[(x&1)+((x>>1)&1)+((x>>2)&1)]++;count+=chunk.length;}
 return out;
};
globalThis.YaoGeometry={states,edges,neighbors,flip,basis,vector,rotate,project,hero,graph,theory,sample};
})();
