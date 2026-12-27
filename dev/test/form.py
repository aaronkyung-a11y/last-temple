# 대형을 실제 싸움 화면에서 본다: form.py 우리신 상대신 "우리병사:수,.." "상대병사:수,.." 출력 [W H] [거리]
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
a,bb,L1,L2,out=sys.argv[1:6]; W,H=(int(sys.argv[6]),int(sys.argv[7])) if len(sys.argv)>7 else (900,640); D=float(sys.argv[8]) if len(sys.argv)>8 else 26
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(5.5); E=pg.evaluate
    E("([a,b])=>{SET.tut=99;SET.cut=0;SET.snd=0;G.battle({map:'plain',seed:3,mood:'day',name:'x',ctx:null,sides:[{f:a,heroes:FACTIONS[a].heroes},{f:b,heroes:FACTIONS[b].heroes}]})}",[a,bb]); pg.wait_for_function("G.st==='battle'",timeout=120000)
    E("""([L1,L2,D])=>{ G.paused=1; G.st='x'; hud.hidden=true; const B=G.B; for(const u of B.units) if(!u.still){u.dead=1;u.deadT=9;} const put=(L,s,z)=>{ const us=[]; let i=0; for(const q of L.split(',')){ const [t,n]=q.split(':'); for(let k=0;k<+n;k++,i++) us.push(B.mk(t,s,-6+(i%7)*1.9,z+(s?-1:1)*Math.floor(i/7)*2)); } return us; }; window.A=put(L1,0,24); window.Z=L2?put(L2,1,2):[]; B.step(.05); B.cmd(A,{k:'amove',x:0,z:4}); if(Z.length)B.cmd(Z,{k:'amove',x:0,z:30}); B.seeFor=(S)=>{S.vis.fill(1);S.exp.fill(1)}; B.sides[0].vis.fill(1); B.sides[0].exp.fill(1); FOG.on.value=0; vw.c.x=0; vw.c.z=17; vw.c.d=D; vw.c.pitch=.8; }""",[L1,L2,D])
    S=[]
    for k,t in enumerate([1.2,2.6,3.6,5.2,7.5,10]):
        E("t=>{ const B=G.B; while(B.t<t+.05){ B.step(.04); for(const e of B.ev) vw.event(e); B.ev.length=0; vw.render(.04,{sel:new Set()}); } }",t); f=f'/tmp/f_{k}.png'; pg.screenshot(path=f,timeout=90000); S.append(f); print(t,E("G.B.squads.map(q=>[q.f,q.us.length,q.hot,q.free,q.sp&&+q.sp.toFixed(1),+q.x.toFixed(0),+q.z.toFixed(0)].join(' ')).join(' | ')"),'산 병사',E("[A.filter(u=>!u.dead).length,Z.filter(u=>!u.dead).length]"))
    print([e for e in pg.errs if 'deprecated' not in e][:5]); b.close()
from PIL import Image
L=[Image.open(f).convert('RGB') for f in S]; n=3 if W>H else 6; w,h=L[0].size; o=Image.new('RGB',(n*(w+6),((len(L)+n-1)//n)*(h+6)))
for i,q in enumerate(L): o.paste(q,(i%n*(w+6),i//n*(h+6)))
o.thumbnail((1950,1950)); o.save(out)
