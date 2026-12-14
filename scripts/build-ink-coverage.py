"""Extend the bundled brush and TC handwriting subsets to cover site-authored copy.
Usage: python scripts/build-ink-coverage.py /path/to/LXGWWenKaiTC-Regular.ttf
"""
from pathlib import Path
from sys import argv
from fontTools import subset
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.svgLib.path import parse_path
from fontTools.ttLib import TTFont
root=Path(__file__).resolve().parent.parent
fonts=root/'assets/fonts'
copy=set(map(ord,''.join(p.read_text() for p in [root/'index.html',*root.glob('*.js')])))
han={c for c in copy if 0x3400<=c<=0x9fff}
def topup(original,existing,output,allowed):
    base=TTFont(existing).getBestCmap()
    source=TTFont(original)
    take=sorted(allowed & set(source.getBestCmap()) - set(base))
    opts=subset.Options()
    opts.name_IDs=['*']
    cut=subset.Subsetter(options=opts)
    cut.populate(unicodes=take);cut.subset(source)
    fam=TTFont(existing)['name']
    n=source['name']
    for record in n.names[:]:
        if record.nameID in {1,2,3,4,6,16,17,18,20,21,22,25}:
            n.removeNames(record.nameID,record.platformID,record.platEncID,record.langID)
    for record in fam.names:
        if record.nameID in {1,2,3,4,6,16,17,18,20,21,22,25}:
            n.setName(record.toUnicode(),record.nameID,record.platformID,record.platEncID,record.langID)
    source.flavor='woff2';source.save(output)
    print(output.name,len(take),'glyphs')
    return ','.join('U+%04X'%c for c in take)
ext=topup(fonts/'masa-extended.woff2',fonts/'research-inscription.woff2',fonts/'ink-title-extra.woff2',han)
pen=topup(argv[1],fonts/'yao-margin.woff2',fonts/'ink-pen-extra.woff2',han)
paths={
 '1': (460,'M60 490 Q158 584 231 665 Q252 684 272 669 Q289 652 284 610 L250 109 Q247 77 269 73 L388 61 Q406 58 400 39 Q397 23 372 22 L99 11 Q69 12 80 37 Q87 52 118 54 L174 70 Q195 79 198 117 L219 540 Q144 486 77 468 Q47 460 60 490Z'),
 '2': (536,'M54 485 C73 587 167 675 288 671 C412 667 465 574 428 466 C397 361 256 245 131 101 Q217 115 354 98 Q415 95 459 134 Q472 144 480 127 Q485 91 451 51 Q434 24 394 28 Q197 46 67 12 Q39 5 39 30 Q40 58 74 100 C180 233 321 370 353 472 C375 549 347 606 270 611 C197 617 121 568 92 505 Q71 458 54 485Z'),
 '4': (560,'M316 657 Q354 681 362 655 Q366 640 342 613 C236 490 156 363 95 268 L348 279 Q359 370 373 452 Q384 470 407 465 Q429 462 427 440 L411 281 L511 288 Q530 291 527 268 Q525 242 501 239 L403 229 L381 40 Q366 3 331 12 Q314 14 320 49 L340 224 L66 203 Q29 200 34 231 Q47 294 113 392 C170 483 238 582 316 657Z'),
 '6': (540,'M419 661 Q449 669 431 648 C302 582 180 449 143 316 C190 370 284 403 364 367 C480 317 490 201 449 114 C403 16 280 -30 177 11 C67 50 48 167 71 280 C103 443 253 623 419 661Z M137 214 C127 127 156 61 220 48 C292 32 353 80 376 151 C402 230 374 309 308 325 C240 341 170 294 137 214Z'),
 '9': (550,'M423 350 C371 303 290 282 215 305 C108 337 67 443 111 538 C150 625 246 680 348 669 C481 654 520 535 506 401 C488 228 344 63 161 9 Q124 0 135 28 C259 95 373 194 423 350Z M436 454 C450 537 419 605 353 620 C282 636 210 591 180 527 C149 457 170 386 230 362 C305 331 403 375 436 454Z'),
}
names={c:f'digit{c}' for c in paths}
builder=FontBuilder(760,isTTF=True);builder.setupGlyphOrder(['.notdef',*names.values()])
glyphs={'.notdef':TTGlyphPen(None).glyph()}; metrics={'.notdef':(540,0)}
for char,(width,shape) in paths.items():
    pen_=TTGlyphPen(None);parse_path(shape,Cu2QuPen(pen_,.6,reverse_direction=False))
    g=pen_.glyph();glyphs[names[char]]=g
    metrics[names[char]]=(width,min(x for x,y in g.coordinates))
builder.setupCharacterMap({ord(c):n for c,n in names.items()})
builder.setupGlyf(glyphs);builder.setupHorizontalMetrics(metrics)
builder.setupHorizontalHeader(ascent=750,descent=-110)
builder.setupNameTable({'familyName':'Yao Ink Figures','styleName':'Regular','uniqueFontIdentifier':'Yao Ink Figures','fullName':'Yao Ink Figures','psName':'YaoInkFigures'})
builder.setupOS2(sTypoAscender=750,sTypoDescender=-110,usWinAscent=750,usWinDescent=110)
builder.setupPost();builder.font.flavor='woff2';builder.save(fonts/'ink-figures.woff2')
file=root/'ink-scroll.css'
css=file.read_text().split('/* Extended coverage from the same faces. */')[0].split('/* Supply the traditional character')[0]
file.write_text(css+f'''/* Extended coverage from the same faces. */
@font-face{{font-family:"Yao Inscription";src:url("assets/fonts/ink-title-extra.woff2") format("woff2");font-weight:400;font-display:swap;unicode-range:{ext}}}
@font-face{{font-family:"Yao Margin";src:url("assets/fonts/ink-pen-extra.woff2") format("woff2");font-weight:400;font-display:swap;unicode-range:{pen}}}
@font-face{{font-family:"Yao Ink Figures";src:url("assets/fonts/ink-figures.woff2") format("woff2");font-weight:400;font-display:swap;unicode-range:U+0031-0032,U+0034,U+0036,U+0039}}
html[lang^=zh] .bound-book #top .book-cover .home-numbers dt{{
 font-family:"Yao Ink Figures",var(--yao-title);font-variant-numeric:normal;
 font-size:clamp(31px,3.6vw,56px);font-weight:400;letter-spacing:.045em;line-height:1.04;
}}
.bound-book #top .book-cover .home-numbers{{grid-template-columns:repeat(3,minmax(0,1fr))}}
html[lang^=zh] .bound-book #top .book-cover .home-numbers dd{{white-space:normal}}
html[lang^=zh] .bound-book :is(#result-body .result-block p,#result-body .result-highlight,.source-spread .inline-link,#atlas .atlas-caption){{font-family:var(--yao-pen);font-synthesis:none}}
@media(max-width:640px){{
 html[lang^=zh] .bound-book #top .book-cover .home-numbers dt{{font-size:clamp(26px,7vw,39px)}}
}}
''')
