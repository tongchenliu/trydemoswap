var zh=/^zh/i.test(navigator.language||"");
var T=zh?{name:"狐猴消消乐",how:"滑一下，把水果换个位置",rule:"三个一样连成一条，就吃掉",start:"开始玩",go:"接着玩",endless:"一直玩",level:"第 {n} 关",wave:"第 {n} 波",moves:"步",win:"过关啦！",all:"全部过关！",lose:"步数用完啦",next:"下一关",again:"再来一次",re:"再玩一次",skip:"先跳过这关",menu:"选关",best:"最远第 {n} 波",newBest:"新纪录！",chain:"连锁 ×{n}",pause:"歇一下",mix:"没得换了，重新摇一摇",party:"剩下的步数都来帮忙！",add:"多了 {n} 步",easier:"再来会多给 2 步",far:"剩的步数越多，星星越多",few:"只剩 {n} 步啦",near:"就差一点点！",
  tip:{swap:"滑一下，三个一样连成一条就吃掉",four:"四个连成一条，会来一只跑跑狐猴",egg:"拐个弯凑够五个，得到一颗大鸟蛋",hawk:"五个连成一条，老鹰就飞来",leaf:"在叶子上消水果，放出小狐猴",nut:"在坚果旁边消水果，壳就裂了",vine:"藤缠住的水果不能换，连进去就松开",bao:"把猴面包果送到最下面",cham:"变色龙每一步变一次，它的颜色就是下一个水果",helper:"换一换跑跑狐猴，它就跑起来",two:"把两个帮手换到一起试试！"},
  epic:["","","二连锁","果香四溢","树摇果落","风卷残云","百果齐飞","倾盆果雨","惊动森林","山呼海啸","百猴来朝"],
  combo:{cross:"四路狂奔",band:"大队出动",quake:"地动山摇",sky:"群鹰蔽日",troop:"满山遍野",eggs:"巨蛋齐落"}}
 :{name:"Lemur Match",how:"Swipe to swap two fruits",rule:"Three of a kind in a line are gone",start:"Play",go:"Go on",endless:"Endless",level:"Level {n}",wave:"Wave {n}",moves:"moves",win:"Cleared!",all:"All levels cleared!",lose:"Out of moves",next:"Next level",again:"Try again",re:"Play again",skip:"Skip this level",menu:"Levels",best:"Best: wave {n}",newBest:"New best!",chain:"Chain ×{n}",pause:"Paused",mix:"No swap left: a good shake",party:"Spare moves lend a hand!",add:"{n} more moves",easier:"2 more moves next time",far:"More moves left, more stars",few:"Only {n} moves left",near:"So close!",
  tip:{swap:"Swipe: three of a kind in a line are gone",four:"Four in a line bring a running lemur",egg:"Five round a corner make a giant egg",hawk:"Five in a line call the hawk",leaf:"Match on the leaves to free the babies",nut:"Match next to a nut to crack it",vine:"Vines hold a fruit. Match it to free it",bao:"Bring the baobab nut to the bottom",cham:"A chameleon changes every move. Its colour is the next fruit",helper:"Swap the running lemur and off it goes",two:"Swap two helpers with each other!"},
  epic:["","","Double","Fruit breeze","Shake the tree","Clean sweep","Fruit in flight","Fruit storm","Wake the forest","Roaring jungle","Lemurs unite"],
  combo:{cross:"Four ways at once",band:"The whole gang",quake:"Earth shaker",sky:"Sky full of hawks",troop:"Lemurs everywhere",eggs:"Raining eggs"}};
/* four places: forest morning, red earth and baobabs, lagoon among the rocks, night of orchids */
var THEME=[{sky:["#bfe9d2","#7cc8a0","#3f9a78"],far:"#5fb08a",mid:"#3d8f6d",near:"#246b50",rim:"#5b3a22",wood:"#a8703c",wood2:"#c98f52",tile:["#fff6dc","#f6e6bd"],sun:"#fffbe0"},
           {sky:["#ffd9a0","#f79a66","#c85a4c"],far:"#d9775a",mid:"#a84c40",near:"#74302f",rim:"#4c2320",wood:"#93553a",wood2:"#bb7650",tile:["#fff1da","#f7dcb6"],sun:"#fff0c4"},
           {sky:["#c9f1f4","#7fd2dc","#2f9db4"],far:"#8fb7bd",mid:"#5f8f9c",near:"#2f6b7c",rim:"#33485a",wood:"#5f7f93",wood2:"#86a8b8",tile:["#f2fbf8","#d8eeea"],sun:"#ffffff"},
           {sky:["#2a2560","#4a3a86","#7a56a6"],far:"#3d3274",mid:"#2d2560",near:"#1c1744",rim:"#1a1438",wood:"#5b4a8c",wood2:"#7c68b0",tile:["#efe8ff","#dccff5"],sun:"#fdf3d0"}];

/* ---- what the device remembers ---- */
var save={open:1,st:[],best:0,lose:[],said:{}};try{var got=JSON.parse(localStorage.getItem("lemurmatch")||"{}");if(got&&typeof got==="object"){save.open=Math.max(1,Math.min(LEVELS.length,got.open|0));save.best=Math.max(0,got.best|0);if(Array.isArray(got.st))save.st=got.st.slice(0,LEVELS.length).map(function(v){return Math.max(0,Math.min(3,v|0))});if(Array.isArray(got.lose))save.lose=got.lose.slice(0,LEVELS.length).map(function(v){return Math.max(0,v|0)});save.mute=!!got.mute;if(got.said&&typeof got.said==="object")save.said=got.said}}catch(e){}
function keep(){try{localStorage.setItem("lemurmatch",JSON.stringify(save))}catch(e){}}

/* ---- sound: a wooden bar for every group, one step higher with every link of the chain ---- */
var ac=null,mute=!!save.mute,nb=null,out=null,loud=false;
function wake(){try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();out=ac.createDynamicsCompressor();out.connect(ac.destination)}if(ac.state==="suspended")ac.resume()}catch(e){}}
function silent(){return mute||!ac||ac.state!=="running"||mode==="menu"&&!loud}
function tone(f,t,type,v,to,wait){if(silent())return;var o=ac.createOscillator(),k=ac.createGain(),n=ac.currentTime+(wait||0);o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+t);k.gain.setValueAtTime(.0001,n);k.gain.exponentialRampToValueAtTime(v,n+.005);k.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(k);k.connect(out);o.start(n);o.stop(n+t+.02)}
function noise(v,f,t,type,wait,to){if(silent())return;if(!nb){nb=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate);var a=nb.getChannelData(0);for(var i=0;i<a.length;i++)a[i]=Math.random()*2-1}var s=ac.createBufferSource(),q=ac.createBiquadFilter(),k=ac.createGain(),n=ac.currentTime+(wait||0);s.buffer=nb;q.type=type||"lowpass";q.frequency.setValueAtTime(f,n);if(to)q.frequency.exponentialRampToValueAtTime(to,n+t);k.gain.setValueAtTime(v,n);k.gain.exponentialRampToValueAtTime(.0001,n+t);s.connect(q);q.connect(k);k.connect(out);s.start(n);s.stop(n+Math.min(.58,t+.02))}
function bar(f,v,wait){tone(f,.62,"sine",v,0,wait);tone(f*2,.26,"triangle",v*.34,0,wait);tone(f*4,.07,"sine",v*.4,0,wait);noise(v*.22,2600,.018,"highpass",wait)}
var STEPS=[0,2,4,5,7,9,11];
function pitch(n){n=Math.max(0,n);var k=n<17?n:14+(n-17)%4;return 261.63*Math.pow(2,(STEPS[k%7]+12*Math.floor(k/7))/12)}
/*BGM*/
function buzz(ms){try{if(!mute&&navigator.vibrate&&mode!=="menu")navigator.vibrate(ms)}catch(e){}}

