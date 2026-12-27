# 컷인 영상을 틀로 펼쳐 본다: sheet.py 출력 이름..
import sys,subprocess; from PIL import Image
o=sys.argv[1]; N=sys.argv[2:]; W=236; H=177; S=Image.new('RGB',(8*W,len(N)*H))
for j,n in enumerate(N):
    subprocess.run(f'rm -f /tmp/sh_*.png; ffmpeg -v error -i {n}.src.mp4 -vf "fps=2,scale={W}:{H}" /tmp/sh_%02d.png',shell=True)
    for i in range(8):
        try: S.paste(Image.open(f'/tmp/sh_{i+1:02d}.png'),(i*W,j*H))
        except Exception: pass
S.save(o)
