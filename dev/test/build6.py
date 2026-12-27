# v0.6 점검: 아무것도 안 고르고 짓기, 짓다가 다른 곳 누르기, 대형 단추, 새 병사 훈련
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
W,H,god=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; S=[]; ok=0; bad=[]
def ck(n,c):
    global ok
    if c: ok+=1
    else: bad.append(n); print('X',n)
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1.5,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(6); E=pg.evaluate
    def shot(): f=f'/tmp/b6_{len(S)}.png'; pg.screenshot(path=f,timeout=90000); S.append(f)
    def tap(q): r=E("q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}",q); pg.touchscreen.tap(*r); time.sleep(.35)
    def card(i): k=E("id=>{HUD.up(1);return HUD.cards.findIndex(c=>c.id===id)}",i); ck('단추 '+i,k>=0); tap(f'#cmd .cb[data-i="{k}"]') if k>=0 else None
    def ff(s): E("s=>{ for(let t=0;t<s&&!G.B.over;t+=.05){ G.B.step(.05); if(G.B.ev.length>200) G.B.ev.length=100; } G.events(); vw.fogUp(1); HUD.up(1); }",s); time.sleep(.3)
    E("SET.cut=0; SET.tut=99; G.sk={a:'%s',b:'hades',m:'plain',d:'easy',h:0}; showSkirmish()"%god if god!='hades' else "SET.cut=0; SET.tut=99; G.sk={a:'hades',b:'athena',m:'plain',d:'easy',h:0}; showSkirmish()"); time.sleep(.3); pg.tap('[data-a="go"]'); pg.wait_for_function("G.st==='battle'",timeout=120000); E("SET.q='low'; G.qi=3; G.setQi(); vw.setQuality(.5,false)"); time.sleep(.8); shot()
    E("G.B.sides[0].gold=2000;G.B.sides[0].faith=300")
    card('bd'); shot(); card('barracks'); ck('자리 잡기',E("!!G.place")); shot(); card('ok'); ck('일꾼 한 명이 간다',E("G.B.workers(0).filter(u=>u.ord&&u.ord.k==='build').length")==1); ck('고르기 풀림',E("G.sel.length")==0)
    card('bd'); card('house'); card('ok'); ck('둘째 일꾼이 간다',E("G.B.workers(0).filter(u=>u.ord&&u.ord.k==='build').length")==2)
    ff(9); E("()=>{const w=G.B.workers(0).find(u=>u.ord&&u.ord.k==='build'&&u.ord.u); G.B.cmd([w],{k:'smart',x:w.x+5,z:w.z}); window.BB=G.B.blds(0).find(b=>b.prog<1); G.pick([BB]); G.look(BB);}"); time.sleep(.3); shot(); ff(40); ck('끝까지 짓는다',E("G.B.blds(0).every(b=>b.prog>=1)")); ck('병영',E("G.B.has(0,'barracks')"))
    E("()=>{const S=G.B.sides[0];S.tier=2;S.popX=60;G.B.tally();const b=G.B.blds(0,'barracks')[0];G.pick([b]);G.look(b);}"); time.sleep(.4); shot(); ids=E("G.B.sides[0].F.units.filter(t=>UNITS[t].at==='barracks')"); 
    for i in ids: E("S=>{G.B.sides[0].gold=2000;G.B.sides[0].faith=300;}",0); card(i)
    shot(); inf=E("G.B.sides[0].F.units[0]"); card(inf); ff(70); ck('새 병사가 나온다',E("ids=>ids.every(t=>G.B.units.some(u=>u.type===t&&u.side===0))",ids))
    E("()=>{const B=G.B,S=B.sides[0],T=B.temples[0]; for(let i=0;i<9;i++)B.mk(S.F.units[0],0,T.x-6+i*1.4,T.z-14); B.tally();}"); ff(3); ck('저절로 대형',E("G.B.squads.some(q=>q.s===0&&q.f===G.B.sides[0].F.form)")); tap('#gps [data-g="all"]'); E("G.look(G.sel[0])"); time.sleep(.4); shot(); card('fm'); ck('대형 끄기',E("G.B.sides[0].form")==0); ff(1); ck('흩어짐',E("G.B.squads.filter(q=>q.s===0).length")==0); card('fm'); shot(); ck('대형 켜기',E("G.B.sides[0].form")==1); ff(1.5); ck('다시 짬',E("G.B.squads.some(q=>q.s===0)")); shot()
    print('통과',ok,'실패',bad); print([e for e in pg.errs if 'deprecated' not in e][:6]); b.close()
from PIL import Image
L=[Image.open(f).convert('RGB') for f in S]; n=5 if H>W else 3; k=(380 if H>W else 640)/L[0].width; L=[i.resize((int(i.width*k),int(i.height*k))) for i in L]; w,h=L[0].size; o=Image.new('RGB',(n*(w+6),((len(L)+n-1)//n)*(h+6)))
for i,a in enumerate(L): o.paste(a,(i%n*(w+6),i//n*(h+6)))
o.save('/tmp/b6.png'); print(o.size)
