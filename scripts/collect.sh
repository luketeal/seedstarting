#!/bin/sh
# Collects the site into _site. Usage: scripts/collect.sh <version>
# GitHub Pages lets browsers reuse files for 10 minutes. Adding the version to each address means
# a refreshed page never mixes old and new files.
set -eu
v=$(printf %.10s "$1")
rm -rf _site
mkdir _site
cp -r index.html styles.css icon.svg apple-touch-icon.png js _site/
sed -i -e "s|\"styles.css\"|\"styles.css?v=$v\"|" -e "s|\"js/app.js\"|\"js/app.js?v=$v\"|" \
  -e "s|data-built=\"\"|data-built=\"$(date -u +%Y-%m-%dT%H:%M:%SZ)\"|" _site/index.html
sed -i -E "s|from '(\./[a-z]+\.js)'|from '\1?v=$v'|" _site/js/*.js
# Stop the release if any address was missed.
[ "$(grep -c "?v=$v" _site/index.html)" = 2 ]
! grep -nE "from '[^']+\.js'" _site/js/*.js
grep -q 'data-built="2' _site/index.html