/* ---- where everything goes ---- */
var C=46,bx=0,by=0,land=false,seat=[0,0,1],signL=null,signR=null,back=null,sprites={},GW=8,GH=8,titleY=0,backM=false;
function size(){
  var w=innerWidth||390,h=innerHeight||800,d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(w*d);cv.height=Math.round(h*d);ui=Math.max(1,Math.min(2.4,w>h?Math.min(w/1000,h/560):Math.min(w/480,h/860)));w/=ui;h/=ui;W=w;H=h;g.setTransform(cv.width/w,0,0,cv.height/h,0,0);place()}
function place(){
  land=W>H*1.02;GW=G?G.w:8;GH=G?G.h:8;
  if(!land){var hs=Math.max(112,Math.min(176,H*.2)),low=16;C=Math.min(58,(W-22)/GW,(H-40-hs-low-14)/GH);var spare=H-40-hs-C*GH-low;by=40+hs+Math.max(0,Math.min(spare*.4,70));bx=(W-C*GW)/2;var k=Math.min(1.42,(hs-8)/104);seat=[W/2,by-19,k];var sw=Math.min(118,W/2-k*46-10);signL=[10,by-29-Math.min(116,hs-10),sw,Math.min(116,hs-10)];signR=[W-10-Math.min(86,sw),signL[1]+signL[3]-Math.min(92,signL[3]),Math.min(86,sw),Math.min(92,signL[3])];
    titleY=H-(by+C*GH)>104?by+C*GH+12+Math.min(80,(H-12-by-C*GH)*.5):by+C*GH*.5}
  else{C=Math.min(72,(H-30)/GH,(W-360)/GW);bx=(W-C*GW)/2;by=(H-C*GH)/2+4;var pw=bx-24,kk=Math.min(1.75,(pw-10)/118,H*.42/104);seat=[12+pw*.5,H*.93-14,kk];var gh=Math.min(150,H*.36);signL=[12+(pw-Math.min(170,pw))/2,Math.max(10,H*.5-104*kk*.62-gh*.62),Math.min(170,pw),gh];signR=[W-12-(pw-Math.min(130,pw))/2-Math.min(130,pw),H*.5-60,Math.min(130,pw),120];titleY=by+C*GH*.56}
  back=null;sprites={}}
addEventListener("resize",size);
function cx(i){return bx+(i%GW+.5)*C}
function cy(i){return by+(Math.floor(i/GW)+.5)*C}

/* pictures that are drawn often are kept */
function spr(key,box,fn){var s=sprites[key];if(!s){var d=Math.min(devicePixelRatio||1,2)*ui,q=Math.max(2,Math.ceil(box*d)),c=document.createElement("canvas"),m=g;c.width=c.height=q;g=c.getContext("2d");g.scale(q/box,q/box);g.translate(box/2,box/2);fn();g=m;s=sprites[key]={c:c,b:box}}return s}
function put(s,x,y,k,rot,ky){if(!rot&&(ky===undefined||ky===k)){var b=s.b*k;g.drawImage(s.c,x-b/2,y-b/2,b,b);return}g.save();g.translate(x,y);if(rot)g.rotate(rot);g.scale(k,ky===undefined?k:ky);g.drawImage(s.c,-s.b/2,-s.b/2,s.b,s.b);g.restore()}
function R(){return C*.415}
function fruitS(k){return spr("f"+k,C*1.35,function(){fruit(k,R())})}
function iconS(name,r){return spr("i"+name+r,r*3,function(){icons(name,r)})}
function icons(name,r){if(name[0]==="k")fruit(+name[1],r);else if(name==="nut")nut(1,r);else if(name==="vine"){g.globalAlpha=.55;fruit(4,r*.9);g.globalAlpha=1;vines(1,r)}else if(name==="bao")baobab(r*.86);else if(name==="cham"){g.translate(0,-r*.3);g.scale(1.12,1.12);chameleon("#7bd05a",r)}else if(name==="baby"){g.scale(r/19,r/19);g.translate(0,3);face({lx:0,ly:0})}}

