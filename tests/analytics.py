"""Run after npm run build:pages. No real visits, the browser routes every HTTP request locally."""
from pathlib import Path
from urllib.parse import urlparse,unquote
from playwright.sync_api import sync_playwright
from shutil import which
origin='https://maarziiik.github.io/'
with sync_playwright() as pw:
 for mobile in [False, True]:
  b=pw.webkit.launch() if mobile else pw.chromium.launch(executable_path=which('chromium'),args=['--no-sandbox'])
  ctx=b.new_context(viewport=dict(width=390,height=844) if mobile else dict(width=1440,height=900),is_mobile=mobile,has_touch=mobile,service_workers='block')
  p=ctx.new_page()
  errors=[]; loads=[]
  p.set_default_timeout(18000)
  def route(r):
   url=r.request.url
   if url.startswith(origin):
    dest=Path('dist')/(unquote(urlparse(url).path[1:]) or 'index.html')
    return r.fulfill(path=dest)
   if 'mc.yandex' in url: loads.append(url)
   r.fulfill(status=200,content_type='application/javascript',body='')
  ctx.route('**/*',route)
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
  p.add_init_script('window.events=[];window.ym=(...args)=>events.push(args)')
  def click(selector):
   e=p.locator(selector).first
   e.tap() if mobile else e.click()
   p.wait_for_timeout(160)
  def events():
   return p.evaluate('events')
  p.goto(origin)
  p.wait_for_timeout(1500)
  p.screenshot(path='/tmp/consent55-'+str(mobile)+'.png')
  assert p.locator('#analytics').is_visible()
  p.evaluate('scrollTo({top:150,behavior:"instant"})')
  p.wait_for_timeout(850)
  print(p.evaluate("scrollY"),p.locator("#analytics").is_visible(),loads,events(),flush=True)
  assert p.locator('#analytics').is_visible() and not loads and not events()
  click('#analytics .dismiss')
  assert not p.locator('#analytics').is_visible() and not loads and not events()
  p.goto(origin+'?project=nota&email=secret')
  click('#analytics .decisions button')
  p.reload()
  p.wait_for_selector('.nota-page')
  assert not loads and not events() and not p.locator('#analytics').is_visible()
  click('.contact-menu button')
  click('.privacy-open')
  click('#analytics .decisions button:last-child')
  assert len(loads)==1
  assert [e[1] for e in events()]==['init','hit','reachGoal']
  assert 'secret' not in str(events())
  assert events()[2][3]=={'project_id':'nota'}
  click('[data-return]')
  click('nav a[href$="#about"]')
  assert len(events())==4
  for key in ['noods','antrekot','lampochka','south','chupito','nota']:
   click('nav button')
   if key=='nota':
    if mobile: click('.study-menu button')
    else: p.locator('.study-menu').hover()
   click('nav a[href="?project='+key+'"]')
   assert events()[-1]==[116854645,'reachGoal','case_open',{'project_id':key}]
  p.go_back();p.wait_for_timeout(400)
  p.go_forward();p.wait_for_timeout(400)
  click('.nota-cover')
  p.keyboard.press('Escape')
  p.wait_for_timeout(450)
  click('nav [data-resume]')
  click('.contact-menu button')
  click('#contact-links a')
  data=events()
  goals=[e[2] for e in data if e[1]=='reachGoal']
  hits=[e[2] for e in data if e[1]=='hit']
  assert goals==['case_open']*9+['resume_click','telegram_click'], goals
  assert len(hits)==10 and len(loads)==1 and len(data)==22, data
  assert all(a!=b for a,b in zip(hits,hits[1:]))
  click('.contact-menu button')
  click('.privacy-open')
  with p.expect_navigation(): click('#analytics .decisions button')
  p.wait_for_selector('.nota-page')
  assert not events() and len(loads)==1 and not errors, (events(),loads,errors)
  print('WebKit mobile' if mobile else 'Chromium desktop', 'OK: init 1, hit 10, case_open 9, resume_click 1, telegram_click 1, errors 0. Denied and revoked: 0 requests',flush=True)
  b.close()
