# 이야기 화면: 첫 화면 → 이야기 고르기 → 지도 → 대화 → 고르기. st1.py W H
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
F=os.environ.get('F','athena'); N={'athena':9,'poseidon':7,'hades':6,'jupiter':10}[F]
W,H=int(sys.argv[1]),int(sys.argv[2]); S=[]
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1.5,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(6.5); E=pg.evaluate
    def shot(w=.6): time.sleep(w); f=f'/tmp/s1_{len(S)}.png'; pg.screenshot(path=f,timeout=90000); S.append(f)
    E("document.querySelector('.tap')&&TIT.open()"); shot(1); pg.tap('[data-a="new"]'); shot(); pg.tap('[data-a="pick:'+F+'"]'); shot(1); pg.tap('[data-a="go"]'); shot(.9); 
    for i in range(3): pg.touchscreen.tap(W/2,H*.4); shot(.7)
    E("TALK.stop&&0"); E("G.st='menu'; World.W.st[World.W.f]=4; World.W.gold=555; World.save(); TALK.L=null; showStory()"); shot(1); E("showStory(1)"); shot(.8); E("showHeroes()"); shot(.8); E("startCh(3)"); time.sleep(.4); pg.tap('.skip'); shot(.6); E("World.W.st[World.W.f]=%d; showStory()"%(N-1)); shot(1); E("startCh(%d)"%(N-1)); shot(.8)
    E("afterCh({f:'%s',i:%d},1)"%(F,N-1)); time.sleep(.3); pg.tap('.skip'); shot(1)
    print([e for e in pg.errs if 'deprecated' not in e][:6]); b.close()
from PIL import Image
L=[Image.open(f).convert('RGB') for f in S]; n=7 if H>W else 4; k=(280 if H>W else 480)/L[0].width; L=[i.resize((int(i.width*k),int(i.height*k)),Image.LANCZOS) for i in L]; w,h=L[0].size; o=Image.new('RGB',(n*(w+6),((len(L)+n-1)//n)*(h+6)))
for i,a in enumerate(L): o.paste(a,(i%n*(w+6),i//n*(h+6)))
o.save('/tmp/s1.png'); print(o.size,len(S))
