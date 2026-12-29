// 서툰 사람 흉내로 이야기 장을 해 본다: node test/nov.js [장,..] [판 수] [난이도]. 4초에 한 번 생각하고, 영웅 기술은 자동이고, 한꺼번에 몰아서만 보낸다
const c=require('./story.js'),vm=require('vm'); const [,,ids='troy2,troy3,troy4,sea1,sea6,sea7,dead2,dead3,dead5,lab4,lab5,lab6,lab7,end1',n='3',df='easy']=process.argv;
vm.runInContext("DIFF.nov={name:'서툼',inc:.55,think:4,wk:8,str:1,wave:300,first:300,cap:44};",c);
const P=vm.runInContext('play',c); for(const id of ids.split(',')){ let w=0,T=[],W={}; for(let i=0;i<+n;i++){ const r=P(id,df,{me:'nov',slow:1}); if(r.w===1)w++; else W[r.why||'시간']=(W[r.why||'시간']||0)+1; T.push(r.t/60); } console.log(id,df,`이김 ${w}/${n}`,(T.reduce((a,b)=>a+b)/T.length).toFixed(1)+'분',JSON.stringify(W)); }
