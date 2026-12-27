# GLB(믹사모 뼈대) → 게임용 작은 파일. conv.py 이름 [텍스처크기]   /   conv.py --clip 이름 클립이름
import json,struct,sys,io,os
import numpy as np
from PIL import Image
R='/home/claude/temenos/'; RAW=R+'art/raw/'
B=['Hips','Spine','Spine1','Spine2','Neck','Head','LeftShoulder','LeftArm','LeftForeArm','LeftHand','RightShoulder','RightArm','RightForeArm','RightHand','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','RightUpLeg','RightLeg','RightFoot','RightToeBase']
def load(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); o=20+n; ln=struct.unpack('<I',b[o:o+4])[0]; bi=b[o+8:o+8+ln]
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; T={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}[a['componentType']]; c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]; off=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',0); sz=T().itemsize*c
        if st and st!=sz: r=np.stack([np.frombuffer(bi,T,c,off+k*st) for k in range(a['count'])])
        else: r=np.frombuffer(bi,T,a['count']*c,off).reshape(a['count'],c)
        r=r.astype(np.float64) if T==np.float32 else r
        if a.get('normalized'): r=r/np.iinfo(T).max
        return r
    return j,acc,bi
def qm(q): x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def loc(n): m=np.eye(4); m[:3,:3]=qm(n.get('rotation',[0,0,0,1]))*np.array(n.get('scale',[1,1,1])); m[:3,3]=n.get('translation',[0,0,0]); return m
def nm(s): return s.split(':')[-1]
def model(name,tex,src=None,rigid=False):
    j,acc,bi=load(RAW+(src or name)+'.glb'); par={}
    for i,n in enumerate(j['nodes']):
        for c in n.get('children',[]): par[c]=i
    mi=next(i for i,n in enumerate(j['nodes']) if 'mesh' in n); node=j['nodes'][mi]; pr=j['meshes'][node['mesh']]['primitives'][0]; at=pr['attributes']; P=acc(at['POSITION']); N=acc(at['NORMAL']); UV=acc(at['TEXCOORD_0']); I=acc(pr['indices']).reshape(-1).astype(np.int64)
    def world(i): m=loc(j['nodes'][i]); 
    def W(i): m=loc(j['nodes'][i]); return W(par[i])@m if i in par else m
    out={'n':len(P),'t':len(I)//3}
    if 'JOINTS_0' in at and not rigid:
        sk=j['skins'][node['skin']]; J=acc(at['JOINTS_0']).astype(int); Wt=acc(at['WEIGHTS_0']); ib=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1); nam=[nm(j['nodes'][k]['name']) for k in sk['joints']]
        idx={b:i for i,b in enumerate(B)}; mp=[]
        for k in sk['joints']:
            q=k
            while nm(j['nodes'][q]['name']) not in idx: q=par[q]
            mp.append(idx[nm(j['nodes'][q]['name'])])
        A=np.zeros((len(P),len(B))); 
        for c in range(4): np.add.at(A,(np.arange(len(P)),np.array(mp)[J[:,c]]),Wt[:,c])
        # 묶인 자세(bind)를 세계 좌표로: 관절 bind = inv(ib)
        bind=[None]*len(B); 
        for a,k in enumerate(sk['joints']):
            b=nm(j['nodes'][k]['name']); 
            if b in idx: bind[idx[b]]=np.linalg.inv(ib[a])
        h=P[:,1].max()-P[:,1].min(); s=1.0/h; y0=P[:,1].min(); S=np.diag([s,s,s,1.]); S[1,3]=-y0*s; bind=[S@b for b in bind]
        # 스케일을 떼어 순수 회전+이동으로
        out['bind']=[]
        for b in bind: r=b[:3,:3]; r=r/np.linalg.norm(r,axis=0); m=np.eye(4); m[:3,:3]=r; m[:3,3]=b[:3,3]; out['bind'].append(m)
        P=P@S[:3,:3].T+S[:3,3]; pi=[]; 
        for i,b in enumerate(B):
            k=next(k for k in sk['joints'] if nm(j['nodes'][k]['name'])==b); q=par.get(k); 
            while q is not None and nm(j['nodes'][q]['name']) not in idx: q=par.get(q)
            pi.append(idx[nm(j['nodes'][q]['name'])] if q is not None else -1)
        out['par']=pi
    else:
        M=W(mi); P=P@M[:3,:3].T+M[:3,3]; N=N@M[:3,:3].T; h=P[:,1].max()-P[:,1].min(); P=(P-[0,P[:,1].min(),0])/h; P[:,0]-=(P[:,0].max()+P[:,0].min())/2; P[:,2]-=(P[:,2].max()+P[:,2].min())/2; A=None
    img=j['images'][j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; v=j['bufferViews'][img['bufferView']]; im=Image.open(io.BytesIO(bi[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB').resize((tex,tex),Image.LANCZOS)
    return P,N/np.maximum(1e-9,np.linalg.norm(N,axis=1,keepdims=True)),UV,I,A,out,im
def pack(name,P,N,UV,I,A,out,im,bones=None):
    lo,hi=P.min(0),P.max(0); q=np.round((P-lo)/(hi-lo)*65535).astype('<u2'); n8=np.round(N*127).astype('i1'); uv=np.clip(np.round(UV%1.0000001*65535),0,65535).astype('<u2'); o=np.argsort(-A,1)[:,:4]; w=np.take_along_axis(A,o,1); w[:,3]=0; w/=w.sum(1,keepdims=True); w8=np.round(w*255).astype('u1'); o=np.where(w8>0,o,0).astype('u1')
    pad=np.zeros((len(P),1)); buf=np.concatenate([q,pad.astype('<u2')],1).astype('<u2').tobytes()+np.concatenate([n8,pad.astype('i1')],1).astype('i1').tobytes()+uv.tobytes()+o[:,:4].tobytes()+w8.tobytes()+I.astype('<u2').tobytes()
    out.update(lo=[round(float(x),5) for x in lo],hi=[round(float(x),5) for x in hi],bind=[[round(float(x),6) for x in m[:3].reshape(-1)] for m in out['bind']],bones=bones or B); im.save(R+f'art/m/{name}.webp',quality=82,method=6)
    hd=json.dumps(out,separators=(',',':')).encode(); hd+=b' '*((-len(hd)-4)%4); open(R+f'art/m/{name}.bin','wb').write(struct.pack('<I',len(hd))+hd+buf); print(name,out['n'],'점',out['t'],'면',os.path.getsize(R+f'art/m/{name}.bin')//1024,'KB +',os.path.getsize(R+f'art/m/{name}.webp')//1024,'KB')
def clip(src,cname,fps=20):
    j,acc,_=load(RAW+src+'.glb'); a=j['animations'][0]; D={}; T=0
    for c in a['channels']:
        s=a['samplers'][c['sampler']]; t=acc(s['input']).reshape(-1); v=acc(s['output']); T=max(T,t[-1]); D[(nm(j['nodes'][c['target']['node']]['name']),c['target']['path'])]=(t,v)
    n=max(2,int(round(T*fps))+1); ts=np.linspace(0,T,n); nodes={nm(x['name']):x for x in j['nodes']}; hips=nodes['Hips']; out={'fps':fps,'n':n,'T':round(float(T),3),'rot':[]}
    for b in B:
        if (b,'rotation') in D:
            t,v=D[(b,'rotation')]; k=np.clip(np.searchsorted(t,ts)-1,0,max(0,len(t)-2)); f=((ts-t[k])/np.maximum(1e-9,t[np.minimum(k+1,len(t)-1)]-t[k]))[:,None]; q0=v[k]; q1=v[np.minimum(k+1,len(t)-1)]; q1=np.where((q0*q1).sum(1,keepdims=True)<0,-q1,q1); q=q0*(1-f)+q1*f; q/=np.linalg.norm(q,axis=1,keepdims=True)
        else: q=np.tile(nodes[b].get('rotation',[0,0,0,1]),(n,1))
        out['rot'].append([[round(float(x),4) for x in r] for r in q])
    if ('Hips','translation') in D: t,v=D[('Hips','translation')]; tr=np.stack([np.interp(ts,t,v[:,c]) for c in range(3)],1)
    else: tr=np.tile(hips['translation'],(n,1))
    rest=np.array(hips['translation']); out['hip']=[[round(float(x),4) for x in r] for r in tr/np.linalg.norm(rest)]; out['hip0']=[round(float(x),4) for x in rest/np.linalg.norm(rest)]; return out
if __name__=='__main__':
    if sys.argv[1]=='--clip':
        p=R+'art/m/clips.json'; C=json.load(open(p)) if os.path.exists(p) else {}; C[sys.argv[3]]=clip(sys.argv[2],sys.argv[3]); json.dump(C,open(p,'w'),separators=(',',':')); print(sys.argv[3],C[sys.argv[3]]['n'],'틀',C[sys.argv[3]]['T'],'초',os.path.getsize(p)//1024,'KB')
    else: pack(sys.argv[1],*model(sys.argv[1],int(sys.argv[2]) if len(sys.argv)>2 else 512))
def static(name,tex,yaw=0,flat=0):
    import numpy as np
    P,N,UV,I,A,out,im=model(name,tex,rigid=True); a=np.radians(yaw); M=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]); P=P@M.T; N=N@M.T; P[:,0]-=(P[:,0].max()+P[:,0].min())/2; P[:,2]-=(P[:,2].max()+P[:,2].min())/2; out['par']=[-1]; out['bind']=[np.eye(4)]; pack(name,P,N,UV,I,np.concatenate([np.ones((len(P),1)),np.zeros((len(P),3))],1),out,im,['body'])
