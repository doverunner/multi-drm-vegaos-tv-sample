#!/usr/bin/env bash

set -e

echo "Starting Shaka Player artifacts integration"

echo "Removing default ShakaPlayer.ts (using custom version instead)"
rm -f shaka-player/shaka-rel/src/shakaplayer/ShakaPlayer.ts

echo "Copying custom source files and polyfills to src/w3cmedia/"
cp -R shaka-player/shaka-rel/src/. ../src/w3cmedia/

echo "Copying built Shaka Player distribution files"
cp -R shaka-player/dist/. ../src/w3cmedia/shakaplayer/dist/

echo "Removing test/example files"
rm -f ../src/w3cmedia/AppNonAdaptive.tsx
rm -f ../src/w3cmedia/AppNonAdaptiveVideo.tsx
rm -f ../src/w3cmedia/AppPreBuffering.tsx
rm -f ../src/w3cmedia/AppPreBufferingAds.tsx
rm -f ../src/w3cmedia/AppPreBufferingPlaylist.tsx

echo "Cleaning up obsolete files"
rm -f ../src/w3cmedia/shakaplayer/dist/wrapper.js

echo "Shaka Player integration completed."
