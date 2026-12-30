#!/usr/bin/env bash
# Opens oliveyardjobs.com as a stranger would. Says "closed" or "open", and checks that the reports can never be read there.
set -euo pipefail
want="${1:-closed}"; site=https://oliveyardjobs.com
for path in "" data/index.json legal.html companies.html; do
  out=$(curl -s -o /tmp/page -w '%{http_code} %{redirect_url}' "$site/$path" || true); code=${out%% *}; host=$(printf '%s' "${out#* }" | cut -d/ -f3)
  if [ "$want" = open ]; then [[ "$code" = 200 || ( "$code" = 307 && "$host" = oliveyardjobs.com ) ]] || { echo "::error::/$path should be open (answer $code)"; exit 1; }
  else [[ "$code" != 200 && ( "$code" != 30* || "$host" = *.cloudflareaccess.com ) ]] || { echo "::error::/$path should be closed (answer $code)"; exit 1; }; fi
  echo "/$path: $code, as expected ($want)"
done
curl -s -o /tmp/r -w 'reports: %{http_code}\n' "$site/api/reports" || true
if [ "$want" = open ]; then [ "$(curl -s -o /dev/null -w '%{http_code}' "$site/api/reports")" = 404 ] || { echo "::error::The reports must not be readable here"; exit 1; }
  curl -s "$site/data/index.json" | head -c 300; fi
