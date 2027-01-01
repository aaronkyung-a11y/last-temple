# 둘 다 기지를 짓는 큰 싸움을 컴퓨터끼리 끝까지 돌려 화면 오류를 본다: F=신 python3 test/autob.py W H 장번호
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
F=os.environ.get('F','athena'); W,H,ch=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); S=[]
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1,url=''); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:300])); pg.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' else None); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(6); E=pg.evaluate
    def shot(): f=f'/tmp/ab_{F}{ch}_{len(S)}.png'; pg.screenshot(path=f,timeout=120000); S.append(f)
    E("i=>{ SET.snd=0; AU.on=0; SET.q='low'; SET.spd=2; World.start('%s','easy'); World.W.st['%s']=i; World.save(); G.lastPick='a'; startCh(i,1); }"%(F,F),ch-1); pg.wait_for_function("G.st==='battle'",timeout=120000); time.sleep(1); shot()
    E("()=>{ const S=G.B.sides[0]; S.ai=DIFF.normal; S.auto=1; S.autoWork=true; }"); t0=time.time(); last=0; cuts=set()
    while time.time()-t0<int(os.environ.get('LIM','400')):
        st=E("()=>({s:G.st,t:G.B&&G.B.t,cut:CUT.on?document.querySelector('.nm2 b')?.textContent:'',talk:!!document.querySelector('#talk'),c:(()=>{const a=G.B.army(0);if(!a.length)return 0;const m=a[a.length>>1];vw.c.x=m.x;vw.c.z=m.z;return 1})()})")
        if st['s']!='battle': break
        if st['talk']: shot(); pg.tap('.skip'); continue
        if st['cut'] and st['cut'] not in cuts: cuts.add(st['cut']); time.sleep(.6); shot()
        if st['t']-last>45: last=st['t']; shot()
        time.sleep(.5)
    time.sleep(1.5); shot(); print(F,ch,'걸린',round(time.time()-t0),E("[G.st,G.B&&G.B.t.toFixed(0),G.B&&G.B.over&&G.B.over.win,G.B&&G.B.st.now().map(g=>g.t).join()]"),'컷인',cuts,'오류',er[:4])
from PIL import Image
L=[Image.open(f).convert('RGB') for f in S][:12]; w=260; L=[i.resize((w,int(i.height*w/i.width)),Image.LANCZOS) for i in L]; o=Image.new('RGB',(6*(w+4),((len(L)+5)//6)*(L[0].height+4)))
for i,a in enumerate(L): o.paste(a,(i%6*(w+4),i//6*(L[0].height+4)))
o.save(f'/tmp/ab_{F}{ch}.png')
