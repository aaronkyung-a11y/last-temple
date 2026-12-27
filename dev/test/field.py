# field.py a b 지도 분위기 시간 x z d 폭 높이 out [안개]
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
a,b_,mp,mood,T,x,z,d,W,H,out=sys.argv[1:12]; fog=len(sys.argv)>12
with sync_playwright() as p:
    b,c,pg=open_page(p,int(W),int(H),1.5,url=''); pg.goto(f'http://127.0.0.1:{PORT}/test/field.html'); time.sleep(.5)
    r=pg.evaluate('''async([a,b,mp,mood,T,x,z,d,fog])=>{ const t0=performance.now(); window.vw=new View(document.getElementById('c')); const B=window.B=new Battle({map:mp,seed:7,sides:[{f:a,ai:'normal'},{f:b,ai:'normal'}]}); if(!fog) B.demo=1; else B.sides[0].ai={...B.sides[0].ai}; await vw.fetch(B); const t1=performance.now(); vw.load(B,mood); while(B.t<T){ B.step(.05); if(B.t<T-1.2) B.ev.length=0; if(fog&&(B.t*20|0)%5===0) B.seeFor(B.sides[0]); } Object.assign(vw.c,{x,z,d}); for(const e of B.ev) vw.event(e); B.ev.length=0; vw.fogUp(1); for(let i=0;i<8;i++){ B.step(.033); for(const e of B.ev) vw.event(e); B.ev.length=0; vw.render(.033,{sel:new Set(B.units.filter(u=>u.hero&&u.side===0))}); } const i=vw.r.info.render; return [Math.round(t1-t0)+'ms 읽기', B.units.length+'개', i.calls+' 호출 '+i.triangles+' 삼각형', B.over?'끝':B.t.toFixed(0)]; }''',[a,b_,mp,mood,float(T),float(x),float(z),float(d),fog])
    print(r); pg.screenshot(path=out); print([e for e in pg.errs if 'deprecated' not in e][:6]); b.close()
