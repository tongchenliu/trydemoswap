/* ---- one frame ---- */
function piece(o,x,y,al){
  var sq=o.sq,k=o.sc,kx=k*(1+sq*.55),ky=k*(1-sq*.6),r=R(),rot=o.rot||0,yy=y+sq*C*.16;if(o.s&&o.s<4&&!o.a)rot+=Math.sin(t*3+o.id)*.05;if(al!==undefined)g.globalAlpha=al;
  if(o.glow>0&&k>.4){g.save();g.globalAlpha=(al===undefined?1:al)*Math.min(.75,o.glow);ell(x,y,C*.52,C*.52,0,"#fffbe0");g.restore();if(al!==undefined)g.globalAlpha=al}
  if(o.n){put(spr("n"+o.n,C*1.35,function(){nut(o.n,r*1.06)}),x,yy,kx,rot,ky)}
  else if(o.b){var up=Math.sin(t*4+o.id)*1.2;put(spr("bao",C*1.5,function(){baobab(r*.98)}),x,yy+up,kx,rot,ky)}
  else if(o.s===4){var q=1+Math.sin(t*4+o.id)*.045;put(spr("hawk",C*1.5,function(){hawkSits(r*1.02)}),x,yy,kx*q,rot,ky*q)}
  else if(o.s===3){q=1+Math.sin(t*4+o.id)*.04;put(spr("e"+o.k,C*1.5,function(){egg(o.k,r*1.02)}),x,yy,kx*q,rot+Math.sin(t*6+o.id)*.05,ky*q)}
  else{put(fruitS(o.k),x,yy,kx,rot,ky);if(o.s){q=1+Math.sin(t*6+o.id)*.05;put(spr("b"+o.s,C*1.6,function(){band(o.s,r*.98)}),x,yy,kx*q,rot,ky*q)}
    if(o.c){var pk=G.pick,nx=pk[(pk.indexOf(o.k)+1)%pk.length];put(spr("c"+nx,C*1.35,function(){chameleon(JUICE[nx],r*.94)}),x+Math.sin(t*2+o.id)*.8,yy,kx,rot,ky)}
    if(o.v)put(spr("v"+o.v,C*1.4,function(){vines(o.v,r*1.08)}),x,yy,kx,rot,ky)}
  if(al!==undefined)g.globalAlpha=1}
