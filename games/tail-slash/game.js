var cv=document.getElementById("c"),g=cv.getContext("2d"),TAU=Math.PI*2,W=700,H=1500,S=1,px=1,G=1400,FW=700,X0=0;
var zh=/^zh/i.test(navigator.language||""),touch=matchMedia("(pointer:coarse)").matches;
var T=zh?{name:"狐猴切水果",sub:"一尾在手，水果全走",how:touch?"手指划过去，尾巴就甩出去":"按不按鼠标都行，快快划过去",a:"三条命",ah:"漏三个就收刀",b:"一炷香",bh:"六十秒，切个痛快",again:"再来一局",home:"回到开头",best:"最高",go:"接着切",pause:"歇一下",
  try1:"划一下！",try3:"一刀切三个！",bad:"别碰！",miss:"漏了！",sting:"捅了蜂窝！",prick:"扎到尾巴了！",numb:"尾巴麻了…",frost:"冰住了！慢慢切",pome:"满天石榴！",bao:"猴面包果！使劲划！",time:"香烧完了！",noMiss:"连切 {n} 个，一个没漏",life:"多一条命",over:"收刀",cuts:"切了 {n} 个",top:"最响的一刀：",isBest:"新纪录！",
  scene:["晨雾","晴午","落霞","月夜"],roll:"第{n}幅",rank:["学徒","快手","刀客","大侠","宗师","一代狐猴"],
  num:["","一","二","三","四","五","六","七","八","九","十"],epic:["","","","三花落地","四海皆斩","五岳齐开","六合横扫","七星坠地","八荒裂空","九霄惊雷","万果归宗"]}
 :{name:"Tail Slash",sub:"One tail. No fruit left standing",how:touch?"Swipe, and the tail follows your finger":"Swipe with the mouse, no need to hold the button",a:"Three lives",ah:"Miss three and it is over",b:"One incense stick",bh:"Sixty seconds, cut all you can",again:"Play again",home:"Back to start",best:"Best",go:"Go on",pause:"Paused",
  try1:"Swipe!",try3:"Three in one stroke!",bad:"Not this!",miss:"Missed!",sting:"That was a wasp nest!",prick:"Spikes!",numb:"Tail gone numb…",frost:"Frozen! Take your time",pome:"Pomegranate sky!",bao:"Baobab fruit! Slash away!",time:"The stick has burned down!",noMiss:"{n} cuts, none missed",life:"One more life",over:"Tail at rest",cuts:"{n} cuts",top:"Loudest stroke: ",isBest:"New best!",
  scene:["Morning mist","High noon","Red clouds","Moonlight"],roll:"Scroll {n}",rank:["Beginner","Quick tail","Swordsman","Hero","Grandmaster","Legend of the forest"],
  num:[],epic:["","","","Three petals fall","Four seas split","Five peaks open","Six winds swept","Seven stars down","Eight wilds shaken","Nine skies torn","All fruit bows"]};
var FONT='"Trebuchet MS","PingFang SC","Microsoft YaHei","Noto Sans SC",system-ui,sans-serif',BRUSH='"STKaiti","Kaiti SC","KaiTi","BiauKai","Kaiti TC",'+FONT;

//@lemur
//@art

/* ---- sound: wood, water and strings, all made here ---- */
var ac=null,mute=false,nb=null,out=null,quiet=false,voices=0,voiceAt=0;try{mute=localStorage.getItem("slash.mute")==="1"}catch(e){}
function wake(){try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();out=ac.createDynamicsCompressor();out.threshold.value=-15;out.ratio.value=5;out.attack.value=.002;out.release.value=.12;out.connect(ac.destination)}if(ac.state==="suspended")ac.resume()}catch(e){}}
function room(n){if(mute||!ac||quiet||ac.state!=="running")return false;var c=ac.currentTime;if(c-voiceAt>.07){voiceAt=c;voices=0}voices+=n;return voices<=16}
function tone(f,t,type,v,to,wait){if(!room(1))return;var o=ac.createOscillator(),k=ac.createGain(),n=ac.currentTime+(wait||0);o.type=type||"sine";o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+t);k.gain.setValueAtTime(.0001,n);k.gain.exponentialRampToValueAtTime(v,n+.004);k.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(k);k.connect(out);o.start(n);o.stop(n+t+.02)}
function noise(v,f,t,type,wait,to){if(!room(1))return;if(!nb){nb=ac.createBuffer(1,Math.floor(ac.sampleRate*.6),ac.sampleRate);var a=nb.getChannelData(0);for(var i=0;i<a.length;i++)a[i]=Math.random()*2-1}var s=ac.createBufferSource(),q=ac.createBiquadFilter(),k=ac.createGain(),n=ac.currentTime+(wait||0);s.buffer=nb;q.type=type||"lowpass";q.frequency.setValueAtTime(f,n);if(to)q.frequency.exponentialRampToValueAtTime(to,n+t);q.Q.value=type==="bandpass"?1.6:.7;k.gain.setValueAtTime(v,n);k.gain.exponentialRampToValueAtTime(.0001,n+t);s.connect(q);q.connect(k);k.connect(out);s.start(n,Math.random()*.1);s.stop(n+t+.02)}
var STEP=[0,2,4,7,9];
function pitch(n){var k=n<20?n:15+[0,2,4,3,1,4,2,3][(n-20)%8];return 293.66*Math.pow(2,(STEP[k%5]+12*Math.floor(k/5))/12)}
/* a plucked string, one step up the scale with every cut in a row */
function pluck(f,v,wait){tone(f,.5,"triangle",v,0,wait);tone(f*2.01,.22,"sine",v*.5,0,wait);tone(f*3.98,.06,"sine",v*.35,0,wait)}
function chop(k){var h=KIND[k].hard;if(h===0){noise(.4,900,.12,"lowpass");tone(150,.13,"sine",.26,62)}else if(h===1){noise(.32,1700,.08,"lowpass");tone(230,.08,"sine",.18,96)}else if(h===2){noise(.36,2600,.05,"bandpass");tone(420,.06,"square",.07,150);tone(170,.1,"sine",.2,70)}else{noise(.2,5200,.07,"highpass");tone(1900,.09,"sine",.06,2500)}noise(.12,3000,.1,"highpass",0,7000)}
function swish(v){noise(.05+.07*v,700+900*v,.16,"bandpass",0,2600+2400*v)}
function gong(f,v){[1,2.02,2.74,4.1,5.4].forEach(function(m,i){tone(f*m,1.5/(1+i*.5),"sine",v/(1+i*.9),f*m*.985)});noise(v*.6,500,.3,"lowpass")}
//@bgm
function buzz(ms){try{if(!mute&&!quiet&&navigator.vibrate)navigator.vibrate(ms)}catch(e){}}

