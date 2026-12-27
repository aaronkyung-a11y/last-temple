# 컷인: 원본 영상(art/cut/*.src.mp4)을 2.4초로 추려 cut/ 에 넣는다
cd /home/claude/temenos; mkdir -p cut
for f in art/cut/*.src.mp4; do n=$(basename $f .src.mp4)
 ffmpeg -v error -y -ss 0.2 -t 3.35 -i $f -an -vf "setpts=PTS/1.36,fps=30,scale=720:540:flags=lanczos,setsar=1" -c:v libx264 -profile:v main -level 3.1 -pix_fmt yuv420p -preset slower -crf 26 -g 30 -movflags +faststart cut/$n.mp4
 ffmpeg -v error -y -i cut/$n.mp4 -frames:v 1 -quality 78 cut/$n.webp; done
du -ch cut/*.mp4 | tail -1; du -ch cut/*.webp | tail -1; ls -la cut | awk '{print $5,$9}'; ffprobe -v error -show_entries stream=duration,width,height -of csv cut/aeneas.mp4