function draw(){
  btn=[];if(!back||backM!==(mode==="menu"))paint();g.drawImage(back,0,0,W,H);var i,o,x,y,id,u,q,top=[];
  g.save();if(shake>.3)g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);if(punch>0){x=bx+C*GW/2;y=by+C*GH/2;u=1+.06*punch*punch;g.translate(x,y);g.scale(u,u);g.translate(-x,-y)}
  sway();if(mode==="menu"){g.restore();if(!hook.clean)menu();return}
  /* leaves and who hides below them */
  for(i=0;i<LV.length;i++)if(LV[i]){x=cx(i);y=cy(i);put(spr("l"+LV[i],C*1.4,function(){litter(LV[i],C)}),x,y,1)}
  for(i=0;i<LV.length;i++)if(YV[i]){x=cx(i);y=cy(i);var pk=Math.sin(t*1.1+i*2.1);u=Math.max(0,pk)*C*.1;[-1,1].forEach(function(s){var ex=x+s*C*.27,ey=y-C*.37-u;ell(ex,ey,C*.105,C*.13,s*.4,"#fffdf8");ell(ex,ey,C*.06,C*.08,s*.4,"#e3b9b6")});g.lineCap="round";for(q=0;q<4;q++){g.strokeStyle=q%2?"#f8f6f1":"#2c2a35";g.lineWidth=C*.11;var a0=Math.sin(t*2.2+i)*.2;g.beginPath();g.moveTo(x+C*(.3+.05*q),y+C*(.42-.1*q));g.lineTo(x+C*(.35+.05*q+a0*.1*q),y+C*(.32-.1*q));g.stroke()}}
  /* fruit: clipped above the board while it drops in */
  g.save();g.beginPath();g.rect(-20,by-C*.62,W+40,H+C);g.clip();
  if(first!==null&&mode==="play"){x=cx(first);y=cy(first);g.strokeStyle="#fff";g.lineWidth=4;round(x-C*.5,y-C*.5,C,C,C*.22);g.stroke();g.strokeStyle="#F4B526";g.lineWidth=2;g.stroke()}
  var hx={};if(hint&&mode==="play"&&!busy){u=Math.max(0,Math.sin(t*4.2));var ddx=hint.b%GW-hint.a%GW,ddy=Math.floor(hint.b/GW)-Math.floor(hint.a/GW);hx[cell[hint.a]]=[ddx*u*.16,ddy*u*.16];hx[cell[hint.b]]=[-ddx*u*.16,-ddy*u*.16];[hint.a,hint.b].forEach(function(i){g.globalAlpha=.35+.4*u;ell(cx(i),cy(i),C*.5,C*.5,0,"#fff8c8");g.globalAlpha=1})}
  for(id in vis){o=vis[id];var hh=hx[o.id];x=bx+(o.x+.5+(hh?hh[0]:0))*C;y=by+(o.y+.5+(hh?hh[1]:0))*C;if(o.a&&(o.a.k==="mix")){top.push([o,x,y]);continue}var yi=Math.round(o.y),al;if(o.a&&o.a.k==="fall"){if(o.y<-.6)al=Math.max(0,1+(o.y+.6)*1.4);else if(yi>=0&&yi<GH&&!G.V[yi*GW+Math.round(o.x)])al=.35;else al=undefined}else al=undefined;if(al!==undefined&&al<=0)continue;piece(o,x,y,al)}
  top.forEach(function(p){piece(p[0],p[1],p[2])});g.restore();
  ghosts.forEach(function(q){var u=q.l/(q.to?.14:.17),x=q.x,y=q.y;if(q.to){u=u*u;x+=(q.to[0]-x)*u;y+=(q.to[1]-y)*u;q.o.sc=1-u*.3;piece(q.o,x,y,1-u*.35)}else{q.o.sc=1+.5*u;q.o.glow=1-u;q.o.rot=q.r*u;piece(q.o,x,y,Math.max(0,1-u))}});
  rings.forEach(function(q){var u=1-Math.min(1,q.l);g.globalAlpha=Math.min(1,q.l);g.strokeStyle=q.c;g.lineWidth=8*Math.min(1,q.l);g.beginPath();g.arc(q.x,q.y,q.r*(.3+.7*Math.sqrt(u)),0,TAU);g.stroke()});g.globalAlpha=1;
  fxs.forEach(effect);
  bits.forEach(function(q){g.globalAlpha=Math.max(0,Math.min(1,q.l*2.6));if(q.k===2)leaf(q.x,q.y,q.r*3.4,q.r*1.2,q.a,q.c);else if(q.k===1){g.save();g.translate(q.x,q.y);g.rotate(q.a);g.fillStyle=q.c;g.beginPath();g.moveTo(-q.r*1.2,-q.r*.7);g.lineTo(q.r*1.2,-q.r*.4);g.lineTo(q.r*.3,q.r);g.closePath();g.fill();g.restore()}else ell(q.x,q.y,q.r,q.r,0,q.c)});g.globalAlpha=1;
  if(kb!==null&&live()&&!busy){x=cx(kb);y=cy(kb);g.strokeStyle="#1c2240";g.lineWidth=5;round(x-C*.5,y-C*.5,C,C,C*.22);g.stroke();g.strokeStyle="#7fe8ff";g.lineWidth=2.6;g.stroke()}
  if(hint&&hint.hand&&live()&&!busy){u=(t*.8)%1;var e=Math.min(1,u*1.7);e=e*e*(3-2*e);x=cx(hint.a)+(cx(hint.b)-cx(hint.a))*e;y=cy(hint.a)+(cy(hint.b)-cy(hint.a))*e;g.globalAlpha=u>.8?(1-u)*5:1;hand(x+4,y+6);g.globalAlpha=1}
  if(!hook.clean||hook.clean===2)signs();stage();
  flys.forEach(function(q){if(q.a<0)return;var u=q.a/q.d,e=u*u*(3-2*u),s=goalSpot(q.j),x=q.x+(s[0]-q.x)*e+Math.sin(u*Math.PI)*q.b*.5,y=q.y+(s[1]-q.y)*e-Math.sin(u*Math.PI)*70;if(q.z){g.save();g.translate(x,y);g.rotate(u*TAU);baby(C/62*(1+.5*Math.sin(u*Math.PI)),{lx:0,ly:-.4,open:1,t:t});g.restore()}else put(iconS(q.t,20),x,y,(C*.42/20)*(1.15-u*.35)+Math.sin(u*Math.PI)*.2,u*5)});
  g.restore();
  pops.forEach(function(q){var a=q.m-q.l,b=a<.12?.6+a*4.4:1.13-Math.min(.13,(a-.12)*1.2),w=q.px*q.s.length*.3+12;g.globalAlpha=Math.min(1,q.l*2.6);text(q.s,Math.max(w,Math.min(W-w,q.x)),Math.max(26,q.y-a*34),Math.round(q.px*b),"center",q.c,700,W-20)});g.globalAlpha=1;
  if(flash>0){g.fillStyle="rgba(255,250,225,"+flash+")";g.fillRect(0,0,W,H)}
  epicDraw();if(!hook.clean)hud()}
