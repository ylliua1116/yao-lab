/* Copyright (c) 2026 Yuli Liu — YAO LAB. See LICENSE and NOTICE. */
(()=>{'use strict';
const states=Object.freeze(Array.from({length:64},(_,n)=>n.toString(2).padStart(6,'0')));
const flip=(s,i)=>s.slice(0,i)+(s[i]==='1'?'0':'1')+s.slice(i+1);
const neighbors=s=>Array.from({length:6},(_,i)=>flip(s,i));
const edges=Object.freeze(states.flatMap(s=>neighbors(s).flatMap((t,i)=>s<t?[Object.freeze([s,t,i])]:[])));
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
const unit=1/Math.sqrt(5);
const basis=[[2*unit,0,0,unit,0,0],[0,2*unit,0,0,unit,0],[0,0,2*unit,0,0,unit]].map(Object.freeze);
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
function wire(points,yaw,pitch,scale,cx,cy){
 const p=points.map(v=>project(v,yaw,pitch,scale,cx,cy)), runs=['',''], last=[null,null];
 const push=(side,a,b)=>{
  runs[side]+=(last[side]===a?'':'M'+pt(a))+'L'+pt(b);
  last[side]=b;last[1-side]=null;
 };
 for(let i=1;i<p.length;i++){
  const a=p[i-1],b=p[i],fa=a[2]>=0,fb=b[2]>=0;
  if(fa===fb){push(fa?0:1,a,b);continue;}
  const t=a[2]/(a[2]-b[2]),cut=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,0];
  push(fa?0:1,a,cut);push(fb?0:1,cut,b);
 }
 return runs;
}
function hero(yaw,pitch,time=0){
 const cx=243,rx=688,cy=252,R=141;
 let near='',far='',equator='',axis='',surface='',specular='',cubef='',cuben='',edgef='',edgeb='';
 for(const [i,poly] of sphere.entries()){
  if(i<11&&i!==5&&i%2===0)continue;
  if(i>=11&&(i-11)%2!==0)continue;
  const [a,b]=wire(poly,yaw,pitch,R,cx,cy);
  if(i===5)equator+=a;else if(i>=11&&(i-11)%4===0)axis+=a;else near+=a;
  far+=b;
 }
 const segment=(r,t,y)=>[r*Math.cos(t),y,r*Math.sin(t)];
 for(let i=0;i<15;i++)for(let j=0;j<32;j++){
  const a=Math.PI*i/15,b=Math.PI*(i+1)/15,c=j*Math.PI/16,d=(j+1)*Math.PI/16;
  const p=[segment(Math.sin(a),c,Math.cos(a)),segment(Math.sin(b),c,Math.cos(b)),segment(Math.sin(b),d,Math.cos(b)),segment(Math.sin(a),d,Math.cos(a))].map(v=>project(v,yaw,pitch,R,cx,cy));
  const z=p.reduce((s,v)=>s+v[2],0)/4;if(z<.02)continue;
  const x=(p.reduce((s,v)=>s+v[0],0)/4-cx)/R,y=(p.reduce((s,v)=>s+v[1],0)/4-cy)/R;
  const l=Math.max(0,-.42*x-.46*y+.78*z),k=Math.pow(l,4)*.22;
  if(k>.014)surface+='<polygon points="'+p.map(pt).join(' ')+'" fill="#bde7cf" opacity="'+fmt(k)+'"/>';
 }
 const trace=circle(1,112,(a,r)=>[r*Math.cos(a),.55*r*Math.sin(a),.835*r*Math.sin(a)]);
 specular=wire(trace,yaw+.44,pitch+.15,R,cx,cy)[0];
 for(const l of lattice){
  const [a,b]=l.points.map(p=>project(p,yaw+.29,pitch+.21,104,rx,cy));
  if(l.outer){if(a[2]+b[2]>0)edgef+=path(a,b);else edgeb+=path(a,b);}
  else if(a[2]+b[2]>0)cuben+=path(a,b);else cubef+=path(a,b);
 }
 const c= Math.cos(.86+time*.17), d=Math.sin(.86+time*.17);
 const jade=circle(1.28,168,(a,r)=>[r*Math.cos(a),r*.38*Math.sin(a),r*.925*Math.sin(a)]);
 const bronze=(a,r)=>[r*Math.cos(a)*c-r*Math.sin(a)*d*.48,r*Math.cos(a)*d+r*Math.sin(a)*c*.48,r*Math.sin(a)*.877];
 const gold=circle(1.19,168,bronze);
 let gradations='';
 for(let i=0;i<72;i++){
  const a=i*Math.PI/36, p=project(bronze(a,1.20),yaw+.11,pitch-.1,R,cx,cy);
  if(p[2]<.12)continue;
  const q=project(bronze(a,i%6===0?1.247:1.225),yaw+.11,pitch-.1,R,cx,cy);
  gradations+=path(p,q);
 }
 const [jf,jb]=wire(jade,yaw-.14,pitch,R,cx,cy),[gf,gb]=wire(gold,yaw+.11,pitch-.1,R,cx,cy);
 const band=(d,stroke,width,alpha)=>'<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+width+'" opacity="'+alpha+'"/>';
 const flow=Array.from({length:3},(_,i)=>{
  const u=(time*.21+i/3)%1,x=379+155*u,y=cy+Math.sin(u*2*Math.PI)*13+4;
  return '<circle data-flow-dot="'+i+'" cx="'+fmt(x)+'" cy="'+fmt(y)+'" r="'+(i===0?3.7:2.4)+'" opacity="'+fmt(Math.sin(u*Math.PI)*.9+.08)+'"/>';
 }).join('');
 return '<defs><radialGradient id="jade-volume" cx="37%" cy="28%" r="72%"><stop stop-color="#d1eee0" stop-opacity=".30"/><stop offset=".45" stop-color="#69a894" stop-opacity=".13"/><stop offset=".82" stop-color="#225042" stop-opacity=".09"/><stop offset="1" stop-color="#87c2af" stop-opacity=".20"/></radialGradient><linearGradient id="engraving" x1="0%" x2="100%" y1="100%" y2="0%"><stop stop-color="#6cae9a"/><stop offset=".5" stop-color="#a2d8c1"/><stop offset=".78" stop-color="#e0ecd4"/><stop offset="1" stop-color="#82b9a5"/></linearGradient><radialGradient id="silk"><stop offset="0" stop-color="#87b29b" stop-opacity=".18"/><stop offset="1" stop-color="#faf8f1" stop-opacity="0"/></radialGradient><linearGradient id="jade-ink" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#5ac0a0"/><stop offset=".6" stop-color="#55a28a"/><stop offset="1" stop-color="#9cbdac"/></linearGradient><linearGradient id="gold-ink" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#98702b"/><stop offset=".55" stop-color="#c79540"/><stop offset="1" stop-color="#e6c77d"/></linearGradient></defs>'+
 '<ellipse cx="458" cy="251" rx="420" ry="210" fill="url(#silk)"/>'+
 '<path d="M374 256 C434 224 484 289 537 258" fill="none" stroke="#789180" stroke-width="1" stroke-dasharray="2 7" opacity=".5"/>'+
 '<g fill="none" stroke-linecap="round">'+band(jb,'#519981',2.9,.30)+band(gb,'#c9a360',2.5,.41)+
 '<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="url(#jade-volume)" stroke="none"/>'+
 surface+band(far,'#82bbab',.64,.24)+band(near,'url(#engraving)',.73,.51)+band(axis,'url(#engraving)',1.19,.79)+band(equator,'#cfdfc2',1.08,.86)+band(specular,'#ecd3a0',.55,.6)+
 '<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" stroke="url(#engraving)" stroke-width="1.45" opacity=".83"/>'+
 band(cubef,'#80a490',.65,.16)+band(cuben,'#78af9b',.90,.34)+band(edgeb,'#88baa6',1.08,.34)+band(edgef,'#8cd0b7',1.45,.88)+
 band(jf,'#1c5446',5.3,.91)+band(jf,'url(#jade-ink)',3.4,.99)+band(jf,'#a7e5cb',.65,.63)+band(gf,'#58482e',5.3,.96)+band(gf,'url(#gold-ink)',3.55,1)+band(gf,'#f9d79a',.62,.76)+band(gradations,'#e4bd7a',.65,.76)+'</g><g fill="#e98162">'+flow+'</g>';
}
function graph(yaw,pitch,selected,peer,{w=720,h=500,small=false,names=()=>'',label=()=>'',nodes=true,interactive=false,mode='focus',shell=-1,markedRoute=[]}={}){
 const sc=Math.min(w,h)*(small?.214:.220);
 const p=Object.fromEntries(states.map(s=>[s,project(vectors[s],yaw,pitch,sc,w/2,h/2)]));
 const local=new Set([selected,...(selected?neighbors(selected):[])]);
 const distance=s=>[...s].reduce((n,v,i)=>n+(v!==selected?.[i]),0);
 const focus=s=>local.has(s);
 const active=s=>s===selected||s===peer;
 const highlights=new Set(markedRoute.slice(1).map((v,i)=>[v,markedRoute[i]].sort().join('/')));
 let ghost='',ambient='',middle='',spokes='',route='';
 for(const [a,b] of edges){
  const d=path(p[a],p[b]);
  if (highlights.has([a,b].sort().join('/'))||(a===selected&&b===peer)||(b===selected&&a===peer))route+=d;
  else if(a===selected||b===selected)spokes+=d;
  else if ((focus(a)&&distance(b)===2)||(focus(b)&&distance(a)===2))middle+=d;
  else if(mode==='all'){if(p[a][2]+p[b][2]>0)ambient+=d;else ghost+=d;}
 }
 const frame=[];
 for(let axis=0;axis<3;axis++)for(const a of [-1,1])for(const b of [-1,1]){
  const end=t=>{const v=[];v[axis]=t*3*unit;v[(axis+1)%3]=a*3*unit;v[(axis+2)%3]=b*3*unit;return project(v,yaw,pitch,sc,w/2,h/2)};
  frame.push(path(end(-1),end(1)));
 }
 const line=(d,c,w,o,k)=>'<path data-layer="'+k+'" d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"/>';
 const ordered=[...states].sort((a,b)=>p[a][2]-p[b][2]);
 const point=s=>{
  const [x,y,z]=p[s],chosen=s===selected,near=s===peer,hi=active(s),one=focus(s);
  const lit=shell>=0&&distance(s)===shell;
  const show=hi||one||mode==='all'; const ink=chosen?'#f1bd73':near?'#9de5c4':lit?'#dfbd79':one?'#80cbb0':z>0?'#83ae9f':'#6f968a';
  const r=hi?(small?4.1:6.6):lit?4.4:one?(small?2.45:4.1):1.9;
  return '<g'+(lit?' data-shell-point="'+s+'"':'')+(interactive?' class="atlas-node" data-bits="'+s+'"'+(!show?' style="display:none"':''):'')+'>'+
    (show?((interactive?'<title>'+label(s)+'</title>':'')+(hi?'<circle cx="'+fmt(x)+'" cy="'+fmt(y)+'" r="'+(r+4)+'" fill="#193833" stroke="'+ink+'" stroke-opacity=".46"/>':'')+
   '<circle cx="'+fmt(x)+'" cy="'+fmt(y)+'" r="'+r+'" fill="'+ink+'" opacity="'+(hi||one||lit?1:z>0?.50:.28)+'"/>'+
   (interactive?'<circle cx="'+fmt(x)+'" cy="'+fmt(y)+'" r="'+(hi?11:8)+'" fill="transparent" class="node-hit"/>':'')+
   (hi&&!small?'<text class="node-text" x="'+fmt(x+14)+'" y="'+fmt(y-9)+'" fill="'+ink+'">'+names(s)+'</text>':'')):'')+'</g>';
 };
 return '<g fill="none" stroke-linecap="round">'+'<path data-cube-frame="true" d="'+frame.join('')+'" stroke="#c7ab74" stroke-width="'+(small?1.58:1.76)+'" opacity=".72"/>'+line(ghost,'#88b7aa',.75,.23,'rear')+
 line(ambient,'#a0cabc',1.15,.43,'front')+line(middle,'#8cbcae',small?.7:1,.38,'context')+
 line(spokes,'#75ceab',small?1.18:1.53,.86,'neighbors')+line(route,'#ffcf80',small?2.25:2.9,1,'active')+'</g>'+
 (nodes?ordered.filter(s=>!active(s)).map(point).join('')+ordered.filter(active).map(point).join(''):'');
}
function cardBits(yaw){
 const c=Math.cos(yaw),k=Math.sin(yaw),x=(a,z=0)=>150+(a-150)*c+z*k;
 let shape='';
 for(let i=0;i<6;i++){
  const y=128-i*19,bit=i<3,parts=bit?[[104,196]]:[[104,142],[158,196]];
  shape+='<text x="51" y="'+(y+4)+'" class="axis-type">'+(i+1)+'</text><text x="220" y="'+(y+5)+'" class="bit-type">'+Number(bit)+'</text>';
  for(const [a,b] of parts){
   const p=[x(a),y],q=[x(b),y],r=[x(b,10),y-3],s=[x(a,10),y-3];
   shape+='<path d="M'+pt(p)+'L'+pt(q)+'L'+pt(r)+'L'+pt(s)+'Z" fill="'+(bit?'#9ab7a6':'#d4aa9b')+'"/><path d="'+path(p,q)+'" stroke="'+(bit?'#40735d':'#9f5d4f')+'" stroke-width="5.6" stroke-linecap="round"/>';
  }
 }
 return shape;
}
function cardProb(yaw){
 const dx=10*Math.sin(yaw),dy=3+Math.abs(dx)*.42;
 return '<path d="M17 127H283" stroke="#8c9b90"/>'+theory.map((v,i)=>{
  const x=36+i*65,y=127-v*233,w=31,right=x+w,face=i===0||i===3?'#a46a5a':'#53836c',light=i===0||i===3?'#c58f7d':'#86ad97',dark=i===0||i===3?'#805448':'#3d6654';
  const edge=dx>=0?right:x;
  return '<path d="M'+edge+' '+y+'l'+dx+' '+(-dy)+'V'+(127-dy)+'l'+(-dx)+' '+dy+'Z" fill="'+dark+'"/>'+
   '<path d="M'+x+' '+y+'l'+dx+' '+(-dy)+'h'+w+'l'+(-dx)+' '+dy+'Z" fill="'+light+'"/>'+
   '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+(127-y)+'" fill="'+face+'"/>'+
   '<text x="'+(x+w/2)+'" y="'+(y-13)+'" class="model-number" text-anchor="middle">'+(v*100).toFixed(1)+'%</text><text x="'+(x+w/2)+'" y="148" class="axis-type" text-anchor="middle">'+(i+6)+'</text>';
 }).join('');
}
function localDial(yaw,pitch,current,makeLabel,origin='111000'){
 const home=vectors[origin],layout=neighbors(origin).map(s=>vectors[s].map((v,i)=>(v-home[i])/(4*unit)));
 const center=[160,120], points=layout.map((v,i)=>{const [x,y,z]=project(v,yaw,pitch,101,...center);
  return {i,x,y,z,r:14+z*3};}).sort((a,b)=>a.z-b.z);
 const c=(a)=>a.z<0?'#709e91':'#9ad8be';
 return '<g fill="none">'+points.map(o=>'<path d="'+path(center,[o.x,o.y])+'" stroke="'+c(o)+'" opacity="'+(o.z<0?.43:.98)+'" stroke-width="'+(o.z<0?1:1.85)+'"/>').join('')+'</g>'+
 '<circle cx="160" cy="120" r="18" fill="#edc382"/><text class="dial-center" x="160" y="121" text-anchor="middle" dominant-baseline="middle">'+current+'</text>'+
 points.map(o=>'<g class="dial-node" data-dial="'+o.i+'"><circle cx="'+fmt(o.x)+'" cy="'+fmt(o.y)+'" r="'+fmt(o.r)+'" fill="#244b41" stroke="'+c(o)+'"/><text x="'+fmt(o.x)+'" y="'+fmt(o.y)+'" text-anchor="middle" dominant-baseline="middle">'+(o.i+1)+'</text><title>'+makeLabel(o.i)+'</title></g>').join('');
}
function transitions(a,b){
 const dims=[...a].flatMap((v,i)=>v===b[i]?[]:[i]);
 const route=[a];for(const i of dims)route.push(flip(route.at(-1),i));
 const group=Array.from({length:1<<dims.length},(_,n)=>dims.reduce((s,i,j)=>(n&(1<<j))?flip(s,i):s,a));
 const localEdges=group.flatMap((s,n)=>dims.flatMap((_,j)=>(n&(1<<j))?[]:[[s,group[n|(1<<j)]]]));
 return {a,b,dims,route,group,localEdges};
}
function routeLens(a,b,yaw,pitch,step){
 const tr=transitions(a,b),dim=tr.dims.length;
 const axes=[[1,0,0],[0,1,0],[0,0,1],[.61,.52,.42],[-.48,.65,.44],[.46,-.48,.67]];
 const scale=dim<=1?86:dim===2?72:dim===3?55:39;
 const pos=Object.fromEntries(tr.group.map((s,k)=>{
  const v=[0,0,0];for(let i=0;i<dim;i++)axes[i].forEach((x,j)=>v[j]+=x*(k&(1<<i)?.67:-.67));
  return [s,project(v,yaw,pitch,scale,160,84)];
 }));
 const chosen=Math.max(0,Math.min(step,dim)), live=tr.route[chosen];
 const edges=tr.localEdges.map(([s,t])=>path(pos[s],pos[t])).join('');
 let gold='';for(let i=1;i<=dim;i++)gold+='<path data-route-step="'+i+'" d="'+path(pos[tr.route[i-1]],pos[tr.route[i]])+'" stroke="'+(i<=chosen?'#ffda8f':'#b18a55')+'" stroke-width="'+(i===chosen?3.5:2.2)+'" stroke-dasharray="'+(i>chosen?'3 3':'none')+'"/>';
 let face='';
 if(dim===2){const p=[0,1,3,2].map(k=>pt(pos[tr.group[k]])).join(' ');face='<polygon points="'+p+'" fill="#95cbb0" opacity=".15"/>';}
 const marks=tr.group.map(s=>{
  const [x,y,z]=pos[s],activity=s===live,end=s===b;
  return '<circle cx="'+fmt(x)+'" cy="'+fmt(y)+'" r="'+(activity?6.1:end?4.8:dim<4?3.4:1.8)+'" fill="'+(activity?'#ffde9e':end?'#a9e9ca':'#7aa896')+'" opacity="'+(activity?1:z<0?.62:.91)+'"/>';
 }).join('');
 return face+'<g fill="none" stroke-linecap="round"><path d="'+edges+'" stroke="#83c0aa" stroke-width="'+(dim<4?1.75:.83)+'" opacity="'+(dim<4?.85:.44)+'"/>'+gold+'</g>'+marks;
}
const pop=s=>[...s].reduce((n,v)=>n+(v==='1'),0);
const xor=(a,b)=>[...a].map((v,i)=>v===b[i]?'0':'1').join('');
const shells=a=>Array.from({length:7},(_,k)=>states.filter(b=>pop(xor(a,b))===k));
const factorial=n=>n<2?1:n*factorial(n-1);
function orderedRoute(a,b,reverse=false){
 const dims=transitions(a,b).dims;
 if(reverse)dims.reverse();
 const route=[a];for(const i of dims)route.push(flip(route.at(-1),i));
 return route;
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
globalThis.YaoGeometry={states,edges,neighbors,flip,basis,vector,rotate,project,hero,graph,transitions,routeLens,localDial,cardBits,cardProb,theory,sample,xor,shells,factorial,orderedRoute};
})();
