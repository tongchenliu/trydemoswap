// Copied from the web game by tools/port.py, then fitted in here: shared canvas, sound, lemur and gold.
import { K, tone, hiss, buzz } from "../kit.js";
import { headAt, backAt, neckAt, line, blob, rings, skin } from "../mini.js";
export function catcher(host){
var g=K.g,TAU=Math.PI*2,W=420,H=900,S=1,FW=420,FX=0,K1=1,GY=700,TOP=70,MOUTH=600,WORN={},T,
ZH={how:"左右滑，张嘴接水果",wave:"第 {n} 波",fever:"疯狂时间！",feverS:"随便接，全都双倍",dodge:"躲开！",streak:"连接 {n}",wow:["好！","厉害！","停不下来！","狐猴之王！"],heart:"加一颗心"},
EN={how:"Slide to catch the fruit",wave:"Wave {n}",fever:"Fruit frenzy!",feverS:"Grab anything, all double",dodge:"Dodge!",streak:"{n} in a row",wow:["Nice!","Great!","Unstoppable!","Lemur king!"],heart:"One more heart"};
var FONT='"Trebuchet MS","PingFang SC","Microsoft YaHei",system-ui,sans-serif';
/* The field is always 420 wide in its own units, so every screen shape is equally hard. */
function size(){
  var q=K.P.size(),w=q.w,h=q.h;S=Math.max(420/w,520/h);W=w*S;H=h*S;
  FW=W<=480?W:Math.min(520,W*.62);FX=(W-FW)/2;K1=W<=480?W/420:1.12;GY=H>W?Math.min(H*.82,H-92):H-54;TOP=H>W?Math.max(106,H*.14):96;MOUTH=GY-74*K1;back=null}
var back=null;

/* ---- sound: every catch in a row is one note higher ---- */
var quiet=false;
function noise(v,f,t,type,wait){hiss(v,f,t,type,wait)}
function piano(f,v,wait){tone(f,.55,"triangle",v,0,wait);tone(f*2,.3,"sine",v*.45,0,wait);tone(f*3,.12,"sine",v*.18,0,wait)}
var STEP=[0,2,4,7,9];
function pitch(n){var k=n<20?n:15+[0,2,4,2,3,1,4,3][(n-20)%8];return 261.63*Math.pow(2,(STEP[k%5]+12*Math.floor(k/5)+(fever>0?2:0))/12)}

/* ---- what falls: r size, p points ---- */
var KIND={orange:{r:17,p:1,c:"#ff9327"},lychee:{r:15,p:1,c:"#f2476a"},banana:{r:19,p:2,c:"#ffd93b"},mango:{r:24,p:4,c:"#ffb02e"},gold:{r:22,p:12,c:"#fff0a0"},cone:{r:17,bad:1,c:"#5a4038"},wasp:{r:16,bad:1,c:"#2b2430"},heart:{r:16,p:0,c:"#ff6f8f"}};
var mode="play",t=0,now=0,score=0,hearts=3,streak=0,longest=0,best=0,isBest=false,wave=0,items=[],plan=[],bits=[],pops=[],splats=[],gulps=[],fever=0,feverAt=15,fevers=0,waveEnd=0,shake=0,stop=0,flash=0,overAt=0,beat=0,label=null,seenBad=false,tipT=0,paused=false,glow=0,bg=0;
var me={x:.5,v:0,to:.5,dir:1,lean:0,lv:0,sq:0,sv:0,run:0,open:0,chew:0,fat:0,hurt:0,dizzy:0,tail:0,tv:0,look:0,skid:0,cheek:0};
var keys={l:0,r:0},pid=null;
function rnd(a,b){return a+Math.random()*(b-a)}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function clamp(v,a,b){return v<a?a:v>b?b:v}

/* ---- waves: fruit lands on a steady beat along a line you can follow with one finger ---- */
function level(n){var h=Math.min(1,(n-1)/10),x=Math.max(0,n-9);return{n:n,beat:Math.max(.27,.74-.35*Math.pow(h,.8)-x*.012),fall:Math.max(.95,2.5-1.1*Math.pow(h,.75)-x*.04),move:.66+.62*h,bad:n<2?0:Math.min(.68,.26+.06*(n-1))+x*.02,gap:.3-.1*h,count:Math.round(13+n*2)}}
function path(n,step){ /* n landing places between .1 and .9, never further apart than a finger can go */
  var a=[],x=clamp(me.x,.15,.85),kind=0,left=0,dir=1,amp=0,i,c=x;
  for(i=0;i<n;i++){
    if(left<=0){kind=Math.floor(Math.random()*4);left=3+Math.floor(Math.random()*4);dir=x>.6?-1:x<.4?1:Math.random()<.5?1:-1;amp=rnd(.45,1);c=x}
    if(kind===0)x+=dir*step*amp;                       /* one long run */
    else if(kind===1)x=c+(left%2?1:-1)*step*.5*amp;    /* left, right, left */
    else if(kind===2)x+=(left===2?dir*step:rnd(-.02,.02)); /* a little pile, then a dash */
    else x+=dir*Math.sin(left*1.25)*step*.9*amp;       /* a curve */
    if(x<.1){x=.1+(.1-x);dir=1}if(x>.9){x=.9-(x-.9);dir=-1}
    x=clamp(x,.1,.9);a.push(x);left--}
  return a}
function build(n){
  var L=level(n),xs=path(L.count,L.move*L.beat),t0=now+.45+L.fall,i,k,x,at;waveEnd=t0+L.count*L.beat;
  for(i=0;i<xs.length;i++){k=Math.random();plan.push({at:t0+i*L.beat,x:xs[i],fall:L.fall,k:i===xs.length-1?"mango":k<.5?"orange":k<.78?"lychee":k<.94?"banana":"mango"})}
  /* one golden fruit off the line: worth leaving it for */
  if(n>1&&Math.random()<.75){i=Math.floor(rnd(.35,.8)*xs.length);x=xs[i];plan.push({at:t0+(i+.5)*L.beat,x:x>.5?rnd(.1,x-.24):rnd(x+.24,.9),fall:L.fall*.92,k:"gold"})}
  if(hearts<3&&n>2&&n%2===1)plan.push({at:t0+L.beat*2.5,x:clamp(xs[2]+(xs[2]>.5?-.16:.16),.1,.9),fall:L.fall*1.15,k:"heart"});
  for(i=1;i<xs.length-1;i++)if(Math.random()<L.bad){at=i+rnd(.3,.7);x=xs[i]+(xs[i+1]-xs[i])*(at-i);var s=Math.random()<.5?-1:1,g1=L.gap+rnd(0,.24),q=x+s*g1;if(q<.06||q>.94)q=x-s*g1;if(q<.04||q>.96)continue;
    k=n>3&&Math.random()<Math.min(.45,.12+n*.03)?"wasp":"cone";plan.push({at:t0+at*L.beat,x:q,fall:k==="wasp"?L.fall*1.25:L.fall*rnd(.8,1),k:k})}
  plan.sort(function(a,b){return a.at-a.fall-(b.at-b.fall)});
  if(n>1){label={s:T.wave.replace("{n}",n),l:1.5};tone(392,.12,"triangle",.07);tone(523,.2,"triangle",.07,0,.1)}
}
function rain(){var n=36,i,x=me.x,c=.5;for(i=0;i<n;i++){x=.5+Math.sin(i*.42+c)*.36+rnd(-.05,.05);var k=Math.random();plan.push({at:now+.95+i*.185,x:clamp(x,.07,.93),fall:1.15,k:k<.36?"orange":k<.6?"lychee":k<.82?"banana":k<.965?"mango":"gold"})}}
function startFever(){fever=7.6;fevers++;plan=[];items.forEach(function(o){if(KIND[o.k].bad&&!o.done){o.done=1;puff(o.sx,o.sy,"#fff6c8",9,170)}});rain();waveEnd=now+7.9;label={s:T.fever,l:2.2,big:1};beat=0;[0,4,7,12].forEach(function(s,i){piano(523*Math.pow(2,s/12),.13,i*.07)});buzz(40);shake=6}

function reset(){now=0;score=0;hearts=3;streak=0;longest=0;wave=1;items=[];plan=[];bits=[];pops=[];splats=[];gulps=[];fever=0;feverAt=15;fevers=0;shake=0;stop=0;flash=0;isBest=false;label=null;seenBad=false;paused=false;me.hurt=me.dizzy=me.chew=me.fat=me.cheek=0;build(1);tipT=3.6}
function play(){reset();mode="play";tone(440,.12,"triangle",.1,660)}
function end(){mode="over";overAt=t;items.forEach(function(o){if(!o.done){o.done=1;puff(o.sx,o.sy,"#fff",5,90)}});plan=[];fever=0;me.dizzy=9;[0,-3,-7,-12].forEach(function(s,i){tone(392*Math.pow(2,s/12),.3,"triangle",.12,0,.12+i*.15)})}

function X(f){return FX+f*FW}
function puff(x,y,c,n,sp){if(quiet)return;for(var i=0;i<n;i++){var a=Math.random()*TAU,s=sp*(.3+Math.random())*K1;bits.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-sp*.5,l:1,c:c,r:(2+Math.random()*4)*K1})}}
function pop(s,x,y,c,px){if(!quiet)pops.push({s:s,x:x,y:y,l:1,c:c,px:px})}
function mult(){return(streak>=25?3:streak>=10?2:1)*(fever>0?2:1)}

