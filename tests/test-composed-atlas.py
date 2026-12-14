from pathlib import Path
import os
from playwright.sync_api import sync_playwright,expect
out=Path(os.environ['YAOSCREEN']);out.mkdir(exist_ok=True,parents=True);url=os.environ['YAOURL']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['YAOBROWSER'],args=['--no-sandbox','--disable-gpu'])
 for w,h in [(1536,770),(1280,650),(390,844),(320,620)]:
  q=b.new_page(viewport={'width':w,'height':h},is_mobile=w<500,has_touch=w<500)
  errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
  q.goto(url+'#atlas');q.evaluate('document.fonts.ready')
  if w>900:
   btn=q.locator('[data-atlas-folio=forms]').bounding_box()['x']
   panel=q.locator('.neighbor-panel').bounding_box()['x']
   assert abs(btn-panel)<2,(w,btn,panel)
  q.locator('[data-atlas-folio=forms]').click();q.locator('[data-form-lens=geometry]').click()
  cube=q.locator('#forms-cube')
  expect(cube).to_have_attribute('data-morph','0.000')
  q.locator('[data-projection=product]').click()
  q.wait_for_function("()=>{const u=+document.querySelector('#forms-cube').dataset.morph;return u>.08&&u<.94}")
  expect(cube).to_have_attribute('data-morph','1.000')
  if w==1536:q.screenshot(path=str(out/'compose.png'))
  q.locator('[data-projection=factors]').click()
  expect(cube).to_have_attribute('data-morph','0.000')
  q.locator('[data-room=methods]').click()
  expect(q.locator('#methods h2')).to_have_text('經文與源流')
  g=q.locator('#source-lens'); shape=g.inner_html()
  q.wait_for_timeout(270);assert shape!=g.inner_html()
  q.locator('#source-motion').click()
  shape=g.inner_html();q.wait_for_timeout(220);assert shape==g.inner_html()
  if w==1536:q.screenshot(path=str(out/'sources.png'))
  q.locator('[data-room=divination]').click();q.locator('.manual-mode summary').click()
  q.locator('#manual-lines').fill('7 6 8 8 8 9');q.locator('#apply-manual').click();q.locator('.manual-mode summary').click()
  expect(q.locator('#result-name')).to_have_text('頤')
  expect(q.locator('#result-changing')).to_contain_text('臨')
  q.locator('#deep-reading summary').click();q.locator('[data-tab=classical]').click()
  expect(q.locator('.ink-sheet')).to_contain_text('無咎')
  assert '无' not in q.locator('.ink-sheet').inner_text()
  assert '征凶' in q.locator('.ink-sheet').inner_text()
  if w==1536:q.locator('.ink-scroll').screenshot(path=str(out/'traditional.png'))
  q.locator('[data-lang=en]').click()
  expect(q.locator('#result-name')).to_have_text('Nourishment')
  expect(q.locator('#result-changing b')).to_have_text('Approach')
  r=q.locator('#result-name').bounding_box();c=q.locator('#result-changing').bounding_box()
  assert r['y']+r['height']<c['y']+.5,(w,r,c)
  assert q.locator('#result-name').evaluate('n=>n.scrollWidth<=n.clientWidth+1')
  assert q.locator('#result-changing').evaluate('n=>n.scrollWidth<=n.clientWidth+1')
  if w==1536:q.locator('.result-cover-left').screenshot(path=str(out/'english.png'))
  if w==390:q.locator('.result-cover-left').screenshot(path=str(out/'mobile.png'))
  assert not errors,errors
  q.close()
 print('PASS grid seam, real bidirectional composition, source autoplay/pause, 頤 traditional styling, and Nourishment / Approach at all four widths.')
