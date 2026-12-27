import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
with sync_playwright() as p:
    b,c,pg=open_page(p,390,844,1.3,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(6.6); E=pg.evaluate
    pg.tap('[data-a="new"]'); time.sleep(.5); pg.tap('[data-a="pick:hades"]'); time.sleep(.5); E("prep('dion')"); time.sleep(.4); pg.tap('#mod [data-a="go"]'); pg.wait_for_function("G.st==='battle'",timeout=90000); print(E("[G.cfg.name,G.B.sides.map(s=>s.f),G.B.sides[1].pow]"))
    E("""()=>{ const B=G.B,S=B.sides[0]; S.tier=3; G.paused=1; G.tut=0; const T=B.temples[0]; let i=0; for(const u of [...S.F.units,...S.F.units.slice(0,3)]) for(let k=0;k<(UNITS[u].big?1:3);k++){ B.mk(u,0,T.x-7+(i%7)*2.4,T.z-9-(i/7|0)*2.6); i++; } S.F.heroes.forEach((h,k)=>B.addHero(S,h,T.x-4+k*4,T.z-18)); B.sides[1].F.units.forEach((u,k)=>{ for(let q=0;q<(UNITS[u].big?1:3);q++) B.mk(u,1,T.x-7+k*4+q*1.2,T.z-26-q); }); for(let t=0;t<2.4;t+=.05) B.step(.05); vw.fogUp(1); G.look({x:T.x,z:T.z-17}); vw.c.d=38; }"""); time.sleep(.3); E("()=>{ for(let i=0;i<10;i++){ G.B.step(.033); G.events(); vw.render(.033,{sel:new Set()}); } }"); time.sleep(1.5); pg.screenshot(path='/tmp/c1.png'); E("()=>{ for(let i=0;i<50;i++){ G.B.step(.033); G.events(); vw.render(.033,{sel:new Set()}); } }"); time.sleep(1.2); pg.screenshot(path='/tmp/c2.png')
    E("()=>{ G.paused=0; for(const T of G.B.temples) if(T.owner!==0) G.B.flip(T,0); G.events(); G.endT=.01; }"); time.sleep(3); pg.screenshot(path='/tmp/c3.png'); pg.tap('#mod [data-a="ok"]'); time.sleep(.8); pg.screenshot(path='/tmp/c4.png'); print(E("[World.mine().length,World.W.gold,JSON.stringify(World.W.h.thanatos)]")); print([e for e in pg.errs if 'deprecated' not in e][:8]); b.close()
from PIL import Image
L=[Image.open(f'/tmp/c{i}.png').convert('RGB') for i in (1,2,3,4)]; o=Image.new('RGB',(sum(i.width+8 for i in L),L[0].height)); x=0
for i in L: o.paste(i,(x,0)); x+=i.width+8
o.thumbnail((2000,1200)); o.save('/tmp/c.png')