/* things that move by themselves in the scene */
function sway(){var i;if(theme===3)for(i=0;i<16;i++){var x=((i*97+Math.sin(t*.5+i)*30)%W+W)%W,y=H*.12+(i*71%(H*.8))+Math.sin(t*.8+i*2)*14,a=Math.max(0,Math.sin(t*1.8+i*1.7));ell(x,y,8,8,0,"rgba(226,255,150,"+a*.25+")");ell(x,y,2.2,2.2,0,"rgba(245,255,190,"+a+")")}
  else for(i=0;i<7;i++){y=((i*131+t*(16+i*3))%(H+40))-20;x=((i*89+Math.sin(t*.7+i*2)*36)%W+W)%W;leaf(x,y,11,4,t*1.1+i,theme===0?"rgba(214,255,190,.65)":theme===1?"rgba(255,226,160,.6)":"rgba(255,255,255,.5)")}}
function effect(f){
  var u=f.a/f.L,i,x=cx(f.i),y=cy(f.i),s;
  if(f.t==="run"){var len=(f.s===1?GW:GH)*C,m,far=f.a/.036*C+C*.4;g.save();g.translate(x,y);if(f.s===2)g.rotate(Math.PI/2);var x0=f.s===1?bx-x:by-y,x1=x0+len;g.globalAlpha=Math.max(0,1-Math.max(0,f.a-.3)/.25);for(m=-1;m<2;m+=2){var e=m<0?Math.max(x0-C*.6,-far):Math.min(x1+C*.6,far),n=Math.abs(e)/(C*.36);for(i=0;i<n;i++){g.fillStyle=i%2?"rgba(255,253,244,.8)":"rgba(44,42,53,.55)";var hh=C*.17*(1-u*.8);g.fillRect(m>0?i*C*.36:-(i+1)*C*.36,-hh,C*.36,hh*2)}}
    g.globalAlpha=1;for(m=-1;m<2;m+=2){e=m*far;if(e<x0-C*1.6||e>x1+C*1.6)continue;g.save();g.translate(e,C*.32);if(m<0)g.scale(-1,1);runner(C/50,t);g.restore()}g.restore()}
  else if(f.t==="egg"){var r=C*(f.r+.55);if(f.a<.13){s=1+f.a*7;g.globalAlpha=.9;ell(x,y,C*.6*s,C*.6*s,0,"rgba(255,246,216,.8)");g.globalAlpha=1}else{u=(f.a-.13)/(f.L-.13);g.save();g.translate(x,y);g.scale(1+.3*Math.max(0,1-u*7),1+.3*Math.max(0,1-u*7));g.globalAlpha=Math.max(0,1-u)*.9;ell(0,0,r*(.8+u*.3),r*(.8+u*.3),0,"rgba(255,236,180,.55)");foot(r*.86,"rgba(90,52,24,.85)");for(i=0;i<9;i++){var a=i*TAU/9+.2,q=r*(.7+u*.5);stroke([[Math.cos(a)*q*.7,Math.sin(a)*q*.7],[Math.cos(a+.1)*q*.86,Math.sin(a+.1)*q*.86],[Math.cos(a-.04)*q*1.1,Math.sin(a-.04)*q*1.1]],4*(1-u),"rgba(90,52,24,.8)")}g.restore();g.globalAlpha=1}}
  else if(f.t==="hawk"){var to=f.to,n=to.length,p=(f.a-.2)/.05,k=Math.max(0,Math.min(n-1,Math.floor(p))),v=p<0?[x,y]:n?[cx(to[k]),cy(to[k])]:[x,y];if(!f.p)f.p=[x,y-C];if(f.a>.2+n*.05)v=[W*.5+(f.p[0]<W/2?-W:W),by-C*4];var dx=v[0]-f.p[0],dy=v[1]-C*.6-f.p[1];f.p[0]+=dx*.2;f.p[1]+=dy*.2;f.r=(f.r||0)+(Math.max(-1,Math.min(1,dx/90))-(f.r||0))*.2;
    g.globalAlpha=.35;for(i=0;i<Math.min(n,Math.max(0,p));i++){var ag=f.a-.2-i*.05;if(ag<.35)stroke([[cx(to[i]),cy(to[i])],[f.p[0],f.p[1]]],3*(1-ag/.35),"#fff")}g.globalAlpha=.22;ell(f.p[0]+10,f.p[1]+C*1.3,C*1.1,C*.3,0,"#201020");g.globalAlpha=1;g.save();g.translate(f.p[0],f.p[1]);g.rotate(f.r*.9);hawkFlies(C/33,Math.sin(t*22));g.restore()}
  else if(f.t==="flock"){for(i=0;i<13;i++){var w=f.a*1.15-(i%5)*.09-Math.floor(i/5)*.12;x=bx-C*3+w*(C*GW+C*7);y=by+C*GH*(.02+.085*i)+Math.sin(w*5+i)*C*.4;g.globalAlpha=.2;ell(x+16,y+C*.9,C*.9,C*.22,0,"#201020");g.globalAlpha=1;g.save();g.translate(x,y);g.rotate(1.25+Math.sin(w*4+i)*.2);hawkFlies(C/(36+i%3*8),Math.sin(t*24+i));g.restore()}}
}
function hand(x,y){g.save();g.translate(x,y);g.rotate(-.35);g.scale(.72,.72);g.lineJoin="round";g.beginPath();g.moveTo(-8,4);g.lineTo(-8,40);g.quadraticCurveTo(-26,34,-28,46);g.quadraticCurveTo(-18,78,2,82);g.lineTo(22,82);g.quadraticCurveTo(38,74,36,44);g.quadraticCurveTo(30,34,8,34);g.lineTo(8,4);g.quadraticCurveTo(0,-8,-8,4);g.closePath();g.lineWidth=9;g.strokeStyle="#1c2240";g.stroke();g.fillStyle="#fffdf4";g.fill();g.restore()}
/* the lemur on its log, freed babies next to it */
function stage(){
  var k=seat[2],hop=me.jump>0?Math.abs(Math.sin(me.jump/.6*Math.PI*(me.jump>.6?2:1)))*30:me.joy>0?Math.abs(Math.sin(me.joy*8))*17:0,bored=mode==="play"&&!busy&&idle>16,few2=mode==="play"&&G.state==="go"&&!busy&&movesV<=3&&movesV>0;
  babies.slice(0,6).forEach(function(b,i){var side=i%2?1:-1,x=seat[0]+side*(44+Math.floor(i/2)*21)*k,h=b.a<.5?Math.sin(b.a/.5*Math.PI)*24:me.joy>0?Math.abs(Math.sin(me.joy*8+i))*12:0;g.save();g.translate(x,seat[1]-h);baby(k*.62,{lx:me.lx,ly:me.ly,open:me.joy>0||me.arms===1?.6:0,shut:(t+i)%4<.1?1:0,t:t+i});g.restore()});
  g.save();g.translate(seat[0],seat[1]-hop*k*.8);g.scale(k,k);
  lemur({t:t,lx:me.lx,ly:me.ly,arms:me.sad?3:me.arms||(few2?3:0),sq:me.sq+(hop>1?0:0),open:me.sad?.3:Math.max(me.open*.7,me.arms===1?.75:0),joy:me.arms===1,shut:me.shade?0:bored?(Math.sin(t*.8)>.2?2:0):me.arms===1&&me.joy>0?1:t%4.1<.12?1:0,sad:me.sad||few2,shade:me.shade,spin:me.spin,tilt:bored?.12:Math.sin(t*1.3)*.02,wide:few2||me.sad});g.restore()}
