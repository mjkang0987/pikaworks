#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

npm ci --ignore-scripts --no-audit --no-fund
node --test worker.test.js
wrangler=(npx --yes wrangler@4.152.0)
if [[ -z "${CLOUDFLARE_API_TOKEN:-}" ]]; then
  "${wrangler[@]}" login
fi
"${wrangler[@]}" whoami

# Accept only one operator and an Access audience for this hostname.
read -r -p 'Cloudflare Access 팀 호스트 (예: team.cloudflareaccess.com) > ' team
read -r -p '허용할 운영자 이메일 > ' operator
read -r -s -p 'admin.pikaworks.kr 앱의 AUD Tag > ' audience
printf '\n'
if [[ ! "$team" =~ ^[a-z0-9-]+\.cloudflareaccess\.com$ || ! "$operator" =~ ^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+$ || ! "$audience" =~ ^[a-fA-F0-9]{64}$ ]]; then
  echo '팀 호스트, 이메일 또는 64자리 AUD Tag를 확인하세요.' >&2
  exit 1
fi
umask 077
config_dir=$(mktemp -d)
secret_file="$config_dir/access.json"
trap 'rm -f "$secret_file"; rmdir "$config_dir"' EXIT
printf '{"OPS_ACCESS_TEAM":"%s","OPS_ACCESS_EMAIL":"%s","OPS_ACCESS_AUD":"%s"}\n' "$team" "$operator" "$audience" > "$secret_file"
"${wrangler[@]}" deploy --config wrangler.jsonc --keep-vars --secrets-file "$secret_file"
for path in / /blog; do
  target="https://admin.pikaworks.kr$path"
  redirect=$(curl --max-time 15 -sS -o /dev/null -w '%{redirect_url}' "$target")
  if [[ "$redirect" != "https://$team/"* ]]; then
    echo "$target 에서 Access 로그인 연결을 확인하지 못했습니다. Access 앱과 DNS를 확인하세요." >&2
    exit 1
  fi
  echo "$target 로그인 연결 확인"
done
