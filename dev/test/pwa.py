# 앱판: 서비스 워커, 처음 받는 양, 인터넷 끊고 싸우기, 설치·공유 창, 새 판으로 바뀌기
import sys,time,threading,http.server,functools,json,re,shutil,os
from playwright.sync_api import sync_playwright
ROOT='/tmp/pwa'; shutil.rmtree(ROOT,ignore_errors=True); shutil.copytree('/home/claude/last-temple',ROOT+'/last-temple',ignore=shutil.ignore_patterns('.git','dev'))
LOG=[]
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def do_GET(s): LOG.append(s.path); super().do_GET()
    def log_message(s,*a): pass
def up():
    http.server.ThreadingHTTPServer.allow_reuse_address=True; v=http.server.ThreadingHTTPServer(('127.0.0.1',8199),H); threading.Thread(target=v.serve_forever,daemon=True).start(); return v
srv=up(); U='http://localhost:8199/last-temple/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True); pg=c.new_page(); errs=[]; ext=[]; pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None); pg.on('request',lambda r: ext.append(r.url) if not r.url.startswith(('http://localhost','data:','blob:')) else None)
    pg.goto(U); time.sleep(7); E=pg.evaluate; print('제목',E("[document.title,window.PWA,THREE.REVISION,document.querySelector('#title h1').dataset.t].join()")); time.sleep(4); print('저장',E("(async()=>{const r=await navigator.serviceWorker.ready; const c=await caches.open('last-temple'); return [r.active.state,(await c.keys()).length,Object.keys(MAN).length]})()"))
    print('설치 조건',E("(async()=>{const m=await (await fetch('manifest.webmanifest')).json(); const o=[]; for(const i of m.icons){const im=new Image(); im.src=i.src; await im.decode(); o.push(i.sizes+'='+im.naturalWidth)} return [m.name,m.start_url,m.display,...o].join(' ')})()"))
    pg.touchscreen.tap(195,440); time.sleep(.6)
    # 공유
    E("navigator.share=async d=>{window.__s=d}"); pg.tap('[data-a="shr"]'); time.sleep(.3); print('공유',json.dumps(E("window.__s"),ensure_ascii=False)); pg.tap('[data-a="ins"]'); time.sleep(.4); print('설치 안내',E("document.querySelector('#mod').innerText").replace('\n',' / ')); pg.tap('#mod [data-a="x"]')
    # 브라우저가 설치 창을 주면 바로 띄운다
    print('설치 창',E("(async()=>{let n=0; const e=new Event('beforeinstallprompt'); e.prompt=()=>{n++}; e.userChoice=Promise.resolve({outcome:'accepted'}); dispatchEvent(e); await APP.install(); return n})()")); t=time.time()
    while time.time()-t<60 and '할 수' not in E("APP.off"): time.sleep(.5)
    print('남은 파일 받기',E("[APP.off,document.querySelector('#offl').textContent].join(' | ')"),round(time.time()-t,1),'초', E("(async()=>(await (await caches.open('last-temple')).keys()).length)()"))
    # 인터넷 끊기
    srv.shutdown(); srv.server_close(); n0=len(LOG); c.set_offline(True); pg.reload(); time.sleep(8); print('끊고 다시 열기',E("[document.title,!!document.querySelector('#title video')]")); pg.touchscreen.tap(195,440); time.sleep(.5); pg.tap('[data-a="tut"]'); pg.wait_for_function("G.st==='battle'",timeout=90000); time.sleep(2); print('끊고 싸움',E("[G.cfg.name,TUT.on,vw.r.info.render.triangles>1000,AU.ctx&&AU.ctx.state,Object.keys(AU.buf).join()]")); pg.screenshot(path='/tmp/pw.png'); print('요청',len(LOG)-n0,'바깥',ext[:3],'오류',errs[:5])
    # 새 판
    c.set_offline(False); s=open(ROOT+'/last-temple/index.html').read().replace("const VER = '0.4'","const VER = '9.9'"); open(ROOT+'/last-temple/index.html','w').write(s); w=open(ROOT+'/last-temple/sw.js').read(); open(ROOT+'/last-temple/sw.js','w').write(re.sub(r'"index.html": "\w+"','"index.html": "ffffffffff"',w)); srv=up(); LOG.clear(); pg.goto(U); time.sleep(7); print('새 판',E("VER"),'다시 받은 것',[x for x in LOG if '.png' not in x][:8]); time.sleep(2); pg.reload(); time.sleep(6); print('그다음',E("VER"),E("(async()=>{const k=(await (await caches.open('last-temple')).keys()).map(r=>r.url).filter(u=>/index/.test(u)); return k})()")); b.close()
# 아이폰·카카오톡
    for name,ua in (('아이폰','Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1'),('안드로이드','Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36')):
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,user_agent=ua); pg=c.new_page(); pg.goto(U); time.sleep(6.6); pg.tap('[data-a="ins"]'); time.sleep(.4); print(name,pg.evaluate("document.querySelector('#mod').innerText").replace('\n',' / ')); pg.screenshot(path=f'/tmp/pw_{len(name)}.png'); b.close()
