cd /home/claude/fling && /home/claude/cf/node_modules/.bin/esbuild game.js --bundle --minify --format=iife --target=es2020 --legal-comments=none --outfile=game.min.js --log-level=warning && python3 - <<'PY'
js=open('game.min.js',encoding='utf-8').read(); assert '</script' not in js
html='''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Tail Fling</title>
<!-- Physics: Planck.js 1.4.2, MIT License, Copyright (c) Erin Catto, Ali Shakiba -->
<style>
  html,body{margin:0;height:100%;background:#3fa7b8;overflow:hidden;overscroll-behavior:none}
  canvas{display:block;width:100vw;height:100vh;height:100dvh;touch-action:none;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
</style>
</head>
<body>
<canvas id="c" tabindex="0" role="img" aria-label="Tail Fling: pull the lemur back, let go, and knock every fruit to the ground"></canvas>
<script>'''+js+'''</script>
</body>
</html>
'''
open('index.html','w',encoding='utf-8').write(html); print(len(html.encode()))
PY
