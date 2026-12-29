"use strict";(function(){/* ---- the rules, without any picture: one call to move() gives everything that happens, step by step ---- */
/* # fruit, . no cell, n N 1 or 2 shells of a nut, v V one or two vines round a fruit, o a baobab nut, c a chameleon, 0-5 this fruit
   u: what lies under it: l L one or two layers of leaves, b B the same with a baby lemur below */
var LEVELS=[
 {kinds:4,luck:0,moves:12,goals:{k0:16},m:["2131210","3012031","1200312","0312103","2030121","1203212","3121030"],tip:"swap"},
 {kinds:4,luck:0,moves:16,goals:{k1:20,k2:20},m:["3120312","0312031","1203123","3110210","0231320","2103213","1320132"],tip:"four"},
 {kinds:4,luck:0,moves:14,goals:{baby:4},m:["#######","#######","#######","#######","#######","#######","#######","#######"],u:["       ","       "," blllb "," lllll "," lllll "," blllb ","       ","       "],tip:"leaf"},
 {kinds:4,luck:0,moves:18,goals:{k3:28,k0:28},m:["...##...",".######.","########","########","########","########",".######.","..####.."],tip:"egg"},
 {kinds:4,luck:0,moves:17,goals:{nut:12},m:["########","########","########","########","#nn##nn#","##nnnn##","#nn##nn#","########"],tip:"nut"},
 {kinds:5,moves:22,goals:{k4:20,k1:20},m:["##....##","###..###","########","########","########","########",".######.","..####.."],tip:"hawk"},
 {kinds:5,moves:22,goals:{vine:12},m:["########","########","#vv##vv#","########","###vv###","###vv###","########","#vv##vv#","########"],tip:"vine"},
 {kinds:4,luck:0,moves:20,goals:{bao:2},m:["##o##o##","########","########","########","###..###","###..###","########","########"],tip:"bao"},
 {kinds:5,moves:34,goals:{baby:6},m:["##....##","########","########",".######.",".######.","########","########","##....##"],u:["b      b","lb    bl","ll    ll"," l    l "," l    l ","ll    ll","lb    bl","ll    ll"]},
 {kinds:5,moves:24,goals:{nut:12,k2:16},m:["########","########","##N##N##","##nnnn##","########","##nnnn##","##N##N##","########"]},
 {kinds:5,moves:18,goals:{cham:9},m:[".######.","##c##c##","########","#c####c#","########","##c##c##","########",".######."],tip:"cham"},
 {kinds:5,moves:30,goals:{bao:3},m:["#o####o#","########","##.##.##","##.##.##","########","###oo###","########","##.##.##","########"],bcap:3},
 {kinds:5,moves:24,goals:{vine:10,baby:4},m:["..####..",".######.","##vvvv##","########","#v####v#","##vvvv##",".######.","..####.."],u:["        ","        ","        ","  bllb  ","  llll  ","        ","  bllb  ","        "]},
 {kinds:5,moves:26,goals:{nut:12,bao:2},m:["#o####o#","########","########","n##nn##n","########","n##nn##n","########","n##nn##n","########"]},
 {kinds:5,moves:22,goals:{k0:26,k3:26,k5:26},pick:[0,1,2,3,5],m:["########","########","########",".######.","..####..","..####..",".######.","########","########"]},
 {kinds:5,moves:23,goals:{cham:6,baby:4},m:["###..###","#c#..#c#","########","###cc###","###cc###","########","#c#..#c#","###..###"],u:["        ","b      b","l      l","l      l","l      l","l      l","b      b","        "]},
 {kinds:5,moves:22,goals:{nut:16,baby:4},m:["########","########","#nNnnNn#","#n####n#","#n####n#","#nnnnnn#","########","########"],u:["        ","        ","        ","  bllb  ","  bllb  ","        ","        ","        "]},
 {kinds:5,moves:36,goals:{vine:16,k4:18},m:["########","#vv##vv#","#v#..#v#","###..###","###..###","#v#..#v#","#vv##vv#","########","##vvvv##"]},
 {kinds:5,moves:38,goals:{bao:4,nut:8},m:["o##oo##o","########","########","##nnnn##","########",".######.","n##..##n","n##..##n","########"]},
 {kinds:5,moves:34,goals:{baby:6,cham:4,nut:8},m:["##....##","###..###","########","#c####c#","##n##n##","#nnccnn#","##n##n##",".######.","..####.."],u:["bl    lb","ll    ll","        ","        ","        ","        ","        "," bl  lb ","  bllb  "]}];
var ENDLESS={kinds:5,moves:16,goals:{},m:["########","########","########","########","########","########","########","########"]};

function Round(o){
  var G={},D=o.def||(o.endless?ENDLESS:LEVELS[o.level]),w=D.m[0].length,h=D.m.length,n=w*h,P=new Array(n),V=new Array(n),L=new Array(n),Y=new Array(n),cols=[],ids=0,x,y,i,pick=D.pick||[0,1,2,3,4,5].slice(0,D.kinds),R0=(o.seed||1+Math.floor(Math.random()*2e9))>>>0;
  function rnd(){R0=(R0+0x6D2B79F5)>>>0;var t=R0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
  function ri(k){return Math.floor(rnd()*k)}
  function kind(){return pick[ri(pick.length)]}
  function piece(k,s){return{id:++ids,k:k,s:s||0,v:0,n:0,b:0,c:0}}
  G.w=w;G.h=h;G.P=P;G.V=V;G.L=L;G.Y=Y;G.level=o.endless?-1:o.level;G.endless=!!o.endless;G.score=0;G.dep=0;G.state="go";G.wave=1;G.total=G.moves=D.moves+Math.min(8,(o.ease||0)*2);G.stars=0;G.pick=pick;G.best=0;
  G.goals=Object.keys(D.goals).map(function(t){return{t:t,n:D.goals[t],c:0}});
  function goal(t){for(var j=0;j<G.goals.length;j++)if(G.goals[j].t===t)return G.goals[j];return null}
  function done(){return G.goals.every(function(q){return q.c>=q.n})}
  for(x=0;x<w;x++)cols.push([]);
  for(y=0;y<h;y++)for(x=0;x<w;x++){i=y*w+x;var ch=D.m[y][x],u=D.u?D.u[y][x]:" ";V[i]=ch!==".";P[i]=null;L[i]=u==="l"||u==="b"?1:u==="L"||u==="B"?2:0;Y[i]=u==="b"||u==="B"?1:0;if(V[i])cols[x].push(i)}
  G.cols=cols;
  function lay(){for(var i=0;i<n;i++){if(!V[i]){P[i]=null;continue}var ch=D.m[Math.floor(i/w)][i%w],p;if(ch>="0"&&ch<="5")p=piece(+ch);else if(ch==="n"||ch==="N"){p=piece(-1);p.n=ch==="n"?1:2}else if(ch==="o"){p=piece(-1);p.b=1}else{var t=0,k;do{k=kind()}while(++t<30&&(i%w>1&&same(i-1,k)&&same(i-2,k)||i>=2*w&&same(i-w,k)&&same(i-2*w,k)));p=piece(k);if(ch==="v")p.v=1;if(ch==="V")p.v=2;if(ch==="c")p.c=1}P[i]=p}}
  function same(i,k){return P[i]&&P[i].k===k&&k>=0}
  function free(p){return p&&!p.v&&!p.n}
  function plain(p){return p&&!p.v&&!p.n&&!p.b&&!p.s&&!p.c&&p.k>=0}
  /* every run of three or more; runs that cross belong together */
  function matches(){
    var runs=[],i,x,y,j,k;
    for(y=0;y<h;y++)for(x=0;x<w;){i=y*w+x;k=P[i]?P[i].k:-1;j=x+1;if(k>=0)while(j<w&&P[y*w+j]&&P[y*w+j].k===k)j++;if(k>=0&&j-x>2){var c=[];for(var q=x;q<j;q++)c.push(y*w+q);runs.push({k:k,c:c,d:0})}x=j}
    for(x=0;x<w;x++)for(y=0;y<h;){i=y*w+x;k=P[i]?P[i].k:-1;j=y+1;if(k>=0)while(j<h&&P[j*w+x]&&P[j*w+x].k===k)j++;if(k>=0&&j-y>2){c=[];for(q=y;q<j;q++)c.push(q*w+x);runs.push({k:k,c:c,d:1})}y=j}
    if(!runs.length)return runs;
    var own={},gr=[];runs.forEach(function(r){var g=null;r.c.forEach(function(i){var a=own[i];if(a&&a!==g){if(!g)g=a;else{a.c.forEach(function(j){own[j]=g;if(g.c.indexOf(j)<0)g.c.push(j)});g.h=Math.max(g.h,a.h);g.v=Math.max(g.v,a.v);g.x=g.x.concat(a.x);a.dead=1}}});if(!g){g={k:r.k,c:[],h:0,v:0,x:[]};gr.push(g)}r.c.forEach(function(i){if(own[i]===g&&g.c.indexOf(i)>=0)g.x.push(i);own[i]=g;if(g.c.indexOf(i)<0)g.c.push(i)});if(r.d)g.v=Math.max(g.v,r.c.length);else g.h=Math.max(g.h,r.c.length)});
    return gr.filter(function(g){return!g.dead})}
  function inRun(i){var p=P[i];if(!p||p.k<0)return 0;var k=p.k,x=i%w,a=1,b=1,j;for(j=i-1;j>=0&&j%w<x&&same(j,k);j--)a++;for(j=i+1;j%w>x&&same(j,k);j++)a++;for(j=i-w;j>=0&&same(j,k);j-=w)b++;for(j=i+w;j<n&&same(j,k);j+=w)b++;return(a>2?a:0)+(b>2?b:0)}
  function swp(a,b){var t=P[a];P[a]=P[b];P[b]=t}
  function near(a,b){var d=Math.abs(a%w-b%w)+Math.abs(Math.floor(a/w)-Math.floor(b/w));return d===1}
  /* every swap that does something, with a rough worth */
  G.options=function(){var r=[];for(var i=0;i<n;i++)for(var d=0;d<2;d++){var j=d?i+w:i+1;if(j>=n||!d&&i%w===w-1)continue;var a=P[i],b=P[j];if(!free(a)||!free(b))continue;if(a.s||b.s){r.push({a:i,b:j,v:(a.s?a.s*4:0)+(b.s?b.s*4:0)+(a.s&&b.s?20:0)});continue}if(a.k===b.k)continue;swp(i,j);var v=inRun(i)+inRun(j);swp(i,j);if(v)r.push({a:i,b:j,v:v})}return r};
  G.can=function(){return G.options().length>0};
  function near4(i){var r=[],x=i%w;if(x>0)r.push(i-1);if(x<w-1)r.push(i+1);if(i>=w)r.push(i-w);if(i+w<n)r.push(i+w);return r}
  function most(){var c={},b=pick[0];P.forEach(function(p){if(p&&p.k>=0){c[p.k]=(c[p.k]||0)+1;if(c[p.k]>(c[b]||0))b=p.k}});return b}
  function dist(a,b){return Math.hypot(a%w-b%w,Math.floor(a/w)-Math.floor(b/w))}
  function byDist(l,i){return l.sort(function(a,b){return dist(a,i)-dist(b,i)||a-b})}

  /* one burst: a list of hits spreads through helpers until nothing more goes off */
  function Burst(){
    var B={t:"clear",dep:G.dep,rem:[],hit:[],leaf:[],fx:[],make:[],got:[],pts:0},q=[],seen={};
    function count(t,i,d){var a=goal(t);if(a&&a.c<a.n){a.c++;B.got.push({t:t,i:i,d:d,c:a.c,n:a.n})}}
    B.add=function(i,d){if(i>=0&&i<n&&V[i])q.push([i,d||0])};
    B.fire=function(s,i,d,k,wide){var x=i%w,y=Math.floor(i/w),j;
      if(s===1||s===2){for(var o=-(wide||0);o<=(wide||0);o++){var line=s===1?y+o:x+o;if(line<0||line>=(s===1?h:w))continue;B.fx.push({t:"run",d:d,s:s,i:s===1?line*w+x:y*w+line});for(j=0;j<(s===1?w:h);j++)B.add(s===1?line*w+j:j*w+line,d+.03+Math.abs(j-(s===1?x:y))*.036)}}
      else if(s===3){var r=wide||2.3;B.fx.push({t:"egg",d:d,i:i,r:r});for(j=0;j<n;j++)if(V[j]&&dist(i,j)<=r)B.add(j,d+.16+dist(i,j)*.035)}
      else if(s===4){if(k===undefined||k<0)k=most();var to=[];for(j=0;j<n;j++)if(P[j]&&P[j].k===k)to.push(j);byDist(to,i);B.fx.push({t:"hawk",d:d,i:i,k:k,to:to.slice()});to.forEach(function(j,m){B.add(j,d+.2+m*.05)})}
      else if(s===5){B.fx.push({t:"flock",d:d,i:i});for(j=0;j<n;j++)if(V[j])B.add(j,d+.25+(j%w+Math.floor(j/w)*.5)*.09)}};
    B.leafs=function(i,d){if(L[i]>0){L[i]--;B.leaf.push({i:i,d:d,left:L[i]});if(!L[i]&&Y[i]){Y[i]=0;B.pts+=50;count("baby",i,d);B.fx.push({t:"baby",i:i,d:d})}}};
    B.run=function(){
      while(q.length){var m=0,j;for(j=1;j<q.length;j++)if(q[j][1]<q[m][1])m=j;var i=q[m][0],d=q[m][1];q[m]=q[q.length-1];q.pop();if(seen[i])continue;var p=P[i];if(p&&p.fresh)continue;seen[i]=1;
        if(!p){B.leafs(i,d);continue}if(p.b)continue;
        if(p.n){p.n--;B.hit.push({i:i,d:d,w:"nut",left:p.n});B.pts+=20;if(!p.n){P[i]=null;B.rem.push({id:p.id,i:i,k:-1,s:0,d:d,w:"nut"});count("nut",i,d);B.leafs(i,d)}continue}
        if(p.v>1){p.v--;B.hit.push({i:i,d:d,w:"vine",left:p.v});B.pts+=20;continue}
        if(p.v){p.v=0;B.hit.push({i:i,d:d,w:"vine",left:0});B.pts+=20;count("vine",i,d)}
        P[i]=null;B.rem.push({id:p.id,i:i,k:p.k,s:p.s,d:d,w:p.c?"cham":"fruit"});B.pts+=10*Math.min(8,G.dep);if(p.k>=0)count("k"+p.k,i,d);if(p.c)count("cham",i,d);B.leafs(i,d);if(p.s)B.fire(p.s,i,d+.04)}
      delete B.add;delete B.fire;delete B.run;delete B.leafs;G.score+=B.pts;G.last=B;return B};
    return B}
  function burstOf(gr,at){
    var B=Burst(),make=[];
    gr.forEach(function(g){var len=Math.max(g.h,g.v),s=len>4?4:g.h>2&&g.v>2?3:len>3?1:0,pl=-1;
      if(s){if(at)at.forEach(function(i){if(pl<0&&g.c.indexOf(i)>=0&&(!P[i].v))pl=i});if(pl<0)g.x.forEach(function(i){if(pl<0&&!P[i].v)pl=i});if(pl<0){var c=g.c.filter(function(i){return!P[i].v});if(c.length)pl=c[c.length>>1]}
        if(pl>=0)make.push({i:pl,k:s===4?-1:g.k,s:s===1?(g.h>3?2:1):s,from:g.c.slice()})}
      g.c.forEach(function(i){B.add(i,pl<0?0:0);near4(i).forEach(function(j){if(P[j]&&P[j].n)B.add(j,.05)})})});
    var held=make.map(function(m){return m.i});
    B.run();
    make.forEach(function(m,j){if(P[held[j]])return;var p=piece(m.k,m.s);P[m.i]=p;B.make.push({i:m.i,id:p.id,k:m.k,s:m.s,from:m.from});B.pts+=[0,40,40,60,100][m.s];G.score+=[0,40,40,60,100][m.s]});
    return B}

  function fall(){
    var f={t:"fall",mv:[],nw:[]};
    cols.forEach(function(c,x){var to=c.length-1,i,p;for(i=c.length-1;i>=0;i--){p=P[c[i]];if(!p)continue;if(i!==to){P[c[to]]=p;P[c[i]]=null;f.mv.push({id:p.id,a:c[i],b:c[to]})}to--}
      for(i=to;i>=0;i--){p=newPiece(x,c[i]);P[c[i]]=p;f.nw.push({id:p.id,b:c[i],up:to-i+1,p:Object.assign({},p)})}});
    return f.mv.length||f.nw.length?f:null}
  /* a little luck keeps chains coming; after eight steps in a row new fruit stops helping, so every chain ends */
  function lucky(i){var k=kind(),a=i+w<n?P[i+w]:null,b=i%w?P[i-1]:null,t=0;if(G.dep>7&&rnd()<Math.min(.95,.35+(G.dep-7)*.15)){while(t++<9&&(a&&a.k===k||b&&b.k===k||i%w<w-1&&P[i+1]&&P[i+1].k===k))k=kind();return k}
    if(rnd()<(D.luck===undefined?.1:D.luck)){var q=rnd()<.5?a:b;if(q&&q.k>=0)return q.k}return k}
  function newPiece(x,i){var b=goal("bao"),p;
    if(b&&b.c<b.n){var on=0,room=cols[x].length>4;P.forEach(function(q){if(q&&q.b)on++});if(on<Math.min(D.bcap||2,b.n-b.c)&&room&&rnd()<.14){p=piece(-1);p.b=1;return p}}
    var c=goal("cham");if(c&&c.c<c.n){on=0;P.forEach(function(q){if(q&&q.c)on++});if(on<Math.min(4,c.n-c.c)&&rnd()<.1){p=piece(kind());p.c=1;return p}}
    return piece(lucky(i))}
  function landed(){var r=[];cols.forEach(function(c){var i=c[c.length-1],p=P[i];if(p&&p.b){P[i]=null;var a=goal("bao");if(a&&a.c<a.n)a.c++;G.score+=150;r.push({i:i,id:p.id,c:a?a.c:0,n:a?a.n:0})}});return r}

  /* let everything come to rest */
  function settle(out,change){
    var guard=0;
    while(guard++<90){var f=fall();if(f){out.push(f)}var b=landed();if(b.length){out.push({t:"bao",got:b});continue}
      var m=matches();if(!m.length){if(change){change=false;var ch=[];P.forEach(function(p,i){if(p&&p.c&&!p.v){p.k=pick[(pick.indexOf(p.k)+1)%pick.length];ch.push({i:i,id:p.id,k:p.k})}});if(ch.length){out.push({t:"cham",to:ch});if(matches().length)continue}}break}
      G.dep++;G.best=Math.max(G.best,G.dep);out.push(burstOf(m,null))}
    if(guard>=90)G.odd=1}
  function shuffle(out){
    var pos=[],i,t,ps;for(i=0;i<n;i++)if(plain(P[i])||P[i]&&P[i].c&&!P[i].v)pos.push(i);ps=pos.map(function(i){return P[i]});
    for(t=0;t<400;t++){for(i=ps.length-1;i>0;i--){var j=ri(i+1),q=ps[i];ps[i]=ps[j];ps[j]=q}if(t>200)ps.forEach(function(p){p.k=kind()});pos.forEach(function(i,m){P[i]=ps[m]});if(!matches().length&&G.can()){out.push({t:"shuffle",to:pos.map(function(i){return{i:i,id:P[i].id,k:P[i].k}})});return true}}
    /* so few fruits are free that mixing can't help: a helper turns up instead */
    if(pos.length){out.push({t:"shuffle",to:pos.map(function(i){return{i:i,id:P[i].id,k:P[i].k}})});for(t=0;t<200&&!G.can();t++){i=pos[ri(pos.length)];P[i].s=3;P[i].c=0;if(!G.can()&&t<199){P[i].s=0;continue}out.push({t:"morph",to:[{i:i,id:P[i].id,s:3}]})}settle(out,false);return G.can()}
    return false}
  function after(out,played){
    if(done()){
      if(G.endless){G.wave++;var add=Math.max(4,9-Math.floor(G.wave/3));G.moves+=add;out.push({t:"wave",n:G.wave,add:add,goals:aim()})}
      else{G.state="won";var part=G.moves/G.total;G.stars=part>=.3?3:part>=.1?2:1;G.spare=G.moves;out.push({t:"won",stars:G.stars});party(out);out.push({t:"end",won:true});return}}
    else if(G.moves<=0){G.state="lost";out.push({t:"end",won:false});return}
    var g=0;while(!G.can()&&g++<4)if(!shuffle(out))break}
  /* moves that are left over become helpers, and all of them go off */
  function party(out){
    var list=[],m=Math.min(12,G.moves),to=[],i,g=0;for(i=0;i<n;i++)if(plain(P[i]))list.push(i);
    while(m-->0&&list.length){i=list.splice(ri(list.length),1)[0];P[i].s=rnd()<.3?3:1+ri(2);to.push({i:i,id:P[i].id,s:P[i].s})}G.moves=0;if(to.length)out.push({t:"party",to:to});
    while(g++<5){var B=Burst(),d=0,any=false;G.dep=Math.max(1,G.dep);P.forEach(function(p,i){if(p&&p.s){B.add(i,d);d+=.13;any=true}});if(!any)break;B.party=1;out.push(B.run());settle(out,false)}
    if(!g)settle(out,false)}
  function aim(){var v=G.wave,a=pick.slice(),k1=a.splice(ri(a.length),1)[0],k2=a[ri(a.length)],c=Math.min(26,9+v);G.goals=[{t:"k"+k1,n:c,c:0}];if(v>1)G.goals.push({t:"k"+k2,n:c,c:0});if(v>5&&v%2)G.goals.push({t:"k"+a.filter(function(k){return k!==k2})[0],n:Math.min(20,4+v),c:0});return G.goals.map(function(g){return{t:g.t,n:g.n,c:0}})}

  /* swap two neighbours: null when it is not a swap at all, bad when nothing comes of it */
  G.move=function(a,b){
    if(G.state!=="go"||a===b||!V[a]||!V[b]||!near(a,b)||!free(P[a])||!free(P[b]))return null;
    var out=[{t:"swap",a:a,b:b}],p=P[a],q=P[b],B,k,to;
    if(!p.s&&!q.s){swp(a,b);if(p.k===q.k||!inRun(a)&&!inRun(b)){swp(a,b);return{bad:true,a:a,b:b}}G.moves--;G.dep=1;G.best=Math.max(1,G.best);out.push(burstOf(matches(),[b,a]))}
    else{
      swp(a,b);G.moves--;G.dep=1;/* p is now at b, q at a */
      if(p.s&&q.s){
        var s1=Math.min(p.s,q.s),s2=Math.max(p.s,q.s);
        if(s2<4||s1===4){P[a]=null;P[b]=null;B=Burst();B.combo=s1===4?"sky":s2<3?"cross":s1<3?"band":"quake";[p,q].forEach(function(o,m){B.rem.push({id:o.id,i:m?a:b,k:o.k,s:o.s,d:0,w:"fruit"})});B.leafs(a,0);B.leafs(b,0);
          if(s1===4)B.fire(5,b,.05);else if(s2<3){B.fire(1,b,.05);B.fire(2,b,.05)}else if(s1<3){B.fire(1,b,.05,0,1);B.fire(2,b,.32,0,1)}else B.fire(3,b,.05,0,3.7);
          G.score+=200;out.push(B.run())}
        else{ /* the hawk hands the other helper to every fruit of its kind */
          var o=p.s===4?q:p,hw=p.s===4?p:q,hi=P[a]===hw?a:b;k=o.k;to=[];P.forEach(function(r,i){if(r&&r.k===k&&!r.n&&!r.s&&!r.c&&!r.v)to.push(i)});byDist(to,hi);to=to.slice(0,o.s===3?7:14);to.forEach(function(i){P[i].s=o.s===3?3:1+ri(2)});out.push({t:"morph",hawk:hi,k:k,to:to.map(function(i){return{i:i,id:P[i].id,s:P[i].s}})});
          B=Burst();B.combo=o.s===3?"eggs":"troop";P[hi]=null;B.rem.push({id:hw.id,i:hi,k:-1,s:4,d:0,w:"fruit"});B.leafs(hi,0);var d=.05;P.forEach(function(r,i){if(r&&r.k===k&&(r.s||r.v)){B.add(i,d);d+=.07}else if(r&&r.k===k)B.add(i,d)});G.score+=200;out.push(B.run())}}
      else{var sp=p.s?p:q,ot=p.s?q:p,si=p.s?b:a;var m=matches();
        B=Burst();if(sp.s===4){P[si]=null;B.rem.push({id:sp.id,i:si,k:-1,s:4,d:0,w:"fruit"});B.leafs(si,0);B.fire(4,si,.02,ot.k>=0?ot.k:undefined)}else B.add(si,0);
        m.forEach(function(g){g.c.forEach(function(i){B.add(i,0);near4(i).forEach(function(j){if(P[j]&&P[j].n)B.add(j,.05)})})});out.push(B.run())}}
    settle(out,true);after(out,true);return{ph:out}};
  G.save=function(){return{P:P.map(function(p){return p?Object.assign({},p):null}),L:L.slice(),Y:Y.slice(),g:G.goals.map(function(q){return Object.assign({},q)}),a:[G.score,G.dep,G.state,G.wave,G.moves,G.stars,ids,R0,G.best]}};
  G.load=function(s,seed){for(var i=0;i<n;i++){P[i]=s.P[i]?Object.assign({},s.P[i]):null;L[i]=s.L[i];Y[i]=s.Y[i]}G.goals=s.g.map(function(q){return Object.assign({},q)});var a=s.a;G.score=a[0];G.dep=a[1];G.state=a[2];G.wave=a[3];G.moves=a[4];G.stars=a[5];ids=a[6];R0=seed===undefined?a[7]:seed>>>0;G.best=a[8]};
  i=0;do{lay();i++}while(i<300&&(matches().length||!G.can()));
  if(G.endless)aim();
  return G}

var cv=document.getElementById("c"),g=cv.getContext("2d"),TAU=Math.PI*2,W=390,H=800,ui=1;
var FONT='"Trebuchet MS","PingFang SC","Microsoft YaHei",system-ui,sans-serif',INK="rgba(38,24,46,.86)";
var JUICE=["#ff9a2b","#ffd52e","#4b52c4","#ee3148","#a9d934","#ff7db3"];

/* ---- small tools for drawing ---- */
function ell(x,y,a,b,r,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(0,a),Math.max(0,b),r||0,0,TAU);g.fill()}
function leaf(x,y,l,w,a,c){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.45,-w,l,0);g.quadraticCurveTo(l*.45,w,0,0);g.fill();g.restore()}
function vleaf(x,y,l,w,a,c,v){leaf(x,y,l,w,a,c);g.save();g.translate(x,y);g.rotate(a);g.strokeStyle=v;g.lineWidth=Math.max(.8,l*.045);g.beginPath();g.moveTo(l*.08,0);g.lineTo(l*.9,0);g.stroke();g.restore()}
function star(x,y,r,c,line){g.beginPath();for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.47:r;i?g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q):g.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();if(line){g.lineJoin="round";g.lineWidth=r*.3;g.strokeStyle=line;g.stroke()}g.fillStyle=c;g.fill()}
function text(s,x,y,p,al,col,wt,max){g.font=(wt||700)+" "+p+"px "+FONT;if(max){var m=g.measureText(s).width;if(m>max){p=Math.floor(p*max/m);g.font=(wt||700)+" "+p+"px "+FONT}}g.textAlign=al||"center";g.textBaseline="middle";g.lineJoin="round";g.lineWidth=Math.max(3,p*.18);g.strokeStyle=INK;g.strokeText(s,x,y);g.fillStyle=col||"#fff";g.fillText(s,x,y)}
function flat(s,x,y,p,al,col,max){g.font="700 "+p+"px "+FONT;if(max){var m=g.measureText(s).width;if(m>max)g.font="700 "+Math.floor(p*max/m)+"px "+FONT}g.textAlign=al||"center";g.textBaseline="middle";g.fillStyle=col;g.fillText(s,x,y)}
function round(x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function edge(d){g.lineJoin="round";g.lineWidth=d||7;g.strokeStyle="#fffdf4";g.stroke()}
function stroke(pts,w,c){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin="round";g.beginPath();pts.forEach(function(p,i){i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.stroke()}

/* ---- six fruits: each with its own outline, colour and brightness, so colour alone never matters (r: half a fruit) ---- */
function fruit(k,r){var i,a,q;
  if(k===0){g.beginPath();g.arc(0,0,r*.93,0,TAU);edge(r*.24);q=g.createRadialGradient(-r*.3,-r*.35,r*.2,0,0,r*1.05);q.addColorStop(0,"#ffb84c");q.addColorStop(1,"#f47a10");g.fillStyle=q;g.fill();for(i=0;i<6;i++)ell(Math.sin(i*2.4+.8)*r*.55,Math.cos(i*1.9)*r*.5,r*.045,r*.045,0,"rgba(190,80,8,.6)");leaf(-r*.05,-r*.72,r*.9,r*.34,-.42,"#3f9447");ell(-r*.38,-r*.42,r*.2,r*.13,-.7,"rgba(255,255,255,.8)")}
  else if(k===1){g.beginPath();g.moveTo(-r*.62,-r*.98);g.quadraticCurveTo(-r*1.35,r*.75,r*.35,r*.92);g.quadraticCurveTo(r*.95,r*.95,r*1.02,r*.55);g.quadraticCurveTo(r*.02,r*.45,-r*.1,-r*.9);g.closePath();edge(r*.27);g.fillStyle="#ffdb3a";g.fill();g.strokeStyle="#e2a411";g.lineWidth=r*.09;g.lineCap="round";g.beginPath();g.moveTo(-r*.42,-r*.75);g.quadraticCurveTo(-r*.62,r*.5,r*.78,r*.68);g.stroke();ell(-r*.36,-r*.96,r*.27,r*.14,.12,"#6b4a1e");ell(r*.98,r*.72,r*.11,r*.2,.1,"#6b4a1e");ell(-r*.72,r*.05,r*.09,r*.3,.1,"rgba(255,255,255,.75)")}
  else if(k===2){g.beginPath();g.arc(0,r*.03,r*.93,0,TAU);edge(r*.24);q=g.createRadialGradient(-r*.35,-r*.35,r*.1,0,0,r);q.addColorStop(0,"#666fdc");q.addColorStop(1,"#2a2d7e");g.fillStyle=q;g.fill();star(0,-r*.22,r*.52,"#191a4d");star(0,-r*.22,r*.25,"#8f97f2");ell(-r*.52,r*.26,r*.12,r*.24,.55,"rgba(255,255,255,.5)")}
  else if(k===3){g.beginPath();g.moveTo(0,r*1.04);g.bezierCurveTo(-r*.62,r*.72,-r*1.12,-r*.02,-r*.86,-r*.5);g.bezierCurveTo(-r*.6,-r*.86,r*.6,-r*.86,r*.86,-r*.5);g.bezierCurveTo(r*1.12,-r*.02,r*.62,r*.72,0,r*1.04);g.closePath();edge(r*.24);q=g.createLinearGradient(0,-r,0,r);q.addColorStop(0,"#f2394c");q.addColorStop(1,"#c2122f");g.fillStyle=q;g.fill();[[-.5,-.12],[0,-.05],[.5,-.12],[-.28,.27],[.26,.27],[0,.62]].forEach(function(p){ell(p[0]*r,p[1]*r,r*.07,r*.11,0,"#ffe9a8")});for(i=-2;i<3;i++)leaf(0,-r*.74,r*.72,r*.2,Math.PI/2+i*.62,"#3f9447");ell(0,-r*.88,r*.09,r*.17,0,"#3f9447")}
  else if(k===4){g.beginPath();g.moveTo(0,-r*.88);g.bezierCurveTo(r*.52,-r*.88,r*.42,-r*.3,r*.64,-r*.02);g.bezierCurveTo(r*1.12,r*.56,r*.62,r*1.02,0,r*1.0);g.bezierCurveTo(-r*.62,r*1.02,-r*1.12,r*.56,-r*.64,-r*.02);g.bezierCurveTo(-r*.42,-r*.3,-r*.52,-r*.88,0,-r*.88);g.closePath();edge(r*.24);q=g.createLinearGradient(-r,0,r,0);q.addColorStop(0,"#dcf58a");q.addColorStop(1,"#9fd02c");g.fillStyle=q;g.fill();g.strokeStyle="#6b4a1e";g.lineWidth=r*.13;g.lineCap="round";g.beginPath();g.moveTo(0,-r*.82);g.lineTo(r*.1,-r*1.12);g.stroke();leaf(r*.08,-r*.95,r*.7,r*.24,-.1,"#3f9447");ell(-r*.4,r*.36,r*.14,r*.27,.3,"rgba(255,255,255,.8)");for(i=0;i<4;i++)ell(r*(.1+.18*(i%2)),r*(.25+.17*i),r*.045,r*.045,0,"rgba(90,130,10,.55)")}
  else{g.beginPath();for(i=0;i<16;i++){a=-Math.PI/2+i*TAU/16;q=i%2?r*.76:r*1.1;i?g.lineTo(Math.cos(a)*q,Math.sin(a)*q):g.moveTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath();edge(r*.2);g.fillStyle="#57b053";g.fill();g.beginPath();g.arc(0,0,r*.8,0,TAU);g.fillStyle="#ff86ba";g.fill();ell(0,0,r*.52,r*.52,0,"#fff");for(i=0;i<9;i++)ell(Math.cos(i*2.4)*r*.34*(i%3?1:.45),Math.sin(i*2.4)*r*.34*(i%3?1:.45),r*.055,r*.055,0,"#3a2340")}
}
/* a hard nut in its shell; with a husk of fibres it takes two knocks */
function nut(n,r){var i,q;g.beginPath();g.arc(0,0,r*.98,0,TAU);g.fillStyle="#3c2416";g.fill();q=g.createRadialGradient(-r*.3,-r*.35,r*.1,0,0,r);q.addColorStop(0,"#b57a45");q.addColorStop(1,"#6d4323");g.beginPath();g.arc(0,0,r*.88,0,TAU);g.fillStyle=q;g.fill();g.strokeStyle="rgba(60,34,18,.55)";g.lineWidth=r*.06;for(i=-3;i<4;i++){g.beginPath();g.moveTo(i*r*.2,-r*.84+Math.abs(i)*r*.07);g.quadraticCurveTo(i*r*.36,0,i*r*.2,r*.84-Math.abs(i)*r*.07);g.stroke()}
  ell(-r*.26,-r*.2,r*.13,r*.15,0,"#2c190e");ell(r*.26,-r*.2,r*.13,r*.15,0,"#2c190e");ell(0,r*.18,r*.15,r*.13,0,"#2c190e");ell(-r*.45,-r*.5,r*.16,r*.09,-.7,"rgba(255,236,200,.6)");
  if(n>1){g.save();g.beginPath();g.rect(-r*1.3,-r*.02,r*2.6,r*1.5);g.clip();g.beginPath();g.arc(0,0,r*1.06,0,TAU);g.fillStyle="#4d5a1c";g.fill();g.beginPath();g.arc(0,0,r*.97,0,TAU);g.fillStyle="#9fae45";g.fill();g.restore();g.fillStyle="#9fae45";g.strokeStyle="#4d5a1c";g.lineWidth=r*.08;g.lineJoin="round";g.beginPath();g.moveTo(-r*1.02,r*.06);for(i=0;i<9;i++)g.lineTo(-r*1.02+r*2.04*(i+.5)/9,i%2?r*.16:-r*.2),g.lineTo(-r*1.02+r*2.04*(i+1)/9,r*.12);g.lineTo(r*.9,r*.4);g.lineTo(-r*.9,r*.4);g.closePath();g.fill();g.beginPath();g.moveTo(-r*1.02,r*.06);for(i=0;i<9;i++)g.lineTo(-r*1.02+r*2.04*(i+.5)/9,i%2?r*.16:-r*.2),g.lineTo(-r*1.02+r*2.04*(i+1)/9,r*.12);g.stroke();for(i=-3;i<4;i++){g.beginPath();g.moveTo(i*r*.26,r*.3);g.lineTo(i*r*.17,r*.88);g.strokeStyle="rgba(77,90,28,.6)";g.lineWidth=r*.05;g.stroke()}}}
/* the long velvety fruit of the baobab */
function baobab(r){var q;g.strokeStyle="#5b4326";g.lineWidth=r*.16;g.lineCap="round";g.beginPath();g.moveTo(0,-r*.8);g.quadraticCurveTo(r*.05,-r*1.05,r*.22,-r*1.16);g.stroke();g.beginPath();g.ellipse(0,r*.08,r*.7,r*1.0,0,0,TAU);g.lineWidth=r*.36;g.strokeStyle="#ffcf3d";g.stroke();g.lineWidth=r*.18;g.strokeStyle="#fffdf4";g.stroke();q=g.createLinearGradient(-r*.7,0,r*.7,0);q.addColorStop(0,"#b9bd6b");q.addColorStop(.45,"#8c9447");q.addColorStop(1,"#565f28");g.fillStyle=q;g.fill();g.strokeStyle="rgba(60,68,24,.45)";g.lineWidth=r*.06;for(var i=-1;i<2;i++){g.beginPath();g.moveTo(i*r*.16,-r*.84);g.quadraticCurveTo(i*r*.5,r*.08,i*r*.16,r*1.0);g.stroke()}ell(-r*.3,-r*.36,r*.1,r*.26,.25,"rgba(255,255,255,.55)");
  g.fillStyle="#fffdf4";g.strokeStyle="#4a3a12";g.lineWidth=r*.09;g.lineJoin="round";g.beginPath();g.moveTo(-r*.13,-r*.12);g.lineTo(r*.13,-r*.12);g.lineTo(r*.13,r*.22);g.lineTo(r*.34,r*.22);g.lineTo(0,r*.62);g.lineTo(-r*.34,r*.22);g.lineTo(-r*.13,r*.22);g.closePath();g.stroke();g.fill()}
/* the egg of the elephant bird: a big one, painted with its fruit */
function egg(k,r){var i,q,c=JUICE[k];for(i=0;i<9;i++)leaf(0,r*.86,r*1.15,r*.13,Math.PI+i*Math.PI/8,i%2?"#c9963f":"#a87a2c");g.beginPath();g.moveTo(0,-r*1.08);g.bezierCurveTo(r*.66,-r*1.05,r*.98,-r*.1,r*.86,r*.36);g.bezierCurveTo(r*.72,r*1.06,-r*.72,r*1.06,-r*.86,r*.36);g.bezierCurveTo(-r*.98,-r*.1,-r*.66,-r*1.05,0,-r*1.08);g.closePath();g.lineWidth=r*.3;g.strokeStyle=c;g.stroke();g.lineWidth=r*.12;g.strokeStyle="#fff";g.stroke();q=g.createRadialGradient(-r*.3,-r*.4,r*.1,0,0,r*1.2);q.addColorStop(0,"#fffdf2");q.addColorStop(1,"#ecd9ae");g.fillStyle=q;g.fill();[[-.55,-.35,.12],[.5,-.5,.1],[.62,.2,.13],[-.66,.26,.1],[-.12,-.84,.08],[.2,.84,.11],[-.34,.76,.09]].forEach(function(p){ell(p[0]*r,p[1]*r,p[2]*r,p[2]*r*.85,.4,c)});g.save();g.translate(0,r*.08);g.scale(.52,.52);fruit(k,r);g.restore()}
/* the hawk */
function hawkSits(r){var i;g.beginPath();g.arc(0,0,r*1.12,0,TAU);var q=g.createLinearGradient(-r,-r,r,r);["#ff9a2b","#ffd52e","#a9d934","#4b9fe0","#b566ff","#ff7db3"].forEach(function(c,i){q.addColorStop(i/5,c)});g.fillStyle=q;g.fill();ell(0,0,r*.92,r*.92,0,"#fff7e2");
  g.fillStyle="#6b4529";g.beginPath();g.moveTo(-r*.5,-r*.1);g.quadraticCurveTo(-r*.95,r*.5,-r*.4,r*.86);g.quadraticCurveTo(0,r*1.02,r*.4,r*.86);g.quadraticCurveTo(r*.95,r*.5,r*.5,-r*.1);g.closePath();g.fill();ell(0,r*.34,r*.4,r*.5,0,"#f0dcb8");for(i=0;i<6;i++)ell((i%2?.14:-.14)*r+(i>3?0:0),r*(.12+.16*Math.floor(i/2)),r*.05,r*.08,0,"#8c6239");
  ell(0,-r*.38,r*.5,r*.44,0,"#8c6239");ell(0,-r*.24,r*.36,r*.26,0,"#f0dcb8");ell(-r*.22,-r*.42,r*.15,r*.16,0,"#fff");ell(r*.22,-r*.42,r*.15,r*.16,0,"#fff");ell(-r*.2,-r*.41,r*.08,r*.1,0,"#1a1820");ell(r*.2,-r*.41,r*.08,r*.1,0,"#1a1820");g.strokeStyle="#3a2414";g.lineWidth=r*.09;g.lineCap="round";g.beginPath();g.moveTo(-r*.4,-r*.64);g.lineTo(-r*.1,-r*.52);g.moveTo(r*.4,-r*.64);g.lineTo(r*.1,-r*.52);g.stroke();g.fillStyle="#ffb02e";g.strokeStyle="#7a4a10";g.lineWidth=r*.05;g.beginPath();g.moveTo(-r*.13,-r*.28);g.quadraticCurveTo(0,-r*.4,r*.13,-r*.28);g.quadraticCurveTo(r*.05,-r*.02,0,r*.02);g.quadraticCurveTo(-r*.05,-r*.02,-r*.13,-r*.28);g.closePath();g.fill();g.stroke()}
function hawkFlies(s,f){g.save();g.scale(s,s);g.strokeStyle="#2b1a10";g.lineWidth=2.4;g.lineJoin="round";for(var m=-1;m<2;m+=2){g.fillStyle="#8c6239";g.beginPath();g.moveTo(m*5,-4);g.quadraticCurveTo(m*26,-22-f*16,m*56,-10-f*30);for(var i=0;i<4;i++){g.lineTo(m*(50-i*11),2-f*(20-i*5)+i*2);g.lineTo(m*(46-i*11),-3-f*(18-i*5)+i*2)}g.quadraticCurveTo(m*8,12,m*4,10);g.closePath();g.fill();g.stroke();g.fillStyle="#f0dcb8";g.beginPath();g.moveTo(m*8,-1);g.quadraticCurveTo(m*22,-12-f*10,m*38,-6-f*18);g.quadraticCurveTo(m*22,2-f*6,m*9,6);g.closePath();g.fill()}
  g.fillStyle="#6b4529";g.beginPath();g.moveTo(-6,10);g.lineTo(-12,34);g.lineTo(0,29);g.lineTo(12,34);g.lineTo(6,10);g.closePath();g.fill();g.stroke();g.beginPath();g.ellipse(0,2,9.5,18,0,0,TAU);g.fillStyle="#8c6239";g.fill();g.stroke();g.beginPath();g.arc(0,-17,8.5,0,TAU);g.fill();g.stroke();g.fillStyle="#ffb02e";g.beginPath();g.moveTo(-4,-22);g.lineTo(0,-32);g.lineTo(4,-22);g.closePath();g.fill();g.stroke();ell(-4,-19,2,2,0,"#fff");ell(4,-19,2,2,0,"#fff");g.restore()}
/* what lies on or under a fruit */
function vines(n,r){var i,s;for(s=0;s<n;s++){g.save();if(s)g.scale(-1,1);[["#2f5d20",r*.3],["#6fae3d",r*.17]].forEach(function(q){g.strokeStyle=q[0];g.lineWidth=q[1];g.lineCap="round";g.beginPath();g.moveTo(-r*1.12,-r*.52);g.bezierCurveTo(-r*.3,-r*1.0,r*.2,r*.1,r*1.12,-r*.2);g.moveTo(-r*1.12,r*.42);g.bezierCurveTo(-r*.4,r*.1,r*.3,r*1.1,r*1.12,r*.56);g.stroke()});[[-.62,-.66,-1.2],[.3,-.24,.9],[-.42,.38,1.9],[.62,.72,-.7]].forEach(function(p){vleaf(p[0]*r,p[1]*r,r*.5,r*.2,p[2],"#8fce4c","#4d8a2a")});g.restore()}
  if(n>1){for(i=0;i<5;i++)ell(Math.cos(i*TAU/5)*r*.17,Math.sin(i*TAU/5)*r*.17,r*.15,r*.15,0,"#ffd0e4");ell(0,0,r*.12,r*.12,0,"#ffb400")}}
function litter(n,s){var i,a,c=n>1?["#3f8f43","#56a850","#2f7437"]:["#8ccf52","#a5e068","#74b842"];g.save();round(-s*.47,-s*.47,s*.94,s*.94,s*.2);g.clip();g.fillStyle=n>1?"#2f7437":"#7cc04a";g.fillRect(-s/2,-s/2,s,s);for(i=0;i<(n>1?15:11);i++){a=i*2.4;vleaf(Math.cos(a)*s*.3-Math.cos(i*1.7)*s*.2,Math.sin(a)*s*.3-Math.sin(i*1.7)*s*.2,s*.46,s*.17,i*1.7,c[i%3],"rgba(24,70,20,.45)")}g.restore();for(i=0;i<4;i++){a=Math.PI/4+i*Math.PI/2;vleaf(Math.cos(a)*s*.42,Math.sin(a)*s*.42,s*.26,s*.1,a+.8,c[i%3],"rgba(24,70,20,.45)")}}
function band(s,r){g.save();if(s===2)g.rotate(Math.PI/2);var i;for(i=-1;i<2;i+=2){g.beginPath();g.moveTo(i*r*1.0,-r*.34);g.lineTo(i*r*1.44,0);g.lineTo(i*r*1.0,r*.34);g.closePath();g.lineJoin="round";g.lineWidth=r*.18;g.strokeStyle="#2c2a35";g.stroke();g.fillStyle="#fff";g.fill()}g.beginPath();g.moveTo(-r*1.02,r*.02);g.quadraticCurveTo(0,r*.32,r*1.02,r*.02);g.lineWidth=r*.62;g.lineCap="round";g.strokeStyle="#fffdf4";g.stroke();g.lineWidth=r*.46;g.strokeStyle="#2c2a35";g.stroke();g.lineCap="butt";g.strokeStyle="#f8f6f1";for(i=0;i<5;i++){var u=(i+.55)/5.1,x=-r*1.02+u*r*2.04,y=r*.02+Math.sin(u*Math.PI)*r*.15,x2=x+r*.2;g.beginPath();g.moveTo(x,y);g.lineTo(x2,r*.02+Math.sin((u+.1)*Math.PI)*r*.15);g.stroke()}g.restore()}
/* a little chameleon that sits on a fruit; its colour is the next fruit */
function chameleon(c,r){g.save();g.translate(0,r*.34);g.lineCap="round";[["#fffdf4",r*.44],["#24301c",r*.36],[c,r*.24]].forEach(function(q){g.strokeStyle=q[0];g.lineWidth=q[1];g.beginPath();g.arc(-r*.66,r*.06,r*.22,Math.PI*.2,Math.PI*1.9);g.stroke()});g.beginPath();g.moveTo(-r*.6,r*.3);g.quadraticCurveTo(-r*.3,-r*.42,r*.3,-r*.34);g.lineTo(r*.42,-r*.66);g.quadraticCurveTo(r*1.12,-r*.4,r*1.1,r*.06);g.quadraticCurveTo(r*.7,r*.24,r*.4,r*.24);g.quadraticCurveTo(0,r*.46,-r*.6,r*.3);g.closePath();g.lineJoin="round";g.lineWidth=r*.3;g.strokeStyle="#fffdf4";g.stroke();g.lineWidth=r*.13;g.strokeStyle="#24301c";g.stroke();g.fillStyle=c;g.fill();for(var i=0;i<3;i++)stroke([[-r*.24+i*r*.22,-r*.18-i*r*.02],[-r*.2+i*r*.22,r*.2]],r*.07,"rgba(255,255,255,.55)");ell(r*.68,-r*.18,r*.2,r*.2,0,"#fff");ell(r*.74,-r*.2,r*.09,r*.1,0,"#1a1820");stroke([[r*.72,r*.08],[r*1.02,r*.02]],r*.06,"#24301c");stroke([[-r*.2,r*.34],[-r*.24,r*.5]],r*.13,"#24301c");stroke([[r*.24,r*.3],[r*.24,r*.48]],r*.13,"#24301c");g.restore()}

/* ---- lemurs ---- */
var SK={b:"#8d8893",l:"#77727d",a:"#f3f0ea",m:"#2c2a35",f:"#f8f6f1",e:"#ffb02e"};
function face(o){ /* o: lx ly look, open mouth, shut eyes, sad, wide, shade */
  ell(-15,-14,7.4,9.6,-.5,"#fffdf8");ell(15,-14,7.4,9.6,.5,"#fffdf8");ell(-15,-13,4,5.8,-.5,"#d9b7b4");ell(15,-13,4,5.8,.5,"#d9b7b4");ell(0,-3,20,17,0,SK.b);ell(0,.5,16.6,13.8,0,SK.f);
  var ly=o.ly||0,lx=o.lx||0,ey=-2.4+ly*1.4,w=o.wide?1.12:1;ell(-7.2+lx*.6,ey,6.9*w,7.6*w,.22,SK.m);ell(7.2+lx*.6,ey,6.9*w,7.6*w,-.22,SK.m);
  if(o.shut){g.strokeStyle=SK.e;g.lineWidth=2.6;g.lineCap="round";[-7.2,7.2].forEach(function(x){g.beginPath();if(o.shut>1)g.arc(x,ey-1.4,3.8,Math.PI*.12,Math.PI*.88);else g.arc(x,ey+2,3.8,Math.PI*1.12,Math.PI*1.88);g.stroke()})}
  else{ell(-7.2+lx*.6,ey,4.8*w,4.8*w,0,SK.e);ell(7.2+lx*.6,ey,4.8*w,4.8*w,0,SK.e);var pr=o.wide?1.7:2.3;ell(-7.2+lx*2.4,ey+ly*2,pr,pr,0,"#1a1820");ell(7.2+lx*2.4,ey+ly*2,pr,pr,0,"#1a1820");ell(-8.4+lx*2.4,ey-1.3+ly*2,.9,.9,0,"#fff");ell(6+lx*2.4,ey-1.3+ly*2,.9,.9,0,"#fff")}
  ell(-12,5.4,3,2,0,"rgba(255,140,140,.4)");ell(12,5.4,3,2,0,"rgba(255,140,140,.4)");
  var m=o.open||0;if(m>.08){ell(0,7.4+m*2.2,3.8+m*3.2,1.4+m*5,0,"#7d2c33");ell(0,9.4+m*3.6,2.4+m*2,.8+m*1.8,0,"#ff8d8d")}else{g.strokeStyle=SK.m;g.lineWidth=1.5;g.lineCap="round";g.beginPath();if(o.sad)g.arc(0,12,4,Math.PI*1.2,Math.PI*1.8);else{g.arc(-2.6,6,2.7,.1,Math.PI-.3);g.moveTo(5.2,6.3);g.arc(2.6,6,2.7,.1,Math.PI-.3)}g.stroke()}
  ell(0,3.6+ly*.6,4,2.8,0,SK.m);
  if(o.shade){var d=(1-o.shade)*-46;g.fillStyle="#17141f";g.save();g.translate(0,d);g.rotate((1-o.shade)*.5);round(-16,-8,14.6,11,4);g.fill();round(1.4,-8,14.6,11,4);g.fill();stroke([[-17,-6.6],[17,-6.6]],2.6,"#17141f");g.strokeStyle="rgba(255,255,255,.6)";g.lineWidth=2;g.beginPath();g.moveTo(-12.5,-1);g.lineTo(-8,-5.6);g.moveTo(5,-1);g.lineTo(9.5,-5.6);g.stroke();g.restore()}
  if(o.sad){ell(18,-4+(o.t||0)*9,2,3,0,"rgba(120,205,255,"+(1-(o.t||0))+")")}}
function tailRings(pts,w){var i;for(i=1;i<pts.length;i++){g.lineCap="round";g.strokeStyle="#fffdf4";g.lineWidth=w+4;g.beginPath();g.moveTo(pts[i-1][0],pts[i-1][1]);g.lineTo(pts[i][0],pts[i][1]);g.stroke()}for(i=1;i<pts.length;i++){g.strokeStyle=i%2?"#f3f0ea":"#2c2a35";g.lineWidth=w-i*.12;g.beginPath();g.moveTo(pts[i-1][0],pts[i-1][1]);g.lineTo(pts[i][0],pts[i][1]);g.stroke()}}
/* our lemur sits on the log and lives with every move; feet at 0,0, about 104 high */
function lemur(o){
  var t=o.t,i,pts=[],b=Math.sin(t*2.6)*.014,sw=Math.sin(t*1.7)*6+Math.sin(t*9)*(o.joy?5:0);g.save();g.scale(1+(o.sq||0)*.5-b,1-(o.sq||0)*.5+b);if(o.spin){g.translate(0,-40);g.rotate(o.spin);g.translate(0,40)}
  for(i=0;i<=17;i++){var u=i/17;pts.push([16+30*Math.sin(u*2.2)+sw*u*u,-12+18*Math.sin(u*2.6)-(u>.3?(u-.3)*118:0)+ (u>.86?(u-.86)*40:0)])}if(o.joy)pts=pts.map(function(p,i){return[p[0],p[1]-i*.8]});tailRings(pts,15);
  /* legs over the edge of the log */
  stroke([[-10,-12],[-17,-3],[-14,7]],9.5,SK.l);stroke([[10,-12],[17,-3],[14,7]],9.5,SK.l);ell(-14,9,6.4,4.6,.2,SK.m);ell(14,9,6.4,4.6,-.2,SK.m);
  ell(0,-27,20,24,0,SK.b);ell(0,-24,13,19,0,SK.a);
  var a=o.arms||0,L,R;/* 0 rest, 1 up, 2 clap, 3 on the cheeks, 4 eat */
  if(a===1){var w=Math.sin(t*16)*5;L=[[-15,-38],[-29,-56],[-29+w,-78]];R=[[15,-38],[29,-56],[29+w,-78]]}else if(a===2){var c=Math.abs(Math.sin(t*13))*8;L=[[-15,-38],[-24,-28],[-4-c,-34]];R=[[15,-38],[24,-28],[4+c,-34]]}else if(a===4){L=[[-15,-38],[-22,-28],[-7,-42]];R=[[15,-38],[22,-28],[7,-42]]}else{L=[[-15,-38],[-23,-25],[-13,-14]];R=[[15,-38],[23,-25],[13,-14]]}
  if(a!==3&&a!==1){stroke(L,8,SK.l);stroke(R,8,SK.l);ell(L[2][0],L[2][1],5,5,0,SK.m);ell(R[2][0],R[2][1],5,5,0,SK.m)}
  g.save();g.translate((o.lx||0)*2.4,-62+(o.ly||0)*1.5);g.rotate((o.lx||0)*.08+(o.tilt||0));g.scale(1.22,1.22);face(o);g.restore();
  if(a===1){stroke(L,8,SK.l);stroke(R,8,SK.l);ell(L[2][0],L[2][1],5.4,5.4,0,SK.m);ell(R[2][0],R[2][1],5.4,5.4,0,SK.m)}
  if(a===3){stroke([[-15,-36],[-30,-38],[-21,-52]],8,SK.l);stroke([[15,-36],[30,-38],[21,-52]],8,SK.l);ell(-20,-53,5.6,5.6,0,SK.m);ell(20,-53,5.6,5.6,0,SK.m)}
  g.restore()}
/* a baby: head and a little body */
function baby(s,o){g.save();g.scale(s,s);var i,pts=[];for(i=0;i<=9;i++){var u=i/9;pts.push([9+15*Math.sin(u*2.3),-6-u*34+Math.sin((o.t||0)*4+u*3)*2])}if(!o.head)tailRings(pts,8);if(!o.head){ell(0,-11,12,12,0,SK.b);ell(0,-9,7.4,8.6,0,SK.a);ell(-6,0,4.6,3.2,0,SK.m);ell(6,0,4.6,3.2,0,SK.m)}g.translate(0,o.head?0:-29);face(o);g.restore()}
/* one that runs: seen from the side, always to the right */
function runner(s,t){var r=Math.sin(t*34),i,pts=[];g.save();g.scale(s,s);for(i=0;i<=13;i++){var u=i/13;pts.push([-17-u*42,-20-Math.sin(u*3+t*20)*5-u*10])}tailRings(pts,10);stroke([[-12,-14],[-16-r*12,-6],[-20-r*15,0]],7,SK.l);stroke([[-8,-14],[-8+r*12,-6],[-10+r*15,0]],7,SK.l);stroke([[14,-14],[17+r*10,-6],[20+r*14,0]],6.4,SK.l);stroke([[11,-14],[10-r*10,-6],[9-r*14,0]],6.4,SK.l);ell(0,-20,21,11.5,-.06,SK.b);ell(2,-15.4,15,6,-.06,SK.a);g.save();g.translate(24,-31);g.scale(.74,.74);face({lx:1,ly:0,open:.55});g.restore();g.restore()}
/* the big foot of the elephant bird */
function foot(r,c){g.fillStyle=c;g.beginPath();[[-.62,-.72],[0,-1.02],[.62,-.72]].forEach(function(p){g.moveTo(-.2*r,.34*r);g.quadraticCurveTo(p[0]*r*.7-.2*r,p[1]*r*.3,p[0]*r-.1*r,p[1]*r);g.lineTo(p[0]*r*1.04+.02*r,p[1]*r*1.12);g.lineTo(p[0]*r+.12*r,p[1]*r);g.quadraticCurveTo(p[0]*r*.7+.2*r,p[1]*r*.3,.2*r,.34*r);g.closePath()});g.fill();ell(0,r*.42,r*.3,r*.34,0,c)}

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
/* ---- music: quiet loops from our own pieces, next to the page; silent while the page is hidden ---- */
var bgm=(function(){var LEN={piano:102.807347,ballad:91.440363,swing:33.965442,fifties:39.170068,sixties:38.695238},cur=null,bufs={},busy={},last=null;
  function load(ac,n){if(bufs[n]||busy[n])return;busy[n]=1;fetch("music/"+n+".mp3").then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(a){return new Promise(function(ok,no){var p=ac.decodeAudioData(a,ok,no);if(p&&p.catch)p.catch(no)})}).then(function(b){bufs[n]=b},function(){setTimeout(function(){busy[n]=0},15000)})}
  document.addEventListener("visibilitychange",function(){if(last)try{document.hidden?last.suspend():last.resume()}catch(e){}});
  return function(ac,n,v){if(!ac||location.protocol==="file:")return;last=ac;if(ac.state!=="running")return;
    if(!cur||cur.n!==n){if(v>0)load(ac,n);if(bufs[n]){if(cur){cur.g.gain.setTargetAtTime(0,ac.currentTime,.4);cur.s.stop(ac.currentTime+2.5)}var g=ac.createGain(),s=ac.createBufferSource();g.gain.value=0;s.buffer=bufs[n];s.loop=true;s.loopStart=.1;s.loopEnd=.1+LEN[n];s.connect(g);g.connect(ac.destination);s.start(0,.1);cur={n:n,g:g,s:s,v:0}}}
    if(cur&&cur.n===n&&cur.v!==v){cur.v=v;cur.g.gain.cancelScheduledValues(ac.currentTime);cur.g.gain.setTargetAtTime(v,ac.currentTime,v?.7:.08)}}})();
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
window.lemurmatch=hook;size();toMenu();requestAnimationFrame(loop);})();