/* ---- the place behind the board, drawn once per level and screen size ---- */
var seed=1;function rn(a,b){seed=(seed*16807)%2147483647;return a+(b-a)*(seed/2147483647)}
function hills(y,a,c){g.fillStyle=c;g.beginPath();g.moveTo(-5,H+5);for(var x=-5;x<=W+20;x+=16)g.lineTo(x,y+Math.sin(x*.011+a)*H*.03+Math.sin(x*.027+a*2.3)*H*.014);g.lineTo(W+20,H+5);g.closePath();g.fill()}
function baobabTree(x,y,s,c,c2){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=c;g.beginPath();g.moveTo(-34,0);g.quadraticCurveTo(-24,-20,-25,-90);g.quadraticCurveTo(-25,-150,-17,-196);g.lineTo(17,-196);g.quadraticCurveTo(25,-150,25,-90);g.quadraticCurveTo(24,-20,34,0);g.closePath();g.fill();for(var i=0;i<7;i++){var a=-Math.PI+.28+i*(Math.PI-.56)/6;g.strokeStyle=c;g.lineCap="round";g.lineWidth=8-Math.abs(i-3);g.beginPath();g.moveTo((i-3)*4,-192);g.quadraticCurveTo(Math.cos(a)*34,-200+Math.sin(a)*22,Math.cos(a)*70,-206+Math.sin(a)*42);g.stroke();ell(Math.cos(a)*76,-210+Math.sin(a)*46,24,11,0,c2)}g.restore()}
function paint(){
  var c=document.createElement("canvas"),m=g,i,k,x,y,th=THEME[theme],s;c.width=cv.width;c.height=cv.height;g=c.getContext("2d");g.setTransform(c.width/W,0,0,c.height/H,0,0);seed=91+theme*37;
  var q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,th.sky[0]);q.addColorStop(.5,th.sky[1]);q.addColorStop(1,th.sky[2]);g.fillStyle=q;g.fillRect(0,0,W,H);
  var sx=W*(land?.82:.8),sy=H*.13;q=g.createRadialGradient(sx,sy,8,sx,sy,Math.max(W,H)*.45);q.addColorStop(0,theme===3?"rgba(253,243,208,.55)":"rgba(255,255,235,.75)");q.addColorStop(1,"rgba(255,255,235,0)");g.fillStyle=q;g.fillRect(0,0,W,H);ell(sx,sy,34,34,0,th.sun);if(theme===3){ell(sx-9,sy-6,6,6,0,"rgba(200,180,140,.5)");ell(sx+9,sy+8,8,8,0,"rgba(200,180,140,.5)");for(i=0;i<70;i++){g.globalAlpha=rn(.3,.95);ell(rn(0,W),rn(0,H*.6),1.3,1.3,0,"#fff")}g.globalAlpha=1}
  if(theme===0){g.save();g.globalAlpha=.16;g.fillStyle="#fff";for(i=0;i<6;i++){g.beginPath();x=sx-i*W*.17;g.moveTo(sx-6,sy);g.lineTo(x-60,H);g.lineTo(x-10,H);g.lineTo(sx+6,sy);g.fill()}g.restore();hills(H*.5,1,th.far);for(i=0;i<9;i++){x=rn(-20,W+20);g.fillStyle=th.mid;g.fillRect(x,H*.1,rn(8,18),H);for(k=0;k<7;k++)leaf(x+6,H*.12+rn(-30,60),rn(50,90),18,rn(0,TAU),i%2?th.mid:th.far)}hills(H*.68,2.4,th.mid);hills(H*.84,.6,th.near)}
  else if(theme===1){hills(H*.52,.4,th.far);for(i=0;i<5;i++)baobabTree(W*(.06+i*.24)+rn(-10,10),H*(.62+.03*(i%2)),rn(.7,.95),th.mid,"#8f5a3c");hills(H*.63,2,th.mid);baobabTree(W*.02,H*.9,1.5,th.near,"#54302a");baobabTree(W*.98,H*.86,1.35,th.near,"#54302a");hills(H*.86,1,th.near)}
  else if(theme===2){for(k=0;k<2;k++){g.fillStyle=k?th.mid:th.far;for(i=0;i<16;i++){x=(i+rn(0,.8))*W/15-20;y=rn(H*.16,H*.42)+k*H*.1;var ww=rn(22,44);g.beginPath();g.moveTo(x-ww,H*.72);g.lineTo(x-ww*.5,y+rn(20,60));g.lineTo(x-4,y);g.lineTo(x+ww*.4,y+rn(30,70));g.lineTo(x+ww,H*.72);g.fill()}}g.fillStyle="#3fb4c4";g.fillRect(0,H*.7,W,H*.3);g.strokeStyle="rgba(255,255,255,.4)";g.lineWidth=3;g.lineCap="round";for(i=0;i<26;i++){x=rn(0,W);y=rn(H*.73,H);g.beginPath();g.moveTo(x,y);g.lineTo(x+rn(16,46),y);g.stroke()}}
  else{hills(H*.5,1.5,th.far);for(i=0;i<7;i++){x=rn(0,W);g.fillStyle=th.mid;g.fillRect(x,H*.05,rn(10,20),H)}hills(H*.7,.2,th.mid);for(i=0;i<16;i++){x=rn(0,W);y=rn(H*.62,H*.98);stroke([[x,y+40],[x+rn(-10,10),y]],3,"#3b6a5c");for(k=0;k<5;k++)ell(x+Math.cos(k*TAU/5)*7,y+Math.sin(k*TAU/5)*7,6,4.4,k*TAU/5,i%2?"#ff9fd0":"#c9a2ff");ell(x,y,3.4,3.4,0,"#ffd86b")}hills(H*.93,2,th.near)}
  /* leaves in the corners */
  var L1=theme===1?"#7c8a3a":theme===3?"#2e4f6e":theme===2?"#3f8f7a":"#3f9a58",L2=theme===1?"#5f6d2b":theme===3?"#233f5c":theme===2?"#2f7565":"#2c7c47";for(s=0;s<2;s++)for(i=0;i<9;i++)vleaf(s?W+8:-8,H+6-i*(land?12:15),rn(60,110)*(land?.9:1),rn(13,20),(s?Math.PI+.2+i*.12:-.2-i*.12),i%2?L1:L2,"rgba(0,0,0,.18)");
  backM=mode==="menu";if(backM){g=m;back=c;return}
  /* the tray */
  function each(f){for(var i=0;i<G.V.length;i++)if(G.V[i])f(bx+(i%GW)*C,by+Math.floor(i/GW)*C,i)}
  g.lineJoin="round";g.save();g.beginPath();each(function(x,y){g.rect(x-.5,y-.5,C+1,C+1)});g.lineWidth=30;g.strokeStyle="rgba(20,8,20,.22)";g.translate(0,5);g.stroke();g.translate(0,-5);g.lineWidth=24;g.strokeStyle=th.rim;g.stroke();g.lineWidth=17;g.strokeStyle=th.wood;g.stroke();g.lineWidth=11;g.strokeStyle=th.wood2;g.stroke();g.lineWidth=5;g.strokeStyle=th.rim;g.stroke();g.fillStyle=th.wood;g.fill();g.restore();
  each(function(x,y,i){g.fillStyle=th.tile[(i%GW+Math.floor(i/GW))%2];round(x+1,y+1,C-2,C-2,C*.2);g.fill();g.fillStyle="rgba(120,70,20,.07)";round(x+1,y+C*.74,C-2,C*.26-1,C*.16);g.fill()});
  /* the log our lemur sits on */
  if(!land){var ly=by-20;log(-14,ly,W+28,th)}else log(-14,seat[1]+3,bx-8,th);
  [signL,signR].forEach(function(r){board(r[0],r[1],r[2],r[3],th)});
  g=m;back=c}
function log(x,y,w,th){g.fillStyle=th.rim;round(x,y-3,w,19,9);g.fill();g.fillStyle=th.wood;round(x+2,y-1,w-4,15,7);g.fill();g.fillStyle=th.wood2;round(x+4,y,w-8,5,3);g.fill();g.strokeStyle="rgba(0,0,0,.2)";g.lineWidth=1.6;g.lineCap="round";for(var i=0;i<w/46;i++){var a=x+20+i*46+rn(-10,10);g.beginPath();g.moveTo(a,y+8+rn(-1,3));g.lineTo(a+rn(12,24),y+8+rn(-1,3));g.stroke()}for(i=0;i<w/60;i++){a=x+30+i*60+rn(-14,14);for(var k=-1;k<2;k++)leaf(a,y+1,11,3.4,-Math.PI/2+k*.6,k?"#6fae4e":"#8cc95f")}}
function board(x,y,w,h,th){g.fillStyle="rgba(20,8,20,.2)";round(x,y+5,w,h,13);g.fill();g.fillStyle=th.rim;round(x-3,y-3,w+6,h+6,15);g.fill();g.fillStyle=th.wood2;round(x,y,w,h,12);g.fill();g.fillStyle="#fff8e6";round(x+5,y+5,w-10,h-10,9);g.fill()}

