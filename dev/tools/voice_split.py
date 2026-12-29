# 한 파일에 두 마디씩 받은 외침을 가장 긴 빈 곳에서 나눈다: voice_split.py <받은 폴더> <둘 폴더>  → x_<이름>.wav, y_<이름>.wav
import subprocess,glob,os,sys
import numpy as np
for f in sorted(glob.glob(sys.argv[1]+'/*.wav')):
    k=os.path.basename(f)[:-4].replace('g_',''); a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','44100','-f','f32le','-'],capture_output=True).stdout,np.float32); w=441
    r=np.array([np.sqrt((a[i:i+w*2]**2).mean()) for i in range(0,len(a)-w*2,w)]); q=r>max(.006,r.max()*.05); on=np.where(q)[0]; best=(0,0); i=on[0]
    for a0,b0 in zip(on[:-1],on[1:]):
        if b0-a0>best[0]: best=(b0-a0,(a0+b0)//2)
    c=best[1]*w; print(k.ljust(12),'빈 곳',round(best[0]*.01,2),'초',round(c/44100,2))
    for p,x in (('x_',a[:c]),('y_',a[c:])): subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar','44100','-ac','1','-i','-',sys.argv[2]+'/'+p+k+'.wav'],input=x.tobytes(),check=True)
