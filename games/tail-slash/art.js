/* ---- fruit: an outline for the knife, a skin and what is inside; all in units of the radius ---- */
function flat(f){var p=[],x=0,y=0,c={m:function(a,b){x=a;y=b;p.push([a,b])},l:function(a,b){x=a;y=b;p.push([a,b])},b:function(a,b,c1,d,e,h){for(var i=1;i<=9;i++){var u=i/9,v=1-u;p.push([v*v*v*x+3*v*v*u*a+3*v*u*u*c1+u*u*u*e,v*v*v*y+3*v*v*u*b+3*v*u*u*d+u*u*u*h])}x=e;y=h},q:function(a,b,e,h){c.b(x+(a-x)*2/3,y+(b-y)*2/3,e+(a-e)*2/3,h+(b-h)*2/3,e,h)}};f(c);return p}
function oval(a,b,cy){var p=[];for(var i=0;i<30;i++){var t=i*TAU/30;p.push([Math.cos(t)*a,(cy||0)+Math.sin(t)*b])}return p}
/* r size, p outline, th how thick it is across, j juice, hard: how it sounds */
var KIND={
 melon:{r:64,p:oval(1,.95),th:.95,j:"#ee3f55",hard:0},
 orange:{r:46,p:oval(.95,.93),th:.93,j:"#ff9424",hard:1},
 coco:{r:52,p:oval(.98,.95),th:.95,j:"#bcd9e6",hard:2},
 banana:{r:58,p:flat(function(c){c.m(-.62,-.98);c.q(-1.35,.75,.35,.92);c.q(.95,.95,1.02,.55);c.q(.02,.45,-.1,-.9)}),th:.36,j:"#ffdc4e",hard:1},
 pear:{r:54,p:flat(function(c){c.m(0,-.88);c.b(.52,-.88,.42,-.3,.64,-.02);c.b(1.12,.56,.62,1.02,0,1);c.b(-.62,1.02,-1.12,.56,-.64,-.02);c.b(-.42,-.3,-.52,-.88,0,-.88)}),th:.72,j:"#bfdc55",hard:1},
 fig:{r:48,p:flat(function(c){c.m(0,-1.02);c.b(.2,-.62,.98,-.35,.98,.3);c.b(.98,.86,.5,1.02,0,1.02);c.b(-.5,1.02,-.98,.86,-.98,.3);c.b(-.98,-.35,-.2,-.62,0,-1.02)}),th:.8,j:"#a83f92",hard:1},
 star:{r:58,p:(function(){var p=[];for(var i=0;i<20;i++){var a=-Math.PI/2+i*TAU/20,q=[1.05,.86,.56,.86][i%4];p.push([Math.cos(a)*q,Math.sin(a)*q])}return p})(),th:.5,j:"#f7c21c",hard:1},
 pine:{r:66,p:oval(.62,.8,.24),th:.62,j:"#ffc21a",hard:2},
 dragon:{r:58,p:oval(.78,.94,.04),th:.78,j:"#ff4f9d",hard:0},
 ice:{r:58,p:flat(function(c){c.m(-.86,-.78);c.l(.72,-.92);c.l(.94,.66);c.l(.1,1);c.l(-.94,.76)}),th:.8,j:"#8fd8f7",hard:3,special:1},
 pome:{r:66,p:oval(.95,.92,.06),th:.92,j:"#d8203c",hard:2,special:1},
 seed:{r:27,p:flat(function(c){c.m(0,-1.05);c.b(.4,-.5,.8,-.1,.8,.32);c.b(.8,.78,.42,.98,0,.98);c.b(-.42,.98,-.8,.78,-.8,.32);c.b(-.8,-.1,-.4,-.5,0,-1.05)}),th:.6,j:"#e3203f",hard:3,tiny:1},
 bao:{r:158,p:oval(.82,1),th:.82,j:"#d9b98a",hard:0,special:1},
 nest:{r:58,p:oval(.8,.98),th:.8,j:"#6b5a4a",bad:1},
 tenrec:{r:54,p:oval(.9,.8,.04),th:.8,j:"#5a4a3a",bad:1}};