/* ---- the state of things ---- */
var mode="title",kind="a",t=0,rt=0,score=0,lives=3,cuts=0,row=0,rowAt=-9,combo=0,comboAt=-9,top=0,best={a:0,b:0},isBest=false,things=[],halves=[],drops=[],pops=[],marks=[],wasps=[],flakes=[],shards=[],queue=[],wave=0,waveAt=0,waveClear=0,left=60,frost=0,slowmo=0,stop=0,shake=0,punch=0,punchX=0,punchY=0,flash=0,flashC="",mercy=0,numb=0,epic=null,note=null,paused=false,overAt=0,stage=0,scrollN=1,rolling=0,rollT=0,cutsHere=0,seen={},streak=0,script=[],bao=null,ending=0,stampAt=0;
try{best.a=+localStorage.getItem("slash.best")||0;best.b=+localStorage.getItem("slash.best60")||0}catch(e){}
function rnd(a,b){return a+Math.random()*(b-a)}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function clamp(v,a,b){return v<a?a:v>b?b:v}
var fine=2,keepPaper=false; /* fine: sharpness; it drops by itself on a slow phone */
function size(){var w=innerWidth||390,h=innerHeight||800,d=Math.min(devicePixelRatio||1,fine);S=Math.max(700/w,640/h);W=w*S;H=h*S;cv.width=Math.round(w*d);cv.height=Math.round(h*d);px=cv.width/W;g.setTransform(px,0,0,cv.height/H,0,0);G=.95*H;FW=Math.min(W,1180);X0=(W-FW)/2;sprites={};faces={};var was=keepPaper&&paper;paper=old=null;rolling=0;stroke=null;halves.forEach(function(o){o.img=null});if(was){paper=makePaper(stage);paper.p.drawImage(was.c,0,0,W,H)}}
var sprites={},faces={},paper=null,old=null,stroke=null;
addEventListener("resize",size);

/* ---- throwing: every wave is a figure you can read, and most can be cut in one or two strokes ---- */
var FIG={
 row:function(n){var a=[];for(var i=0;i<n;i++)a.push([0,(i+.5)/n,.5]);return a},
 stairs:function(n){var a=[],d=Math.random()<.5;for(var i=0;i<n;i++)a.push([i*.13,((d?n-1-i:i)+.5)/n,.25+.5*i/n]);return a},
 fan:function(n){var a=[];for(var i=0;i<n;i++)a.push([i*.07,.5+(i-(n-1)/2)/n*.92,1-Math.pow((i-(n-1)/2)/(n/2),2)*.7,(i-(n-1)/2)/n*.7]);return a},
 cross:function(n){var a=[];for(var i=0;i<n;i++){var s=i%2?1:-1;a.push([Math.floor(i/2)*.17,.5+s*(.1+.09*(i>>1)),.75-.18*(i>>1),-s*.55])}return a},
 pillar:function(n){var a=[],x=rnd(.2,.8);for(var i=0;i<n;i++)a.push([i*.17,x+(i%2?.045:-.045),.9]);return a},
 pairs:function(n){var a=[];for(var i=0;i<n;i++)a.push([(i>>1)*.34,(i>>1)%2?.62+(i%2)*.22:.16+(i%2)*.22,.6]);return a},
 vee:function(n){var a=[];for(var i=0;i<n;i++){var q=Math.abs(i-(n-1)/2)/(n/2);a.push([q*.2,(i+.5)/n,.25+q*.7])}return a},
 ring:function(n){var a=[];for(var i=0;i<n;i++){var q=i*TAU/n;a.push([.12-.1*Math.sin(q),.5+Math.cos(q)*Math.min(.36,300/FW),.5-Math.sin(q)*.44])}return a},
 snake:function(n){var a=[];for(var i=0;i<n;i++)a.push([i*.1,(i+.5)/n,.5+.42*Math.sin(i*1.5)]);return a},
 rain:function(n){var a=[];for(var i=0;i<n;i++)a.push([rnd(0,.7),(Math.floor(rnd(0,5))+.5)/5,rnd(.1,1)]);return a}};
function apex(v){var tall=H>W;if(!tall&&mode==="title")return H*(.6-.13*v);return H*(tall?.56-.27*v:.47-.29*v)}
function plan(k,at,x,v,dx,o){var r=KIND[k].r,m=r+26;queue.push(Object.assign({k:k,at:t+at,x:X0+m+clamp(x,0,1)*(FW-2*m),y:apex(v),dx:(dx||0)*FW*.5},o||{}))}
function figure(name,n,kinds,at){FIG[name](n).forEach(function(q,i){plan(kinds[i%kinds.length],at+q[0],q[1],q[2],q[3])});return FIG[name](n).reduce(function(a,q){return Math.max(a,q[0])},0)}
function some(n){var a=[],p=FRUIT.slice();while(a.length<n)a.push(p.splice(Math.floor(Math.random()*p.length),1)[0]);return a}
function level(){return kind==="a"?wave:8+(60-left)/4.2}
function next(){
  wave++;waveAt=t;waveClear=0;var n=level(),end=0,h,i;
  if(kind==="a"){
    if(wave===1){plan("melon",.1,.5,.45,0,{tip:"try1"});return}
    if(wave===2){figure("pairs",2,some(2),0);return}
    if(wave===3){figure("row",3,some(1),0);queue[queue.length-2].tip="try3";return}
    if(wave===4){figure("stairs",4,some(2),0);return}
    if(wave===5){figure("row",2,some(1),0);queue[queue.length-1].x=X0+FW*.86;queue[queue.length-2].x=X0+FW*.14;plan("tenrec",0,.5,.55,0,{tip:"bad"});return}
    if(wave%14===7){plan("ice",0,.5,.6);figure("fan",3,some(1),.5);return}
    if(wave%14===11){plan("pome",0,.5,.75);return}
    if(wave%14===0){plan("bao",0,.5,.62);return}}
  else if(script.length&&60-left>=script[0][0]){var q=script.shift();plan(q[1],0,.5,q[1]==="bao"?.62:.7);if(q[1]==="ice")figure("fan",4,some(1),.45);return}
  var names=n<8?["row","stairs","fan","cross","pillar","pairs"]:["row","row","stairs","fan","cross","pillar","vee","ring","snake","rain"],c=Math.round(clamp(2.5+n*.17+rnd(-.6,.9),2,W<H?7:8)),f=pick(names);if(f===next.last)f=pick(names);next.last=f;
  if(f==="row"||f==="vee")c=Math.min(c,Math.floor(FW/118));
  end=figure(f,c,some(Math.random()<.4?1:Math.random()<.5?2:4),0);
  if(n>12&&Math.random()<Math.min(.8,(n-10)*.045)){var f2=pick(names);end=.6+figure(f2,Math.round(clamp(1.6+n*.08,2,6)),some(2),.6)}
  /* what must not be hit: in a ring it sits in the middle, otherwise it comes a little early or late */
  if(n>5&&Math.random()<Math.min(.72,.2+n*.02)){h=1+(n>17&&Math.random()<.4?1:0)+(n>28&&Math.random()<.4?1:0);for(i=0;i<h;i++)f==="ring"&&!i?plan(pick(["nest","tenrec"]),.1,.5,.5):plan(pick(["nest","tenrec"]),pick([.3,.42,.6,.75])+i*.25,rnd(.08,.92),rnd(.2,.9))}
}
function launch(q){
  var K0=KIND[q.k],r=K0.r,y0=H+r+12,h=y0-q.y,T0=Math.sqrt(2*h/G),x0=clamp(q.x+(q.dx||0)+rnd(-.05,.05)*FW,r+4,W-r-4);
  things.push({k:q.k,r:r*(q.k==="bao"&&W>H?.86:1),x:x0,y:y0,vx:(q.x-x0)/T0,vy:-G*T0,a:rnd(-.5,.5),w:rnd(-2.6,2.6)*(K0.bad?.6:1),tip:q.tip,up:true,born:rt,hits:0,hang:0,sq:0});
  if(!quiet){tone(110+Math.random()*50,.12,"sine",.07,190);if(K0.bad)noise(.05,900,.25,"bandpass",0,500)}
}