/* ---- the game around the rules ---- */
var G=null,mode="menu",theme=0,t=0,btn=[],press=null,paused=false,endT=0,isBest=false,shownScore=0,scoreV=0,movesV=0,goalsV=[],LV=[],YV=[];
var vis={},cell=[],line=[],acts=[],clk=0,wait=0,busy=false,first=null,idle=0,hint=null,queue=null,kb=null,label=null,played=0,few=false;
var ghosts=[],bits=[],pops=[],rings=[],flys=[],fxs=[],babies=[],shake=0,flash=0,stop=0,epic=null,punch=0,note=0;
var me={arms:0,armT:0,sq:0,open:0,joy:0,shade:0,shadeT:0,spin:0,lx:0,ly:0,jump:0,sad:0,look:null,lookT:0};
function later(d,f,n){acts.push({t:clk+d,f:f,n:n})} /* n: nobody has to wait for it */
function clear(){vis={};cell=[];line=[];acts=[];wait=0;busy=false;first=null;idle=0;hint=null;queue=null;label=null;ghosts=[];bits=[];pops=[];rings=[];flys=[];fxs=[];babies=[];shake=flash=stop=punch=0;epic=null;note=0;endT=0;isBest=false;played=0;few=false;me.arms=0;me.armT=me.joy=me.sad=me.shadeT=me.shade=me.jump=me.spin=0;paused=false;down=null}
function see(p,i){return{id:p.id,k:p.k,s:p.s,v:p.v,n:p.n,b:p.b,c:p.c,x:i%GW,y:Math.floor(i/GW),sc:1,sq:0,rot:0,a:null,glow:0}}
function sync(){var bad=0,ids={};G.P.forEach(function(p,i){if(!p){if(cell[i]){bad++;if(hook.log)hook.log.push([i,'left',cell[i]])}cell[i]=0;return}ids[p.id]=1;var o=vis[p.id];if(!o||o.k!==p.k||o.s!==p.s||o.v!==p.v||o.n!==p.n||o.c!==p.c||Math.abs(o.x-i%GW)>.01||Math.abs(o.y-Math.floor(i/GW))>.01||cell[i]!==p.id){bad++;if(hook.log)hook.log.push([i,cell[i]===p.id,p,o]);vis[p.id]=see(p,i)}cell[i]=p.id});for(var id in vis)if(!ids[id]){bad++;if(hook.log)hook.log.push(['ghost',vis[id]]);delete vis[id]}LV.forEach(function(v,i){if(v!==G.L[i]){bad++;if(hook.log)hook.log.push(['leaf',i,v,G.L[i]]);LV[i]=G.L[i]}});if(bad&&G.state==="go")hook.bad=(hook.bad||0)+bad;movesV=G.moves;scoreV=G.score}
function begin(n,o){
  clear();var lose=n>=0?save.lose[n]|0:0;G=Round(Object.assign(n<0?{endless:true}:{level:n,ease:lose},o||{}));mode="play";theme=n<0?1:Math.floor(n/5)%4;place();show();
  label={s:n<0?T.endless:T.level.replace("{n}",n+1),l:1.7,big:true};[0,2,4,7].forEach(function(k,i){bar(pitch(k),.12,i*.09)});var D=n<0?null:LEVELS[n];if(D&&D.tip)later(1.5,function(){say(T.tip[D.tip],9)},1);if(n===0)idle=4.2;return G}
function show(){LV=G.L.slice();YV=G.Y.slice();goalsV=G.goals.map(function(q){return{t:q.t,n:q.n,c:0,hop:0}});movesV=G.moves;scoreV=shownScore=0;G.P.forEach(function(p,i){if(p){var o=vis[p.id]=see(p,i);cell[i]=p.id;o.a={x0:o.x,y0:o.y-GH-1.5-(i%GW)*.18-Math.random()*.2,x1:o.x,y1:o.y,t:-.1-(GH-Math.floor(i/GW))*.02,d:.52,k:"fall"};o.y=o.a.y0}});wait=.9;busy=true}
function toMenu(){clear();mode="menu";G=Round({level:3});theme=0;place();show()}
function pauseIt(){if(mode==="play"&&!paused){paused=true;down=null}}
function resume(){paused=false}
function flip(){mute=!mute;save.mute=mute;keep();if(!mute){wake();loud=true;bar(pitch(5),.12);loud=false}}
function say(s,l,big){label={s:s,l:l||1.6,big:!!big}}
function bit(x,y,n,c,v,kind){for(var i=0;i<n&&bits.length<320;i++){var a=Math.random()*TAU,q=v*(.35+Math.random()*.8);bits.push({x:x,y:y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-90,r:(2+Math.random()*4.6)*C/46,l:.4+Math.random()*.45,c:c,k:kind||0,a:a,w:(Math.random()-.5)*16})}}
function pop(x,y,s,p,c,l){pops.push({x:x,y:y,s:s,px:p,c:c||"#fff",l:l||1,m:l||1})}
function cheer(a,s){me.arms=a;me.armT=Math.max(me.armT,s)}

/* ---- the big moment: every link of a chain gets a louder name ---- */
var NUM=["","一","二","三","四","五","六","七","八","九","十"],EC=[["#ffffff","#9fe27a"],["#ffffff","#5fd0c0"],["#fff3b8","#ff9d3c"],["#fff6c2","#ff5d3c"],["#ffe3ff","#e04fd0"],["#ffffff","#ff5c8a"]];
function lev(n){return n<4?0:n<5?1:n<7?2:n<9?3:n<10?4:5}
function chainName(n){return T.epic[Math.min(n,T.epic.length-1)]+(zh?"·"+(n>19?n:n>10?"十"+NUM[n-10]:NUM[n]):" ×"+n)}
function glory(s,n){epic={n:n,a:0,L:1.15+Math.min(n,10)*.12,s:s};punch=Math.min(1,.3+n*.09);stop=Math.max(stop,n>5?.13:.08);shake=Math.max(shake,5+Math.min(n,12)*1.3);var f=294*Math.pow(2,Math.min(n-3,10)*2/12);[0,7,12,16].forEach(function(q,i){tone(f*Math.pow(2,q/12),.36,"triangle",.09,0,i*.04)});tone(92,.7,"sine",.2,58);noise(.26,n>5?2600:1500,.25);buzz(n>5?[36,30,80]:44);cheer(1,1+n*.12);me.jump=Math.max(me.jump,.6);if(n>=6)me.shadeT=2.6;if(n>=8&&!me.spin)me.spin=TAU}
function epicDraw(){
  if(!epic||mode==="menu")return;var e=epic,n=e.n,c=EC[lev(n)],al=Math.min(1,(e.L-e.a)*3.4),i,y=titleY,px=Math.min(30+n*5,land?74:62)*Math.min(1.25,Math.max(.85,(land?C*GW:W)/390));if(al<=0)return;var ww=land?C*GW+70:W;
  if(n>5){g.fillStyle="rgba(40,10,50,"+.13*al+")";g.fillRect(0,0,W,H)}
  g.save();g.translate(land?bx+C*GW/2:W/2,y);
  /* leaves fly out from behind the words */
  var open=1-Math.pow(1-Math.min(1,e.a/.22),3);for(i=0;i<10+Math.min(n,10);i++){var a=i*2.399,r=open*(px*1.5+(i%5)*px*.42)+e.a*20;g.globalAlpha=al*.95;leaf(Math.cos(a)*r*1.5,Math.sin(a)*r*.52,px*.62,px*.2,a+e.a*.8,i%3?c[1]:i%2?"#fff":"#ffd34d")}
  g.globalAlpha=al;var hh=px*.8,q=g.createLinearGradient(-ww/2,0,ww/2,0);q.addColorStop(0,"rgba(30,12,40,0)");q.addColorStop(.22,"rgba(30,12,40,.8)");q.addColorStop(.78,"rgba(30,12,40,.8)");q.addColorStop(1,"rgba(30,12,40,0)");g.fillStyle=q;g.fillRect(-ww/2*open,-hh,ww*open,hh*2);
  var slam=1+Math.pow(Math.max(0,1-e.a/.15),2)*1.5;g.scale(slam,slam);g.rotate(-.035);g.font="900 "+Math.round(px)+"px "+FONT;var m=g.measureText(e.s).width,k=Math.min(1,ww*.86/m);g.scale(k,k);g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";g.globalAlpha=al*.45;g.strokeStyle=c[1];g.lineWidth=px*.42;g.strokeText(e.s,0,0);g.globalAlpha=al;g.strokeStyle="#2a1030";g.lineWidth=px*.22;g.strokeText(e.s,0,0);
  var f=g.createLinearGradient(0,-px*.5,0,px*.5);if(lev(n)>4)for(i=0;i<6;i++)f.addColorStop(i/5,"hsl("+Math.round((t*240+i*55)%360)+",95%,72%)");else{f.addColorStop(0,c[0]);f.addColorStop(.45,c[0]);f.addColorStop(1,c[1])}g.fillStyle=f;g.fillText(e.s,0,0);g.restore();g.globalAlpha=1}

