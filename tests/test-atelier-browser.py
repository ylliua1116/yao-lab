from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import json,re,os
path=Path(os.environ.get('YAOSCREEN','browser-previews')).resolve();path.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('YAOBROWSER'),args=['--no-sandbox','--disable-gpu'])
 c=b.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce',device_scale_factor=1)
 c.route('https://fonts.googleapis.com/**',lambda r:r.abort())
 c.route('https://fonts.gstatic.com/**',lambda r:r.abort())
 q=c.new_page();errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
 q.on('dialog',lambda d:d.accept())
 calls=[]
 c.route('https://challenges.cloudflare.com/turnstile/v0/api.js**',lambda r:r.fulfill(content_type='application/javascript',body="""let idx=0, w=new Map();window.turnstile={render:(_a,o)=>{w.set(++idx,o);return idx;}, execute:i=>{queueMicrotask(()=>w.get(i)?.callback('fixture-'+i));},remove:i=>w.delete(i)};"""))
 def api(r):
  if r.request.method=='OPTIONS':r.fulfill(status=204,headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'content-type'});return
  calls.append(r.request.post_data_json)
  r.fulfill(status=200,headers={'access-control-allow-origin':'*'},json={'answer':'【本卦】\n这是本地验收示例。\n【动爻】\n本次有第二爻与上爻变动。\n【变卦】\n回到眼前的一件事。\n【综合与建议】\n谈清分工。','provider':'cloudflare'})
 c.route('https://yao-lab-ai.ylliua1116.workers.dev/api/divine',api)
 q.goto(os.environ.get('YAOURL','http://127.0.0.1:9097/yao-lab/'),wait_until='domcontentloaded');q.wait_for_function('!!window.YaoAtelier')
 def snap(name):q.screenshot(path=str(path/(name+'.png')),animations='disabled')
 def room(s):expect(q.locator('#'+s)).to_be_visible();assert q.locator('.gallery-room:visible').count()==1
 def click(s):q.locator(s).click(force=True,timeout=3000)
 def folio():
  q.wait_for_function('document.documentElement.scrollHeight===innerHeight',timeout=3000)
  q.wait_for_function('document.documentElement.scrollWidth===innerWidth',timeout=3000)
 room('top');folio();expect(q.locator('h1')).to_have_text('观象知变');assert q.locator('.gallery-nav a').count()==5
 expect(q.locator('#book-leaf')).to_have_text('卷首 · 一 / 五')
 assert q.locator('#book-prev').is_hidden()
 assert q.request.get(q.url.split('#')[0].rstrip('/')+'/assets/fonts/yao-brush.ttf').ok
 assert 'Figure' not in q.locator('#top').inner_text()
 assert q.locator('link[rel=icon]').count()==2
 assert q.request.get(q.url.split('#')[0].rstrip('/')+'/yao-icon.svg').ok
 q.evaluate('document.fonts.ready')
 assert q.request.get(q.url.split('#')[0].rstrip('/')+'/assets/fonts/yao-wenkai.ttf').ok
 assert q.evaluate("document.fonts.check('32px Yao WenKai','觀象知變')")
 def track(s):return q.locator(s).evaluate('n=>n.innerHTML')
 assert q.locator('[data-flow-dot]').count()==3
 x=q.locator('[data-flow-dot="0"]').get_attribute('cx');click('#hero-motion')
 q.wait_for_function("(x)=>document.querySelectorAll('[data-flow-dot]')[0].getAttribute('cx')!==x",arg=x)
 click('#hero-motion')
 snap('01-intro')
 content=track('#hero-viz');q.locator('#hero-viz').focus();q.keyboard.press('ArrowRight')
 assert track('#hero-viz')!=content
 click('#hero-zoom [data-zoom-step="1.19"]');expect(q.locator('#hero-viz')).to_have_attribute('data-zoom','1.19')
 click('#hero-zoom [data-zoom-step=reset]')
 hb=q.locator('#hero-viz').bounding_box()
 content=track('#hero-viz');q.mouse.move(hb['x']+hb['width']*.45,hb['y']+hb['height']*.5);q.mouse.down();q.mouse.move(hb['x']+hb['width']*.45+34,hb['y']+hb['height']*.5+21,steps=5);q.mouse.up()
 assert track('#hero-viz')!=content
 q.mouse.wheel(0,-140)
 q.wait_for_function("document.getElementById('hero-viz').dataset.zoom!=='1.00'")
 click('#hero-zoom [data-zoom-step=reset]')
 click('#book-next');room('divination');expect(q.locator('#book-leaf')).to_have_text('演卦 · 二 / 五');expect(q.locator('#reading-wait')).to_be_visible();expect(q.locator('#result-shell')).to_be_hidden();click('.question-examples summary');click('[data-sample="0"]')
 expect(q.locator('#question')).to_have_value('一场合作卡住了，我该先谈清哪件事？');snap('02-cast')
 click('.manual-mode summary');q.locator('#manual-lines').fill('7 9 8 8 8 6');click('#apply-manual')
 room('divination');expect(q.locator('#result-shell')).to_be_visible();expect(q.locator('#result-name')).to_have_text('临');click('#deep-reading summary');assert q.locator('#result-body').inner_text().find('娱乐')<0
 click('[data-tab=classical]');expect(q.locator('#result-body')).to_contain_text('咸臨');assert q.locator('#result-body .ink-main').evaluate('n=>getComputedStyle(n).writingMode')=='vertical-rl'
 assert q.locator('#result-body .ink-moving').count()==2
 expect(q.locator('.ink-scroll')).to_contain_text('咸臨')
 assert q.locator('.ink-column').count()==7
 q.locator('#result-body').evaluate("n=>n.scrollIntoView({block:'center'})")
 snap('03-reading')
 click('#book-reading-mode')
 assert q.locator('#result-body blockquote').first.evaluate('n=>getComputedStyle(n).writingMode')=='horizontal-tb'
 click('#book-reading-mode')
 click('.gallery-nav [data-room=atlas]');room('atlas');expect(q.locator('#map-selected-title')).to_contain_text('临')
 assert q.locator('#atlas-canvas [data-bits]').count()==64
 assert q.locator('[data-next]').count()==6
 assert q.locator('#atlas-canvas [data-bits]:visible').count()==64
 click('#atlas-layers')
 assert q.locator('#atlas-canvas [data-bits]:visible').count() in (7,8)
 assert q.locator('#atlas-canvas [data-layer=rear]').get_attribute('d')==''
 click('#atlas-layers');assert q.locator('#atlas-canvas [data-bits]:visible').count()==64
 assert q.locator('#atlas-canvas [data-layer=rear]').get_attribute('d')
 assert sum((n.get_attribute('d') or '').count('M') for n in q.locator('#atlas-canvas [data-layer]').all())==192
 assert q.locator('#atlas-canvas [data-cube-frame]').get_attribute('d').count('M')==12
 dial=q.locator('#neighbor-dial');assert dial.locator('[data-dial]').count()==6
 case=track('#neighbor-dial');dial.focus();q.keyboard.press('ArrowDown');assert track('#neighbor-dial')!=case
 snap('04-atlas')
 click('[data-geom=matrix]');assert q.locator('[data-matrix]').count()==64;assert q.locator('.is-neighbor').count()==6
 snap('05-matrix')
 click('[data-matrix="111111"]');expect(q.locator('#map-selected-title')).to_contain_text('乾')
 click('#neighbor-list [data-neighbor="0"]');expect(q.locator('#map-selected-info')).to_have_text('011111')
 click('#atlas-read');room('divination');expect(q.locator('#result-shell')).to_be_visible();expect(q.locator('#result-name')).not_to_have_text('临');click('#read-own');expect(q.locator('#result-name')).to_have_text('临')
 click('#open-folio-notes');room('divination');expect(q.locator('#insight')).to_be_visible();expect(q.locator('#cast-desk')).to_be_hidden();snap('06-insight')
 click('#run-cloud-ai');expect(q.locator('#ai-status')).to_contain_text('解读完成')
 expect(q.locator('#insight-output')).to_contain_text('本地验收示例')
 assert calls[0]['changing']==[2,6] and calls[0]['primary']=='临' and calls[0]['changed']=='颐'
 click('.gallery-nav [data-room=science]');room('science')
 ids=['art-bits','art-graph','art-prob']
 before=[track('#'+k) for k in ids]
 click('#models-motion')
 q.wait_for_function('([ids,old])=>ids.every((k,i)=>document.getElementById(k).innerHTML!==old[i])',arg=[ids,before])
 click('#models-motion')
 snap('07-models')
 click('[data-lab=bits]');click('[data-bit="0"]');expect(q.locator('#math-readout')).to_contain_text('汉明距离 1');assert q.locator('#math-canvas [data-cube-frame]').count()==1;snap('13-bits')
 click('[data-lab=simulation]');q.locator('#sim-size').select_option('100000');click('#run-sim');expect(q.locator('#sim-result')).to_contain_text('100,000')
 assert sum(int(q.locator('#sim-table tbody tr').nth(i).locator('td').nth(2).inner_text().replace(',','')) for i in range(4))==100000
 snap('08-simulation');click('.gallery-nav [data-room=methods]');room('methods');assert q.locator('#book-next').is_hidden();snap('09-sources');click('[data-archive="0"]');expect(q.locator('#archive-modal')).to_be_visible();click('#archive-next');expect(q.locator('#archive-label')).to_contain_text('9');click('#archive-zoom');expect(q.locator('#archive-zoom')).to_have_text('缩小');q.keyboard.press('Escape')
 q.go_back();room('science');click('[data-lang=en]');expect(q.locator('#science h2')).to_have_text('From Forms to Numbers')
 assert q.locator('html').get_attribute('lang')=='en'
 click('[data-lang=zh]')
 q.set_viewport_size({'width':390,'height':844});click('.gallery-nav [data-room=top]');folio();snap('10-mobile-intro')
 click('.gallery-nav [data-room=atlas]');room('atlas');folio();snap('11-mobile-atlas')
 click('.gallery-nav [data-room=science]');room('science');folio();assert q.locator('#sim-table tbody tr').count()==4
 click('.gallery-nav [data-room=divination]');click('#cast-reset');expect(q.locator('#reading-wait')).to_be_visible()
 for i in range(6):click('#cast-one')
 expect(q.locator('#cast-progress')).to_have_text('6 / 6')
 expect(q.locator('#result-shell')).to_be_visible()
 q.wait_for_url('**/#reading')
 assert q.locator('#divination').evaluate('n=>n.scrollTop')>50
 snap('12-mobile-reading')
 click('#cast-reset');expect(q.locator('#reading-wait')).to_be_visible()
 click('#cast-all');expect(q.locator('#cast-progress')).to_have_text('6 / 6',timeout=5000)
 expect(q.locator('#result-shell')).to_be_visible()
 q.wait_for_url('**/#reading')
 folio()
 assert not errors,errors
 default=b.new_page(viewport={'width':1440,'height':900},reduced_motion='no-preference')
 default.goto(os.environ['YAOURL']+'#science',wait_until='domcontentloaded')
 expect(default.locator('#models-motion')).to_have_text('暂停转动')
 for art in ['art-bits','art-graph','art-prob']:
  first=default.locator('#'+art).evaluate('n=>n.innerHTML')
  default.wait_for_function("([id,svg])=>document.getElementById(id).innerHTML!==svg",arg=[art,first])
 assert default.locator('#science').evaluate('n=>n.scrollHeight<=n.clientHeight')
 default.screenshot(path=str(path/'07-models.png'))
 default.goto(os.environ['YAOURL']+'#divination',wait_until='domcontentloaded')
 assert default.locator('#divination').evaluate('n=>n.scrollHeight<=n.clientHeight')
 print('PASS subpath assets, exclusive rooms, browser Back, Chinese/English, exact cast, text, 64 states/6 neighbors, restores original cast, AI fixture, bit flip, 100k simulation, desktop/mobile no document overflow.')
 b.close()
