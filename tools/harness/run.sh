#!/bin/bash
# Layout harness: loads ma-easy-player-card.js in headless Chrome with a mock Home Assistant,
# saves a screenshot and prints the sizes of the main parts of the card.
# Usage: tools/harness/run.sh <width> <height> '<cfg-json>' <name> [view]
# Example: tools/harness/run.sh 390 844 '{"fixed_height_mobile":"screen"}' phone
#          tools/harness/run.sh 1200 900 '{"fixed_height":700}' search search
# Output goes to tools/harness/out/ (not committed).
set -e
if [ $# -lt 4 ]; then sed -n '2,8p' "$0"; exit 1; fi
cd "$(dirname "$0")"
mkdir -p out
python3 -I make.py "$1" "$3" "out/$4.html" "$5"
C="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
F=(--headless=new --disable-gpu --window-size="$1,$2" --virtual-time-budget=4000 --allow-file-access-from-files --user-data-dir="$PWD/out/profile")
"$C" "${F[@]}" --hide-scrollbars --screenshot="$PWD/out/$4.png" "file://$PWD/out/$4.html" >/dev/null 2>&1
"$C" "${F[@]}" --dump-dom "file://$PWD/out/$4.html" 2>/dev/null | python3 -I -c 'import sys,re,html; d=sys.stdin.read(); m=re.search(r"<pre id=\"log\"[^>]*>(.*?)</pre>",d,re.S); print(html.unescape(m.group(1)) if m else "no log")'
echo "screenshot: tools/harness/out/$4.png"