/* ---- cutting ---- */
function cutAt(o,ux,uy,x,y){ /* a line through the fruit in its own turned frame: angle and distance from the middle */
  var a=Math.atan2(uy,ux)-o.a,dx=x-o.x,dy=y-o.y,c=Math.cos(-o.a),s=Math.sin(-o.a),lx=(dx*c-dy*s)/o.r,ly=(dx*s+dy*c)/o.r,nx=-Math.sin(a),ny=Math.cos(a),d=clamp(lx*nx+ly*ny,-.5,.5),p=KIND[o.k].p,z=[],i;
  for(i=0;i<p.length;i++){var A=p[i],B=p[(i+1)%p.length],da=A[0]*nx+A[1]*ny-d,db=B[0]*nx+B[1]*ny-d;if(da<0!==db<0){var u=da/(da-db),X=A[0]+(B[0]-A[0])*u,Y=A[1]+(B[1]-A[1])*u;z.push(X*Math.cos(a)+Y*Math.sin(a))}}
  z.sort(function(m,n){return m-n});var f=[];for(i=0;i+1<z.length;i+=2)if(z[i+1]-z[i]>.12)f.push([(z[i]+z[i+1])/2,(z[i+1]-z[i])/2]);
  return{a:a,d:d,f:f}}
function slice(o,ux,uy,x,y,sp){
  var q=KIND[o.k],now=rt,i;if(q.bad){bad(o,ux,uy);return}
  if(o.k==="bao"){hitBao(o,ux,uy,x,y);return}
  o.gone=true;var c=cutAt(o,ux,uy,x,y),nx=-uy,ny=ux,push=150+Math.min(sp,5000)*.035;
  for(i=-1;i<2;i+=2)halves.push({k:o.k,r:o.r,x:o.x,y:o.y,vx:o.vx*.55+nx*push*i+ux*sp*.03,vy:Math.min(o.vy*.4,60)+ny*push*i+uy*sp*.03-90,a:o.a,w:o.w*.4+i*rnd(1.4,3.4),c:c,s:i,open:.1,l:0});
  score1(o,q,now);
  var many=combo>2;halt(many?.05:.03);shake=Math.max(shake,many?7+combo:4);marks.push({x:o.x,y:o.y,a:Math.atan2(uy,ux),r:o.r*(many?2.5:2),l:1,c:q.j});
  juice(o.x,o.y,q.j,q.tiny?5:14,ux,uy,o.r,sp);splat(o.x,o.y,Math.atan2(uy,ux),q.j,q.tiny?o.r*1.1:o.r*rnd(.95,1.3));
  chop(o.k);buzz(many?24:12);
  if(o.k==="ice"){frost=3.6;say(T.frost);tone(1400,.5,"sine",.08,2600);gong(660,.07);flash=.5;flashC="190,235,255";for(i=0;i<16;i++)shards.push({x:o.x,y:o.y,vx:rnd(-420,420),vy:rnd(-520,120),a:rnd(0,6),w:rnd(-9,9),r:rnd(8,20),c:"rgba(200,240,255,.9)",l:1});figure("row",Math.min(6,Math.floor(FW/118)),some(2),.25);figure("vee",Math.min(5,Math.floor(FW/118)),some(1),.85)}
  if(o.k==="pome"){say(T.pome);flash=.4;flashC="255,120,120";shake=16;gong(196,.16);for(i=0;i<18;i++){var gg=.55,ya=H*(H>W?rnd(.12,.42):rnd(.1,.4)),up=Math.sqrt(2*G*gg*Math.max(40,o.y-ya)),xt=X0+FW*((i%9)+.5+rnd(-.25,.25))/9,tt=up/(G*gg);things.push({k:"seed",r:KIND.seed.r,x:o.x,y:o.y,vx:(xt-o.x)/(tt*rnd(.9,1.25)),vy:-up,a:rnd(-.4,.4),w:rnd(-3,3),up:true,born:rt,safe:rt+.18,hits:0,sq:0,g:gg})}}
  finish(ux,uy,o)}
/* a short freeze gives the cut its weight, but never one on top of the other */
var haltAt=-9;function halt(v){if(rt-haltAt<.12)return;haltAt=rt;stop=Math.max(stop,v)}
function score1(o,q,now){
  combo=now-comboAt<(frost>0?.55:.36)?combo+1:1;comboAt=now;row=now-rowAt<1.7?row+1:0;rowAt=now;cuts++;cutsHere++;streak++;
  var add=combo<3?1:combo<6?2:combo<10?3:4;score+=add;pops.push({s:"+"+add,x:o.x,y:o.y-o.r*.6,l:1,z:combo<3?34:44});if(pops.length>26)pops.shift();
  pluck(pitch(row),combo>2?.19:.16);if(combo>top&&q!==KIND.bao)top=combo;if(combo>2)glory(combo);
  me.happy=Math.max(me.happy,combo>2?.9:.35);if(combo>5)me.wow=.9;
  if(streak%40===0&&kind==="a"&&mode==="play"){var L=lives<3;if(L)lives++;note={s:T.noMiss.replace("{n}",streak),u:L?T.life:"",l:2.2};[0,4,7,12,16].forEach(function(n,i){pluck(392*Math.pow(2,n/12),.14,i*.07)})}}
