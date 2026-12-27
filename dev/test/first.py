import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
with sync_playwright() as p:
    b,c,pg=open_page(p,390,760,1); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(3); pg.evaluate("vw.setQuality(.3);G.st='menu'")
    for x in pg.evaluate('''()=>{const o=[];for(const f of FKEYS){World.start(f,'normal');for(const s of SITES.filter(s=>World.canHit(s.id))){let w=0,T=0,cfg;for(let i=0;i<5;i++){cfg=World.battle(s.id);const B=new Battle(cfg);B.sides[0].ai={...DIFF.normal,str:1,inc:1,think:2.6,calm:110};B.sides[0].auto=true;while(!B.over&&B.t<900){B.step(1/20);B.ev.length=0}w+=B.over&&B.over.win===0?1:0;T+=B.t}o.push([f,s.id,cfg.map,'상대',cfg.sides[1].f,'x'+cfg.sides[1].pow.toFixed(2),'승',w+'/5',(T/5|0)+'초'])}}return o}'''): print(*x)
    print(pg.errs[1:4]); b.close()
