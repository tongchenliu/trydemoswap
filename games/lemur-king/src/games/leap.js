// Copied from the web game by tools/port.py, then fitted in here: shared canvas, sound, lemur and gold.
import { K, tone, hiss, buzz } from "../kit.js";
import { headAt, backAt, neckAt, line, blob, rings, skin } from "../mini.js";
export function leap(host){
var g=K.g,W=960,H=600,S=1,TAU=Math.PI*2,T,zh=true,WORN={},
ZH={how:"按住蓄力，松开起跳",best:"最好",perfect:"正中间",edge:"好险！",skip:"飞过 {n} 根！",tier:["","绿色！空中再按一下，二段跳","蓝色！跳的落点看得清清楚楚","紫色！空中能跳三次","金色！附近的水果自己飞过来","红色！空中按住，慢慢飘","彩虹！什么都不怕，分数翻倍"],spare:"多了一条命！",five:"连中 5 次，多一条命！",used:"用掉一条命",hint1:"快跳！树枝要塌了",scene:["黄昏的森林","河边","夜里的蘑菇林","石头林","暴风雨来了"],lap:"第 {n} 圈，更难了",stomp:"踩它！",spike:"有刺，别踩！",hit:"踩扁！",twice:"再来一下！",chain:"{n} 连踩！",drop:"掉了一级颜色",spill:"水果撒了！",refill:"跳跃回满！空中还能再跳三下",flock:"红雀来了！踩着它们飞",epic:["","","二连踩","踏风而行","凌空飞渡","追云逐月","云中漫步","云中漫步","九天揽月","九天揽月","狐猴大王"],longest:"最长连踩："},
EN={how:"Hold to charge, let go to leap",best:"Best",perfect:"Dead centre",edge:"Phew!",skip:"Flew past {n}!",tier:["","Green! Press again in the air: double jump","Blue! See where you'll land","Purple! Three jumps in a row","Gold! Fruit flies to you","Red! Hold in the air to float","Rainbow! Nothing can stop you, double points"],spare:"One spare life!",five:"Five in a row: one more life!",used:"Spare life used",hint1:"Jump! This branch is giving way",scene:["Dusk forest","By the river","Mushrooms at night","The stone forest","Storm in the bamboo"],lap:"Round {n}: harder",stomp:"Stomp it!",spike:"Spikes! Keep off",hit:"Squash!",twice:"Once more!",chain:"{n} in a row!",drop:"You lost a colour",spill:"You dropped your fruit!",refill:"Jumps refilled! Three more in the air",flock:"Red birds! Hop from one to the next",epic:["","","Double stomp","Windwalker","Over the treetops","Cloud chaser","Walking on clouds","Walking on clouds","Moon catcher","Moon catcher","Lemur King"],longest:"Longest run: "};
var FONT='"Trebuchet MS","PingFang SC","Microsoft YaHei",system-ui,sans-serif';
function size(){var q=K.P.size(),w=q.w,h=q.h;S=Math.max(700/w,600/h);W=w*S;H=h*S}

function note(f,t,type,v,to){tone(f,t,type,v||.12,to)}
function thud(v,f){hiss(v,f||700,.16)}

/* ---- the level: the same number always grows the same trees, so two screens agree ---- */
/* fruit gives energy; energy turns the glow white, green, blue, purple, gold, red and at last rainbow */
var TIER=[{n:0,c:"#ffffff"},{n:13,c:"#7fe07a"},{n:24,c:"#5fb4ff"},{n:43,c:"#b98cff"},{n:53,c:"#ffd24a"},{n:80,c:"#ff6f61"},{n:112,c:"rainbow"}],RAIN=9,SCALE=[0,2,4,5,7,9,11,12,14,16,17,19,21,23,24];
var KINDS=[{v:1,s:1,r:9},{v:2,s:1,r:12},{v:5,s:4,r:18},{v:7,s:6,r:16}]; /* berry, orange, big mango, rare star fruit */
var G=1500,mode="play",t=0,over=0,cam=0,camY=0,zoom=1,shake=0,stop=0,N,B,F,P,PL=[],duo=false,online=false,me=0,msg=[],count=0,toast=null,seed=1,warned=false,isBest=false,big=null;
var clk=0,E=[],ban=null,sa=0,sb=0,sm=1,told=false,LEN=10,flockTold=false,AIM=.6,epic=null,punch=0,top=0;
function sceneOf(k){return Math.floor(k/LEN)%5}
var best=0;
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
function vel(c){return{x:250+330*c,y:-(430+330*c)}}
function reach(c,dy){var v=vel(c),q=v.y*v.y+2*G*dy;return q<0?-1:v.x*(-v.y+Math.sqrt(q))/G}
function bough(k,x,y,w){var b={k:k,x:x,y:y,y0:y,base:y,w:w,on:0,dip:0,leaf:rnd()*TAU,gone:0,hole:k>0&&k%6===0,x0:x,dx:0,s:sceneOf(k),amp:0,per:1,ph:0,brit:false,cv:rnd()*2-1,v:rnd(),th:.8+rnd()*.5};B.push(b);return b}
/* who lives here: snake, hawk, tenrec (spikes: keep off), fossa (two stomps) */
function foe(kind,b,x,y,v,first){E.push({id:E.length,n:kind,b:b,x:x,y:y,bx:x,by:y,v:v,ph:rnd()*2,hp:kind===3?2:1,r:[26,30,22,32,26][kind],h:[20,20,20,26,20][kind],dir:-1,dead:0,daze:-9,first:first,amp:0,sweep:0})}
function flock(k){return k>13&&k%20>13}
function people(k,a,b,c,dy){
  if(flock(k)){var g1=b.x0-a.x0,hi=Math.min(a.base,b.base);foe(4,b,a.x0+g1*(.46+rnd()*.1),hi-62-rnd()*46,0,k===14);foe(4,b,b.x0+rnd()*24,b.base-88-rnd()*44,0,false);for(var i=1;i<3;i++){var f=E[E.length-i];f.amp=9+rnd()*9;f.sweep=8+rnd()*14}return}
  if(k<5||b.hole)return;var s=b.s,late=Math.min(1,Math.max(0,(k-20)/50)),r=rnd(),q=rnd(),first=k===5||k===13||k===21||k===32,p=Math.min(.24+k*.011,.66);
  var kind=k===5?0:k===13?1:k===21?2:k===32?3:r>p?-1:[[0,0,0,2],[1,1,0,0],[2,0,2,1],[3,1,2,0],[1,3,0,2]][s][Math.floor(q*4)];if(kind<0)return;if(k<21&&kind===2)kind=0;if(k<32&&kind===3)kind=0;
  var u=rnd(),w=rnd();
  if(kind===1){var v=vel(c),e=v.y*v.y+2*G*dy;if(e<0)return;var d=(-v.y+Math.sqrt(e))/G,f=first||u<.72-late*.3?.64+w*.12:.3+w*.2,T=d*f;foe(1,b,a.x0+v.x*T,a.base+v.y*T+G*T*T/2+16,0,first);var h=E[E.length-1];h.amp=first?8:14+30*Math.min(1,k/60);if(k>34&&u>.4)h.sweep=46+w*40;return}
  if(b.w<118)b.w=118;
  if(kind===2){foe(2,b,b.x0+(u<.5?-1:1)*(b.w/2-20),0,0,first);return}
  foe(kind,b,b.x0,0,k===5?0:kind===3?92+50*late:24+44*late+w*16,first)}
function fruit(a,c,dy,kind,lift,from){var v=vel(c),q=v.y*v.y+2*G*dy;if(q<0)return;var d=(-v.y+Math.sqrt(q))/G,k=(from||.35)+rnd()*.3;F.push({x:a.x0+v.x*d*k,y:a.base+v.y*d*k+G*d*d*k*k/2-26-(lift||0),got:0,k:kind,s:rnd()*TAU})}
/* the shortest and longest jump that still reaches the branch, near its edges */
function range(a,b){var lo=-1,hi=-1;for(var c=.03;c<1;c+=.02){var x=reach(c,b.base-a.base);if(x<0)continue;var o=a.x0+x-b.x0;if(o>-b.w/2+4&&lo<0)lo=c;if(o<b.w/2-4)hi=c}return[lo,hi]}
function grow(){
  var k=N.length,a=N[k-1],hole=k%6===0,hard=Math.min(1,k/30),late=Math.min(1,Math.max(0,(k-20)/50)),wide=hole?168:Math.max(104-20*late,164-k*2)*(k<3?1:.82+rnd()*.42),sc=sceneOf(k),b,c,dy,y,x;
  for(var tries=0;tries<30&&!b;tries++){
    c=.2+rnd()*(.24+.28*hard+.1*late);dy=(rnd()-.5)*(60+110*hard+(sc===3?50:0));y=a.base+dy;if(y>150)y=150-rnd()*40;if(y<-130)y=-130+rnd()*40;
    x=reach(c,y-a.base);if(x<(k<3?150:(a.w+wide)/2+a.amp+30))continue;b=bough(k,x+a.x0,y,wide)}
  if(!b){c=.4;b=bough(k,a.x0+reach(.4,0),a.base,wide)}
  N.push(b);dy=b.base-a.base;
  var z=rnd();if(!hole&&k>9&&z<(sc===1?.5:sc===4?.55:k>50?.3:0)){b.amp=Math.max(0,Math.min(15+33*hard,b.x0-a.x0-(a.w+b.w)/2-a.amp-16));if(b.amp<12)b.amp=0;b.per=3.8-1.1*late;b.ph=rnd()*TAU}else if(!hole&&k>14&&z>(sc===4?.74:.84))b.brit=true;
  people(k,a,b,c,dy);var r=rnd(),e=range(a,b),pair=k>7&&k%3===1;
  /* the plain fruit shows how far to jump; a big one sits on a riskier jump, so you choose */
  if(k%11===5){if(e[1]>0)fruit(a,e[1],dy,3,0,.4)}
  else if(pair){fruit(a,c,dy,1,0,.42);fruit(a,c,dy,rnd()<.35?2:1,112,.42)}
  else if(k>2&&r<.27&&e[0]>0){var far=rnd()<.5;fruit(a,far?e[1]:e[0],dy,2,0,.45);if(rnd()<.5)fruit(a,c,dy,0,0,.3)}
  else if(r<.8)fruit(a,c,dy,rnd()<.4?0:1);
}
function lem(i,x){return{i:i,x:x,y:0,vx:0,vy:0,air:false,rot:0,at:0,far:0,sq:0,sv:0,hold:-1,held:false,down:0,flo:false,downs:0,fr:0,bo:0,run:0,en:0,tier:0,rain:0,life:0,hops:0,spin:0,wob:0,wd:1,bub:0,wig:0,up:0,taunted:-9,away:false,buf:[],face:0,emo:null,safe:0,inv:0,blk:0,combo:0,ref:0}}
function start(s){
  seed=s||1+Math.floor(Math.random()*2e9);N=[];B=[];F=[];P=[];msg=[];cam=-W*.3;camY=0;zoom=1;stop=0;over=0;shake=0;t=0;warned=false;isBest=false;mode="play";E=[];clk=0;ban=null;sa=sb=0;sm=1;told=flockTold=false;epic=null;punch=0;top=0;
  N.push(bough(0,0,0,190));PL=[lem(0,0)];for(var i=0;i<9;i++)grow();big=null;
}
function live(){return PL.filter(function(p){return!p.away})}
function minAt(){return Math.min.apply(null,live().map(function(p){return p.at}))}
function up(p){return!p.away&&!p.bub&&!p.down}
function color(p){return p.rain>0?"hsl("+Math.round(t*260%360)+",95%,68%)":TIER[Math.min(p.tier,5)].c}
function points(p,n){return p.rain>0?n*2:n}
function eat(p,f){var q=KINDS[f.k];f.got=1;p.fr+=points(p,q.s);var was=p.tier;p.en+=q.v;p.up=1;note([740,880,990,1180][f.k],.11,"sine",.11,[1100,1320,1480,1760][f.k]);if(f.k>1)note(1320,.2,"triangle",.09,1980);burst(f.x,f.y,["#9d8bff","#ff9d5c","#ffd257","#fff2a8"][f.k],8+f.k*6,130+f.k*30);buzz(8+f.k*6);if(f.k>1)say("+"+points(p,q.s),f.x,f.y-24,"#fff");
  while(p.tier<6&&p.en>=TIER[p.tier+1].n)p.tier++;
  if(p.tier>was){big={s:T.tier[p.tier],l:2.6,p:p.i};[0,4,7,12].forEach(function(n,i){setTimeout(function(){note(392*Math.pow(2,(n+p.tier*2)/12),.24,"triangle",.13)},i*70)});burst(p.x,p.y-24,p.tier>5?"#fff":TIER[p.tier].c,26,240);stop=.07;buzz(45);if(p.tier===6){p.rain=RAIN;if(p.life<3){p.life++;big={s:T.tier[6]+" "+T.spare,l:3,p:0}}}}}
function own(p){return p.far+p.fr+p.bo}
function score(){return PL.reduce(function(a,p){return a+own(p)},0)}
function burst(x,y,col,n,sp){for(var i=0;i<n;i++){var a=Math.random()*TAU,s=sp*(.3+Math.random());P.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,l:1,c:col,r:2+Math.random()*4})}}
function say(s,x,y,col){msg.push({s:s,x:x,y:y,l:1,c:col||"#ffe27a"})}
/* ---- jumping ---- */
function power(p){var u=(p.hold/1.05)%2;return u<=1?u:2-u}
function press(p){p.held=true;if(mode!=="play")return;if(p.down)return;if(!p.air){if(p.hold<0){p.hold=0;p.sv=0}return}if(p.flo)return;
  if(p.hops>0&&!soon(p))hop(p)}
