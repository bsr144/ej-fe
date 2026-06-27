#!/bin/sh
# Runtime API-URL injection (ADR 0004 §5): substitute the real base URL into the
# served config.js at container start, so ONE built image serves any environment.
# Precedence: APP_BASE_URL > VITE_BASE_URL > "" (empty -> same-origin relative).
set -e

CONFIG_FILE=/usr/share/nginx/html/config.js
BASE_URL="${APP_BASE_URL:-${VITE_BASE_URL:-}}"

if [ -f "$CONFIG_FILE" ]; then
  # Use | as the sed delimiter so URLs containing / need no escaping.
  sed -i "s|__BASE_URL__|${BASE_URL}|g" "$CONFIG_FILE"
fi

exec nginx -g 'daemon off;'