function eat(o){
  var q=KIND[o.k],x=X(me.x);o.done=1;
  if(o.k==="heart"){hearts=Math.min(3,hearts+1);pop(T.heart,x,GY-120*K1,"#ff6f8f",20);[0,4,7].forEach(function(s,i){piano(659*Math.pow(2,s/12),.1,i*.06)});puff(o.sx,o.sy,"#ff9db3",14,150);me.sq=.2;return}
  if(!quiet)gulps.push({k:o.k,x:o.sx-x,y:o.sy,l:1,a:o.a});var before=mult();streak++;longest=Math.max(longest,streak);var m=mult(),pts=q.p*m;score+=pts;
  piano(pitch(streak-1),q.p>3?.17:.13);noise(.1,1900,.05,"bandpass");if(q.p>=4){piano(pitch(streak-1)*1.5,.09,.05);buzz(18);stop=.035;shake=Math.max(shake,2.5)}else buzz(8);
  if(o.k==="gold"){[12,16,19,24].forEach(function(s,i){piano(262*Math.pow(2,s/12),.1,.05+i*.05)});stop=.07;flash=.35;puff(o.sx,o.sy,"#ffe98a",22,260)}
  puff(x+me.dir*4*K1,GY-54*K1,q.c,o.k==="mango"?13:7,140);pop("+"+pts,o.sx+rnd(-8,8),MOUTH-22*K1,o.k==="gold"?"#ffe27a":"#fff",o.k==="gold"?34:q.p>3?27:21);
  me.chew=.3;me.sq=.16+q.r*.007;me.cheek=1;me.fat=Math.min(1,me.fat+.035);
  if(m>before&&fever<=0){pop("×"+m,x,GY-128*K1,"#ffe27a",36);tone(784,.2,"triangle",.1,1175,.05)}
  if(streak%10===0&&streak>9)pop(T.wow[Math.min(3,streak/10-1)],x,GY-150*K1,"#ffe27a",25);
  if(fever<=0&&streak>=feverAt){feverAt=streak+36+25;startFever()}
}
function miss(o){
  splats.push({x:o.sx,l:1,c:KIND[o.k].c,r:KIND[o.k].r*K1,k:o.k});puff(o.sx,GY-4,KIND[o.k].c,5,90);noise(.07,420,.09);if(fever>0||o.k==="heart"||o.k==="gold")return;
  if(streak>4){tone(330,.28,"triangle",.09,150);pop("…",o.sx,GY-26*K1,"#fff",24)}streak=0;feverAt=fevers?22:15;me.fat*=.6}