/* pressed just before landing: that means the next jump, not one more in the air */
function soon(p){if(p.vy<=0)return false;for(var d=.02;d<.17;d+=.02){var x=p.x+p.vx*d,y=p.y+p.vy*d+G*d*d/2;for(var j=0;j<B.length;j++){var q=B[j];if(!q.gone&&p.y<=q.y+2&&y>=q.y&&Math.abs(x-q.x)<q.w/2+6)return true}}return false}
function hop(p){p.hops--;p.vy=-500;p.vx=Math.max(p.vx,300);if(p.combo>0)lead(p);p.spin=1;p.sq=-.3;p.sv=0;note(520,.16,"triangle",.14,1040);thud(.1,1800);burst(p.x,p.y,color(p),10,120);buzz(10)}
/* on a run, a jump in the air reaches for the next animal, or for the next branch when there is none */
function lead(p){var to=null,far=-1,i,q,T;for(i=0;i<E.length;i++){q=E[i];if(q.dead||q.n===2||q.x<p.x+45||q.x>p.x+330||(to&&q.x>to.x))continue;T=250000+2*G*(q.y-q.h+4-p.y);if(T<0)continue;to=q;far=(500+Math.sqrt(T))/G}
  if(!to){for(i=p.at+1;i<N.length;i++){q=N[i];if(q.x<p.x+60)continue;T=250000+2*G*(q.y-p.y);if(T>=0){to=q;far=(500+Math.sqrt(T))/G}break}}
  if(to)p.vx=Math.max(90,Math.min(430,(to.x-p.x)/far))}
function release(p){p.held=false;if(mode!=="play"||p.hold<0||p.air||p.down){p.hold=-1;return}leap(p,power(p))}
function leap(p,c){var v=vel(c);p.hold=-1;p.air=true;p.flo=false;p.vx=v.x;p.vy=v.y;p.sq=-.34;p.sv=0;p.wob=0;p.hops=p.tier>=3?2:p.tier>=1?1:0;var b=N[p.at];b.dip=-.8;note(250+c*170+p.i*60,.17,"triangle",.15,520+c*430);thud(.12,1400);burst(p.x,p.y,"#cfe8a9",6,70)}
function land(p,k,back){
  var b=N[k],off=p.x-b.x,lim=b.w/2-10,edge=Math.abs(off)>b.w/2-2;p.air=false;p.flo=false;p.vx=p.vy=0;p.rot=0;p.spin=0;p.sq=.42;p.sv=0;b.dip=1;shake=Math.max(shake,3);p.y=b.y;p.safe=.65;p.combo=0;
  if(!back&&k>p.at){var mid=Math.abs(off)<b.w*.13,n=k-p.at;p.run=mid?p.run+1:0;if(p.rain>0)p.bo+=n;
    if(mid){var add=points(p,Math.min(2*p.run,20));p.bo+=add;say(T.perfect+" +"+add,b.x,b.y-88);chime(p.run);burst(b.x,b.y-10,"#ffe27a",16+Math.min(p.run,8)*2,170+Math.min(p.run,8)*14);stop=.05;buzz(28);if(p.run%5===0){p.lit=1;if(p.life<3){p.life++;big={s:T.five,l:2.2,p:0};[0,4,7,12,16].forEach(function(n,i){setTimeout(function(){note(523*Math.pow(2,n/12),.26,"triangle",.13)},120+i*75)});burst(p.x,p.y-30,"#ffd24a",24,230);buzz(60)}}}
    else if(edge){p.wob=1;p.wd=off>0?1:-1;say(T.edge,b.x+p.wd*b.w*.4,b.y-92,"#ffd0a8");note(520,.1,"square",.04,300);setTimeout(function(){note(430,.12,"square",.04,620)},120);buzz(34)}else buzz(12);
    if(n>1){p.bo+=points(p,n);say(T.skip.replace("{n}",n-1),b.x,b.y-126,"#bff3ff")}
    p.at=k;p.far=Math.max(p.far,k);b.on=0}
  else{if(back)p.at=k;b.on=Math.max(0,b.on-.6);buzz(8)}
  if(!edge&&Math.abs(off)>lim)p.x=b.x+Math.sign(off)*lim;
  thud(.3,620);burst(p.x,b.y,"#9ccf6a",8,90);while(N.length<k+10)grow();
  if(p.held){p.hold=0} /* pressed a moment too early: that still counts */
}
/* centre after centre climbs the scale like a piano */
function chime(n){var a=SCALE[Math.min(n-1,SCALE.length-1)],f=523.25*Math.pow(2,a/12);note(f,.34,"triangle",.17);note(f*2,.26,"sine",.07);if(n>2)note(f*Math.pow(2,(a%12===11||a%12===2?3:4)/12),.3,"sine",.06);if(n>5)note(f*1.4983,.3,"sine",.05)}
function fall(p){if(p.down)return;p.hold=-1;p.air=true;p.run=0;p.wob=0;shake=9;note(330,.45,"sawtooth",.06,80);buzz(60);
  if(p.rain>0){p.down=0;comeBack(p,true);return}
  if(p.life>0){p.life--;say(T.used,p.x,Math.min(p.y,150)-40,"#fff");comeBack(p,true);return}
  p.down=.01;end()}
function end(){if(mode!=="play")return;mode="over";over=t;PL[0].hold=-1}
function comeBack(p){var b=N[p.at];mend(b);p.down=0;p.flo=true;p.air=true;p.hops=0;p.spin=0;p.vx=0;p.vy=0;p.inv=Math.max(p.inv,1.6);p.x=b.x;p.y=b.y-190;p.rot=0;note(520,.3,"sine",.1,880)}
function mend(b){b.gone=0;b.y0=b.base;b.on=0;b.fy=0}

/* ---- fighting back ---- */
function drop(e,how,dir){e.dead=.001;e.how=how;e.vx=(dir||1)*(160+Math.random()*120);e.vy=how==="fly"?-520:-60;e.rot=0}
function foeAt(e){if(e.dead)return;var b=e.b;if(e.n===1||e.n===4){e.x=e.bx+(e.sweep?Math.sin(clk*1.5+e.ph*3)*e.sweep:0);e.y=e.by+Math.sin(clk*2.6+e.ph*3)*e.amp;e.dir=e.sweep&&Math.cos(clk*1.5+e.ph*3)>0?1:-1;return}
  e.y=b.y-(e.n===3?20:14);if(e.daze>clk){return}
  if(e.v>0){var R=Math.max(10,b.w/2-24),u=(clk*e.v/(2*R)+e.ph)%2;e.x=b.x+((u<1?u:2-u)*2-1)*R;e.dir=u<1?1:-1}else e.x=e.bx-b.x0+b.x}
