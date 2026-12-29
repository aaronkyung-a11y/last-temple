# 짧은 말(이름, 설명 한 토막)이 두 줄로 넘어가는 곳을 모든 화면에서 찾는다: python3 test/wrap.py 360 740
from shot import *
W,H=int(sys.argv[1]),int(sys.argv[2])
JS=r"""(tag)=>{ const o=[]; const vis=e=>{const r=e.getBoundingClientRect();return r.width&&r.height}; for(const e of document.querySelectorAll('#app *')){ if(!vis(e)||e.closest('svg')) continue; const t=[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()); if(t.length!==1) continue; const s=t[0].textContent.trim(); if(e.id==='skd'||e.closest('#skd')) continue; if(s.length>24||s.length<2||/[.다요!?]$/.test(s)) continue; const g=document.createRange(); g.selectNodeContents(t[0]); const L=[]; for(const r of g.getClientRects()) if(!L.some(y=>Math.abs(y-r.top)<5)) L.push(r.top); if(L.length>1) o.push(tag+' <'+e.tagName.toLowerCase()+(e.className?'.'+e.className:'')+'> '+s); } return [...new Set(o)]; }"""
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(5); E=pg.evaluate; out=[]
    def see(tag,js,w=.12):
        try: E("async()=>{"+js+"}"); time.sleep(w); out.extend(E(JS,tag))
        except Exception as x: print('!!',tag,str(x)[:160])
    E("()=>{SET.snd=0;AU.on=0;SET.cut=0;SET.tut=99}")
    see('타이틀','TIT.open()'); see('이야기 고르기','showGods()'); see('한 판','showSkirmish()'); see('하는 법','showHelp(showTitle)'); see('친구','NETUI.open()',1)
    for i in range(E("HUNTS.length")): see(f'사냥{i}',f'HUNTUI.open({i})',.05)
    see('지키기','HOLDUI.open()'); see('시련','TR.open()'); see('오늘의 시련','TR.day()'); see('닫기','closeMod()'); see('별자리','TR.stars()'); see('닫기','closeMod()')
    for k in E("THEROES"): see('영웅 고르기 '+k,f"HPICK.open({{title:'첫째 영웅',sel:'{k}',back:showTitle,cb(){{}}}})",.03); see('시련 영웅 '+k,f"TR.heroes({{tier:0}},'{k}')",.03)
    for f in E("[...FKEYS,'olymp'].filter(f=>STORY[f])"):
        E(f"()=>{{ World.start&&World.start('{f}','easy'); }}")
        see(f'지도 {f}',f"World.W.f='{f}';showStory()",.3); see(f'영웅 {f}','showHeroes()',.1); see(f'강화 {f}','showUps()',.1)
        for i in range(E(f"STORY['{f}'].ch.length")):
            see(f'지도 {f} {i+1}장',f"World.step_=World.step_||World.step;World.step=()=>{i};showStory({i})",.03)
            see(f'여는 화면 {f} {i+1}장',f"const c=TALE.cfg?TALE.cfg('{f}',{i}):null;if(c&&TALE.loading){{page(TALE.loading(c))}}",.03)
        E("()=>{World.step=World.step_}")
        for i in range(E(f"STORY['{f}'].ch.length")):
            for q in ('pre','post'):
                n=E(f"(STORY['{f}'].ch[{i}].{q}||[]).length")
                if n:
                    E(f"()=>TALK.play(STORY['{f}'].ch[{i}].{q},()=>{{}})")
                    for j in range(n): out.extend(E(JS,f'대화 {f} {i+1}장')); E("()=>{TALK.i++; if(TALK.i<TALK.L.length) TALK.draw()}")
    print(W,H,len(set(out))); [print('  ',x) for x in dict.fromkeys(out)]; print([e for e in pg.errs if 'deprecated' not in e][:6]); b.close()
