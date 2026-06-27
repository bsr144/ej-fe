#!/usr/bin/env bash
#
# Build, tag, and package the ej-fe image into a checksummed artifact for the
# offline server. Run on the BUILD machine (the one with internet + this repo).
#
#   ./package.sh <version> <api-base-url>
#   ./package.sh 1.4.2 https://api.ej.example.id
#
# Output (deploy/artifacts/):
#   ej-fe-<version>+<gitsha>.tar.zst
#   ej-fe-<version>+<gitsha>.tar.zst.sha256
#
# Transfer BOTH files to the server, then run deploy.sh there.

set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")/.."   # repo root (this script lives in deploy/)

VERSION="${1:?usage: ./package.sh <version> <api-base-url>}"
API_URL="${2:?usage: ./package.sh <version> <api-base-url>  (VITE_BASE_URL fallback baked at build; APP_BASE_URL can override at runtime)}"

SHA=$(git rev-parse --short HEAD 2>/dev/null || echo nogit)
TAG="${VERSION}+${SHA}"
IMAGE="ej-fe:${TAG}"
OUT="deploy/artifacts"
ZSTD_LEVEL="${ZSTD_LEVEL:-12}"   # higher = smaller transfer, slower pack

mkdir -p "$OUT"

echo "[package] building $IMAGE  (VITE_BASE_URL=$API_URL)"
docker build \
  --build-arg VITE_BASE_URL="$API_URL" \
  --label org.opencontainers.image.title=ej-fe \
  --label org.opencontainers.image.version="$VERSION" \
  --label org.opencontainers.image.revision="$SHA" \
  -t "$IMAGE" \
  -f Dockerfile .

echo "[package] saving + compressing (zstd -$ZSTD_LEVEL)"
docker save "$IMAGE" | zstd -T0 "-$ZSTD_LEVEL" -o "$OUT/ej-fe-${TAG}.tar.zst"

echo "[package] writing checksum"
( cd "$OUT" && sha256sum "ej-fe-${TAG}.tar.zst" > "ej-fe-${TAG}.tar.zst.sha256" )

echo "[package] done:"
ls -lh "$OUT/ej-fe-${TAG}.tar.zst" "$OUT/ej-fe-${TAG}.tar.zst.sha256"
cat <<EOF

Next:
  rsync -avz --partial --append-verify \\
    $OUT/ej-fe-${TAG}.tar.zst $OUT/ej-fe-${TAG}.tar.zst.sha256 \\
    user@server:/opt/ej-fe/deploy/artifacts/
then on the server:
  ./deploy.sh artifacts/ej-fe-${TAG}.tar.zst
EOF
