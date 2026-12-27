import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (390,760); tag=sys.argv[3] if len(sys.argv)>3 else 'p'
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1.5); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); 
    def shot(n): pg.screenshot(path=f'/tmp/{tag}_{n}.png'); print(n,flush=True)
    time.sleep(1.2); shot('0logo'); time.sleep(5); shot('1title')
    pg.locator('[data-a=new]').first.click(); time.sleep(.8); shot('2gods')
    pg.locator('[data-a="pick:athena"]').click(); time.sleep(1); shot('3map')
    pg.evaluate("showMap('isthmia')"); time.sleep(.3); pg.locator('[data-a^=atk]').click(); time.sleep(.5); shot('4prep')
    pg.locator('[data-a=go]').click(); time.sleep(5); shot('5battle')
    print([e for e in pg.errs if 'deprecated' not in e][:6]); b.close()
