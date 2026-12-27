import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
W,H=int(sys.argv[1]),int(sys.argv[2]); tag=sys.argv[3]
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,2,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(6.8)
    pg.screenshot(path=f'/tmp/{tag}_1title.png'); pg.tap('[data-a="skir"]'); time.sleep(.6); pg.screenshot(path=f'/tmp/{tag}_2skir.png'); pg.evaluate("G.sk.b='jupiter'"); pg.tap('[data-a="go"]'); time.sleep(.5); pg.screenshot(path=f'/tmp/{tag}_3load.png')
    pg.wait_for_function("G.st==='battle'",timeout=90000); time.sleep(2.5); pg.screenshot(path=f'/tmp/{tag}_4start.png')
    print(pg.evaluate("[G.st,G.B.t,G.B.units.length,vw.r.info.render.calls,vw.r.info.render.triangles,G.qi]")); print([e for e in pg.errs if 'deprecated' not in e][:8]); b.close()
