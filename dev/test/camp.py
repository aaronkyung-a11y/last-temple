import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
with sync_playwright() as p:
    b,c,pg=open_page(p,390,760,1); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(3); pg.evaluate("vw.setQuality(.3)")
    # 원정을 규칙만으로 여러 번 끝까지: 전투는 양쪽 자동으로 진짜 돌린다
    r=pg.evaluate('''()=>{ const out=[]; G.st='menu'; for(const f of FKEYS){ World.start(f,'normal'); const W=World.W; let n=0, fights=0, wins=0, defs=0; const t0=performance.now();
      while(!W.done && n++<60 && performance.now()-t0<14000){ if(W.def){ defs++; const cfg=World.battle(W.def.id,1); const B=new Battle(cfg); B.sides[0].ai={...DIFF.normal,str:1,inc:1,think:1.4}; B.sides[0].auto=true; while(!B.over&&B.t<900){B.step(1/20);B.ev.length=0} const w=!!(B.over&&B.over.win===0); World.finish(B,cfg.ctx,w); fights++; wins+=w; }
        const T=SITES.filter(s=>World.canHit(s.id)).sort((a,b)=>(W.o[a.id].o?1:0)-(W.o[b.id].o?1:0)); if(T.length&&!W.done){ const cfg=World.battle(T[0].id); const B=new Battle(cfg); B.sides[0].ai={...DIFF.normal,str:1,inc:1,think:1.4}; B.sides[0].auto=true; while(!B.over&&B.t<900){B.step(1/20);B.ev.length=0} const w=!!(B.over&&B.over.win===0); World.finish(B,cfg.ctx,w); fights++; wins+=w; }
        for(const k in UPS){ const l=W.up[k]||0; if(l<5&&W.gold>UP_COST[l]){W.gold-=UP_COST[l];W.up[k]=l+1;} } if(!W.done){ showMap(); World.endTurn(); } }
      if(W.done) showEnd(); out.push([f,'턴',W.turn,'끝',W.done,'싸움',fights,'승',wins,'방어',defs,'신전',World.mine().length,'영웅',Object.values(W.h).map(h=>h.lv).join('/'),'유물',Object.values(W.h).map(h=>h.rel.length).join('/')+'+'+W.store.length,'공물',W.gold]); } return out; }''')
    for x in r: print(*x)
    # 화면 처리에 드는 시간 (그래픽 칩 제외)
    print(pg.evaluate('''()=>new Promise(res=>{ G.battle({map:'plain',seed:5,mood:'day',name:'t',ctx:null,sides:[{f:'athena'},{f:'hades',ai:'hard'}]}); setTimeout(()=>{ const B=G.B; B.sides[0].ai=DIFF.hard;B.sides[0].auto=true; while(B.t<150&&!B.over){B.step(1/30);B.ev.length=0} const L=B.leader(B.sides[0].squads[0])||B.temples[0]; G.follow=0; G.cam(L.x,L.z); const rr=vw.r.render; vw.r.render=()=>{}; const t0=performance.now(); for(let i=0;i<200;i++){ B.step(1/60); G.events(); vw.render(1/60,{sel:new Set(G.squads())}); HUD.tagsUp(); if(i%6===0)HUD.up(); if(i%12===0)HUD.mini(); } const t=(performance.now()-t0)/200; vw.r.render=rr; res({cpuMs:t.toFixed(2),units:B.units.length}); },1500); })'''))
    print([e for e in pg.errs if 'deprecated' not in e][:6]); b.close()
