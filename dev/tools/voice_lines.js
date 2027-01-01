const fs=require('fs'),vm=require('vm');const c={console,Math};vm.createContext(c);
const J=f=>fs.readFileSync('/home/claude/temenos/src/'+f+'.js','utf8').replace(/^(const|let) /gm,'var ');
vm.runInContext('var WHOM={},WHAT={},FCOL={},CUT={X:{}},LAST={},World={},window={},document={};',c);
for(const f of ['camp','tale_sea','tale_dead','tale_labor','tale_end','ending']) try{vm.runInContext(J(f),c)}catch(e){console.error(f,e.message)}
const out=vm.runInContext(`(()=>{const L=[];for(const f in STORY)for(const C of STORY[f].ch)for(const k of ['pre','post'])(C[k]||[]).forEach((l,i)=>L.push({s:C.id+'_'+k[0]+(k==='post'?'o':''),c:C.id,k,i,w:l[0],t:l[1],bg:l[2]||''}));for(const f in EPI)EPI[f].say.forEach((l,i)=>L.push({s:'end_'+f,c:'end_'+f,k:'say',i,w:l[0],t:l[1],bg:l[2]}));return L})()`,c);
fs.writeFileSync('/tmp/story_lines.json',JSON.stringify(out));
const n={},m={};let T=0;for(const l of out){n[l.w]=(n[l.w]||0)+1;m[l.w]=(m[l.w]||0)+l.t.length;T+=l.t.length}
console.log(out.length,T,'추정',(T*.005).toFixed(1));console.log(Object.keys(n).sort((a,b)=>m[b]-m[a]).map(k=>(k||'해설')+' '+n[k]+'/'+m[k]).join(', '));
