import os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
out=Path(os.environ['YAOSCREEN']);out.mkdir(exist_ok=True,parents=True);url=os.environ['YAOURL']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['YAOBROWSER'],args=['--no-sandbox','--disable-gpu'])
 for w,h in [(1536,770),(1280,650),(390,844),(320,620)]:
  q=b.new_page(viewport={'width':w,'height':h},is_mobile=w<500,has_touch=w<500)
  errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
  q.goto(url+'#methods');q.evaluate('document.fonts.ready')
  nav=q.locator('.gallery-nav a')
  expect(nav).to_have_text(['卷首','演卦','圖譜','考數','書目'])
  f=lambda n:n.evaluate('n=>getComputedStyle(n).fontFamily')
  for el in [*nav.all(),q.locator('#methods h2'),*q.locator('#methods article h3').all()]:
   assert 'Yao Inscription' in f(el),(w,f(el))
  if w==1536:
   session=q.context.new_cdp_session(q);session.send('DOM.enable');session.send('CSS.enable')
   root=session.send('DOM.getDocument')['root']['nodeId']
   for sel in ['.gallery-nav a[data-room='+x+']' for x in ('top','divination','atlas','science','methods')]+['#methods h2','#methods article:nth-child(2) h3']:
    nid=session.send('DOM.querySelector',{'nodeId':root,'selector':sel})['nodeId']
    fonts=session.send('CSS.getPlatformFontsForNode',{'nodeId':nid})['fonts']
    assert fonts and all(x['isCustomFont'] and x['familyName']=='Yao Inscription' for x in fonts),(sel,fonts)
   q.screenshot(path=str(out/'sources.png'))
  q.evaluate("YaoLabCore.preview(43); YaoAtelier.go('reading')")
  q.locator('#deep-reading summary').click();q.locator('[data-tab=classical]').click()
  t=q.locator('.ink-transcript');expect(t.locator('h4')).to_have_text('原文')
  expect(t.locator('dd')).to_have_count(7)
  expect(t.locator('dd').first).to_contain_text('揚于王庭')
  expect(t.locator('dt').last).to_have_text('上六')
  assert 'Yao Margin' in f(t.locator('dd').first)
  assert t.evaluate('(n)=>n.scrollWidth<=n.clientWidth+1'),w
  assert t.bounding_box()['y']>q.locator('.scroll-cradle').bounding_box()['y']
  if w in (1536,390):q.locator('.ink-scroll').screenshot(path=str(out/f'scroll-{w}.png'))
  q.locator('.ink-roll').click();expect(t).to_be_visible()
  q.locator('#book-reading-mode').click();expect(t).to_have_count(0);expect(q.locator('#result-body blockquote.verse').first).to_be_visible()
  q.locator('[data-lang=en]').click()
  expect(nav).to_have_text(['Frontispiece','Cast & Read','Atlas','Lab','Sources'])
  q.locator('[data-lang=zh]').click()
  expect(nav).to_have_text(['卷首','演卦','圖譜','考數','書目'])
  assert not errors,errors
  q.close()
 print('PASS traditional calligraphic navigation and bibliography, horizontal Guai transcript, fold, and EN round trip at 4 widths.')
