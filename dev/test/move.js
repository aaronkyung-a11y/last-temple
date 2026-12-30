// 이동 명령을 받은 병사가 엉뚱한 쪽으로 가는지: node test/move.js [판 수] [모양]
const c=require('./story.js'),vm=require('vm');
const N=+process.argv[2]||10, ONLY=process.argv[3]||'';
const R=vm.runInContext(`(()=>{ const out=[]; const SH={ '한 덩어리':B=>[[0,0,16]], '앞뒤로 나뉨':B=>[[0,0,9],[1,0,9]], '셋으로 흩어짐':B=>[[0,0,6],[1,0,6],[0,1,6]] };
  const mapIds=Object.keys(MAPS); let seed=7; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  for(const name in SH){ if(${JSON.stringify(ONLY)}&&!name.includes(${JSON.stringify(ONLY)}))continue; let tot=0,back=0,side=0,long=0,wrong=0,far=0,late=0,worst=[],games=0;
    for(let g=0;g<${N};g++){ const map=mapIds[g%mapIds.length]; const B=new Battle({map,seed:g+1,blank:1,sides:[{f:['athena','jupiter','hades','poseidon'][g%4],heroes:[]},{f:'troy'in FACTIONS?'troy':'hades',heroes:[]}]}); B.units=B.units.filter(u=>u.still||u.side===0);for(const u of B.units)if(u.side!==0){u.inv=1;u.range=0}
      const pt=()=>{for(let i=0;i<300;i++){const x=rnd()*84-42,z=rnd()*130-65;if(B.ok(x,z)&&B.ok(x+3,z)&&B.ok(x-3,z)&&B.ok(x,z+3)&&B.ok(x,z-3))return[x,z]}return[0,0]};
      const A=pt(),C=[A]; const reachable=(p,q)=>B.field({x:q[0],z:q[1]})[B.cell(p[0],p[1])]<1e8; const pick=(d0,d1)=>{for(let i=0;i<400;i++){const p=pt(),d=hyp(p[0]-A[0],p[1]-A[1]);if(d>d0&&d<d1&&reachable(p,A))return p}return A}; const P2=pick(16,28),P3=pick(14,30),G=[A,P2,P3]; const us=[]; const F=B.sides[0].F.units;
      SH[name](B).forEach((q,i)=>{const p=G[i];for(let k=0;k<q[2];k++){const [x,z]=B.near(p[0]+(rnd()-.5)*7,p[1]+(rnd()-.5)*7);const u=B.mk(F[k%Math.min(4,F.length)],0,x,z);if(!B.ok(u.x,u.z))[u.x,u.z]=B.near(u.x,u.z);us.push(u)}});
      B.hash(); const step=(T,f)=>{for(const e=B.t+T;B.t<e-1e-6;){B.step(.05);B.ev.length=0;f&&f()}}; step(3.5);
      for(let k=0;k<3;k++){ let T=null; for(let i=0;i<200&&!T;i++){const p=pt();const L=us.filter(u=>!u.dead);const mx=L.reduce((s,u)=>s+u.x,0)/L.length,mz=L.reduce((s,u)=>s+u.z,0)/L.length;const d=hyp(p[0]-mx,p[1]-mz);if(d>22&&d<60&&L.every(u=>reachable([u.x,u.z],p)))T=p} if(!T)break;
        const D=B.field({x:T[0],z:T[1]}),dv=u=>D[B.cell(u.x,u.z)]/10*2,L=us.filter(u=>!u.dead); L.forEach(u=>{u._0=dv(u);u._m=0;u._x=u.x;u._z=u.z;const w=B.dir(D,u.x,u.z);u._a=Math.atan2(w[0],w[1]);u._p=0;u._lx=u.x;u._lz=u.z}); B.cmd(L,{k:'smart',x:T[0],z:T[1]}); games++; const t0=B.t; let chk=0;
        step(6+Math.max(...L.map(u=>u._0))/3.2,()=>{for(const u of L){u._p+=hyp(u.x-u._lx,u.z-u._lz);u._lx=u.x;u._lz=u.z;const m=dv(u)-u._0;if(m<900&&m>u._m)u._m=m} if(!chk&&B.t-t0>1.6){chk=1;for(const u of L){const dx=u.x-u._x,dz=u.z-u._z;if(hyp(dx,dz)>2&&Math.abs(angD(Math.atan2(dx,dz),u._a))>1.75){wrong++;u._w=1}else u._w=0;if(hyp(dx,dz)>2&&Math.abs(angD(Math.atan2(dx,dz),u._a))>.9)side++}}});
        for(const u of L){tot++;if(u._p>u._0*1.12+9)long++;if(u._m>5){back++;} if(u._m>12)far++; if(hyp(u.x-T[0],u.z-T[1])>14){late++;if(worst.length<5)worst.push(map+' 못 옴 '+u.type+' '+u.x.toFixed(0)+','+u.z.toFixed(0)+' → '+T.map(v=>v.toFixed(0)))} if(u._m>12&&worst.length<8)worst.push(map+' 뒤로 '+u._m.toFixed(0)+' '+u.type)}
      } }
    out.push(name.padEnd(9)+' 명령 '+games+' 병사 '+tot+': 처음에 반대쪽 '+(100*wrong/tot).toFixed(1)+'%, 옆으로 샘 '+(100*side/tot).toFixed(1)+'%, 돌아간 병사 '+(100*long/tot).toFixed(1)+'%, 5 넘게 멀어짐 '+(100*back/tot).toFixed(1)+'%, 12 넘게 '+(100*far/tot).toFixed(1)+'%, 못 옴 '+(100*late/tot).toFixed(1)+'%'+(process_v?'\\n   '+worst.join('\\n   '):'')); }
  return out.join('\\n'); })()`.replace(/process_v/g,process.argv[4]?'1':'0'),c); console.log(R);
