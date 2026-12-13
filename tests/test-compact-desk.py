from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import os
url=os.environ['YAOURL']
shots=Path(os.environ.get('YAOSCREEN','browser-previews'));shots.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('YAOBROWSER'),args=['--no-sandbox','--disable-gpu'])
 for w,h in [(1280,650),(1536,770)]:
  q=b.new_page(viewport={'width':w,'height':h},reduced_motion='no-preference')
  errs=[];q.on('pageerror',lambda e:errs.append(str(e)))
  q.goto(url+'#divination',wait_until='domcontentloaded')
  def fits(room,last):
   d=q.locator(room);size=d.evaluate('n=>[n.clientHeight,n.scrollHeight,n.scrollTop]')
   print(w,h,room,size,flush=True)
   assert size[1]<=size[0]+1 and size[2]==0,(w,h,room,size)
   end=q.locator(last).bounding_box()
   assert end and end['y']+end['height']<=q.locator('.book-foot').bounding_box()['y']+.5
  q.locator('#question').fill('明天快递能到吗')
  q.locator('#topic').select_option('life')
  q.locator('.manual-mode summary').click()
  q.locator('#manual-lines').fill('8 7 7 7 9 6')
  q.locator('#apply-manual').click()
  expect(q.locator('#result-name')).to_have_text('大过')
  expect(q.locator('#result-summary')).to_contain_text('鼎')
  expect(q.locator('#result-summary')).to_contain_text('第 5、6 爻')
  q.locator('.manual-mode summary').click()
  q.locator('#divination').evaluate('n=>n.scrollTop=0')
  fits('#divination','.results-end')
  if w==1536:q.screenshot(path=str(shots/'first-fold-reading.png'))
  q.locator('.gallery-nav [data-room=science]').click()
  q.locator('[data-lab=simulation]').click()
  fits('#science','.simulation-plate')
  q.locator('#run-sim').click()
  expect(q.locator('#sim-result')).to_contain_text('10,000')
  fits('#science','.simulation-plate')
  if w==1536:q.screenshot(path=str(shots/'first-fold-sim.png'))
  q.locator('.gallery-nav [data-room=atlas]').click()
  expect(q.locator('#atlas-pause')).to_have_text('暂停')
  edge=q.locator('#atlas-canvas [data-cube-frame]').get_attribute('d')
  q.wait_for_function("(d)=>document.querySelector('#atlas-canvas [data-cube-frame]').getAttribute('d')!==d",arg=edge)
  q.locator('#atlas-pause').click()
  expect(q.locator('#atlas-pause')).to_have_text('转动')
  q.locator('.gallery-nav [data-room=top]').click()
  assert q.locator('#hero-viz #jade-volume').count()==1
  if w==1536:q.screenshot(path=str(shots/'refined-hero.png'))
  assert not errs,errs
  q.close()
 q=b.new_page(reduced_motion='reduce');q.goto(url+'#atlas')
 expect(q.locator('#atlas-pause')).to_have_text('转动')
 print('PASS exact cast, both first-fold screens, autoplay, volume and reduced motion.')
