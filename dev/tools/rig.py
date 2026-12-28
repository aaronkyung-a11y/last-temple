# 네발짐승·날개·히드라: 위치로 뼈를 정해 굽는다. rig.py 이름...
import sys; sys.path.insert(0,'/home/claude/temenos/tools'); import conv, numpy as np
def ss(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def rot(P,N,deg):
    a=np.radians(deg); M=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]); P=P@M.T; N=N@M.T; P[:,0]-=(P[:,0].max()+P[:,0].min())/2; P[:,2]-=(P[:,2].max()+P[:,2].min())/2; return P,N
def quad(P,col,o):
    x,y,z=P.T; n=len(P); bones=[('body',None,(0,o['belly']+.12,0))]; W={'body':np.ones(n)}
    def add(name,par,piv,w): bones.append((name,par,piv)); W[name]=np.clip(w,0,1)
    b=o['belly']; k=o['knee']; lx=o.get('lx',.17); zf,zh=o['zf'],o['zh']; mid=(zf+(zh if zh is not None else zf-.5))/2
    leg=(1-ss(y,b-.05,b+.06))*((np.abs(x)<lx)|(y<o.get('foot',.24)))
    low=1-ss(y,k-.04,k+.04)
    for nm,zz,zt in (('F',zf,z>mid),('H',zh,z<=mid)):
        if zz is None: continue
        for s,sg in (('L',1),('R',-1)):
            side=ss(x*sg,-.012,.012); w=leg*zt*side; ex=o.get('hx',.07)
            add(nm+s,'body',(sg*ex,b,zz),w*(1-low)); add(nm+s+'2',nm+s,(sg*ex,k,zz-(.02 if nm=='F' else .03)),w*low)
    hz,hy=o['neck']; hw=ss((z-hz)*.75+(y-hy)*.66,-.03,.07)*(z>hz-.12)
    if 'heads' not in o:
        add('neck','body',(0,hy,hz),hw)
        if 'head' in o: qz,qy=o['head']; add('head','neck',(0,qy,qz),hw*ss(z,qz-.03,qz+.04)); W['neck']=np.clip(W['neck']-W['head'],0,1)
    if 'tail' in o:
        tz,ty=o['tail']; tw=1-ss(z,tz-.05,tz+.03); tw=tw*(y>o.get('taily',.1)); tz2=o.get('tail2',tz-.12); t2=1-ss(z,tz2-.04,tz2+.04); add('tail','body',(0,ty,tz),tw*(1-t2)); add('tail2','tail',(0,o.get('tail2y',ty-.05),tz2),tw*t2)
    if 'rider' in o:
        ry,z0,z1=o['rider']; rw=ss(y,ry-.02,ry+.05)*ss(z,z0-.03,z0+.02)*(1-ss(z,z1-.02,z1+.03)); add('rider','body',(0,ry,(z0+z1)/2),rw)
        if 'neck' in W: W['neck']*=1-rw
        if 'head' in W: W['head']*=1-rw
    if 'wing' in o:
        wx,wy,wz,w2=o['wing']; white=(col.min(1)>95)&(col.max(1)-col.min(1)<60) if o.get('white') else np.ones(n,bool); ww=ss(np.abs(x),wx,wx+.07)*(y>o.get('wingy',0))*white
        for s,sg in (('L',1),('R',-1)): h=(x*sg>0); out=ss(np.abs(x),w2-.06,w2+.06); add('wing'+s,'body',(sg*wx,wy,wz),ww*h*(1-out)); add('wing'+s+'2','wing'+s,(sg*w2,o.get('wing2y',wy),wz),ww*h*out)
        for q in ('rider','neck','head'):
            if q in W: W[q]*=1-ww
    if 'torso' in o:   # 켄타우로스
        ty,tz,ax,ay=o['torso']; tw=ss(y,ty-.05,ty+.05)*(z>tz-.16); W['neck']*=0; arm=ss(np.abs(x),ax-.02,ax+.03)*(1-ss(y,ay+.03,ay+.1))*(y>o['armlow'])*(z>tz-.12)
        add('torso','body',(0,ty,tz),np.maximum(tw,0)*(1-arm)); 
        for s,sg in (('L',1),('R',-1)): add('arm'+s,'torso',(sg*(ax-.01),ay,tz+o.get('armz',-.02)),arm*(x*sg>0))
    if 'heads' in o:   # 여러 머리: 각도로 나눈다
        H=o['heads']; cx,cy,cz=H['c']; ang=np.degrees(np.arctan2(*( (y-cy,x-cx) if H['ax']=='y' else (z-cz,x-cx)))); L=H['a']; base=ss((z-cz)*H['nz']+(y-cy)*H['ny'],0,H['w']); D=np.stack([np.exp(-((ang-a)/H['s'])**2) for a in L]); D/=D.sum(0)+1e-9
        for i,a in enumerate(L): add(f'h{i}','body',H['p'][i],base*D[i])
    names=[b[0] for b in bones]; A=np.stack([W[k] for k in names],1); A[:,0]=np.clip(1-A[:,1:].sum(1),0,1); A/=A.sum(1,keepdims=True)+1e-9
    idx={k:i for i,k in enumerate(names)}; bind=[]
    for _,p,v in bones: m=np.eye(4); m[:3,3]=v; bind.append(m)
    return A,names,[idx[p] if p else -1 for _,p,_ in bones],bind
