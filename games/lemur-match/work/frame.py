from util import *
import http.server,threading,functools
e=[]
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory='/home/claude/match3')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='/home/claude/match3'));port=srv.server_address[1];threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=browser(p);c=b.new_context(viewport={'width':800,'height':620},locale='en-GB');q=c.new_page();q.on('pageerror',lambda x:e.append('E '+str(x)));q.on('crash',lambda x:e.append('CRASH'));q.on('console',lambda m:e.append(m.type+' '+m.text))
    q.route('**/host.html',lambda r:r.fulfill(content_type='text/html',body='<body style="margin:0"><iframe sandbox="allow-scripts" allow="autoplay" style="width:390px;height:590px;border:0" src="/index.html"></iframe>'))
    q.goto(f'http://127.0.0.1:{port}/host.html');q.wait_for_timeout(1200);f=q.frames[1];print(f.evaluate("lemurmatch.state().mode"),f.evaluate("(()=>{try{localStorage;return 'storage'}catch(e){return 'no storage'}})()"))
    q.mouse.click(195,250);q.wait_for_timeout(1600);print(f.evaluate("lemurmatch.state().mode"));m=f.evaluate("()=>{const m=lemurmatch.best();return[lemurmatch.px(m.a),lemurmatch.px(m.b),lemurmatch.state().G.moves]}")
    q.mouse.move(*m[0]);q.mouse.down();q.mouse.move(*m[1],steps=3);q.mouse.up();q.wait_for_timeout(1500);print(m[2],f.evaluate("lemurmatch.state().G.moves"));shot(q).save('/tmp/m7.png');print(e)
srv.shutdown()
