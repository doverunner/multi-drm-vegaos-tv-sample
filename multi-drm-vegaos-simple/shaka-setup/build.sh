#!/usr/bin/env bash

set -e

export VERSION="4.8.5"
export RELEASE="1.2"
TARBALL="shaka-rel-v${VERSION}-r${RELEASE}.tar.gz"

reset_shaka_state() {
    echo "Resetting Shaka Player state"
    cd shaka-player

    git am --abort >/dev/null 2>&1 || true
    git clean -fdx >/dev/null 2>&1
    git reset --hard HEAD >/dev/null 2>&1

    git checkout main >/dev/null 2>&1
    git branch -D amz_$VERSION >/dev/null 2>&1 || true

    echo "Shaka Player state has been reset"
    cd ..
}

validate_integration() {
    echo "Validating Shaka Player integration"
    node --check dist/shaka-player.compiled.js
}

is_shaka_repo_valid() {
    [ -d "shaka-player" ] && \
    (cd shaka-player && \
     git rev-parse --git-dir >/dev/null 2>&1 && \
     (git show-ref --verify --quiet refs/heads/amz_$VERSION || \
      [[ "$(git branch --show-current)" == "amz_$VERSION" ]]))
}

cleanup_on_failure() {
    echo "Build failed. Resetting state"
    cd "$(dirname "$0")"
    if [[ -d "shaka-player" ]]; then
        reset_shaka_state
    fi
    exit 1
}

trap cleanup_on_failure ERR

echo "Starting Shaka Player v$VERSION-r$RELEASE integration for Vega TV platform"

if [ ! -f "$TARBALL" ]; then
    echo "Error: ${TARBALL} not found in shaka-setup directory"
    echo "Please place the tarball in the shaka-setup directory and re-run."
    exit 1
fi

if [ ! -d "shaka-player" ]; then
    echo "Cloning official Shaka Player repository from GitHub"
    git clone https://github.com/shaka-project/shaka-player.git
elif is_shaka_repo_valid; then
    echo "Shaka Player repository already exists"
    reset_shaka_state
else
    echo "Error: shaka-player directory is corrupted or missing amz_$VERSION branch"
    echo "Please run: npm run clean"
    exit 1
fi

echo "Entering Shaka Player directory"
cd shaka-player

{
    echo "Creating Amazon branch 'amz_$VERSION' from tag v$VERSION"
    git checkout -b amz_$VERSION v$VERSION
} || {
    echo "Branch 'amz_$VERSION' already exists, using existing branch"
}

echo "Copying custom Shaka Player tarball with Vega TV patches"
cp ../$TARBALL .

echo "Extracting custom patches, polyfills, and source files"
tar -xzf $TARBALL

{
    echo "Applying custom patches for Vega TV platform compatibility"
    git am shaka-rel/shaka-patch/*.patch -3
} || {
    echo "Custom patches already applied, skipping patch application"
    git am --abort
}

if [ -f "ui/controls.less" ]; then
    sed 's|@import (css, inline) "https://fonts.googleapis.com/css?family=Roboto";|\n/* Roboto font disabled for network compatibility */|g' ui/controls.less | \
    sed 's|@import (css, inline) "https://fonts.googleapis.com/icon?family=Material+Icons+Round";|\n/* Material Icons disabled for network compatibility */|g' > ui/controls.less.tmp
    mv ui/controls.less.tmp ui/controls.less
    echo "Font imports disabled for network-restricted environments"
fi

echo "Building customized Shaka Player with Vega build system"
PYTHON_CMD=""
if command -v python3 &>/dev/null; then
    PYTHON_CMD="python3"
elif command -v python &>/dev/null; then
    PYTHON_CMD="python"
else
    echo "Error: python3 or python is required but not found"
    exit 1
fi

if ! kepler exec $PYTHON_CMD build/all.py; then
    echo "Vega build failed, attempting direct build"
    $PYTHON_CMD build/all.py
fi

echo "Returning to shaka-setup directory"
cd ..

echo "Adding TypeScript no-check directives to prevent linting issues"
LINE_TO_ADD="// @ts-nocheck"
DIRECTORIES=('shaka-player/dist' 'shaka-player/shaka-rel/src')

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

cd shaka-player
if validate_integration; then
    echo "Shaka Player v$VERSION integration completed"
    cd ..
else
    echo "Shaka Player integration failed"
    cd ..
    exit 1
fi
