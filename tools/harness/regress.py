"""Regression test for the layout harness: renders a fixed list of cases (every cover_style in the phone, medium and
wide layout, plus library, speakers and group pages) in headless Chrome and compares them with baseline.json.

  python3 -I tools/harness/regress.py            compare with baseline.json
  python3 -I tools/harness/regress.py --update   write baseline.json from this run (after checking the screenshots)
  python3 -I tools/harness/regress.py --shots    also save a screenshot per case in out/regress/
  python3 -I tools/harness/regress.py drawer     only the cases whose name contains "drawer"

Always reported, baseline or not: JavaScript errors, and parts that stick out of the card.
Compared with the baseline: the card's classes and accent color (--g), parts that scroll, and the boxes of the main parts (2 px tolerance).
Typical use before a merge from the original: --update on the old state, merge, then compare.
"""
import concurrent.futures as cf, html, json, os, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out', 'regress')
BASE = os.path.join(HERE, 'baseline.json')
CHROME = os.environ.get('CHROME', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
TOL = 2

LAYOUTS = {'phone': (390, 844, 'fixed_height_mobile'), 'mid': (1000, 900, 'fixed_height'), 'wide': (1400, 900, 'fixed_height')}
STYLES = {
    'shrink': {}, 'overlap': {'cover_style': 'overlap'}, 'background': {'cover_style': 'background'},
    'background-fit': {'cover_style': 'background', 'cover_fit': True}, 'drawer': {'cover_style': 'drawer'},
    'drawer-shut': {'cover_style': 'drawer', 'harness_ls': {'maep.drawer': True}},
    'drawer-fit': {'cover_style': 'drawer', 'cover_fit': True}, 'sticky': {'cover_style': 'sticky'},
}


def cases():
    out = []
    for lay, (w, h, key) in LAYOUTS.items():
        out.append((f'{lay}/free', w, h, {'harness_pic': True}, ''))
        for st, cfg in STYLES.items():
            out.append((f'{lay}/{st}', w, h, dict({key: 'screen', 'harness_pic': True}, **cfg), ''))
        out.append((f'{lay}/group-panel', w, h, {key: 'screen', 'harness_pic': True, 'harness_group': True, 'harness_click': '[data-a="gvols"]'}, ''))
        out.append((f'{lay}/speakers', w, h, {key: 'screen', 'harness_group': True}, 'speakers'))
        out.append((f'{lay}/albums', w, h, {key: 'screen'}, 'albums'))
        out.append((f'{lay}/albums-list', w, h, {key: 'screen', 'library_view': 'list'}, 'albums'))
    out.append(('phone/no-playing-on', 390, 844, {'fixed_height_mobile': 'screen', 'show_playing_on': False}, ''))
    out.append(('phone/cover-color', 390, 844, {'fixed_height_mobile': 'screen', 'harness_pic': True, 'color_theme': 'cover'}, ''))
    out.append(('phone/cover-color-nopic', 390, 844, {'fixed_height_mobile': 'screen', 'color_theme': 'cover'}, ''))
    out.append(('phone/card-background', 390, 844, {'fixed_height_mobile': 'screen', 'card_background': [40, 60, 90]}, ''))
    return out


def run(case, shots):
    name, w, h, cfg, view = case
    safe = name.replace('/', '_')
    page = os.path.join(OUT, safe + '.html')
    subprocess.run([sys.executable, '-I', os.path.join(HERE, 'make.py'), str(w), json.dumps(cfg), page, view], check=True)
    with tempfile.TemporaryDirectory() as prof:
        f = ['--headless=new', '--disable-gpu', f'--window-size={w},{h}', '--virtual-time-budget=6000',
             '--allow-file-access-from-files', f'--user-data-dir={prof}', '--hide-scrollbars']
        if shots:
            subprocess.run([CHROME, *f, f'--screenshot={os.path.join(OUT, safe + ".png")}', 'file://' + page], capture_output=True)
        d = subprocess.run([CHROME, *f, '--dump-dom', 'file://' + page], capture_output=True, text=True).stdout
    m = re.search(r'<pre id="log"[^>]*>(.*?)</pre>', d, re.S)
    log = html.unescape(m.group(1)) if m else ''
    r = re.search(r'^RESULT (.*)$', log, re.M)
    res = json.loads(r.group(1)) if r else {'missing': True}
    res['errors'] = [l for l in log.splitlines() if l.startswith(('ERR ', 'CLICK:'))]
    return name, res


def compare(name, now, old):
    bad = []
    if now.get('missing'): return ['no result (page did not finish)']
    bad += now['errors']
    if now['out']: bad.append('sticks out of the card: ' + ', '.join(now['out']))
    if old is None: return bad + ['new case (not in baseline.json)']
    for k in ('host', 'np', 'scrollers', 'g'):
        if now[k] != old.get(k): bad.append(f'{k}: {old.get(k)!r} -> {now[k]!r}')
    if abs(now['h'] - old.get('h', 0)) > TOL: bad.append(f'card height {old.get("h")} -> {now["h"]}')
    for s in sorted(set(now['boxes']) | set(old.get('boxes', {}))):
        a, b = old.get('boxes', {}).get(s), now['boxes'].get(s)
        if a is None or b is None: bad.append(f'{s}: {"gone" if b is None else "new"}')
        elif any(abs(x - y) > TOL for x, y in zip(a, b)): bad.append(f'{s}: {a} -> {b}  (top, bottom, left, right)')
    return bad


def main():
    args = sys.argv[1:]
    update, shots = '--update' in args, '--shots' in args
    pick = [a for a in args if not a.startswith('--')]
    todo = [c for c in cases() if not pick or any(p in c[0] for p in pick)]
    os.makedirs(OUT, exist_ok=True)
    with cf.ThreadPoolExecutor(4) as ex:
        res = dict(ex.map(lambda c: run(c, shots), todo))
    base = json.load(open(BASE)) if os.path.exists(BASE) else {}
    fails = 0
    for name, *_ in todo:
        bad = compare(name, res[name], None if update else base.get(name))
        if update: bad = [b for b in bad if not b.startswith('new case')]
        fails += bool(bad)
        print(('FAIL ' if bad else 'ok   ') + name + ''.join('\n       ' + b for b in bad))
    if update:
        base.update(res)
        for v in base.values(): v.pop('errors', None)
        json.dump(base, open(BASE, 'w'), indent=1, sort_keys=True)
        print(f'baseline.json: {len(res)} cases written')
    print(f'{len(todo) - fails} ok, {fails} with findings' + (f'  (screenshots: {OUT})' if shots else ''))
    sys.exit(1 if fails and not update else 0)


main()
