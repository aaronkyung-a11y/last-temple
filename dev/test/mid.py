# mid.py W H tag 진영 상대 지도 분위기 초... : 사람 쪽도 AI가 몰게 해 두고 중간 장면을 찍는다
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
W,H=int(sys.argv[1]),int(sys.argv[2]); tag,a,b_,mp,mood=sys.argv[3:8]; ts=[float(x) for x in sys.argv[8:]]
with sync_playwright() as p:
    b,c,pg=open_page(p,W,H,1.5); pg.add_init_script("localStorage.setItem('temenos.set.v1',JSON.stringify({snd:1,q:'high',auto:1,spd:1,tip:{move:1,recruit:1,go:1,build:1,tier:1,power:1,four:1},diff:'normal'}))"); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(2)
    pg.evaluate("document.getElementById('logo')?.remove()"); pg.evaluate("([a,b,m,d])=>{G.battle({map:m,seed:5,mood:d,name:'시험',ctx:null,sides:[{f:a},{f:b,ai:'normal'}]})}",[a,b_,mp,mood]); time.sleep(2.5)
    pg.evaluate("()=>{const S=G.B.sides[0];S.ai=DIFF.hard;S.auto=true;G.loop0=G.loop;G.loop=()=>{};}"); time.sleep(.3)
    for i,t in enumerate(ts):
        r=pg.evaluate('''(t)=>{const B=G.B; const c0=performance.now(); let n=0; while(B.t<t&&!B.over){ B.step(1/30); n++; if(B.t<t-1.2) B.ev.length=0; else {U.t.value+=1/30; G.events(); tickT(1/30); for(const d of vw.decals) if(d.m.visible) d.t+=1/30; for(const p of vw.props){p.t+=1/30;p.fn&&p.fn(p.o,Math.min(1,p.t/p.T),p.t)}}} const L=B.leader(B.sides[0].squads[0]); if(L) G.cam(L.x,L.z+3); const c1=performance.now(); vw.render(1/60,{sel:new Set(G.squads())}); vw.render(1/60,{sel:new Set(G.squads())}); const c2=performance.now(); HUD.tagsUp(); HUD.up(1); HUD.mini(); G.arrow(); return {t:B.t|0,sim:((c1-c0)/Math.max(1,n)).toFixed(2),units:B.units.length,tris:vw.r.info.render.triangles,calls:vw.r.info.render.calls,over:B.over}; }''',t); print(r); pg.screenshot(path=f'/tmp/{tag}_{i}.png')
    print([e for e in pg.errs if 'deprecated' not in e][:6]); b.close()
