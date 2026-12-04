#!/usr/bin/env bash
# Prepares the folder to upload to Cloudflare Pages (dist/) and checks it for common mistakes.
#
#   ./build.sh                          build and fail if anything is left to fix
#   ALLOW_PLACEHOLDERS=1 ./build.sh     build anyway (for a test deploy)
#
# Only the files listed below are copied, so .claude/, the old CSS backup, LANZAMIENTO.md and other
# working files never reach the server.
set -euo pipefail
cd "$(dirname "$0")"

REQUIRED=(index.html privacy.html 404.html styles.css script.js _headers robots.txt sitemap.xml favicon.svg favicon.ico apple-touch-icon.png og.png)

problems=0
warn() { echo "  ✗ $1"; problems=$((problems + 1)); }

echo "Building dist/ ..."
for f in "${REQUIRED[@]}"; do
  [ -f "$f" ] || { echo "  ✗ missing required file: $f"; exit 1; }
done
rm -rf dist && mkdir dist
for f in "${REQUIRED[@]}"; do cp "$f" dist/; done
mkdir dist/fonts && cp fonts/*.woff2 fonts/OFL-*.txt dist/fonts/

echo "Checking ..."

# Visible page content only: HTML comments hold instructions and example paths, not real content.
visible() { perl -0pe 's/<!--.*?-->//gs' "$1"; }

# 1. Placeholders (YOUR_SOMETHING) that must be replaced before going live
for page in dist/*.html; do
  if matches=$(visible "$page" | grep -nE 'YOUR_[A-Z]'); then
    warn "placeholders left to replace in $(basename "$page"):"
    echo "$matches" | sed 's/^/      /' | cut -c1-140
  fi
done

# 2. Every local file referenced by the HTML pages must exist
for page in dist/*.html; do
  refs=$(visible "$page" | grep -oE '(href|src)="[^"]+"' | sed -E 's/^(href|src)="//; s/"$//' \
         | grep -vE '^(https?:|mailto:|tel:|data:|#|//)' | sed -E 's/[?#].*$//' | sort -u || true)
  for ref in $refs; do
    [ -e "dist/$ref" ] || warn "$(basename "$page") links to \"$ref\", which is not in dist/"
  done
done

# 3. Security headers are present
grep -q "Content-Security-Policy" dist/_headers || warn "_headers has no Content-Security-Policy"

# 4. The form must have a real Web3Forms access key
grep -q 'name="access_key" value="[0-9a-f-]\{36\}"' dist/index.html || warn "index.html has no valid Web3Forms access_key"

echo
echo "dist/ contents:"
( cd dist && find . -type f | sort | while read -r f; do printf '  %-18s %s bytes\n' "$f" "$(wc -c < "$f" | tr -d ' ')"; done )
echo

if [ "$problems" -gt 0 ]; then
  if [ "${ALLOW_PLACEHOLDERS:-0}" = "1" ]; then
    echo "Built with $problems warning(s) (ALLOW_PLACEHOLDERS=1). Fine for a test deploy, not for going live."
    exit 0
  fi
  echo "Not ready: $problems thing(s) to fix. Fix them and run ./build.sh again."
  exit 1
fi
echo "Ready: upload the dist/ folder to Cloudflare Pages."
