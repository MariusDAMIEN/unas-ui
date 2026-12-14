#!/usr/bin/env bash
# Activate a Storybook image release on the VPS. Server-side script; never taken from CI input.
set -euo pipefail

ROOT=/home/deploy/unas-ui-storybook
IMAGE_REPO=ghcr.io/mariusdamien/unas-ui-storybook
release="${1:?release SHA required}"

[[ "$release" =~ ^[0-9a-f]{40}$ ]] || { echo 'Invalid release SHA' >&2; exit 2; }
image="${IMAGE_REPO}:sha-${release}"
release_dir="${ROOT}/releases/${release}"
mkdir -p "$release_dir"

cd "$ROOT"

previous=""
if [[ -L "$ROOT/current" ]]; then
  previous="$(basename "$(readlink -f "$ROOT/current")")"
fi
previous_image=""
if [[ -n "$previous" && -f "$ROOT/releases/$previous/release.env" ]]; then
  previous_image="$(sed -n 's/^UNAS_UI_IMAGE=//p' "$ROOT/releases/$previous/release.env")"
fi

activate() {
  local image_ref="$1"
  UNAS_UI_IMAGE="$image_ref" docker compose -f "$ROOT/compose.yaml" -p unas-ui-storybook \
    up -d --wait --wait-timeout 60 --no-deps --force-recreate web
}

if ! docker image inspect "$image" >/dev/null 2>&1; then
  docker pull "$image"
fi

printf 'UNAS_UI_IMAGE=%s\nUNAS_UI_RELEASE=%s\n' "$image" "$release" > "$release_dir/release.env"

if ! activate "$image"; then
  echo 'Health check failed for new release; restoring previous release.' >&2
  if [[ -n "$previous_image" ]]; then
    activate "$previous_image" || true
  fi
  exit 1
fi

if [[ -n "$previous" && "$previous" != "$release" ]]; then
  ln -sfn "$ROOT/releases/$previous" "$ROOT/previous"
fi
ln -sfn "$release_dir" "$ROOT/current"
printf 'Healthy release: %s\n' "$release"
