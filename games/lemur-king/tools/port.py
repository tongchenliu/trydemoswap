#!/usr/bin/env python3
"""Turns the finished small games into scenes. Reads the originals, never writes to them.
Every change is checked: when an original moved on, the script says which line no longer fits."""
import re,sys
OUT='/home/claude/king/src/games/'
class S:
    def __init__(s,path,a,b):
        t=open(path,encoding='utf-8').read(); s.t=t[t.index(a)+len(a):t.index(b)]; s.n=path
    def r(s,a,b,n=1):
        c=s.t.count(a)
        if c<1 or (n and c!=n): sys.exit(f'{s.n}: found {c}x: {a[:90]!r}')
        s.t=s.t.replace(a,b); return s
    def cut(s,a,b,new=''):
        if s.t.count(a)!=1: sys.exit(f'{s.n}: start {s.t.count(a)}x: {a[:90]!r}')
        i=s.t.index(a); j=s.t.find(b,i+len(a))
        if j<0: sys.exit(f'{s.n}: no end: {b[:90]!r}')
        s.t=s.t[:i]+new+s.t[j:]; return s
HEAD='''// Copied from the web game by tools/port.py, then fitted in here: shared canvas, sound, lemur and gold.
import { K, tone, hiss, buzz } from "../kit.js";
import { headAt, backAt, neckAt, line, blob, rings, skin } from "../mini.js";
'''
def leap():
    s=S('/home/claude/leap4/index.html','(function(){\n','\n})();\n</script>')
    s.cut('var cv=document','var COL=','var g=K.g,W=960,H=600,S=1,TAU=Math.PI*2,T,zh=true,WORN={},'+'''
ZH={how:"按住蓄力，松开起跳",best:"最好",perfect:"正中间",edge:"好险！",skip:"飞过 {n} 根！",tier:["","绿色！空中再按一下，二段跳","蓝色！跳的落点看得清清楚楚","紫色！空中能跳三次","金色！附近的水果自己飞过来","红色！空中按住，慢慢飘","彩虹！什么都不怕，分数翻倍"],spare:"多了一条命！",five:"连中 5 次，多一条命！",used:"用掉一条命",hint1:"快跳！树枝要塌了",scene:["黄昏的森林","河边","夜里的蘑菇林","石头林","暴风雨来了"],lap:"第 {n} 圈，更难了",stomp:"踩它！",spike:"有刺，别踩！",hit:"踩扁！",twice:"再来一下！",chain:"{n} 连踩！",drop:"掉了一级颜色",spill:"水果撒了！",refill:"跳跃回满！空中还能再跳三下",flock:"红雀来了！踩着它们飞",epic:["","","二连踩","踏风而行","凌空飞渡","追云逐月","云中漫步","云中漫步","九天揽月","九天揽月","狐猴大王"],longest:"最长连踩："},
EN={how:"Hold to charge, let go to leap",best:"Best",perfect:"Dead centre",edge:"Phew!",skip:"Flew past {n}!",tier:["","Green! Press again in the air: double jump","Blue! See where you'll land","Purple! Three jumps in a row","Gold! Fruit flies to you","Red! Hold in the air to float","Rainbow! Nothing can stop you, double points"],spare:"One spare life!",five:"Five in a row: one more life!",used:"Spare life used",hint1:"Jump! This branch is giving way",scene:["Dusk forest","By the river","Mushrooms at night","The stone forest","Storm in the bamboo"],lap:"Round {n}: harder",stomp:"Stomp it!",spike:"Spikes! Keep off",hit:"Squash!",twice:"Once more!",chain:"{n} in a row!",drop:"You lost a colour",spill:"You dropped your fruit!",refill:"Jumps refilled! Three more in the air",flock:"Red birds! Hop from one to the next",epic:["","","Double stomp","Windwalker","Over the treetops","Cloud chaser","Walking on clouds","Walking on clouds","Moon catcher","Moon catcher","Lemur King"],longest:"Longest run: "};
var FONT='"Trebuchet MS","PingFang SC","Microsoft YaHei",system-ui,sans-serif';
''')
    s.cut('var COL=','function size()')
    s.cut('function size()','/* ---- sound and feel','function size(){var q=K.P.size(),w=q.w,h=q.h;S=Math.max(700/w,600/h);W=w*S;H=h*S}\n\n')
    s.cut('/* ---- sound and feel','/* ---- the level','function note(f,t,type,v,to){tone(f,t,type,v||.12,to)}\nfunction thud(v,f){hiss(v,f||700,.16)}\n\n')
    s.r('var G=1500,mode="title"','var G=1500,mode="play"')
    s.cut('var best={1:0,2:0};','function rnd()','var best=0;\n')
    s.cut('function start(n,s){','function live()','''function start(s){
  seed=s||1+Math.floor(Math.random()*2e9);N=[];B=[];F=[];P=[];msg=[];cam=-W*.3;camY=0;zoom=1;stop=0;over=0;shake=0;t=0;warned=false;isBest=false;mode="play";E=[];clk=0;ban=null;sa=sb=0;sm=1;told=flockTold=false;epic=null;punch=0;top=0;
  N.push(bough(0,0,0,190));PL=[lem(0,0)];for(var i=0;i<9;i++)grow();big=null;
}
''')
    s.r(' /* berry, orange, big mango, rare star fruit */',' /* berry, orange, big mango, rare star fruit */',0)
    s.r('p.life++;setTimeout(function(){if(mode==="play")say(T.spare,p.x,p.y-120,"#fff")},900)','p.life++;big={s:T.tier[6]+" "+T.spare,l:3,p:0}')
    s.r('\n  if(f.k===3)rescue(p)}','}')
    s.cut('function rescue(p){','function own(p)')
    s.r('start(1);\n\n','')
    s.r('function mine(p){return!online||p.i===me}\n','')
    s.r('if(p.bub){p.wig=1;note(900+Math.random()*400,.09,"sine",.07,500);return}','')
    s.r('if(!duo&&p.run%5===0)','if(p.run%5===0)')
    s.r('b.on=0;if(b.hole)rescue(p)}','b.on=0}')
    s.r('if(p.held&&mine(p)){p.hold=0}','if(p.held){p.hold=0}')
    s.r('if(p.down||p.bub)return;p.hold=-1;','if(p.down)return;p.hold=-1;')
    s.r('p.downs++;p.down=.01;var q=PL[1-p.i];if(q&&up(q)&&mine(q))jeer(q,true);if(!q||q.away||q.bub||q.down)end()}','p.down=.01;end()}')
    s.cut('function end(){','function comeBack','function end(){if(mode!=="play")return;mode="over";over=t;PL[0].hold=-1}\n')
    s.cut('function comeBack(p,self){','function mend(b)','function comeBack(p){var b=N[p.at];mend(b);p.down=0;p.flo=true;p.air=true;p.hops=0;p.spin=0;p.vx=0;p.vy=0;p.inv=Math.max(p.inv,1.6);p.x=b.x;p.y=b.y-190;p.rot=0;note(520,.3,"sine",.1,880)}\n')
    s.r('  if(count>0){var was=Math.ceil(count);count-=dt;if(Math.ceil(count)!==was&&count>0)note(520,.09,"triangle",.1);if(count<=0){mode="play";note(780,.2,"triangle",.14,1040)}}\n','')
    s.r('    if(on&&b.gone&&!mine(on))mend(b);\n','')
    s.r('+(duo?.8:0);b.warn','+0;b.warn').r('if(on&&mine(on)){thud','if(on){thud')
    s.r('    if(online&&!mine(p)&&mode!=="count"){ghost(p,dt);continue}\n','')
    s.cut('  if(mode==="play"&&duo&&live()','  look(dt);')
    s.r('  if(p.bub){drift(p,dt);if(!up(PL[1-p.i])&&!PL[1-p.i].down&&PL[1-p.i].bub)end();return}\n  if(lag(p)){p.run=0;comeBack(p);return}\n','')
    s.r('if(p.down>.8){p.down=0;p.bub=1;p.air=false;p.rot=0}return','return')
    s.r('p.x+=(b.x+(p.i?24:-24)-p.x)*dt*4;','p.x+=(b.x-p.x)*dt*4;')
    s.cut('function lag(p){','function magnet(p,dt)'); s.cut('/* a bubble follows','function look(dt){')
    s.cut('function look(dt){','/* ---- playing with','''function look(dt){var p=PL[0];if(p.down)return;var x=p.x+(p.air?60:0)-W*.3,y=p.y*.45;cam+=(x-cam)*(1-Math.exp(-4.2*dt));camY+=(Math.max(-90,Math.min(70,y))-camY)*(1-Math.exp(-3*dt))}

''')
    s.cut('/* ---- playing with','/* ---- drawing ---- */')
    s.cut('fill();var glow=PL.some(','g.beginPath();g.ellipse(x,y+22+d*.5,15,8','fill();g.fillStyle="rgba(255,214,120,.5)";')
    s.r('  if(glow){g.strokeStyle="rgba(160,236,255,"+(.8-.6*k)+")";g.lineWidth=4;g.beginPath();g.ellipse(x,y+14,w+10+k*14,34+k*8,0,0,TAU);g.stroke()}\n','')
    s.cut('var SKIN=[','function aim(p)','''function lemur(p){
  ribbon(p);if(p.blk>0&&!p.flo&&Math.floor(t*14)%2)return;glow(p);var c=p.hold>=0?power(p):0,sq=p.sq+c*.36,air=p.air&&!p.flo,wob=p.wob>0&&!p.air?p.wob:0,fl=wob?Math.sin(t*34):0,pts=[[-10,-14]],l=skin.b,d=skin.d;g.save();g.translate(p.x+(c>.92?Math.sin(t*70)*1.2:0),p.y);g.rotate(p.rot*.7+(wob?p.wd*(.34*wob+.16*fl*wob):0));if(p.spin>0){g.translate(0,-26);g.rotate((1-p.spin)*TAU);g.translate(0,26)}g.scale(1+sq*.45,1-sq*.55);
  var n=18,sw=Math.sin(t*(air?9:2.4))*(air?5:7);for(var i=1;i<=n;i++){var u=i/n;pts.push([-13-(air?54*u:34*Math.sin(u*2.5))+(air?0:sw*u),-13-(air?14*Math.sin(u*3)-sw*u:66*u-12*u*u)])}
  rings(pts,12);backAt(-3,-22,.3,0,WORN);
  var L=function(a,b,e,f){line([[a,b],[e,f]],7,l);blob(e,f,4.3,3.8,0,d,1.5)};
  if(wob){L(-8,-11,-13,-1+fl*3);L(6,-11,11,-1-fl*3);L(-9,-28,-30,-38-fl*13)}else if(p.glide){L(-9,-12,-30,0);L(9,-12,26,4);L(-8,-26,-28,-42)}else if(air){L(-9,-12,-24,-1);L(-4,-10,-15,6)}else{L(-8,-10,-11,-3);L(6,-10,9,-3)}
  blob(-1,-20,16.5,17.5,.25,l);g.save();g.beginPath();g.ellipse(-1,-20,16.5,17.5,.25,0,TAU);g.clip();g.fillStyle=skin.a;g.beginPath();g.ellipse(6,-18,9,14,.2,0,TAU);g.fill();g.restore();neckAt(8,-29,.29,0,WORN);
  if(wob)L(11,-26,31,-40+fl*13);else if(p.glide)L(9,-28,28,-48);else if(air){L(10,-21,29,-20);L(11,-26,30,-33)}else L(11,-23,17,p.flo?-46:-9);
  headAt(9,-47,.3,-p.rot*.35,{lx:1,ly:air&&p.vy>0?.5:p.hold>=0?-.4:0,eyes:p.down?"wow":p.lit>0||p.rain>0?"happy":wob||air&&p.vy>520?"wow":"open",mouth:wob||p.down?"o":"smile",open:wob||p.down?.7:air?.45:p.rain>0?.6:0,brow:c>.3?.7:0,ear:air?.6:0},WORN);g.restore();
  if(p.flo){g.save();g.translate(p.x+17,p.y-58);g.fillStyle="#7db45a";g.beginPath();g.moveTo(-42,8);g.quadraticCurveTo(0,-46,42,8);g.quadraticCurveTo(0,-8,-42,8);g.fill();g.strokeStyle="#4c8445";g.lineWidth=3;g.beginPath();g.moveTo(0,-18);g.lineTo(0,12);g.stroke();g.restore()}
}
''')
    s.r('if(p.hold<0||p.air||(online&&p.i!==me))return;','if(p.hold<0||p.air)return;').r('g.strokeStyle=duo?COL[p.i]:c>.8','g.strokeStyle=c>.8')
    s.cut('function button(s,x,y,w,h,run,main,px)','function meter(p,x,y,w)')
    s.r('for(var i=0;i<p.life;i++){g.font="16px "+FONT;g.textAlign="center";g.textBaseline="middle";g.fillText("\\ud83d\\udc9b",x+w/2+14+i*19,y+1)}','for(var i=0;i<p.life;i++){var hx=x+w/2+17+i*21;g.beginPath();g.moveTo(hx,y+8);g.bezierCurveTo(hx-14,y-1,hx-7,y-12,hx,y-4);g.bezierCurveTo(hx+7,y-12,hx+14,y-1,hx,y+8);g.lineWidth=4;g.strokeStyle="rgba(24,22,52,.75)";g.stroke();g.fillStyle="#ffd24a";g.fill()}')
    s.r('if(!duo&&p.run>0&&mode==="play")','if(p.run>0&&mode==="play")')
    s.cut('function shade(a)','function draw(){')
    s.r('(1+Math.max(0,m.l-.85)*2.4):23,','(1+Math.max(0,m.l-.85)*2.4):H>W?29:23,').r('btn=[];sky();','sky();').r('leafsea();weather();epicDraw();mark();hud();','leafsea();weather();epicDraw();hud();')
    s.r('  var o=online&&me===0?[1,0]:[0,1];if(mode==="play")PL.forEach(function(p){if(!p.away)aim(p)});o.forEach(function(i){if(PL[i]&&!PL[i].away)lemur(PL[i])});\n','  if(mode==="play")aim(PL[0]);lemur(PL[0]);\n')
    s.r('if(online)send(["k",e.id]);','',2); s.r('if(online)send(["k",e.id])','',0)
    s.r('var sp=PL[online?me:0],top=online?sp.at:hi,','var top=hi,'); s.r('c0=null,','')
    i=s.t.index('  g.save();g.translate(W-34,32);'); s.t=s.t[:i]+'''}
function hud(){var u=H>W?1.4:1,cx=W/2,p=PL[0];text(String(score()),cx,46*u,46*u);if(best)text(T.best+" "+best,20,30*u,17*u,"left","#ffe9c4",700);g.save();g.translate(cx,86*u);g.scale(u,u);meter(p,0,0,150);g.restore();
  if(ban&&!big){g.globalAlpha=Math.max(0,Math.min(1,ban.l*1.5,(2.6-ban.l)*4));text(ban.s,cx,H*.25,Math.min(46*u,W*.075),"center","#fff",700,W-40);if(ban.u)text(ban.u,cx,H*.25+44*u,22*u,"center","#ffe27a");g.globalAlpha=1}
  if(big){g.globalAlpha=Math.min(1,big.l*1.5);text(big.s,cx,134*u,24*u,"center",p.rain>0?"hsl("+Math.round(t*260%360)+",95%,72%)":TIER[Math.min(5,p.tier)].c,700,W-40);g.globalAlpha=1}
  if(p.far===0&&p.hold<0&&!p.air&&mode==="play")text(T.how,cx,H*.27,27*u,"center","#ffe27a",700,W-40)}
/* ---- the scene ---- */
return{
  get S(){return S},get mode(){return mode},get p(){return PL[0]},get N(){return N},score:score,G:G,vel:vel,range:range,
  begin:function(b){zh=K.zh;T=zh?ZH:EN;best=b||0;size();start(host.seed)},resize:size,dress:function(w){WORN=w},
  frame:function(d){if(mode==="play")clk+=d;if(stop>0){stop-=d;d*=.08}var n=d>1/50?4:3;for(var i=0;i<n;i++)step(d/n);if(PL[0].lit>0)PL[0].lit-=d;if(mode==="over"&&t-over>1.05&&!over.told){mode="told";host.over(score())}},
  draw:function(){var c=K.P.canvas;g.setTransform(c.width/W,0,0,c.height/H,0,0);draw()},
  down:function(){press(PL[0])},move:function(){},up:function(){release(PL[0])},key:function(c,on){if(c==="Space"||c==="Enter"||c==="ArrowUp")on?press(PL[0]):release(PL[0])},rest:function(){PL[0].hold=-1;PL[0].held=false}
}}
'''
    s.t=s.t.replace('mode==="over"){if(p.air','mode!=="play"){if(p.air')
    s.r('  if(mode==="title"||mode==="menu")x=PL[0].x-W*.3;\n','',0) if 'mode==="menu")x=' in s.t else None
    open(OUT+'leap.js','w',encoding='utf-8').write(HEAD+'export function leap(host){\n'+s.t)
