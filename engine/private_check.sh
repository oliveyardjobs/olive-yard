#!/usr/bin/env bash
# Opens our private Cloudflare address as a stranger would. Passes only if the sign-in page stops us.
set -euo pipefail
sub=$(curl -sS --fail-with-body -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/workers/subdomain" \
  | python3 -c 'import json,sys; print(json.load(sys.stdin)["result"]["subdomain"])')
echo "::add-mask::$sub"
case "$sub" in olive*) echo "Subdomain uses the Olive Yard name";; *) echo "Subdomain does not use the Olive Yard name yet";; esac
[ "${1:-}" = "mask" ] && exit 0
for path in "" data/index.json legal.html api/reports; do
  for try in 1 2 3 4 5 6; do
    out=$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' "https://olive-yard.$sub.workers.dev/$path" || true)
    code=${out%% *}; host=$(printf '%s' "${out#* }" | cut -d/ -f3)
    [ "$code" = "200" ] && { echo "::error::The private address is open to everyone (/$path)"; exit 1; }
    [[ "$code" = 30* && "$host" = *.cloudflareaccess.com ]] && break
    sleep 15
  done
  [[ "$code" = 30* && "$host" = *.cloudflareaccess.com ]] || { echo "::error::No sign-in page on /$path (answer $code)"; exit 1; }
  echo "/$path: stopped by the sign-in page"
done
