from util import *
import sys
DEF={"kinds":5,"moves":20,"goals":{"k3":60,"baby":3,"nut":6},"m":["01234012","n1Nv3V4o","2c401c30","12340123","40123401","23401234","01234012","34012340"],"u":["        ","        ","bllb BLB","        ","        ","        ","        ","        "]}
SC={"run":[(26,1)],"egg":[(27,3)],"hawk":[(27,4)],"cross":[(27,1),(28,2)],"band":[(27,1),(28,3)],"quake":[(27,3),(28,3)],"troop":[(27,4),(28,1)],"eggs":[(27,4),(28,3)],"sky":[(27,4),(28,4)]}
with sync_playwright() as p:
    b=browser(p);e=[]
    for name in (sys.argv[1:] or SC):
        q=page(b,390,844,e);f=[]
        q.evaluate("""([d,l])=>{const G=lemurmatch.begin(3,{seed:5,def:d});window.G=G;lemurmatch.tick(3);l.forEach(([i,k])=>{G.P[i].s=k;if(k===4)G.P[i].k=-1});lemurmatch.sync();lemurmatch.set({said:{helper:1,two:1}});lemurmatch.swap(27,name==='run'?26:28)}""".replace("name==='run'","l[0][0]===26"),[DEF,SC[name]])
        for i in range(14):
            q.evaluate("lemurmatch.tick(%f);lemurmatch.draw()"%([.17,.08,.08,.08,.08,.08,.1,.1,.12,.15,.2,.25,.3,.5][i]));f.append(shot(q))
        sheet(f,f'/tmp/m3_{name}.jpg',7,(260,563));print(name,q.evaluate("[lemurmatch.bad,lemurmatch.state().busy,lemurmatch.state().line]"),e[:2])
