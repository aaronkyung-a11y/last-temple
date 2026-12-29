# 진짜 싸움 장면을 시간을 정해 찍는다: fight.py 이름 [때,때..]  → /tmp/fg_이름.jpg
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
from PIL import Image
name=sys.argv[1]; TS=[float(x) for x in (sys.argv[2] if len(sys.argv)>2 else '1.5,3,5').split(',')]; S=[]
with sync_playwright() as p:
    b,c,pg=open_page(p,396,858,2,url=os.environ.get('Q','')); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(5); E=pg.evaluate
    E("()=>{SET.snd=0;AU.on=0;SET.cut=0;SET.tut=99;SET.q='high';World.start('athena','easy');G.battle({map:'plain',seed:3,mood:'day',name:'x',ctx:null,sides:[{f:'athena',heroes:FACTIONS.athena.heroes},{f:'hades',heroes:FACTIONS.hades.heroes}]})}")
    pg.wait_for_function("G.st==='battle'",timeout=90000); time.sleep(1)
    E("""()=>{ G.loop=()=>{}; const B=G.B; const X=0,Z=30; for(const u of B.units) if(u.camp) u.dead=1; B.units=B.units.filter(u=>!u.dead);
      const mk=(t,s,dx,dz)=>B.mk(t,s,X+dx,Z+dz), a=[],h=[]; for(let i=0;i<12;i++)a.push(mk('hoplite',0,-4+(i%4)*2.6,6+(i/4|0)*1.6)); for(let i=0;i<6;i++)a.push(mk('toxotes',0,-5+i*2,12)); for(let i=0;i<16;i++)h.push(mk('shade',1,-6+(i%6)*2.2,-8-(i/6|0)*1.6)); for(let i=0;i<4;i++)h.push(mk('erinys',1,-6+i*4,-12)); for(let i=0;i<4;i++)h.push(mk('bonebow',1,-4+i*2.4,-14));
      const A=B.mkHero?0:0; B.hash(); B.cmd(a,{k:'amove',x:X,z:Z}); B.cmd(h,{k:'amove',x:X,z:Z+2}); vw.setQuality(.3,false);
      const o=B.sides[0].heroes[0]||null; window.adv=T=>{ for(let t=0;t<T;t+=1/30){ B.step(1/30); tickT(1/30); G.events(); vw.c.x=X; vw.c.z=Z+ (G.pad()/vw.h*vw.c.d*.42); vw.c.d=+(window.DD||42); vw.render(1/30,{sel:new Set(G.sel)}); HUD.floats(1/30);} HUD.up(1); }; }""")
    t=0
    for T in TS:
        E(f"adv({T-t})"); t=T; E("()=>{vw.setQuality(1,true);vw.render(1/60,{sel:new Set(G.sel)})}"); f=f'/tmp/fg{len(S)}.png'; pg.screenshot(path=f); S.append(f); E("vw.setQuality(.3,false)")
    print([e for e in pg.errs if 'deprecated' not in e][:4]); b.close()
L=[Image.open(s).convert('RGB').crop((0,150,792,1290)) for s in S]; o=Image.new('RGB',(sum(i.width+6 for i in L),L[0].height)); x=0
for i in L: o.paste(i,(x,0)); x+=i.width+6
o.save(f'/tmp/fg_{name}.jpg',quality=88); print(o.size)