/* ---- playing back what the rules decided ---- */
function speed(){return Math.max(.6,1-Math.max(0,note-2)*.045)}
function slide(o,i,d,k,w){o.a={x0:o.x,y0:o.y,x1:i%GW,y1:Math.floor(i/GW),t:-(w||0),d:d,k:k||"slide"}}
function start(e){var d=0,o,sp=speed();
  if(e.t==="swap"){var a=vis[cell[e.a]],b=vis[cell[e.b]];slide(a,e.b,.13);slide(b,e.a,.13);cell[e.a]=b.id;cell[e.b]=a.id;note=0;tone(330,.09,"triangle",.1,560);noise(.08,1400,.07,"bandpass");movesV=Math.max(0,movesV-1);me.look=e.b;me.lookT=1.2;return.14}
  if(e.t==="clear")return burst(e,sp);
  if(e.t==="fall"){var top=G.cols.map(function(c){return c.length?Math.floor(c[0]/GW):0});
    e.mv.forEach(function(m){o=vis[m.id];if(!o)return;cell[m.a]===m.id&&(cell[m.a]=0);var dist=Math.floor(m.b/GW)-o.y,q=(.07+Math.sqrt(Math.max(0,dist))*.125)*sp;slide(o,m.b,q,"fall",(GH-Math.floor(m.b/GW))*.007*sp);d=Math.max(d,q+(GH-Math.floor(m.b/GW))*.007*sp)});
    e.mv.forEach(function(m){cell[m.b]=m.id});
    e.nw.forEach(function(m){var x=m.b%GW,y1=Math.floor(m.b/GW);o=see(m.p,m.b);o.k=m.k0===undefined?m.p.k:m.k0;o.y=top[x]-m.up-.35;o.x=x;vis[m.id]=o;cell[m.b]=m.id;var dist=y1-o.y,q=(.07+Math.sqrt(dist)*.125)*sp;slide(o,m.b,q,"fall",(GH-y1)*.007*sp);d=Math.max(d,q+(GH-y1)*.007*sp)});return d+.03}
  if(e.t==="bao"){e.got.forEach(function(m,j){o=vis[m.id];delete vis[m.id];cell[m.i]=0;var x=cx(m.i),y=cy(m.i);fly("bao",x,y,m.c,m.n,.1*j);rings.push({x:x,y:y,r:C*1.5,l:1,c:"#ffcf3d"});bit(x,y,18,"#ffcf3d",280);pop(x,y-C*.6,"+150",24,"#ffe27a",1.2)});[0,4,7,12].forEach(function(k,i){bar(392*Math.pow(2,k/12),.16,i*.07)});cheer(1,1.4);me.jump=.6;stop=.05;return.42}
  if(e.t==="cham"){e.to.forEach(function(m,j){later(j*.03,function(){var o=vis[m.id];if(o){o.k=m.k;o.glow=1;o.sq=.3}})});tone(620,.16,"sine",.05,930);return.22}
  if(e.t==="shuffle"){say(T.mix,1.8);noise(.2,900,.5,"bandpass",0,2400);cell=cell.map(function(){return 0});var keepIds={};e.to.forEach(function(m){keepIds[m.id]=1});for(var id in vis)if(!keepIds[id]){o=vis[id];cell[Math.round(o.y)*GW+Math.round(o.x)]=o.id}
    e.to.forEach(function(m,j){o=vis[m.id];cell[m.i]=m.id;slide(o,m.i,.62,"mix",j*.004);var k=m.k,q=o;later(.3,function(){q.k=k})});shake=6;return.95}
  if(e.t==="morph"){if(e.hawk!==undefined){fxs.push({t:"hawk",a:0,L:.35+e.to.length*.05,i:e.hawk,to:e.to.map(function(m){return m.i}),k:e.k,gift:1});noise(.16,2200,.3,"bandpass",0,700)}e.to.forEach(function(m,j){later((e.hawk!==undefined?.2:0)+j*.05,function(){var o=vis[m.id];if(!o)return;o.s=m.s;o.c=0;o.sq=.5;o.glow=1;bit(cx(m.i),cy(m.i),5,"#fff",160);bar(pitch(3+j),.1)})});return.4+e.to.length*.05}
  if(e.t==="party"){say(T.party,2.4);e.to.forEach(function(m,j){later(.25+j*.09,function(){var o=vis[m.id];if(!o)return;o.s=m.s;o.sq=.5;o.glow=1;movesV=Math.max(0,movesV-1);bit(cx(m.i),cy(m.i),6,"#ffe27a",180);bar(pitch(2+j),.12)})});later(.25+e.to.length*.09,function(){movesV=0});note=2;return.55+e.to.length*.09}
  if(e.t==="won"){say(mode==="menu"?"":T.win,1.2,true);cheer(1,3);me.joy=3;me.jump=.6;[0,2,4,7,9,11].forEach(function(k,i){bar(pitch(k+3),.13,i*.07)});return.7}
  if(e.t==="wave"){say(T.wave.replace("{n}",e.n)+" · "+T.add.replace("{n}",e.add),2.4,true);cheer(1,1.5);[0,2,4,7].forEach(function(k,i){bar(pitch(k+4),.13,i*.08)});later(.35,function(){goalsV=e.goals.map(function(q){return{t:q.t,n:q.n,c:0,hop:1}});movesV+=e.add});return.9}
  if(e.t==="end"){if(mode==="menu"){later(.8,toMenu);return 1}later(.55,function(){finish(e.won)});if(!e.won){me.sad=1;cheer(3,99);tone(320,.5,"triangle",.14,150);tone(240,.7,"triangle",.1,110,.2)}return.6}
  return 0}
