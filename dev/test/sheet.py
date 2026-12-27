import sys,glob
from PIL import Image
tag=sys.argv[1]; n=int(sys.argv[2]) if len(sys.argv)>2 else 3
fs=sorted(glob.glob(f'/tmp/{tag}_*.png')); ims=[Image.open(f) for f in fs]
for k in range(0,len(ims),n):
    L=ims[k:k+n]; o=Image.new('RGB',(sum(i.width for i in L)+10*(len(L)-1),max(i.height for i in L)),'white'); x=0
    for i in L: o.paste(i,(x,0)); x+=i.width+10
    o.save(f'/tmp/S_{tag}{k//n}.png'); print(f'/tmp/S_{tag}{k//n}.png',o.size)
