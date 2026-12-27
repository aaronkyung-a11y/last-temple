# 우리 편도 AI에게 맡겨 한참 흐른 뒤 화면을 본다: mid2.py 폭 높이 이름 내신 상대 시간들
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
W,H,tag,a,b_,mp=int(sys.argv[1]),int(sys.argv[2]),*sys.argv[3:7]; Ts=[float(x) for x in sys.argv[7].split(',')]
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1.2 if W*H>700000 else 2,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(6.6); E=pg.evaluate
    E("([a,b,m])=>{ G.sk={a,b,m,d:'normal',h:0}; showSkirmish(); }",[a,b_,mp]); pg.tap('[data-a="go"]'); pg.wait_for_function("G.st==='battle'",timeout=90000); E("G.B.sides[0].ai={...DIFF.normal}; G.tut=0; G.paused=1")
    for i,T in enumerate(Ts):
        r=E("""T=>{ const B=G.B; let n=0; while(B.t<T&&!B.over){ B.step(.05); if(B.ev.length>300) B.ev.length=0; if((n++)%6===0) B.seeFor(B.sides[0]); } // 싸움이 벌어질 때까지
          let g=0; const hot=()=>B.units.filter(u=>u.side===0&&!u.still&&u.kind!=='wrk'&&u.tgt&&u.atkT<1).length; while(hot()<5&&g++<1600&&!B.over){ B.step(.05); if(B.ev.length>300) B.ev.length=0; } B.seeFor(B.sides[0]); vw.fogUp(1);
          const L=B.units.filter(u=>u.side===0&&u.tgt&&!u.still&&u.kind!=='wrk'); const f=L.find(u=>u.hero)||L[0]||B.temples[0].u; G.look(f); vw.c.d=W_>H_?44:54; G.pick(B.army(0)); vw.render(0,{sel:new Set(G.sel)}); for(let i=0;i<14;i++){ B.step(.033); G.events(); vw.render(.033,{sel:new Set(G.sel)}); } HUD.up(1); HUD.mini(); return [B.t|0,B.units.length,vw.r.info.render.calls,vw.r.info.render.triangles,B.over&&B.over.win,L.length]; }""".replace('W_>H_',str(W>H).lower()),T); print(r); time.sleep(.5); pg.screenshot(path=f'/tmp/{tag}_{i}.png')
    print([e for e in pg.errs if 'deprecated' not in e][:8]); b.close()
from PIL import Image
L=[Image.open(f'/tmp/{tag}_{i}.png').convert('RGB') for i in range(len(Ts))]; o=Image.new('RGB',(sum(i.width+8 for i in L),L[0].height)) if H>W else Image.new('RGB',(L[0].width,sum(i.height+8 for i in L))); x=0
for i in L: o.paste(i,(x,0) if H>W else (0,x)); x+=(i.width if H>W else i.height)+8
o.thumbnail((2000,2000)); o.save(f'/tmp/{tag}.png'); print(o.size)
