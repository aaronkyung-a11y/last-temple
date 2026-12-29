# v2.1 이야기 마무리 그림 넷
from PIL import Image
R='/home/claude/temenos/'
for k in ('e_troy','e_sea','e_dead','e_labor'):
    im=Image.open(R+f'art/v21/{k}.png').convert('RGB'); w,h=im.size; im.save(R+f'story/{k}.webp',quality=82,method=6)