function stomp(p,e){
  p.combo++;var n=p.combo,b=e.b,add=points(p,[3,5,8,12,18,30,36,50,60,80][Math.min(n-1,9)]);p.bo+=add;p.spin=0;p.hold=-1;p.inv=Math.max(p.inv,.25);p.hops=3;p.ref=1;if(!told&&!big){told=true;big={s:T.refill,l:2.2,p:p.i}}p.sq=.55;p.sv=0;
  e.hp--;stop=.09;shake=Math.max(shake,e.n===3?13:9);thud(.55,380);note(190,.16,"square",.1,70);var a=SCALE[Math.min(n+1,14)];note(523.25*Math.pow(2,a/12),.24,"triangle",.17,523.25*Math.pow(2,(a+7)/12));buzz(45);
  burst(e.x,e.y,"#fff",12,260);burst(e.x,e.y,["#8bd05a","#e0a15c","#e9d9b0","#c77a4a","#e8483b"][e.n],14,210);
  if(n>1)glory(p,n,add);else{say((e.hp>0?T.twice:T.hit)+" +"+add,e.x+(e.hp<1?128:146),e.y-58,"#fff");msg[msg.length-1].z=30}
  if(e.hp>0)e.daze=clk+1.5;else{drop(e,"flat");if(e.n!==4||n%2)F.push({x:e.x,y:e.y-64,got:0,k:e.n===4?1:2,s:0});}
  p.y=e.y-e.h;
  if(e.n===1||e.n===4){/* a bird throws you towards the next bird, or on to the next branch */
    var U=e.n===4?540:570,q=N[p.at+1],to=null;p.vy=-U;for(var i=0;i<E.length;i++){var o=E[i];if(!o.dead&&o.n!==2&&o.x>p.x+70&&o.x<p.x+300&&o.y<p.y+90&&(!to||o.x<to.x))to=o}
    if(q&&q.x<p.x-10)q=N[q.k+1]||q;var ty=to?to.y-to.h:q.base,d=U*U+2*G*(ty-p.y),T0=(U+Math.sqrt(Math.max(0,d)))/G;p.vx=Math.max(60,Math.min(430,((to?to.x:q.x)-p.x)/T0*(to?AIM:1)))}
  else{p.vy=-480;p.vx=(b.x-p.x)*.35;if(b.k>p.at){p.at=b.k;p.far=Math.max(p.far,b.k);b.on=0;while(N.length<b.k+10)grow()}b.dip=1}}
function hurt(p,e){
  if(p.flo||p.inv>0)return;var dir=p.x<e.x?1:-1;
  if(p.rain>0){p.bo+=points(p,3);say("+"+points(p,3),e.x,e.y-50,"#fff");stop=.06;shake=9;thud(.5,420);burst(e.x,e.y,"#fff",16,300);drop(e,"fly",dir);return}
  shake=13;stop=.08;thud(.5,300);note(300,.35,"sawtooth",.09,90);buzz([30,40,60]);burst(p.x,p.y-24,"#ff6f61",18,260);p.run=0;p.combo=0;drop(e,"fly",dir);
  if(p.tier>0){p.tier=Math.min(p.tier,5)-1;p.en=Math.round((TIER[p.tier].n+TIER[p.tier+1].n)/2);say(T.drop,p.x,p.y-90,"#ffb3a8")}
  else if(p.en>2){for(var i=0;i<Math.min(p.en,9);i++)P.push({x:p.x,y:p.y-30,vx:(Math.random()-.5)*420,vy:-160-Math.random()*200,l:1.4,c:Math.random()<.5?"#f27b3f":"#8f79f0",r:6});p.en=0;say(T.spill,p.x,p.y-90,"#ffb3a8")}
  else if(p.life>0){p.life--;say(T.used,p.x,p.y-90,"#fff")}
  else{p.vy=-430;p.vx=-140;p.air=true;fall(p);return}
  p.inv=2;p.blk=2;comeBack(p,true)}
function meet(p){
  for(var i=0;i<E.length;i++){var e=E[i];if(e.dead||e.b.k<p.at-1||e.b.k>p.at+4)continue;var dx=Math.abs(p.x-e.x);
    if(!p.air){if(e.b.k===p.at&&e.n!==1&&e.n!==4&&e.n!==2&&p.safe<=0&&e.daze<clk&&dx<e.r+4){hurt(p,e);return true}if(e.n===1||e.n===4||p.rain<=0)continue}
    if(dx>e.r+13||p.y<e.y-e.h||p.y-50>e.y+e.h*.6)continue;
    if(p.rain>0&&e.n!==4){hurt(p,e);continue}
    if(p.vy>0&&p.y<e.y+20){if(e.n===2)hurt(p,e);else stomp(p,e);return true}
    if(e.n===1){hurt(p,e);return true}}
  return false}

/* ---- one step ---- */
function step(dt){
  t+=dt;shake*=Math.exp(-7*dt);
  var lo=minAt()-3,hi=0;for(i=0;i<PL.length;i++)hi=Math.max(hi,PL[i].at);
  for(var i=0;i<E.length;i++){var e=E[i];if(e.b.k<lo||e.b.k>hi+9)continue;if(e.dead){e.dead+=dt;if(e.how==="flat"){if(e.dead>.35){e.vy+=900*dt;e.y+=e.vy*dt}else if(e.n!==1&&e.n!==4)e.y=e.b.y-(e.n===3?20:14)}else{e.vy+=G*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;e.rot+=9*dt}}else foeAt(e)}
  if(mode==="play"&&live().length){var top=hi,ns=sceneOf(top);if(ns!==sb){sa=sb;sb=ns;sm=0;var lap=Math.floor(top/(LEN*5));ban={s:T.scene[ns],u:lap&&ns===0?T.lap.replace("{n}",lap+1):"",l:2.6};[0,5,9,12].forEach(function(n,i){setTimeout(function(){note(330*Math.pow(2,n/12),.3,"triangle",.1)},i*110)})}}
  sm=Math.min(1,sm+dt/1.5);if(epic&&(epic.a+=dt)>epic.L)epic=null;punch=Math.max(0,punch-dt*2.6);if(mode==="play"&&PL[online?me:0].at===13&&!flockTold){flockTold=true;ban={s:T.flock,u:"",l:2.6}}if(ban&&(ban.l-=dt)<0)ban=null;
  for(var i=0;i<B.length;i++){var b=B[i],on=null,k;b.dip*=Math.exp(-6*dt);if(b.amp){var nx=b.x0+Math.sin(clk*TAU/b.per+b.ph)*b.amp;b.dx=nx-b.x;b.x=nx}
    for(k=0;k<PL.length;k++){var o=PL[k];if(!o.away&&!o.air&&!o.down&&N[o.at]===b)on=o}
    b.busy=on&&b.k>0&&!b.hole&&!(on.rain>0)&&mode==="play";
    if(b.busy)b.on+=dt;else b.on=Math.max(0,b.on-dt*.7);
    b.grace=(b.k<5?2.6:b.k<12?2:b.k<25?1.5:b.k<45?1.3:1.1)*(b.brit?.62:1)+0;b.warn=b.busy&&b.on>b.grace-.75;
    if(b.warn&&Math.random()<dt*14){P.push({x:b.x+(Math.random()-.5)*b.w,y:b.y+12,vx:(Math.random()-.5)*40,vy:20,l:1,c:Math.random()<.5?"#7db45a":"#d9b45a",r:3})}
    if(b.warn&&!b.ticked){b.ticked=1;if(on){thud(.14,2600);buzz(10);if(!warned){warned=true;say(T.hint1,b.x,b.y+58,"#ffd0a8")}}}if(!b.warn)b.ticked=0;
    if(b.busy&&b.on>b.grace&&!b.gone){b.y0+=(14+Math.min(46,b.k*2))*dt;if(b.y0>b.base+150){b.gone=1;b.fy=0;thud(.35,900)}}
    if(b.gone){b.fy+=700*dt;b.y0+=b.fy*dt}
    b.y=b.y0+b.dip*15+Math.sin(t*1.4+b.leaf)*2+(b.warn&&b.on<b.grace+.2?Math.sin(t*58)*1.8:0)}
  for(var m=0;m<PL.length;m++){var p=PL[m];if(p.away)continue;
    spring(p,dt);
    if(mode==="play")move(p,dt);else if(mode!=="play"){if(p.air||p.down){p.vy+=G*dt;p.x+=p.vx*dt*.6;p.y+=p.vy*dt;p.rot+=5*dt}else p.y=N[p.at].y}else p.y=N[p.at].y}
  for(m=P.length-1;m>=0;m--){var q=P[m];q.l-=dt*1.5;q.vy+=420*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.l<=0)P.splice(m,1)}
  for(m=msg.length-1;m>=0;m--)if((msg[m].l-=dt*.9)<0)msg.splice(m,1);
  if(big&&(big.l-=dt)<0)big=null;
  look(dt);
}
function spring(p,dt){if(p.combo>1&&p.air){var tr=p.tr=p.tr||[],l=tr[tr.length-1];if(!l||Math.hypot(p.x-4-l[0],p.y-24-l[1])>8)tr.push([p.x-4,p.y-24]);if(tr.length>22)tr.shift()}else if(p.tr&&p.tr.length)p.tr.shift();p.sv+=(-p.sq*420-p.sv*17)*dt;p.sq+=p.sv*dt;p.up=Math.max(0,p.up-dt*1.6);p.spin=Math.max(0,p.spin-dt*2.4);p.wig*=Math.exp(-5*dt);
  if(p.rain>0&&mode==="play"){p.rain-=dt;if(Math.random()<dt*26)P.push({x:p.x+(Math.random()-.5)*30,y:p.y-20-Math.random()*30,vx:-40,vy:-10,l:.8,c:"hsl("+Math.floor(Math.random()*360)+",95%,70%)",r:3});if(p.rain<=0){p.rain=0;p.tier=5;p.en=TIER[5].n}}
  if(p.wob>0){p.wob-=dt*1.5;var b=N[p.at],to=b.x+p.wd*(b.w/2-22);if(!p.air)p.x+=(to-p.x)*(1-Math.exp(-5*dt))}}