/* two boards: what to collect, and how many moves are left */
function signs(){
  var j,r=signL,q,s;for(j=0;j<goalsV.length;j++){q=goalsV[j];s=goalSpot(j);var k=1+q.hop*.35,left=q.n-q.c,fs=Math.min(s[2]*1.45,r[2]*.24);put(iconS(q.t,20),s[0],s[1],k*s[2]/20);if(left>0)flat(String(left),r[0]+r[2]*.7,s[1]+1,fs*k,"center","#4a2f1c",r[2]*.42);else{g.save();g.translate(r[0]+r[2]*.7,s[1]);g.scale(k,k);stroke([[-9,0],[-2.5,7],[10,-8]],6.5,"#2f8f3f");g.restore()}}
  r=signR;var low=mode==="play"&&movesV<=5&&G.state==="go",b=low?1+Math.max(0,Math.sin(t*6))*.08:1,ms=String(movesV);flat(ms,r[0]+r[2]/2,r[1]+r[3]*.43,Math.min(r[3]*.5,r[2]*.52)*b,"center",low?"#d6303a":"#4a2f1c",r[2]-14);flat(T.moves,r[0]+r[2]/2,r[1]+r[3]*.79,Math.min(16,r[3]*.17),"center","#8a6a4a",r[2]-12)}
