# game-icons(CC BY 3.0)에서 쓰는 것만 뽑아 src/icons.js 로 만든다
import json,re,io,sys
S=json.load(open(sys.argv[1]))['icons']; R='/home/claude/temenos/src/'
use=set('trireme dolphin octopus galley greek-temple crossed-swords laurel-crown prayer cavalry minotaur spartan bowman padlock two-coins campfire meeple-group run rally-the-troops upgrade sword-smithing breastplate star-swirl anvil-impact scroll-unfurled hourglass scroll-quill greek-temple gem-necklace star-formation star-gate'.split())
for f in ('data.js','ui.js','hud.js','world.js','main.js','camp.js','story.js','tut.js','data2.js','tale_sea.js','tale_dead.js','tale_labor.js','bless.js','trial.js','trial_ui.js','depth_ui.js','net_ui.js','hunt.js','hunt_ui.js','hold.js','hold_ui.js','st_end.js','tale_end.js'):
    try: s=open(R+f,encoding='utf8').read()
    except FileNotFoundError: continue
    use|=set(re.findall(r"icon: ?'([a-z0-9-]+)'",s))|(set() if f=='bless.js' else set(re.findall(r"(?<![a-z])g: '([a-z0-9-]+)'",s)))|set(re.findall(r"li\('([a-z0-9-]+)'",s))|set(re.findall(r"(?<![a-z])ic\('([a-z0-9-]+)'",s))|set(re.findall(r"(?<![a-z])ic: '([a-z0-9-]+)'",s))
out={}
for k in sorted(use):
    b=S[k]['body']; out[k]=' '.join(re.findall(r' d="([^"]+)"',b)); assert out[k],k
open(R+'icons.js','w',encoding='utf8').write('/* 아이콘: game-icons.net (CC BY 3.0) — Lorc, Delapouite 외 */\nconst ICON = '+json.dumps(out,indent=0)+';\n'); print(len(out),'icons',sum(map(len,out.values())))