function hurt(o){
  o.done=1;if(me.hurt>0||fever>0)return;hearts--;streak=0;feverAt=fevers?22:15;me.hurt=1.5;me.dizzy=.75;me.fat=0;me.sq=.5;shake=13;flash=0;stop=.09;buzz([50,30,60]);noise(.35,500,.2);tone(210,.35,"sawtooth",.1,70);puff(o.sx,o.sy,"#4a3540",12,200);puff(X(me.x),GY-90*K1,"#fff3b0",7,150);if(hearts<=0)end()}

/* ---- one step ---- */
function step(dt){
  t+=dt;var i,o,q;
  /* the lemur goes where the finger is, at once, and leans into it */
  var k=(keys.r-keys.l);if(k){me.to=clamp(me.to+k*dt*(1.15+Math.min(.75,(me.kt=(me.kt||0)+dt)*2.2)),.05,.95)}else me.kt=0;
  var was=me.v,want=(me.to-me.x)*(me.dizzy>0?7:30),cap=me.dizzy>0?.5:6;want=clamp(want,-cap,cap);me.v+=(want-me.v)*(1-Math.exp(-(me.dizzy>0?14:60)*dt));me.x=clamp(me.x+me.v*dt,.05,.95);if(mode==="over")me.v*=.9;
  if(Math.abs(me.v)>.12)me.dir=me.v>0?1:-1;me.run+=Math.abs(me.v)*dt*46;
  if(!quiet){if(was*me.v<0&&Math.abs(was)>.9||Math.abs(was)>2.2&&Math.abs(me.v)<1.2&&me.skid<=0){me.skid=.16;noise(.035,2600,.08,"highpass")}
    if(me.skid>0){me.skid-=dt;if(Math.random()<dt*90)bits.push({x:X(me.x)+(was>0?18:-18)*K1,y:GY-2,vx:was*FW*.28+rnd(-30,30),vy:-rnd(20,90),l:.8,c:"#e9dcb4",r:rnd(2,5)*K1})}}
  me.lv+=((clamp(me.v*.16,-.42,.42)-me.lean)*260-me.lv*22)*dt;me.lean+=me.lv*dt;
  me.sv+=(-me.sq*460-me.sv*19)*dt;me.sq+=me.sv*dt;me.tv+=((-me.v*22-me.tail)*90-me.tv*9)*dt;me.tail+=me.tv*dt;me.tail=clamp(me.tail,-46,46);
  me.chew=Math.max(0,me.chew-dt);me.cheek*=Math.exp(-3*dt);if(mode==="play"){me.hurt=Math.max(0,me.hurt-dt);me.dizzy=Math.max(0,me.dizzy-dt)}
  shake*=Math.exp(-8*dt);flash=Math.max(0,flash-dt);if(label&&(label.l-=dt)<0)label=null;glow+=((fever>0?1:0)-glow)*(1-Math.exp(-4*dt));
  for(i=bits.length-1;i>=0;i--){o=bits[i];o.l-=dt*1.7;o.vy+=620*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.y>GY&&o.vy>0){o.y=GY;o.vy*=-.35;o.vx*=.6}if(o.l<=0)bits.splice(i,1)}
  for(i=pops.length-1;i>=0;i--)if((pops[i].l-=dt*1.25)<0)pops.splice(i,1);for(i=splats.length-1;i>=0;i--)if((splats[i].l-=dt*.8)<0)splats.splice(i,1);
  for(i=gulps.length-1;i>=0;i--)if((gulps[i].l-=dt*11)<0)gulps.splice(i,1);
  if(mode!=="play"){me.open*=.9;me.look*=.95;return}
  now+=dt;if(tipT>0)tipT-=dt;
  if(fever>0){fever-=dt;beat-=dt;if(beat<=0){beat+=.37;tone(150,.13,"sine",.24,48);noise(.05,7000,.04,"highpass",.185);tone([131,131,175,196][Math.floor(now/1.48)%4],.17,"triangle",.09,0,.185)}if(fever<=0){feverAt=Math.max(feverAt,streak+25)}}
  while(plan.length&&plan[0].at-plan[0].fall-.32<=now){o=plan.shift();items.push({k:o.k,x:o.x,t0:o.at-o.fall,fall:o.fall,at:o.at,a:rnd(0,TAU),w:rnd(-3,3),ph:rnd(0,TAU),sx:X(o.x),sy:TOP,done:0})}
  var near=9,look=0,mx=X(me.x);
  for(i=items.length-1;i>=0;i--){o=items[i];q=KIND[o.k];if(o.done){items.splice(i,1);continue}
    var u=(now-o.t0)/o.fall,r=q.r*K1;
    if(u<0){o.sx=X(o.x)+Math.sin(now*42)*2.4*K1*(1+u);o.sy=TOP}else{
      var y=o.k==="wasp"?u:Math.pow(u,1.45);o.sy=TOP+(MOUTH-TOP)*y;o.a+=o.w*dt;o.sx=X(o.x+(o.k==="wasp"?Math.sin((u-1)*9)*.13*(u<1?1:.4):0));
      var dx=Math.abs(o.sx-mx),lowY=o.sy+r;
      if(q.bad){if(o.sy>MOUTH-10*K1&&u<1.13&&dx<(23+q.r*.55)*K1){hurt(o);if(mode!=="play")return;continue}
        if(!seenBad&&u>.12){seenBad=true;label={s:T.dodge,l:1.5}}}
      else{ /* wide mouth, and a fruit just beside it is pulled in */
        if(o.sy>MOUTH-r*.9&&o.sy<GY-9*K1&&dx<(40+q.r*.62)*K1){eat(o);continue}
        if(u>.8&&dx<72*K1)o.x+=(me.x-o.x)*dt*2.6;
        if(u<1.12&&u>.35){var d=dx/FW+Math.max(0,1-u)*.9;if(d<near){near=d;look=clamp((o.sx-mx)/(70*K1),-1,1)}}}
    }
    if(lowY>GY&&u>0){if(q.bad){o.done=1;puff(o.sx,GY-3,o.k==="cone"?"#7a5a4c":"#fff",4,80);noise(.05,300,.08)}else{o.done=1;miss(o)}}}
  me.open+=((near<.62?clamp(1.25-near*1.7,.25,1):0)-me.open)*(1-Math.exp(-20*dt));me.look+=(look-me.look)*(1-Math.exp(-14*dt));
  if(now>=waveEnd-.1&&!plan.length){if(fever<=0){wave++;build(wave)}}
}