function fly(t,x,y,c,n,w){var j=-1;goalsV.forEach(function(q,m){if(q.t===t)j=m});if(j<0)return;flys.push({t:t,x:x,y:y,a:-(w||0),d:.62+Math.random()*.12,j:j,c:c,b:(Math.random()-.5)*110,z:t==="baby"})}
function goalSpot(j){var r=signL,m=goalsV.length||1,row=(r[3]-14)/Math.max(m,2),y=r[1]+7+row*(j+.5)+(m<2?row*.5:0);return[r[0]+r[2]*.3,y,m<2?Math.min(26,r[2]*.19):Math.min(row*.36,r[2]*.17,19)]}
function burst(e,sp){
  var match=!e.combo&&!e.fx.length,dmax=0,mx=0,my=0,lead=.05*sp,mk={},ticks=0;if(!e.party)note=Math.max(note+1,e.dep);else note=Math.max(note,3);var lv=note;
  e.make.forEach(function(m){m.from.forEach(function(i){mk[i]=m.i})});
  e.rem.forEach(function(r){mx+=cx(r.i);my+=cy(r.i);var o=vis[r.id];if(o&&r.d<.02)o.glow=1});if(e.rem.length){mx/=e.rem.length;my/=e.rem.length;me.look=e.rem[0].i;me.lookT=1.1}else{mx=bx+C*GW/2;my=by+C*GH/2}
  /* what the player hears first: one bar, one step higher than the last */
  later(lead,function(){var f=pitch(lv-1);bar(f,.22);if(e.rem.length>3||lv>1)bar(f*1.26,.1,.05);if(lv>2)bar(f*1.5,.12,.1);noise(.18,1300,.07);me.open=1;me.sq=.16;if(lv>1){stop=Math.max(stop,.045+Math.min(.05,lv*.006));shake=Math.max(shake,3+lv*1.2)}else shake=Math.max(shake,2);buzz(10+Math.min(40,lv*6));scoreV=Math.min(G.score,scoreV+e.pts);
    var big=lv>1||e.pts>90;pop(mx,my,"+"+e.pts,Math.min(40,20+e.pts/24),big?"#ffe27a":"#fff",1.05);if(e.combo)glory(T.combo[e.combo],Math.max(6,lv+4));else if(lv>=3&&mode==="play"&&!e.party)glory(chainName(lv),lv);else if(lv===2)pop(mx,my-34,T.chain.replace("{n}",lv),26,"#ffe27a",1.1);if(e.rem.length)rings.push({x:mx,y:my,r:C*(1.4+e.rem.length*.12),l:1,c:"#fff"})});
  e.rem.forEach(function(r,j){dmax=Math.max(dmax,r.d);later(lead+r.d,function(){var o=vis[r.id],x=cx(r.i),y=cy(r.i);if(cell[r.i]===r.id)cell[r.i]=0;delete vis[r.id];if(!o)return;var to=mk[r.i];ghosts.push({o:o,x:x,y:y,l:0,to:to!==undefined&&r.d<.02?[cx(to),cy(to)]:null,r:(Math.random()-.5)*1.6});if(r.w==="nut"){bit(x,y,13,"#8a5a32",330,1);noise(.24,900,.09);tone(170,.1,"triangle",.14,90)}else{bit(x,y,e.rem.length>30?4:7,r.k>=0?JUICE[r.k]:"#fff",310);if(r.k>=0&&e.rem.length<30)bit(x,y,1,"#5fb04f",200,2)}if(r.d>.02&&ticks++<26)bar(pitch(Math.min(16,lv+Math.floor(ticks*.5))),.055)})});
  e.hit.forEach(function(q){dmax=Math.max(dmax,q.d);later(lead+q.d,function(){var o=vis[cell[q.i]],x=cx(q.i),y=cy(q.i);if(q.w==="nut"){if(o&&q.left){o.n=q.left;o.sq=.5}if(q.left){bit(x,y,8,"#9fae45",240,1);noise(.18,700,.08);tone(150,.09,"square",.05,100)}}else{if(o){o.v=q.left;o.sq=.4}bit(x,y,8,"#6fae3d",240,2);noise(.14,2600,.09,"highpass");tone(420,.09,"triangle",.08,700)}})});
  e.leaf.forEach(function(q){dmax=Math.max(dmax,q.d);later(lead+q.d+.03,function(){LV[q.i]=q.left;bit(cx(q.i),cy(q.i),8,"#86c94e",230,2);noise(.09,3200,.08,"highpass")})});
  e.got.forEach(function(q){later(lead+q.d+(q.t==="baby"?.1:0),function(){fly(q.t,cx(q.i),cy(q.i),q.c,q.n,0)})});
  e.fx.forEach(function(f){dmax=Math.max(dmax,f.d+(f.t==="egg"?.24:f.t==="flock"?.9:.24));later(lead+f.d,function(){
    if(f.t==="run"){fxs.push({t:"run",s:f.s,i:f.i,a:0,L:.55});tone(300,.3,"triangle",.1,900);noise(.16,1800,.3,"bandpass",0,500);shake=Math.max(shake,6)}
    else if(f.t==="egg"){fxs.push({t:"egg",i:f.i,a:0,L:.7,r:f.r});later(.13,function(){shake=Math.max(shake,f.r>3?20:14);flash=.3;stop=Math.max(stop,.08);noise(.45,420,.34);tone(110,.42,"sine",.34,40);buzz(f.r>3?[60,30,90]:60);rings.push({x:cx(f.i),y:cy(f.i),r:C*(f.r+1.2),l:1.1,c:"#fff6d8"});bit(cx(f.i),cy(f.i),26,"#fff3d0",520,1)})}
    else if(f.t==="hawk"){fxs.push({t:"hawk",i:f.i,to:f.to,k:f.k,a:0,L:.5+f.to.length*.05});dmax=Math.max(dmax,f.d+.3+f.to.length*.05);tone(1500,.28,"sine",.1,900);tone(1620,.24,"sine",.08,820,.2);noise(.14,1500,.5,"bandpass",0,600)}
    else if(f.t==="flock"){fxs.push({t:"flock",a:0,L:1.5});[0,.12,.25,.4].forEach(function(w,j){tone(1500+j*90,.26,"sine",.09,860,w)});noise(.3,900,.58,"bandpass",.1,2600);shake=Math.max(shake,12)}
    else if(f.t==="baby"){YV[f.i]=0;rings.push({x:cx(f.i),y:cy(f.i),r:C*1.3,l:1,c:"#ffe27a"});tone(760,.12,"sine",.12,1250);tone(980,.16,"sine",.1,1600,.1)}})});
  e.make.forEach(function(m){later(lead+.13,function(){var o={id:m.id,k:m.k,s:m.s,v:0,n:0,b:0,c:0,x:m.i%GW,y:Math.floor(m.i/GW),sc:.3,sq:.6,rot:0,a:null,glow:1.6};vis[m.id]=o;cell[m.i]=m.id;rings.push({x:cx(m.i),y:cy(m.i),r:C*1.25,l:.9,c:["","#fff","#fff","#ffe9a8","#b8f0ff"][m.s]});bit(cx(m.i),cy(m.i),10,"#ffe27a",240);[0,4,7].forEach(function(k,i){tone(523*Math.pow(2,(k+m.s*2)/12),.18,"triangle",.1,0,i*.05)});if(mode==="play"&&!save.said.helper&&m.s<3){save.said.helper=1;keep();say(T.tip.helper,5)}})});
  if(note>1)cheer(note>2?1:2,.8);else if(e.rem.length>4)cheer(2,.6);
  return lead+dmax+(e.make.length?.22:.11)}
