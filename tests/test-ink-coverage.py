import os,re
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
out=Path(os.environ['YAOSCREEN']);out.mkdir(exist_ok=True,parents=True);url=os.environ['YAOURL']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['YAOBROWSER'],args=['--no-sandbox','--disable-gpu'])
 for w,h in [(1536,770),(390,844),(320,620)]:
  q=b.new_page(viewport={'width':w,'height':h},is_mobile=w<500,has_touch=w<500)
  errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
  q.goto(url);q.evaluate('document.fonts.ready')
  figures=q.locator('.home-numbers dt'); expect(figures).to_have_text(['64','192','6'])
  expect(q.locator('.home-numbers dd')).to_have_text(['卦象','单爻连边','每卦的邻卦'])
  s=q.context.new_cdp_session(q);s.send('DOM.enable');s.send('CSS.enable')
  def check(sel,face,chinese=False):
   root=s.send('DOM.getDocument')['root']['nodeId']
   n=s.send('DOM.querySelector',{'nodeId':root,'selector':sel})['nodeId'];assert n,sel
   fs=s.send('CSS.getPlatformFontsForNode',{'nodeId':n})['fonts']
   assert any(f['isCustomFont'] and f['familyName']==face for f in fs),(sel,fs)
   if chinese:
    # Check the actual rendered Han glyphs in-place, excluding punctuation and Latin/math.
    elem=q.locator(sel)
    sample=''.join(re.findall(r'[\u3400-\u9fff]',elem.inner_text()))
    assert sample
    elem.evaluate("""(el,s)=>{let n=document.createElement('span');n.id='audit-han';n.style.font='inherit';n.textContent=s;el.append(n)}""",sample)
    q.evaluate('document.fonts.ready')
    check('#audit-han',face)
    nid=s.send('DOM.querySelector',{'nodeId':s.send('DOM.getDocument')['root']['nodeId'],'selector':'#audit-han'})['nodeId']
    rendered=s.send('CSS.getPlatformFontsForNode',{'nodeId':nid})['fonts']
    assert all(f['isCustomFont'] and f['familyName']==face for f in rendered) and sum(f['glyphCount'] for f in rendered)==len(sample),(sample,rendered)
    q.locator('#audit-han').evaluate('n=>n.remove()')
  for i in range(1,4):check(f'.home-numbers div:nth-child({i}) dt','Yao Ink Figures')
  q.locator('.home-numbers').screenshot(path=str(out/f'figures-{w}.png'))
  q.locator("[data-room=divination]").click();q.locator(".manual-mode summary").click()
  q.locator("#manual-lines").fill("7 6 8 8 8 9");q.locator("#apply-manual").click();q.locator(".manual-mode summary").click()
  q.locator('#deep-reading summary').click();q.locator('[data-tab=change]').click()
  sel='#result-body .result-block:nth-child(2) h4';expect(q.locator(sel)).to_contain_text('變化焦點')
  q.evaluate('document.fonts.ready');check(sel,'Yao Inscription',True)
  q.locator('[data-tab=math]').click()
  expect(q.locator(sel)).to_contain_text('節點')
  q.evaluate('document.fonts.ready');check(sel,'Yao Inscription',True)
  q.evaluate("YaoAtelier.go('methods')")
  sel='#methods .source-spread article:nth-child(2) p:nth-of-type(2)'
  expect(q.locator(sel)).to_contain_text('矩阵对照')
  q.evaluate('document.fonts.ready');check(sel,'Yao Margin',True)
  sel='#methods .source-spread article:nth-child(3) a'
  expect(q.locator(sel)).to_contain_text('查看制作记录')
  check(sel,'Yao Margin',True)
  q.locator('[data-lang=en]').click()
  expect(q.locator(sel)).to_contain_text('View project credits')
  expect(q.locator('.home-numbers dd')).to_have_text(['hexagrams','single-line edges','neighbors each'])
  expect(figures).to_have_text(['64','192','6'])
  q.locator('[data-lang=zh]').click()
  expect(q.locator(sel)).to_contain_text('查看制作记录')
  assert not errors,errors
  q.close()
 print('PASS: actual rendered face for all named labels and custom numbers, zh/EN switch, 3 viewport widths')
