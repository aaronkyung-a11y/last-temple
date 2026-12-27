# 영웅과 병사의 화면 속 실제 키(무기 빼고)와 몸 너비를 잰다
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
with sync_playwright() as p:
    b,c,pg=open_page(p,390,844,1,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(2)
    r=pg.evaluate('''async()=>{ const out=[]; const names=[...Object.keys(HEROES),...Object.keys(UNITS)]; for(const n of names){ const H=!!HEROES[n]; let mdl=n; let d; try{ d=await loadModel(mdl);}catch(e){ out.push([n,'없음']); continue; }
      const u={still:0,model:mdl,hero:H?n:null,d:H?{}:UNITS[n],gs:1}; const sc=View.prototype.tall.call({bv:new Map()},u);
      const m=(clip,fr)=>{ const cl=d.clip[clip]; const f=cl.f+Math.round(fr*(cl.n-1)); const nb=d.names.length,A=d.bones.image.data; let lo=1e9,hi=-1e9,xl=1e9,xh=-1e9; const N=d.h.n; for(let i=0;i<N;i++){ let y=0,x=0,ws=0; for(let k=0;k<3;k++){ const w=d.W[i*4+k]/255; if(!w) continue; const o=(f*nb*3+d.J[i*4+k]*3)*4; x+=w*(A[o]*d.P[i*3]+A[o+1]*d.P[i*3+1]+A[o+2]*d.P[i*3+2]+A[o+3]); y+=w*(A[o+4]*d.P[i*3]+A[o+5]*d.P[i*3+1]+A[o+6]*d.P[i*3+2]+A[o+7]); } if(y<lo)lo=y; if(y>hi)hi=y; if(x<xl)xl=x; if(x>xh)xh=x; } 
        const hb=d.names.indexOf('Head'); let hy=0; if(hb>=0){ const o=(f*nb*3+hb*3)*4, B=d.bind[hb].elements; hy=A[o+4]*B[12]+A[o+5]*B[13]+A[o+6]*B[14]+A[o+7]; } return [lo,hi,hy,xh-xl]; };
      const i0=m('idle',0),r=m('run',.5); out.push([n,H?'영웅':(UNITS[n].big?'신수':'병사'),+sc.toFixed(2),+((i0[1]-i0[0])*sc).toFixed(2),+(i0[2]*sc).toFixed(2),+(i0[0]*sc).toFixed(2),+(i0[3]*sc).toFixed(2),+((r[1]-r[0])*sc).toFixed(2)]); } return out; }''')
    print('이름 갈래 배율 키 머리뼈높이 발바닥 너비 달릴때키'); [print(*x) for x in r]; b.close()
