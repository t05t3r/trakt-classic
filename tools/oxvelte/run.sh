#!/bin/sh
# Runs Oxvelte, and builds it first when this machine lacks the Dockerfile's version.
set -eu

here=$(dirname "$0")
version=$(sha256sum "$here/Dockerfile" | cut -c 1-12)
cache="$HOME/.cache/trakt-oxvelte"
program="$cache/$version/oxvelte"

if [ ! -x "$program" ]; then
  echo "Building Oxvelte, a few minutes, once per version" >&2
  mkdir -p "$cache/$version"
  # The move is atomic, so a build cut short or run twice never leaves half a program.
  built=$(mktemp -d "$cache/build-XXXXXX")
  trap 'rm -rf "$built"' EXIT
  trap 'exit 130' INT TERM
  docker build --output "$built" "$here"
  mv "$built/oxvelte" "$program"
  rm -r "$built"
fi

exec "$program" "$@"
