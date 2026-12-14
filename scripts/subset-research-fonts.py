"""Subset bundled typography, preserving notices. Inputs: original Noto TC and Source Serif files."""
import re,sys,unicodedata
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
assets=Path('assets/fonts')
static=''.join(p.read_text() for p in Path('.').glob('*') if p.suffix in ('.js','.html'))
cjk={ord(c) for c in static if 0x3000<=ord(c)<=0x9fff or 0xff00<=ord(c)<=0xffef}
focus=set(map(ord,'從本卦到變卦兩個三爻立方體的笛卡兒積八頂點一條邊上下經典物象圖譜卦象隨遷乾兌離震巽坎艮坤三錢成象問象箋'))
heads=set(map(ord,'從本卦到變卦三爻八頂點上下經典物象圖譜一爻既易隨遷乾兌離震巽坎艮坤三錢成象由象入數讀周書目卷首頁六十四問象箋龍'))
roman=set(range(32,0x250))|set(range(0x2000,0x2070))|set(range(0x2070,0x209f))|set(map(ord,'□×·→↗−＋ℝℍ𝔼₃₆'))
def build(src,key,label,chars,must):
 f=TTFont(src);cm=f.getBestCmap();missing=must-cm.keys();assert not missing,''.join(map(chr,sorted(missing)))
 options=subset.Options()
 options.name_IDs=['*'];options.name_languages=['*'];options.name_legacy=True
 sub=subset.Subsetter(options=options);sub.populate(unicodes=chars);sub.subset(f)
 family='Yao '+label; ps='Yao'+label.replace(' ','')
 for n in f['name'].names:
  value={1:family,2:'Regular',3:ps+'-Regular',4:family+' Regular',6:ps+'-Regular',16:family,17:'Regular',18:family+' Regular',21:family,22:'Regular',25:ps}.get(n.nameID)
  if value is not None:n.string=value.encode(n.getEncoding())
 if 'CFF ' in f:
  c=f['CFF '].cff;c.fontNames[0]=ps+'-Regular';top=c.topDictIndex[0];top.FamilyName=family;top.FullName=family+' Regular'
 f.flavor='woff2';out=assets/(key+'.woff2');f.save(out)
 print(key,len(f.getBestCmap()),out.stat().st_size)
build(sys.argv[1],'research-serif','Research Serif',cjk|roman,focus)
build(assets/'masa-extended.woff2','research-inscription','Inscription',cjk|roman,heads)
build(sys.argv[2],'research-latin','Academic',roman,set(map(ord,'Q₃₆')))