function move(p,dt){
  if(p.down){p.down+=dt;p.vy+=G*dt;p.y+=p.vy*dt;p.rot+=5*dt;return}
  var b=N[p.at];
  p.safe=Math.max(0,p.safe-dt);p.inv=Math.max(0,p.inv-dt);p.blk=Math.max(0,p.blk-dt);p.ref=Math.max(0,p.ref-dt*2);
  if(!p.air){p.y=b.y;p.x+=b.dx;if(meet(p))return;if(b.gone){p.vy=b.fy;p.vx=0;fall(p);return}if(p.hold>=0)p.hold+=dt;return}
  if(p.flo){p.y+=150*dt;p.x+=(b.x-p.x)*dt*4;if(p.y>=b.y)land(p,p.at,true);return}
  var py=p.y,px=p.x;p.vy+=G*dt;p.glide=p.held&&p.tier>=5&&p.vy>0&&!soon(p);if(p.glide)p.vy=Math.min(p.vy,125);p.x+=p.vx*dt*(p.glide?.82:1);p.y+=p.vy*dt;p.rot=p.glide?0:Math.max(-.5,Math.min(.9,p.vy/900));
  if(meet(p))return;
  magnet(p,dt);
  for(var k=0;k<F.length;k++){var f=F[k];if(!f.got&&Math.hypot(f.x-p.x,f.y-(p.y-24))<27+KINDS[f.k].r)eat(p,f)}
  if(p.vy>0)for(var j=0;j<B.length;j++){var q=B[j];if(q.gone||(q.k===p.at&&p.y<=q.y+2&&py>q.y+3))continue;
    if(py<=q.y+4&&p.y>=q.y&&Math.abs(p.x-q.x)<q.w/2+32){land(p,q.k,q.k<p.at);return}
    /* came in a little low: grab the leaves and climb up */
    if(q.k>p.at&&px<q.x-q.w/2&&p.x>=q.x-q.w/2-30&&p.x<q.x&&p.y>q.y&&p.y<q.y+34){p.x=q.x-q.w/2-4;land(p,q.k);return}}
  if(p.y>Math.max(N[p.at].base,150)+330)fall(p);
}
function magnet(p,dt){if(p.tier<4)return;for(var k=0;k<F.length;k++){var f=F[k];if(f.got)continue;var dx=p.x-f.x,dy=p.y-24-f.y,d=Math.hypot(dx,dy);if(d<165){var v=(260+(165-d)*7)*dt/Math.max(d,1);f.x+=dx*Math.min(1,v);f.y+=dy*Math.min(1,v)}}}
function look(dt){var p=PL[0];if(p.down)return;var x=p.x+(p.air?60:0)-W*.3,y=p.y*.45;cam+=(x-cam)*(1-Math.exp(-4.2*dt));camY+=(Math.max(-90,Math.min(70,y))-camY)*(1-Math.exp(-3*dt))}

/* ---- drawing ---- */
function hill(y,amp,len,par,col){g.fillStyle=col;g.beginPath();g.moveTo(0,H);for(var x=0;x<=W+24;x+=24){var u=(x+cam*par)/len;g.lineTo(x,y+Math.sin(u)*amp+Math.sin(u*2.3+1)*amp*.45)}g.lineTo(W+24,H);g.fill()}
function trunks(par,col,gap,w){g.fillStyle=col;var o=-((((cam*par)%gap)+gap)%gap);for(var x=o-gap;x<W+gap;x+=gap){var k=Math.round((x+cam*par)/gap),s=Math.sin(k*12.9)*.5+.5,ww=w*(.7+s*.7);g.beginPath();g.moveTo(x+s*70-ww,H);g.quadraticCurveTo(x+s*70-ww*.55,H*.4,x+s*70-ww*.6,0);g.lineTo(x+s*70+ww*.6,0);g.quadraticCurveTo(x+s*70+ww*.55,H*.4,x+s*70+ww,H);g.fill()}}
/* five places, one after the other: sky, hills, trees and what lies below fade from one to the next */
var SC=[
 {k:["#23305e","#6a5a94","#e79a7d","#f6cf8f"],h:["#8d6a94","#5f5585","#3a3c70"],r:["#383160","#2a2c58"],l:["#23474a","#1c3a42","#152e38"],o:"#fff1d2",st:.7,oa:1},
 {k:["#3a93c6","#7fc8da","#c6ecdf","#fdf1cc"],h:["#93c9c4","#62a89c","#3f857c"],r:["#3f7d73","#2b625d"],l:["#4fb3cc","#3496b8","#23799f"],o:"#fffbe2",st:0,oa:1},
 {k:["#0a0f2c","#18204d","#2c3874","#4a5a9c"],h:["#2b3568","#20294f","#161d3d"],r:["#141a38","#0f142c"],l:["#12243a","#0e1c30","#0a1526"],o:"#eaf1ff",st:1,oa:1},
 {k:["#4f93cc","#9ecbe2","#f3e0ba","#ecbd86"],h:["#cdae92","#a98f7f","#82706c"],r:["#93827e","#665a5c"],l:["#6e5e59","#5a4d4b","#473d3d"],o:"#fff6d0",st:0,oa:1},
 {k:["#232d38","#3d4c55","#637570","#8c9a86"],h:["#5c7165","#465d4c","#31463a"],r:["#3b5a3f","#274230"],l:["#1f3a30","#183026","#11251d"],o:"#d8e0dc",st:0,oa:.25}];
function rgb(h){var n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]}
SC.forEach(function(q){["k","h","r","l"].forEach(function(n){q[n]=q[n].map(rgb)});q.o=rgb(q.o)});
var ease=function(u){return u*u*(3-2*u)};
function mx(a,b,al){var u=ease(sm),c=[0,1,2].map(function(i){return Math.round(a[i]+(b[i]-a[i])*u)});return al===undefined?"rgb("+c+")":"rgba("+c+","+al+")"}
function hue(n,i,al){return mx(SC[sa][n][i],SC[sb][n][i],al)}
function wt(i){var u=ease(sm);return(i===sa?1-u:0)+(i===sb?u:0)}
function val(n){var u=ease(sm);return SC[sa][n]+(SC[sb][n]-SC[sa][n])*u}
function row(par,gap,fn){var o=-((((cam*par)%gap)+gap)%gap);for(var x=o-gap;x<W+gap;x+=gap){var k=Math.round((x+cam*par)/gap);fn(x,Math.sin(k*12.9)*.5+.5,k)}}
/* tall things behind: trunks, stone needles or bamboo */
function stand(i,par,gap,w,al){
  var tree=wt(0)+wt(1)+wt(2),rock=wt(3),bam=wt(4),c=hue("r",i,al);
  if(tree>.01){g.globalAlpha=tree;trunks(par,c,gap,w)}
  if(rock>.01){g.globalAlpha=rock;g.fillStyle=c;row(par,gap*.62,function(x,s){var h=H*(.42+s*.3)*(i?1.05:.9),ww=w*(2.2+s*1.6);g.beginPath();g.moveTo(x-ww,H);g.lineTo(x-ww*.62,H-h*.55);g.lineTo(x-ww*.4,H-h*.5);g.lineTo(x-ww*.16,H-h);g.lineTo(x+ww*.12,H-h*.72);g.lineTo(x+ww*.3,H-h*.86);g.lineTo(x+ww*.66,H-h*.4);g.lineTo(x+ww,H);g.fill()})}
  if(bam>.01){g.globalAlpha=bam;row(par,gap*.36,function(x,s,k){var ww=w*(.36+s*.3),sway=Math.sin(t*1.3+k)*10;g.strokeStyle=c;g.lineWidth=ww;g.lineCap="butt";g.beginPath();g.moveTo(x+s*30,H);g.quadraticCurveTo(x+s*30,H*.4,x+s*30+sway+14,-10);g.stroke();g.lineWidth=ww+4;for(var y=60+s*50;y<H;y+=96){var q=1-y/H;g.beginPath();g.moveTo(x+s*30+(sway+14)*q*q,y);g.lineTo(x+s*30+(sway+14)*q*q,y+4);g.stroke()}})}
  g.globalAlpha=1}
function sky(){
  var q=g.createLinearGradient(0,0,0,H);[0,.5,.78,1].forEach(function(p,i){q.addColorStop(p,hue("k",i))});g.fillStyle=q;g.fillRect(0,0,W,H);
  var up=H>W,x=W*(up?.82:.76),y=H*(up?.1:.24),oa=val("oa"),n=wt(2),R=34+n*12,o=mx(SC[sa].o,SC[sb].o);
  var m=g.createRadialGradient(x,y,10,x,y,180);m.addColorStop(0,mx(SC[sa].o,SC[sb].o,.55*oa));m.addColorStop(1,mx(SC[sa].o,SC[sb].o,0));g.fillStyle=m;g.fillRect(x-190,y-190,380,380);g.globalAlpha=oa;g.fillStyle=o;g.beginPath();g.arc(x,y,R,0,TAU);g.fill();
  if(n>.01){g.globalAlpha=n*.5;g.fillStyle="#b9c7ea";g.beginPath();g.arc(x-13,y-8,8,0,TAU);g.arc(x+13,y+11,6,0,TAU);g.arc(x+9,y-17,4,0,TAU);g.fill()}
  var st=val("st");if(st>.01){g.fillStyle="#fff";for(var i=0;i<34;i++){var a=(i*97.3)%W,b=(i*53.7)%(H*.42);g.globalAlpha=st*(.3+.6*Math.abs(Math.sin(t*.8+i)));g.fillRect(a,b,1.9,1.9)}}g.globalAlpha=1;
  hill(H*.66,24,170,.08,hue("h",0));
  if(wt(1)>.01){g.globalAlpha=wt(1);row(.12,520,function(x,s){var w=26+s*20,y0=H*.6;g.fillStyle="rgba(240,253,255,.85)";g.fillRect(x+60,y0,w,H*.3);g.strokeStyle="rgba(120,200,220,.6)";g.lineWidth=2.5;for(var i=0;i<4;i++){var yy=(t*150+i*70)%(H*.3);g.beginPath();g.moveTo(x+66+i*(w-12)/3,y0+yy*.6);g.lineTo(x+66+i*(w-12)/3,y0+yy*.6+30);g.stroke()}g.fillStyle="rgba(255,255,255,.7)";g.beginPath();g.ellipse(x+60+w/2,H*.79,w*.9,12+Math.sin(t*6)*2,0,0,TAU);g.fill()});g.globalAlpha=1}
  hill(H*.74,30,130,.16,hue("h",1));stand(0,.28,260,17,.75);hill(H*.86,26,110,.4,hue("h",2));stand(1,.5,430,28,1)}
