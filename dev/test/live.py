# 실제 주소에서: 타이틀, 저장, 설치 조건, 튜토리얼 시작, 인터넷 끊고 다시 열기
import time,os,json,re
from playwright.sync_api import sync_playwright
U='https://aaronkyung-a11y.github.io/last-temple/'; px=os.environ.get('HTTPS_PROXY')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',proxy={'server':px} if px else None,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1.5,has_touch=True,is_mobile=True); pg=c.new_page(); errs=[]; bad=[]; ext=set(); pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('response',lambda r: bad.append((r.status,r.url)) if r.status>=400 else None); pg.on('request',lambda r: ext.add(r.url.split('/')[2]) if r.url.startswith('http') else None)
    t=time.time(); pg.goto(U,timeout=90000,wait_until='load'); print('열림',round(time.time()-t,1),'초'); time.sleep(9); E=pg.evaluate; print('제목',E("[document.title,VER,!!document.querySelector('#title .art.mv')]")); pg.screenshot(path='/tmp/live1.png')
    print('저장',E("(async()=>{const r=await Promise.race([navigator.serviceWorker.ready,new Promise(f=>setTimeout(()=>f(null),20000))]); const c=await caches.open('last-temple'); return [r&&r.active&&r.active.state,(await c.keys()).length]})()"))
    cd=c.new_cdp_session(pg); print('설치 막는 것',cd.send('Page.getInstallabilityErrors')); print('앱 정보 오류',cd.send('Page.getAppManifest').get('errors'))
    pg.touchscreen.tap(195,440); time.sleep(.8); pg.screenshot(path='/tmp/live2.png'); t=time.time(); pg.tap('[data-a="tut"]'); pg.wait_for_function("G.st==='battle'",timeout=120000); print('튜토리얼까지',round(time.time()-t,1),'초'); time.sleep(2); pg.screenshot(path='/tmp/live3.png'); print(E("[G.cfg.name,TUT.on,vw.r.info.render.triangles>1000,AU.ctx&&AU.ctx.state]"))
    E("APP.fill()"); t=time.time()
    while time.time()-t<150 and '할 수' not in E("APP.off"): time.sleep(1)
    print('모두 받기',E("APP.off"),round(time.time()-t,1),'초'); c.set_offline(True); pg.reload(); time.sleep(8); pg.touchscreen.tap(195,440); time.sleep(.5); pg.tap('[data-a="tut"]'); pg.wait_for_function("G.st==='battle'",timeout=90000); print('끊고도 싸움',E("G.cfg.name")); print('오류',errs[:4],'실패',bad[:4],'연결한 곳',ext); b.close()
