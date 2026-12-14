"""Run with a downloaded Wikisource 周易 HTML page, then compare the received matrix."""
from pathlib import Path
import re
import sys
from lxml import html
root=Path(__file__).resolve().parent.parent
doc=html.parse(sys.argv[1])
table=next(t for t in doc.xpath('//table') if sum(bool(re.search(r'[䷀-䷿]', c.text_content())) for c in t.xpath('.//td'))==64)
rows=[[c.text_content().strip() for c in row.xpath('./td|./th')] for row in table.xpath('.//tr')]
bits=['111','110','101','100','011','010','001','000']
by_trigram=dict(zip('☰☱☲☳☴☵☶☷',bits))
ref={}
for row in rows[1:]:
    lower=by_trigram[row[0][0]]
    for header,cell in zip(rows[0][1:],row[1:]):
        upper=by_trigram[header[0]]
        g=re.search(r'[䷀-䷿]',cell)
        ref[lower+upper]=(ord(g.group())-0x4DC0+1,cell[g.end():].strip())
app=(root/'app.js').read_text()
display=(root/'eight-forms.js').read_text()
rows=re.search(r'const kingWenMatrix = \[(.*?)\n\];',app,re.S).group(1)
live=re.findall(r"\[(\d+),'([^']+)'\]",rows)
names=re.search(r"const names=\[\.\.\.\('([^']+)'",display).group(1).split(' ')
variants=str.maketrans({'遯':'遁','恆':'恒','無':'无','訟':'讼','師':'师','謙':'谦','隨':'随','蠱':'蛊','臨':'临','觀':'观','賁':'贲','剝':'剥','復':'复','頤':'颐','過':'过','離':'离','壯':'壮','晉':'晋','損':'损','漸':'渐','歸':'归','豐':'丰','兌':'兑','渙':'涣','節':'节','濟':'济'})
issues=[]
for i,(n,name) in enumerate(live):
    upper,lower=bits[i//8],bits[i%8]
    num,book=ref[lower+upper]
    traditional=names[int(n)-1]
    if int(n)!=num or name.translate(variants)!=book.translate(variants) or traditional.translate(variants)!=book.translate(variants):
        issues.append((num,lower,upper,book,n,name,traditional))
assert len(live)==len(ref)==len(names)==64
assert not issues,issues
print('PASS: all 64 received sequence indices / names / upper and lower trigrams, normalized graphic variants only.')
