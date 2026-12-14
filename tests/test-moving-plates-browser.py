"""Verify the public browser entry, actual animation pixels, and narrow-screen layout."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import os
out=Path(os.environ['YAOSCREEN']);out.mkdir(parents=True,exist_ok=True)
base=os.environ['YAOURL']
shots=[]
with sync_playwright() as p:
 b=p.webkit.launch() if os.environ.get('YAOENGINE')=='webkit' else p.chromium.launch(executable_path=os.environ['YAOBROWSER'],args=['--no-sandbox','--disable-gpu'])
 q=b.new_page(viewport={'width':1536,'height':770})
 errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
 q.goto(base+'#atlas');q.locator('[data-atlas-folio=forms]').click()
 cards=q.locator('canvas.form-plate')
 expect(cards).to_have_count(8)
 sampled=lambda n:n.evaluate('c=>c.toDataURL()')
 plate=cards.first; info=q.locator('#forms-motion')
 start=sampled(plate);q.wait_for_timeout(320);assert sampled(plate)!=start,'classical scene is static'
 q.screenshot(path=str(out/'landscapes.png'))
 info.click();expect(info).to_have_attribute('aria-pressed','true')
 start=sampled(plate);q.wait_for_timeout(250);assert sampled(plate)==start,'pause did not hold'
 q.locator('[data-form-lens=geometry]').click()
 plate=q.locator("#forms-cube"); start=sampled(plate)
 box=plate.bounding_box();x=box['x']+box['width']/2;y=box['y']+box['height']/2
 selected=q.locator('.form-card[aria-pressed=true]').get_attribute('data-trigram')
 q.mouse.move(x-18,y);q.mouse.down();q.mouse.move(x+68,y+19,steps=8);q.mouse.up()
 assert sampled(plate)!=start,'drag did not rotate geometry while paused'
 assert q.locator('.form-card[aria-pressed=true]').get_attribute('data-trigram')==selected,'drag picked an unintended trigram'
 info.click();start=sampled(plate);q.wait_for_timeout(340);assert start!=sampled(plate),'animation did not resume'
 q.screenshot(path=str(out/'mesh.png'))
 q.locator('[data-room=divination]').click()
 q.locator('.manual-mode summary').click();q.locator('#manual-lines').fill('7 8 7 7 8 6');q.locator('#apply-manual').click();q.locator('.manual-mode summary').click()
 expect(q.locator('#result-binary')).to_have_text('101100 → 101101')
 q.evaluate('document.fonts.ready')
 assert q.evaluate("""async()=>{const f=await document.fonts.load('16px Yao Coordinate','101100');return f.length&&f[0].status==='loaded'}""")
 assert 'Yao Coordinate' in q.locator('#result-binary').evaluate('n=>getComputedStyle(n).fontFamily')
 q.wait_for_function("!document.querySelector('#toast').classList.contains('on')")
 q.screenshot(path=str(out/'coordinate.png'))
 q.locator('[data-room=methods]').click()
 expect(q.locator('img.source-image').first).to_have_attribute('src','assets/archive/wuying-13.jpg')
 assert q.locator('img.source-image').first.evaluate('n=>n.complete && n.naturalWidth>1000')
 q.locator('[data-archive="0"]').click()
 expect(q.locator('#archive-label')).to_contain_text('13')
 q.locator('#archive-next').click()
 expect(q.locator('#archive-picture')).to_have_attribute('src','assets/archive/wuying-20.jpg')
 expect(q.locator('#archive-label')).to_contain_text('20')
 q.locator('#archive-close button').click()
 q.screenshot(path=str(out/'archive.png'))
 assert not errors,errors
 for w,h in [(320,568),(360,640),(375,667),(390,844),(430,932)]:
  m=b.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=2)
  m.goto(base+'#top');m.evaluate('document.fonts.ready')
  def inside():
   return m.evaluate("""()=>{const q=s=>document.querySelector(s);const selectors=['.book-imprint','.cover-subject','.book-cover h1','.opening-verse','.gallery-actions','.home-numbers','.home-stage'];const blocks=selectors.map(s=>{const b=q(s).getBoundingClientRect();return [s,b.x,b.right,b.y,b.bottom]});return {blocks,scroll:q('#top').scrollWidth,client:q('#top').clientWidth,w:innerWidth}}""")
  for locale in ['zh','en']:
   if locale=='en': m.locator('[data-lang=en]').click()
   d=inside()
   assert d['scroll']<=d['client']+1,(w,locale,d)
   for j,(node,x,right,y,bottom) in enumerate(d['blocks']):
    assert x>=0 and right<=d['w']+1,(w,locale,node,d)
    if j: assert y>=d['blocks'][j-1][4]-1,(w,locale,node,d)
   assert m.evaluate("""()=>Array.from(document.querySelectorAll('#top dl dt')).every(n=>n.scrollWidth<=n.clientWidth+1)"""),(w,locale)
   if w in [320,390] and locale=='zh':m.screenshot(path=str(out/f'mobile-{w}.png'))
  m.close()
 reduced=b.new_page(viewport={'width':1050,'height':650},reduced_motion='reduce')
 reduced.goto(base+'#atlas');reduced.locator('[data-atlas-folio=forms]').click()
 expect(reduced.locator('#forms-motion')).to_have_attribute('aria-pressed','true')
 b.close()
 print('PASS: actual canvas pixels move in both lenses, pause holds, drag moves without selection, resumes, 101100 → 101101 preserved in the coordinate font, mobile blocks do not overlap in either locale, reduced motion is respected.')
