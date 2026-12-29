# 싸움을 빨리 돌리며 언제 어떤 곡으로 바뀌는지 적는다. 끝에 모든 곡이 실제로 풀리고 소리가 나는지 본다
from shot import *
SC=[('한 판 아테나-하데스',"{map:'plain',seed:3,mood:'day',name:'x',ctx:null,sides:[{f:'athena',ai:'normal',heroes:FACTIONS.athena.heroes},{f:'hades',ai:'normal',heroes:FACTIONS.hades.heroes}]}",420),
 ('한 판 포세이돈-제우스',"{map:'isles',seed:4,mood:'day',name:'x',ctx:null,sides:[{f:'poseidon',ai:'normal',heroes:FACTIONS.poseidon.heroes},{f:'jupiter',ai:'normal',heroes:FACTIONS.jupiter.heroes}]}",420),
 ('트로이 5 정찰',"World.cfg('athena',4)",90),('트로이 9 목마',"World.cfg('athena',8)",150),('하데스 2 저승의 강',"World.cfg('hades',1)",120),('제우스 1 사자',"World.cfg('jupiter',0)",120),
 ('마지막 2 힘줄',"World.cfg('olymp',1)",90),('마지막 3 네 불',"World.cfg('olymp',2)",150),('마지막 5 티폰',"World.cfg('olymp',4)",60),('사냥 사자',"HUNT.cfg({b:0,d:'normal',T:[{h:'achilles',fk:'aaa'},{h:'theseus',fk:'aaa'}],seed:5})",60),('사냥 티폰',"HUNT.cfg({b:8,d:'normal',T:[{h:'achilles',fk:'aaa'},{h:'theseus',fk:'aaa'}],seed:5})",40)]
with sync_playwright() as p:
    b,c,pg=open_page(p,390,780,1,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(4); E=pg.evaluate; pg.mouse.click(200,300); time.sleep(3)
    print('첫 화면',E("[AU.ctx.state,AU.want,AU.cur&&AU.cur.k,Object.keys(AU.buf),Object.keys(AU.raw)]"))
    E("()=>{ SET.cut=0; SET.tut=99; World.start('athena','normal'); window.L=[]; window.T0=0; const m=AU.music.bind(AU); AU.music=k=>{ if(AU.want!==k){ L.push([G.B&&G.st==='battle'?+G.B.t.toFixed(0):0,k]); T0=G.B?G.B.t:0; } m(k); }; AU.played=()=>{ const q=AUDIO.meta[AU.want]; return q?(G.B.t-T0)/(q[1]-q[0]):0; }; }")
    for n,cfg,T in SC:
        E("()=>{L.length=0}"); E(f"()=>{{ G.battle({cfg}); }}"); pg.wait_for_function("G.st==='battle'",timeout=120000); E("()=>{G.paused=1}")
        for t in range(60,T+60,60): E("""t=>{ const B=G.B, st=B.st; let bt=0, k=0; while(B.t<t&&!B.over){ B.step(.05); B.ev.length=0; if(k++%10===0){ G.paused=0; MUS.t=B.t*1000-501; MUS.tick(B.t*1000); G.paused=1; } bt-=.05; if(st&&bt<=0){ bt=1.4; for(const h of B.sides[0].heroes)h.autoC=2; const g=st.now()[0],p=g&&g.at&&g.at(); if(p){ const I=st.mine().filter(u=>!u.tgt); if(I.length)B.cmd(I,{k:'amove',x:p[0],z:p[1]}); } } } }""",min(t,T))
        print(f'{n:14s}',E("[G.B.t|0, G.B.over?1:0, L.map(q=>q[0]+' '+q[1]).join('  ')]"),flush=True)
    E("()=>{ G.st='title'; const an=AU.ctx.createAnalyser(); an.fftSize=8192; AU.mg.connect(an); window.an=an; window.lv=()=>{ const d=new Float32Array(8192); an.getFloatTimeDomainData(d); return Math.sqrt(d.reduce((a,x)=>a+x*x,0)/8192); }; }")
    for k in E("Object.keys(AUDIO.meta).filter(k=>k!=='sfx')"):
        E("k=>AU.music(k)",k); time.sleep(4.2); print(f'{k:9s}',E("k=>[AU.cur.k===k, +AU.buf[k].duration.toFixed(2), AUDIO.meta[k][1], +lv().toFixed(3), Object.keys(AU.buf).join(',')]",k),flush=True)
    # 이음매: 되풀이 끝 바로 뒤에 붙여 둔 소리가 되풀이 처음과 같은지(1이면 같다), 이을 때 파형이 튀는 정도
    print('이음매',E('''async()=>{ const o={}; for(const k of Object.keys(AUDIO.meta).filter(k=>k!=='sfx')){ const b=await AU.ctx.decodeAudioData(AU.raw[k].slice(0)), d=b.getChannelData(0), r=b.sampleRate, [a,e]=AUDIO.meta[k], i=Math.round(a*r), j=Math.round(e*r), n=Math.round(.12*r); let xy=0,xx=0,yy=0,st=0; for(let q=0;q<n;q++){ const x=d[i+q],y=d[j+q]; xy+=x*y;xx+=x*x;yy+=y*y; st=Math.max(st,Math.abs(d[i+q+1]-d[i+q])); } o[k]=[+(xy/Math.sqrt(xx*yy+1e-12)).toFixed(3), +Math.abs(d[j]-d[i]).toFixed(3), +st.toFixed(3)]; } return o; }'''))
    print([e for e in pg.errs if 'deprecated' not in e][:6]); b.close()
