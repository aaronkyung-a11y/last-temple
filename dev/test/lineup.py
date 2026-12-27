# 영웅 12명을 실제 싸움터에 나란히 세워 크기를 본다
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
with sync_playwright() as p:
    b,c,pg=open_page(p,1200,820,1,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(5.5); E=pg.evaluate
    E("SET.tut=99; G.battle({map:'plain',seed:3,mood:'day',name:'x',ctx:null,sides:[{f:'athena',heroes:FACTIONS.athena.heroes},{f:'poseidon',ai:'easy',heroes:FACTIONS.poseidon.heroes}]})"); pg.wait_for_function("G.st==='battle'",timeout=90000)
    print(E("""async()=>{ G.paused=1; const B=G.B; const need=[...Object.keys(HEROES),'hoplite']; for(const h of need) await loadModel(h); const out=[]; let i=0; for(const h of Object.keys(HEROES)){ const f=Object.keys(FACTIONS).find(k=>FACTIONS[k].heroes.includes(h)); const u=B.addHero(B.sides[0],h,-24+(i%6)*9.5,i<6?-2:10); if(u){u.face=0;u.dir=0;u.ry=0; B.mk('hoplite',0,-24+(i%6)*9.5+3.6,i<6?-2:10); out.push(h+':'+u.model+':'+vw.tall(u).toFixed(2)); } i++; } vw.fogUp(1); vw.c.x=0; vw.c.z=6; vw.c.d=44; for(let k=0;k<20;k++) vw.render(.033,{sel:new Set()}); return out; }"""))
    time.sleep(1); E("()=>{ B=G.B; vw.fogUp(1); vw.render(.033,{sel:new Set()}); }"); time.sleep(.6); pg.screenshot(path='/tmp/line.png'); print([e for e in pg.errs if 'deprecated' not in e][:5]); b.close()