/* the last fruit of a big stroke: time holds its breath */
function finish(ux,uy,o){if(combo<4)return;for(var i=0;i<things.length;i++){var q=things[i];if(!q.gone&&!KIND[q.k].bad&&q.y<H+20)return}if(queue.length&&queue[0].at-t<.25)return;
  slowmo=.42+Math.min(combo,10)*.035;punch=1;punchX=o.x;punchY=o.y;shake=Math.max(shake,14);gong(combo>6?98:131,.26);noise(.2,400,.5,"lowpass");buzz([30,40,90])}
function glory(n){var i=Math.min(n,10),s=T.epic[i];if(n>10||!zh&&n>9)s+=(zh?"·":" ×")+n;epic={n:n,a:0,L:.95+Math.min(n,10)*.09,s:s,low:me.bx!==undefined&&me.by<H*(H>W?.36:.4)};if(n===3)gong(220,.1);else if(n>4)gong(196*Math.pow(2,Math.min(n-5,7)/12),.12);punch=Math.max(punch,.3+Math.min(n,10)*.05);punchX=me.bx||W/2;punchY=me.by||H/2}
function bad(o,ux,uy){
  o.gone=true;combo=0;row=0;rowAt=comboAt=-9;streak=0;stop=.13;shake=22;flash=.75;flashC=o.k==="nest"?"90,60,20":"120,16,30";epic=null;frost=0;me.dizzy=1.5;me.happy=me.wow=0;buzz([60,40,90]);noise(.5,500,.3,"lowpass");tone(160,.4,"sawtooth",.14,55);
  if(o.k==="nest"){say(T.sting);var c=cutAt(o,ux,uy,o.x,o.y);for(var i=-1;i<2;i+=2)halves.push({k:o.k,r:o.r,x:o.x,y:o.y,vx:-uy*220*i,vy:ux*220*i-120,a:o.a,w:i*3,c:c,s:i,open:.1,l:0});for(i=0;i<11;i++)wasps.push({x:o.x,y:o.y,a:rnd(0,6),l:rnd(1.3,2),p:rnd(0,6)})}
  else{say(T.prick);halves.push({k:o.k,r:o.r,x:o.x,y:o.y,vx:ux*520,vy:-560,a:o.a,w:14,c:null,s:0,open:0,l:0});for(i=0;i<14;i++)shards.push({x:o.x,y:o.y,vx:rnd(-560,560),vy:rnd(-560,240),a:rnd(0,6),w:rnd(-4,4),r:rnd(12,24),c:"#f0c93c",thin:1,l:1})}
  if(mode!=="play")return;if(kind==="a")hurt();else{score=Math.max(0,score-5);numb=1.1;pops.push({s:"-5",x:o.x,y:o.y,l:1,z:50,c:"#c8261c"});note={s:T.numb,u:"",l:1.1}}}
function hurt(){lives--;mercy=.9;if(lives<=0)over()}
function hitBao(o,ux,uy,x,y){
  o.hits++;var c=cutAt(o,ux,uy,x,y);o.cuts=o.cuts||[];o.cuts.push(c);if(o.cuts.length>16)o.cuts.shift();o.sq=1;o.w+=rnd(-1.4,1.4);o.vx+=ux*36;o.vy+=uy*26;if(!o.hang)o.hang=2.9;halt(.022);shake=Math.max(shake,6);
  score1({x:x,y:y,r:60},KIND.bao,rt);juice(x,y,KIND.bao.j,7,ux,uy,60,2600);splat(x,y,Math.atan2(uy,ux),KIND.bao.j,rnd(40,64));noise(.34,700,.09,"lowpass");tone(130+o.hits*5,.1,"sine",.24,60);marks.push({x:x,y:y,a:Math.atan2(uy,ux),r:o.r*1.5,l:1,c:"#fff"});buzz(14)}
function burstBao(o){o.gone=true;if(!o.hits)return;stop=.1;slowmo=.7;punch=1;punchX=o.x;punchY=o.y;shake=30;flash=.8;flashC="255,246,214";gong(82,.34);noise(.6,1600,.5,"lowpass",0,200);buzz([50,30,120]);score+=o.hits;pops.push({s:"+"+o.hits,x:o.x,y:o.y,l:1.5,z:92});
  juice(o.x,o.y,"#fff6dc",46,0,0,o.r,4200);splat(o.x,o.y,0,KIND.bao.j,o.r*1.25);var n=16;for(var i=0;i<n;i++){var a=i*TAU/n+rnd(0,.3),v=rnd(320,860);shards.push({x:o.x+Math.cos(a)*60,y:o.y+Math.sin(a)*60,vx:Math.cos(a)*v,vy:Math.sin(a)*v-160,a:a,w:rnd(-9,9),r:rnd(30,58),c:i%2?"#8f8a3c":"#fff3d2",l:1.6,big:1+i%3})}}
function juice(x,y,c,n,ux,uy,r,sp){for(var i=0;i<n&&drops.length<(fine>1.5?190:90);i++){var a=rnd(0,TAU),v=rnd(60,330),k=rnd(0,1)*Math.min(sp,4600)*.13;drops.push({x:x+Math.cos(a)*r*.4,y:y+Math.sin(a)*r*.4,vx:Math.cos(a)*v+ux*k,vy:Math.sin(a)*v+uy*k-120,r:rnd(3,9)*(r>40?1:.7),c:c,l:rnd(.5,1)})}}
function say(s){note={s:s,u:"",l:1.5}}

