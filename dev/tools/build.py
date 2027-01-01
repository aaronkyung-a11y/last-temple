# src/ 를 한 장짜리 index.html 로 묶는다 (줄이지 않고 그대로 이어 붙인다)
import re,base64,json,subprocess,os,sys,glob
R='/home/claude/temenos/'; S=R+'src/'; rd=lambda p: open(p,encoding='utf8').read(); b64=lambda p: base64.b64encode(open(p,'rb').read()).decode()
JS=['icons.js','atlas.js','data.js','data2.js','map.js','cast.js','rts.js','form.js','ai.js','depth.js','story.js','story2.js','rules.js','st_sea.js','st_dead.js','st_labor.js','bless.js','fork.js','trial.js','st_end.js','hunt.js','hold.js','coop.js','geo.js','skin.js','rigs.js','gfx.js','audio.js','voice.js','world.js','app.js','ui.js','fork_ui.js','depth_ui.js','hud.js','cutin.js','camp.js','tale_sea.js','tale_dead.js','tale_labor.js','trial_ui.js','tale_end.js','ending.js','music.js','hunt_ui.js','hold_ui.js','tut.js','net.js','net_ui.js','main.js']
I=JS.index('audio.js')
for f in sorted(glob.glob(R+'src/*.js')): subprocess.run(['node','--check',f],check=True)  # 문법 오류가 있으면 여기서 멈춘다
subprocess.run([sys.executable,R+'tools/icons.py','/home/claude/ref/npm/gi/package/icons.json'],check=True)
h=rd(S+'index.tpl.html'); css=rd(S+'style.css')
# 글꼴: 화면에 쓰는 글자만
txt=''.join(sorted(set(c for f in JS+['style.css','index.tpl.html'] for c in rd(S+f) if ord(c)>31)))+'0123456789'
font=''; FT='/home/claude/ref/npm/f2/'
import glob
for fam,wt,css_w in (('hahmlet','800','800 900'),('ibm-plex-sans-kr','600','500 700')):
    for sub,rng in (('korean','U+AC00-D7AF,U+3130-318F'),('latin','U+20-FF,U+2000-206F,U+25A0-25FF')):
        src=glob.glob(FT+f'fontsource-{fam}-*/package/files/{fam}-{sub}-{wt}-normal.woff2')[0]; out=f'/tmp/f_{fam}_{sub}.woff2'
        subprocess.run([sys.executable,'-m','fontTools.subset',src,'--text='+txt,'--flavor=woff2','--output-file='+out,'--layout-features=*'],check=True)
        font+=f"@font-face{{font-family:'{'Hahmlet' if fam=='hahmlet' else 'IBM Plex Sans KR'}';font-weight:{css_w};src:url(data:font/woff2;base64,{b64(out)}) format('woff2');unicode-range:{rng}}}\n"; print(fam,sub,os.path.getsize(out))
ref=rd('/home/claude/ref/c1/index.html'); m=re.search(r'<style>/\* 5001 games 로고.*?</style>\s*<div id="logo".*?</div>',ref,re.S); assert m
logo=m.group(0)+"\n<script>{const b=document.getElementById('logo');const k=()=>b.remove();b.addEventListener('animationend',e=>{if(e.target===b)k()});setTimeout(k,6500)}</script>"
aud="/* 소리의 자리: tools/audio.py 로 계산해 만든 것. 파일은 audio/ 에 있다 */\nconst AUDIO = "+json.dumps({'meta':json.load(open(R+'audio/meta.json')),'vo':json.load(open(R+'voice/meta.json')),'vs':json.load(open(R+'voice/scene.json')) if os.path.exists(R+'voice/scene.json') else {}})+";"
js='\n'.join(f'<script>\n{rd(S+f)}</script>' for f in JS[:I])+f'\n<script>\n{aud}\n</script>\n'+'\n'.join(f'<script>\n{rd(S+f)}</script>' for f in JS[I:])
for a,b in (('/*FONT*/',font),('/*CSS*/',css),('<!--LOGO-->',logo),('<!--JS-->',js)): assert h.count(a)==1,a; h=h.replace(a,b)
open(R+'index.html','w',encoding='utf8').write(h); v=re.search(r"const VER = '([^']+)'",rd(S+'data.js')).group(1); os.makedirs(R+'versions',exist_ok=True); open(R+f'versions/temenos-v{v}.html','w',encoding='utf8').write(h); print('index.html',len(h.encode())//1024,'KB v'+v)
