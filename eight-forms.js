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
const classicName=h=>T(names[h.num-1],window.YaoEnReading.hex(h.num));
const han=n=>n<10?'〇一二三四五六七八九'[n]:(n>=20?'〇一二三四五六七八九'[Math.floor(n/10)]:'')+'十'+(n%10?'〇一二三四五六七八九'[n%10]:'');
window.YaoForms=Object.freeze({ordinal:han,name:classicName});
const obj=bits=>terms.find(t=>t[0]===bits);
const paths=[
 ['M23 105Q32 48 91 28Q150 48 159 105','M36 105Q46 61 91 43Q136 61 146 105','M52 104Q65 73 91 59Q116 72 130 104','M18 106H165','M91 23v4','M67 47l-8 -9','M116 47l8 -9'],
 ['M20 75Q44 62 69 75T118 75T162 75','M26 89Q49 76 72 89T118 89T157 89','M35 101Q55 90 77 101T120 101T151 101','M112 62Q121 50 132 61','M132 61Q139 52 150 61'],
 ['M74 105Q45 88 76 63Q89 50 90 30Q114 50 109 70Q125 65 126 53Q151 94 111 105Z','M86 103Q75 88 99 75Q95 88 110 99','M64 45Q62 34 68 26'],
 ['M115 27L63 71H91L69 110L125 61H99Z','M35 48l20 11','M131 90l18 10','M131 42l21-12','M34 94l16-8'],
 ['M19 60H117Q143 60 141 42Q140 30 129 31','M28 75H152Q170 75 165 87Q161 96 150 95','M37 91H107Q125 91 121 103','M54 46H104','M54 103H88'],
 ['M19 66Q34 38 54 66T91 66T128 66T165 66','M22 83Q38 56 55 83T92 83T129 83T163 83','M32 101Q47 76 62 101T93 101T124 101T154 101'],
 ['M18 102L61 53L79 69L112 29L166 102Z','M42 103L80 70L113 103','M98 48L112 29L128 50L117 46L111 53L105 46Z','M29 112H154'],
 ['M21 70L91 40L164 70L91 103Z','M36 77L106 47M51 84L121 54M66 91L136 61M81 98L151 68','M37 63L106 96M52 56L121 89M67 49L136 82M82 43L151 76']
];
const picture=(i,show)=>'<svg viewBox="0 0 184 132" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">'+(show?'<path d="M56 50h56v56H56z M56 50l16-16h56v56l-16 16m0-56 16-16m-16 72h16v-16"/>':paths[i].map(d=>'<path d="'+d+'"/>').join(''))+'</g></svg>';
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
 $('#forms-explainer').textContent=geo?T('三爻落在立方體的八個頂點。每條邊翻一爻；上下兩個立方體的頂點配對，構成六爻狀態。','Three lines give eight vertices of a cube. Each edge flips one line. Pair a vertex from each of two cubes to form a hexagram.'):T('依《說卦》觀天、澤、火、雷、風、水、山、地。上下各取一卦，便成一個六爻卦。','Read the eight images in the Shuo Gua. Choose a lower and an upper trigram to make a hexagram.');
 for(const b of $$('[data-form-lens]')){b.setAttribute('aria-pressed',String(b.dataset.formLens===lens));b.textContent=b.dataset.formLens==='text'?T('經典物象','Classical Images'):T('三爻立體','Trigram Cube');}
 $('#forms-layout').dataset.lens=lens;
 $('#forms-geometry-stage').hidden=!geo;
 $('#forms-geometry-stage strong').textContent=T('三爻 · 八頂點','Three lines · Eight vertices');
 $('#forms-axes').innerHTML=['#f3cb81','#96d9c0','#e49a7f'].map((k,i)=>'<span><i style="--axis:'+k+'"></i>'+T(['初爻','二爻','三爻'][i],'Line '+(i+1))+'</span>').join('');
 $('#forms-cards').dataset.lens=lens;
 $('#forms-cards').innerHTML=terms.map((t,i)=>'<button class="form-card" type="button" data-trigram="'+t[0]+'" aria-pressed="'+(t[0]===current)+'">'+(geo?'':picture(i,false))+'<span class="form-glyph">'+t[2]+'</span><span class="form-name">'+T(t[1],t[5])+'</span><span class="form-notation">'+(geo?'':'<span>'+T(t[3],t[4])+' · </span>')+'<code class="plate-bits">'+t[0]+'</code></span></button>').join('');
 $('#form-selection').textContent=T('上卦 · '+upperForm[1]+'／下卦 · '+lowerForm[1],upperForm[5]+' above / '+lowerForm[5]+' below');
 window.dispatchEvent(new CustomEvent('yao-forms-render'));
 const info=geo?[T('從「'+focus[1]+'」翻一爻','One flip from '+focus[5]),T('三爻由下往上：','Read the lines from bottom to top:')+' '+focus[0]+' · '+[0,1,2].map((k)=>{const b=focus[0].split('');b[k]=b[k]==='1'?'0':'1';return T(['初爻','二爻','三爻'][k],'Line '+(k+1))+' → '+T(obj(b.join(''))[1],obj(b.join(''))[5]);}).join('　'),T('兩個三爻立方體的笛卡兒積 Q₃ □ Q₃ = Q₆。變一爻只走一條邊，另一半保持不變。','Q₃ □ Q₃ = Q₆: a one-line flip follows one edge in one cube, keeping the other cube fixed.')]:[T(focus[1]+'為'+focus[3],focus[5]+' depicts '+focus[4]),T('三位記法 '+focus[0]+'，自初爻往上讀；陰為 0，陽為 1。','Read '+focus[0]+' from bottom to top: yin is 0 and yang is 1.')];
 $('#form-record').replaceChildren(...info.map((s,i)=>{const n=document.createElement(i?'p':'strong');n.textContent=s;return n;}));
 $('#form-sources').innerHTML=geo?'<a href="#atlas" data-open-full-graph>'+T('看六爻空間 ↗','Explore Q₆ ↗')+'</a>':'<a target="_blank" rel="noopener" href="'+classics+'">'+T('核對《說卦》 ↗','Read the Shuo Gua ↗')+'</a><a target="_blank" rel="noopener" href="'+text+'">'+T('查通行本卦序 ↗','Check the received sequence ↗')+'</a>';
 $('#form-preview').textContent=T('讀第'+han(hex.num)+'卦 · '+classicName(hex)+' ↗','Read hexagram '+hex.num+' · '+classicName(hex)+' ↗');
 for(const k of ['upper','lower']){const n=$('#form-'+k);n.setAttribute('aria-pressed',String(k===part));n.textContent=k==='upper'?T('選上卦','Choose upper'):T('選下卦','Choose lower');}
}
$('#form-sources').addEventListener('click',e=>{if(!e.target.closest('[data-open-full-graph]'))return;e.preventDefault();folio='graph';folioUI();$('[data-geom="projection"]').click();$('[data-atlas-folio="graph"]').focus({preventScroll:true});});
for(const b of $$('[data-atlas-folio]'))b.onclick=()=>{folio=b.dataset.atlasFolio;folioUI();};
for(const b of $$('[data-form-lens]'))b.onclick=()=>{lens=b.dataset.formLens;formsUI();};
for(const k of ['upper','lower'])$('#form-'+k).onclick=()=>{part=k;formsUI();};
$('#forms-cards').onclick=e=>{const pick=e.target.closest('[data-trigram]');if(!pick)return;const bits=pick.dataset.trigram;if(part==='upper')upper=bits;else lower=bits;formsUI();$('#forms-cards [data-trigram="'+bits+'"]').focus({preventScroll:true});};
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
 $('#open-folio-notes .result-ai-label').textContent=T('AI 深讀 ↗','AI reading ↗');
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
