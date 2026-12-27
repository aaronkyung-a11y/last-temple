# clips.py 이름 동작,동작.. 칸수 out ang
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
name=sys.argv[1]; clips=sys.argv[2].split(','); n=int(sys.argv[3]); out=sys.argv[4]; ang=float(sys.argv[5]) if len(sys.argv)>5 else .5
with sync_playwright() as p:
    W,H=130*n,150*len(clips); b,c,pg=open_page(p,W,H,1,url=''); pg.goto(f'http://127.0.0.1:{PORT}/test/look.html'); time.sleep(.5)
    r=pg.evaluate('''async([name,clips,n,ang])=>{ const cv=document.getElementById('c'),r=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true}); r.setSize(cv.clientWidth,cv.clientHeight,false); r.setClearColor('#9fc3d6'); const S=new THREE.Scene(); const sun=new THREE.DirectionalLight('#fff4de',3.0); sun.position.set(-4,8,6); S.add(sun,new THREE.HemisphereLight('#cfe4ff','#d9b98a',1.5)); r.autoClear=false; r.clear();
      const d=await loadModel(name), L=new SkinLayer(S,d,1); const R=clips.length,w=r.domElement.width/n,h=r.domElement.height/R; const out=[];
      for(let j=0;j<R;j++){ const cl=d.clip[clips[j]]; if(!cl){ out.push('없음 '+clips[j]); continue; } out.push(clips[j]+' '+cl.n); for(let i=0;i<n;i++){ const f=cl.f+Math.round(i/(n-1)*(cl.n-1)); L.put(new THREE.Matrix4().makeRotationY(ang),f,f,0,0,0,0,new THREE.Color('#fff')); L.end(); const cam=new THREE.PerspectiveCamera(26,w/h,.1,50); cam.position.set(0,1.5,3.6); cam.lookAt(0,.52,0); r.setViewport(i*w,(R-1-j)*h,w,h); r.setScissor(i*w,(R-1-j)*h,w,h); r.setScissorTest(true); r.render(S,cam); } } return out; }''',[name,clips,n,ang])
    print(r); pg.screenshot(path=out); print([e for e in pg.errs if 'deprecated' not in e][:5]); b.close()
