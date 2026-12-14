import os
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['YAOBROWSER'],args=['--no-sandbox','--disable-gpu'])
 for w,h in [(1536,770),(390,844)]:
  q=b.new_page(viewport={'width':w,'height':h},is_mobile=w<500,has_touch=w<500)
  errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
  q.goto(os.environ['YAOURL']+'#divination')
  title=q.locator('#reading-wait h3')
  expect(title).to_be_visible()
  expect(title).to_have_text('六爻既成，卦辭自見')
  expect(q.locator('#reading-wait p')).to_have_text('掷完或录入六爻，卦辞、动爻与变卦会在这里展开。')
  expect(q.locator('#coin0')).to_contain_text('乾')
  expect(q.locator('.gallery-nav a')).to_have_text(['卷首','演卦','圖譜','考數','書目'])
  q.evaluate('document.fonts.ready')
  s=q.context.new_cdp_session(q);s.send('DOM.enable');s.send('CSS.enable')
  root=s.send('DOM.getDocument')['root']['nodeId']
  nid=s.send('DOM.querySelector',{'nodeId':root,'selector':'#reading-wait h3'})['nodeId']
  fonts=s.send('CSS.getPlatformFontsForNode',{'nodeId':nid})['fonts']
  assert fonts and all(x['isCustomFont'] and x['familyName']=='Yao Inscription' for x in fonts) and sum(x['glyphCount'] for x in fonts)==9,fonts
  q.locator('[data-lang=en]').click()
  expect(title).to_have_text('Your reading opens here')
  q.locator('[data-lang=zh]').click()
  expect(title).to_have_text('六爻既成，卦辭自見')
  q.locator('[data-room=methods]').click()
  expect(q.locator('#methods h2')).to_have_text('經文與源流')
  expect(q.locator('#methods .source-spread article:nth-child(2) p:nth-of-type(2)')).to_contain_text('矩阵对照')
  expect(q.locator('#source-motion')).to_have_text('暂停转动')
  q.locator('#source-motion').click()
  expect(q.locator('#source-motion')).to_have_text('继续转动')
  expect(q.locator('#source-journal .journal-original')).to_have_text('小往大來，吉亨。')
  assert not errors,errors
  q.close()
 print('PASS same actual brush face on 見 and the whole inscription; UI simplified, bibliography and original preserved; EN round trip; desktop and mobile')
