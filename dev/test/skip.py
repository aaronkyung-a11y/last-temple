# 건너뛰기, 이어 하기, 멈춤, 첫 화면의 튜토리얼
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
from PIL import Image
S=[]; W,H=int(sys.argv[1]),int(sys.argv[2])
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1,url=''); U=f'http://127.0.0.1:{PORT}/index.html'; pg.goto(U); time.sleep(6.4); E=pg.evaluate; w=lambda: (pg.wait_for_function("G.st==='battle'",timeout=90000),time.sleep(.8))
    def s(): f=f'/tmp/sk_{len(S)}.png'; pg.screenshot(path=f); S.append(f)
    pg.touchscreen.tap(W*.25,H*.5); time.sleep(.5); pg.tap('[data-a="new"]'); time.sleep(.4); pg.tap('[data-a="pick:athena"]'); w(); s(); pg.tap('[data-t="next"]'); time.sleep(.6); s(); print('시작',E("[TUT.i,World.W.tut]"))
    pg.reload(); time.sleep(6.4); s(); pg.touchscreen.tap(W*.25,H*.5); time.sleep(.5); pg.tap('[data-a="go"]'); w(); print('다시 열면 튜토리얼부터',E("[G.cfg.name,TUT.i,World.W.tut]")); pg.tap('[data-t="skip"]'); time.sleep(.4); s(); pg.tap('#mod [data-a="n"]'); time.sleep(.3); print('계속',E("[G.st,G.paused]")); pg.tap('[data-t="next"]'); time.sleep(.5); pg.tap('#pz'); time.sleep(.4); s(); pg.tap('#mod [data-a="quit"]'); time.sleep(.8); s(); print('건너뜀',E("[G.st,World.W.tut,World.W.gold,document.querySelector('#hud').hidden,CUT.on]"))
    E("prep('delphi')"); time.sleep(.4); pg.tap('#mod [data-a="go"]'); w(); time.sleep(3); s(); print('다음 싸움',E("[G.cfg.name,TUT.on,TUT.i,G.B.sides[0].fast||0,HUD.cards.length]")); E("G.finish(false)"); time.sleep(.6); pg.tap('#mod [data-a="ok"]'); time.sleep(.6); pg.tap('[data-a="back"]'); time.sleep(.5); pg.tap('[data-a="tut"]'); w(); print('첫 화면에서',E("[G.cfg.name,JSON.stringify(G.cfg.ctx)]")); E("TUT.done(1)"); time.sleep(.5); s(); pg.tap('#mod [data-a="ok"]'); time.sleep(.5); print(E("[G.st,World.W.gold]")); print([e for e in pg.errs if 'deprecated' not in e][:6]); b.close()
L=[Image.open(f).convert('RGB') for f in S]; k=250/W; o=Image.new('RGB',(8*256,int(H*k))); [o.paste(a.resize((250,int(H*k))),(i*256,0)) for i,a in enumerate(L)]; o.save('/tmp/sk.png')
