import re
r=lambda f:open('/home/claude/slash/'+f,encoding='utf8').read().rstrip()
g=r('game.js'); bg=open('/home/claude/music/bgm.js',encoding='utf8').read().rstrip()
for k,v in (('lemur',r('lemur.js')),('art',r('art.js')),('view',r('view.js')),('bgm',bg)):
    assert g.count('//@'+k)==1; g=g.replace('//@'+k,v)
TEST='hook.frame=frame;hook.draw=function(){draw()};hook.start=start;hook.run=function(s){return eval(s)};'
def page(js): return '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Tail Slash</title>
<style>
  html,body{margin:0;height:100%;background:#e6efe6;overflow:hidden;overscroll-behavior:none}
  canvas{display:block;width:100vw;height:100vh;height:100dvh;touch-action:none;cursor:crosshair;outline:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
</style>
</head>
<body>
<canvas id="c" tabindex="0" role="img" aria-label="Tail Slash: swipe to cut the flying fruit with the lemur's tail"></canvas>
<script>
"use strict";
(function(){
'''+js+'''
})();
</script>
</body>
</html>
'''
a=page(g.replace('//@test','')); open('/home/claude/slash/index.html','w',encoding='utf8').write(a)
t=page(g.replace('//@test',TEST)); open('/home/claude/slash/test.html','w',encoding='utf8').write(t)
open('/tmp/slash.js','w').write(re.search(r'<script>(.*)</script>',a,re.S).group(1)); print(len(a.encode()))
