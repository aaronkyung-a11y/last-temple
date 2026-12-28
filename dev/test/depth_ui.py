# 전투 깊이 화면: python3 test/depth_ui.py W H
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
from PIL import Image
W,H=int(sys.argv[1]),int(sys.argv[2]); S=[]
RUN='''T=>{ const B=G.B; const t1=B.t+T; while(B.t<t1&&!B.over){ B.step(.05); G.events(); } HUD.up(1); }'''
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(6); E=pg.evaluate
    def s(n=''): f=f'/tmp/dp_{len(S)}.png'; pg.screenshot(path=f,timeout=90000); S.append(f)
    E("()=>{ SET.snd=0; SET.cut=0; AU.on=0; SET.q='low'; SET.lore={}; TIT.first=0; SET.tut=99; }")
    for mp in sys.argv[3:] or ['plain']:
        E("mp=>{ G.battle({map:mp,seed:3,mood:'day',name:'들판',ctx:null,sides:[{f:'athena',heroes:['perseus']},{f:'troy',ai:'easy',heroes:['hector']}]}); }",mp); pg.wait_for_function("G.st==='battle'",timeout=180000)
        E("()=>{ const B=G.B; B.sides[1].still=1; B.sides[0].exp.fill(1); const h=B.map.hi[0],f=B.map.fo[0]; const m=(t,n,x,z,s=0)=>{for(let i=0;i<n;i++)B.mk(t,s,x+(i%4-1.5)*1.4,z+(i/4|0)*1.4);}; m('toxotes',7,h[0],h[1]-1); m('hippeus',4,f[0],f[1]-1); m('hoplite',4,f[0],f[1]+1); B.step(.05); G.cam(h[0],h[1]); }"); E(RUN,1.2); time.sleep(3.4); s(); E("()=>{const f=G.B.map.fo[0];G.cam(f[0],f[1]);G.pick([])}"); E(RUN,.6); time.sleep(1.5); s()
        E("()=>{ const B=G.B,f=B.map.fo[0]; for(const u of B.units)if(!u.still&&u.kind!=='wrk')B.kill(u,null); const U=[]; const m=(t,n,x,z,s=0)=>{for(let i=0;i<n;i++){const u=B.mk(t,s,x+(i%6-2.5)*1.5,z+(i/6|0)*1.5);if(!s)U.push(u);}}; window.CX=-2; window.CZ=30; m('hoplite',8,-4,36); m('hippeus',6,2,40); m('toxotes',5,-4,40); m('tspear',12,-3,20,1); B.step(.05); const En=B.units.filter(u=>u.side===1&&u.type==='tspear'); B.cmd(En,{k:'amove',x:-3,z:34}); G.pick(U); G.cam(-2,30); }"); E(RUN,1.0); time.sleep(1.2); E(RUN,.5); time.sleep(.5); s(); print('단추',E("!$('#flb').hidden")); 
        if E("!$('#flb').hidden"): pg.tap('#flb')
        E(RUN,2.2); time.sleep(1.4); s(); E(RUN,3); time.sleep(1.2); s(); E(RUN,1.4); time.sleep(.9); s(); print(E("JSON.stringify(G.B.squads.map(q=>[q.s,q.f,q.mor|0,q.us.length]))"))
        E("()=>{ G.st='menu'; hud.hidden=true; }")
    print([e for e in pg.errs if 'deprecated' not in e][:5]); b.close()
L=[Image.open(f).convert('RGB') for f in S]; n=6 if W<H else 2; k=330/W if W<H else 900/W; L=[i.resize((int(i.width*k),int(i.height*k)),Image.LANCZOS) for i in L]; w,h=L[0].size; o=Image.new('RGB',(n*(w+4),((len(L)+n-1)//n)*(h+4)))
for i,a in enumerate(L): o.paste(a,(i%n*(w+4),i//n*(h+4)))
o.save('/tmp/x.jpg',quality=88); print(o.size)
