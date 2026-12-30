#!/bin/bash
# Upload the debug symbols of the prebuilt iOS frameworks to Sentry.
#
# React, its C++ dependencies, Hermes and expo-image with its SDWebImage libraries come as prebuilt
# binaries whose dSYMs never reach the archive, so the Sentry build phase has nothing to upload and
# crashes inside them show no file or line. RCT_SYMBOLICATE_PREBUILT_FRAMEWORKS=1 does not help: it
# puts React's dSYM inside React.framework, where neither CocoaPods nor Sentry picks it up.
#
# The symbols only depend on the package versions. React and Hermes publish theirs on Maven, which is
# downloaded once per version; expo-image has them in node_modules.
#
# Usage: GAME=aoe2 bash scripts/upload-ios-prebuilt-dsyms.sh   (needs SENTRY_AUTH_TOKEN)
set -euo pipefail

cd "$(dirname "$0")/.."

: "${GAME:?GAME is not set}"
: "${SENTRY_AUTH_TOKEN:?SENTRY_AUTH_TOKEN is not set}"

MAVEN="https://repo1.maven.org/maven2/com/facebook"
CACHE="node_modules/.cache/ios-prebuilt-dsyms"
RN=$(node -p "require('react-native/package.json').version")
HERMES=$(sed -n 's/^HERMES_VERSION_NAME=//p' node_modules/react-native/sdks/hermes-engine/version.properties)
EXPO_IMAGE="node_modules/expo-image/prebuilds"

: "${HERMES:?Hermes version not found}"

# fetch <name> <url> <device slice>: only the device slice, the others never reach users.
fetch() {
    local dir="$CACHE/$1" tmp="$CACHE/$1.tmp"
    [[ -d "$dir" ]] && return
    rm -rf "$tmp"
    mkdir -p "$tmp"
    curl -sfL "$2" -o "$tmp/dsym.tar.gz"
    echo "$(curl -sfL "$2.sha1" | cut -c1-40)  $tmp/dsym.tar.gz" | shasum -c - > /dev/null
    tar -xzf "$tmp/dsym.tar.gz" -C "$tmp" "$3"
    rm "$tmp/dsym.tar.gz"
    mv "$tmp" "$dir"
    echo "Downloaded $1"
}

ARTIFACTS="$MAVEN/react/react-native-artifacts/$RN/react-native-artifacts-$RN"
PIDS=()
fetch "react-$RN" "$ARTIFACTS-reactnative-core-dSYM-release.tar.gz" ios-arm64 & PIDS+=($!)
fetch "react-dependencies-$RN" "$ARTIFACTS-reactnative-dependencies-dSYM-release.tar.gz" ios-arm64 & PIDS+=($!)
fetch "hermes-$HERMES" "$MAVEN/hermes/hermes-ios/$HERMES/hermes-ios-$HERMES-hermes-framework-dSYM-release.tar.gz" iphoneos & PIDS+=($!)

# A failed download must not keep the others from being uploaded, but still has to fail the script.
STATUS=0
for pid in "${PIDS[@]}"; do wait "$pid" || STATUS=1; done

EXPO_TMP=$(mktemp -d)
trap 'rm -rf "$EXPO_TMP"' EXIT
tar -xzf "$EXPO_IMAGE/output/release/xcframeworks/ExpoImage.tar.gz" -C "$EXPO_TMP" ExpoImage.xcframework/ios-arm64/dSYMs || STATUS=1

PATHS=("$EXPO_TMP")
for dir in "$CACHE/react-$RN" "$CACHE/react-dependencies-$RN" "$CACHE/hermes-$HERMES" \
    "$EXPO_IMAGE"/spm-deps/*/release/*.xcframework/ios-arm64/dSYMs; do
    [[ -d "$dir" ]] && PATHS+=("$dir")
done

# Files Sentry already has are skipped, so running this for every release is cheap.
./node_modules/.bin/sentry-cli debug-files upload -o aoe2companion -p "${GAME}companion" --wait-for 120 "${PATHS[@]}"

[[ $STATUS == 0 ]] || echo "Some symbols could not be fetched, see above." >&2
exit $STATUS
