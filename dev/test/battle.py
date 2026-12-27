import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
# battle.py 진영A 진영B 지도 분위기 초 x z 거리 이름 [w h]
a,b_,mp,mood,secs,x,z,d,name=sys.argv[1:10]; w,h=(int(sys.argv[10]),int(sys.argv[11])) if len(sys.argv)>10 else (390,780)
with sync_playwright() as p:
    b,c,pg=open_page(p,w,h,2); pg.goto(f'http://127.0.0.1:{PORT}/test/sheet.html'); time.sleep(1)
    r=pg.evaluate('''([a,b,mp,mood,secs,x,z,d])=>{ const t0=performance.now(); window.vw=new View(document.getElementById('c')); const B=window.B=new Battle({map:mp,seed:5,sides:[{f:a,ai:'normal'},{f:b,ai:'normal'}]}); const t1=performance.now(); vw.load(B,mood); vw.teams(); const t2=performance.now(); let n=0; while(B.t<secs-1.5&&!B.over){B.step(1/30);B.ev.length=0} for(let i=0;i<45;i++){B.step(1/30);U.t.value+=1/30;for(const e of B.ev)vw.event(e);B.ev.length=0;tickT(1/30);} vw.c.x=x;vw.c.z=z;vw.c.d=d; if(x==99){const h=B.sides[0].heroes[0];vw.c.x=h.x;vw.c.z=h.z-2;} const t3=performance.now(); vw.render(1/30,{sel:new Set([B.sides[0].squads[0]])}); const t4=performance.now(); return {ctor:t1-t0|0,load:t2-t1|0,first:t4-t3|0,calls:vw.r.info.render.calls,tris:vw.r.info.render.triangles,units:B.units.length,t:B.t}; }''',[a,b_,mp,mood,float(secs),float(x),float(z),float(d)])
    print(r); pg.screenshot(path=f'/tmp/b_{name}.png'); print('\n'.join(e for e in pg.errs if 'deprecated' not in e)[:1500]); b.close()