/* ---- the paper: every cut leaves its colour on it, until the next scroll comes down ---- */
var INKS=[{p:["#e6efe6","#cbded3"],i:"58,88,84",s:"#e8654a"},{p:["#f8efd4","#eedca9"],i:"92,80,58",s:"#e2572f"},{p:["#f8dcc8","#eeb497"],i:"110,58,66",s:"#d23a2c"},{p:["#c9cfea","#9ca5d2"],i:"38,44,82",s:"#fffbe6"}],drips=[];
function makePaper(n){
  var c=document.createElement("canvas");c.width=cv.width;c.height=cv.height;var p=c.getContext("2d");p.setTransform(px,0,0,px,0,0);var I=INKS[n%4],i,k,s=n*37+5,r=function(){s=(s*16807+11)%2147483647;return s/2147483647};
  var q=p.createLinearGradient(0,0,0,H);q.addColorStop(0,I.p[0]);q.addColorStop(1,I.p[1]);p.fillStyle=q;p.fillRect(0,0,W,H);
  var hz=H*(H>W?.62:.66),sx=W*(n%2?.24:.76),sy=H*(H>W?.2:.27),sr=Math.min(W,H)*(H>W?.115:.13);
  if(n%4===3){q=p.createRadialGradient(sx,sy,sr*.8,sx,sy,sr*3);q.addColorStop(0,"rgba(255,252,230,.55)");q.addColorStop(1,"rgba(255,252,230,0)");p.fillStyle=q;p.fillRect(0,0,W,H)}
  p.fillStyle=I.s;p.globalAlpha=.92;p.beginPath();p.arc(sx,sy,sr,0,TAU);p.fill();p.globalAlpha=1;
  /* hills in washed ink, each one fading into mist */
  for(k=0;k<3;k++){var y0=hz-H*(.17-.075*k),am=H*(.05+.012*k),f1=rnd2(r,.5,1.1),f2=r()*6;q=p.createLinearGradient(0,y0-am*1.6,0,y0+H*.17);q.addColorStop(0,"rgba("+I.i+","+(.26+.13*k)+")");q.addColorStop(1,"rgba("+I.i+",0)");p.fillStyle=q;p.beginPath();p.moveTo(0,H);for(i=0;i<=60;i++){var x=W*i/60,u=x/520*f1+f2+k*2;p.lineTo(x,y0-Math.pow(Math.abs(Math.sin(u)),1.6)*am*1.7-Math.sin(u*2.7)*am*.35-r()*3)}p.lineTo(W,H);p.fill()}
  /* baobabs */
  var spots=H>W?[[.13,1.15],[.87,.95],[.4,.52]]:[[.07,1.05],[.93,1.2],[.3,.55],[.72,.6]];spots.forEach(function(z,j){tree(p,W*z[0]+(r()-.5)*40,hz+H*(.03+.05*z[1]),Math.min(W,H*1.1)*.36*z[1],"rgba("+I.i+","+(j<2?.62:.36)+")",r)});
  q=p.createLinearGradient(0,hz,0,H);q.addColorStop(0,"rgba("+I.i+",0)");q.addColorStop(.25,"rgba("+I.i+",.16)");q.addColorStop(1,"rgba("+I.i+",.42)");p.fillStyle=q;p.fillRect(0,hz,W,H-hz);
  p.strokeStyle="rgba("+I.i+",.5)";p.lineCap="round";for(i=0;i<40;i++){x=r()*W;var y=hz+H*.09+r()*(H-hz);p.lineWidth=1.4+r()*2;p.beginPath();p.moveTo(x,y);p.quadraticCurveTo(x+4,y-14,x+(r()-.5)*26,y-22-r()*18);p.stroke()}
  for(i=0;i<5;i++){x=W*(.3+.09*i)+r()*20;y=H*(.13+.02*Math.sin(i*2))+r()*14;p.lineWidth=2.4;p.beginPath();p.moveTo(x-11,y-5);p.quadraticCurveTo(x-4,y-7,x,y);p.quadraticCurveTo(x+4,y-7,x+11,y-5);p.stroke()}
  /* fibres */
  for(i=0;i<230;i++){x=r()*W;y=r()*H;p.strokeStyle=i%2?"rgba(255,255,255,.28)":"rgba("+I.i+",.07)";p.lineWidth=.8+r();p.beginPath();p.moveTo(x,y);p.quadraticCurveTo(x+(r()-.5)*36,y+(r()-.5)*36,x+(r()-.5)*70,y+(r()-.5)*46);p.stroke()}
  return{c:c,p:p}}
function rnd2(r,a,b){return a+r()*(b-a)}
function tree(p,x,y,h,c,r){p.fillStyle=p.strokeStyle=c;var w=h*.13;p.beginPath();p.moveTo(x-w*1.25,y);p.bezierCurveTo(x-w*.75,y-h*.2,x-w*.95,y-h*.5,x-w*.55,y-h*.7);p.lineTo(x+w*.55,y-h*.7);p.bezierCurveTo(x+w*.95,y-h*.5,x+w*.75,y-h*.2,x+w*1.25,y);p.fill();p.lineCap="round";for(var i=0;i<7;i++){var a=-Math.PI/2+(i-3)*.42,l=h*(.26+.05*r());p.lineWidth=h*.026;p.beginPath();p.moveTo(x+(i-3)*w*.15,y-h*.68);var ex=x+Math.cos(a)*l*1.25,ey=y-h*.7+Math.sin(a)*l*.72;p.quadraticCurveTo(x+(i-3)*w*.4,y-h*.86,ex,ey);p.stroke();p.beginPath();p.ellipse(ex,ey-h*.015,h*(.1+.03*r()),h*.036,0,0,TAU);p.fill()}}
function splat(x,y,a,c,r){if(!paper||rolling>0&&rolling<.5)return;var p=paper.p,i,n=11,u=Math.cos(a),v=Math.sin(a);p.save();p.globalCompositeOperation="multiply";p.globalAlpha=.62;p.fillStyle=c;p.beginPath();var Q=[];for(i=0;i<n*2;i++){var b=i*Math.PI/n,q=r*(i%2?rnd(.5,.66):rnd(.78,1.18)),X=Math.cos(b)*q*1.25,Y=Math.sin(b)*q*.76;Q.push([x+X*u-Y*v,y+X*v+Y*u])}for(i=0;i<=Q.length;i++){var A=Q[i%Q.length],B=Q[(i+1)%Q.length],mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2;i?p.quadraticCurveTo(A[0],A[1],mx,my):p.moveTo(mx,my)}p.fill();
  for(i=0;i<9;i++){var s=(i%2?-1:1)*r*rnd(.95,2.5),o=rnd(-.5,.5)*r*(1+Math.abs(s)/r*.3),z=r*rnd(.05,.17);p.beginPath();p.ellipse(x+s*u-o*v,y+s*v+o*u,z*rnd(1,2.6),z,a,0,TAU);p.fill()}p.restore();
  if(r>38)for(i=0;i<2;i++)drips.push({x:x+rnd(-.6,.6)*r,y:y+rnd(.1,.5)*r,w:rnd(2.5,5.5),l:rnd(40,170),v:rnd(50,120),c:c});if(drips.length>40)drips.splice(0,drips.length-40)}
