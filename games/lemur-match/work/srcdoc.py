from util import *
import sys
e=[];h=open(sys.argv[1],encoding='utf8').read()
with sync_playwright() as p:
    b=browser(p);b.on('disconnected',lambda x:print('BROWSER GONE'));q=b.new_page();q.on('crash',lambda x:print('CRASH'));q.on('pageerror',lambda x:e.append(str(x)))
    try:
        q.set_content('<iframe sandbox="allow-scripts" style="width:390px;height:590px;border:0" srcdoc="'+h.replace('&','&amp;').replace('"','&quot;')+'"></iframe>');q.wait_for_timeout(1000);print(len(q.frames),e)
    except Exception as x: print('FAILED',str(x)[:90])
