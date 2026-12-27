# 타이틀 영상: 눈을 뜬 장면에서 시작하도록 돌려 놓고, 끝을 처음과 겹쳐 이어 붙여 끊김 없이 되풀이되게 한다
cd /home/claude/temenos/art/title; X=0.7
for f in p l; do [ $f = p ] && S=720:1280 || S=1280:720; D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $f.src.mp4)
 ffmpeg -v error -y -i $f.src.mp4 -filter_complex "[0:v]split[a][b];[a]trim=$X:$D,setpts=PTS-STARTPTS,fps=24[m];[b]trim=0:$X,setpts=PTS-STARTPTS,fps=24[h];[m][h]xfade=transition=fade:duration=$X:offset=$(python3 -c "print(round($D-2*$X-0.02,3))"),scale=$S,setsar=1,split[x][y];[x]trim=start=2,setpts=PTS-STARTPTS[x1];[y]trim=0:2,setpts=PTS-STARTPTS[y1];[x1][y1]concat=n=2:v=1[v]" -map "[v]" -an -c:v libx264 -profile:v main -level 3.1 -pix_fmt yuv420p -preset slower -crf 26 -g 48 -movflags +faststart ../../title/$f.mp4
 ffmpeg -v error -y -i ../../title/$f.mp4 -frames:v 1 /tmp/tp_$f.png; done
python3 -c "
from PIL import Image
for f in 'pl': Image.open(f'/tmp/tp_{f}.png').convert('RGB').save(f'/home/claude/temenos/title/{f}.webp',quality=82,method=6)"
ls -la ../../title; for f in p l; do ffprobe -v error -show_entries format=duration -of csv=p=0 ../../title/$f.mp4; done
