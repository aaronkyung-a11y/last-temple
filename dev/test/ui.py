import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
W,H=int(sys.argv[1]),int(sys.argv[2]); tag=sys.argv[3]
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1.5); pg.add_init_script("localStorage.setItem('temenos.set.v1',JSON.stringify({snd:1,q:'high',auto:0,spd:1,tip:{move:1,recruit:1,go:1,build:1,tier:1,power:1,four:1},diff:'normal'}))"); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(2)
    n=[0]
    def shot(): pg.screenshot(path=f'/tmp/{tag}_{n[0]:02d}.png'); n[0]+=1
    pg.evaluate("document.getElementById('logo')?.remove()"); time.sleep(1); shot()
    pg.evaluate("showGods()"); time.sleep(.4); pg.evaluate("document.querySelector('.gods').scrollLeft=1200"); time.sleep(.5); shot()
    pg.evaluate("()=>{World.start('jupiter','normal');const W=World.W;W.gold=600;W.h.hercules.lv=7;W.h.hercules.rel=['lionhide','achspear'];W.h.hercules.rk=[3,2,1];W.store=['sandals','fleece'];W.up={inf:2,hero:1};for(const k of ['cumae','paestum','croton'])W.o[k].o='jupiter';W.o.olympia.o='poseidon';W.o.delphi.o='hades';W.o.delos.o='athena';W.turn=6;W.def={id:'croton',by:'hades'};showMap()}"); time.sleep(.5); shot()
    pg.evaluate("showHeroes()"); time.sleep(.3); shot(); pg.evaluate("relicPick('hercules',2)"); time.sleep(.3); shot(); pg.evaluate("closeMod();showUps()"); time.sleep(.3); shot()
    pg.evaluate("showSkirmish()"); time.sleep(.3); shot(); pg.evaluate("showHelp(showTitle)"); time.sleep(.3); shot()
    pg.evaluate("G.battle({map:'gorge',seed:5,mood:'gloom',name:'협곡',ctx:null,sides:[{f:'hades'},{f:'jupiter',ai:'normal'}]})"); time.sleep(3)
    pg.evaluate("()=>{const B=G.B,S=B.sides[0];S.gold=900;S.faith=150;S.tier=2;B.addHero(S,S.order[1]);B.build(0,B.temples[0],0,'treasury');B.build(0,B.temples[0],1,'tower');HUD.temple(B.temples[0]);HUD.up(1)}"); time.sleep(2); shot()
    pg.evaluate("HUD.temple(null);HUD.info('<b>케르베로스 ×1</b>신수 · 체력 1553 · 공격 46<br>보병에 강함')"); time.sleep(1); shot(); pg.evaluate("HUD.info();G.pause()"); time.sleep(.4); shot()
    pg.evaluate("closeMod();G.paused=0;G.B.sides[0].found=['lyre'];G.B.sides[0].stat.kill=84;G.finish(true)"); time.sleep(.4); shot()
    print([e for e in pg.errs if 'deprecated' not in e][:6]); b.close()
