#!/bin/sh
# one self-contained index.html; the music lies next to it in music/sixties.mp3
cd "$(dirname "$0")"; (cat src/game.js; cat /home/claude/music/bgm.js; cat src/view.js) > src/.all.js
/home/claude/cf/node_modules/.bin/esbuild src/.all.js --bundle --minify --format=iife --target=es2020 --legal-comments=none --outfile=/tmp/pile.min.js --log-level=warning || exit 1
python3 - <<'PY'
js=open('/tmp/pile.min.js',encoding='utf-8').read().replace('</script','<\\/script')
open('index.html','w',encoding='utf-8').write('<!DOCTYPE html>\n<html lang="zh">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>Lemur Pile</title>\n<style>\n  html,body{margin:0;height:100%;background:#4fa58c;overflow:hidden;overscroll-behavior:none}\n  canvas{display:block;width:100vw;height:100vh;height:100dvh;touch-action:none;cursor:pointer;outline:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}\n</style>\n</head>\n<body>\n<canvas id="c" tabindex="0" role="img" aria-label="Lemur Pile: tap to let go, the pile grows"></canvas>\n<script>'+js+'</script>\n</body>\n</html>\n')
PY
rm -f src/.all.js; mkdir -p music; cp /home/claude/music/sixties.mp3 music/; ls -l index.html | awk '{print $5" bytes"}'
