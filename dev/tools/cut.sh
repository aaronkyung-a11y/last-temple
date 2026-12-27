# 컷인: 원본 영상(art/cut/*.src.mp4)을 2.4초로 추려 cut/ 에 넣는다
cd /home/claude/temenos; mkdir -p cut
for f in art/cut/*.src.mp4; do n=$(basename $f .src.mp4)
 ffmpeg -v error -y -ss 0.2 -t 3.35 -i $f -an -vf "setpts=PTS/1.36,fps=30,scale=720:540:flags=lanczos,setsar=1" -c:v libx264 -profile:v main -level 3.1 -pix_fmt yuv420p -preset slower -crf 26 -g 30 -movflags +faststart cut/$n.mp4
 ffmpeg -v error -y -i cut/$n.mp4 -frames:v 1 -quality 78 cut/$n.webp; done
du -ch cut/*.mp4 | tail -1; du -ch cut/*.webp | tail -1; ls -la cut | awk '{print $5,$9}'; ffprobe -v error -show_entries stream=duration,width,height -of csv cut/aeneas.mp4
# 오디세우스만 장면 순서를 바꾼다: 눈 → 열두 도끼 → 진군 명령 (위의 되풀이를 돌렸다면 이 줄이 다시 덮는다)
ffmpeg -v error -y -i art/cut/odysseus.src.mp4 -an -filter_complex "[0:v]split=3[a][b][c];[a]trim=0.62:1.55,setpts=(PTS-STARTPTS)/1.35[a1];[b]trim=2.93:3.5,setpts=(PTS-STARTPTS)/1.1[b1];[c]trim=1.75:2.74,setpts=(PTS-STARTPTS)*1.2[c1];[a1][b1][c1]concat=n=3:v=1,fps=30,scale=720:540:flags=lanczos,setsar=1" -c:v libx264 -profile:v main -level 3.1 -pix_fmt yuv420p -preset slower -crf 26 -g 30 -movflags +faststart cut/odysseus.mp4 && ffmpeg -v error -y -i cut/odysseus.mp4 -frames:v 1 -quality 78 cut/odysseus.webp
