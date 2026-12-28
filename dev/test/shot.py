import sys,time,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
ROOT='/home/claude/temenos'
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def translate_path(s,p):
        if p.startswith('/three.js'): return '/home/claude/ref/npm/three/build/three.min.js'
        return super().translate_path(p)
    def log_message(s,*a): pass
def serve():
    for port in range(8123,8160):
        try: srv=http.server.ThreadingHTTPServer(('127.0.0.1',port),H); break
        except OSError: continue
    threading.Thread(target=srv.serve_forever,daemon=True).start(); return port
def open_page(p,w=390,h=780,dpr=2,url='/test/sheet.html',**k):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=True,is_mobile=True,**k); pg=c.new_page(); pg.errs=[]
    pg.on('console',lambda m: pg.errs.append(m.type+': '+m.text) if m.type in('error','warning') and 'GPU stall' not in m.text and 'swiftshader' not in m.text.lower() else None); pg.on('response',lambda r: pg.errs.append('404 '+r.url) if r.status==404 else None); pg.on('pageerror',lambda e: pg.errs.append('PAGEERR '+str(e)+' '+(e.stack or '')[:600]))
    c.route('**/cdn.jsdelivr.net/npm/three@*/**',lambda r: r.fulfill(path='/home/claude/ref/npm/three/build/three.min.js',content_type='application/javascript'))
    return b,c,pg
PORT=serve()
