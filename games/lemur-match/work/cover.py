from util import *
src=open('/home/claude/match3/index.html',encoding='utf8').read()
i=src.index("hook.begin=begin;");open('/tmp/m3cover.html','w',encoding='utf8').write(src[:i]+"hook.ev=function(s){return eval(s)};"+src[i:])
COVER=r"""
hook.hold=true;mode='menu';theme=0;back=null;G=Round({level:3});place();g.setTransform(cv.width/1280,0,0,cv.height/720,0,0);W=1280;H=720;
theme=0;var bk;(function(){mode='menu';paint();bk=back})();g.drawImage(bk,0,0,1280,720);
var i,th=THEME[0],S=132,cols=7,rows=5,X0=0,Y0=0;C=S;sprites={};
g.save();g.translate(548,118);g.rotate(-.055);
g.lineJoin='round';g.fillStyle='rgba(20,8,20,.28)';round(-26,-14,cols*S+52,rows*S+60,34);g.fill();
g.fillStyle=th.rim;round(-26,-26,cols*S+52,rows*S+52,34);g.fill();g.fillStyle=th.wood;round(-20,-20,cols*S+40,rows*S+40,29);g.fill();g.fillStyle=th.wood2;round(-14,-14,cols*S+28,rows*S+28,23);g.fill();g.fillStyle=th.rim;round(-6,-6,cols*S+12,rows*S+12,16);g.fill();
var M=['403215','51x3x2','RRRRRR','240e13','315024'],x,y,k;
for(y=0;y<rows;y++)for(x=0;x<cols;x++){g.fillStyle=th.tile[(x+y)%2];round(x*S+2,y*S+2,S-4,S-4,S*.2);g.fill();g.fillStyle='rgba(120,70,20,.07)';round(x*S+2,y*S+S*.74,S-4,S*.26-2,S*.16);g.fill()}
var o=function(k,s){return{id:3,k:k,s:s||0,v:0,n:0,b:0,c:0,sc:1,sq:0,rot:0,a:null,glow:0}};
/* leaves with a baby below */
[[1,3],[2,3]].forEach(function(q){put(spr('l1',C*1.4,function(){litter(1,C)}),(q[0]+.5)*S,(q[1]+.5)*S,1)});
for(y=0;y<rows;y++)for(x=0;x<cols;x++){k=(M[y]+'013524'[y])[x];if(k===undefined||k==='R')continue;var cx0=(x+.5)*S,cy0=(y+.5)*S;t=1.1;
  if(k==='x'){var p=o(x===2?-1:2,x===2?4:3);piece(p,cx0,cy0)}else if(k==='e'){piece(o(3,3),cx0,cy0)}else piece(o(+k),cx0,cy0)}
/* the run through row three */
var ry=2.5*S;for(i=0;i<14;i++){g.fillStyle=i%2?'rgba(255,253,244,.92)':'rgba(44,42,53,.72)';var hh=S*.2*(.35+i/14*.65);g.fillRect(-90+i*S*.262,ry-hh,S*.262+.5,hh*2)}
g.save();g.translate(4.1*S,ry+S*.4);g.scale(1,1);runner(S/36,.12);g.restore();
piece(o(0),5.5*S,ry);
g.restore();
/* juice and fruit in the air */
seed=5;for(i=0;i<46;i++){x=rn(430,1240);y=430-(x-540)*.055+rn(-120,120);var rr=rn(4,12);ell(x,y,rr,rr,0,JUICE[i%6])}
[[470,150,1,-.5,1],[78,92,4,.3,.75],[330,70,0,-.3,.8]].forEach(function(q){g.save();g.translate(q[0],q[1]);g.rotate(q[3]);g.scale(q[4],q[4]);fruit(q[2],S*.42);g.restore()});
log(-20,618,530,th);
g.save();g.translate(236,622);g.scale(4.45,4.45);lemur({t:1.05,lx:.55,ly:-.1,arms:1,open:.9,joy:0,shut:0,sq:0});g.restore();
g.save();g.translate(760,82);g.rotate(-.055);g.scale(1.45,1.45);baby(1,{lx:-.2,ly:.6,open:.7,t:.4});g.restore();
"""
with sync_playwright() as p:
    b=browser(p);e=[];c=b.new_context(viewport={'width':1280,'height':720},locale='zh-CN');q=c.new_page();q.on('pageerror',lambda x:e.append(str(x)));q.goto('file:///tmp/m3cover.html');q.wait_for_timeout(300)
    q.evaluate("s=>{lemurmatch.ev(s)}",COVER);im=shot(q);im.save('/tmp/m3cover.png');im.save('../cover.webp',quality=88,method=6);print(im.size,e)
