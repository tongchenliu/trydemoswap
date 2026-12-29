/* ---- drawing ---- */
var INK2="#2b2230",CREAM="#fff8e6",RED="#c8372b";
function ell(x,y,a,b,r,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r||0,0,TAU);g.fill()}
function text(s,x,y,p,al,col,wt,max,line,font){font=font||FONT;g.font=(wt||800)+" "+Math.round(p)+"px "+font;if(max){var m=g.measureText(s).width;if(m>max){p=p*max/m;g.font=(wt||800)+" "+Math.floor(p)+"px "+font}}g.textAlign=al||"center";g.textBaseline="middle";g.lineJoin="round";if(line!==0){g.lineWidth=Math.max(4,p*.2);g.strokeStyle=line||"rgba(255,250,234,.92)";g.strokeText(s,x,y)}g.fillStyle=col||INK2;g.fillText(s,x,y)}
function round(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function board(w,h){var c=document.createElement("canvas");c.width=Math.max(2,Math.ceil(w));c.height=Math.max(2,Math.ceil(h));return c}
var EXT={orange:1.22,banana:1.16,pear:1.32,fig:1.18,star:1.14,pine:1.46,dragon:1.4,ice:1.12,pome:1.28,seed:1.18,nest:1.2,tenrec:1.2,bao:1.4}; /* how far each picture reaches */
function skin(k){var s=sprites[k];if(s)return s;var R=KIND[k].r*(k==="bao"&&W>H?.86:1),e=EXT[k]||1.12,n=e*R*px,c=board(n*2,n*2),p=c.getContext("2d");p.translate(n,n);p.scale(R*px,R*px);skinOf(p,k);return sprites[k]={c:c,h:e}}
function inner(k){var s=faces[k];if(s)return s;var n=KIND[k].r*px*(k==="bao"?.5:.95),c=board(n*2,n*2),p=c.getContext("2d");p.translate(n,n);p.scale(n*.99,n*.99);faceOf(p,k);return faces[k]=c}
function put(k,r){var s=skin(k),n=s.h*r;g.drawImage(s.c,-n,-n,n*2,n*2)}
/* the skin on one side of the cut, drawn once: clipping it again in every frame would be slow */
function pared(k,c,side){var s=skin(k),w=s.c.width,R=w/2/s.h,top=side>0?Math.floor(c.d*R):-w/2,end=side>0?w/2:Math.ceil(c.d*R),b=board(w,end-top),p=b.getContext("2d");p.translate(w/2,-top);p.beginPath();p.rect(-w,side>0?c.d*R:-w,w*2,w);if(side<0){p.beginPath();p.rect(-w,c.d*R-w*2,w*2,w*2)}p.clip();p.rotate(-c.a);p.drawImage(s.c,-w/2,-w/2);return{c:b,h:s.h,t:top/R,b:(end-top)/R}}
/* half a fruit: its skin on one side of the cut, and the cut face opening towards you */
function half(o){
  g.save();g.translate(o.x,o.y);g.rotate(o.a);if(!o.c){put(o.k,o.r);g.restore();return}
  var c=o.c,r=o.r,d=c.d*r;var h=o.img||(o.img=pared(o.k,c,o.s));g.rotate(c.a);g.drawImage(h.c,-h.h*r,h.t*r,h.h*2*r,h.b*r);var F=inner(o.k),th=KIND[o.k].th;for(var i=0;i<c.f.length;i++){var f=c.f[i],b=Math.min(f[1],th)*o.open;g.drawImage(F,(f[0]-f[1])*r,d-b*r,f[1]*2*r,b*2*r)}g.restore()}
function fruit(o){
  var k=KIND[o.k];g.save();g.translate(o.x,o.y);
  if(k.special&&o.k!=="bao"){var q=.5+.5*Math.sin(rt*7);g.save();g.rotate(rt*.9);g.strokeStyle=o.k==="ice"?"#dff6ff":"#ffd84a";g.lineWidth=5;g.globalAlpha=.55+.4*q;for(var i=0;i<8;i++){g.rotate(TAU/8);g.beginPath();g.moveTo(o.r*1.32,0);g.lineTo(o.r*(1.5+.12*q),0);g.stroke()}g.restore();g.globalAlpha=1}
  if(k.bad){g.globalAlpha=.4+.3*Math.sin(rt*9);g.strokeStyle="#d3271c";g.lineWidth=7;g.beginPath();g.arc(0,0,o.r*1.28,0,TAU);g.stroke();g.globalAlpha=1}
  var s=1+(o.sq||0)*.09;g.rotate(o.a);g.scale(s,2-s);put(o.k,o.r);
  if(o.cuts)o.cuts.forEach(function(c){g.save();g.rotate(c.a);c.f.forEach(function(f){var L=f[1]*o.r*.92;g.beginPath();g.moveTo((f[0]*o.r)-L,c.d*o.r);g.quadraticCurveTo(f[0]*o.r,c.d*o.r-15,f[0]*o.r+L,c.d*o.r);g.quadraticCurveTo(f[0]*o.r,c.d*o.r+15,f[0]*o.r-L,c.d*o.r);g.fillStyle="#fff6df";g.fill();g.lineWidth=3;g.strokeStyle="#5b4a2a";g.stroke()});g.restore()});
  g.restore();
  if(o.k==="nest"){for(i=0;i<3;i++)wasp(o.x+Math.cos(rt*5+i*2.1)*o.r*1.15,o.y+Math.sin(rt*6.3+i*2.1)*o.r*.95,.75,Math.cos(rt*5+i*2.1)>0?1:-1)}
  if(o.tip&&T[o.tip]&&o.y<H-40){var y=o.y-o.r-44+Math.sin(rt*6)*5;text(T[o.tip],o.x,y,k.bad?42:46,"center",k.bad?RED:INK2,900,W-40);if(!k.bad&&!seenCut())hint(o)}}
function seenCut(){return cuts>0&&wave<2}
function hint(o){var u=(rt*1.1)%1,L=o.tip==="try3"?Math.min(FW*.44,330):190,x=o.x-L+u*2*L;g.save();g.globalAlpha=.85;g.strokeStyle=CREAM;g.lineWidth=12;g.lineCap="round";g.setLineDash([2,24]);g.beginPath();g.moveTo(o.x-L,o.y);g.lineTo(o.x+L,o.y);g.stroke();g.setLineDash([]);g.globalAlpha=Math.sin(u*Math.PI);ell(x,o.y,22,22,0,"rgba(255,255,255,.55)");ell(x,o.y,13,13,0,"#fff");g.restore()}
function wasp(x,y,s,d){g.save();g.translate(x,y);g.scale(s*d,s);var f=Math.sin(rt*60);ell(-2,-12,6,12+f*3,-.5,"rgba(255,255,255,.8)");ell(6,-12,6,12-f*3,.4,"rgba(255,255,255,.8)");ell(0,0,17,11,0,DARK);ell(0,0,14,8.4,0,"#ffc62e");g.fillStyle=DARK;g.fillRect(-6,-8,4,16);g.fillRect(2,-7.6,4,15);ell(12,-1,6,6,0,DARK);ell(14,-3,1.9,1.9,0,"#fff");g.restore()}
/* ---- the tail as a blade ---- */
function hues(n){return n<3?["#ffffff","#fff3cf"]:n<5?["#ffffff","#8fe3ff"]:n<6?["#fff6d0","#ffd23a"]:n<8?["#fff0c8","#ff8a2a"]:n<10?["#ffe3dc","#ff3f3a"]:["#ffffff","hsl("+Math.round(rt*420%360)+",95%,62%)"]}
function curve(p){if(p.length<3)return p;var a=[],i,k;for(i=0;i<p.length-1;i++){var A=p[Math.max(0,i-1)],B=p[i],C=p[i+1],D=p[Math.min(p.length-1,i+2)],n=Math.max(1,Math.min(5,Math.round(28/p.length)+1));for(k=0;k<n;k++){var u=k/n,v=u*u,w=v*u;a.push([.5*(2*B[0]+(C[0]-A[0])*u+(2*A[0]-5*B[0]+4*C[0]-D[0])*v+(3*B[0]-A[0]-3*C[0]+D[0])*w),.5*(2*B[1]+(C[1]-A[1])*u+(2*A[1]-5*B[1]+4*C[1]-D[1])*v+(3*B[1]-A[1]-3*C[1]+D[1])*w)])}}a.push(p[p.length-1]);return a}
function strip(q,wd,f0,f1){/* a ribbon through the points; wd(u) is half its width */
  var n=q.length,L=[],R=[],i;for(i=0;i<n;i++){var a=q[Math.max(0,i-1)],b=q[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,w=wd(i/(n-1));L.push([q[i][0]-dy/d*w,q[i][1]+dx/d*w]);R.push([q[i][0]+dy/d*w,q[i][1]-dx/d*w])}
  g.beginPath();var s=f0||0,e=f1===undefined?n-1:f1;for(i=s;i<=e;i++)i>s?g.lineTo(L[i][0],L[i][1]):g.moveTo(L[i][0],L[i][1]);for(i=e;i>=s;i--)g.lineTo(R[i][0],R[i][1]);g.closePath();return[L,R]}
function rings2(q,wd,step,off){var n=q.length,s=off||0,i,on=0;for(i=0;i<n-1;i++){var j=i;while(j<n-1&&Math.floor(s/step)%2===on%2){s+=Math.hypot(q[j+1][0]-q[j][0],q[j+1][1]-q[j][1]);j++}if(j===i)j=i+1;g.fillStyle=on%2?"#fdf3e2":"#35303b";strip(q,wd,i,j);g.fill();i=j-1;on=Math.floor(s/step)%2}return s}
function whip(h){ /* from the lemur's back to where the stroke began */
  var p=h.p;if(p.length<2||!h.on&&rt-p[p.length-1][2]>.12)return;var k=lemurH()/235,x0=W/2+me.lean*60,y0=H-34*k-14,A=p[0],mx=(x0+A[0])/2,my=(y0+A[1])/2,dx=A[0]-x0,dy=A[1]-y0,s=dx>0?1:-1,q=[],n=22,i,cx=mx+s*Math.abs(dy)*.22,cy=my+Math.abs(dx)*.16;for(i=0;i<=n;i++){var u=i/n,v=1-u;q.push([v*v*x0+2*v*u*cx+u*u*A[0],v*v*y0+2*v*u*cy+u*u*A[1]])}
  var w=function(u){return 15*k*(1-u*.45)},o=function(u){return w(u)+4.5};g.fillStyle=INK2;strip(q,o);g.fill();rings2(q,w,34)}
function blade(h){
  var p=h.p;if(p.length<2)return;var q=curve(p),c=hues(rt-comboAt<.5?combo:0),nb=numbed(),big=1+Math.min(rt-comboAt<.5?combo:0,10)*.05,fade=Math.min(1,(.16-(rt-p[p.length-1][2]))/.1);if(fade<=0)return;
  var w=function(u){return big*20*Math.pow(Math.sin(Math.PI*Math.min(1,.07+u*.93)),.7)*(u>.8?1-(u-.8)*2.6:1)*(.35+.65*u)};g.globalAlpha=fade*(nb?.5:1);
  if(!nb){g.globalAlpha=fade*.38;g.fillStyle=c[1];strip(q,function(u){return w(u)*2.5});g.fill();g.globalAlpha=fade*.7;g.fillStyle=c[0];strip(q,function(u){return w(u)*1.65});g.fill();g.globalAlpha=fade}
  g.fillStyle=INK2;strip(q,function(u){return w(u)*1.22+1.5});g.fill();rings2(q,w,30,12);
  if(!nb){g.fillStyle="#fff";var n=q.length,i,E=strip(q,w);g.beginPath();for(i=Math.floor(n*.2);i<n;i++)g.lineTo(E[0][i][0],E[0][i][1]);for(i=n-1;i>=Math.floor(n*.2);i--){g.lineTo(E[0][i][0]*.72+q[i][0]*.28,E[0][i][1]*.72+q[i][1]*.28)}g.fill();var z=p[p.length-1];g.globalAlpha=fade*.9;ell(z[0],z[1],9*big,9*big,0,"#fff")}
  g.globalAlpha=1}
/* ---- the swordsman ---- */
function wear(n){if(n!=="band")return;var f=Math.sin(K.t*6)*5,s=me.lean>0?-1:1,i;for(i=0;i<2;i++)part(function(c){var y=-34+i*7;c.moveTo(s*55,y);c.quadraticCurveTo(s*82,y-16+f*(i?1:-1)-Math.abs(me.lean)*40,s*(104+i*8),y+8+i*16+f*2-Math.abs(me.lean)*70);c.lineTo(s*(96+i*8),y+24+i*16+f*2-Math.abs(me.lean)*70);c.quadraticCurveTo(s*78,y+6+f*(i?1:-1),s*55,y+12);c.closePath()},i?"#a82a22":"#d63a2f",4);
  part(function(c){c.moveTo(-60,-25);c.quadraticCurveTo(-34,-52,0,-52);c.quadraticCurveTo(34,-52,60,-25);c.lineTo(60,-39);c.quadraticCurveTo(36,-68,0,-68);c.quadraticCurveTo(-36,-68,-60,-39);c.closePath()},"#e0443a",4);part(function(c){c.ellipse(s*58,-31,9,10,0,0,TAU)},"#c5352b",4)}
var POSE=pose();
function hero(){
  var k=lemurH()/235,q=me,on=false,s=(q.bx||W/2)>W/2?1:-1,id;for(id in hands){var h=hands[id];if(h.p.length>1&&(h.on||rt-h.p[h.p.length-1][2]<.12))on=true}
  var o=Object.assign(POSE,{lx:q.lx,ly:q.ly,blink:q.blink,eyes:"open",mouth:"smile",open:0,brow:0,ear:0,blush:0,tilt:q.lean*.35,lean:q.lean,sq:0,hx:q.lean*20,hy:0,sit:0,noTail:on,aL:null,aR:null,wag:mode==="play"?1.2:.7,side:-1,grow:1});
  if(q.dizzy>0){o.eyes="dizzy";o.mouth="o";o.open=.5;o.aL=[-56,-186];o.aR=[56,-186];o.hx=Math.sin(rt*14)*4}
  else if(q.sad>0){o.eyes="sad";o.mouth="sad";o.ear=1;o.hy=4}
  else if(q.wow>0){o.eyes="wow";o.open=.9;o.blush=1;o.sq=-.05-.05*Math.abs(Math.sin(rt*16));o.aL=[-88,-178];o.aR=[88,-178]}
  else if(q.happy>0){o.eyes=on?"open":"happy";o.open=.6;o.blush=.8;if(on)o.brow=.7}
  else if(on)o.brow=.8;
  if(on&&!o.aL){if(s>0)o.aR=[78,-128];else o.aL=[-78,-128]}
  if(mode==="over"&&rt-overAt>.7){o.eyes=score>=20?"happy":"sleepy";o.open=score>=20?.45:0;o.blush=.7}
  ell(W/2,H-10,104*k,24*k,0,"rgba(43,34,48,.28)");ell(W/2,H-16,96*k,23*k,0,INK2);ell(W/2,H-19,91*k,19*k,0,"#c9a86a");g.strokeStyle="rgba(110,76,34,.7)";g.lineWidth=2.4;for(var i=1;i<4;i++){g.beginPath();g.ellipse(W/2,H-19,91*k*i/4,19*k*i/4,0,0,TAU);g.stroke()}
  g.save();g.translate(W/2,H-16);g.scale(k,k);lemur(SKINS.ring,o,{face:"band"});g.restore()}
/* ---- a stroke of the brush behind the big words ---- */
function brushStroke(){if(stroke)return stroke;var w=1000*Math.min(px,1.4),h=w*.24,c=board(w,h),p=c.getContext("2d"),i,s=9,r=function(){s=(s*16807)%2147483647;return s/2147483647};p.lineCap="round";for(i=0;i<120;i++){var y=h*(.1+.8*i/119),e=Math.abs(i/119-.5)*2,a=w*(.015+.05*r()+.05*e*e),b=w*(.985-.13*r()*(.35+e)-.03*e);p.globalAlpha=.55+.45*r();p.strokeStyle="#1d1622";p.lineWidth=h*(.012+.012*r());p.beginPath();p.moveTo(a,y+h*.05);p.bezierCurveTo(w*.3,y-h*.06,w*.66,y+h*.05,b,y-h*.03);p.stroke()}p.globalAlpha=1;p.globalCompositeOperation="destination-out";for(i=0;i<26;i++){y=h*r();a=w*(.55+.4*r());p.lineWidth=h*.006+r()*h*.008;p.globalAlpha=.8;p.beginPath();p.moveTo(a,y);p.lineTo(a+w*(.06+.2*r()),y-h*.03);p.stroke()}return stroke=c}
function epicDraw(){
  if(!epic||mode==="title")return;var e=epic,n=e.n,c=hues(n),al=Math.min(1,(e.L-e.a)*4),up=H>W,y=H*(e.low?up?.6:.71:up?.2:.17),bw=up?W*.98:Math.min(W*.52,700),bh=bw*(n<6?.2:.235),open=Math.min(1,e.a/.11),slam=1+Math.pow(Math.max(0,1-e.a/.15),2)*1.5,i;if(al<=0)return;
  if(n>5&&e.a<.6){g.globalAlpha=al*(1-e.a/.6)*.5;g.fillStyle="#1d1622";for(i=0;i<20;i++){var a=i*TAU/20+Math.sin(i*7)*.13,R=Math.hypot(W,H)*.56,r=R*(.6+.15*Math.sin(i*5+Math.floor(rt*24)));g.beginPath();g.moveTo(W/2+Math.cos(a)*r,H/2+Math.sin(a)*r);g.lineTo(W/2+Math.cos(a-.02)*R,H/2+Math.sin(a-.02)*R);g.lineTo(W/2+Math.cos(a+.02)*R,H/2+Math.sin(a+.02)*R);g.fill()}}
  g.globalAlpha=al*(up?.94:.86);g.save();g.translate(W*(up||e.low?.5:.43),y);g.rotate(-.045);var b=brushStroke();g.drawImage(b,0,0,b.width*open,b.height,-bw/2,-bh/2,bw*open,bh);
  g.globalAlpha=al*Math.min(1,e.a/.04+.2);g.scale(slam,slam);var p=Math.min(n<5?74:n<8?92:104,bw*(n<6?.125:.145));g.font="900 "+Math.round(p)+"px "+BRUSH;var m=g.measureText(e.s).width,k=m>bw*.8?bw*.8/m:1;g.scale(k,k);g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";g.strokeStyle="#1d1622";g.lineWidth=p*.2;g.strokeText(e.s,0,2);var f=g.createLinearGradient(0,-p*.5,0,p*.5);f.addColorStop(0,"#fffdf2");f.addColorStop(.4,c[0]);f.addColorStop(1,n<4?"#ffd98a":c[1]);g.fillStyle=f;g.fillText(e.s,0,2);
  /* the count, on a red seal */
  var z=p*.36;g.translate(m/2+z*.9,-p*.52);g.rotate(.12);g.fillStyle=RED;round(-z,-z,z*2,z*2,z*.28);g.fill();g.strokeStyle="#ffe9d8";g.lineWidth=z*.09;round(-z*.82,-z*.82,z*1.64,z*1.64,z*.2);g.stroke();g.font="900 "+Math.round(z*(n>9?1:1.25))+"px "+FONT;g.fillStyle="#fff6e8";g.fillText(n,0,z*.06);g.restore();g.globalAlpha=1}
function icon(k,x,y,run){btn.push({x:x-42,y:y-42,w:84,h:84,run:run,id:k});ell(x,y,30,30,0,"rgba(255,250,234,.82)");g.strokeStyle=g.fillStyle=INK2;g.lineWidth=4;g.lineCap=g.lineJoin="round";if(k==="pause"){g.fillRect(x-10,y-12,7,24);g.fillRect(x+3,y-12,7,24)}else if(k==="play"){g.beginPath();g.moveTo(x-7,y-13);g.lineTo(x+13,y);g.lineTo(x-7,y+13);g.fill()}else{g.beginPath();g.moveTo(x-15,y-6);g.lineTo(x-9,y-6);g.lineTo(x,y-14);g.lineTo(x,y+14);g.lineTo(x-9,y+6);g.lineTo(x-15,y+6);g.closePath();g.fill();g.beginPath();if(mute){g.moveTo(6,-7+y+0);g.moveTo(x+6,y-7);g.lineTo(x+18,y+7);g.moveTo(x+18,y-7);g.lineTo(x+6,y+7)}else{g.arc(x+1,y,10,-.8,.8);g.moveTo(x+13,y-12);g.arc(x+1,y,17,-.78,.78)}g.stroke()}}
function button(s,u,x,y,w,h,run,main,id){btn.push({x:x-w/2,y:y-h/2,w:w,h:h,run:run,id:id});g.fillStyle="rgba(43,34,48,.32)";round(x-w/2+3,y-h/2+8,w,h,16);g.fill();g.fillStyle=main?RED:CREAM;round(x-w/2,y-h/2,w,h,16);g.fill();g.lineWidth=3.5;g.strokeStyle=main?"rgba(255,232,214,.75)":"rgba(43,34,48,.6)";round(x-w/2+7,y-h/2+7,w-14,h-14,11);g.stroke();var c=main?"#fff6e8":INK2;text(s,x,y-(u?h*.13:-1),h*(u?.36:.42),"center",c,900,w-34,0);if(u)text(u,x,y+h*.25,h*.2,"center",main?"#ffe1d2":"#6a5b66",600,w-34,0)}
function seal(x,y,r,lost){g.save();g.translate(x,y);g.rotate(-.08);if(lost){g.globalAlpha=.35;g.strokeStyle=INK2;g.lineWidth=3.5;round(-r,-r,r*2,r*2,r*.3);g.stroke();g.globalAlpha=.9;g.lineWidth=5;g.lineCap="round";g.beginPath();g.moveTo(-r*.7,-r*.7);g.lineTo(r*.7,r*.7);g.moveTo(r*.7,-r*.7);g.lineTo(-r*.7,r*.7);g.stroke()}else{g.fillStyle=RED;round(-r,-r,r*2,r*2,r*.3);g.fill();g.fillStyle="#fff1e2";g.beginPath();g.moveTo(0,r*.6);g.bezierCurveTo(-r*1.05,-r*.08,-r*.5,-r*.8,0,-r*.28);g.bezierCurveTo(r*.5,-r*.8,r*1.05,-r*.08,0,r*.6);g.fill()}g.restore()}
function bigSeal(x,y,r,u){g.save();g.translate(x,y);g.rotate(.14);g.scale(u,u);g.globalAlpha*=.92;g.fillStyle=RED;round(-r,-r,r*2,r*2,r*.16);g.fill();g.strokeStyle="#ffeede";g.lineWidth=r*.06;round(-r*.86,-r*.86,r*1.72,r*1.72,r*.1);g.stroke();var a=zh?["狐","猴","之","印"]:["L","E","M","R"];g.font="900 "+Math.round(r*.76)+"px "+BRUSH;g.textAlign="center";g.textBaseline="middle";g.fillStyle="#fff1e2";[[.4,-.4],[.4,.42],[-.4,-.4],[-.4,.42]].forEach(function(q,i){if(zh)g.fillText(a[i],q[0]*r,q[1]*r);});if(!zh){g.font="900 "+Math.round(r*.5)+"px "+FONT;g.fillText("LEMUR",0,-r*.26,r*1.5);g.fillText("SEAL",0,r*.34,r*1.5)}g.restore()}
function incense(){var x0=H>W?W*.3:W*.32,x1=H>W?W*.66:W*.68,y=H>W?62:46,u=left/60,x=x0+(x1-x0)*u,i;g.lineCap="round";g.strokeStyle="rgba(43,34,48,.22)";g.lineWidth=5;g.beginPath();g.moveTo(x,y);g.lineTo(x1,y);g.stroke();g.strokeStyle=INK2;g.lineWidth=15;g.beginPath();g.moveTo(x0,y);g.lineTo(x,y);g.stroke();g.strokeStyle="#b5653a";g.lineWidth=9;g.stroke();var q=.6+.4*Math.sin(rt*8);ell(x,y,17,17,0,"rgba(255,120,40,"+.35*q+")");ell(x,y,9,9,0,"#ff6a2a");ell(x,y,4.5,4.5,0,"#ffe9a8");g.strokeStyle="rgba(90,80,96,.4)";g.lineWidth=4;g.beginPath();for(i=0;i<14;i++){var yy=y-10-i*4.4,xx=x+Math.sin(rt*2.4+i*.42)*i*1.1;i?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.stroke();text(String(Math.ceil(left)),x1+46,y+1,left<10?58:46,"center",left<10?RED:INK2,900)}
function hud(){
  btn=[];var up=H>W,i,y;
  if(mode==="play"){
    text(String(score),30,66,80,"left",INK2,900,0,0,FONT);if(best[kind])text(T.best+" "+best[kind],32,122,26,"left","#5d4f5c",700,0,0);
    if(kind==="a")for(i=0;i<3;i++)seal(W-(up?250:270)+i*0-(2-i)*56+(up?28:28),52,21,i<3-lives);else incense();
    icon(mute?"mute":"sound",W-50,52,flip);if(!paused)icon("pause",W-124,52,function(){pause(true)});
    if(streak>=10&&kind==="a")text((zh?"连切 ":"Streak ")+streak,32,best[kind]?158:124,28,"left",RED,800,0,0)}
  else icon(mute?"mute":"sound",W-50,52,flip);
  if(note&&!epic&&mode==="play"){var k=Math.min(1,note.l*3);g.globalAlpha=k;text(note.s,W/2,H*(up?.2:.24),up?60:58,"center",INK2,900,W-50,undefined,BRUSH);if(note.u)text(note.u,W/2,H*(up?.2:.24)+58,38,"center",RED,900,W-50);g.globalAlpha=1}
  if(mode==="title"){y=up?H*.105:82;text(T.name,W/2,y,up?124:104,"center",INK2,900,W-50,"rgba(255,250,234,.9)",BRUSH);text(T.sub,W/2,y+(up?96:76),up?37:32,"center",RED,800,W-60);
    var bw=up?Math.min(520,W-90):Math.min(400,W*.3),bh=up?126:112,x1=up?W/2:W*.2,x2=up?W/2:W*.8,y1=up?H*.635:H*.72,y2=up?y1+bh+26:y1;button(T.a,T.ah+(best.a?"   "+T.best+" "+best.a:""),x1,y1,bw,bh,function(){start("a")},true,"a");button(T.b,T.bh+(best.b?"   "+T.best+" "+best.b:""),x2,y2,bw,bh,function(){start("b")},false,"b");text(T.how,W/2,up?y2+bh*.5+40:y+120,28,"center","#4d4150",700,W-50)}
  else if(mode==="over"){var a=rt-overAt;if(a>.45){g.globalAlpha=Math.min(1,(a-.45)*4);y=up?H*.17:H*.2;g.fillStyle="rgba(255,250,234,.62)";round(W/2-Math.min(330,W*.46),y-(up?120:96),Math.min(660,W*.92),up?560:372,30);g.fill();text(kind==="a"?T.over:T.time,W/2,y-(up?64:58),up?50:42,"center","#5d4f5c",900,W*.6,0,BRUSH);text(String(score),W/2,y+(up?46:28),up?170:130,"center",INK2,900,up?W*.6:380,0);
      text((isBest?T.isBest:T.best+" "+best[kind]),W/2,y+(up?152:108),up?38:32,"center",isBest?RED:"#5d4f5c",900,0,0);text(T.cuts.replace("{n}",cuts),W/2,y+(up?212:150),up?36:30,"center",INK2,800,W*.8,0);if(top>2){var i2=Math.min(top,10);text(T.top+T.epic[i2]+(top>10?" ×"+top:""),W/2,y+(up?264:188),up?36:28,"center",INK2,800,W*.84,0)}text(T.rank[rank()],W/2,y+(up?346:240),up?74:48,"center",RED,900,W*.7,0,BRUSH);
      if(stamped){var u=Math.min(1,(rt-stampAt)/.13);bigSeal(W/2+Math.min(up?262:270,W*.375),y+(up?-28:14),up?66:56,1+(1-u)*1.6)}
      if(a>1){bw=up?Math.min(440,W-120):300;y=up?H*.17+500:H*.2+278+44;button(T.again,"",up?W/2:W*.2,up?y+30:H*.7,bw,up?104:92,function(){start(kind)},true,"again");button(T.home,"",up?W/2:W*.8,up?y+150:H*.7,up?bw*.72:bw,up?82:92,title,false,"home")}g.globalAlpha=1}}
  if(paused){g.fillStyle="rgba(255,250,234,.72)";g.fillRect(0,0,W,H);text(T.pause,W/2,H*.32,up?96:80,"center",INK2,900,W-60,0,BRUSH);button(T.go,"",W/2,H*.32+(up?170:130),380,104,function(){pause(false)},true,"go");button(T.home,"",W/2,H*.32+(up?296:246),300,82,title,false,"home")}}
function draw(){
  g.setTransform(px,0,0,px,0,0);if(!paper)paper=makePaper(stage);var i,id,sx=(Math.random()-.5)*shake,sy=(Math.random()-.5)*shake;
  g.save();if(shake>.4)g.translate(sx,sy);if(punch>0){var z=1+.085*punch*punch;g.translate(punchX,punchY);g.scale(z,z);g.translate(-punchX,-punchY)}
  var m=shake>.4?shake*.5:0;
  if(rolling>0&&old){var u=rolling*rolling*(3-2*rolling),x=-W*u;g.drawImage(old.c,x,-m,W,H+m*2);g.drawImage(paper.c,x+W,-m,W,H+m*2);var rx=x+W;g.fillStyle="rgba(43,34,48,.25)";g.fillRect(rx-40,-20,80,H+40);g.fillStyle="#3a2420";g.fillRect(rx-17,-20,34,H+40);g.fillStyle="#8a4a34";g.fillRect(rx-11,-20,8,H+40);g.fillStyle="#d9a441";g.fillRect(rx-21,-20,42,26);g.fillRect(rx-21,H-22,42,42)}
  else g.drawImage(paper.c,-m,-m,W+m*2,H+m*2);
  for(id in hands)whip(hands[id]);hero();wasps.forEach(function(o){wasp(o.x,o.y,1,Math.cos(o.p)>0?1:-1)});
  halves.forEach(half);for(i=0;i<things.length;i++)if(!things[i].gone)fruit(things[i]);
  shards.forEach(function(o){g.save();g.globalAlpha=Math.min(1,o.l*2);g.translate(o.x,o.y);g.rotate(o.a);g.fillStyle=o.c;g.strokeStyle=DARK;g.lineWidth=o.big?5:2.5;g.beginPath();if(o.thin){g.moveTo(-o.r,0);g.lineTo(o.r,-3);g.lineTo(o.r,3)}else if(o.big===1){g.moveTo(-o.r,-o.r*.1);g.quadraticCurveTo(0,-o.r*.95,o.r,-o.r*.05);g.quadraticCurveTo(o.r*.3,-o.r*.1,o.r*.1,o.r*.35);g.quadraticCurveTo(-o.r*.3,-o.r*.05,-o.r,-o.r*.1)}else if(o.big===2){g.moveTo(-o.r*.7,-o.r*.3);g.quadraticCurveTo(-o.r*.1,-o.r*.85,o.r*.55,-o.r*.4);g.quadraticCurveTo(o.r*.9,o.r*.2,o.r*.2,o.r*.55);g.quadraticCurveTo(-o.r*.6,o.r*.6,-o.r*.7,-o.r*.3)}else{g.moveTo(-o.r*.6,-o.r*.55);g.lineTo(o.r*.7,-o.r*.2);g.lineTo(-o.r*.15,o.r*.65)}g.closePath();g.stroke();g.fill();g.restore()});g.globalAlpha=1;
  drops.forEach(function(o){var v=Math.hypot(o.vx,o.vy),s=1+Math.min(1.6,v/520);g.globalAlpha=Math.min(1,o.l*3);ell(o.x,o.y,o.r*s,o.r/Math.sqrt(s),Math.atan2(o.vy,o.vx),o.c)});g.globalAlpha=1;
  marks.forEach(function(o){var L=o.r*(1.25-.25*o.l),w=11*o.l;g.save();g.translate(o.x,o.y);g.rotate(o.a);g.fillStyle="#fff";g.beginPath();g.moveTo(-L,0);g.quadraticCurveTo(0,-w,L,0);g.quadraticCurveTo(0,w,-L,0);g.fill();g.restore()});
  for(id in hands)blade(hands[id]);
  pops.forEach(function(o){var a=Math.min(1,o.l*2.4),k=1+Math.max(0,o.l-.82)*2.2;g.globalAlpha=a;text(o.s,o.x,o.y-(1-o.l)*70,o.z*k,"center",o.c||INK2,900);g.globalAlpha=1});
  g.restore();
  if(frost>0){var f=Math.min(1,frost*2.5),R=Math.hypot(W,H)/2,q=g.createRadialGradient(W/2,H/2,R*.45,W/2,H/2,R);q.addColorStop(0,"rgba(170,226,255,0)");q.addColorStop(1,"rgba(150,214,255,"+.85*f+")");g.fillStyle=q;g.fillRect(0,0,W,H);g.strokeStyle="rgba(255,255,255,"+.8*f+")";g.lineWidth=4;g.lineCap="round";[[0,0,1,1],[W,0,-1,1],[0,H,1,-1],[W,H,-1,-1]].forEach(function(c,j){for(var k=0;k<5;k++){var a=.18+k*.3,L=(130+40*Math.sin(k*3+j))*f;g.beginPath();g.moveTo(c[0],c[1]);var X=c[0]+Math.cos(a)*L*c[2],Y=c[1]+Math.sin(a)*L*c[3];g.lineTo(X,Y);for(var n=1;n<4;n++){var bx=c[0]+(X-c[0])*n/4,by=c[1]+(Y-c[1])*n/4;g.moveTo(bx,by);g.lineTo(bx+Math.cos(a+.7)*L*.16*c[2],by+Math.sin(a+.7)*L*.16*c[3]);g.moveTo(bx,by);g.lineTo(bx+Math.cos(a-.7)*L*.16*c[2],by+Math.sin(a-.7)*L*.16*c[3])}g.stroke()}})}
  if(flash>0){g.fillStyle="rgba("+flashC+","+Math.min(.6,flash*.7)+")";g.fillRect(0,0,W,H)}
  epicDraw();hud()}
