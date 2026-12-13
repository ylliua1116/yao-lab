/* Copyright (c) 2026 Yuli Liu — YAO LAB. See LICENSE and NOTICE. */
(()=>{'use strict';
const $=s=>document.querySelector(s);
const index=['top','divination','atlas','science','methods'];
const zh=['卷首','演卦','图谱','考数','书目'], en=['Frontispiece','Cast & Read','Atlas','Lab','Sources'];
const leaf=['一','二','三','四','五'];
const english=()=>window.YaoI18n.english();
const start=$('#book-prev'),end=$('#book-next'),folio=$('#book-leaf'),main=$('#gallery-main');
const shell=$('#result-shell'), tools=$('#book-reading-tools'), mode=$('#book-reading-mode');
let vertical=true;try{vertical=localStorage.getItem('yao-verse-flow')!=='horizontal';}catch{}
function showFolio(){
 const i=Math.max(0,index.indexOf(main.dataset.folio));
 const E=english();
 folio.textContent=E?(en[i]+' · '+(i+1)+' / 5'):(zh[i]+' · '+leaf[i]+' / 五');
 start.hidden=i===0;end.hidden=i===4;
 if(i>0)start.href='#'+index[i-1];else start.removeAttribute('href');
 if(i<4)end.href='#'+index[i+1];else end.removeAttribute('href');
 start.textContent=E?'← Previous leaf':'← 上一叶';
 end.textContent=E?'Next leaf →':'下一叶 →';
}
function reading(){
 tools.hidden=english()||shell.dataset.readingTab!=='classical'||!$('#result-body .classics-list .line-classic p')||!$('#result-body blockquote.verse');
 shell.classList.toggle('book-vertical',!tools.hidden&&vertical);
 mode.textContent=vertical?'切换横读':'切换竖读';
 mode.setAttribute('aria-pressed',String(vertical));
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
