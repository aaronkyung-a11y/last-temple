# 이기고 지는 흐름, 컷인: st3.py W H
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
W,H=int(sys.argv[1]),int(sys.argv[2]); S=[]; bad=[]
def ck(n,c):
    print('O' if c else 'X',n); 
    if not c: bad.append(n)
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1.5,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(6); E=pg.evaluate
    def shot(w=.5): time.sleep(w); f=f'/tmp/s3_{len(S)}.png'; pg.screenshot(path=f,timeout=120000); S.append(f)
    def tap(q): r=E("q=>{const e=document.querySelector(q);if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}",q); ck('단추 '+q,bool(r)); r and pg.touchscreen.tap(*r); time.sleep(.5)
    def wait(): pg.wait_for_function("G.st==='battle'",timeout=180000); E("G.qi=3; G.setQi(); SET.q='low'"); time.sleep(1)
    def res(): pg.wait_for_function("G.st==='result'",timeout=120000); time.sleep(.5)
    # 옛 기록 옮기기
    E("()=>{ localStorage.setItem('temenos.world.v1',JSON.stringify({f:'athena',diff:'normal',turn:5,gold:321,o:{},h:{perseus:{lv:4,xp:10,rel:['golden'],rk:[2,1,0]},odysseus:{lv:3,xp:5,rel:['sandals'],rk:[1,1,0]},diomedes:{lv:2,xp:0,rel:[],rk:[1,0,0]}},store:['lyre'],up:{inf:2},tut:1,won:3,lost:1})); World.W=null; World.load(); }")
    ck('옛 기록',E("World.W.v===2&&World.W.gold===321&&World.W.st.athena===1&&World.W.store.includes('golden')&&World.W.h.odysseus.lv===3&&World.W.up.inf===2")); E("showTitle()"); shot(1.2)
    E("SET.cut=1; SET.diff='easy'; World.W.diff='easy'; startCh(6,1)"); wait(); E("G.B.step(7)"); shot(.3)
    E("CUT.play('hector')"); shot(1.2); time.sleep(3); E("CUT.stop()"); E("G.pause()"); shot(.4); tap('[data-a="go"]')
    ck('결투: 다친 땅 누르면 그냥 이동',E("()=>{const h=G.B.sides[0].heroes[0]; G.sel=[]; G.tap(120,300); return h.ord&&h.ord.k==='move'}"))
    E("G.B.st.lose('아킬레우스가 쓰러졌다')"); res(); shot(1); ck('진 화면',E("!mod.hidden")); tap('[data-a="ok"]'); wait(); ck('바로 다시',E("G.B.st.o.id")=='troy7' and E("!G.B.over"));
    E("G.B.st.win()"); res(); shot(1); g0=E("World.W.gold"); st=E("World.W.st.athena"); tap('[data-a="ok"]'); shot(.8); ck('이야기 장면',E("!!document.querySelector('#talk')")); tap('.skip'); shot(1.2); ck('지도',E("!!document.querySelector('#map')")); print('금',g0,'장',st)
    E("World.W.st.athena=1; World.W.diff='easy'; World.save(); startCh(1,1)"); wait(); E("G.B.st.win()"); res(); ck('첫 승리에 다음 장이 열린다',E("World.W.st.athena")==2); tap('[data-a="ok"]'); tap('.skip'); shot(1); ck('다음 장 빛남',E("document.querySelector('.nd.nx').dataset.a")=='s:2')
    tap('[data-a="ups"]'); shot(.5); tap('[data-a="back"]'); tap('[data-a="df"]'); ck('난이도 바꾸기',E("World.W.diff")=='normal')
    print('실패',bad,[e for e in pg.errs if 'deprecated' not in e][:5]); b.close()
from PIL import Image
L=[Image.open(f).convert('RGB') for f in S]; n=5 if H>W else 3; k=(300 if H>W else 600)/L[0].width; L=[i.resize((int(i.width*k),int(i.height*k)),Image.LANCZOS) for i in L]; w,h=L[0].size; o=Image.new('RGB',(n*(w+6),((len(L)+n-1)//n)*(h+6)))
for i,a in enumerate(L): o.paste(a,(i%n*(w+6),i//n*(h+6)))
o.save('/tmp/s3.png'); print(o.size,len(S))
