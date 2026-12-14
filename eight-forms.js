/* Copyright (c) 2026 Yuli Liu — YAO LAB. See LICENSE and NOTICE. */
(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const C=window.YaoLabCore,A=window.YaoAtelier,G=window.YaoGeometry;
const en=()=>window.YaoI18n.english(), T=(a,b)=>en()?b:a;
const classics='https://ctext.org/book-of-changes/shuo-gua/zh', text='https://ctext.org/book-of-changes/zh';
const terms=[
 ['111','乾','☰','天','Heaven','Qian'],['110','兌','☱','澤','Lake','Dui'],
 ['101','離','☲','火','Fire','Li'],['100','震','☳','雷','Thunder','Zhen'],
 ['011','巽','☴','風','Wind','Xun'],['010','坎','☵','水','Water','Kan'],
 ['001','艮','☶','山','Mountain','Gen'],['000','坤','☷','地','Earth','Kun']
];
const names=[...('乾 坤 屯 蒙 需 訟 師 比 小畜 履 泰 否 同人 大有 謙 豫 隨 蠱 臨 觀 噬嗑 賁 剝 復 无妄 大畜 頤 大過 坎 離 咸 恆 遯 大壯 晉 明夷 家人 睽 蹇 解 損 益 夬 姤 萃 升 困 井 革 鼎 震 艮 漸 歸妹 豐 旅 巽 兌 渙 節 中孚 小過 既濟 未濟'.split(' '))];
const classicName=h=>T(names[h.num-1],window.YaoEnReading.r(h.num).name);
const han=n=>n<10?'〇一二三四五六七八九'[n]:(n>=20?'〇一二三四五六七八九'[Math.floor(n/10)]:'')+'十'+(n%10?'〇一二三四五六七八九'[n%10]:'');
window.YaoForms=Object.freeze({ordinal:han,name:classicName});
const obj=bits=>terms.find(t=>t[0]===bits);
const plateTitles=[['天光','Celestial Light'],['澤映','Still Waters'],['火勢','Rising Flame'],['雷雲','Thunderhead'],['風過','Wind Passage'],['水脈','Watercourse'],['山骨','Mountain Ridges'],['地紋','Relief Contours']];
const picture=(i)=>'<img class="research-plate-fallback" src="assets/plates/plate-'+i+'.webp" alt="" loading="lazy">';
let lens='text', part='upper', upper='000', lower='011', folio='graph', initialized='', castKey='', spatial=false;
function folioUI(){
 $('#eight-forms').hidden=folio!=='forms';$('.atlas-grid').hidden=folio==='forms';
 $$('[data-atlas-folio]').forEach(n=>{n.setAttribute('aria-pressed',String(n.dataset.atlasFolio===folio));const forms=n.dataset.atlasFolio==='forms';n.querySelector('strong').textContent=forms?T('八卦圖式','Eight Trigrams'):T('六十四卦','Sixty-four Hexagrams');n.querySelector('small').textContent=forms?T('看物象 · 拼上下卦','Read the images · pair trigrams'):T('查卦 · 觀六爻空間','Look up a hexagram · explore Q₆');});
 if(folio==='forms'){const h=C.getCurrent().primary; if(initialized!==h.bits){initialized=h.bits;lower=h.bits.slice(0,3);upper=h.bits.slice(3);} formsUI();}
 if(!$('#atlas').hidden)dispatchEvent(new CustomEvent('yao-atlas-folio'));
}
function formsUI(){
 const geo=lens==='geometry', current=part==='upper'?upper:lower;
 const upperForm=obj(upper), lowerForm=obj(lower), hex=C.byBits.get(lower+upper), focus=obj(current);
 $('#forms-explainer').textContent=geo?T('先在兩座立方體選上下卦。點「合成六爻」，看兩組三位坐標如何組成一個六爻狀態。','Choose a vertex in each cube. Compose the hexagram to see how the two three-bit coordinates form one six-line state.'):T('依《說卦》觀天、澤、火、雷、風、水、山、地。上下各取一卦，便成一個六爻卦。','Read the eight images in the Shuo Gua. Choose a lower and an upper trigram to make a hexagram.');
 for(const b of $$('[data-form-lens]')){b.setAttribute('aria-pressed',String(b.dataset.formLens===lens));b.textContent=b.dataset.formLens==='text'?T('經典物象','Classical Images'):T('三爻立體','Trigram Cube');}
 $('#forms-layout').dataset.lens=lens;
 $('#forms-geometry-stage').hidden=!geo;
 const stage=$('#forms-geometry-stage');
 Object.assign(stage.dataset,{part,upper,lower});
 stage.querySelector('strong').textContent=T('三爻 · 八頂點','Three Lines · Eight Vertices');
 const [left,right]=stage.querySelectorAll('.research-stage-labels span');
 left.textContent=T('下卦 · '+lowerForm[1], 'Lower · '+lowerForm[5]);
 right.textContent=T('上卦 · '+upperForm[1], 'Upper · '+upperForm[5]);
 stage.querySelector('[role=group]').setAttribute('aria-label',T('幾何視圖','Geometry view'));
 for(const b of stage.querySelectorAll('[data-projection]')){
  b.textContent=b.dataset.projection==='factors'?T('展開上下卦','Separate the trigrams'):T('合成六爻','Compose the hexagram');
  b.setAttribute('aria-pressed',String(b.dataset.projection===stage.dataset.view));
 }
 const axis=['#eac787','#90d5bc','#d8947b'].map((k,i)=>'<span><i style="--axis:'+k+'"></i>'+T(['初爻','二爻','三爻'][i],'Line '+(i+1))+'</span>').join('');
 $('#forms-axes').innerHTML=stage.dataset.view==='product'?T('六十四個狀態 · 一百九十二條單爻邊 · 淡線為背景，彩線連向六鄰','64 states · 192 one-line edges · Color highlights the six neighbors'):axis;
 $('#forms-cards').dataset.lens=lens;
 $('#forms-cards').innerHTML=terms.map((t,i)=>'<button class="form-card" type="button" data-trigram="'+t[0]+'" aria-pressed="'+(t[0]===current)+'">'+(geo?'':picture(i))+'<span class="form-glyph">'+t[2]+'</span><span class="form-name">'+T(t[1],t[5])+'</span><span class="form-notation">'+(geo?'':'<span>'+T(plateTitles[i][0],plateTitles[i][1])+' · </span>')+'<code class="plate-bits">'+t[0]+'</code></span></button>').join('');
 $('#form-selection').textContent=T('上卦 · '+upperForm[1]+'／下卦 · '+lowerForm[1],upperForm[5]+' above / '+lowerForm[5]+' below');
 window.dispatchEvent(new CustomEvent('yao-forms-render'));
 const record=$('#form-record'), el=(tag,cls,val)=>{const n=document.createElement(tag);n.className=cls;n.textContent=val;return n;};
 const title=el('strong','research-record-title',geo?T('從「'+focus[1]+'」翻一爻','One flip from '+focus[5]):T(focus[1]+'為'+focus[3],focus[5]+' depicts '+focus[4]));
 const state=el('code','plate-bits research-state',focus[0]);title.append(' ',state);
 record.replaceChildren(title);
 if(geo){
  const moves=el('div','research-moves','');
  [0,1,2].forEach(k=>{const s=focus[0].split('');s[k]=s[k]==='1'?'0':'1';const t=obj(s.join(''));
   const button=el('button','research-move',T(['初爻','二爻','三爻'][k],'Line '+(k+1))+' → '+T(t[1],t[5]));
   button.type='button';button.style.setProperty('--axis',['#eac787','#90d5bc','#d8947b'][k]);
   button.onclick=()=>{pick(part,t[0]);record.querySelectorAll('.research-move')[k]?.focus({preventScroll:true});};
   moves.append(button);
  });
  const equation=el('div','research-proof','');
  equation.append(el('span','research-equation','Q₃ □ Q₃ = Q₆'),el('p','',T('六爻圖是上下卦立方體圖的笛卡兒積。沿一條邊走，只改其中一爻；另一個立方體上的位置不動。','The six-line graph is the Cartesian product of the two trigram cubes. Along each edge, one line flips and the vertex in the other cube stays fixed.')));
  record.append(moves,equation);
 }else{record.append(el('p','',T('三位由初爻向上讀；陰為 0，陽為 1。','Read from the bottom line up: yin is 0; yang is 1.')));}
 $('#form-sources').innerHTML=geo?'<a href="#atlas" data-open-full-graph>'+T('看六爻空間 ↗','Explore Q₆ ↗')+'</a>':'<a target="_blank" rel="noopener" href="'+classics+'">'+T('核對《說卦》 ↗','Read the Shuo Gua ↗')+'</a><a target="_blank" rel="noopener" href="'+text+'">'+T('查通行本卦序 ↗','Check the received sequence ↗')+'</a>';
 $('#form-preview').textContent=T('讀第'+han(hex.num)+'卦 · '+classicName(hex)+' ↗','Read hexagram '+hex.num+' · '+classicName(hex)+' ↗');
 for(const k of ['upper','lower']){const n=$('#form-'+k);n.setAttribute('aria-pressed',String(k===part));n.textContent=k==='upper'?T('選上卦','Choose upper'):T('選下卦','Choose lower');}
}
$('#form-sources').addEventListener('click',e=>{if(!e.target.closest('[data-open-full-graph]'))return;e.preventDefault();folio='graph';folioUI();$('[data-geom="projection"]').click();$('[data-atlas-folio="graph"]').focus({preventScroll:true});});
for(const b of $$('[data-atlas-folio]'))b.onclick=()=>{folio=b.dataset.atlasFolio;folioUI();};
for(const b of $$('[data-form-lens]'))b.onclick=()=>{lens=b.dataset.formLens;formsUI();};
for(const k of ['upper','lower'])$('#form-'+k).onclick=()=>{part=k;formsUI();};
function pick(group,value){part=group;if(group==='upper')upper=value;else lower=value;formsUI();}
$('#forms-cards').onclick=e=>{const card=e.target.closest('[data-trigram]');if(!card)return;const value=card.dataset.trigram;pick(part,value);$('#forms-cards [data-trigram="'+value+'"]').focus({preventScroll:true});};
for(const button of $$('[data-projection]'))button.onclick=()=>{$('#forms-geometry-stage').dataset.view=button.dataset.projection;formsUI();};
addEventListener('yao-pick-figure',e=>{pick(e.detail.group,e.detail.bits);});
$('#form-preview').onclick=e=>{e.preventDefault();e.stopPropagation();C.preview(C.byBits.get(lower+upper).num);A.go('reading');};
const panel=$('.transition-view'), route=$('#route-strip'), toggle=$('#route-view-toggle');
function routeLabel(){panel.dataset.lens=spatial?'spatial':'score';toggle.setAttribute('aria-pressed',String(spatial));toggle.textContent=spatial?T('看爻線對讀','Read the lines'):T('看立體路徑','Show 3D path');$('#route-heading').textContent=T('從本卦到變卦','From cast to changed hexagram');}
function routeScore(){
 const c=C.getCurrent(), h=c.primary, changed=c.transformed, n=b=>String(b);
 const tr=G.transitions(h.bits,changed.bits);
 const at=tr.route[Number($('#result-motion').dataset.step)||0]||h.bits;
 const ends=[h.bits,changed.bits];
 const lhs=T('本卦','Cast'), rhs=T('變卦','Changed');
 let out='<text class="route-static-title" x="80" y="16" text-anchor="middle">'+lhs+'</text><text class="route-static-title" x="200" y="16" text-anchor="middle">'+rhs+'</text>';
 for(let i=5;i>=0;i--){const y=33+(5-i)*17,d=h.bits[i]!==changed.bits[i];out+='<text class="route-static-n" x="26" y="'+(y+4)+'">'+n(i+1)+'</text>';if(d)out+='<path d="M118 '+y+' H162" stroke="'+(at[i]!==h.bits[i]?'#f3d095':'#ab8060')+'" stroke-width="1.2" stroke-dasharray="3 3"/><circle cx="140" cy="'+y+'" r="3" fill="'+(at[i]!==h.bits[i]?'#f3d095':'#bc674f')+'"/>';ends.forEach((s,j)=>{const start=j?168:47;out+= '<path d="M'+start+' '+y+' h'+(s[i]==='1'?'64':'26 m12 0 h26')+'" fill="none" stroke="'+(d?'#e8b97f':'#92baab')+'" stroke-width="4" stroke-linecap="round"/>';});}
 if(route.innerHTML!==out)route.innerHTML=out;
}
function readingUI(){
 const c=C.getCurrent(),h=c.primary,t=c.transformed,key=h.bits+'|'+t.bits;
 if(key!==castKey){castKey=key;spatial=false;}
 const number=$('#result-number');number.textContent=T('第'+han(h.num)+'卦'+(c.preview?' · 試讀':''),'HEXAGRAM '+h.num+(c.preview?' · SAMPLE':' · YOUR CAST'));
 $('#result-name').textContent=classicName(h);
 $('#result-pair').textContent=(en()?T('',obj(h.bits.slice(3))[5]+' above · '+obj(h.bits.slice(0,3))[5]+' below'):obj(h.bits.slice(3))[3]+obj(h.bits.slice(0,3))[3]+classicName(h));
 const change=$('#result-changing'), label=document.createElement('span'), name=document.createElement('b');
 label.textContent=h.num===t.num?T('六爻皆靜','Still lines'):T('變卦','Changed');name.textContent=h.num===t.num?'—':classicName(t);change.replaceChildren(label,name);
 $('#open-folio-notes .result-ai-title').textContent=T('問象箋','The Reading Desk');
 $('#open-folio-notes .result-ai-label').textContent=T('AI 深讀 ↗','AI reading');
 ['六十四','一百九十二','六'].forEach((n,i)=>$$('.home-numbers dt')[i].textContent=T(n,['64','192','6'][i]));
 routeLabel();routeScore();
}
toggle.onclick=()=>{spatial=!spatial;routeLabel();};
new MutationObserver(routeScore).observe($('#result-motion'),{attributes:true,attributeFilter:['data-step']});
addEventListener('yao-cast-updated',readingUI);
addEventListener('yao-folio-change',()=>{readingUI();folioUI();});
addEventListener('yao-language-change',()=>{readingUI();folioUI();});
folioUI();readingUI();
})();