function aim(x){me.to=clamp((x-FX)/FW,.05,.95)}

/* ---- drawing ---- */
function ell(x,y,a,b,r,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r||0,0,TAU);g.fill()}
function leaf(x,y,l,w,a,c){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.45,-w,l,0);g.quadraticCurveTo(l*.45,w,0,0);g.fill();g.restore()}
function paint(){ /* the still part of the forest, drawn once per screen size */
  var cv=K.P.canvas,c=K.P.offscreen(cv.width,cv.height),m=g,i,x,s;g=c.getContext("2d");g.setTransform(c.width/W,0,0,c.height/H,0,0);
  var q=g.createLinearGradient(0,0,0,GY);q.addColorStop(0,"#7cc3a0");q.addColorStop(.5,"#c9e6bd");q.addColorStop(1,"#f6f0c9");g.fillStyle=q;g.fillRect(0,0,W,H);
  var cx=W*.62;g.save();g.globalCompositeOperation="lighter";for(i=0;i<4;i++){x=cx-190+i*115;g.fillStyle="rgba(255,250,200,"+(.13-i*.015)+")";g.beginPath();g.moveTo(x,0);g.lineTo(x+48,0);g.lineTo(x-70,GY);g.lineTo(x-190,GY);g.fill()}g.restore();
  function tree(x,w,col){g.fillStyle=col;g.beginPath();g.moveTo(x-w*1.35,GY+4);g.quadraticCurveTo(x-w*.62,GY-90,x-w*.55,0);g.lineTo(x+w*.55,0);g.quadraticCurveTo(x+w*.62,GY-90,x+w*1.35,GY+4);g.fill()}
  for(x=-20;x<W+60;x+=92)tree(x+Math.sin(x)*24,13,"rgba(120,178,146,.55)");for(x=30;x<W+60;x+=170)tree(x+Math.sin(x*3)*30,20,"rgba(94,154,124,.5)");
  g.fillStyle="#9cc78e";g.beginPath();g.moveTo(0,GY);for(x=0;x<=W+20;x+=20)g.lineTo(x,GY-26-Math.sin(x*.021)*11-Math.sin(x*.05)*6);g.lineTo(W+20,GY);g.fill();
  if(W>480){for(s=-1;s<2;s+=2){x=s<0?FX-34:FX+FW+34;g.fillStyle="#3c2f2a";g.fillRect(s<0?0:x+20,0,s<0?Math.max(0,x-20):W,GY+4);g.fillStyle="rgba(44,104,80,.96)";g.fillRect(s<0?0:x+8,0,s<0?Math.max(0,x-8):W,GY+4);tree(x,30,"#5b4338");g.strokeStyle="rgba(120,90,70,.6)";g.lineWidth=3;for(i=0;i<5;i++){g.beginPath();g.moveTo(x-10+i*5,GY-40-i*70);g.quadraticCurveTo(x-6+i*3,GY-90-i*70,x-11+i*5,GY-140-i*70);g.stroke()}for(i=0;i<16;i++){var yy=GY-20-i*GY/15,ox=s<0?rnd(0,Math.max(20,x-40)):rnd(x+40,W);leaf(ox,yy,rnd(40,80),16,rnd(0,TAU),pick(["#2f7a5a","#3a8d63","#266b50"]))}}}
  q=g.createLinearGradient(0,GY,0,H);q.addColorStop(0,"#6f9a45");q.addColorStop(.16,"#557d39");q.addColorStop(.3,"#6b4a35");q.addColorStop(1,"#4a3226");g.fillStyle=q;g.fillRect(0,GY,W,H-GY);
  g.fillStyle="#86b552";g.fillRect(0,GY-3,W,8);for(x=-6;x<W+10;x+=9){g.fillStyle=x%2?"#86b552":"#75a548";g.beginPath();g.moveTo(x,GY+4);g.lineTo(x+3+Math.sin(x*7)*3,GY-9-Math.abs(Math.sin(x*3))*7);g.lineTo(x+8,GY+4);g.fill()}
  for(i=0;i<Math.round(W*(H-GY)/5200);i++)ell(rnd(0,W),rnd(GY+36,H),rnd(3,8),rnd(2,4),0,"rgba(255,230,190,.13)");
  g=m;back=c}
