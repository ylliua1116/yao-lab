/* Copyright (c) 2026 Yuli Liu — YAO LAB. See LICENSE and NOTICE. */
(()=>{
 const q=s=>document.querySelector(s), log=q('#source-journal');
 if(!log)return;
 const A=window.YaoAtelier,C=window.YaoLabCore;
 function words(){
  const en=window.YaoI18n.english();
  log.setAttribute('aria-label',en?'Read the note for Tai':'试读泰卦札记');
  log.querySelector('.journal-original').textContent=en?'The small departs; the great arrives. Good fortune.':'小往大來，吉亨。';
  log.querySelector('.journal-note').textContent=en?'FROM THE JUDGMENT ON TAI':'卦辭｜取泰卦一節';
  log.querySelector('.journal-open').textContent=en?'Read the note for Tai ↗':'试读泰卦札记 ↗';
 }
 log.addEventListener('click',()=>{
  C.preview(11);A.go('reading');
  const deep=q('#deep-reading');if(deep)deep.open=true;
  q('[data-tab="interpret"]')?.click();
  requestAnimationFrame(()=>deep?.querySelector('summary')?.scrollIntoView({block:'start',behavior:'instant'}));
 });
 window.addEventListener('yao-language-change',words);words();
})();
