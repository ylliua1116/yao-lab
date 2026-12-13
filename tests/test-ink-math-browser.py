from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import os
shots=Path(os.environ['YAOSCREEN']);shots.mkdir(parents=True,exist_ok=True)
def fit(page,section): 
 size=page.locator(section).evaluate('n=>[n.clientHeight,n.scrollHeight]')
 assert size[1]<=size[0]+1,(section,size)
def box(p,s):return p.locator(s).bounding_box()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['YAOBROWSER'],args=['--no-sandbox','--disable-gpu'])
 for w,h in [(1280,650),(1536,770),(390,844)]:
  q=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce')
  errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
  requests=[];q.on('request',lambda r:requests.append(r.url) if '/api/divine' in r.url else None)
  q.goto(os.environ['YAOURL']+'#top',wait_until='domcontentloaded')
  expect(q.locator('.opening-verse span')).to_have_count(3)
  assert q.evaluate("async()=>{const f=await document.fonts.load('30px Yao Ink','龍觀爻變');return f.length>0 && f.every(x=>x.status==='loaded')}")
  if w==1536:q.screenshot(path=str(shots/'opening.png'))
  q.locator('.gallery-nav [data-room=divination]').click()
  q.locator('#question').fill('今天應先把哪一件事想清楚？')
  q.locator('.manual-mode summary').click()
  q.locator('#manual-lines').fill('8 7 7 7 9 6')
  q.locator('#apply-manual').click()
  q.locator('.manual-mode summary').click()
  expect(q.locator('#result-binary')).to_have_text('011110 → 011101')
  expect(q.locator('#route-fact')).to_contain_text('2 條最短路')
  if w>760:
   fit(q,'#divination')
   assert box(q,'.cast-form')['x']==box(q,'.result-cover-left')['x']
   assert box(q,'.cast-form')['x'] < box(q,'.result-cover-right')['x'] < box(q,'.cast-stage')['x']
   assert box(q,'.cast-form')['y'] < box(q,'.result-cover-left')['y']
  if w==1536:q.screenshot(path=str(shots/'cast.png'))
  q.locator('#open-folio-notes').click()
  expect(q.locator('#run-cloud-ai')).to_be_visible()
  assert not requests
  q.locator('#insight .folio-reading-header a').click()
  q.locator('#deep-reading summary').click();q.locator('[data-tab=classical]').click()
  expect(q.locator('.scroll-rod')).to_have_count(2)
  assert 'Yao Ink' in q.locator('.ink-column').first.evaluate('n=>getComputedStyle(n).fontFamily')
  if w==1536:q.locator('.ink-scroll').screenshot(path=str(shots/'scroll.png'))
  q.locator('.result-geometry-link').click()
  expect(q.locator('#lab-distance')).to_be_visible()
  expect(q.locator('#distance-path code').nth(1)).to_have_text('011100')
  q.locator('#distance-order').select_option('desc')
  expect(q.locator('#distance-path code').nth(1)).to_have_text('011111')
  expect(q.locator('#distance-path code').nth(2)).to_have_text('011101')
  expect(q.locator('#distance-scene [data-shell-point]')).to_have_count(15)
  q.locator('[data-shell="3"]').click()
  expect(q.locator('#distance-scene [data-shell-point]')).to_have_count(20)
  expect(q.locator('#distance-count')).to_contain_text('6 種走法')
  if w>760:fit(q,'#science')
  if w==1536:q.screenshot(path=str(shots/'distances.png'))
  q.locator('[data-room=atlas]').click()
  expect(q.locator('#neighbor-list button')).to_have_count(6)
  q.locator('#neighbor-list [data-neighbor="0"]').click()
  if w==1536:q.screenshot(path=str(shots/'atlas.png'))
  q.locator('[data-lang=en]').click()
  q.locator('[data-room=science]').click()
  q.locator('[data-lab=distance]').click()
  expect(q.locator('#lab-distance h3')).to_have_text('Count the steps between hexagrams')
  assert not errors,errors
  q.close()
 print('PASS all three viewports, exact cast layout, brush font and scroll, cast-to-distance bridge, order change, shell counts, Atlas, bilingual UI, and AI entry without upload.')