function button(s,x,y,w,h,run,p,soft){var on=press&&press.x===x-w/2&&press.y===y-h/2?3:0;btn.push({x:x-w/2,y:y-h/2,w:w,h:h,run:run});g.fillStyle="rgba(30,14,40,.45)";round(x-w/2,y-h/2+5,w,h,h*.32);g.fill();y+=on;g.fillStyle=soft?"#fdf6e6":"#F4B526";round(x-w/2,y-h/2,w,h,h*.32);g.fill();g.fillStyle=soft?"rgba(255,255,255,.7)":"rgba(255,240,170,.55)";round(x-w/2+7,y-h/2+4,w-14,h*.2,h*.1);g.fill();flat(s,x,y+1,p||24,"center","#1c2240",w-20)}
function shade(a){g.fillStyle="rgba(28,14,42,"+a+")";g.fillRect(0,0,W,H)}
function icon(kind,x,y,run){btn.push({x:x-22,y:y-20,w:44,h:42,run:run});g.save();g.translate(x,y);g.lineCap=g.lineJoin="round";for(var i=0;i<2;i++){g.lineWidth=i?2.8:7;g.strokeStyle=i?"#fff":INK;g.fillStyle="#fff";g.beginPath();if(kind==="pause"){g.lineWidth=i?5:9.5;g.moveTo(-5,-8);g.lineTo(-5,8);g.moveTo(5,-8);g.lineTo(5,8);g.stroke()}else{g.moveTo(-11,-4);g.lineTo(-6,-4);g.lineTo(1,-10);g.lineTo(1,10);g.lineTo(-6,4);g.lineTo(-11,4);g.closePath();g.stroke();if(i)g.fill();g.beginPath();if(mute){g.moveTo(6,-5);g.lineTo(14,5);g.moveTo(14,-5);g.lineTo(6,5)}else{g.arc(2,0,7,-.8,.8);g.moveTo(11.4,-8.6);g.arc(2,0,12.7,-.75,.75)}g.stroke()}}g.restore()}
function starX(i){return(land?W*.5:W/2)+(i-1)*52}
function starY(){return endY+62}
var endY=0;
function stars(x,y,r,n,shown){for(var i=0;i<3;i++){var on=i<n,u=shown===undefined?1:Math.max(0,Math.min(1,(shown-i*.32)*4)),k=on&&u<1?.4+u*.9:1,yy=y-(i===1?r*.25:0);star(x+(i-1)*r*2.25,yy,r,"rgba(30,14,40,.4)","rgba(255,255,255,.35)");if(on&&u>0)star(x+(i-1)*r*2.25,yy,r*k,"#ffc928","#fff")}}
function hud(){
  var y,w;
  if(mode==="play"){
    var nm=G.endless?T.wave.replace("{n}",Math.max(1,G.wave-(line.some(function(p){return p.t==="wave"})?1:0))):T.level.replace("{n}",G.level+1);
    if(land){text(String(shownScore),signR[0]+signR[2]/2,signR[1]-46,30,"center","#fff",700,signR[2]+40);text(nm,signR[0]+signR[2]/2,signR[1]-18,16,"center","#ffe9b0",700,signR[2]+40)}
    else{text(nm,14,24,18,"left","#ffe9b0",700,W*.3);text(String(shownScore),W/2,24,25,"center","#fff",700,W*.34)}
    if(label&&!paused&&label.s){g.globalAlpha=Math.min(1,label.l*2.4);
      if(label.big)text(label.s,land?bx+C*GW/2:W/2,by+C*GH*.42,38+Math.sin(t*13)*1.5,"center","#ffe27a",700,W-30);
      else{var fs=17,lx=land?bx+C*GW/2:W/2,ly=land?H-19:Math.min(H-24,by+C*GH+44);g.font="700 "+fs+"px "+FONT;var tw=Math.min((land?C*GW+20:W-20),g.measureText(label.s).width+34);g.fillStyle="rgba(38,18,46,.82)";round(lx-tw/2,ly-19,tw,38,19);g.fill();flat(label.s,lx,ly+1,fs,"center","#fff6dc",tw-26)}g.globalAlpha=1}
    if(paused){shade(.55);y=H*.5;text(T.pause,W/2,y-116,36);button(T.go,W/2,y-46,226,60,resume,25);button(T.again,W/2,y+26,226,52,function(){begin(G.endless?-1:G.level)},21,true);button(T.menu,W/2,y+88,226,52,toMenu,21,true)}
    else icon("pause",W-66,24,pauseIt)}
  else{
    shade(Math.min(.5,endT*.8));stage();
    if(endT>.2){var won=mode==="won",last=won&&G.level===LEVELS.length-1,x=W/2,near1=0,u=Math.min(1,(endT-.2)*4),up=(1-u)*(1-u)*40;w=Math.min(270,W*.68);
      y=land?H*.5-132:Math.max(by+34,Math.min(H-330,by+C*GH*.2));endY=y;y-=up;text(won?last?T.all:T.win:T.lose,x,y,won?42:36,"center","#fff",700,land?W*.42:W-30);
      if(won){stars(x,y+62,23,G.stars,endT-.35);text(String(G.score),x,y+114,32,"center","#ffe27a");if(G.stars<3)text(T.far,x,y+143,16,"center","#fff4d6",600,land?W*.4:W-30)}
      else if(G.endless){text(T.wave.replace("{n}",G.wave),x,y+52,40,"center","#ffe27a",700,W-40);text(isBest?T.newBest:T.best.replace("{n}",save.best),x,y+90,20,"center",isBest?"#ffe27a":"#fff",700)}
      else{var lk=goalsV.filter(function(q){return q.c<q.n}),n=lk.length;near1=lk.reduce(function(a,q){return a+q.n-q.c},0)<=4;if(near1)text(T.near,x,y+38,20,"center","#ffe27a",700,W-30);lk.forEach(function(q,i){var gx=x+(i-(n-1)/2)*84;put(iconS(q.t,20),gx-16,y+76,.95);text("×"+(q.n-q.c),gx+6,y+77,22,"left","#fff",700)});text(T.easier,x,y+114,16,"center","#ffe9b0",600,W-30)}
      if(endT>.6){var yb=y+(won?G.stars<3?192:172:G.endless?146:162);
        if(won&&!last)button(T.next,x,yb,w,62,function(){begin(G.level+1)},26);else if(!won)button(T.again,x,yb,w,62,function(){begin(G.endless?-1:G.level)},26);else button(T.endless,x,yb,w,62,function(){begin(-1)},26);
        var can=!won&&!G.endless&&save.lose[G.level]>=3&&G.level<LEVELS.length-1,w2=w/2-6;
        if(won||can){button(won?T.re:T.skip,x-w2/2-6,yb+64,w2,46,won?function(){begin(G.level)}:function(){save.open=Math.max(save.open,G.level+2);keep();begin(G.level+1)},17,true);button(T.menu,x+w2/2+6,yb+64,w2,46,toMenu,17,true)}
        else button(T.menu,x,yb+64,w,46,toMenu,18,true)}}}
  icon("mute",W-26,24,flip)}
