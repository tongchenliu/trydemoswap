#!/bin/sh
# cover.webp from src/cover.js, and three screenshots of the real game
cd "$(dirname "$0")/.."; ${ESBUILD:-/home/claude/cf/node_modules/.bin/esbuild} src/cover.js --bundle --format=iife --outfile=/tmp/cover.js --log-level=error && printf '<meta charset=utf-8><style>body{margin:0}canvas{display:block;width:100vw;height:100vh}</style><canvas id=c></canvas><script src=/tmp/cover.js></script>' > /tmp/cover.html && python3 tools/pictures.py
