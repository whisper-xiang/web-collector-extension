#!/usr/bin/env bash
# Package the extension into a Chrome Web Store-ready zip.
set -euo pipefail
cd "$(dirname "$0")"

OUT="web-collector-extension.zip"
rm -f "$OUT"

FILES=(
  manifest.json
  background.js
  popup.html popup.css popup.js
  shared.js md-to-docx.js
  wechat-qr.png
  README.md PRIVACY.md LICENSE
)

DIRS=(icons public)

zip -rq "$OUT" "${FILES[@]}" "${DIRS[@]}" -x '*.DS_Store'

echo "Created $OUT ($(du -h "$OUT" | cut -f1))"
echo "Files: $(unzip -l "$OUT" | tail -1 | awk '{print $2}')"
