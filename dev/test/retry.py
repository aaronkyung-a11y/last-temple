# 파일 받기가 두 번 실패해도 싸움이 열리는지: 503 두 번, 끊김 한 번을 일부러 섞는다
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
with sync_playwright() as p:
    b,c,pg=open_page(p,390,844,1,url=''); N={}
    def h(r):
        u=r.request.url.split('?')[0].split('/')[-1]; N[u]=N.get(u,0)+1
        if u in ('hoplite.webp','clips.json') and N[u]<=2: return r.fulfill(status=503,body='x')
        if u=='toxotes.json' and N[u]<=1: return r.abort()
        r.continue_()
    pg.route('**/m/*',h); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(5); pg.evaluate("()=>{ SET.snd=0; SET.cut=0; AU.on=0; World.start('athena','easy'); World.W.st.athena=1; World.W.tut=1; startCh(1,1); }"); pg.wait_for_function("G.st==='battle'",timeout=120000); print('열림',pg.evaluate("G.cfg.name"),{k:v for k,v in N.items() if v>1},[e for e in pg.errs if 'deprecated' not in e][:4]); b.close()
