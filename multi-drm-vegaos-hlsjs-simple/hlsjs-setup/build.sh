#!/usr/bin/env bash

set -e

export VERSION="1.5.11"
export RELEASE="1.7"
TARBALL="hls-rel-v${VERSION}-r${RELEASE}-devices_scope.tar.gz"
BRANCH="amz_${VERSION}"
REPO_DIR="hls.js"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

cd "$SCRIPT_DIR"

reset_hlsjs_state() {
    echo "Resetting hls.js state"
    cd "$REPO_DIR"

    git am --abort >/dev/null 2>&1 || true
    git reset --hard HEAD >/dev/null 2>&1
    git clean -fdx >/dev/null 2>&1

    git checkout --detach "v$VERSION" >/dev/null 2>&1
    git branch -D "$BRANCH" >/dev/null 2>&1 || true

    echo "hls.js state has been reset"
    cd ..
}

validate_integration() {
    echo "Validating hls.js integration"
    node --check dist/hls.mjs
}

is_hlsjs_repo_valid() {
    [ -d "$REPO_DIR" ] && \
    (cd "$REPO_DIR" && \
     git rev-parse --git-dir >/dev/null 2>&1 && \
     git rev-parse --verify --quiet "refs/tags/v$VERSION" >/dev/null)
}

cleanup_on_failure() {
    echo "Build failed. Resetting state"
    cd "$SCRIPT_DIR"
    if [[ -d "$REPO_DIR" ]]; then
        reset_hlsjs_state
    fi
    exit 1
}

trap cleanup_on_failure ERR

echo "Starting hls.js v$VERSION-r$RELEASE integration for Vega OS"

if [ ! -f "$TARBALL" ]; then
    echo "Error: ${TARBALL} not found in hlsjs-setup directory"
    echo "Please place the tarball in the hlsjs-setup directory and re-run."
    exit 1
fi

if [ ! -d "$REPO_DIR" ]; then
    echo "Cloning official hls.js repository from GitHub"
    git clone https://github.com/video-dev/hls.js.git "$REPO_DIR"
elif is_hlsjs_repo_valid; then
    echo "hls.js repository already exists"
    reset_hlsjs_state
else
    echo "Error: $REPO_DIR directory is corrupted or missing tag v$VERSION"
    echo "Please run: npm run clean"
    exit 1
fi

echo "Entering hls.js directory"
cd "$REPO_DIR"

echo "Creating branch '$BRANCH' from tag v$VERSION"
git checkout -b "$BRANCH" "v$VERSION"

echo "Copying hls.js tarball with Vega OS patches"
cp "../$TARBALL" .

echo "Extracting patches, polyfills, and source files"
tar -xzf "$TARBALL"

echo "Applying patches for Vega OS compatibility"
git apply -3 hls-rel/hls-patch/*.patch

echo "Installing hls.js build dependencies"
npm install --no-audit --no-fund

echo "Building hls.js bundles"
# Bundles only (dist/*.js, dist/*.mjs). Type declarations are not used by the
# app, and generating them here would also load the app's node_modules/@types.
npx --no-install rollup --config

echo "Returning to hlsjs-setup directory"
cd ..

echo "Adding TypeScript no-check directives to prevent linting issues"
LINE_TO_ADD="// @ts-nocheck"
DIRECTORIES=("$REPO_DIR/hls-rel/src" "$REPO_DIR/hls-rel/polyfills")

for DIRECTORY in "${DIRECTORIES[@]}"; do
    find "$DIRECTORY" -type f \( -name "*.ts" -o -name "*.tsx" \) | while read -r file; do
        if ! grep -qF "$LINE_TO_ADD" "$file"; then
            { echo "$LINE_TO_ADD"; cat "$file"; } > "$file.tmp" && mv "$file.tmp" "$file"
            echo "Added @ts-nocheck to: $file"
        else
            echo "@ts-nocheck already present in: $file"
        fi
    done
done

cd "$REPO_DIR"
if validate_integration; then
    echo "hls.js v$VERSION integration completed"
    cd ..
else
    echo "hls.js integration failed"
    cd ..
    exit 1
fi
