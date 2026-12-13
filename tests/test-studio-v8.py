from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import os
shots=Path(os.environ['YAOSCREEN']);shots.mkdir(parents=True,exist_ok=True)
def fit(page,section):
 size=page.locator(section).evaluate('n=>[n.clientHeight,n.scrollHeight]')
 assert size[1]<=size[0]+1,(section,size)
def drag(page,selector,dx,dy):
 r=page.locator(selector).bounding_box()
 x,y=r['x']+r['width']/2,r['y']+r['height']/2
 page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+dx,y+dy,steps=7);page.mouse.up()
def wire(page,sel):
 return page.locator(sel).evaluate('n=>[...n.querySelectorAll("path,circle")].map(e=>e.getAttribute("d")||e.getAttribute("cx")).join(" ")')
def rotates(page,sel,pause):
 drag(page,sel,28,11)
 before=wire(page,sel);page.wait_for_timeout(250);assert before!=wire(page,sel),sel
 page.locator(pause).click()
 before=wire(page,sel);page.wait_for_timeout(180);assert before==wire(page,sel),pause
 page.locator(pause).click()
 page.wait_for_timeout(130);assert before!=wire(page,sel),pause
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['YAOBROWSER'],args=['--no-sandbox','--disable-gpu'])
 for w,h in [(1280,650),(1536,770),(390,844)]:
  page=b.new_page(viewport={'width':w,'height':h});errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
  calls=[];page.on('request',lambda r:calls.append(r.url) if '/api/divine' in r.url else None)
  page.goto(os.environ['YAOURL']+'#divination',wait_until='domcontentloaded')
  page.locator('#question').fill('如何安排接下来的一周？')
  page.locator('.manual-mode summary').click();page.locator('#manual-lines').fill('9 7 9 7 9 7');page.locator('#apply-manual').click()
  page.locator('.manual-mode summary').click()
  expect(page.locator('#result-binary')).to_have_text('111111 → 010101')
  if w>760:fit(page,'#divination')
  if w==1536:
   gap=page.locator('.gallery-foot').bounding_box()['y']-page.locator('#result-shell').bounding_box()['y']-page.locator('#result-shell').bounding_box()['height'];assert 10<=gap<=30,gap
   page.screenshot(path=str(shots/'reading.png'))
  page.locator('#open-folio-notes').click()
  expect(page.locator('#insight')).to_be_visible();expect(page.locator('#run-cloud-ai')).to_be_visible()
  page.locator('#show-local-ai').click();expect(page.locator('#studio-alternatives')).to_have_attribute('open','')
  assert not calls,'Cloud request fired merely by opening AI'
  if w==1536:page.screenshot(path=str(shots/'ai.png'))
  page.locator('#insight .folio-reading-header a').click()
  expect(page.locator('#result-binary')).to_have_text('111111 → 010101')
  page.locator('#deep-reading summary').click();page.locator('[data-tab=classical]').click()
  expect(page.locator('.scroll-rod')).to_have_count(2)
  page.locator('.ink-roll').click();expect(page.locator('.ink-roll')).to_have_attribute('aria-expanded','false')
  page.wait_for_timeout(710)
  right=page.locator('.scroll-rod.right');right.scroll_into_view_if_needed();view=page.locator('.scroll-cradle').bounding_box()
  drag(page,'.scroll-rod.right',view['width']*.41,0);expect(page.locator('.ink-roll')).to_have_attribute('aria-expanded','true')
  if w==1536:
   page.wait_for_timeout(700);page.locator('.ink-scroll').screenshot(path=str(shots/'scroll.png'))
  page.locator('[data-lang=en]').click()
  if w>760:
   page.locator('#deep-reading summary').click()
   fit(page,'#divination')
   bad=page.locator('#line-record .yao-row').evaluate_all('ns=>ns.some(n=>n.firstElementChild.getBoundingClientRect().right>n.children[1].getBoundingClientRect().left||n.children[1].getBoundingClientRect().right>n.lastElementChild.getBoundingClientRect().left||n.lastElementChild.getBoundingClientRect().right>n.getBoundingClientRect().right+.5)')
   assert not bad,'English labels overlap'
  page.locator('[data-room=science]').click()
  page.locator('[data-lab=simulation]').click()
  expect(page.locator('#lab-simulation h3')).to_have_text('How Does Chance Settle?')
  assert 'Yao Cormorant' in page.locator('#lab-simulation h3').evaluate('n=>getComputedStyle(n).fontFamily')
  page.locator('[data-sum="8"]').click()
  expect(page.locator('#prob-caption')).to_have_text('Sum 8: 3 of 8 equally likely outcomes.')
  expect(page.locator('#prob-cube circle[fill="#f4cc84"]')).to_have_count(3)
  page.locator('#run-sim').click();expect(page.locator('#sim-result')).to_contain_text('10,000 trials')
  if w>760:fit(page,'#science')
  if w==1536:
   rotates(page,'#prob-cube','#prob-motion');page.locator('[data-lang=zh]').click()
   page.screenshot(path=str(shots/'simulation.png'))
   page.locator('[data-room=atlas]').click()
   rotates(page,'#atlas-canvas','#atlas-pause');rotates(page,'#neighbor-dial','#neighbor-motion')
   page.locator('[data-room=top]').click()
   rotates(page,'#hero-viz','#hero-motion')
   page.screenshot(path=str(shots/'hero.png'))
  assert not errs,errs
  page.close()
 print('PASS V8 desktop and mobile: exact cast, top AI entry without automatic cloud send, bilateral pull-to-open scroll, English labels/fonts, probability cube and chart. Desktop also passed resumed rotation after drag and explicit pause/resume.')
