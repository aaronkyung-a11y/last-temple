# 세 영웅을 밝은 싸움터에 나란히: look3.py 이름,이름,.. 출력
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
N=sys.argv[1].split(','); D=float(sys.argv[3]) if len(sys.argv)>3 else 30
with sync_playwright() as p:
    b,c,pg=open_page(p,900,620,1,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(5.5); E=pg.evaluate
    E("SET.tut=99; G.battle({map:'plain',seed:3,mood:'day',name:'x',ctx:null,sides:[{f:'poseidon',heroes:FACTIONS.poseidon.heroes},{f:'athena',ai:'easy',heroes:FACTIONS.athena.heroes}]})"); pg.wait_for_function("G.st==='battle'",timeout=90000)
    E("""async([N,D])=>{ G.paused=1; const B=G.B; for(const h of N) if(HEROES[h]){ await loadModel(h); vw.defs.set(h+'|',MDL[h]); } let i=0; for(const h of N){ const x=1+(i-(N.length-1)/2)*4.6; if(HEROES[h]) B.addHero(B.sides[0],h,x,31).a=0.2; else B.mk(h,0,x,31).a=.2; i++; } B.sides[0].vis.fill(1); B.sides[0].exp.fill(1); B.seeFor=()=>{}; FOG.on.value=0; vw.c.x=1; vw.c.z=33; vw.c.d=D; vw.c.low=0; }""",[N,D]); time.sleep(1.5); E("()=>{FOG.on.value=0; for(let k=0;k<8;k++) vw.render(.033,{sel:new Set()}); }"); time.sleep(.5); pg.screenshot(path=sys.argv[2]); print([e for e in pg.errs if 'deprecated' not in e][:5]); b.close()
