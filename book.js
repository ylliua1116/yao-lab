/* Copyright (c) 2026 Yuli Liu — YAO LAB. See LICENSE and NOTICE. */
(()=>{'use strict';
const $=s=>document.querySelector(s);
const index=['top','divination','atlas','science','methods'];
const zh=['卷首','演卦','圖譜','考數','書目'], en=['Frontispiece','Cast & Read','Atlas','Lab','Sources'];
const leaf=['一','二','三','四','五'];
const english=()=>window.YaoI18n.english();
const start=$('#book-prev'),end=$('#book-next'),folio=$('#book-leaf'),main=$('#gallery-main');
const shell=$('#result-shell'), tools=$('#book-reading-tools'), mode=$('#book-reading-mode');
let rolled=false;let vertical=true;try{vertical=localStorage.getItem('yao-verse-flow')!=='horizontal';}catch{}
function showFolio(){
 const i=Math.max(0,index.indexOf(main.dataset.folio));
 const E=english();
 folio.textContent=E?(en[i]+' · '+(i+1)+' / 5'):(zh[i]+' · '+leaf[i]+' / 五');
 start.hidden=i===0;end.hidden=i===4;
 if(i>0)start.href='#'+index[i-1];else start.removeAttribute('href');
 if(i<4)end.href='#'+index[i+1];else end.removeAttribute('href');
 start.textContent=E?'← Previous leaf':'← 上一葉';
 end.textContent=E?'Next leaf →':'下一葉 →';
}
function reading(){
 const trad=s=>window.YaoScrollTraditional?.[s]||s;
 const body=$('#result-body'), raw=body.querySelector('blockquote.verse');
 const lines=[...body.querySelectorAll('.classics-list .line-classic')].filter(n=>n.querySelector('p'));
 tools.hidden=english()||shell.dataset.readingTab!=='classical'||lines.length!==6||!raw;
 shell.classList.remove('book-vertical');
 const on=!tools.hidden&&vertical;
 body.dataset.ink=String(on);
 mode.textContent=vertical?'横排校读':'展开卷轴';
 mode.setAttribute('aria-pressed',String(vertical));
 $('#scroll-hint').textContent=on?'自右而左 · 朱點為動爻':'《周易》· 卦辭與爻辭';
 body.querySelector('.ink-scroll')?.remove();
 if(!on)return;
 const scroll=document.createElement('figure');scroll.className='ink-scroll';
 const sheet=document.createElement('div');sheet.className='ink-sheet';sheet.setAttribute('aria-label','經文，從右向左');
 const cap=document.createElement('div');cap.className='ink-title';
 const h=document.createElement('h4');h.textContent=trad($('#result-name').textContent);
 const t=document.createElement('span');t.textContent='周易';
 cap.append(h,t);sheet.append(cap);
 const add=(text,kind)=>{
  const p=document.createElement('p');p.className='ink-column '+kind;p.textContent=trad(text);sheet.append(p);
 };
 add(raw.textContent.trim(),'ink-main');
 for(const line of lines)add(line.querySelector('p').textContent.trim(),line.classList.contains('active')?'ink-moving':'');
 const seal=document.createElement('span');seal.className='ink-seal';seal.textContent='爻間';seal.setAttribute('aria-hidden','true');sheet.append(seal);
 const footer=document.createElement('figcaption');
 const source=body.querySelector('.source-note');if(source){const a=source.querySelector('a');if(a){const link=a.cloneNode();link.textContent='查原字与底本 ↗';footer.append(link,' · 卷轴统一为繁体，切换到校读可查看原转录。');}}
 const roll=document.createElement('button');roll.type='button';roll.className='ink-roll';roll.setAttribute('aria-controls','yao-ink-sheet');sheet.id='yao-ink-sheet';sheet.tabIndex=0;
 const cradle=document.createElement('div');cradle.className='scroll-cradle';cradle.append(sheet);
 for(const side of ['left','right']){
  const rod=document.createElement('span');rod.className='scroll-rod '+side;rod.setAttribute('aria-hidden','true');cradle.append(rod);
  let drag;
  rod.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,width:cradle.clientWidth,from:rolled ? .08 : 1};rod.setPointerCapture(e.pointerId);cradle.classList.add('is-dragging');});
  rod.addEventListener('pointermove',e=>{if(!drag)return;const dir=side==='right'?1:-1;const open=Math.max(.08,Math.min(1,drag.from+2*dir*(e.clientX-drag.x)/drag.width));cradle.style.setProperty('--open',open);});
  const release=e=>{if(!drag)return;if(e.type==='pointerup'&&Math.abs(e.clientX-drag.x)>6)rolled=Number(cradle.style.getPropertyValue('--open')||drag.from)<.48;drag=null;cradle.classList.remove('is-dragging');fold();};
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])rod.addEventListener(ev,release);
 }
 function fold(){
  scroll.classList.toggle('rolled',rolled);cradle.style.setProperty('--open',rolled ? .08 : 1);
  sheet.inert=rolled;roll.textContent=rolled?'展卷 ↔':'收卷 ↔';roll.setAttribute('aria-expanded',String(!rolled));
 }
 roll.onclick=()=>{rolled=!rolled;fold();};fold();
 let drag=null;
 sheet.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;drag={x:e.clientX,start:sheet.scrollLeft};});
 sheet.addEventListener('pointermove',e=>{if(drag&&e.buttons===1&&Math.abs(e.clientX-drag.x)>3){sheet.setPointerCapture(e.pointerId);sheet.scrollLeft=drag.start+drag.x-e.clientX;}});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])sheet.addEventListener(event,()=>drag=null);
 const transcript=document.createElement('section');transcript.className='ink-transcript';
 transcript.setAttribute('aria-label','卷下原文');
 const heading=document.createElement('h4');heading.className='ink-transcript-title';heading.textContent='原文';
 const subtitle=document.createElement('span');subtitle.className='ink-transcript-note';subtitle.textContent='《周易》· 繁体横排';
 const head=document.createElement('header');head.append(heading,subtitle);
 const group=document.createElement('dl');group.className='ink-transcript-lines';
 const write=(label,value,changed=false,judgment=false)=>{
  const row=document.createElement('div');row.className=judgment?'is-judgment':changed?'is-changing':'';
  const dt=document.createElement('dt');dt.textContent=label;
  if(changed){const badge=document.createElement('span');badge.className='ink-transcript-marker';badge.textContent='動';dt.append(badge);}
  const dd=document.createElement('dd');dd.textContent=value;row.append(dt,dd);group.append(row);
 };
 write('卦辭',trad(raw.textContent.trim()),false,true);
 lines.forEach((line,i)=>{
  const full=trad(line.querySelector('p').textContent.trim()),cut=full.search(/[：:]/u);
  const names=['初爻','二爻','三爻','四爻','五爻','上爻'],prefix=cut>0&&cut<5?full.slice(0,cut):names[i];
  write(prefix,cut>0&&cut<5?full.slice(cut+1).trim():full,line.classList.contains('active'));
 });
 transcript.append(head,group);
 // Scroll and horizontal text are kept together; folding never hides the transcription.
 scroll.append(cradle,roll,transcript,footer);body.append(scroll);

}
mode.addEventListener('click',()=>{
 vertical=!vertical;
 try{localStorage.setItem('yao-verse-flow',vertical?'vertical':'horizontal');}catch{}
 reading();
});
window.addEventListener('yao-folio-change',showFolio);
window.addEventListener('yao-language-change',()=>{showFolio();reading();});
window.addEventListener('yao-cast-updated',reading);
showFolio();reading();
})();