function leafsea(){var wa=wt(1);for(var r=0;r<3;r++){g.fillStyle=hue("l",r);var y=H-54+r*20,o=(((cam*(.8+r*.15))%60)+60)%60;g.beginPath();g.moveTo(-60,H);for(var x=-60;x<=W+90;x+=30)g.quadraticCurveTo(x-15-o,y-(20-13*wa)-6*Math.sin(t*(1.2+wa)+r+Math.round((x+cam)/60)),x-o,y);g.lineTo(W+90,H);g.fill()}
  if(wa>.01){g.globalAlpha=wa*.7;g.strokeStyle="#e9fbff";g.lineWidth=2.5;g.lineCap="round";row(.9,170,function(x,s){g.beginPath();g.moveTo(x+s*80,H-34+s*22);g.lineTo(x+s*80+34+Math.sin(t*2+s*9)*8,H-34+s*22);g.stroke()});g.globalAlpha=1}}
/* fireflies at night, rain and lightning in the storm */
function weather(){var i,n=wt(2),r=wt(4);
  if(n>.01)for(i=0;i<22;i++){var x=((i*131+Math.sin(t*.5+i)*40-cam*.35)%W+W)%W,y=H*.3+(i*67%(H*.55))+Math.sin(t*.9+i*2)*18,a=n*Math.max(0,Math.sin(t*2+i*1.7));g.fillStyle="rgba(222,255,130,"+a*.28+")";g.beginPath();g.arc(x,y,9,0,TAU);g.fill();g.fillStyle="rgba(240,255,170,"+a+")";g.beginPath();g.arc(x,y,2.6,0,TAU);g.fill()}
  if(r>.01){g.strokeStyle="rgba(205,226,235,"+.38*r+")";g.lineWidth=1.8;g.beginPath();for(i=0;i<70;i++){var X=((i*71-cam*.6-t*230)%(W+60)+W+60)%(W+60)-30,Y=(i*139+t*980)%(H+40)-20;g.moveTo(X,Y);g.lineTo(X-6,Y+24)}g.stroke();var f=t%7.3;if(f<.32){g.fillStyle="rgba(235,245,255,"+r*(f<.08?.5:f<.14?.1:.34*(1-f/.32))+")";g.fillRect(0,0,W,H)}}}
function tuft(x,y,flip,n,len,a,b,seedy){for(var k=0;k<n;k++){var q=(flip<0?Math.PI:0)+(-.7+k*1.4/Math.max(1,n-1))*1.05+Math.sin(t*1.5+seedy+k)*.08;g.save();g.translate(x,y);g.rotate(q);g.fillStyle=k%2?a:b;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(len*.48,-len*.33,len,0);g.quadraticCurveTo(len*.48,len*.33,0,0);g.fill();g.restore()}}
function crack(x,y,k){g.strokeStyle="#241a2c";g.lineWidth=2.2;g.beginPath();g.moveTo(x-9*k,y+3);g.lineTo(x-3*k,y+9);g.lineTo(x-8*k,y+15);g.moveTo(x+18*k,y+3);g.lineTo(x+12*k,y+10);g.lineTo(x+17*k,y+14);g.stroke()}
function branch(b){
  var x=b.x,y=b.y,w=b.w/2,dip=b.dip*5,s=b.s,O="#241a2c",dry=b.brit;g.globalAlpha=b.gone?Math.max(0,1-(b.y0-b.base-150)/260):1;if(g.globalAlpha<=0){g.globalAlpha=1;return}
  if(b.hole){log(b,x,y,w,dip);g.globalAlpha=1;return}
  if(b.amp){g.strokeStyle=s===4?"#8fa06a":"#5f7f3f";g.lineWidth=4.5;g.lineCap="round";for(var v=-1;v<2;v+=2){g.beginPath();g.moveTo(x+v*(w-14),y+6);g.quadraticCurveTo(x+v*(w-14)+(b.x0-x)*.2,y-260,b.x0+v*(w-14),y-900);g.stroke();for(var i=1;i<6;i++){g.fillStyle=i%2?"#7db45a":"#5c9a52";g.beginPath();g.ellipse(x+v*(w-14)+(b.x0-x)*i*.05+6,y-i*58,8,4,.6,0,TAU);g.fill()}}}
  if(s===2){/* a big mushroom */
    var hu=dry?["#6d6a70","#8c8890","#a9a5ad"]:[["#7a3f8f","#a864bf","#d9a6ea"],["#2f6f8f","#4b9fbd","#a5e2ee"],["#a8483f","#d8705c","#ffc2a4"]][Math.floor(b.v*3)],h=26+b.th*10;
    g.fillStyle=O;g.beginPath();g.moveTo(x-15,y+16);g.quadraticCurveTo(x-9,y+130,x-20,y+1200);g.lineTo(x+20,y+1200);g.quadraticCurveTo(x+9,y+130,x+15,y+16);g.fill();g.fillStyle=dry?"#a7a094":"#d9cdb6";g.beginPath();g.moveTo(x-11,y+16);g.quadraticCurveTo(x-6,y+130,x-16,y+1200);g.lineTo(x+16,y+1200);g.quadraticCurveTo(x+6,y+130,x+11,y+16);g.fill();
    g.fillStyle=O;cap(x,y-2,w+4,h+6,dip);g.fillStyle=hu[0];cap(x,y+1,w,h,dip);g.fillStyle=hu[1];cap(x,y+1,w,h*.62,dip);g.fillStyle=hu[2];[-.72,-.42,.44,.76].forEach(function(k,i){g.globalAlpha*=.999;g.beginPath();g.ellipse(x+k*w,y+9+(i%2)*4,8,4.2,0,0,TAU);g.fill()});
    if(!dry){g.fillStyle="rgba(180,240,255,"+(.10+.05*Math.sin(t*2+b.leaf))+")";g.beginPath();g.ellipse(x,y+h+12,w*.8,20,0,0,TAU);g.fill()}}
  else if(s===3){/* a needle of stone */
    var c=dry?["#8f7a6b","#a8917e","#c2ab95"]:["#75696b","#8f8284","#b3a7a4"],q=w*(.5+b.v*.25);g.fillStyle=O;g.beginPath();g.moveTo(x-w-3,y-1);g.lineTo(x+w+3,y-1);g.lineTo(x+w-6,y+26);g.lineTo(x+q,y+44);g.lineTo(x+q*.8,y+1200);g.lineTo(x-q*.9,y+1200);g.lineTo(x-q,y+50);g.lineTo(x-w+8,y+24);g.fill();
    g.fillStyle=c[0];g.beginPath();g.moveTo(x-w,y+2);g.lineTo(x+w,y+2);g.lineTo(x+w-9,y+23);g.lineTo(x+q-4,y+42);g.lineTo(x+q*.8-4,y+1200);g.lineTo(x-q*.9+4,y+1200);g.lineTo(x-q+4,y+48);g.lineTo(x-w+10,y+22);g.fill();g.fillStyle=c[1];g.beginPath();g.moveTo(x-w+4,y+8);g.lineTo(x+w*.2,y+8);g.lineTo(x-q*.1,y+1200);g.lineTo(x-q*.8+4,y+1200);g.lineTo(x-q+10,y+46);g.fill();g.strokeStyle=dry?c[2]:"#8fae5c";g.lineWidth=7;g.lineCap="round";g.beginPath();g.moveTo(x-w+3,y+4);g.lineTo(x+w-3,y+4);g.stroke();g.strokeStyle=c[0];g.lineWidth=3;for(var j=0;j<9;j++){g.beginPath();g.moveTo(x-q*.7+j%3*6,y+90+j*70);g.lineTo(x+q*.5,y+84+j*70);g.stroke()}}
  else if(s===4){/* bamboo */
    var T1=15*b.th,m=dry?["#a08a55","#c9b27a"]:["#6f9a3f","#a3cc62"];g.lineCap="round";g.strokeStyle=O;g.lineWidth=T1+6;line(x,y,w,dip,8);g.strokeStyle=m[0];g.lineWidth=T1;line(x,y,w,dip,8);g.strokeStyle=m[1];g.lineWidth=T1*.36;line(x,y,w-3,dip,5);g.strokeStyle=O;g.lineWidth=2.4;for(var u=-w+24;u<w-10;u+=44){g.beginPath();g.moveTo(x+u,y+1+dip*.5);g.quadraticCurveTo(x+u+4,y+8+dip*.5,x+u,y+8+T1*.5+dip*.5);g.stroke()}
    if(!dry){tuft(x+w+2,y+7,1,3,34,"#8dbb55","#6d9a40",b.leaf);tuft(x-w-2,y+7,-1,3,34,"#8dbb55","#6d9a40",b.leaf)}}
  else{var th=13*b.th,bend=b.cv*7,wood=dry?["#8c8078","#b1a69c"]:s===1?["#7a5a3c","#b98f5e"]:["#6d4a3c","#a87a57"],le=s===1?["#9ccf5c","#6fb04c"]:["#7db45a","#5c9a52"];
    g.lineCap="round";g.strokeStyle=O;g.lineWidth=th+6;g.beginPath();g.moveTo(x-w,y+8+bend);g.quadraticCurveTo(x,y+10+dip-bend*.6,x+w,y+7+bend*.5);g.stroke();g.strokeStyle=b.warn?"#8a5140":wood[0];g.lineWidth=th;g.beginPath();g.moveTo(x-w,y+8+bend);g.quadraticCurveTo(x,y+10+dip-bend*.6,x+w,y+7+bend*.5);g.stroke();g.strokeStyle=wood[1];g.lineWidth=3;g.beginPath();g.moveTo(x-w+4,y+4+bend);g.quadraticCurveTo(x,y+6+dip-bend*.6,x+w-4,y+3+bend*.5);g.stroke();
    if(!dry){var n=2+Math.floor(b.v*4),L=22+b.v*14;tuft(x-w-2,y+8+bend,-1,n+1,L,le[0],le[1],b.leaf);tuft(x+w+2,y+7+bend*.5,1,6-n,L,le[0],le[1],b.leaf);if(b.v>.6){g.fillStyle=["#ffd0e0","#fff2b8","#ffb48a"][Math.floor(b.v*30)%3];for(var z=0;z<5;z++){var A=z*TAU/5+b.leaf;g.beginPath();g.arc(x-w+16+Math.cos(A)*5,y+17+Math.sin(A)*5,4.4,0,TAU);g.fill()}g.fillStyle="#e8973a";g.beginPath();g.arc(x-w+16,y+17,3.2,0,TAU);g.fill()}}
    else{g.strokeStyle=O;g.lineWidth=5;g.beginPath();g.moveTo(x+w*.5,y+10);g.lineTo(x+w*.62,y+26);g.stroke()}}
  g.strokeStyle="rgba(255,226,122,.9)";g.lineWidth=3.5;g.lineCap="round";g.beginPath();g.moveTo(x-b.w*.13,y+5);g.lineTo(x+b.w*.13,y+5);g.stroke();
  if(dry||b.warn){crack(x,y,1);if(dry){crack(x-w*.55,y,.8);crack(x+w*.55,y,.8)}}
  g.globalAlpha=1}