function drip(d){if(!paper)return;var p=paper.p;for(var i=drips.length-1;i>=0;i--){var q=drips[i],s=Math.min(q.l,q.v*d);p.globalAlpha=.5;p.fillStyle=q.c;p.globalCompositeOperation="multiply";p.fillRect(q.x-q.w/2,q.y,q.w,s+.4);q.y+=s;q.l-=s;q.v*=1-d*.5;if(q.l<=1){p.beginPath();p.arc(q.x,q.y,q.w*.8,0,TAU);p.fill();drips.splice(i,1)}p.globalCompositeOperation="source-over";p.globalAlpha=1}}
function roll(){old=paper;stage++;scrollN++;cutsHere=0;drips=[];paper=makePaper(stage);rolling=.001;rollT=rt;note={s:zh?T.roll.replace("{n}",T.num[scrollN]||scrollN)+"  "+T.scene[stage%4]:T.scene[stage%4],u:"",l:2};noise(.12,900,.6,"bandpass",0,300);tone(196,.4,"triangle",.08);tone(294,.5,"triangle",.08,0,.12)}

/* ---- the tail: follows every finger ---- */
var hands={},me={happy:0,wow:0,dizzy:0,sad:0,lx:0,ly:0,lean:0,lv:0,sq:0,sv:0,blink:0};
function hand(id,x,y,at,down){var h=hands[id];if(!h){h=hands[id]={p:[],id:id,down:down,on:false,sp:0,far:0,last:null,ink:0}}return h}
function moveHand(h,x,y,at,need){ /* at: seconds */
  var l=h.last;me.bx=x;me.by=y;if(!l){h.last=[x,y,at];h.p=[[x,y,rt]];return}
  var d=Math.hypot(x-l[0],y-l[1]);if(d<2)return;var dt=Math.max(.0006,at-l[2]),v=d/dt;h.sp=at-l[2]>.2?0:h.sp*.45+Math.min(v,9000)*.55;h.last=[x,y,at];var on=h.sp>need&&d>1.5;
  if(on&&!h.on&&!numbed()){if(rt-(h.sw||0)>.13){h.sw=rt;swish(Math.min(1,h.sp/5000))}h.p=[[l[0],l[1],rt]]}
  h.on=on;if(on){h.p.push([x,y,rt]);h.d=[(x-l[0])/d,(y-l[1])/d];if(h.p.length>40)h.p.shift();me.lv+=(x-l[0])/W*9;if(!numbed())sweep(h,l[0],l[1],x,y,d)}}
function numbed(){return numb>0||me.dizzy>1.15}
/* the whole way between two points is checked, so a fast swipe never jumps over a fruit */
function sweep(h,x0,y0,x1,y1,d){
  if(mode!=="play"&&mode!=="title"||paused)return;var ux=(x1-x0)/d,uy=(y1-y0)/d,hit=[],i;h.far+=d;
  /* the direction of the last few points is steadier than the last step alone */
  var b=h.p[Math.max(0,h.p.length-4)],bx=x1-b[0],by=y1-b[1],bd=Math.hypot(bx,by);if(bd>12){bx/=bd;by/=bd}else{bx=ux;by=uy}
  for(i=0;i<things.length;i++){var o=things[i];if(o.gone||o.y>H+o.r*.35||(o.safe&&rt<o.safe))continue;var q=KIND[o.k],u=clamp((o.x-x0)*ux+(o.y-y0)*uy,0,d),cx=x0+ux*u,cy=y0+uy*u,m=Math.hypot(o.x-cx,o.y-cy),R=q.bad?o.r*.72:o.k==="bao"?o.r*.84:q.tiny?o.r+17:o.r+9;
    if(m>R)continue;if(o.k==="bao"){if(rt-(o.at||0)<.062||h.far-(h.bf||-999)<120)continue;o.at=rt;h.bf=h.far}hit.push([u,o,cx,cy])}
  hit.sort(function(a,b){return a[0]-b[0]});for(i=0;i<hit.length;i++)if(!hit[i][1].gone&&(mode==="play"||mode==="title"))slice(hit[i][1],bx,by,hit[i][2],hit[i][3],h.sp)}