function finish(won){
  mode=won?"won":"end";endT=0;var i;
  if(G.endless){isBest=G.wave>save.best;if(isBest)save.best=G.wave}
  else if(won){save.st[G.level]=Math.max(save.st[G.level]|0,G.stars);save.open=Math.max(save.open,Math.min(LEVELS.length,G.level+2));save.lose[G.level]=0}
  else save.lose[G.level]=(save.lose[G.level]|0)+1;
  for(i=0;i<LEVELS.length;i++){save.st[i]=save.st[i]|0;save.lose[i]=save.lose[i]|0}keep();label=null;if(won){cheer(1,99);me.joy=99}}
function swap(a,b){
  hint=null;idle=0;first=null;if(busy){queue=[a,b];return}var r=G.move(a,b);if(!r){return}
  if(r.bad){var o=vis[cell[a]],q=vis[cell[b]];[[o,a,b],[q,b,a]].forEach(function(m){m[0].a={x0:m[1]%GW,y0:Math.floor(m[1]/GW),x1:m[2]%GW,y1:Math.floor(m[2]/GW),t:0,d:.26,k:"no"}});busy=true;wait=.28;tone(230,.1,"triangle",.1,170);tone(180,.12,"triangle",.1,130,.1);me.look=a;me.lookT=.8;return}
  played++;if(label&&!label.big)label=null;line=r.ph.slice();busy=true;wait=0}
/* the swap worth pointing at */
function best(){var l=G.options(),b=null,st=G.save();l.forEach(function(m){G.load(st,m.a*131+m.b);var r=G.move(m.a,m.b),f=r&&r.ph&&r.ph.filter(function(p){return p.t==="clear"})[0];if(!f)return;var v=f.got.length*2+f.make.reduce(function(a,x){return a+[0,3,3,4,6][x.s]},0)+f.hit.length+f.leaf.length*1.5+f.rem.length*.15;
    st.P.forEach(function(p,i){if(p&&p.b){var q=-1;G.P.forEach(function(z,n){if(z&&z.id===p.id)q=n});v+=q<0?6:(q-i)/GW*1.6}});if(!b||v>b.v)b={a:m.a,b:m.b,v:v}});G.load(st);return b}

function step(dt){
  t+=dt;clk+=dt;var i,o,id;
  for(i=0;i<acts.length;i++)if(acts[i].t<=clk){o=acts.splice(i--,1)[0];o.f()}
  if(busy){wait-=dt;var gd=0;while(wait<=0&&gd++<9){if(line.length){wait+=Math.max(.001,start(line.shift()))}else{if(acts.some(function(a){return!a.n}))break;busy=false;wait=0;note=0;settled();break}}}
  /* pieces on their way */
  for(id in vis){o=vis[id];if(o.a){var a=o.a;a.t+=dt;if(a.t>0){var u=Math.min(1,a.t/a.d);if(a.k==="fall"){o.x=a.x0+(a.x1-a.x0)*u;o.y=a.y0+(a.y1-a.y0)*u*u}else if(a.k==="no"){var w=Math.sin(u*Math.PI)*.62;o.x=a.x0+(a.x1-a.x0)*w;o.y=a.y0+(a.y1-a.y0)*w}else if(a.k==="mix"){var e=u*u*(3-2*u),m=Math.sin(u*Math.PI);o.x=a.x0+(a.x1-a.x0)*e+((GW-1)/2-(a.x0+a.x1)/2)*m*.7;o.y=a.y0+(a.y1-a.y0)*e+((GH-1)/2-(a.y0+a.y1)/2)*m*.7;o.rot=m*2.4*(o.id%2?1:-1)}else{e=u*u*(3-2*u);o.x=a.x0+(a.x1-a.x0)*e;o.y=a.y0+(a.y1-a.y0)*e}
        if(u>=1){o.x=a.k==="no"?a.x0:a.x1;o.y=a.k==="no"?a.y0:a.y1;o.rot=0;if(a.k==="fall"){o.sq=Math.min(.42,.16+(a.y1-a.y0)*.05);landSound(a.y1-a.y0)}o.a=null}}}
    o.sq*=Math.exp(-10*dt);if(o.sc<1)o.sc=Math.min(1,o.sc+dt*6.5);if(o.glow>0)o.glow=Math.max(0,o.glow-dt*2.6)}
  if(mode==="play"&&!busy){idle+=dt;if(queue){var q=queue;queue=null;swap(q[0],q[1])}else if(idle>5&&!hint){hint=best();if(hint&&played<1&&G.level===0)hint.hand=1}if(idle>16&&idle<16+dt*1.5){me.open=1.4;tone(420,.5,"sine",.06,300)}}
  if(mode==="won"||mode==="end"){var e0=endT;endT+=dt;if(mode==="won")for(i=0;i<G.stars;i++){var at=.35+i*.32;if(e0<at&&endT>=at){bar(pitch(7+i*2),.2);bar(pitch(7+i*2)*1.5,.1,.05);buzz(16);bit(starX(i),starY(),10,"#ffc928",260)}}}
  /* small movements */
  me.lookT-=dt;var lx=0,ly=0;if(me.lookT>0&&me.look!==null){lx=Math.max(-1,Math.min(1,(cx(me.look)-seat[0])/140));ly=land?Math.max(-1,Math.min(1,(cy(me.look)-seat[1]+60*seat[2])/200)):.9}me.lx+=(lx-me.lx)*(1-Math.exp(-9*dt));me.ly+=(ly-me.ly)*(1-Math.exp(-9*dt));
  if(me.armT>0&&(me.armT-=dt)<=0){me.arms=0}me.sq*=Math.exp(-11*dt);me.open=Math.max(0,me.open-dt*2.2);me.joy=Math.max(0,me.joy-dt);me.jump=Math.max(0,me.jump-dt);if(me.spin)me.spin=Math.max(0,me.spin-dt*11);me.shadeT=Math.max(0,me.shadeT-dt);me.shade+=((me.shadeT>0?1:0)-me.shade)*(1-Math.exp(-9*dt));if(me.shade<.02)me.shade=0;
  shownScore=scoreV-shownScore<1?scoreV:Math.min(scoreV,Math.ceil(shownScore+(scoreV-shownScore)*(1-Math.exp(-12*dt))));
  shake*=Math.exp(-11*dt);flash=Math.max(0,flash-dt*1.7);punch=Math.max(0,punch-dt*3);if(epic&&(epic.a+=dt)>epic.L)epic=null;if(label&&(label.l-=dt)<0)label=null;
  for(i=ghosts.length-1;i>=0;i--)if((ghosts[i].l+=dt)>(ghosts[i].to?.14:.17))ghosts.splice(i,1);
  for(i=bits.length-1;i>=0;i--){o=bits[i];o.l-=dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy+=(o.k===2?420:980)*dt;o.vx*=1-(o.k===2?2.6:1.4)*dt;o.a+=o.w*dt;if(o.l<0)bits.splice(i,1)}
  for(i=pops.length-1;i>=0;i--)if((pops[i].l-=dt*1.1)<0)pops.splice(i,1);
  for(i=rings.length-1;i>=0;i--)if((rings[i].l-=dt*2.7)<0)rings.splice(i,1);
  for(i=fxs.length-1;i>=0;i--)if((fxs[i].a+=dt)>fxs[i].L)fxs.splice(i,1);
  for(i=flys.length-1;i>=0;i--){o=flys[i];o.a+=dt;if(o.a>=o.d){flys.splice(i,1);q=goalsV[o.j];if(!q||q.t!==o.t)continue;q.c=Math.max(q.c,Math.min(q.n,o.c));q.hop=1;tone(700+q.c*18,.07,"triangle",.07,1100);if(q.c>=q.n){bar(pitch(9),.13);bar(pitch(11),.12,.08);var s=goalSpot(o.j);if(mode==="play")bit(s[0],s[1],12,"#7fe07a",200)}if(o.t==="baby")babies.push({a:0});else{me.open=1;me.arms=me.arms||4;me.armT=Math.max(me.armT,.3)}}}
  goalsV.forEach(function(q){q.hop=Math.max(0,q.hop-dt*3.4)});babies.forEach(function(b){b.a+=dt})}