function menu(){
  for(var f=0;f<9;f++)put(fruitS(f%6),(f*.37%1*.94+.03)*W+Math.sin(t*.6+f)*14,((f*.31+t*(.03+f%4*.006))%1.2-.1)*H,1.15,t*(f%2?.35:-.35)+f);shade(.42);var n=LEVELS.length,cols=5,rows=4,cell,gx,gy,x,y,i,top=Math.min(save.open,n),fresh=save.open<2&&!save.st[0],go=fresh?T.start:T.start+" · "+T.level.replace("{n}",top);
  if(!land){x=W/2;y=Math.max(60,H*.095);cell=Math.min(62,(W-30)/5,(H-y-240)/4.1);var k=Math.min(1.25,(H-y-240-cell*4)/110);text(T.name,x,y,Math.min(56,W*.135),"center","#fff",700,W-24);text(T.how,x,y+46,20,"center","#ffe27a",700,W-24);text(T.rule,x,y+73,16,"center","#fff",600,W-24);var by1=y+(k>.55?84+104*k+26:122);if(k>.55){g.save();g.translate(x,by1-38);g.scale(k,k);lemur({t:t,lx:Math.sin(t*.7)*.7,ly:.2,arms:Math.sin(t*.9)>.6?1:0,joy:Math.sin(t*.9)>.6,open:Math.sin(t*.9)>.6?.7:0,shut:t%4.1<.12?1:0});g.restore()}
    button(go,x,by1,Math.min(300,W*.78),62,function(){begin(top-1)},24);button(T.endless+(save.best?" · "+T.best.replace("{n}",save.best):""),x,by1+66,Math.min(300,W*.78),48,function(){begin(-1)},18,true);gx=x-cell*2;gy=by1+66+34+cell*.55+Math.max(0,Math.min(20,(H-by1-110-cell*4)*.3))}
  else{x=W*.27;y=H*.5-Math.min(100,H*.27);cell=Math.min(74,W*.088,H*.2);var tw=W*.46,kk=Math.min(1.1,(y-30)/104);if(kk>.7){g.save();g.translate(x,y-34);g.scale(kk,kk);lemur({t:t,lx:Math.sin(t*.7)*.7,ly:.1,arms:Math.sin(t*.9)>.6?1:0,joy:Math.sin(t*.9)>.6,open:Math.sin(t*.9)>.6?.7:0,shut:t%4.1<.12?1:0});g.restore()}text(T.name,x,y+6,Math.min(56,W*.06),"center","#fff",700,tw);text(T.how,x,y+50,19,"center","#ffe27a",700,tw);text(T.rule,x,y+75,15,"center","#fff",600,tw);button(go,x,y+130,Math.min(280,tw-20),58,function(){begin(top-1)},22);button(T.endless+(save.best?" · "+T.best.replace("{n}",save.best):""),x,y+195,Math.min(280,tw-20),48,function(){begin(-1)},17,true);gx=W*.74-cell*2;gy=H*.5-cell*1.5}
  for(i=0;i<n;i++)(function(i){var x=gx+(i%cols)*cell,yy=gy+Math.floor(i/cols)*cell,on=i<save.open,r=cell*.42;if(on)btn.push({x:x-cell/2,y:yy-cell/2,w:cell,h:cell,run:function(){begin(i)}});g.globalAlpha=on?1:.55;ell(x,yy+3,r,r,0,"rgba(30,14,40,.5)");ell(x,yy,r,r,0,on?i===top-1&&!save.st[i]?"#F4B526":"#fdf6e6":"#d8d2dc");flat(String(i+1),x,yy-(save.st[i]?cell*.07:0),Math.round(cell*.36),"center","#1c2240");if(save.st[i])for(var j=0;j<3;j++)star(x+(j-1)*cell*.19,yy+cell*.21,cell*.085,j<save.st[i]?"#ef9a00":"#d9d3c4");g.globalAlpha=1})(i);
  icon("mute",W-26,24,flip)}