function line(x,y,w,dip,o){g.beginPath();g.moveTo(x-w,y+o);g.quadraticCurveTo(x,y+o+dip,x+w,y+o);g.stroke()}
function cap(x,y,w,h,dip){g.beginPath();g.moveTo(x-w,y+h*.55);g.quadraticCurveTo(x-w*1.02,y+2,x-w*.7,y);g.quadraticCurveTo(x,y+dip-3,x+w*.7,y);g.quadraticCurveTo(x+w*1.02,y+2,x+w,y+h*.55);g.quadraticCurveTo(x+w*.5,y+h,x,y+h);g.quadraticCurveTo(x-w*.5,y+h,x-w,y+h*.55);g.fill()}
/* ---- who lives in the trees ---- */
function drawFoe(e){
  var O="#241a2c",a=e.dead?Math.max(0,1-Math.max(0,e.dead-.7)/.7):1,dz=e.daze>clk&&!e.dead;g.save();g.globalAlpha=a;g.translate(e.x,e.y);if(e.dead&&e.how==="fly")g.rotate(e.rot);
  var foot=e.n===1||e.n===4?6:e.n===3?20:14;if(e.dead&&e.how==="flat"){g.translate(0,foot);g.scale(1.4,.32);g.translate(0,-foot)}else if(dz){g.translate(0,foot);g.scale(1.12,.7+.06*Math.sin(t*20));g.translate(0,-foot)}
  if(e.dir>0)g.scale(-1,1);g.lineCap="round";g.lineJoin="round";
  if(e.n===0)snake(e,O);else if(e.n===1)hawk(e,O);else if(e.n===2)tenrec(e,O);else if(e.n===4)fody(e,O);else fossa(e,O,dz);
  g.restore();g.globalAlpha=1;
  if(dz)for(var i=0;i<3;i++){var u=t*5+i*TAU/3;text("★",e.x+Math.cos(u)*24,e.y-34+Math.sin(u)*7,15,"center","#ffe27a")}
  if(!e.dead&&!dz&&mode==="play"){if(e.first)text(e.n===2?T.spike:"↓ "+T.stomp,e.x,e.y-(e.n===2?50:58)+Math.sin(t*6)*4,20,"center",e.n===2?"#ff9d8f":"#ffe27a");else if(e.n===0&&!e.v)text("z z",e.x+16,e.y-30,15,"center","#fff")}}
