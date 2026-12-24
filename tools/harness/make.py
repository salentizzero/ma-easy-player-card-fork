"""Write a test page for the layout harness. Usage: make.py <width> <cfg-json> <out.html> [view]"""
import json, os, sys

w, cfg, out = int(sys.argv[1]), sys.argv[2], sys.argv[3]
view = sys.argv[4] if len(sys.argv) > 4 else ''
json.loads(cfg)  # fail early on a broken config
here = os.path.dirname(os.path.abspath(__file__))
card = os.path.relpath(os.path.join(here, '..', '..', 'ma-easy-player-card.js'), os.path.dirname(os.path.abspath(out)))
test = os.path.relpath(os.path.join(here, 'test.js'), os.path.dirname(os.path.abspath(out)))
with open(out, 'w', encoding='utf-8') as f:
    f.write('''<!DOCTYPE html><html><head><meta charset="utf-8">
<style>html,body{margin:0;background:#111;color:#fff} #hdr{height:56px;background:#222} #wrap{width:%dpx;padding:8px;box-sizing:border-box}</style></head>
<body><div id="hdr"></div><div id="wrap"></div>
<pre id="log" hidden></pre>
<script>window.onerror=(m,s,l)=>{document.getElementById('log').textContent+='ERR '+m+' @'+l+'\\n';};window.CFG=%s;window.VIEW=%s;</script>
<script src="%s"></script><script src="%s"></script></body></html>''' % (w, cfg, json.dumps(view), card, test))
