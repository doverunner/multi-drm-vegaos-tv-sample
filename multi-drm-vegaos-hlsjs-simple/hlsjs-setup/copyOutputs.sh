#!/usr/bin/env bash

set -e

cd "$(dirname "$0")"

REL_DIR="hls.js/hls-rel"
DEST="../src/w3cmedia"

echo "Starting hls.js artifacts integration"

echo "Removing default HlsJsPlayer.ts (using custom version instead)"
rm -f "$REL_DIR/src/hlsjsplayer/HlsJsPlayer.ts"

echo "Copying player interfaces to src/w3cmedia/"
cp -R "$REL_DIR/src/." "$DEST/"

echo "Copying polyfills to src/w3cmedia/polyfills/"
mkdir -p "$DEST/polyfills"
cp -R "$REL_DIR/polyfills/." "$DEST/polyfills/"

echo "Copying built hls.js distribution files"
rm -rf "$DEST/hlsjsplayer/dist"
mkdir -p "$DEST/hlsjsplayer/dist"
cp -R hls.js/dist/. "$DEST/hlsjsplayer/dist/"

echo "Removing example files"
rm -f "$DEST/AppPreBuffering.tsx"

echo "hls.js integration completed."