function eye(x,y,r,angry){g.fillStyle="#fff";g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.fillStyle="#1a1820";g.beginPath();g.arc(x-r*.3,y+.5,r*.52,0,TAU);g.fill();if(angry){g.strokeStyle="#241a2c";g.lineWidth=2.6;g.beginPath();g.moveTo(x-r-1,y-r*.2);g.lineTo(x+r+1,y-r-1.5);g.stroke()}}
function snake(e,O){var i,sl=e.v===0,P0=[];for(i=0;i<=14;i++){var u=i/14;P0.push([-20+u*52,10-Math.abs(Math.sin(u*7+(sl?0:t*6)))*(9-u*5)])}
  var go=function(w,c,d){g.strokeStyle=c;g.lineWidth=w;if(d)g.setLineDash(d);g.beginPath();P0.forEach(function(p,i){i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.stroke();g.setLineDash([])};go(17,O);go(11.5,"#6fb63f");go(5,"#d6e26a",[4,9]);
  var hy=sl?4:-10+Math.sin(t*4)*2;g.strokeStyle=O;g.lineWidth=17;g.beginPath();g.moveTo(-18,8);g.quadraticCurveTo(-24,2,-25,hy);g.stroke();g.strokeStyle="#6fb63f";g.lineWidth=11.5;g.stroke();g.fillStyle=O;g.beginPath();g.ellipse(-30,hy-3,15.5,11.5,0,0,TAU);g.fill();g.fillStyle="#7fc84c";g.beginPath();g.ellipse(-30,hy-3,12.5,8.8,0,0,TAU);g.fill();
  if(sl){g.strokeStyle=O;g.lineWidth=2.4;g.beginPath();g.arc(-33,hy-5,3.6,.2,Math.PI-.2);g.stroke()}else{eye(-32,hy-6,4.6,true);if(Math.sin(t*5)>.2){g.strokeStyle="#e8455a";g.lineWidth=2.6;g.beginPath();g.moveTo(-43,hy-1);g.lineTo(-51,hy);g.moveTo(-51,hy);g.lineTo(-56,hy-4);g.moveTo(-51,hy);g.lineTo(-56,hy+3);g.stroke()}}}
function hawk(e,O){var f=Math.sin(t*11+e.ph*5),wy=-26*f;g.fillStyle=O;[[1,"#8a6a4f"],[0,"#a98463"]].forEach(function(q,i){var o=i?0:7;g.fillStyle=q[1];g.strokeStyle=O;g.lineWidth=3.4;g.beginPath();g.moveTo(-4+o,-4);g.quadraticCurveTo(10+o,-8+wy*.7,34+o,-6+wy);g.lineTo(28+o,2+wy*.75);g.lineTo(24+o,4+wy*.5);g.lineTo(14+o,8);g.quadraticCurveTo(4+o,9,-4+o,4);g.closePath();g.fill();g.stroke();if(!i){g.fillStyle="#c9b295";g.beginPath();g.moveTo(16,2);g.lineTo(38,-3);g.lineTo(36,5);g.lineTo(39,11);g.lineTo(16,10);g.closePath();g.fill();g.stroke();g.beginPath();g.ellipse(2,4,22,12.5,.08,0,TAU);g.fill();g.stroke()}});
  g.fillStyle="#b7a08a";g.strokeStyle=O;g.lineWidth=3.4;g.beginPath();g.arc(-21,-4,11.5,0,TAU);g.fill();g.stroke();g.fillStyle="#ffb02e";g.beginPath();g.moveTo(-31,-5);g.quadraticCurveTo(-45,-5,-43,6);g.quadraticCurveTo(-37,1,-30,2);g.closePath();g.fill();g.stroke();eye(-24,-7,4.8,true);g.strokeStyle="#ffb02e";g.lineWidth=3.4;g.beginPath();g.moveTo(-4,15);g.lineTo(-8,22);g.moveTo(5,15);g.lineTo(3,22);g.stroke()}
function tenrec(e,O){var i,b=Math.sin(t*3)*1;g.fillStyle=O;g.beginPath();for(i=0;i<=16;i++){var a=Math.PI+i*Math.PI/16,r=i%2?17:31+b;g.lineTo(Math.cos(a)*r*1.02,10+Math.sin(a)*r)}g.closePath();g.fill();g.fillStyle="#f3d24b";g.beginPath();for(i=0;i<=16;i++){a=Math.PI+i*Math.PI/16;r=i%2?15:25+b;g.lineTo(Math.cos(a)*r,9+Math.sin(a)*r)}g.closePath();g.fill();g.fillStyle="#2f2836";g.beginPath();g.ellipse(2,4,16,11,0,Math.PI,TAU);g.fill();g.fillStyle="#2f2836";g.beginPath();g.ellipse(1,8,19,6.4,0,0,TAU);g.fill();g.fillStyle="#f6e3b0";g.strokeStyle=O;g.lineWidth=2.6;g.beginPath();g.moveTo(-10,1);g.quadraticCurveTo(-26,3,-31,10);g.quadraticCurveTo(-20,14,-9,13);g.closePath();g.fill();g.stroke();g.fillStyle="#d9566a";g.beginPath();g.arc(-31,9,3,0,TAU);g.fill();g.fillStyle="#1a1820";g.beginPath();g.arc(-17,6,2.6,0,TAU);g.fill()}
function fossa(e,O,dz){var r=dz?0:Math.sin(t*13)*8;g.strokeStyle=O;g.lineWidth=12;g.beginPath();g.moveTo(22,-2);g.quadraticCurveTo(46,-6,52,-26+Math.sin(t*5)*5);g.stroke();g.strokeStyle="#a65f38";g.lineWidth=7;g.stroke();g.strokeStyle=O;g.lineWidth=11;g.beginPath();g.moveTo(-14,4);g.lineTo(-16-r,17);g.moveTo(-6,4);g.lineTo(-6+r,17);g.moveTo(16,4);g.lineTo(15-r,17);g.moveTo(23,4);g.lineTo(25+r,17);g.stroke();g.strokeStyle="#94512f";g.lineWidth=6;g.stroke();g.fillStyle=O;g.beginPath();g.ellipse(4,-2,30,14.5,0,0,TAU);g.fill();g.fillStyle="#bd7043";g.beginPath();g.ellipse(4,-2,26.6,11.4,0,0,TAU);g.fill();g.fillStyle="#e0a878";g.beginPath();g.ellipse(2,4,18,4.6,0,0,TAU);g.fill();
  g.fillStyle=O;g.beginPath();g.arc(-33,-23,8,0,TAU);g.arc(-17,-24,8,0,TAU);g.arc(-26,-12,15.5,0,TAU);g.fill();g.fillStyle="#bd7043";g.beginPath();g.arc(-33,-23,4.8,0,TAU);g.arc(-17,-24,4.8,0,TAU);g.arc(-26,-12,12.4,0,TAU);g.fill();g.fillStyle="#f0cda4";g.beginPath();g.ellipse(-32,-6,8.6,5.6,0,0,TAU);g.fill();g.fillStyle=O;g.beginPath();g.ellipse(-37,-9,3.4,2.6,0,0,TAU);g.fill();if(dz){g.strokeStyle=O;g.lineWidth=2.4;[-31,-20].forEach(function(x){g.beginPath();g.moveTo(x-3,-18);g.lineTo(x+3,-12);g.moveTo(x+3,-18);g.lineTo(x-3,-12);g.stroke()})}else{eye(-31,-15,4.4,true);eye(-20,-15,4.4,true);g.fillStyle="#fff";g.beginPath();g.moveTo(-36,-3);g.lineTo(-34,2);g.lineTo(-32,-2.4);g.fill()}}
/* ---- the big moment: stomp after stomp without touching a branch ---- */
var NUM=["","一","二","三","四","五","六","七","八","九","十"];
function title2(n){return T.epic[Math.min(n,T.epic.length-1)]+(n<3?"":zh?"·"+(NUM[n]||n):" ×"+n)}
function glory(p,n,add){epic={n:n,a:0,low:H*.6+(p.y-30-camY)*zoom<H*(H>W?.42:.5),L:1.25+Math.min(n,10)*.13,s:title2(n),add:add,p:p.i};punch=Math.min(1,.35+n*.1);if(n>top)top=n;
  if(n<3)return;stop=n>5?.2:.13;shake=Math.max(shake,8+Math.min(n,10));var f=330*Math.pow(2,Math.min(n-3,9)*2/12);[0,7,12,16,19].forEach(function(q,i){setTimeout(function(){note(f*Math.pow(2,q/12),.34,"triangle",.1)},i*45)});note(98,.9,"sine",.2,65);thud(.4,n>5?2600:1500);buzz(n>5?[40,30,90]:55);
  burst(p.x,p.y-20,EC[lev(n)][1],14+n*3,300+n*16);if(n===6&&!duo&&p.life<3){p.life++;epic.life=true}}
var EC=[["#ffffff","#8fe3ff"],["#ffffff","#7fb8ff"],["#fff3b8","#ff9d3c"],["#fffbe0","#ffb400"],["#ffe3ff","#b566ff"],["#ffffff","#ff5c8a"]];
function lev(n){return n<4?0:n<5?1:n<6?2:n<8?3:n<10?4:5}
function punchIn(){if(punch<=0)return;var p=PL[epic?epic.p:online?me:0]||PL[0],x=(p.x-cam)*zoom,y=H*.6-camY*zoom+(p.y-26)*zoom,k=1+.13*punch*punch;g.translate(x,y);g.scale(k,k);g.translate(-x,-y)}
/* a ribbon behind a lemur that is on a run */
function ribbon(p){var q=p.tr;if(!q||q.length<3)return;var c=EC[lev(Math.max(p.combo,3))];g.lineCap="round";for(var i=1;i<q.length;i++){var u=i/q.length;g.globalAlpha=u*.6;g.strokeStyle=lev(p.combo)>4?"hsl("+Math.round((t*300+i*22)%360)+",95%,68%)":i%2?c[1]:c[0];g.lineWidth=3+u*17;g.beginPath();g.moveTo(q[i-1][0],q[i-1][1]);g.lineTo(q[i][0],q[i][1]);g.stroke()}g.globalAlpha=1}
function epicDraw(){
  if(!epic||mode==="title")return;var e=epic,n=e.n,c=EC[lev(n)],al=Math.min(1,(e.L-e.a)*3.2),up=H>W?1.12:1,y=H*(e.low?H>W?.66:.76:H>W?.27:.3),px=Math.min(n<3?40:n<6?62:76,W*(n<3?.06:.098))*up,slam=1+Math.pow(Math.max(0,1-e.a/.15),2)*1.6,i;if(al<=0)return;
  if(n>5){g.fillStyle="rgba(14,8,34,"+.3*al+")";g.fillRect(0,0,W,H)}
  if(n>3&&e.a<.75){g.globalAlpha=al*(1-e.a/.75)*.55;g.fillStyle="#fff";for(i=0;i<18;i++){var a=i*TAU/18+Math.sin(i*7)*.12,R=Math.hypot(W,H)*.56,r=R*(.62+.14*Math.sin(i*5+Math.floor(t*22)));g.beginPath();g.moveTo(W/2+Math.cos(a)*r,H/2+Math.sin(a)*r);g.lineTo(W/2+Math.cos(a-.018)*R,H/2+Math.sin(a-.018)*R);g.lineTo(W/2+Math.cos(a+.018)*R,H/2+Math.sin(a+.018)*R);g.fill()}}
  g.globalAlpha=al;g.save();g.translate(W/2,y);
  if(n>2){var hh=px*.86,q=g.createLinearGradient(-W/2,0,W/2,0),open=Math.min(1,e.a/.12);q.addColorStop(0,"rgba(18,10,40,0)");q.addColorStop(.28,"rgba(18,10,40,.78)");q.addColorStop(.72,"rgba(18,10,40,.78)");q.addColorStop(1,"rgba(18,10,40,0)");g.fillStyle=q;g.fillRect(-W/2*open,-hh,W*open,hh*2);
    var l=g.createLinearGradient(-W*.4,0,W*.4,0);l.addColorStop(0,"rgba(255,255,255,0)");l.addColorStop(.5,c[1]);l.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=l;g.fillRect(-W*.4*open,-hh,W*.8*open,3);g.fillRect(-W*.4*open,hh-3,W*.8*open,3)}
  if(n>5){g.save();g.rotate(t*.5);g.globalAlpha=al*.3;g.fillStyle=c[1];for(i=0;i<12;i++){g.rotate(TAU/12);g.beginPath();g.moveTo(px*.8,-px*.1);g.lineTo(px*3.6,-px*.34);g.lineTo(px*3.6,px*.34);g.lineTo(px*.8,px*.1);g.fill()}g.restore()}
  g.globalAlpha=al*Math.min(1,e.a/.05+.2);g.scale(slam,slam);g.transform(1,-.045,-.16,1,0,0);g.font="900 "+Math.round(px)+"px "+FONT;var m=g.measureText(e.s).width,k=m>W*.9?W*.9/m:1;g.scale(k,k);g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";
  if(n>2){g.strokeStyle=c[1];g.globalAlpha*=.4;g.lineWidth=px*.42;g.strokeText(e.s,0,0);g.globalAlpha/=.4}g.strokeStyle="#1a1030";g.lineWidth=px*.22;g.strokeText(e.s,0,0);
  var f=g.createLinearGradient(0,-px*.5,0,px*.5);if(lev(n)>4)for(i=0;i<6;i++)f.addColorStop(i/5,"hsl("+Math.round((t*240+i*55)%360)+",95%,72%)");else{f.addColorStop(0,c[0]);f.addColorStop(.45,c[0]);f.addColorStop(1,c[1])}g.fillStyle=f;g.fillText(e.s,0,0);g.restore();
  if(e.a>.12){g.globalAlpha=al;text("+"+e.add+(e.life?"   "+T.spare:""),W/2,y+px*.86+20,22*up,"center",c[1])}g.globalAlpha=1}
/* a round red bird that means no harm: a stepping stone in the sky */
function fody(e,O){var f=Math.sin(t*15+e.ph*7);g.strokeStyle=O;g.lineWidth=3.2;g.fillStyle="#7a2f2a";g.beginPath();g.moveTo(14,0);g.lineTo(34,-7);g.lineTo(33,6);g.closePath();g.fill();g.stroke();g.fillStyle="#e8483b";g.beginPath();g.ellipse(0,0,21,18,0,0,TAU);g.fill();g.stroke();g.fillStyle="#ffd9b0";g.beginPath();g.ellipse(-5,7,12,8.5,.2,0,TAU);g.fill();
  g.fillStyle="#b5342c";g.beginPath();g.moveTo(-3,-3);g.quadraticCurveTo(10,-8-24*f,25,-4-20*f);g.quadraticCurveTo(18,5,3,7);g.closePath();g.fill();g.stroke();g.fillStyle="#3a2430";g.beginPath();g.moveTo(-18,-2);g.lineTo(-32,3);g.lineTo(-17,7);g.closePath();g.fill();g.stroke();g.fillStyle="#fff";g.beginPath();g.arc(-9,-6,4.6,0,TAU);g.fill();g.fillStyle="#1a1820";g.beginPath();g.arc(-10,-5.6,2.6,0,TAU);g.fill()}
/* the hollow log: it never gives way, and it frees a friend */
function log(b,x,y,w,d){g.lineCap="round";g.strokeStyle="#241a2c";g.lineWidth=40;g.beginPath();g.moveTo(x-w+6,y+20);g.lineTo(x+w-6,y+20+d);g.stroke();g.strokeStyle="#7a5340";g.lineWidth=34;g.beginPath();g.moveTo(x-w+6,y+20);g.lineTo(x+w-6,y+20+d);g.stroke();g.strokeStyle="#6fa552";g.lineWidth=7;g.beginPath();g.moveTo(x-w+2,y+5);g.lineTo(x+w-2,y+5+d);g.stroke();g.strokeStyle="rgba(255,226,122,.9)";g.lineWidth=3;g.beginPath();g.moveTo(x-b.w*.13,y+5);g.lineTo(x+b.w*.13,y+5);g.stroke();
  g.fillStyle="#241a2c";g.beginPath();g.ellipse(x,y+22+d*.5,21,12.5,0,0,TAU);g.fill();g.fillStyle="rgba(255,214,120,.5)";g.beginPath();g.ellipse(x,y+22+d*.5,15,8,0,0,TAU);g.fill();g.fillStyle="#241a2c";g.beginPath();g.arc(x-5,y+21+d*.5,2.4,0,TAU);g.arc(x+5,y+21+d*.5,2.4,0,TAU);g.fill();
  for(var s=-1;s<2;s+=2)for(var i=0;i<3;i++){g.save();g.translate(x+s*(w+8),y+12);g.rotate((s<0?Math.PI:0)-.6+i*.6);g.fillStyle=i%2?"#7db45a":"#5c9a52";g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(12,-8,24,0);g.quadraticCurveTo(12,8,0,0);g.fill();g.restore()}}
function drawFruit(f){if(f.got)return;var y=f.y+Math.sin(t*3+f.s)*4,r=KINDS[f.k].r,x=f.x;g.fillStyle=f.k===3?"rgba(255,244,170,"+(.3+.15*Math.sin(t*5))+")":f.k===2?"rgba(255,205,90,.3)":f.k?"rgba(255,200,120,.25)":"rgba(170,150,255,.25)";g.beginPath();g.arc(x,y,r+9,0,TAU);g.fill();
  if(f.k===0){for(var i=0;i<3;i++){var a=i*TAU/3-Math.PI/2;g.fillStyle=["#7a63e0","#8f79f0","#6a52cc"][i];g.beginPath();g.arc(x+Math.cos(a)*5,y+Math.sin(a)*5,6,0,TAU);g.fill()}g.fillStyle="#d8ceff";g.beginPath();g.arc(x-2,y-6,2,0,TAU);g.fill()}
  else if(f.k===3){g.save();g.translate(x,y);g.rotate(Math.sin(t*2+f.s)*.25);g.fillStyle="#b7a019";g.beginPath();for(i=0;i<10;i++){a=-Math.PI/2+i*Math.PI/5;var q=i%2?r*.55:r*1.18;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath();g.fill();g.scale(.84,.84);g.fillStyle="#ffe94a";g.fill();g.fillStyle="#fff9c9";g.beginPath();g.arc(-3,-4,3.4,0,TAU);g.fill();g.restore();return}
  else{g.fillStyle=f.k===2?"#e2503a":"#f27b3f";g.beginPath();g.ellipse(x,y,r*(f.k===2?1.1:1),r,0,0,TAU);g.fill();if(f.k===2){g.fillStyle="#ffb03a";g.beginPath();g.ellipse(x-r*.2,y-r*.12,r*.72,r*.66,0,0,TAU);g.fill()}g.fillStyle="#ffe0b0";g.beginPath();g.arc(x-r*.36,y-r*.36,r*.28,0,TAU);g.fill()}
  g.strokeStyle="#5c9a52";g.lineWidth=3.5;g.lineCap="round";g.beginPath();g.moveTo(x,y-r+1);g.quadraticCurveTo(x+3,y-r-6,x+9,y-r-6);g.stroke()}
function glow(p){var c=color(p),n=p.tier<6&&p.rain<=0?Math.min(1,(p.en-TIER[p.tier].n)/(TIER[Math.min(6,p.tier+1)].n-TIER[p.tier].n)):1,r=44+Math.min(p.tier,5)*4+n*12+p.up*16,y=p.y-26,a=(p.tier?.42:.12)+n*.16+p.up*.25;if(p.en<=0&&p.up<=0)return;var q=g.createRadialGradient(p.x,y,8,p.x,y,r);g.globalAlpha=Math.min(.85,a);q.addColorStop(0,c);q.addColorStop(.55,c);q.addColorStop(1,"rgba(255,255,255,0)");g.globalAlpha*=.75;g.fillStyle=q;g.beginPath();g.arc(p.x,y,r,0,TAU);g.fill();g.globalAlpha=1}
function lemur(p){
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
function aim(p){if(p.air&&p.hops>0&&!p.flo&&!p.down)pips(p);if(p.hold<0||p.air)return;var c=power(p),v=vel(c),lim=.34+.1*c;g.fillStyle="#fff";if(p.tier>=2){var q=N[p.at+1],e=v.y*v.y+2*G*Math.max(-60,q.y-p.y),dd=e>0?(-v.y+Math.sqrt(e))/G:.9;for(i=1;i<=18;i++){d=dd*i/18;g.globalAlpha=.95-i*.03;g.beginPath();g.arc(p.x+v.x*d,p.y-24*(1-i/18)+v.y*d+G*d*d/2,4.4-i*.1,0,TAU);g.fill()}g.globalAlpha=1;if(e>0){g.strokeStyle="#8fd0ff";g.lineWidth=4;g.beginPath();g.ellipse(p.x+v.x*dd,q.y,20,7,0,0,TAU);g.stroke()}}
  else for(var i=1;i<=9;i++){var d=lim*i/9*1.35;g.globalAlpha=.95-i*.085;g.beginPath();g.arc(p.x+v.x*d,p.y-24+v.y*d+G*d*d/2,4.6-i*.28,0,TAU);g.fill()}g.globalAlpha=1;
  g.lineWidth=7;g.lineCap="round";g.strokeStyle="rgba(20,20,45,.55)";g.beginPath();g.arc(p.x,p.y-34,46,Math.PI*.75,Math.PI*2.25);g.stroke();g.strokeStyle=c>.8?"#ff7d52":c>.45?"#ffc94d":"#a8dd7a";g.beginPath();g.arc(p.x,p.y-34,46,Math.PI*.75,Math.PI*(.75+1.5*c));g.stroke()}
/* how many jumps are left in the air */
function pips(p){var k=1+p.ref*.9;g.lineCap=g.lineJoin="round";for(var i=0;i<p.hops;i++){var x=p.x+(i-(p.hops-1)/2)*24*k,y=p.y+22;for(var q=0;q<2;q++){g.strokeStyle=q?p.ref>0?"#ffe27a":"#fff":"rgba(24,22,52,.7)";g.lineWidth=q?4.5*k:9*k;g.beginPath();g.moveTo(x-7*k,y+4*k);g.lineTo(x,y-4*k);g.lineTo(x+7*k,y+4*k);g.stroke()}}}
function text(s,x,y,px,al,col,wt,max){g.font=(wt||700)+" "+px+"px "+FONT;if(max){var m=g.measureText(s).width;if(m>max){px=Math.floor(px*max/m);g.font=(wt||700)+" "+px+"px "+FONT}}g.textAlign=al||"center";g.textBaseline="middle";g.lineJoin="round";g.lineWidth=Math.max(3,px*.17);g.strokeStyle="rgba(24,22,52,.72)";g.strokeText(s,x,y);g.fillStyle=col||"#fff";g.fillText(s,x,y)}
function round(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function meter(p,x,y,w){var a=Math.min(p.tier,5),n=TIER[Math.min(6,p.tier+1)],f=p.rain>0?p.rain/RAIN:p.tier>5?1:Math.min(1,(p.en-TIER[a].n)/(n.n-TIER[a].n)),next=p.rain>0?color(p):n.c==="rainbow"?"hsl("+Math.round(t*120%360)+",90%,68%)":n.c;g.fillStyle="rgba(24,22,52,.55)";round(x-w/2,y-6,w,12,6);g.fill();if(f>.02){g.fillStyle=next;round(x-w/2+2,y-4,Math.max(8,(w-4)*f),8,4);g.fill()}g.fillStyle=color(p);g.beginPath();g.arc(x-w/2-10,y,7,0,TAU);g.fill();g.strokeStyle="rgba(24,22,52,.7)";g.lineWidth=2;g.stroke();for(var i=0;i<p.life;i++){var hx=x+w/2+17+i*21;g.beginPath();g.moveTo(hx,y+8);g.bezierCurveTo(hx-14,y-1,hx-7,y-12,hx,y-4);g.bezierCurveTo(hx+7,y-12,hx+14,y-1,hx,y+8);g.lineWidth=4;g.strokeStyle="rgba(24,22,52,.75)";g.stroke();g.fillStyle="#ffd24a";g.fill()}
  /* five dead centres in a row give a life */
  if(p.run>0&&mode==="play"){var r=(p.run-1)%5+1;for(i=0;i<5;i++){g.fillStyle=i<r?"#ffe27a":"rgba(24,22,52,.45)";g.beginPath();g.arc(x-24+i*12,y+17,i<r?4.4:3.4,0,TAU);g.fill()}}}
function draw(){
  sky();g.save();punchIn();g.translate(-cam*zoom+(Math.random()-.5)*shake,H*.6-camY*zoom+(Math.random()-.5)*shake);g.scale(zoom,zoom);
  var a=minAt();for(var i=0;i<B.length;i++)if(B[i].k>=a-2&&B[i].x-cam<W/zoom+200)branch(B[i]);F.forEach(function(f){if(f.x-cam>-80&&f.x-cam<W/zoom+80)drawFruit(f)});E.forEach(function(e){if(e.x-cam>-120&&e.x-cam<W/zoom+140&&e.dead<1.6)drawFoe(e)});
  if(mode==="play")aim(PL[0]);lemur(PL[0]);
  P.forEach(function(p){g.globalAlpha=Math.max(0,p.l);g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.r,0,TAU);g.fill()});g.globalAlpha=1;
  msg.forEach(function(m){g.globalAlpha=Math.min(1,m.l*2);text(m.s,m.x,m.y-(1-m.l)*26,m.z?m.z*(1+Math.max(0,m.l-.85)*2.4):H>W?29:23,"center",m.c);g.globalAlpha=1});
  g.restore();leafsea();weather();epicDraw();hud();
}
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
