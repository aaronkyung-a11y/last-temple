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
        E("()=>{ G.st='menu'; hud.hidden=true; }")
    print([e for e in pg.errs if 'deprecated' not in e][:5]); b.close()
L=[Image.open(f).convert('RGB') for f in S]; n=6 if W<H else 2; k=330/W if W<H else 900/W; L=[i.resize((int(i.width*k),int(i.height*k)),Image.LANCZOS) for i in L]; w,h=L[0].size; o=Image.new('RGB',(n*(w+4),((len(L)+n-1)//n)*(h+4)))
for i,a in enumerate(L): o.paste(a,(i%n*(w+4),i//n*(h+4)))
o.save('/tmp/x.jpg',quality=88); print(o.size)
