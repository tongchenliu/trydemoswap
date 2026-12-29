from PIL import Image
from playwright.sync_api import sync_playwright
import io
U='file:///home/claude/match3/index.html'
def browser(p): return p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--disable-background-networking","--disable-component-update"])
def page(b,w,h,errs,touch=True,loc='zh-CN',d=1,hold=True,save=None):
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=d,has_touch=touch,locale=loc)
    if save: c.add_init_script("if(!sessionStorage.z){sessionStorage.z=1;localStorage.lemurmatch=%r}"%save)
    q=c.new_page();q.on('pageerror',lambda e:errs.append(str(e)));q.on('console',lambda m:errs.append(m.text) if m.type in('error','warning') else None);q.goto(U);q.wait_for_timeout(250)
    if hold: q.evaluate("lemurmatch.hold=true")
    return q
def shot(q): return Image.open(io.BytesIO(q.screenshot())).convert('RGB')
def sheet(fr,path,cols,size=None):
    if size: fr=[f.resize(size,Image.LANCZOS) for f in fr]
    w,h=fr[0].size;s=Image.new('RGB',(cols*w,((len(fr)+cols-1)//cols)*h))
    for i,f in enumerate(fr): s.paste(f,((i%cols)*w,(i//cols)*h))
    s.save(path,quality=88)
