/* Copyright (c) 2026 Yuli Liu — YAO LAB. See LICENSE and NOTICE. */
(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const C=window.YaoLabCore,A=window.YaoAtelier,G=window.YaoGeometry;
const en=()=>window.YaoI18n.english(), T=(a,b)=>en()?b:a;
const classics='https://ctext.org/book-of-changes/shuo-gua/zh', text='https://ctext.org/book-of-changes/zh';
const thurston='https://www.ams.org/bull/1982-06-03/S0273-0979-1982-15003-0/S0273-0979-1982-15003-0.pdf', exhibit='https://baxiang-geometry.aestheticmotion.chatgpt.site/';
const terms=[
 ['111','乾','☰','天','Heaven','Qian','S³','單位球面模型的截面曲率為 +1，S³ 緊緻、無邊界。','例：ℝP³ 是把 S³ 的對蹠點配對所得的商。圖取赤道 S² 示意。','S³ is compact and has sectional curvature +1 at unit scale.','Example: ℝP³ identifies antipodal points of S³. The drawing shows its equatorial S².'],
 ['110','兌','☱','澤','Lake','Dui','ℍ² × ℝ','雙曲平面與直線的乘積；水平截面曲率 −1，含直線方向的截面曲率 0。','例：閉雙曲曲面與圓 S¹ 的乘積。圖用分層曲面示意。','Product of the hyperbolic plane and a line: horizontal sections have curvature −1; mixed sections have 0.','Example: a closed hyperbolic surface times a circle. The layers are schematic.'],
 ['101','離','☲','火','Fire','Li','SL̃₂(ℝ)','SL₂(ℝ) 的萬有覆蓋群，配備相應的齊性幾何。','例：閉雙曲曲面的單位切向量叢，纖維是一個圓。圖中的螺線只提示纖維。','The universal covering group of SL₂(ℝ) with its homogeneous geometry.','Example: the unit tangent bundle of a closed hyperbolic surface. A spiral suggests the fibers.'],
 ['100','震','☳','雷','Thunder','Zhen','Sol','兩個水平方向隨高度作相反的指數伸縮；不是常截面曲率。','例：雙曲整數矩陣誘導的環面映射環面。幅面拉伸展示相反的縮放。','Two horizontal directions stretch in opposite exponential directions with height.','Example: a torus mapping torus of a hyperbolic integer matrix; the meshes suggest opposite stretching.'],
 ['011','巽','☴','風','Wind','Xun','Nil','三維海森堡群的齊性幾何；水平兩方向的群運算不交換。','例：整數海森堡格點的緊商。圖用層間剪切提示非交換性。','The homogeneous geometry of the three-dimensional Heisenberg group.','Example: the compact quotient by the integer Heisenberg lattice. The shear is schematic.'],
 ['010','坎','☵','水','Water','Kan','ℍ³','三維雙曲空間，單位曲率尺度下各截面的曲率都是 −1。','例：Weeks 流形。圖是球模型的一個圓盤截面，以弦弧示意。','Three-dimensional hyperbolic space has sectional curvature −1 at unit scale.','Example: the Weeks manifold. The disc represents a section of the ball model.'],
 ['001','艮','☶','山','Mountain','Gen','S² × ℝ','球面與直線的乘積；球面切向截面曲率 +1，含直線方向的截面曲率 0。','例：S² × S¹。圖用重疊球層提示沿直線的乘積結構。','Product of the unit sphere and a line: spherical tangent planes have curvature +1; mixed planes have 0.','Example: S² × S¹. Stacked spheres evoke copies along the line.'],
 ['000','坤','☷','地','Earth','Kun','𝔼³','歐氏三維空間各截面曲率為 0，且有平移對稱。','例：T³ = ℝ³/ℤ³，三對相對面按平移識別。圖畫一格基本域。','Euclidean three-space has sectional curvature zero and translation symmetry.','Example: T³ = ℝ³/ℤ³ glues three pairs of opposite faces. The drawing shows a fundamental cell.']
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
const line=(a,b,c,d)=>'<path d="M'+a+' '+b+'L'+c+' '+d+'"/>';
const ellipse=(x,y,a,b)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'"/>';
function ball(x,y,r){
 return ellipse(x,y,r,r)+[.29,.59,.82].map(v=>ellipse(x,y,r*v,r)).join('')+
 [-.68,-.35,0,.35,.68].map(y0=>ellipse(x,y+r*y0,r*Math.sqrt(1-y0*y0),r*.16)).join('');
}
function geometric(i){
 switch(i){
 case 0:return ball(92,67,41);
 case 1:return [0,1,2].map(k=>'<path d="M33 '+(28+23*k)+'Q92 '+(93+23*k)+' 151 '+(28+23*k)+' M33 '+(34+23*k)+'Q92 '+(100+23*k)+' 151 '+(34+23*k)+' M33 '+(40+23*k)+'Q92 '+(107+23*k)+' 151 '+(40+23*k)+'"/>').join('')+
 [0,1,2,3,4,5,6,7].map(j=>[0,1,2].map(k=>line(33+j*17,28+k*23+3*j*(7-j),33+j*17,40+k*23+3*j*(7-j))).join('')).join('');
 case 2:return [0,1,2,3,4].map(j=>ellipse(92,31+j*17,33,8)).join('')+
 line(59,31,59,99)+line(125,31,125,99)+[0,1,2].map(j=>'<path d="M'+(64+16*j)+' 28 C126 38 124 49 84 58S53 72 108 78S124 93 '+(64+16*j)+' 102"/>').join('');
 case 3: {const planes=Array.from({length:6},(_,k)=>{const z=k/5,x=23*Math.exp(z),y=15*Math.exp(-z),h=101-76*z;return[[92-x,h-y],[92+x,h-y],[92+x+8,h+y],[92-x+8,h+y]];});return planes.map((p,k)=>p.map((q,j)=>line(...q,...p[(j+1)%4])+(k?line(...q,...planes[k-1][j]):'')).join('')).join('');}
 case 4: return [0,1,2].map(k=>{const x=44+13*k,y=42+9*k;return [0,1,2,3,4,5].map(j=>line(x+j*12,y+26-j*3,x+j*12,y+57-j*3)+line(x,y+26+j*6,x+60,y+11+j*6)).join('');}).join('');
 case 5: return ellipse(92,67,43,43)+[-60,-30,0,30,60,90].map(a=>'<g transform="rotate('+a+' 92 67)"><path d="M49 67H135 M63 36 A 48 48 0 0 0 63 98 M121 36 A 48 48 0 0 1 121 98"/></g>').join('');
 case 6: return line(92,17,92,115)+ball(92,48,24)+ball(92,89,24);
 case 7: return [0,1,2,3,4].map(j=>line(55+j*15,44,55+j*15,101)+line(55,44+j*14,115,44+j*14)+line(55+j*15,44,74+j*15,26)+line(115,44+j*14,134,26+j*14)).join('')+line(74,26,134,26)+line(134,26,134,82);
 default:return '';
 }
}
const picture=(i,show)=>'<svg viewBox="0 0 184 132" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="'+(show?'.95':'1.45')+'" stroke-linecap="round" stroke-linejoin="round" opacity="'+(show?'.83':'.9')+'">'+(show?geometric(i):paths[i].map(d=>'<path d="'+d+'"/>').join(''))+'</g></svg>';
let lens='text', part='upper', upper='000', lower='011', folio='graph', initialized='', castKey='', spatial=false;
function folioUI(){
 $('#eight-forms').hidden=folio!=='forms';$('.atlas-grid').hidden=folio==='forms';
 $$('[data-atlas-folio]').forEach(n=>{n.setAttribute('aria-pressed',String(n.dataset.atlasFolio===folio));n.textContent=n.dataset.atlasFolio==='forms'?T('八象圖式','Eight forms'):T('六十四卦','Sixty-four hexagrams');});
 if(folio==='forms'){const h=C.getCurrent().primary; if(initialized!==h.bits){initialized=h.bits;lower=h.bits.slice(0,3);upper=h.bits.slice(3);} formsUI();}
 if(!$('#atlas').hidden)dispatchEvent(new CustomEvent('yao-atlas-folio'));
}
function formsUI(){
 const geo=lens==='geometry', current=part==='upper'?upper:lower;
 const upperForm=obj(upper), lowerForm=obj(lower), hex=C.byBits.get(lower+upper), focus=obj(current);
 $('#forms-explainer').textContent=geo?T('八種幾何來自瑟斯頓分類；卦與幾何的配對是參考頁的現代譬喻。以下線圖是示意。','Eight Thurston geometries. The reference pairs them with trigrams as modern analogies; the drawings are schematic.'):T('依《說卦》觀天、澤、火、雷、風、水、山、地。上下各取一卦，便成一個六爻卦。','Read the eight images in the Shuo Gua. Choose a lower and an upper trigram to make a hexagram.');
 for(const b of $$('[data-form-lens]')){b.setAttribute('aria-pressed',String(b.dataset.formLens===lens));b.textContent=b.dataset.formLens==='text'?T('經典物象','Classical images'):T('幾何譬喻','Geometric analogies');}
 $('#forms-cards').dataset.lens=lens;
 $('#forms-cards').innerHTML=terms.map((t,i)=>'<button class="form-card" type="button" data-trigram="'+t[0]+'" aria-pressed="'+(t[0]===current)+'">'+picture(i,geo)+'<span class="form-glyph">'+t[2]+'</span><span class="form-name">'+T(t[1],t[5])+'</span><span class="form-notation">'+(geo?t[6]:T(t[3],t[4])+' · <code class="plate-bits">'+t[0]+'</code>')+'</span></button>').join('');
 $('#form-selection').textContent=T('上卦 · '+upperForm[1]+'／下卦 · '+lowerForm[1],upperForm[5]+' above / '+lowerForm[5]+' below');
 window.dispatchEvent(new CustomEvent('yao-forms-render'));
 const info=geo?[T(focus[1]+' · '+focus[6],focus[5]+' · '+focus[6]),T(focus[7],focus[9]),T(focus[8],focus[10])]:[T(focus[1]+'為'+focus[3],focus[5]+' depicts '+focus[4]),T('三位記法 '+focus[0]+'，自初爻往上讀；陰為 0，陽為 1。','Read '+focus[0]+' from bottom to top: yin is 0 and yang is 1.')];
 $('#form-record').replaceChildren(...info.map((s,i)=>{const n=document.createElement(i?'p':'strong');n.textContent=s;return n;}));
 $('#form-sources').innerHTML=geo?'<a target="_blank" rel="noopener" href="'+thurston+'">'+T('幾何出處 ↗','Geometry source ↗')+'</a><a target="_blank" rel="noopener" href="'+exhibit+'">'+T('譬喻出處 · 八象幾何 ↗','Analogy source ↗')+'</a>':'<a target="_blank" rel="noopener" href="'+classics+'">'+T('核對《說卦》 ↗','Read the Shuo Gua ↗')+'</a><a target="_blank" rel="noopener" href="'+text+'">'+T('查通行本卦序 ↗','Check the received sequence ↗')+'</a>';
 $('#form-preview').textContent=T('讀第'+han(hex.num)+'卦 · '+classicName(hex)+' ↗','Read hexagram '+hex.num+' · '+classicName(hex)+' ↗');
 for(const k of ['upper','lower']){const n=$('#form-'+k);n.setAttribute('aria-pressed',String(k===part));n.textContent=k==='upper'?T('選上卦','Choose upper'):T('選下卦','Choose lower');}
}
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
