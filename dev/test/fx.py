import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *; from PIL import Image, ImageDraw; import io
which=sys.argv[1]
with sync_playwright() as p:
    b,c,pg=open_page(p,300,300,1); pg.goto(f'http://127.0.0.1:{PORT}/test/sheet.html'); time.sleep(1)
    names=pg.evaluate("(w)=>w==='m'?FKEYS.flatMap(f=>FACTIONS[f].powers.map(x=>[f,x,null])):FKEYS.flatMap(f=>FACTIONS[f].heroes.flatMap(h=>HEROES[h].s.map(s=>[f,s,h])))",which); ims=[]
    pg.evaluate("()=>{window.vw=new View(document.getElementById('c'));vw.c.d=34}")
    last=None
    for f,s,h in names:
        if last!=f: pg.evaluate("(f)=>{window.mkB=(f,h)=>{const o=f==='hades'?'athena':'hades';const F=FACTIONS[f];const B=window.B=new Battle({map:'plain',seed:5,sides:[{f,heroes:h?[h,...F.heroes.filter(x=>x!==h)]:F.heroes,lv:{[h]:9}},{f:o}]});return B}; const B=mkB(f); vw.load(B,'day'); vw.teams();}",f); last=f
        im=pg.evaluate('''([f,s,h])=>{ const old=vw.B, B=mkB(f,h); vw.B=B; vw.tv.forEach((v,i)=>v.t=B.temples[i]); vw.props.forEach(p=>vw.scene.remove(p.o)); vw.props=[]; vw.decals.forEach(d=>d.m.visible=false); for(let i=0;i<vw.PN;i++)vw.pa.a.array[i*4]=-99; TQ.length=0;
          for(const u of B.units) if(u.camp) u.dead=1; B.units=B.units.filter(u=>!u.dead); const H=B.sides[0].heroes[0]; H.x=0;H.z=26;H.a=Math.PI; B.sides[0].squads[0].m.forEach((u,i)=>{u.x=-2+i*2;u.z=28}); for(let i=0;i<9;i++){const u=B.mk(i%3?'hoplite':'shade',1,-4+(i%3)*3.4,20-(i/3|0)*2.4);u.max=u.hp=900;u.still=0;u.spd=0;u.a=0} B.sides[1].heroes[0].x=1;B.sides[1].heroes[0].z=18;B.sides[1].heroes[0].hp=B.sides[1].heroes[0].max=5000;
          B.t=0; B.hash(); B.ev.length=0; H.sk=[3,3,2]; let ok; if(h) ok=B.cast(H,HEROES[h].s.indexOf(s)); else {B.sides[0].tier=3;B.sides[0].faith=200; ok=B.power_(0,FACTIONS[f].powers.indexOf(s),0,s==='aegis'||s==='wisdom'||s==='spring'||s==='raise'||s==='victoria'?26:19)}
          const T={siren:1.2,horse:1.1,talaria:.86,bullrage:.7,starfall:1.5,ferry:.7,founding:.8,comet:1.02,dive:.6,gale:.5,hurl:.35,leadspear:.4,labors:.7,spears:1.6,spring:1.4,quake:.5,tsunami:.8,raise:.5,styx:2,tartarus:1.5,storm:1.3,victoria:.5,multishot:.25,seeds:.6,harpe:.3,labyrinth:.3,wolfrush:.4}[s]||.22; let t=0; while(t<T){B.step(1/30);U.t.value+=1/30;for(const e of B.ev)vw.event(e);B.ev.length=0;tickT(1/30);for(const d of vw.decals)if(d.m.visible){d.t+=1/30;d.m.material.uniforms.k.value=d.t/d.T;if(d.t>=d.T)d.m.visible=false}for(const p of vw.props){p.t+=1/30;if(p.t<p.T)p.fn&&p.fn(p.o,p.t/p.T,p.t);else vw.scene.remove(p.o)}vw.props=vw.props.filter(p=>p.t<p.T);t+=1/30} vw.c.x=0;vw.c.z=22;vw.shake=0;vw.frame=1;vw.render(1/60,{}); return ok; }''',[f,s,h])
        im_=Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=85))); ImageDraw.Draw(im_).text((6,6),f'{h or f}:{s} {"" if im else "FAIL"}',fill='yellow',stroke_width=2,stroke_fill='black'); ims.append(im_)
    print([e for e in pg.errs if 'deprecated' not in e][:6]); b.close()
n=6; R=(len(ims)+n-1)//n; o=Image.new('RGB',(n*300,R*300)); [o.paste(i,((k%n)*300,(k//n)*300)) for k,i in enumerate(ims)]; o.save(f'/tmp/fx_{which}.png'); print(o.size)
