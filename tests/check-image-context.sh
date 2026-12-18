#!/usr/bin/env bash
set -euo pipefail

image="${1:?Pass the image tag to build}"
context_image="studio-context-check:$(openssl rand -hex 12)"
root_canary=".env.studio-ci-canary"
test ! -e "$root_canary"
canary_dir="$(mktemp -d public/.studio-ci-canary.XXXXXXXX)"
cleanup() {
  rm -f -- "$root_canary" "$canary_dir/.env.local" "$canary_dir/example.key" \
    "$canary_dir/.ssh/id_ed25519" "$canary_dir/secrets/value" "$canary_dir/archive.zip" \
    "$canary_dir/example.crt" "$canary_dir/credentials.json" "$canary_dir/control.txt"
  rmdir -- "$canary_dir/.ssh" "$canary_dir/secrets" "$canary_dir"
  docker image rm "$context_image" >/dev/null 2>&1 || true
}
trap cleanup EXIT

export IMAGE_TEST_CANARY
IMAGE_TEST_CANARY="studio-canary-$(openssl rand -hex 32)"
control_canary="studio-control-$(openssl rand -hex 32)"
mkdir "$canary_dir/.ssh" "$canary_dir/secrets"
printf '%s' "$control_canary" > "$canary_dir/control.txt"
for path in "$root_canary" "$canary_dir/.env.local" "$canary_dir/example.key" \
  "$canary_dir/.ssh/id_ed25519" "$canary_dir/secrets/value" "$canary_dir/archive.zip" \
  "$canary_dir/example.crt" "$canary_dir/credentials.json"; do
  printf '%s' "$IMAGE_TEST_CANARY" > "$path"
done

printf 'FROM scratch\nCOPY . /\n' | docker build --quiet -f - -t "$context_image" . >/dev/null
IMAGE_TEST_CANARY="$control_canary" python3 tests/scan-image-canary.py "$context_image" --expect-present
python3 tests/scan-image-canary.py "$context_image"
rm -- "$canary_dir/control.txt"
docker build --tag "$image" .
python3 tests/scan-image-canary.py "$image"
