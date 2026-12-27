# 한 번 눌렀을 때 뜨는 작은 설명 점검: tip.py W H 신
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
W,H,god=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; S=[]; ok=0; bad=[]
def ck(n,c):
    global ok
    if c: ok+=1
    else: bad.append(n); print('X',n)
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1.5,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(6); E=pg.evaluate
    def shot(n): f=f'/tmp/tip_{god}_{W}_{len(S)}.png'; pg.screenshot(path=f); S.append(f)
    def tip(): return E("(()=>{const e=document.querySelector('#tip');if(e.hidden)return null;const r=e.getBoundingClientRect();return {t:e.innerText,x:r.left,y:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}})()")
    def tap(q): r=E("q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}",q); pg.touchscreen.tap(*r); time.sleep(.3)
    def card(i): k=E("id=>{HUD.up(1);return HUD.cards.findIndex(c=>c.id===id)}",i); tap(f'#cmd .cb[data-i="{k}"]')
    def inside(n,t): ck(f'{n} 화면 안 {t}', t and t['x']>=0 and t['y']>=0 and t['r']<=W and t['b']<=H)
    foe='poseidon' if god!='poseidon' else 'athena'
    E("SET.cut=0; SET.tut=0; G.sk={a:'%s',b:'%s',m:'plain',d:'easy',h:0}; showSkirmish()"%(god,foe)); time.sleep(.3); pg.tap('[data-a="go"]'); pg.wait_for_function("G.st==='battle'",timeout=90000); E("SET.q='low'; G.qi=3; G.setQi(); vw.setQuality(.4,false)"); time.sleep(.8)
    # 아직 못 쓰는 기적
    tap('#pws [data-i="1"]'); t=tip(); ck('잠긴 기적도 설명',t and '2단계' in t['t']); inside('잠긴 기적',t); ck('겨누지 않음',not E("!!G.aim")); shot('lock'); time.sleep(3.4); ck('저절로 사라짐',tip() is None)
    E("""()=>{ const B=G.B,S=B.sides[0]; S.gold=9000; S.faith=900; S.tier=3; const T=B.temples[0]; const pl=(k,dx,dz)=>{ for(let r=0;r<14;r++) for(let a=0;a<16;a++){ const [ci,cj]=B.snap(k,T.x+dx+Math.cos(a)*r,T.z+dz+Math.sin(a)*r); if(!B.spot(0,k,ci,cj)){ const u=B.mkBld(k,0,ci,cj,1); B.recost(); return u; } } }; window.K={}; for(const [k,x,z] of [['barracks',-13,-8],['altar',13,-8],['forge',13,4],['beast',-15,4]]) K[k]=pl(k,x,z); for(let i=0;i<5;i++) B.mk(S.F.units[0],0,T.x-5+i*2,T.z-10); window.HR=B.addHero(S,S.order[0],T.x,T.z-12); B.tally(); B.step(.05); vw.fogUp(1); G.look({x:T.x,z:T.z-10}); HUD.up(1); }"""); time.sleep(.6)
    for i in range(3):
        tap(f'#pws [data-i="{i}"]'); t=tip(); inside(f'기적{i}',t); ck('겨눔',E("G.aim&&G.aim.i")==i); r=E("i=>{const r=document.querySelector(`#pws [data-i=\"${i}\"]`).getBoundingClientRect();return r.left}",i); ck('단추를 안 가림',t['r']<=r); print(t['t'].replace('\n',' / '), round(t['w']),'x',round(t['h']))
        if i<2: shot('p')
    time.sleep(3); ck('겨누는 동안 남아 있음',tip()); tap('#cmd .cb[data-i="0"]'); time.sleep(.2); ck('취소하면 사라짐',tip() is None)
    tap('#pws [data-i="0"]'); q=E("(()=>{const v=vw.project(HR.x,1,HR.z);return [v[0],v[1]]})()"); pg.touchscreen.tap(*q); time.sleep(.4); ck('내리면 사라짐',tip() is None); ck('기적이 내렸다',E("G.B.sides[0].pcd[0]")>0)
    tap('#pws [data-i="0"]'); t=tip(); ck('쉬는 중 안내',t and '초 뒤에' in t['t']); 
    # 병사·건물·영웅·기술
    for key in ['barracks','beast','altar','forge']:
        E("k=>{G.pick([K[k]]);G.rep=0;}",key); ids=E("HUD.cards.filter(c=>c.tip).map(c=>c.id)"); ck(key+' 단추에 설명',len(ids)>0)
        for i in ids: E("k=>{G.pick([K[k]])}",key); card(i); t=tip(); inside(i,t); print(t and t['t'].replace('\n',' / '))
        if key in('barracks','altar'): shot(key)
        tap('#inf .tx'); t=tip(); ck(key+' 이름 누르기',t); print('  이름:',t and t['t'].replace('\n',' / '))
    E("()=>{HR.lv=6;HR.sk=[1,1,1];HR.pts=0;HR.scd=[0,0,0];G.pick([HR]);G.look(HR)}"); time.sleep(.3)
    for i in E("HEROES[HR.hero].s"): card(i); t=tip(); inside(i,t); print(t['t'].replace('\n',' / ')); time.sleep(.2)
    shot('sk'); tap('#inf .tx'); inside('영웅 이름',tip())
    E("()=>{G.pick(G.B.workers(0).slice(0,1)); G.menu=1; HUD.up(1);}"); 
    for i in ['barracks','beast','uniq']: E("()=>{G.placeEnd(); G.pick(G.B.workers(0).slice(0,1)); G.menu=1; HUD.up(1);}"); card(i); t=tip(); inside(i,t); print(t['t'].replace('\n',' / '))
    shot('bld'); E("G.placeEnd()")
    E("()=>{const u=G.B.units.find(u=>u.camp&&!u.dead); G.look(u); G.B.visible=()=>true; G.pick([u]);}"); time.sleep(.5); tap('#inf .tx'); t=tip(); inside('괴물',t); print(t['t'].replace('\n',' / ')); shot('mon')
    print('통과',ok,'실패',bad); print([e for e in pg.errs if 'deprecated' not in e][:6]); b.close()
from PIL import Image
L=[Image.open(f).convert('RGB') for f in S]; n=4 if H>W else 2; k=(420 if H>W else 800)/L[0].width; L=[i.resize((int(i.width*k),int(i.height*k))) for i in L]; w,h=L[0].size; o=Image.new('RGB',(n*(w+8),((len(L)+n-1)//n)*(h+8)))
for i,a in enumerate(L): o.paste(a,(i%n*(w+8),i//n*(h+8)))
o.save(f'/tmp/tip_{god}_{W}.png')
