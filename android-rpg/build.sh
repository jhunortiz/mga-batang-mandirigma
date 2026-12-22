#!/bin/sh
# Bundles src/ into www/game.js
cd "$(dirname "$0")" && npx esbuild src/main.js --bundle --minify --target=chrome80 --outfile=www/game.js