S={
 'lion':dict(tex=768,belly=.36,knee=.18,zf=.38,zh=-.3,hx=.16,lx=.6,neck=(.42,.52),head=(.6,.6),tail=(-.32,.52),tail2=-.5,taily=.42),
 'bull':dict(tex=768,yaw=18.7,belly=.36,knee=.17,zf=.18,zh=-.61,hx=.15,lx=.6,neck=(.45,.62),head=(.6,.66),tail=(-.68,.55),tail2=-.78,taily=.28),
 'boar':dict(tex=512,yaw=2.5,belly=.3,knee=.15,zf=.1,zh=-.45,hx=.17,lx=.6,neck=(.38,.5),head=(.52,.45),tail=(-.6,.55),tail2=-.7,taily=.3),
 'hind':dict(tex=512,belly=.4,knee=.2,zf=.1,zh=-.29,hx=.11,lx=.6,neck=(.15,.55),head=(.24,.7),tail=(-.32,.46),tail2=-.36,taily=.4),
 'mare':dict(tex=512,belly=.4,knee=.2,zf=.21,zh=-.32,hx=.11,lx=.6,neck=(.24,.6),head=(.42,.78),tail=(-.43,.6),tail2=-.52,taily=.12),
 'wolf':dict(tex=512,belly=.38,knee=.19,zf=.23,zh=-.33,hx=.09,lx=.4,neck=(.33,.68),head=(.52,.84),tail=(-.42,.58),tail2=-.55,taily=.1),
 'bellerophon':dict(tex=768,belly=.30,knee=.16,zf=.16,zh=-.2,hx=.05,neck=(.13,.44),head=(.27,.6),tail=(-.27,.4),tail2=-.35,rider=(.47,-.27,.07),wing=(.09,.5,-.03,.32),wing2y=.72,wingy=.42,white=1),
 'hippeus':dict(tex=512,belly=.38,knee=.2,zf=.18,zh=-.24,hx=.08,lx=.16,foot=.28,neck=(.22,.55),head=(.36,.72),tail=(-.33,.55),tail2=-.42,rider=(.56,-.13,.14)),
 'hippocamp':dict(tex=512,belly=.42,knee=.22,zf=.23,zh=None,hx=.08,lx=.15,foot=.28,neck=(.23,.55),head=(.4,.7),tail=(-.17,.45),tail2=-.38,tail2y=.4,taily=-1,rider=(.55,-.24,.12)),
 'equites':dict(tex=512,belly=.31,knee=.17,zf=.17,zh=-.24,hx=.06,lx=.14,foot=.2,neck=(.18,.5),head=(.33,.68),tail=(-.35,.45),tail2=-.42,rider=(.55,-.15,.1)),
 'cerberus':dict(tex=512,yaw=29.5,belly=.42,knee=.2,zf=.18,zh=-.2,hx=.16,lx=.6,neck=(.3,.6),tail=(-.32,.6),tail2=-.42,taily=.12,heads=dict(ax='z',c=(0,.6,.12),nz=.9,ny=.2,w=.14,a=[52,90,128],s=22,p=[(.14,.62,.26),(0,.62,.28),(-.14,.62,.26)])),
 'aquila':dict(tex=512,belly=.22,knee=.1,zf=.1,zh=None,hx=.16,lx=.3,neck=(.08,.72),tail=(-.14,.4),tail2=-.26,taily=-1,wing=(.2,.68,0,.75),wing2y=.8),
 'kentaur':dict(tex=512,belly=.35,knee=.19,zf=.26,zh=-.19,hx=.08,neck=(.4,2),tail=(-.27,.52),tail2=-.36,torso=(.53,.26,.17,.76),armlow=.44),
 'hydra':dict(tex=640,belly=.2,knee=.1,zf=.12,zh=-.2,hx=.2,lx=.6,neck=(.3,2),tail=(-.28,.2),tail2=-.48,taily=-1,heads=dict(ax='y',c=(0,.36,.2),nz=.55,ny=.8,w=.2,a=[22,58,90,122,158],s=15,p=[(.12,.42,.24),(.08,.46,.24),(0,.48,.24),(-.08,.46,.24),(-.12,.42,.24)])),
}
if __name__=='__main__':
    for n in (sys.argv[1:] or S):
        o=S[n]; P,N,UV,I,A,out,im=conv.model(n,o['tex'],rigid=True)
        if n=='lion':
            import lion; P,N,UV,I=lion.fix(P,N,UV,I,im); P,N=rot(P,N,33); a=np.radians(10); M=np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]); P=P@M.T; N=N@M.T; P[:,1]-=P[:,1].min(); P/=P[:,1].max(); out['n']=len(P); out['t']=len(I)//3
        if 'yaw' in o: P,N=rot(P,N,o['yaw'])
        T=np.asarray(im); q=o['tex']-1; u=(UV%1*q).astype(int); col=T[u[:,1],u[:,0]].astype(float)
        A,names,par,bind=quad(P,col,o); out['par']=par; out['bind']=bind; conv.pack(n,P,N,UV,I,A,out,im,names); print('  ',{k:int((A[:,i]>.5).sum()) for i,k in enumerate(names)}, 'z',P[:,2].min().round(2),P[:,2].max().round(2))
