from util import *
DEF={"kinds":5,"moves":20,"goals":{"k3":30,"baby":3,"nut":6},"m":["01234012","n1Nv3V4o","2c401c30","12340123","40123401","23401234","01234012","34012340"],"u":["        ","        ","bllb BLB","        ","        ","        ","        ","        "]}
with sync_playwright() as p:
    b=browser(p);e=[];f=[]
    for w,h in ((390,844),):
        q=page(b,w,h,e,d=2)
        q.evaluate("d=>{const G=lemurmatch.begin(3,{seed:5,def:d});window.G=G;lemurmatch.tick(3)}",DEF)
        # put helpers down
        q.evaluate("""()=>{const G=window.G,s=(i,k)=>{G.P[i].s=k;if(k===4)G.P[i].k=-1};s(26,1);s(28,2);s(30,3);s(42,4);lemurmatch.sync();lemurmatch.set({said:{helper:1,two:1}});lemurmatch.draw()}""")
        im=shot(q);f.append(im)
    im.save('/tmp/m2.png');print(im.size,e)
    im.crop((0,480,780,1320)).save('/tmp/m2c.jpg',quality=90)
