#!/usr/bin/env bash
#
# Deploy or roll back the ej-fe container on the isolated server.
# Offline-safe: loads the image from a local artifact; never pulls a registry.
#
#   Deploy:    ./deploy.sh artifacts/ej-fe-1.4.2+ab12cd3.tar.zst
#   Rollback:  ./deploy.sh --rollback                 # to the previous tag
#              ./deploy.sh --rollback 1.4.1+99ffee1   # to a specific loaded tag
#
# Requires: docker (compose v2), zstd, sha256sum.

set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"

ENV_FILE=".env"
PREV_FILE=".env.prev"
SERVICE="ej-fe"
CONTAINER="ej-fe"
KEEP_IMAGES=3
HEALTH_TIMEOUT=90

log()  { printf '\033[1;34m[deploy]\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m[deploy]\033[0m %s\n' "$*" >&2; }
die()  { printf '\033[1;31m[deploy] %s\033[0m\n' "$*" >&2; exit 1; }

need() { command -v "$1" >/dev/null 2>&1 || die "missing required command: $1"; }
need docker; need zstd; need sha256sum

compose() { docker compose -f docker-compose.yml "$@"; }

current_tag() {
  [ -f "$ENV_FILE" ] || return 0
  grep -E '^EJ_FE_TAG=' "$ENV_FILE" 2>/dev/null | tail -1 | cut -d= -f2- || true
}

write_tag() { printf 'EJ_FE_TAG=%s\n' "$1" > "$ENV_FILE"; }

wait_healthy() {
  local name="$1" timeout="$2" elapsed=0 status
  while :; do
    status=$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}' "$name" 2>/dev/null || echo missing)
    case "$status" in
      healthy)           return 0 ;;
      unhealthy|missing) return 1 ;;
    esac
    [ "$elapsed" -ge "$timeout" ] && return 1
    sleep 3; elapsed=$((elapsed + 3))
  done
}

# keep the newest $KEEP_IMAGES ej-fe:* images, drop the rest (running one is safe)
prune_old_images() {
  local refs
  refs=$(docker image ls --filter "reference=$SERVICE" \
           --format '{{.CreatedAt}}\t{{.Repository}}:{{.Tag}}' \
           | sort -r | tail -n +"$((KEEP_IMAGES + 1))" | cut -f2 || true)
  [ -n "$refs" ] || return 0
  while read -r ref; do
    [ -n "$ref" ] && docker image rm "$ref" >/dev/null 2>&1 || true
  done <<< "$refs"
}

bring_up_and_check() {
  local tag="$1"
  write_tag "$tag"
  log "starting $SERVICE at ej-fe:$tag"
  compose up -d --no-deps "$SERVICE"
  log "waiting for health (timeout ${HEALTH_TIMEOUT}s)"
  wait_healthy "$CONTAINER" "$HEALTH_TIMEOUT"
}

deploy() {
  local artifact="${1:-}"
  [ -n "$artifact" ]        || die "usage: ./deploy.sh <artifact.tar.zst>"
  [ -f "$artifact" ]        || die "artifact not found: $artifact"
  [ -f "$artifact.sha256" ] || die "missing checksum sidecar: $artifact.sha256"

  log "verifying checksum"
  ( cd "$(dirname "$artifact")" && sha256sum -c "$(basename "$artifact").sha256" ) \
    || die "checksum mismatch — transfer is corrupt, aborting"

  log "loading image"
  local loaded new_tag prev
  loaded=$(zstd -dc "$artifact" | docker load | sed -n 's/^Loaded image: //p' | tail -1)
  [ -n "$loaded" ] || die "could not read loaded image from 'docker load'"
  case "$loaded" in
    ej-fe:*) new_tag="${loaded#ej-fe:}" ;;
    *) die "unexpected image '$loaded' (expected ej-fe:<tag>)" ;;
  esac
  log "loaded ej-fe:$new_tag"

  prev=$(current_tag)
  [ -n "$prev" ] && printf 'EJ_FE_TAG=%s\n' "$prev" > "$PREV_FILE"

  if bring_up_and_check "$new_tag"; then
    log "healthy — deploy OK: ej-fe:$new_tag"
    prune_old_images
    [ -n "$prev" ] && log "rollback if needed: ./deploy.sh --rollback   (previous: ej-fe:$prev)"
    return 0
  fi

  warn "ej-fe:$new_tag did not become healthy — rolling back"
  [ -n "$prev" ] || die "no previous version to roll back to; FE may be down — investigate"
  if bring_up_and_check "$prev"; then
    die "rolled back to ej-fe:$prev (deploy of ej-fe:$new_tag failed)"
  fi
  die "ROLLBACK FAILED too (tried ej-fe:$prev) — manual intervention required"
}

rollback() {
  local tag="${1:-}"
  if [ -z "$tag" ]; then
    [ -f "$PREV_FILE" ] || die "no previous version recorded ($PREV_FILE missing)"
    tag=$(grep -E '^EJ_FE_TAG=' "$PREV_FILE" | tail -1 | cut -d= -f2-)
    [ -n "$tag" ] || die "could not read previous tag from $PREV_FILE"
  else
    tag="${tag#ej-fe:}"
  fi
  docker image inspect "ej-fe:$tag" >/dev/null 2>&1 || die "image ej-fe:$tag is not on this host"
  if bring_up_and_check "$tag"; then
    log "rolled back OK: ej-fe:$tag"
  else
    die "rollback to ej-fe:$tag failed health check"
  fi
}

usage() {
  cat <<'EOF'
ej-fe deploy

  ./deploy.sh <artifact.tar.zst>     deploy a transferred image bundle
  ./deploy.sh --rollback             roll back to the previous tag
  ./deploy.sh --rollback <tag>       roll back to a specific loaded tag
EOF
}

case "${1:-}" in
  --rollback) shift; rollback "${1:-}" ;;
  -h|--help|"") usage ;;
  *) deploy "$1" ;;
esac
