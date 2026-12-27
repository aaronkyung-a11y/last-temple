// 자동 대전: node test/arena.js [판수] [난이도]
const fs=require('fs'),vm=require('vm'),P=__dirname+'/../src/';
const src=fs.readFileSync(P+'data.js','utf8')+'\n'+fs.readFileSync(P+'sim.js','utf8')+'\n;globalThis.X={Battle,FKEYS,HEROES,UNITS,FACTIONS};';
vm.runInThisContext(src);const {Battle,FKEYS}=X;
const N=+process.argv[2]||2,D=process.argv[3]||'normal',D2=process.argv[4]||D;const W={},G={};let T=[],to=0,ms=0,steps=0,worst=0,maxU=0;const maps=['plain','gorge','strait'];
for(let r=0;r<N;r++)for(const a of FKEYS)for(const b of FKEYS){if(a===b)continue;const m=maps[(r+FKEYS.indexOf(a)+FKEYS.indexOf(b))%3];
 const ha=X.FACTIONS[a].heroes.slice().sort(()=>Math.random()-.5),hb=X.FACTIONS[b].heroes.slice().sort(()=>Math.random()-.5);
 const B=new Battle({map:m,seed:r+3,sides:[{f:a,ai:D,heroes:ha},{f:b,ai:D2,heroes:hb}]});const t0=process.hrtime.bigint();
 while(!B.over&&B.t<1200){const s0=process.hrtime.bigint();B.step(1/30);const dd=Number(process.hrtime.bigint()-s0)/1e6;if(dd>worst)worst=dd;B.ev.length=0;steps++;maxU=Math.max(maxU,B.units.length)}
 ms+=Number(process.hrtime.bigint()-t0)/1e6;
 G[a]=(G[a]||0)+1;G[b]=(G[b]||0)+1;if(!B.over){to++;continue}const w=B.over.win?b:a;W[w]=(W[w]||0)+1;W['side'+B.over.win]=(W['side'+B.over.win]||0)+1;T.push(B.t);
 W[m]=(W[m]||0)+1;const S=B.sides;if(process.argv[5])console.log(a,b,m,'win',w,(B.t|0)+'s','tier',S[0].tier,S[1].tier,'lv',S.map(s=>s.heroes.map(h=>h.lv).join('/')).join(' vs '),'kills',S[0].stat.kill,S[1].stat.kill,'cap',S[0].stat.cap,S[1].stat.cap,'made',S[0].stat.made,S[1].stat.made)}
T.sort((a,b)=>a-b);console.log('승률',FKEYS.map(k=>k+' '+((W[k]||0)/G[k]*100|0)+'%').join('  '),'| 자리',W.side0,W.side1,'| 무승부',to);
console.log('판 길이 중앙값',T[T.length>>1]|0,'최소',T[0]|0,'최대',T[T.length-1]|0,'| step 평균',(ms/steps).toFixed(3),'ms 최악',worst.toFixed(1),'유닛 최대',maxU);