/* ---- one step of the world; d is real time ---- */
function step(d){
  rt+=d;K.t+=d;var f=1;if(stop>0){stop-=d;f=.03}else if(slowmo>0){slowmo-=d;f=.2}
  shake*=Math.exp(-9*d);punch=Math.max(0,punch-d*2.3);flash=Math.max(0,flash-d*2.6);if(epic&&(epic.a+=d)>epic.L)epic=null;if(note&&(note.l-=d)<0)note=null;
  if(rolling>0&&(rolling+=d*1.55)>=1){rolling=0;old=null}
  if(frost>0&&stop<=0){frost-=d;if(frost<0)frost=0}var cold=frost>0?.36:1;numb=Math.max(0,numb-d);mercy=Math.max(0,mercy-d*f);
  for(var id in hands){var h=hands[id];while(h.p.length&&rt-h.p[0][2]>.16)h.p.shift();if(h.last&&h.on&&h.p.length&&rt-h.p[h.p.length-1][2]>.07)h.on=false}
  mood(d);drip(d);
  var fast=kind==="a"?1+Math.min(.32,wave*.0065):1.1,w=d*f*cold*(mode==="play"?fast:1);t+=w;world(w,d);
  if(mode==="play")rules(d,w);else if(mode==="title")demo(d);else if(mode==="over"&&!stamped&&rt>stampAt){stamped=true;shake=12;noise(.5,420,.16,"lowpass");tone(120,.2,"sine",.3,55);buzz(40);if(isBest)[0,4,7,12,16].forEach(function(n,i){pluck(392*Math.pow(2,n/12),.14,.15+i*.08)})}
}
function world(w,d){
  var i,o;
  for(i=queue.length-1;i>=0;i--)if(queue[i].at<=t){launch(queue[i]);queue.splice(i,1)}
  for(i=things.length-1;i>=0;i--){o=things[i];if(o.gone){things.splice(i,1);continue}
    if(o.k==="bao"&&o.vy>-40&&!o.hang&&!o.done)o.hang=2.9;
    if(o.hang>0){o.hang-=d;o.vx*=Math.exp(-5*d);o.vy*=Math.exp(-5*d);o.x+=(W/2-o.x)*d*2+o.vx*d;o.y+=(apex(.45)+Math.sin(rt*3)*9-o.y)*d*2+o.vy*d;o.a+=o.w*d*.6;o.w*=Math.exp(-2*d);o.sq*=Math.exp(-9*d);if(o.hang<=0){o.hang=0;o.done=true;if(o.hits)burstBao(o)}continue}
    o.vy+=G*(o.g||1)*w;o.x+=o.vx*w;o.y+=o.vy*w;o.a+=o.w*w;if(o.x<o.r&&o.vx<0||o.x>W-o.r&&o.vx>0)o.vx*=-.6;
    if(o.y>H+o.r+14&&o.vy>0){things.splice(i,1);if(mode==="play"&&!KIND[o.k].bad&&!KIND[o.k].tiny&&o.k!=="bao")missed(o)}}
  for(i=halves.length-1;i>=0;i--){o=halves[i];o.l+=w;o.vy+=G*1.05*w;o.x+=o.vx*w;o.y+=o.vy*w;o.a+=o.w*w;o.open+=(.56-o.open)*(1-Math.exp(-7*w));if(o.y>H+o.r*1.6)halves.splice(i,1)}
  if(halves.length>44)halves.splice(0,halves.length-44);
  var wd=w*1.2;for(i=drops.length-1;i>=0;i--){o=drops[i];o.l-=wd*1.1;o.vy+=G*.9*wd;o.x+=o.vx*wd;o.y+=o.vy*wd;if(o.l<=0||o.y>H+20)drops.splice(i,1)}
  for(i=shards.length-1;i>=0;i--){o=shards[i];o.l-=w*.8;o.vy+=G*w;o.x+=o.vx*w;o.y+=o.vy*w;o.a+=o.w*w;if(o.l<=0||o.y>H+60)shards.splice(i,1)}
  for(i=wasps.length-1;i>=0;i--){o=wasps[i];o.l-=d;o.p+=d*9;var tx=W/2+Math.cos(o.p*.7+o.a)*110,ty=H-lemurH()*.72+Math.sin(o.p*.9+o.a*2)*60,k=1-Math.exp(-3.2*d);if(o.l<.5){o.x+=Math.cos(o.a)*900*d;o.y-=500*d}else{o.x+=(tx-o.x)*k+Math.sin(o.p*3)*2;o.y+=(ty-o.y)*k+Math.cos(o.p*4)*2}if(o.l<=0)wasps.splice(i,1)}
  for(i=marks.length-1;i>=0;i--)if((marks[i].l-=d*5.5)<=0)marks.splice(i,1);
  for(i=pops.length-1;i>=0;i--)if((pops[i].l-=d*1.25)<=0)pops.splice(i,1)}
function missed(o){streak=0;if(kind==="b"||mercy>0||ending)return;me.sad=1.1;pops.push({s:T.miss,x:clamp(o.x,80,W-80),y:H-70,l:1.2,z:40,c:"#c8261c"});tone(196,.3,"triangle",.16,110);noise(.2,300,.2);shake=Math.max(shake,9);buzz(50);if(wave>2)hurt()}
function fruitUp(){var n=0;for(var i=0;i<things.length;i++)if(!KIND[things[i].k].bad&&!things[i].gone)n++;return n}
function rules(d,w){ /* d is the clock on the wall, w the time of the fruit */
  if(ending){ending-=d;if(ending>.35&&things.length){ending2(d)}if(ending<=0){ending=0;over()}return}
  if(kind==="b"){left-=d*(frost>0?.6:1);if(left<=0){left=0;ending=1.9;queue=[];note={s:T.time,u:"",l:1.8};gong(110,.25);return}if(left<5.05&&Math.ceil(left)!==rules.s){rules.s=Math.ceil(left);tone(880,.07,"square",.04)}}
  var n=level(),hold=clamp(1.75-n*.03,.7,1.75)*(kind==="b"?.72:1);if(queue.length)return;
  if(!things.length||!fruitUp())waveClear+=w;else waveClear=0;
  if(t-waveAt>(wave<1?0:hold+1.1)&&fruitUp()<=(n>16?2:1)&&!hasBao()||waveClear>(kind==="b"?.16:n<6?.5:.34)&&!hasBao()){
    if(cutsHere>=(kind==="a"?58:66)&&!rolling&&wave>4){roll()}next()}}
function hasBao(){for(var i=0;i<things.length;i++)if(things[i].k==="bao"&&!things[i].done)return true;return false}
/* the stick has burned down: whatever is still in the air is cut in one go */
function ending2(d){ending2.w=(ending2.w||0)-d;if(ending2.w>0)return;ending2.w=.07;for(var i=0;i<things.length;i++){var o=things[i];if(o.gone||KIND[o.k].bad)continue;if(o.k==="bao"){burstBao(o);return}var a=rnd(-.6,.6);slice(o,Math.cos(a),Math.sin(a),o.x,o.y,3000);return}}
function start(k){kind=k;mode="play";quiet=false;paused=false;score=cuts=row=combo=top=streak=wave=cutsHere=0;rowAt=comboAt=-9;lives=3;left=60;frost=slowmo=stop=shake=flash=punch=mercy=numb=ending=0;epic=null;note=null;things=[];halves=[];drops=[];pops=[];marks=[];wasps=[];shards=[];queue=[];drips=[];hands={};waveAt=t;waveClear=0;isBest=false;overAt=0;stampAt=0;stage=0;scrollN=1;rolling=0;old=null;paper=null;rules.s=0;next.last="";script=[[7,"pome"],[18,"ice"],[31,"bao"],[41,"pome"],[51,"ice"]];me.happy=me.wow=me.dizzy=me.sad=0;if(k==="b")note={s:T.b,u:"",l:1.4};gong(262,.1);noise(.1,1200,.3,"bandpass",0,4000)}
function over(){if(mode!=="play")return;mode="over";overAt=rt;queue=[];hands={};numb=0;frost=0;epic=null;isBest=score>best[kind]&&score>0;if(isBest){best[kind]=score;try{localStorage.setItem(kind==="a"?"slash.best":"slash.best60",score)}catch(e){}}slowmo=.5;tone(330,.5,"triangle",.14,165);tone(247,.8,"triangle",.12,123,.18);stampAt=rt+1.15;stamped=false}
var stamped=false;
function rank(){var q=kind==="a"?[60,200,450,900,1600]:[120,250,400,550,750],i=0;while(i<5&&score>=q[i])i++;return i}
function title(){mode="title";kind="a";quiet=true;things=[];queue=[];halves=[];wasps=[];hands={};epic=null;note=null;wave=8;paused=false;frost=slowmo=stop=numb=0;demo.w=.4;stage=(stage+1)%4;paper=null;rolling=0;drips=[];score=0;me.dizzy=me.sad=0}
/* on the first page the lemur practises alone */
function demo(d){demo.w-=d;if(demo.w<=0&&!things.length&&!queue.length){demo.w=.9;figure(pick(["row","stairs","vee","fan"]),W<H?4:5,some(2),0)}
  var s=demo.s;if(!s){if(things.length>3&&!queue.length&&things[0].vy>-G*.16){var a=things.slice().sort(function(m,n){return m.x-n.x});s=demo.s={u:0,p:[[a[0].x-150,a[0].y+30]].concat(a.map(function(o){return[o.x,o.y]}),[[a[a.length-1].x+170,a[a.length-1].y-20]])}}else return}
  var h=hand("demo",0,0,0,true),n=s.p.length-1;s.u+=d*n*4.6;var u=Math.min(s.u,n-.001),i=Math.floor(u),q=u-i,A=s.p[i],B=s.p[i+1];moveHand(h,A[0]+(B[0]-A[0])*q,A[1]+(B[1]-A[1])*q,rt,200);if(s.u>=n){demo.s=null;delete hands.demo}}
