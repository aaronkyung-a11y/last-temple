#!/usr/bin/env python3
# 설치되는 앱판을 만든다: index.html(build.py 결과) → 저장소 폴더. build_pwa.py <저장소 폴더>
import sys,os,re,json,hashlib,shutil,glob
R='/home/claude/temenos/'; OUT=os.path.abspath(sys.argv[1])+'/'; URL='https://aaronkyung-a11y.github.io/last-temple/'; NAME='라스트 템플'
DESC='그리스 신화를 싸우며 읽는 애니메이션풍 실시간 전략 게임. 트로이 전쟁 9장, 테세우스와 미노타우로스의 미궁 7장, 오르페우스의 저승 6장, 헤라클레스의 열두 과업 10장, 매번 달라지는 신들의 시련, 친구와 함께 하는 거인 사냥과 신전 지키기, 신 넷과 영웅들의 한 판 싸움. 설치 없이 바로 한다.'
rd=lambda p: open(p,encoding='utf8').read()
def wr(p,s): os.makedirs(os.path.dirname(OUT+p) or OUT,exist_ok=True); open(OUT+p,'w',encoding='utf8',newline='\n').write(s)
def one(s,a,b): assert s.count(a)==1,(s.count(a),a[:80]); return s.replace(a,b)
VER=re.search(r"const VER = '([^']+)'",rd(R+'src/data.js')).group(1)
for d in ('m','img','cut','title','audio','voice','story','hunt'):
    shutil.rmtree(OUT+d,ignore_errors=True); shutil.copytree(R+d,OUT+d,ignore=shutil.ignore_patterns('meta.json','scene.json'))
os.makedirs(OUT+'lib',exist_ok=True); shutil.copy('/home/claude/ref/npm/three/build/three.min.js',OUT+'lib/three.min.js')
shutil.rmtree(OUT+'icons',ignore_errors=True); shutil.copytree(R+'icons',OUT+'icons')
wr('manifest.webmanifest',json.dumps({'id':'./','name':NAME,'short_name':NAME,'description':DESC,'lang':'ko','start_url':'./','scope':'./','display':'fullscreen','display_override':['fullscreen','standalone'],'orientation':'any','background_color':'#000000','theme_color':'#0b1334','categories':['games','entertainment'],'icons':[{'src':'icons/icon-192.png','sizes':'192x192','type':'image/png'},{'src':'icons/icon-512.png','sizes':'512x512','type':'image/png'},{'src':'icons/maskable-512.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]},ensure_ascii=False,indent=1)+'\n')
H=lambda p: hashlib.sha1(open(OUT+p,'rb').read()).hexdigest()[:10]
files=['manifest.webmanifest','lib/three.min.js','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png']+sorted(os.path.relpath(f,OUT) for d in ('m','img','cut','title','audio','voice','story','hunt') for f in glob.glob(OUT+d+'/*'))
man={f:H(f) for f in files}
h=rd(R+'index.html'); h=re.sub(r'<meta name="claude:search"[^>]*>\n','',h)
h=one(h,f'<title>{NAME}</title>\n',f'''<title>{NAME}</title>
<meta name="description" content="{DESC}">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/icon-180.png">
<meta property="og:type" content="website"><meta property="og:title" content="{NAME} · 신들의 신전 전쟁"><meta property="og:description" content="{DESC}"><meta property="og:image" content="{URL}icons/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="{URL}"><meta name="twitter:card" content="summary_large_image">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="apple-mobile-web-app-title" content="{NAME}">
<script>window.PWA=1;window.MAN={json.dumps({k:v for k,v in man.items() if not k.startswith(('manifest','lib','icons'))},separators=(',',':'))};addEventListener('beforeinstallprompt',function(e){{e.preventDefault();window.__bip=e}})</script>
''')
h=one(h,'<script src="https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.min.js"></script>',f'<script src="lib/three.min.js?h={man["lib/three.min.js"]}"></script>')
wr('index.html',h); man={'index.html':H('index.html'),**man}
CORE=['index.html','manifest.webmanifest','lib/three.min.js','icons/icon-192.png','title/p.webp','title/l.webp','img/units.webp','img/skills.webp','img/blds.webp','audio/sfx.mp3','audio/title.mp3','m/clips.json']
wr('sw.js',rd(R+'tools/sw.js').replace('__VER__',VER).replace('__MAN__',json.dumps(man)).replace('__CORE__',json.dumps(CORE)))
wr('VERSION',VER+'\n'); wr('.nojekyll','')
# 소스와 버전별 화면, 변경 기록
for d,s in (('dev/src','src'),('dev/tools','tools'),('dev/test','test')):
    shutil.rmtree(OUT+d,ignore_errors=True); shutil.copytree(R+s,OUT+d,ignore=shutil.ignore_patterns('__pycache__','sim.js','art.js','*.pyc'))
os.makedirs(OUT+'versions',exist_ok=True)
for f in glob.glob(R+'versions/temenos-v*.html'):
    s=rd(f); v=re.search(r'v([\d.]+)\.html',f).group(1); s=s.replace('<head>\n','<head>\n<base href="../">\n',1) if v!='0.1' else s
    if v in ('0.2','0.3','0.4','0.5','0.6'): s=one(s,"img/${{ u: 'units', b: 'blds', s: 'skills' }[k]}.webp","versions/img/${{ u: 'units-%s', b: 'blds-0.6', s: 'skills-0.6' }[k]}.webp"%('0.6' if v=='0.6' else '0.5'))  # 아이콘 모음이 바뀌어도 옛 화면은 그때 그림을 쓴다
    if v.startswith('0.7'): s=one(s,"img/${{ u: 'units', b: 'blds', s: 'skills' }[k]}.webp","${{ u: 'versions/img/units-0.7', b: 'img/blds', s: 'versions/img/skills-0.7' }[k]}.webp")
    wr('versions/'+os.path.basename(f),s)
shutil.rmtree(OUT+'versions/img',ignore_errors=True); shutil.copytree(R+'versions/img',OUT+'versions/img')
wr('CHANGELOG.md','\n'.join(l for l in rd(R+'CHANGELOG.md').split('\n') if '크레딧' not in l or '컷인' in l))
wr('README.md',rd(R+'tools/README.repo.md')); wr('LICENSES.md',rd(R+'tools/LICENSES.repo.md'))
print('앱판',VER,len(files)+1,'개',round(sum(os.path.getsize(OUT+f) for f in man)/1e6,1),'MB, 처음 받는 것',round(sum(os.path.getsize(OUT+f) for f in CORE)/1e6,1),'MB')
