# 손짓 점검: 네모 고르기·부대 지정·집결지·미리보기 끌기·기적·순찰·후퇴·반복 훈련·설명·되살리기·신전 빼앗기
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
S=[]; ok=0; bad=[]
def ck(n,c):
    global ok
    if c: ok+=1
    else: bad.append(n); print('X',n)
with sync_playwright() as p:
    b,c,pg=open_page(p,390,844,1,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(6.6); E=pg.evaluate; M=pg.mouse
    def shot(): f=f'/tmp/h_{len(S)}.png'; pg.screenshot(path=f); S.append(f)
    def ff(s): E("s=>{ for(let t=0;t<s&&!G.B.over;t+=.05){ G.B.step(.05); if(G.B.ev.length>200) G.B.ev.length=100; } G.events(); vw.fogUp(1); HUD.up(1); }",s); time.sleep(.3)
    def card(i,hold=0):
        r=E("id=>{ HUD.up(1); const k=HUD.cards.findIndex(c=>c.id===id); if(k<0) return null; const q=document.querySelectorAll('#cmd .cb')[k].getBoundingClientRect(); return [q.x+q.width/2,q.y+q.height/2]; }",i)
        if not r: print('단추 없음',i,E("HUD.cards.map(c=>c.id)")); return
        if hold: M.move(*r); M.down(); time.sleep(.7); return
        pg.touchscreen.tap(*r); time.sleep(.35)
    def wp(js): return E("()=>{ const u=%s; G.look(u); vw.look(0); vw.cam.updateMatrixWorld(); const h=u.still?1:vw.tall(u)*.45; const v=vw.project(u.x,vw.hAt(u.x,u.z)+h+(u.still?1:0),u.z+(u.still?u.n*.6:0)); return [v[0],v[1]]; }"%js)
    def el(q): r=E("q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}",q); return r
    E("SET.cut=0; SET.tut=99; G.sk={a:'athena',b:'poseidon',m:'plain',d:'easy',h:0}; showSkirmish()"); pg.tap('[data-a="go"]'); pg.wait_for_function("G.st==='battle'",timeout=90000); E("SET.q='low'; G.qi=3; G.setQi(); vw.setQuality(.4,false)"); time.sleep(.6); print('초당 틀',E("new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t>2000?r(n/2):requestAnimationFrame(f)};f()})"))
    E("""()=>{ const B=G.B,S=B.sides[0]; S.gold=5000; S.faith=280; S.tier=2; const T=B.temples[0]; const pl=(k,dx,dz)=>{ for(let r=0;r<12;r++) for(let a=0;a<16;a++){ const [ci,cj]=B.snap(k,T.x+dx+Math.cos(a)*r,T.z+dz+Math.sin(a)*r); if(!B.spot(0,k,ci,cj)){ const u=B.mkBld(k,0,ci,cj,1); B.recost(); return u; } } }; window.K={}; for(const [k,x,z] of [['barracks',-13,-8],['altar',13,-8],['forge',13,4],['house',-15,4],['house',-15,9]]) K[k]=pl(k,x,z); for(let i=0;i<6;i++) B.mk('hoplite',0,T.x-5+i*2,T.z-10); B.addHero(S,'perseus',T.x,T.z-12); B.tally(); B.step(.05); vw.fogUp(1); G.look({x:T.x,z:T.z-10}); }"""); time.sleep(.8)
    # 네모 고르기 (꾹 눌러 끌기)
    a=E("(()=>{const L=G.B.army(0).map(u=>vw.project(u.x,vw.uy(u)+1,u.z)); return [Math.min(...L.map(v=>v[0]))-26,Math.min(...L.map(v=>v[1]))-34,Math.max(...L.map(v=>v[0]))+26,Math.max(...L.map(v=>v[1]))+26]})()"); a[0]=max(4,a[0]); M.move(a[0],a[1]); M.down(); time.sleep(.6); M.move((a[0]+a[2])/2,(a[1]+a[3])/2,steps=3); M.move(a[2],a[3],steps=3); shot(); M.up(); time.sleep(.4); n=E("G.sel.length"); ck(f'네모로 일곱 고르기 {n}',n==7)
    g=el('#gps [data-g="0"]'); M.move(*g); M.down(); time.sleep(.7); M.up(); time.sleep(.3); ck('1번 부대 지정',E("G.grp[0].length")==n)
    pg.tap('#inf [data-k="x"]'); time.sleep(.3); ck('고르기 풀기',E("G.sel.length")==0); pg.tap('#gps [data-g="0"]'); time.sleep(.3); ck('1번 부대 부르기',E("G.sel.length")==n)
    # 땅 누르면 나아간다
    q=E("(()=>{const v=vw.project(G.B.temples[0].x+2,1,G.B.temples[0].z-20);return [v[0],v[1]]})()"); pg.touchscreen.tap(*q); time.sleep(.3); ck('나아가기',E("G.sel.every(u=>u.ord&&u.ord.k==='amove')")); card('mv'); ck('후퇴 겨누기',E("G.aim&&G.aim.k==='move'")); q=E("(()=>{const v=vw.project(G.B.temples[0].x,1,G.B.temples[0].z-9);return [v[0],v[1]]})()"); pg.touchscreen.tap(*q); time.sleep(.3); ck('후퇴',E("G.sel.every(u=>u.ord&&u.ord.k==='move')")); card('hd'); ck('사수',E("G.sel.every(u=>u.ord&&u.ord.k==='hold')")); ck('영웅이 있으면 대형 단추',E("HUD.cards.some(c=>c.id==='fm')&&!HUD.cards.some(c=>c.id==='pt')")); E("G.pick(G.sel.filter(u=>!u.hero))"); time.sleep(.2); card('pt'); pg.touchscreen.tap(q[0]+40,q[1]-60); time.sleep(.3); ck('순찰',E("G.sel.every(u=>u.ord&&u.ord.k==='patrol')")); card('st'); ck('멈춤',E("G.sel.every(u=>!u.ord)")); E("G.pick(G.B.army(0))"); time.sleep(.2)
    card('harpe',1); shot(); ck('설명 보임',E("!document.querySelector('#desc').hidden")); M.up(); time.sleep(.2); ck('설명 닫힘',E("document.querySelector('#desc').hidden"))
    # 병영: 집결지·반복
    q=wp("K.barracks"); pg.touchscreen.tap(*q); time.sleep(.4); ck('병영 고르기',E("G.sel[0]===K.barracks")); card('rep'); card('toxotes'); ck('계속 훈련',E("K.barracks.rep")=='toxotes'); q=E("(()=>{const v=vw.project(G.B.temples[0].x-12,1,G.B.temples[0].z-19);return [v[0],v[1]]})()"); pg.touchscreen.tap(*q); time.sleep(.3); ck('집결지',E("!!K.barracks.rally")); ff(30); ck('훈련됨',E("G.B.army(0).filter(u=>u.type==='toxotes').length")>=2); shot()
    # 강화·단계
    q=wp("K.forge"); pg.touchscreen.tap(*q); time.sleep(.4); card('atk'); ck('강화',E("K.forge.q.length")==1); q=wp("G.B.temples[0].u"); pg.touchscreen.tap(*q); time.sleep(.4); card('p+'); card('p+'); ck('기도 둘',E("G.B.temples[0].u.pray.length")==2); card('tier'); ck('단계 올리기',E("G.B.sides[0].upT")==1); shot()
    # 건물 미리보기 끌기
    q=wp("G.B.workers(0).find(u=>u.ord&&u.ord.k==='gather')"); pg.touchscreen.tap(*q); time.sleep(.4); ck('일꾼 고르기',E("G.sel[0]&&G.sel[0].kind==='wrk'")); card('bd'); shot(); card('tower'); ck('미리보기',E("!!G.place")); E("G.cam(G.B.temples[0].x,G.B.temples[0].z-10)"); E("G.placeAt(G.B.temples[0].x+4,G.B.temples[0].z-12)"); time.sleep(.4); g=E("(()=>{const p=G.place.at,v=vw.project(p.x,1,p.z);return [v[0],v[1],p.ci,p.cj]})()"); M.move(g[0],g[1]); M.down(); M.move(g[0]-30,g[1]-20,steps=4); M.move(g[0]-70,g[1]-30,steps=5); M.up(); time.sleep(.3); h=E("[G.place.at.ci,G.place.at.cj,G.place.at.why]"); ck(f'미리보기 끌기 {g[2:]}→{h}',h[:2]!=g[2:]); shot(); 
    if h[2]: E("()=>{const T=G.B.temples[0]; for(let r=10;r<20;r++) for(let a=0;a<20;a++){ G.placeAt(T.x+Math.cos(a)*r,T.z+Math.sin(a)*r); if(!G.place.at.why) return; } }")
    card('ok'); ck('짓기 명령',E("G.B.workers(0).some(u=>u.ord&&u.ord.k==='build')")); ff(26); ck('망루 완성',E("G.B.has(0,'tower')"))
    # 기적
    E("G.look(G.B.sides[0].heroes[0])"); time.sleep(.3); pg.tap('#pws [data-i="0"]'); time.sleep(.3); ck('기적 겨누기',E("G.aim&&G.aim.k==='pow'")); f=E("G.B.sides[0].faith"); q=E("(()=>{const h=G.B.sides[0].heroes[0],v=vw.project(h.x,1,h.z);return [v[0],v[1]]})()"); pg.touchscreen.tap(*q); time.sleep(.4); ck('기적',E("G.B.sides[0].pcd[0]>0 && G.B.sides[0].faith")<f); shot()
    # 두 번 누르기
    q=wp("G.B.army(0).find(u=>u.type==='toxotes')"); E("q=>{const cv=document.getElementById('cv'); cv.setPointerCapture=()=>{}; for(const t of ['pointerdown','pointerup','pointerdown','pointerup'])cv.dispatchEvent(new PointerEvent(t,{pointerId:77,clientX:q[0],clientY:q[1],bubbles:true}));}",list(q)); time.sleep(.4); ck('두 번 눌러 모두',E("G.sel.length>1&&G.sel.every(u=>u.type===G.sel[0].type)"))
    # 화면 끌기·작은 지도
    x0=E("[vw.c.x,vw.c.z]"); M.move(200,400); M.down(); M.move(180,360,steps=3); M.move(140,300,steps=4); M.up(); ck('화면 끌기',E("[vw.c.x,vw.c.z]")!=x0); q=el('#mini'); pg.touchscreen.tap(q[0],q[1]-40); time.sleep(.2); ck('작은 지도',E("vw.c.z")<20)
    # 신전 빼앗기
    pg.tap('#gps [data-g="all"]'); time.sleep(.3); q=wp("G.B.temples[2].u"); pg.touchscreen.tap(*q); time.sleep(.3)
    for i in range(6):
        ff(12)
        if E("G.B.temples[2].owner")==0: break
    print('빼앗는 데',(i+1)*12,'초 안팎'); ck('빈 신전 차지',E("G.B.temples[2].owner")==0); E("G.look(G.B.temples[2])"); time.sleep(1); shot()
    # 영웅 죽음과 되살리기
    E("()=>{const h=G.B.sides[0].heroes[0]; G.B.kill(h,null); }"); ff(4); pg.tap('#hrs .hb'); time.sleep(.4); ck('제단으로',E("G.sel[0]&&G.sel[0].bld==='altar'")); card('perseus'); ff(20); ck('되살림',E("!G.B.sides[0].heroes[0].dead"))
    # 끝까지
    E("()=>{ const B=G.B; for(const T of B.temples) if(T.owner!==0) B.flip(T,0); G.events(); }"); ck('승리 판정',E("G.B.over&&G.B.over.win")==0); E("G.endT=.01"); time.sleep(2.5); ck('결과 창',E("!document.querySelector('#mod').hidden")); shot()
    print('통과',ok,'실패',bad); print([e for e in pg.errs if 'deprecated' not in e][:8]); b.close()
from PIL import Image
L=[Image.open(f).convert('RGB') for f in S]; n=5; w,h=L[0].size; o=Image.new('RGB',(n*(w+8),((len(L)+n-1)//n)*(h+8)))
for i,a in enumerate(L): o.paste(a,(i%n*(w+8),i//n*(h+8)))
o.thumbnail((2000,2000)); o.save('/tmp/h.png'); print(o.size)
