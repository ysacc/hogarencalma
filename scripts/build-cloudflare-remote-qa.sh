#!/usr/bin/env bash
# Isolated preview only; no production deployment routes or credentials.
set -euo pipefail
export NEXT_TELEMETRY_DISABLED=1 WRANGLER_SEND_METRICS=false
export NEXT_PUBLIC_SUPABASE_URL=https://example.invalid
export NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=qa-placeholder-not-a-key
export BOOKING_EDGE_TOKEN=qa-placeholder-not-a-token
npm ci --no-audit --no-fund
npm install --save-exact --no-audit --no-fund next@16.5.2 react@19.3.1 react-dom@19.3.1 @opennextjs/cloudflare@1.21.2 wrangler@4.160.1
cat > open-next.config.ts <<'EOF'
import {defineCloudflareConfig} from "@opennextjs/cloudflare";
export default defineCloudflareConfig();
EOF
cat > wrangler.jsonc <<'EOF'
{"name":"limpiago-opennext-qa","main":".open-next/worker.js","compatibility_date":"2026-11-10","compatibility_flags":["nodejs_compat"],"assets":{"directory":".open-next/assets","binding":"ASSETS"},"workers_dev":true,"observability":{"enabled":true,"head_sampling_rate":1},"vars":{"NEXT_PUBLIC_SUPABASE_URL":"https://example.invalid","NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY":"qa-placeholder-not-a-key","BOOKING_EDGE_TOKEN":"qa-placeholder-not-a-token"}}
EOF
cat > src/app/robots.ts <<'EOF'
export default function robots(){return {rules:[{userAgent:'*',disallow:'/'}]};}
EOF
cat > next.config.ts <<'EOF'
import type { NextConfig } from "next";
const config: NextConfig = { trailingSlash: true, images: { unoptimized: true }, async headers(){return [{source:"/:path*",headers:[{key:"X-Robots-Tag",value:"noindex, nofollow"}]}] } };
export default config;
EOF
# Hard fence for POST: cannot reach any external DB, even if incorrect environment settings are entered.
python3 - <<'PY'
from pathlib import Path
p=Path('src/app/api/bookings/route.ts')
s=p.read_text()
a='  const ip=(request.headers'
assert a in s
start=s.index(a)
end=s.index(' }catch',start)
s=s[:start]+'  return fail(503,"Isolated preview; booking disabled");\n'+s[end:]
p.write_text(s)
PY
npm test
npm run typecheck
npx --no-install opennextjs-cloudflare build
# Include a static noindex guard as well as Next dynamic headers.
printf '/*\n  X-Robots-Tag: noindex, nofollow\n  Cache-Control: no-store\n' > .open-next/assets/_headers
npx --no-install wrangler deploy --dry-run --outdir /tmp/limpiago-opennext-dry
echo 'QA build ready; no actual deploy invoked by this script.'
