#!/bin/bash
# Upload the debug symbols of the prebuilt React.framework to Sentry.
#
# React Native ships its iOS core as a prebuilt binary without a dSYM, so Sentry shows crashes inside
# it without file or line. RCT_SYMBOLICATE_PREBUILT_FRAMEWORKS=1 does not help: it puts the dSYM
# inside React.framework, where neither CocoaPods nor the Sentry build phase picks it up. The symbols
# only depend on the react-native version, so this uploads the published ones directly.
#
# Usage: GAME=aoe2 bash scripts/upload-react-dsym.sh   (needs SENTRY_AUTH_TOKEN)
set -euo pipefail

cd "$(dirname "$0")/.."

: "${GAME:?GAME is not set}"
: "${SENTRY_AUTH_TOKEN:?SENTRY_AUTH_TOKEN is not set}"

VERSION=$(node -p "require('react-native/package.json').version")
CACHE="node_modules/.cache/react-dsym/$VERSION"
MARKER="$CACHE/uploaded-${GAME}companion"
URL="https://repo1.maven.org/maven2/com/facebook/react/react-native-artifacts/$VERSION/react-native-artifacts-$VERSION-reactnative-core-dSYM-release.tar.gz"

if [[ -f "$MARKER" ]]; then
    echo "React $VERSION symbols already uploaded to ${GAME}companion."
    exit 0
fi

if [[ ! -d "$CACHE/ios-arm64" ]]; then
    mkdir -p "$CACHE"
    curl -sfL "$URL" -o "$CACHE/dsym.tar.gz"
    echo "$(curl -sfL "$URL.sha1" | cut -c1-40)  $CACHE/dsym.tar.gz" | shasum -c -
    # Only the device slice; the simulator and catalyst ones never reach users.
    tar -xzf "$CACHE/dsym.tar.gz" -C "$CACHE" ios-arm64
    rm "$CACHE/dsym.tar.gz"
fi

./node_modules/.bin/sentry-cli debug-files upload -o aoe2companion -p "${GAME}companion" --wait-for 120 "$CACHE/ios-arm64"
touch "$MARKER"