/* ---- run ---- */
var last=0,hook={clean:false};
function frame(d){if(paused)return;if(stop>0){stop-=d;d*=.08}while(d>0){step(Math.min(d,1/60));d-=1/60}}
function loop(n){var d=last?Math.min(.05,(n-last)/1000):0;last=n;if(!hook.hold){frame(d);draw()}bgm(ac,"ballad",mute?0:paused?.14:.38);requestAnimationFrame(loop)}
document.title=T.name;cv.setAttribute("aria-label",T.name+": "+T.how);
hook.state=function(){return{mode:mode,paused:paused,G:G,save:save,btn:btn,label:label,endT:endT,mute:mute,W:W,H:H,ui:ui,C:C,bx:bx,by:by,land:land,busy:busy,note:note,epic:epic,goals:goalsV,moves:movesV,score:scoreV,hint:hint,first:first,line:line.length,vis:Object.keys(vis).length,flys:flys.length,bits:bits.length}};
hook.begin=begin;hook.menu=toMenu;hook.swap=swap;hook.best=best;hook.px=function(i){return[cx(i)*ui,cy(i)*ui]};hook.tick=function(d){for(var n=Math.round(d*60);n-->0;)frame(1/60)};hook.draw=draw;hook.sync=function(){vis={};cell=[];sync()};hook.set=function(o){if("theme"in o){theme=o.theme;back=null}if(o.said)save.said=o.said;if("shadeT"in o)me.shadeT=o.shadeT};
window.lemurmatch=hook;size();toMenu();requestAnimationFrame(loop);
