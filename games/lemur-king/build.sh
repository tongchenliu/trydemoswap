#!/bin/sh
# one self-contained index.html
cd "$(dirname "$0")"; E=${ESBUILD:-/home/claude/cf/node_modules/.bin/esbuild}
$E src/main.js --bundle --minify --format=iife --target=es2020 --legal-comments=none --outfile=/tmp/king.min.js --log-level=warning || exit 1
python3 - <<'PY'
js=open('/tmp/king.min.js',encoding='utf-8').read().replace('</script','<\\/script')
lic=open('node_modules/planck/LICENSE.txt',encoding='utf-8').read().strip().replace('--','- -')
open('index.html','w',encoding='utf-8').write('<!DOCTYPE html>\n<!-- 狐猴大王 / Lemur King, by DemoSwap. \nPhysics in Tail Fling: Planck.js 1.4.2\n'+lic+' -->\n<html lang="zh"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no"><title>狐猴大王</title><style>html,body{margin:0;height:100%;overflow:hidden;background:#2a1c2b;overscroll-behavior:none}canvas{display:block;width:100vw;height:100vh;height:100dvh;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;outline:0}</style></head><body><canvas id="c" tabindex="0"></canvas><script>'+js+'</script></body></html>\n')
PY
ls -l index.html | awk '{print $5" bytes"}'
