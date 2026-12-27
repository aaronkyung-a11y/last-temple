# 그림 정리: 초상·얼굴·건물·기술 아이콘 → img/
import json,os,sys
import numpy as np, cv2
from PIL import Image
R='/home/claude/temenos/'; A=R+'art/raw/'; O=R+'img/'
def cut(p,S=900):  # 회색 배경을 가장자리에서부터 지운다
    im=cv2.imread(p); h,w=im.shape[:2]; k=S/max(h,w); im=cv2.resize(im,(int(w*k),int(h*k)),interpolation=cv2.INTER_AREA); h,w=im.shape[:2]; m=np.zeros((h+2,w+2),np.uint8); b=cv2.GaussianBlur(im,(3,3),0)
    for x in range(0,w,6):
        for y in (0,h-1):
            if m[y+1,x+1]==0: cv2.floodFill(b,m,(x,y),0,(3,3,3),(3,3,3),cv2.FLOODFILL_MASK_ONLY|4|(255<<8))
    for y in range(0,h,6):
        for x in (0,w-1):
            if m[y+1,x+1]==0: cv2.floodFill(b,m,(x,y),0,(3,3,3),(3,3,3),cv2.FLOODFILL_MASK_ONLY|4|(255<<8))
    a=255-m[1:-1,1:-1]; a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); n,l,st,_=cv2.connectedComponentsWithStats(a); 
    if n>1:
        big=st[1:,4].max(); 
        for i in range(1,n):
            if st[i,4]<big*.02: a[l==i]=0
    a=cv2.erode(a,np.ones((3,3),np.uint8)); a=cv2.GaussianBlur(a,(3,3),0); return Image.fromarray(np.dstack([im[:,:,::-1],a]),'RGBA')
def sq(im,box,S): return im.crop([int(v) for v in box]).resize((S,S),Image.LANCZOS)
FULL={'hippeus':.62,'equites':.62,'hippocamp':.66,'bellerophon':.8,'cerberus':1,'aquila':.62,'hydra':1,'kentaur':.62,'wolf':1,'catapult':1,'crab':1,'ballista':1}; ZO={'talos':.5,'cyclops':.5,'minotaur':.5,'gravekeeper':.62,'worker':.5,'gorgon':.42,'empusa':.42,'necro':.4,'harpy':.52,'spartan':.4,'gladiator':.4,'centurion':.4}
def main():
    J=json.load(open(R+'art/jobs.json')); U6=list(json.load(open(R+'art/jobs_u6.json'))); T=[k for k in J]; S=144; C=8; at=Image.new('RGBA',(S*C,S*((len(T)+1+len(U6)+C-1)//C))); idx={}
    for i,k in enumerate(T+['wolf']+U6):
        c=cut(A+f't_{k}.png'); al=np.asarray(c)[:,:,3]; ys,xs=np.where(al>128); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); H=y1-y0
        if k in FULL: s=max(x1-x0,H)*FULL[k]; top=ys<y0+H*.4; cx=np.median(xs[top]) if FULL[k]<1 else (x0+x1)/2; box=(cx-s/2,y0-s*.03,cx+s/2,y0+s*.97) if FULL[k]<1 else (cx-s/2,(y0+y1-s)/2,cx+s/2,(y0+y1+s)/2)
        else: s=H*ZO.get(k,.36); r=(ys>y0+H*.05)&(ys<y0+H*.14); cx=np.median(xs[r]); box=(cx-s/2,y0-s*.04,cx+s/2,y0+s*.96)
        at.paste(sq(c,box,S),(i%C*S,i//C*S)); idx[k]=i
    at.save(O+'units.webp',quality=86,method=6)
    B=list(json.load(open(R+'art/jobs_b.json'))); S2=160; C2=7; ab=Image.new('RGBA',(S2*C2,S2*4)); bi={}
    for i,k in enumerate(B):
        c=cut(A+f'b_{k}.png',700); al=np.asarray(c)[:,:,3]; ys,xs=np.where(al>128); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); s=max(x1-x0,y1-y0)*1.04; cx,cy=(x0+x1)/2,(y0+y1)/2; ab.paste(sq(c,(cx-s/2,cy-s/2,cx+s/2,cy+s/2),S2),(i%C2*S2,i//C2*S2)); bi[k]=i
    ab.save(O+'blds.webp',quality=86,method=6)
    K={'athena':'harpe gorgon talaria axes siren horse hurl warcry aristeia aegis wisdom spears','poseidon':'labyrinth thread bullrage dive leadspear gale multishot hounds starfall spring quake tsunami','hades':'reap deathkiss dread seeds winter spring2 oar fare ferry raise styx tartarus','jupiter':'club lionskin labors wolfrush shewolf founding venus vulcan comet bolt victoria storm'}
    S3=128; sk=Image.new('RGB',(S3*8,S3*6)); si={}; n=0
    for f,l in K.items():
        im=Image.open(A+f'p_ic_{f}.png').convert('RGB'); w,h=im.size
        for i,k in enumerate(l.split()):
            cx,cy=(i%4+.5)*w/4,(i//4+.5)*h/3; r=min(w/4,h/3)*.39; sk.paste(sq(im,(cx-r,cy-r,cx+r,cy+r),S3),(n%8*S3,n//8*S3)); si[k]=n; n+=1
    sk.save(O+'skills.webp',quality=84,method=6)
    for k in 'perseus odysseus diomedes theseus bellerophon orion thanatos persephone charon hercules romulus aeneas athena poseidon hades jupiter'.split():
        im=Image.open(A+f'p_{k}.png').convert('RGB'); w,h=im.size; W=600; im=im.resize((W,int(h*W/w)),Image.LANCZOS); im.save(O+f'{k}.webp',quality=80,method=6)
    im=Image.open(A+'p_title.png').convert('RGB'); w,h=im.size; W=1000; im.resize((W,int(h*W/w)),Image.LANCZOS).save(O+'title.webp',quality=82,method=6); print('title',w,h)
    open(R+'src/atlas.js','w').write('/* 그림 모음의 자리: tools/img.py 로 만든다 */\nconst ATL = '+json.dumps({'u':[idx,C,(len(T)+1+len(U6)+C-1)//C],'b':[bi,C2,4],'s':[si,8,6]},separators=(',',':'))+';\n')
    for f in sorted(os.listdir(O)): print(f,os.path.getsize(O+f)//1024,'KB',end='  ')
if __name__=='__main__': main(); print('\n벨레로폰은 tools/bel.py 를 이어서 돌릴 것')