var landT=0;function landSound(d){if(t-landT<.045)return;landT=t;tone(190+Math.random()*40,.05,"triangle",Math.min(.09,.03+d*.012),130);noise(.05,900,.03)}
function settled(){
  if(mode!=="play"){return}sync();goalsV.forEach(function(q,j){var a=G.goals[j];if(a&&a.t===q.t&&!flys.some(function(f){return f.j===j}))q.c=a.c});
  if(G.state!=="go")return;var n=0;if(G.moves<=3&&!few&&!label){few=true;say(T.few.replace("{n}",G.moves),1.6)}if(G.moves>3)few=false;
  if(!save.said.two){for(var i=0;i<G.P.length;i++){var p=G.P[i],r=i%GW<GW-1?G.P[i+1]:null,q=G.P[i+GW];if(p&&p.s&&(r&&r.s||q&&q.s))n=1}if(n){save.said.two=1;keep();say(T.tip.two,6)}}}

/* ---- finger, mouse and keys ---- */
var down=null;
function spot(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/(r.width||W),(e.clientY-r.top)*H/(r.height||H)]}
function over(q){for(var i=btn.length-1;i>=0;i--){var b=btn[i];if(q[0]>=b.x&&q[0]<=b.x+b.w&&q[1]>=b.y&&q[1]<=b.y+b.h)return b}return null}
function at(q){var x=Math.floor((q[0]-bx)/C),y=Math.floor((q[1]-by)/C);return x>=0&&y>=0&&x<GW&&y<GH&&G.V[y*GW+x]?y*GW+x:-1}
function live(){return mode==="play"&&!paused&&G.state==="go"}
cv.addEventListener("pointerdown",function(e){if(e.button>0||down&&down.b)return;e.preventDefault();wake();var q=spot(e),b=over(q);try{cv.setPointerCapture(e.pointerId)}catch(x){}down={id:e.pointerId,b:b,q:q,i:-1};press=b;kb=null;if(b||!live())return;idle=0;hint=null;down.i=at(q);var o=vis[cell[down.i]];if(o&&!busy){o.sq=-.22;tone(480,.04,"triangle",.05,620)}});
cv.addEventListener("pointermove",function(e){if(!down||e.pointerId!==down.id||down.b||down.i<0||!live())return;var q=spot(e),dx=q[0]-down.q[0],dy=q[1]-down.q[1];if(Math.max(Math.abs(dx),Math.abs(dy))<C*.38)return;var i=down.i,x=i%GW,y=Math.floor(i/GW);if(Math.abs(dx)>Math.abs(dy))x+=dx>0?1:-1;else y+=dy>0?1:-1;down.i=-1;if(x>=0&&y>=0&&x<GW&&y<GH&&G.V[y*GW+x])swap(i,y*GW+x)});
function near(a,b){return Math.abs(a%GW-b%GW)+Math.abs(Math.floor(a/GW)-Math.floor(b/GW))===1}
function lift(e,ok){if(!down||e.pointerId!==down.id)return;var o=down,q=spot(e);down=null;press=null;wake();if(!ok)return;
  if(o.b){var b=over(q);if(b&&b.x===o.b.x&&b.y===o.b.y&&b.w===o.b.w){loud=true;tone(520,.06,"triangle",.1,700);b.run();loud=false}return}
  if(!live()||o.i<0)return;choose(o.i)}
function choose(i){var p=G.P[i];if(first!==null&&first!==i&&near(first,i)){swap(first,i);return}if(first===i){first=null;return}first=p&&!p.v&&!p.n?i:null;if(p&&p.v){var o=vis[cell[i]];if(o)o.sq=.4}}
cv.addEventListener("pointerup",function(e){lift(e,true)});cv.addEventListener("pointercancel",function(e){lift(e,false)});
cv.addEventListener("contextmenu",function(e){e.preventDefault()});
["touchstart","touchmove"].forEach(function(n){cv.addEventListener(n,function(e){if(e.cancelable)e.preventDefault()},{passive:false})});
addEventListener("keydown",function(e){if(e.ctrlKey||e.metaKey||e.altKey)return;var k=e.key.length===1?e.key.toLowerCase():e.key,d={ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0],ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1]}[k],ok=k===" "||k==="Enter";
  if(d||ok||k==="Escape")e.preventDefault();if(e.repeat&&!d)return;wake();
  if(k==="m"){flip();return}if(k==="p"||k==="Escape"){if(paused)resume();else if(first!==null)first=null;else pauseIt();return}
  if(mode==="menu"){if(ok)begin(Math.min(save.open,LEVELS.length)-1);return}
  if(mode!=="play"){if(k==="r")begin(G.endless?-1:G.level);else if(ok&&endT>.7)begin(mode==="won"?G.level<LEVELS.length-1?G.level+1:-1:G.endless?-1:G.level);return}
  if(k==="r"){begin(G.endless?-1:G.level);return}if(paused){if(ok)resume();return}if(!live())return;
  if(kb===null&&(d||ok)){kb=Math.floor(GH/2)*GW+Math.floor(GW/2);while(!G.V[kb])kb=(kb+1)%G.V.length;return}
  if(d){var x=kb%GW,y=Math.floor(kb/GW);do{x+=d[0];y+=d[1]}while(x>=0&&y>=0&&x<GW&&y<GH&&!G.V[y*GW+x]&&first===null);if(x<0||y<0||x>=GW||y>=GH||!G.V[y*GW+x])return;var n=y*GW+x;if(first!==null){var f=first;if(near(f,n))swap(f,n);first=null}kb=n;idle=0;hint=null}
  else if(ok)choose(kb)});
function away(){down=null;press=null;pauseIt()}
addEventListener("blur",away);document.addEventListener("visibilitychange",function(){if(document.hidden)away()});
