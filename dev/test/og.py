# 공유할 때 뜨는 그림(1200x630)
import sys; sys.path.insert(0,'/home/claude/temenos/test'); from shot import *
from PIL import Image
with sync_playwright() as p:
    b,c,pg=open_page(p,1200,630,1.5,url=''); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); time.sleep(7); pg.add_style_tag(content='#title .tap,#title .ap,#title small{display:none!important}#title .nm{top:21vh!important;left:2%!important;animation:none!important}#title h1:after{display:none}'); pg.evaluate("()=>{const a=document.querySelector('#title .art'); a.querySelector('video')?.remove(); a.classList.add('mv'); a.querySelector('.im').style.backgroundImage='url(/art/title/l.png)'}"); time.sleep(2.5); pg.screenshot(path='/tmp/og.png'); b.close()
Image.open('/tmp/og.png').convert('RGB').resize((1200,630),Image.LANCZOS).save('/home/claude/temenos/icons/og.jpg',quality=88)
