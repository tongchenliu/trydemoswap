#!/bin/sh
cd "$(dirname "$0")/.." && ${ESBUILD:-/home/claude/cf/node_modules/.bin/esbuild} tools/balance.mjs --bundle --platform=node --format=esm --outfile=tools/.b.mjs --log-level=error && node tools/.b.mjs; rm -f tools/.b.mjs
