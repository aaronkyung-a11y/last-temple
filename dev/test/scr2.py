# 화면들: 신 고르기·원정 지도·출정·영웅·군단·하는 법·멈춤·결과
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
W,H,tag=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; S=[]
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1.5,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(6.6); E=pg.evaluate
    def s(n): time.sleep(.5); f=f'/tmp/{tag}_s{len(S)}.png'; pg.screenshot(path=f); S.append(f)
    if W>H: s('t')
    pg.tap('[data-a="new"]'); s('gods'); E("document.querySelector('.gods').scrollLeft=9999"); s('gods2'); E("World.start('poseidon','normal'); World.W.gold=500; World.W.h.theseus.rel=['sandals']; World.W.store=['lyre']; showMap()"); s('map'); E("prep('athens')"); s('prep'); E("closeMod(); showHeroes()"); s('heroes'); E("showUps()"); s('ups'); E("showHelp(showTitle)"); s('help'); E("document.querySelector('.sc').scrollTop=700"); s('help2')
    E("G.sk={a:'hades',b:'poseidon',m:'strait',d:'easy',h:0}; showSkirmish()"); s('sk'); pg.tap('[data-a="go"]'); pg.wait_for_function("G.st==='battle'",timeout=90000); time.sleep(1); pg.tap('#pz'); s('pause'); E("closeMod(); G.paused=0; G.B.sides[0].stat.kill=24; G.B.addHero(G.B.sides[0],'thanatos',0,40); G.B.sides[0].found=['lyre']; G.finish(true)"); s('res')
    print([e for e in pg.errs if 'deprecated' not in e][:8]); b.close()
from PIL import Image
L=[Image.open(f).convert('RGB') for f in S]; n=6 if H>W else 3; w,h=L[0].size; o=Image.new('RGB',(n*(w+8),((len(L)+n-1)//n)*(h+8)))
for i,a in enumerate(L): o.paste(a,(i%n*(w+8),i//n*(h+8)))
o.thumbnail((2000,2000)); o.save(f'/tmp/{tag}.png'); print(o.size)