var FRUIT=["melon","orange","coco","banana","pear","fig","star","pine","dragon"],DARK="#2a2028";
function trace(c,p){c.beginPath();for(var i=0;i<p.length;i++)i?c.lineTo(p[i][0],p[i][1]):c.moveTo(p[i][0],p[i][1]);c.closePath()}
function el(c,x,y,a,b,r,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r||0,0,TAU);c.fill()}
function lf(c,x,y,l,w,a,f,line){c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.45,-w,l,0);c.quadraticCurveTo(l*.45,w,0,0);c.closePath();if(line){c.lineWidth=line;c.strokeStyle=DARK;c.stroke()}c.fillStyle=f;c.fill();c.restore()}
function rg(c,a,b,x,y){var q=c.createRadialGradient(x===undefined?-.35:x,y===undefined?-.4:y,.1,0,0,1.15);q.addColorStop(0,a);q.addColorStop(1,b);return q}
/* the skin, drawn once for every size */
function skinOf(c,k){
  var p=KIND[k].p,i,a,q,E=.13;c.lineJoin=c.lineCap="round";c.strokeStyle=DARK;c.lineWidth=E;
  function body(f){trace(c,p);c.lineWidth=E;c.strokeStyle=DARK;c.stroke();c.fillStyle=f;c.fill()}
  function inside(f){c.save();trace(c,p);c.clip();f();c.restore()}
  if(k==="melon"){body(rg(c,"#6cc04f","#2c8a3a"));inside(function(){c.strokeStyle="#1c5f2c";for(i=-2;i<=2;i++){c.lineWidth=.13;c.beginPath();for(a=-10;a<=10;a++){var y=a/10,x=i*.42*Math.sqrt(Math.max(0,1-y*y*.92))+(a%2?.045:-.045);a>-10?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}});el(c,-.42,-.5,.2,.1,-.6,"rgba(255,255,255,.6)");el(c,0,-.93,.1,.07,0,"#7a5a2c")}
  else if(k==="orange"){body(rg(c,"#ffb649","#f2760c"));for(i=0;i<8;i++)el(c,Math.sin(i*2.4+.8)*.6,Math.cos(i*1.9)*.55,.045,.045,0,"rgba(176,72,4,.5)");lf(c,-.02,-.78,.86,.32,-.35,"#3f9447",.1);el(c,-.4,-.42,.2,.12,-.7,"rgba(255,255,255,.75)")}
  else if(k==="coco"){body(rg(c,"#9a6a42","#5d3a22"));inside(function(){c.strokeStyle="rgba(50,28,14,.55)";c.lineWidth=.035;for(i=0;i<46;i++){a=i*2.4;q=Math.sqrt((i+.5)/46)*.95;c.beginPath();c.moveTo(Math.cos(a)*q,Math.sin(a)*q);c.lineTo(Math.cos(a)*q+.13,Math.sin(a)*q+.17);c.stroke()}});for(i=0;i<3;i++){a=-Math.PI/2+i*TAU/3;el(c,.08+Math.cos(a)*.24,-.16+Math.sin(a)*.22,.1,.12,0,"#2c1a10")}el(c,-.45,-.48,.16,.09,-.7,"rgba(255,240,220,.45)")}
  else if(k==="banana"){body("#ffd834");inside(function(){c.strokeStyle="#dd9f10";c.lineWidth=.09;c.beginPath();c.moveTo(-.42,-.8);c.quadraticCurveTo(-.62,.5,.85,.7);c.stroke()});el(c,-.36,-.96,.27,.15,.12,"#5a3f1a");el(c,.98,.72,.12,.2,.1,"#5a3f1a");el(c,-.72,.05,.08,.3,.1,"rgba(255,255,255,.75)")}
  else if(k==="pear"){c.lineWidth=.2;c.strokeStyle=DARK;c.beginPath();c.moveTo(0,-.82);c.lineTo(.12,-1.18);c.stroke();c.lineWidth=.1;c.strokeStyle="#7a5526";c.stroke();lf(c,.08,-.98,.72,.24,-.1,"#3f9447",.1);body(rg(c,"#e2f58c","#97c52a"));for(i=0;i<5;i++)el(c,.12+.18*(i%2),.1+.18*i,.045,.045,0,"rgba(90,120,10,.5)");el(c,-.4,.34,.13,.27,.3,"rgba(255,255,255,.75)")}
  else if(k==="fig"){body(rg(c,"#a964c4","#4c2160"));inside(function(){c.strokeStyle="rgba(235,190,245,.35)";c.lineWidth=.05;for(i=-2;i<3;i++){c.beginPath();c.moveTo(i*.05,-1);c.quadraticCurveTo(i*.62,.1,i*.2,1);c.stroke()}});el(c,0,-1.02,.12,.1,0,"#6b8a3a");el(c,-.5,.18,.1,.24,.25,"rgba(255,255,255,.5)")}
  else if(k==="star"){body(rg(c,"#fff07a","#efb417"));inside(function(){for(i=0;i<5;i++){a=-Math.PI/2+i*TAU/5;c.strokeStyle="#d99a0c";c.lineWidth=.06;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*1.1,Math.sin(a)*1.1);c.stroke();c.strokeStyle="rgba(255,255,255,.5)";c.beginPath();c.moveTo(Math.cos(a-.2)*.3,Math.sin(a-.2)*.3);c.lineTo(Math.cos(a-.13)*.85,Math.sin(a-.13)*.85);c.stroke()}});el(c,0,0,.09,.09,0,"#a8760a")}
  else if(k==="pine"){for(i=0;i<9;i++){a=-Math.PI/2+(i%2?1:-1)*(1.05-.13*i);lf(c,0,-.4,.98-.02*(8-i),.2,a,i%2?"#4aa04c":"#2f7f3e",.12)}body(rg(c,"#ffc83a","#d98308"));inside(function(){c.strokeStyle="#a85c06";c.lineWidth=.05;for(i=-9;i<10;i++){c.beginPath();c.moveTo(i*.26-1,-1);c.lineTo(i*.26+1,1.3);c.moveTo(i*.26+1,-1);c.lineTo(i*.26-1,1.3);c.stroke()}});el(c,-.32,-.12,.1,.2,.4,"rgba(255,255,255,.5)")}
  else if(k==="dragon"){for(i=0;i<9;i++){a=-Math.PI/2+(i-4)*.56;lf(c,Math.cos(a)*.6,.04+Math.sin(a)*.74,.62,.17,a+(i<4?-.35:i>4?.35:0),"#7cc650",.11)}body(rg(c,"#ff7bb8","#d81e76"));inside(function(){for(i=0;i<7;i++){a=i*2.3;lf(c,Math.cos(a)*.42,Math.sin(a)*.5,.4,.12,-Math.PI/2+Math.cos(a)*.7,"#8fd05c",.05)}});el(c,-.42,-.35,.09,.2,.4,"rgba(255,255,255,.6)")}
  else if(k==="ice"){body("rgba(178,232,255,.88)");c.save();c.scale(.56,.56);c.translate(.05,.1);skinOf(c,"orange");c.restore();inside(function(){c.fillStyle="rgba(190,236,255,.42)";c.fillRect(-2,-2,4,4);c.strokeStyle="rgba(255,255,255,.9)";c.lineWidth=.07;c.beginPath();c.moveTo(-.86,-.78);c.lineTo(-.55,-.5);c.lineTo(.55,-.6);c.lineTo(.72,-.92);c.moveTo(-.55,-.5);c.lineTo(-.62,.55);c.lineTo(-.94,.76);c.moveTo(-.62,.55);c.lineTo(.12,.78);c.lineTo(.1,1);c.stroke();c.fillStyle="rgba(255,255,255,.75)";c.beginPath();c.moveTo(-.4,-.36);c.lineTo(-.12,-.4);c.lineTo(-.42,.24);c.lineTo(-.5,.24);c.fill()})}
  else if(k==="pome"){for(i=-2;i<3;i++)lf(c,i*.1,-.78,.42,.13,-Math.PI/2+i*.36,"#e2553c",.11);body(rg(c,"#ff6b55","#a5122c"));el(c,-.42,-.32,.16,.26,.5,"rgba(255,220,200,.55)");inside(function(){c.strokeStyle="rgba(255,200,120,.5)";c.lineWidth=.05;for(i=0;i<3;i++){c.beginPath();c.arc(.9,.9,.7+i*.42,3.2,5.2);c.stroke()}})}
  else if(k==="seed"){body(rg(c,"#ff7a86","#c20f33"));el(c,-.26,.1,.14,.26,.25,"rgba(255,255,255,.8)")}
  else if(k==="bao"){c.lineWidth=.13;c.strokeStyle=DARK;c.beginPath();c.moveTo(0,-.95);c.quadraticCurveTo(.05,-1.2,.2,-1.32);c.stroke();c.lineWidth=.075;c.strokeStyle="#7a5a34";c.stroke();c.save();c.lineWidth=.05;trace(c,p);c.strokeStyle=DARK;c.stroke();c.fillStyle=rg(c,"#c3b064","#75702f");c.fill();c.restore();inside(function(){c.strokeStyle="rgba(60,62,20,.35)";c.lineWidth=.02;for(i=0;i<190;i++){a=i*2.4;q=Math.sqrt((i+.5)/190);var X=Math.cos(a)*q*.82,Y=Math.sin(a)*q;c.beginPath();c.moveTo(X,Y);c.lineTo(X+.02,Y+.06);c.stroke()}c.strokeStyle="rgba(240,230,160,.35)";c.lineWidth=.03;for(i=-2;i<3;i++){c.beginPath();c.moveTo(i*.06,-1);c.quadraticCurveTo(i*.52,0,i*.1,1);c.stroke()}});el(c,-.4,-.4,.1,.2,.5,"rgba(255,255,225,.35)")}
  else if(k==="nest"){el(c,0,-1.02,.12,.12,0,DARK);trace(c,p);c.stroke();c.fillStyle=rg(c,"#d9c4a2","#8d7354");c.fill();inside(function(){for(i=0;i<8;i++){c.strokeStyle=i%2?"#6d5640":"#b89c78";c.lineWidth=.09;c.beginPath();var y=-.9+i*.25;c.moveTo(-1,y);for(a=-4;a<=4;a++)c.quadraticCurveTo(a*.25-.12,y+.14,a*.25,y);c.stroke()}});el(c,.08,.34,.26,.24,0,DARK);el(c,.08,.36,.19,.17,0,"#120c10");c.strokeStyle="#c8261c";c.lineWidth=.1}
  else if(k==="tenrec"){c.beginPath();for(i=0;i<=40;i++){a=i*TAU/40;q=i%2?.72:1.12;c.lineTo(Math.cos(a)*q,.02+Math.sin(a)*q*.94)}c.closePath();c.lineWidth=.1;c.stroke();c.fillStyle="#1e1820";c.fill();c.beginPath();for(i=0;i<=30;i++){a=i*TAU/30+.1;q=i%2?.5:.92;c.lineTo(Math.cos(a)*q,.02+Math.sin(a)*q*.94)}c.closePath();c.fillStyle="#f0c93c";c.fill();el(c,0,.08,.52,.48,0,"#2f2836");el(c,0,.24,.36,.28,0,"#f6dfae");el(c,0,.14,.1,.075,0,"#e0566c");c.strokeStyle="#fff";c.lineWidth=.075;c.beginPath();c.moveTo(-.4,-.1);c.lineTo(-.14,0);c.moveTo(.4,-.1);c.lineTo(.14,0);c.stroke();el(c,-.24,.06,.08,.08,0,"#fff");el(c,.24,.06,.08,.08,0,"#fff");c.strokeStyle=DARK;c.lineWidth=.05;c.beginPath();c.arc(0,.42,.12,Math.PI*1.15,Math.PI*1.85);c.stroke()}
}
/* the cut face: a circle that the game presses into an oval */
function faceOf(c,k){
  var i,a,q;function ring(r,f){el(c,0,0,r,r,0,f)}
  c.lineCap="round";ring(1,DARK);
  if(k==="melon"){ring(.93,"#2c8a3a");ring(.85,"#e6f2c4");ring(.77,"#ff5a66");ring(.4,"#ff7078");for(i=0;i<14;i++){a=i*TAU/14;q=i%2?.6:.44;el(c,Math.cos(a)*q,Math.sin(a)*q,.07,.04,a,"#35181e")}}
  else if(k==="orange"||k==="ice"){ring(.93,k==="ice"?"#9fdcf6":"#f98a1c");ring(.83,"#fff3d6");for(i=0;i<9;i++){a=i*TAU/9;c.fillStyle="#ffa73a";c.beginPath();c.moveTo(Math.cos(a+.35)*.1,Math.sin(a+.35)*.1);c.arc(0,0,.74,a+.07,a+TAU/9-.07);c.closePath();c.fill()}}
  else if(k==="coco"){ring(.93,"#5d3a22");ring(.83,"#ffffff");ring(.56,"#d4e6ee");ring(.5,"#b8d4e0");el(c,-.12,-.12,.2,.12,-.6,"rgba(255,255,255,.7)")}
  else if(k==="banana"){ring(.92,"#ffd834");ring(.78,"#fff4c8");for(i=0;i<3;i++){a=i*TAU/3+.4;el(c,Math.cos(a)*.24,Math.sin(a)*.24,.07,.05,a,"#8d6a2c")}}
  else if(k==="pear"){ring(.93,"#a9d233");ring(.84,"#fbfbdc");ring(.34,"#eff0bd");el(c,-.13,0,.07,.15,.3,"#5a3a1c");el(c,.13,0,.07,.15,-.3,"#5a3a1c")}
  else if(k==="fig"){ring(.93,"#6b3182");ring(.82,"#fbeedb");ring(.68,"#f27a92");for(i=0;i<30;i++){a=i*2.4;q=Math.sqrt((i+.5)/30)*.62;el(c,Math.cos(a)*q,Math.sin(a)*q,.05,.03,a,i%3?"#ffe3b0":"#c23a5c")}}
  else if(k==="star"){ring(.93,"#eeb21a");ring(.84,"#fff4a6");c.fillStyle="#f9d23c";c.beginPath();for(i=0;i<10;i++){a=-Math.PI/2+i*TAU/10;q=i%2?.34:.78;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.fill();for(i=0;i<5;i++){a=-Math.PI/2+i*TAU/5;el(c,Math.cos(a)*.34,Math.sin(a)*.34,.08,.045,a,"#8a5a10")}}
  else if(k==="pine"){ring(.94,"#c4750a");ring(.84,"#ffd84a");c.strokeStyle="#f0b01c";c.lineWidth=.05;for(i=0;i<16;i++){a=i*TAU/16;c.beginPath();c.moveTo(Math.cos(a)*.3,Math.sin(a)*.3);c.lineTo(Math.cos(a)*.76,Math.sin(a)*.76);c.stroke()}ring(.24,"#ffeea6")}
  else if(k==="dragon"){ring(.94,"#e02c82");ring(.84,"#ffffff");for(i=0;i<40;i++){a=i*2.4;q=Math.sqrt((i+.5)/40)*.76;el(c,Math.cos(a)*q,Math.sin(a)*q,.035,.035,0,"#2b1c28")}}
  else if(k==="pome"){ring(.94,"#b81a33");ring(.85,"#fff0d4");for(i=0;i<34;i++){a=i*2.4;q=Math.sqrt((i+.5)/34)*.74;el(c,Math.cos(a)*q,Math.sin(a)*q,.1,.08,a,i%2?"#d8203c":"#f04a5e")}}
  else if(k==="nest"){ring(.92,"#a98c68");for(i=0;i<19;i++){a=i*2.4;q=Math.sqrt((i+.3)/19)*.72;el(c,Math.cos(a)*q,Math.sin(a)*q,.13,.13,0,"#3b2c22")}}
  else{ring(.9,KIND[k].j);ring(.5,"rgba(255,255,255,.4)")}
}
