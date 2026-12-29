/* ---- the rules, without any picture: one call to move() gives everything that happens, step by step ---- */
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
if(typeof module!=="undefined")module.exports={Round:Round,LEVELS:LEVELS,ENDLESS:ENDLESS};