def catch():
    s=S('/home/claude/catch/index.html','(function(){\n','\nvar last=0,acc=0;')
    s.t=re.sub(r'(?<![\w.#"$])K(?![\w"])','K1',s.t)  # its own scale factor; K is the shared kit here
    s.cut('var cv=document','/* The field is always',"""var g=K.g,TAU=Math.PI*2,W=420,H=900,S=1,FW=420,FX=0,K1=1,GY=700,TOP=70,MOUTH=600,WORN={},T,
ZH={how:"左右滑，张嘴接水果",wave:"第 {n} 波",fever:"疯狂时间！",feverS:"随便接，全都双倍",dodge:"躲开！",streak:"连接 {n}",wow:["好！","厉害！","停不下来！","狐猴之王！"],heart:"加一颗心"},
EN={how:"Slide to catch the fruit",wave:"Wave {n}",fever:"Fruit frenzy!",feverS:"Grab anything, all double",dodge:"Dodge!",streak:"{n} in a row",wow:["Nice!","Great!","Unstoppable!","Lemur king!"],heart:"One more heart"};
var FONT='"Trebuchet MS","PingFang SC","Microsoft YaHei",system-ui,sans-serif';
""")
    s.r('var w=innerWidth||390,h=innerHeight||800,d=Math.min(devicePixelRatio||1,2);','var q=K.P.size(),w=q.w,h=q.h;').r('cv.width=Math.round(w*d);cv.height=Math.round(h*d);g.setTransform(cv.width/W,0,0,cv.height/H,0,0);','')
    s.r('var back=null;addEventListener("resize",size);','var back=null;')
    s.cut('var ac=null,mute=false','function piano(','var quiet=false;\nfunction noise(v,f,t,type,wait){hiss(v,f,t,type,wait)}\n')
    s.cut('function buzz(ms)','\n/* ---- what falls')
    s.r('var mode="title"','var mode="play"').r('try{best=+localStorage.getItem("catch.best")||0}catch(e){}\nsize();\n','')
    s.r('function play(){reset();mode="play";cv.focus();','function play(){reset();mode="play";')
    s.r('if(score>best){isBest=best>0;best=score;try{localStorage.setItem("catch.best",best)}catch(e){}}','')
    s.r('if(mode==="title")me.to=.5+Math.sin(t*.9)*.2;','')
    s.cut('/* ---- input ---- */','/* ---- drawing ---- */','function aim(x){me.to=clamp((x-FX)/FW,.05,.95)}\n\n')
    s.r('var c=document.createElement("canvas"),m=g,i,x,s;c.width=cv.width;c.height=cv.height;','var cv=K.P.canvas,c=K.P.offscreen(cv.width,cv.height),m=g,i,x,s;')
    s.cut('function lemur(){','function star(x,y,r,c)','''function lemur(){
  var x=X(me.x),z=1.3*K1,still=Math.abs(me.v)<.12,bob=still?Math.sin(t*3)*.6:Math.abs(Math.sin(me.run))*3.4,sq=me.sq+(still?Math.sin(t*3)*.012:0),fat=1+me.fat*.42,i,q,pts=[[-10,-14]],l=skin.b,d=skin.d;
  ell(x,GY+1,30*K1*(1+me.fat*.2),6*K1,0,"rgba(30,50,20,.28)");
  if(me.hurt>0&&me.hurt<1.25&&mode==="play"&&Math.sin(t*44)>.35)g.globalAlpha=.35;
  g.save();g.translate(x,GY+1);g.scale(z*me.dir,z);g.rotate(me.lean*me.dir);g.scale(1+sq*.5,1-sq*.55);g.translate(0,-bob);
  var tl=me.tail;me.tail*=me.dir;for(i=1;i<=18;i++){q=tailAt(0,0,i,18);pts.push([clamp(q[0]-4,-74,50),q[1]])}me.tail=tl;rings(pts,12);backAt(-1,-22,.32,0,WORN);
  /* legs run, arms reach up */
  var s=still?0:1,L=function(a,b,e,f){line([[a,b],[e,f]],7,l);blob(e,f,4.6,4,0,d,1.5)},up=me.open,lk=me.look*me.dir;
  L(-7,-11,-9+Math.sin(me.run)*13*s,-3-Math.max(0,Math.cos(me.run))*7*s);L(6,-11,8-Math.sin(me.run)*13*s,-3-Math.max(0,-Math.cos(me.run))*7*s);
  blob(-1,-20,16.5*fat,17.5*(1+me.fat*.12),.1,l);g.save();g.beginPath();g.ellipse(-1,-20,16.5*fat,17.5*(1+me.fat*.12),.1,0,TAU);g.clip();ell(2,-17,10.5*fat,14.5*(1+me.fat*.1),.1,skin.a);g.restore();neckAt(2,-30,.3,0,WORN);
  L(-10*fat,-27,-18-4*up,-20-32*up);L(12*fat,-27,20+5*up,-20-32*up);
  /* head: looks up at what is coming, mouth wide open */
  var o=me.chew>.21?1:me.chew>0?Math.abs(Math.sin(me.chew*30))*.6:up,big=1+me.cheek*.06;g.translate(3+lk*4,-48);g.scale(big,1);
  headAt(0,0,.31,lk*.28,{lx:lk,ly:-up,eyes:me.dizzy>0?"dizzy":me.chew>.05&&me.chew<.24||fever>0&&up<.3?"happy":me.hurt>0?"wow":"open",mouth:me.dizzy>0?"o":"smile",open:me.dizzy>0?.5:o*1.25,blush:me.cheek,ear:me.dizzy>0?.8:-up*.4},WORN);
  g.restore();g.globalAlpha=1;
  if(me.dizzy>0)for(i=0;i<3;i++){var a=t*5+i*TAU/3;star(x+Math.cos(a)*24*K1,GY-94*K1+Math.sin(a)*6*K1,5*K1,"#ffe27a")}}
''')
    s.cut('function button(s,x,y,w,h,run,px)','function item(o)')
    s.r('btn=[];if(!back)paint();','if(!back)paint();').r('if(!window.catching.clean)hud()}','hud()}')
    s.cut('function sample(k,x,y,z)','function hud(){')
    s.r('  if(mode==="play"){\n    text(String(score),cx,34,42);','  {\n    text(String(score),cx,34,42);')
    s.r('if(label&&!paused)','if(label)').r('if(tipT>0){','if(tipT>0&&mode==="play"){')
    i=s.t.index('    if(paused){shade(.5)'); s.t=s.t[:i].rstrip()+'''}}
/* ---- the scene ---- */
var acc=0,told=false;
return{
  get S(){return S},get mode(){return mode},score:function(){return score},get me(){return me},get hearts(){return hearts},items:function(){return items.map(function(o){return{k:o.k,x:(o.sx-FX)/FW,u:(now-o.t0)/o.fall,left:o.at-now,bad:!!KIND[o.k].bad,p:KIND[o.k].p}})},
  begin:function(b){T=K.zh?ZH:EN;best=b||0;size();told=false;acc=0;me.x=me.to=.5;me.v=0;play()},resize:size,dress:function(w){WORN=w},
  frame:function(d){if(stop>0){stop-=d;d*=.08}acc+=d;while(acc>=1/120){step(1/120);acc-=1/120}if(mode==="over"&&t-overAt>1.3&&!told){told=true;host.over(score)}},
  draw:function(){var c=K.P.canvas;g.setTransform(c.width/W,0,0,c.height/H,0,0);draw()},
  down:function(x){aim(x)},move:function(x){aim(x)},up:function(){},hover:true,
  key:function(c,on){if(c==="ArrowLeft"||c==="KeyA"){if(on&&!keys.l)me.to=me.x;keys.l=on?1:0}else if(c==="ArrowRight"||c==="KeyD"){if(on&&!keys.r)me.to=me.x;keys.r=on?1:0}},rest:function(){keys.l=keys.r=0},silent:function(v){quiet=v}
}}
'''
    open(OUT+'catch.js','w',encoding='utf-8').write(HEAD+'export function catcher(host){\n'+s.t)
if __name__=='__main__':
    for n in sys.argv[1:] or ['leap','catch']: {'leap':leap,'catch':catch}[n](); print(n,'ok')
