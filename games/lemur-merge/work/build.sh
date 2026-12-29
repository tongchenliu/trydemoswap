#!/bin/sh
cd "$(dirname "$0")"; E=${ESBUILD:-/home/claude/cf/node_modules/.bin/esbuild}
python3 - <<'PY'
v=open('view.js',encoding='utf8').read(); b=open('/home/claude/music/bgm.js',encoding='utf8').read(); assert v.count('/*BGM*/')==1; open('main.gen.js','w',encoding='utf8').write(v.replace('/*BGM*/',b))
PY
$E main.gen.js --bundle --minify --format=iife --target=es2020 --legal-comments=none --outfile=/tmp/merge.min.js --log-level=warning || exit 1
python3 - <<'PY'
js=open('/tmp/merge.min.js',encoding='utf8').read().replace('</script','<\\/script')
open('../index.html','w',encoding='utf8').write('<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>Lemur Merge</title>\n<style>\n  html,body{margin:0;height:100%;background:#b7a44b;overflow:hidden;overscroll-behavior:none}\n  canvas{display:block;width:100vw;height:100vh;height:100dvh;touch-action:none;cursor:pointer;outline:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}\n</style>\n</head>\n<body>\n<canvas id="c" tabindex="0" role="img" aria-label="Lemur Merge: drop fruit into the basket, two alike become a bigger one"></canvas>\n<script>'+js+'</script>\n</body>\n</html>\n')
import os; print(os.path.getsize('../index.html'),'bytes')
PY