function mood(d){var q=me;["happy","wow","dizzy","sad"].forEach(function(k){q[k]=Math.max(0,q[k]-d)});q.lean+=(clamp(q.lv,-1,1)*.3-q.lean)*(1-Math.exp(-14*d));q.lv*=Math.exp(-7*d);var tx=W/2,ty=H*.4;if(q.bx!==undefined&&rt-(q.seen||0)<9){tx=q.bx;ty=q.by}else if(things.length){tx=things[0].x;ty=things[0].y}var a=tx-W/2,b=ty-(H-lemurH()*.75),l=Math.hypot(a,b)||1,k=1-Math.exp(-12*d);q.lx+=(a/l*Math.min(1,l/160)-q.lx)*k;q.ly+=(b/l*Math.min(1,l/160)-q.ly)*k;q.blink=(K.t%3.9)<.11?1:0}
function lemurH(){return H>W?215:170}

/* ---- fingers, mouse and keys ---- */
var btn=[],hover=null;
function hitBtn(x,y){for(var i=btn.length-1;i>=0;i--){var b=btn[i];if(x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h)return b}return null}
function flip(){mute=!mute;try{localStorage.setItem("slash.mute",mute?"1":"0")}catch(e){}if(!mute){wake();pluck(440,.12)}}
function pause(on){if(mode!=="play")return;paused=on;hands={}}
cv.addEventListener("pointerdown",function(e){e.preventDefault();cv.focus();wake();try{cv.setPointerCapture(e.pointerId)}catch(x){}var x=e.clientX*S,y=e.clientY*S,b=hitBtn(x,y);if(b){var q=quiet;quiet=false;tone(520,.07,"triangle",.1,700);quiet=q;b.run();return}if(mode!=="play"||paused)return;delete hands[e.pointerId];var h=hand(e.pointerId,x,y,0,true);h.last=null;moveHand(h,x,y,e.timeStamp/1000,300);me.seen=rt});
cv.addEventListener("pointermove",function(e){if(mode!=="play"||paused)return;var free=e.pointerType==="mouse"&&!e.buttons,h=hands[e.pointerId];if(!h)h=hand(e.pointerId,0,0,0,!free);
  var l=e.getCoalescedEvents?e.getCoalescedEvents():null;if(!l||!l.length)l=[e];for(var i=0;i<l.length;i++)moveHand(h,l[i].clientX*S,l[i].clientY*S,(l[i].timeStamp||e.timeStamp)/1000,free?900:300);me.seen=rt});
function lift(e){var h=hands[e.pointerId];if(!h)return;if(e.pointerType==="mouse"){h.on=false;return}h.lost=true;h.on=false;h.last=null}
cv.addEventListener("pointerup",lift);cv.addEventListener("pointercancel",lift);cv.addEventListener("pointerleave",function(e){var h=hands[e.pointerId];if(h){h.last=null;h.on=false}});
addEventListener("keydown",function(e){if(e.ctrlKey||e.metaKey||e.altKey)return;var c=e.code;if(/^(Space|Arrow|Enter)/.test(c))e.preventDefault();if(e.repeat)return;wake();if(c==="KeyM")flip();else if(c==="Escape"||c==="KeyP"){if(mode==="play")pause(!paused);else if(mode==="over")title()}else if(c==="Space"||c==="Enter"){if(paused)pause(false);else if(mode==="title"||mode==="over"&&rt-overAt>1)start(kind)}else if(mode==="title"&&(c==="Digit1"||c==="Digit2"))start(c==="Digit1"?"a":"b")});
addEventListener("blur",function(){if(mode==="play")pause(true)});document.addEventListener("visibilitychange",function(){if(document.hidden&&mode==="play")pause(true)});
cv.addEventListener("contextmenu",function(e){e.preventDefault()});

//@view

var last=0,hook={hold:false},slow=0;
function watch(ms){if(fine<2||mode!=="play"||paused||ms>400)return;slow=Math.max(0,slow+(ms>30?ms:-ms*1.5));if(slow>2600){fine=1.25;keepPaper=true;size();keepPaper=false}}
function frame(d){if(!paused){var n=d>1/45?2:1;for(var i=0;i<n;i++)step(d/n)}}
function loop(n){var d=last?Math.min(.05,(n-last)/1000):0;if(last)watch(n-last);last=n;if(!hook.hold){frame(d);draw()}bgm(ac,"swing",mute?0:paused?.13:frost>0?.2:.36);requestAnimationFrame(loop)}
size();title();stage=0;requestAnimationFrame(loop);
hook.state=function(){return{mode:mode,kind:kind,score:score,lives:lives,cuts:cuts,combo:combo,top:top,wave:wave,left:left,paused:paused,mute:mute,frost:frost,numb:numb,best:best,row:row,t:t,rt:rt,S:S,W:W,H:H,G:G,stage:stage,drops:drops.length,fine:fine,halves:halves.length,things:things.filter(function(o){return!o.gone}).map(function(o){return{k:o.k,x:o.x,y:o.y,vx:o.vx,vy:o.vy,r:o.r,bad:!!KIND[o.k].bad,g:o.g||1,hang:o.hang}}),btn:btn.map(function(b){return[b.x+b.w/2,b.y+b.h/2,b.id]})}};
window.slashing=hook;
//@test