function canopy(){var i,x,a;for(var r=0;r<3;r++){var y=TOP-30-r*24,c=["#3f9a68","#2c8260","#1f6b57"][r];g.fillStyle=c;g.fillRect(0,-10,W,Math.max(0,y+10));for(i=0,x=-20-r*13;x<W+40;x+=27,i++){a=Math.PI/2+Math.sin(i*2.1+r)*.55+Math.sin(t*1.1+i*.7+r)*.05;leaf(x,y-8,42+Math.sin(i*1.7+r)*9,13,a,c)}}}
function edge(d){g.lineJoin="round";g.lineWidth=d||6*K1;g.strokeStyle="#fffdf4";g.stroke()} /* white edge = good to eat */
function fruit(k,r){
  if(k==="orange"){g.beginPath();g.arc(0,0,r,0,TAU);edge();var q=g.createRadialGradient(-r*.3,-r*.35,r*.2,0,0,r*1.1);q.addColorStop(0,"#ffbe55");q.addColorStop(1,"#f57c14");g.fillStyle=q;g.fill();g.fillStyle="rgba(200,86,8,.55)";for(var i=0;i<6;i++)g.fillRect(Math.sin(i*2.4)*r*.55,Math.cos(i*1.9)*r*.5,2,2);leaf(0,-r*.86,r*.95,r*.34,-.5,"#4d9a4a");ell(-r*.38,-r*.42,r*.22,r*.14,-.7,"rgba(255,255,255,.8)")}
  else if(k==="lychee"){g.beginPath();for(i=0;i<=18;i++){var a=i/18*TAU,q2=r*(i%2?1.02:.93);i?g.lineTo(Math.cos(a)*q2,Math.sin(a)*q2):g.moveTo(Math.cos(a)*q2,Math.sin(a)*q2)}g.closePath();edge();g.fillStyle="#ee3f63";g.fill();g.fillStyle="rgba(150,12,50,.4)";for(i=0;i<9;i++)ell(Math.sin(i*2.4)*r*.62,Math.cos(i*2.4)*r*.6,r*.1,r*.1,0,"rgba(150,12,50,.38)");leaf(0,-r*.9,r*1.1,r*.36,-2.6,"#4d9a4a");leaf(0,-r*.9,r*1.1,r*.36,-.5,"#5fae57");ell(-r*.36,-r*.4,r*.24,r*.15,-.7,"rgba(255,255,255,.8)")}
  else if(k==="banana"){g.beginPath();g.moveTo(-r*1.05,-r*.55);g.quadraticCurveTo(-r*.6,r*.95,r*.95,r*.55);g.quadraticCurveTo(r*1.2,r*.3,r*1.02,r*.08);g.quadraticCurveTo(-r*.05,r*.2,-r*.55,-r*.72);g.closePath();edge();g.fillStyle="#ffd52e";g.fill();g.strokeStyle="#e0a30f";g.lineWidth=2;g.beginPath();g.moveTo(-r*.8,-r*.5);g.quadraticCurveTo(-r*.35,r*.52,r*.95,r*.35);g.stroke();ell(-r*.82,-r*.68,r*.2,r*.17,.6,"#6b4a1e");ell(r*1.03,r*.3,r*.13,r*.17,.2,"#6b4a1e")}
  else if(k==="mango"){g.beginPath();g.ellipse(0,0,r*1.1,r*.93,-.35,0,TAU);edge();q=g.createLinearGradient(-r,-r,r,r);q.addColorStop(0,"#ffe25a");q.addColorStop(.5,"#ffa52e");q.addColorStop(1,"#ef4f4a");g.fillStyle=q;g.fill();leaf(r*.55,-r*.75,r*1.05,r*.34,-.3,"#4d9a4a");ell(-r*.42,-r*.34,r*.32,r*.17,-.8,"rgba(255,255,255,.75)")}
  else if(k==="gold"){g.save();g.rotate(t*2);g.fillStyle="rgba(255,240,150,.5)";for(i=0;i<8;i++){g.rotate(TAU/8);g.beginPath();g.moveTo(-r*.14,0);g.lineTo(0,-r*1.95);g.lineTo(r*.14,0);g.fill()}g.restore();g.beginPath();for(i=0;i<10;i++){a=-Math.PI/2+i*Math.PI/5;q2=i%2?r*.56:r*1.1;i?g.lineTo(Math.cos(a)*q2,Math.sin(a)*q2):g.moveTo(Math.cos(a)*q2,Math.sin(a)*q2)}g.closePath();edge(8*K1);g.fillStyle="#ffc61a";g.fill();g.fillStyle="#fff2a6";g.beginPath();g.moveTo(0,-r*1.0);g.lineTo(r*.2,-r*.2);g.lineTo(-r*.2,-r*.2);g.fill();ell(0,0,r*.26,r*.26,0,"#fff2a6")}
  else if(k==="heart"){var b=1+Math.sin(t*9)*.08;g.scale(b,b);g.beginPath();g.moveTo(0,r*.95);g.bezierCurveTo(-r*1.6,-r*.1,-r*.85,-r*1.25,0,-r*.45);g.bezierCurveTo(r*.85,-r*1.25,r*1.6,-r*.1,0,r*.95);edge();g.fillStyle="#ff5f85";g.fill();ell(-r*.45,-r*.38,r*.2,r*.13,-.7,"rgba(255,255,255,.85)")}
}
function angry(x,y,s){ell(x-s*.95,y,s*.8,s*.8,0,"#fff");ell(x+s*.95,y,s*.8,s*.8,0,"#fff");ell(x-s*.75,y+s*.12,s*.34,s*.34,0,"#17121a");ell(x+s*.75,y+s*.12,s*.34,s*.34,0,"#17121a");g.strokeStyle="#17121a";g.lineWidth=s*.5;g.lineCap="round";g.beginPath();g.moveTo(x-s*1.9,y-s*1.15);g.lineTo(x-s*.35,y-s*.45);g.moveTo(x+s*1.9,y-s*1.15);g.lineTo(x+s*.35,y-s*.45);g.stroke()}
function bad(k,r,o){ /* dark, spiky and cross: no white edge */
  if(k==="cone"){g.save();g.rotate(Math.sin(o.a)*.35);g.fillStyle="#2f211f";for(var i=0;i<12;i++){g.save();g.rotate(i*TAU/12);g.beginPath();g.moveTo(-r*.34,-r*.75);g.lineTo(0,-r*1.42);g.lineTo(r*.34,-r*.75);g.fill();g.restore()}ell(0,0,r*.98,r*1.06,0,"#4a332d");g.strokeStyle="#2f211f";g.lineWidth=2.4*K1;for(i=0;i<3;i++){g.beginPath();g.arc(-r*.4,r*(.1+i*.36),r*.42,Math.PI*.1,Math.PI*.9);g.arc(r*.4,r*(.1+i*.36),r*.42,Math.PI*.1,Math.PI*.9);g.stroke()}angry(0,-r*.22,r*.33);g.restore()}
  else{var f=Math.sin(t*70)*.5;g.save();g.rotate(Math.cos(((now-o.t0)/o.fall-1)*9)*.35);g.fillStyle="rgba(235,248,255,.8)";g.strokeStyle="#2b2430";g.lineWidth=1.6;for(i=-1;i<2;i+=2){g.save();g.scale(i,1);g.rotate(-.5+f*.4);g.beginPath();g.ellipse(r*.95,-r*.55,r*.95,r*.42,-.35,0,TAU);g.fill();g.stroke();g.restore()}g.fillStyle="#17121a";g.beginPath();g.moveTo(-r*.28,r*1.15);g.lineTo(0,r*1.85);g.lineTo(r*.28,r*1.15);g.fill();g.save();g.beginPath();g.ellipse(0,r*.25,r*.78,r*1.12,0,0,TAU);g.fillStyle="#17121a";g.fill();g.clip();g.fillStyle="#ffd21f";for(i=0;i<3;i++)g.fillRect(-r,r*(-.05+i*.46),r*2,r*.2);g.restore();ell(0,-r*.55,r*.72,r*.6,0,"#17121a");angry(0,-r*.55,r*.3);g.restore()}
}
function tailAt(x,y,i,n){var u=i/n;return[x-11-24*Math.sin(u*2.6)+me.tail*Math.pow(u,1.5),y-14-(64*u-12*u*u)]}
function lemur(){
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
function star(x,y,r,c){g.fillStyle=c;g.beginPath();for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;i?g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q):g.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()}
function text(s,x,y,px,al,col,wt,max){g.font=(wt||700)+" "+px+"px "+FONT;if(max){var m=g.measureText(s).width;if(m>max){px=Math.floor(px*max/m);g.font=(wt||700)+" "+px+"px "+FONT}}g.textAlign=al||"center";g.textBaseline="middle";g.lineJoin="round";g.lineWidth=Math.max(3,px*.18);g.strokeStyle="rgba(24,58,46,.82)";g.strokeText(s,x,y);g.fillStyle=col||"#fff";g.fillText(s,x,y)}
function round(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function item(o){var q=KIND[o.k];g.save();g.translate(o.sx,o.sy);if(q.bad)bad(o.k,q.r*K1,o);else{if(o.k!=="gold"&&o.k!=="heart")g.rotate(Math.sin(o.a)*.5);fruit(o.k,q.r*K1)}g.restore()}
function draw(){
  if(!back)paint();g.drawImage(back,0,0,W,H);
  if(glow>.01){g.fillStyle="rgba(255,205,70,"+glow*.34+")";g.fillRect(0,0,W,H);g.save();g.translate(X(me.x),GY-40*K1);g.rotate(t*.35);g.fillStyle="rgba(255,248,190,"+glow*.2+")";for(var i=0;i<12;i++){g.rotate(TAU/12);g.beginPath();g.moveTo(0,0);g.lineTo(-90,-H*1.3);g.lineTo(90,-H*1.3);g.fill()}g.restore()}
  g.save();if(shake>.3)g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  splats.forEach(function(o){g.globalAlpha=Math.min(1,o.l*1.4)*.8;ell(o.x,GY+1,o.r*1.5,o.r*.32,0,o.c);g.globalAlpha=1});
  if(mode==="play")items.forEach(function(o){var u=(now-o.t0)/o.fall;if(u>0&&u<1.2){var w=(5+16*Math.min(1,u))*K1;if(KIND[o.k].bad){g.strokeStyle="rgba(40,20,30,"+Math.min(.75,u)+")";g.lineWidth=3*K1;g.lineCap="round";g.beginPath();g.moveTo(o.sx-w*.55,GY-3);g.lineTo(o.sx+w*.55,GY+6);g.moveTo(o.sx+w*.55,GY-3);g.lineTo(o.sx-w*.55,GY+6);g.stroke()}else ell(o.sx,GY+1,w,w*.24,0,"rgba(255,255,235,"+Math.min(.6,u*.7)+")")}});
  var low=[];items.forEach(function(o){if(!o.done)(o.sy>MOUTH-10?low:0)||item(o)});if(mode==="play")items.forEach(function(o){if(!o.done&&o.sy>MOUTH-10)low.push(o)});lemur();gulps.forEach(function(o){var u=1-o.l,z=1-u*.55,my=GY-52*K1;g.save();g.translate(X(me.x)+o.x*o.l+me.dir*4*K1*u,o.y+(my-o.y)*u*u);g.scale(z,z);g.rotate(Math.sin(o.a)*.5);fruit(o.k,KIND[o.k].r*K1);g.restore()});low.forEach(item);canopy();if(mode==="play")items.forEach(function(o){if(!o.done&&now<o.t0)item(o)});
  bits.forEach(function(p){g.globalAlpha=Math.max(0,Math.min(1,p.l*1.5));ell(p.x,p.y,p.r,p.r,0,p.c)});g.globalAlpha=1;
  pops.forEach(function(m){var a=1-m.l,b=a<.12?.6+a*4.4:1.13-Math.min(.13,(a-.12)*1.2);g.globalAlpha=Math.min(1,m.l*2.4);text(m.s,clamp(m.x,40,W-40),m.y-a*44*K1,Math.round(m.px*b),"center",m.c);g.globalAlpha=1});
  g.restore();if(flash>0){g.fillStyle="rgba(255,250,210,"+flash*1.2+")";g.fillRect(0,0,W,H)}hud()}
function heart(x,y,r,on){g.save();g.translate(x,y);g.beginPath();g.moveTo(0,r*.95);g.bezierCurveTo(-r*1.6,-r*.1,-r*.85,-r*1.25,0,-r*.45);g.bezierCurveTo(r*.85,-r*1.25,r*1.6,-r*.1,0,r*.95);g.lineJoin="round";g.lineWidth=5;g.strokeStyle="rgba(20,54,42,.8)";g.stroke();g.fillStyle=on?"#ff5f85":"rgba(20,54,42,.55)";g.fill();if(on)ell(-r*.45,-r*.38,r*.22,r*.14,-.7,"rgba(255,255,255,.85)");g.restore()}
function hud(){
  var cx=W/2,i,y;
  {
    text(String(score),cx,34,42);for(i=0;i<3;i++)heart(FX+26+i*31,32,11,i<hearts);
    var need=feverAt,w=Math.min(150,FW*.36),f=fever>0?fever/7.6:clamp(1-(feverAt-streak)/(fevers?25:15),0,1);if(f>.01){round(cx-w/2,59,w,9,4.5);g.fillStyle="rgba(20,54,42,.7)";g.fill();if(w*f>9){round(cx-w/2+1.5,60.5,(w-3)*f,6,3);g.fillStyle=fever>0?"#ffe27a":"#ff9a3c";g.fill()}}
    if(streak>4&&fever<=0)text(T.streak.replace("{n}",streak)+(mult()>1?"  ×"+mult():""),cx,82,16,"center","#ffe9b0",700);if(fever>0)text(T.feverS,cx,82,16,"center","#ffe27a",700,FW-30);
    if(tipT>0&&mode==="play"){g.globalAlpha=Math.min(1,tipT*1.6);var hx=cx+Math.sin(t*3.2)*FW*.24,hy=H>W?GY+44:GY-6;text(T.how,cx,H*.36,27,"center","#ffe27a",700,FW-30);if(H>W){g.strokeStyle="rgba(255,255,255,.75)";g.lineWidth=4;g.lineCap="round";g.beginPath();g.moveTo(cx-FW*.26,hy);g.lineTo(cx+FW*.26,hy);g.stroke();ell(hx,hy,17,17,0,"rgba(255,255,255,.4)");ell(hx,hy,10,10,0,"#fff")}g.globalAlpha=1}
    if(label){var a=Math.min(1,label.l*2.4);g.globalAlpha=a;text(label.s,cx,H*.36,label.big?46+Math.sin(t*14)*2:30,"center",label.big?"#ffe27a":"#fff",700,FW-24);g.globalAlpha=1}}}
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
