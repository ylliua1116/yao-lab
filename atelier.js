/* Copyright (c) 2026 Yuli Liu — YAO LAB. See LICENSE and NOTICE. */
(()=>{'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const G=window.YaoGeometry, C=window.YaoLabCore;
const en=()=>window.YaoI18n.english(), T=(a,b)=>en()?b:a;
const esc=s=>window.YaoI18n.escapeText(s);
const num=s=>String(s).padStart(2,'0');
const data=s=>C.byBits.get(s);
const name=s=>{const h=data(s);return h?(en()?window.YaoEnReading.hex(h.num):h.name):'';};
const shortName=s=>en()?num(data(s).num):name(s);
const tag=s=>num(data(s).num)+' · '+name(s);
const trigrams=['111','110','101','100','011','010','001','000'];
const glyphs=['☰','☱','☲','☳','☴','☵','☶','☷'];
const lineNames=['初爻','二爻','三爻','四爻','五爻','上爻'];
const rooms=$$('.gallery-room'), main=$('#gallery-main');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let room='', heroRunning=!reduce.matches, atlasRunning=false, geom='projection', lab='models';
let selected=C.getCurrent().primary.bits, castKey='', hover='', previous='111000', current=previous, counts=null;
let ay=.52, ap=.28, hy=-.11, hp=.19, dragging=null, suppressClick=false;
const hero=$('#hero-viz'), atlas=$('#atlas-canvas'), chart=$('#sim-chart');
const labels=['top','divination','reading','insight','atlas','science','methods'];
const aliases={lab:'science',about:'methods',home:'top'};
const folioRoutes=new Set(['divination','reading','insight']);
const sampleCopy=[
 ['一场合作卡住了，我该先谈清哪件事？','A collaboration has stalled. What should we talk through first?'],
 ['站在两个选择之间，我最看重的是什么？','I am between two choices. What matters most to me here?'],
 ['要把话说开，我可以从哪里开口？','I want to clear the air. Where could I begin?']
];
function updateFolio(c=C.getCurrent()){
 const notebook=room==='insight', show=room==='reading'||!c.preview;
 $('#cast-desk').hidden=notebook;
 $('#insight').hidden=!notebook;
 $('#result-shell').hidden=!show;
 $('#reading-wait').hidden=show;
 $('#open-folio-notes').hidden=!show;
}
function folioFocus(id, focus){
 const active=$('#divination');
 const target=id==='insight'?$('#insight'):id==='reading'?$('#reading'):$('#cast-input');
 if(focus)target.focus({preventScroll:true});
 const stacked=matchMedia('(max-width:760px)').matches;
 if(id==='reading'&&stacked)target.scrollIntoView({block:'start'});
 else active.scrollTop=0;
}
function route(id,focus=false){
 const raw=id?.replace(/^#/,'')||'top';id=aliases[raw]||raw;if(!labels.includes(id))id='top';
 if(room===id){if(focus&&folioRoutes.has(id))folioFocus(id,true);return;}
 room=id;
 const page=folioRoutes.has(id)?'divination':id;
 for(const r of rooms){r.hidden=r.id!==page;if(!r.hidden)r.scrollTop=0;}
 main.scrollTop=0;
 updateFolio();
 for(const a of $$('.gallery-nav a')){const same=a.dataset.room===page;if(same)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
 if(id==='atlas'){renderAtlas();renderNeighbors();}
 if(id==='science')renderLab();
 if(id==='top')paintHero();
 if(folioRoutes.has(id))folioFocus(id,focus);
 else if(focus)main.focus({preventScroll:true});
 if(focus)$('#toast').classList.remove('on');
 requestFrame();
}
function go(id,focus=true){
 if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
 route(id,focus);
}
window.YaoAtelier={go,beginCast:()=>{if(room==='reading')go('divination',false);}};
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
 const id=a.getAttribute('href').slice(1);if(!labels.includes(id))return;
 e.preventDefault();if(a.id==='atlas-read')C.preview(data(selected).num);if(a.id==='read-own')C.restoreCast();
 go(id);
});
addEventListener('popstate',()=>route(location.hash,true));
addEventListener('hashchange',()=>route(location.hash,true));
$$('[data-sample]').forEach(b=>b.addEventListener('click',()=>{
 const q=$('#question');q.value=sampleCopy[Number(b.dataset.sample)][en()?1:0];q.dispatchEvent(new Event('input',{bubbles:true}));q.focus({preventScroll:true});
}));
$('#cast-one').addEventListener('click',()=>{if(!C.getCurrent().preview)go('reading');});
function motionLabels(){
 const b=$('#hero-motion');b.setAttribute('aria-pressed',String(heroRunning));b.textContent=heroRunning?T('暂停转动','Pause motion'):T('转动形体','Rotate forms');
 const a=$('#atlas-pause');a.hidden=geom!=='projection';a.setAttribute('aria-pressed',String(atlasRunning));a.textContent=atlasRunning?T('暂停','Pause'):T('转动','Rotate');
}
if(reduce.addEventListener)reduce.addEventListener('change',()=>{if(reduce.matches){heroRunning=false;atlasRunning=false;motionLabels();}});
$('#hero-motion').addEventListener('click',()=>{heroRunning=!heroRunning;motionLabels();requestFrame();});
$('#atlas-pause').addEventListener('click',()=>{atlasRunning=!atlasRunning;motionLabels();requestFrame();});
$('#atlas-focus').addEventListener('click',()=>{C.restoreCast();select(C.getCurrent().primary.bits);ay=.52;ap=.28;renderAtlas();});
function paintHero(){hero.innerHTML=G.hero(hy,hp);}
let frame=0,last=0;
function requestFrame(){
 if(!frame&&!document.hidden&&((room==='top'&&heroRunning)||(room==='atlas'&&atlasRunning&&geom==='projection')))frame=requestAnimationFrame(tick);
}
function tick(t){
 frame=0;
 if(t-last>=45){const dt=last?Math.min(t-last,75):0;last=t;
  if(room==='top'&&heroRunning){hy+=dt*.000085;paintHero();}
  if(room==='atlas'&&atlasRunning&&geom==='projection'){ay+=dt*.00012;paintGraph();}
 }
 requestFrame();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else requestFrame();});
function select(s,focusSelector){
 if(!data(s))return;
 selected=s;hover='';renderNeighbors();renderAtlas();
 if(focusSelector)$(focusSelector)?.focus({preventScroll:true});
}
function renderAtlas(){
 if(room!=='atlas')return;
 atlas.hidden=geom!=='projection';$('#atlas-matrix').hidden=geom!=='matrix';
 $('#atlas-caption').textContent=geom==='projection'?T('64 个顶点 · 192 条单爻连边 · 拖动旋转，点选卦象','64 vertices · 192 single-line edges · Drag to rotate; select a state'):T('上卦为行，下卦为列。金底是当前卦，细框是它的六邻。','Rows: upper trigram. Columns: lower. The six neighbors are outlined.');
 for(const b of $$('[data-geom]'))b.setAttribute('aria-pressed',String(b.dataset.geom===geom));
 motionLabels();
 if(geom==='projection')paintGraph();else paintMatrix();
}
function paintGraph(){
 const cast=C.getCurrent(),peer=hover||(!cast.preview&&cast.primary.bits===selected?cast.transformed.bits:'');
 atlas.innerHTML=G.graph(ay,ap,selected,peer,{interactive:true,names:s=>esc(shortName(s)),label:s=>esc(tag(s)+' · '+s)});
}
function paintMatrix(){
 const next=new Set(G.neighbors(selected)), root=$('#atlas-matrix');
 root.innerHTML='<div class="matrix-corner" aria-hidden="true">↘</div>'+glyphs.map(x=>'<span class="axis-label">'+x+'</span>').join('')+
 trigrams.map((upper,i)=>'<span class="axis-label">'+glyphs[i]+'</span>'+trigrams.map(lower=>{
  const s=lower+upper;
  return '<button type="button" data-matrix="'+s+'" aria-pressed="'+(s===selected)+'" class="'+(next.has(s)?'is-neighbor':'')+'" title="'+esc(tag(s)+' · '+s)+'" aria-label="'+esc(tag(s)+' · '+s)+'"><b>'+num(data(s).num)+'</b><span>'+esc(data(s).name)+'</span></button>';
 }).join('')).join('');
}
function renderNeighbors(){
 if(room!=='atlas')return;
 $('#map-selected-title').textContent=tag(selected);
 $('#map-selected-info').textContent=selected;
 const positions=[[160,20],[252,56],[252,147],[160,185],[68,147],[68,56]], next=G.neighbors(selected);
 $('#neighbor-dial').innerHTML='<g fill="none" stroke="#7b9888">'+positions.map(([x,y])=>'<path d="M160 103L'+x+' '+y+'"/>').join('')+'</g>'+
 '<circle cx="160" cy="103" r="27" fill="#eadbd2" stroke="#a25849"/><text x="160" y="104" class="dial-center" text-anchor="middle" dominant-baseline="middle">'+esc(shortName(selected))+'</text>'+
 positions.map(([x,y],i)=>'<g data-dial="'+i+'" class="dial-node"><circle cx="'+x+'" cy="'+y+'" r="18" fill="#edf0e6" stroke="#719386"/><text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="middle">'+(i+1)+'</text><title>'+esc(tag(next[i]))+'</title></g>').join('');
 $('#neighbor-list').innerHTML=next.map((s,i)=>'<button type="button" data-neighbor="'+i+'" data-next="'+s+'"><span>'+T(lineNames[i],'Line '+(i+1))+'</span><strong>'+esc(tag(s))+'</strong></button>').join('');
}
$$('[data-geom]').forEach(b=>b.addEventListener('click',()=>{geom=b.dataset.geom;renderAtlas();requestFrame();}));
$('#atlas-matrix').addEventListener('click',e=>{const b=e.target.closest('[data-matrix]');if(b)select(b.dataset.matrix,'[data-matrix="'+b.dataset.matrix+'"]');});
$('#neighbor-list').addEventListener('click',e=>{const b=e.target.closest('[data-next]');if(b)select(b.dataset.next,'[data-neighbor="'+b.dataset.neighbor+'"]');});
$('#neighbor-dial').addEventListener('click',e=>{const n=e.target.closest('[data-dial]');if(n)select(G.neighbors(selected)[Number(n.dataset.dial)]);});
$('#neighbor-list').addEventListener('focusin',e=>{const b=e.target.closest('[data-next]');if(b&&geom==='projection'){hover=b.dataset.next;paintGraph();}});
$('#neighbor-list').addEventListener('focusout',e=>{if(hover&&geom==='projection'){hover='';paintGraph();}});
atlas.addEventListener('pointerdown',e=>{if(e.button!==0)return;dragging={x:e.clientX,y:e.clientY,moved:false};suppressClick=false;});
atlas.addEventListener('pointermove',e=>{
 if(!dragging)return;
 const x=e.clientX-dragging.x,y=e.clientY-dragging.y;
 if(!dragging.moved&&Math.hypot(x,y)<4)return;
 if(!dragging.moved){atlas.setPointerCapture(e.pointerId);dragging.moved=true;}
 atlasRunning=false;motionLabels();ay+=x*.008;ap=Math.max(-1.3,Math.min(1.3,ap+y*.008));dragging.x=e.clientX;dragging.y=e.clientY;paintGraph();
});
for(const ev of ['pointerup','pointercancel','pointerleave'])atlas.addEventListener(ev,()=>{if(dragging){suppressClick=dragging.moved;dragging=null;}});
atlas.addEventListener('click',e=>{if(suppressClick){suppressClick=false;return;}const n=e.target.closest('[data-bits]');if(n)select(n.dataset.bits);});
function renderLab(){
 for(const b of $$('[data-lab]'))b.setAttribute('aria-pressed',String(b.dataset.lab===lab));
 for(const id of ['models','bits','simulation'])$('#lab-'+id).hidden=id!==lab;
 if(lab==='models')renderModels();
 if(lab==='bits')renderBits();
 if(lab==='simulation')renderSim();
}
$$('[data-lab]').forEach(b=>b.addEventListener('click',()=>{lab=b.dataset.lab;renderLab();}));
function renderModels(){
 const y=Array.from({length:6},(_,j)=>130-j*20);
 $('#art-bits').innerHTML=y.map((q,i)=>'<text x="45" y="'+(q+4)+'" class="axis-type">'+(i+1)+'</text><path d="'+(i<3?'M68 '+q+'H157':'M68 '+q+'H105M120 '+q+'H157')+'" stroke="'+(i<3?'#4e7462':'#9c6255')+'" stroke-width="5" stroke-linecap="round"/><text x="205" y="'+(q+5)+'" class="bit-type">'+(i<3?'1':'0')+'</text>').join('');
 $('#art-graph').innerHTML=G.graph(.48,.30,'111000','110000',{w:300,h:160,small:true});
 $('#art-prob').innerHTML=G.theory.map((v,i)=>{
  const x=34+i*65,h=v*240;return '<rect x="'+x+'" y="'+(127-h)+'" width="37" height="'+h+'" rx="2" fill="'+(i===0||i===3?'#a56c5f':'#557c6b')+'"/><text x="'+(x+18.5)+'" y="'+(120-h)+'" class="model-number" text-anchor="middle">'+(v*100).toFixed(1)+'%</text><text x="'+(x+18.5)+'" y="148" class="axis-type" text-anchor="middle">'+(i+6)+'</text>';
 }).join('')+'<path d="M17 127H282" stroke="#8c9b90"/>';
}
function renderBits(){
 $('#math-bits').innerHTML=[...current].map((v,i)=>'<button type="button" data-bit="'+i+'" aria-label="'+esc(T('翻转第 '+(i+1)+' 爻，当前 '+v,'Flip line '+(i+1)+', now '+v))+'">'+v+'<small>'+(i+1)+'</small></button>').join('');
 $('#math-readout').textContent=tag(previous)+' → '+tag(current)+' · '+T('汉明距离 ','Hamming distance ')+C.dist(previous,current);
 $('#math-canvas').innerHTML=G.graph(.48,.28,current,previous,{names:s=>esc(shortName(s))});
}
$('#math-bits').addEventListener('click',e=>{const b=e.target.closest('[data-bit]');if(!b)return;previous=current;current=G.flip(current,Number(b.dataset.bit));renderBits();$('[data-bit="'+b.dataset.bit+'"]')?.focus({preventScroll:true});});
$('#math-reset').addEventListener('click',()=>{previous=current='111000';renderBits();});
const nfmt=n=>new Intl.NumberFormat(en()?'en':'zh-CN').format(n);
const pct=n=>(100*n).toFixed(2)+'%';
function renderSim(){
 const total=counts?.reduce((a,b)=>a+b,0), Y=f=>216-f*405;
 chart.innerHTML=[0,.1,.2,.3,.4,.5].map(f=>'<path d="M46 '+Y(f)+'H560" stroke="#c1ccc2" stroke-width="1"/><text x="39" y="'+(Y(f)+4)+'" text-anchor="end" class="chart-label">'+(f*100)+'%</text>').join('')+
 G.theory.map((t,i)=>{
  const x=86+i*124,o=counts?counts[i]/total:0;
  return '<rect x="'+x+'" y="'+Y(t)+'" width="31" height="'+(216-Y(t))+'" fill="none" stroke="#4b7361" stroke-width="1.7"/>'+
   (counts?'<rect x="'+(x+37)+'" y="'+Y(o)+'" width="31" height="'+(216-Y(o))+'" fill="#a66857"/><text x="'+(x+53)+'" y="'+(Y(o)-8)+'" text-anchor="middle" class="chart-label">'+pct(o)+'</text>':'')+
   '<text x="'+(x+(counts?33:15))+'" y="238" text-anchor="middle" class="chart-label">'+(i+6)+'</text>';
 }).join('');
 $('#sim-table tbody').innerHTML=G.theory.map((t,i)=>{
  const o=counts?counts[i]/total:null,d=o===null?null:(o-t)*100;
  return '<tr><th scope="row">'+(i+6)+'</th><td>'+pct(t)+'</td><td>'+(o===null?'—':pct(o))+'</td><td>'+(counts?nfmt(counts[i]):'—')+'</td><td>'+(d===null?'—':(d>0?'+':'')+d.toFixed(2))+'</td></tr>';
 }).join('');
 $('#sim-result').textContent=counts?
  T('完成 '+nfmt(total)+' 次。最大绝对偏差 ',nfmt(total)+' trials. Largest absolute gap: ')+(100*Math.max(...G.theory.map((t,i)=>Math.abs(counts[i]/total-t)))).toFixed(2)+T(' 个百分点。',' pp.'):
  T('浅色线框为理论值。运行一次后会显示观察值。','Outlined bars are theoretical. Run a trial to see observed frequencies.');
}
$('#run-sim').addEventListener('click',()=>{
 try{counts=G.sample(Number($('#sim-size').value),a=>crypto.getRandomValues(a));renderSim();}
 catch{$('#sim-result').textContent=T('模拟需要通过 HTTPS 或本地服务器打开。','Open the lab over HTTPS or on localhost.');}
});
window.addEventListener('yao-cast-updated',e=>{
 const c=e.detail;updateFolio(c);const k=c.primary.bits+'|'+c.transformed.bits+'|'+c.lines.join('')+'|'+c.preview;
 if(castKey!==k){castKey=k;selected=c.primary.bits;hover='';renderNeighbors();renderAtlas();}
});
window.addEventListener('yao-language-change',()=>{motionLabels();renderAtlas();renderNeighbors();if(room==='science')renderLab();});
motionLabels();route(location.hash);renderModels();
})();
