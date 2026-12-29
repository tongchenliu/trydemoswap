core=open('core.js',encoding='utf8').read().split('if(typeof module')[0].rstrip();bgm=open('/home/claude/music/bgm.js',encoding='utf8').read().rstrip()
view=open('view.js',encoding='utf8').read(); assert view.count('/*BGM*/')==1
js=core+'\n\n'+open('art.js',encoding='utf8').read()+'\n'+view.replace('/*BGM*/',bgm)+'\n'+open('draw.js',encoding='utf8').read().rstrip()
html='''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Lemur Match</title>
<style>
  html,body{margin:0;height:100%;background:#3f9a78;overflow:hidden;overscroll-behavior:none}
  canvas{display:block;width:100vw;height:100vh;height:100dvh;touch-action:none;cursor:pointer;outline:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
</style>
</head>
<body>
<canvas id="c" tabindex="0" role="img" aria-label="Lemur Match"></canvas>
<script>
"use strict";
(function(){
'''+js+'''
})();
</script>
</body>
</html>
'''
open('../index.html','w',encoding='utf8').write(html);open('all.js','w',encoding='utf8').write('"use strict";(function(){'+js+'})();');print(len(html.encode()))
