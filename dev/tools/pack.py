# art/m 의 원본(.bin, clips.json) → 게임이 읽는 m/*.json (글자로 담은 이진값)
import json,base64,struct,glob,os,shutil,subprocess
import numpy as np
R='/home/claude/temenos/'; b64=lambda b: base64.b64encode(b).decode(); os.makedirs(R+'m',exist_ok=True); tot=0
for f in sorted(glob.glob(R+'art/m/*.bin')):
    d=open(f,'rb').read(); n=struct.unpack('<I',d[:4])[0]; k=os.path.basename(f)[:-4]; h=json.loads(d[4:4+n]); s=json.dumps({'h':h,'d':b64(d[4+n:])},separators=(',',':')); open(R+f'm/{k}.json','w').write(s); tot+=len(s); shutil.copy(R+f'art/m/{k}.webp',R+f'm/{k}.webp'); tot+=os.path.getsize(R+f'm/{k}.webp')
js="""const fs=require('fs');const THREE=new Proxy(function(){},{get:()=>THREE,construct:()=>({}),apply:()=>({})});const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;const GOLD='',TAU=6.28,TINT={};const mx=0;eval(fs.readFileSync(process.argv[1],'utf8')+';globalThis.RS=RIGSET');const U={};for(const s of Object.values(RS))for(const v of Object.values(s)){if(typeof v==='number')continue;const q=typeof v==='string'?{c:v}:v;if(!q.c)continue;const e=U[q.c]=U[q.c]||[1e9,0];e[0]=Math.min(e[0],q.a||0);e[1]=Math.max(e[1],q.b||1e9)}console.log(JSON.stringify(U))"""
U=json.loads(subprocess.run(['node','-e',js,R+'src/rigs.js'],capture_output=True,text=True,check=True).stdout); C=json.load(open(R+'art/m/clips.json')); O={}
for k,(a,b) in U.items():
    c=C[k]; b=min(b,c['n']-1); q=np.array([[r for r in bone[a:b+1]] for bone in c['rot']]); h=np.array(c['hip'][a:b+1]); O[k]={'fps':c['fps'],'n':c['n'],'o':a,'m':b-a+1,'h0':c['hip'][0][2],'r':b64(np.round(q*32767).astype('<i2').tobytes()),'h':b64(np.round(h*8192).astype('<i2').tobytes())}
s=json.dumps(O,separators=(',',':')); open(R+'m/clips.json','w').write(s); print('동작',len(O),len(s)//1024,'KB  모델',len(glob.glob(R+'m/*.json'))-1,'개 합계',(tot+len(s))//1024,'KB')
