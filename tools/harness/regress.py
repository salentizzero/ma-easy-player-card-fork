"""Regression test for the layout harness: renders a fixed list of cases (every cover_style in the phone, medium and
wide layout, plus library, speakers and group pages) in headless Chrome and compares them with baseline.json.

  python3 -I tools/harness/regress.py            compare with baseline.json
  python3 -I tools/harness/regress.py --update   write baseline.json from this run (after checking the screenshots)
  python3 -I tools/harness/regress.py --shots    also save a screenshot per case in out/regress/
  python3 -I tools/harness/regress.py drawer     only the cases whose name contains "drawer"

Always reported, baseline or not: JavaScript errors, and parts that stick out of the card.
The case "editor" checks the visual editor: no option twice, every option with a label, every label, help text,
section title and dropdown choice with a German translation, and no option lost against the baseline.
Compared with the baseline: the card's classes, accent color (--g) and background, parts that scroll, and the boxes of the main parts (2 px tolerance).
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
    out.append(('phone/card-background-cover', 390, 844, {'fixed_height_mobile': 'screen', 'harness_pic': True, 'card_background': 'cover', 'card_background_opacity': 80}, ''))
    out.append(('phone/card-background', 390, 844, {'fixed_height_mobile': 'screen', 'card_background': [40, 60, 90]}, ''))
    return out


# The visual editor, built in English for a few configs that together show every option.
EDITOR_JS = r"""
const hass = { states: { 'media_player.a': { entity_id: 'media_player.a', state: 'idle', attributes: { friendly_name: 'A', mass_player_type: 'player' } } }, language: 'en', locale: { language: 'en' } };
const CF = { plain: {}, fixed: { fixed_height: 'screen', cover_style: 'background' },
  all: { fixed_height_mobile: 'screen', cover_style_mobile: 'drawer', fullscreen: true, lyrics: true, this_device: true },
  off: { show_stop_all: false, instant_mix: false } };
const MAPS = ['before_play_scripts', 'volume_entities', 'mute_scripts', 'mute_states'], de = MAEP_STRINGS.de;
const res = { names: {}, dups: {}, nolabel: [], node: [] }, node = new Set(), nolabel = new Set();
const need = (t) => { if (t && !(t in de)) node.add(t); };
for (const [k, c] of Object.entries(CF)) {
  const e = document.createElement('ma-easy-player-card-editor'); e._hass = hass;
  e.setConfig(Object.assign({ type: 'custom:ma-easy-player-card', language: 'en' }, c));
  const names = [];
  const walk = (list) => list.forEach((x) => {
    if (x.type === 'expandable') {
      need(x.title);
      if (!x.flatten) { names.push(x.name + '{}'); return; }  /* one setting per speaker */
      walk(x.schema); return;
    }
    names.push(x.name);
    const lab = MAEP_ED_LABELS[x.name];
    if (!lab && !x.label) nolabel.add(x.name); else need(lab);
    need(MAEP_ED_HELP[x.name]);
    const opts = x.selector && x.selector.select && x.selector.select.options;
    if (opts && x.name !== 'language') opts.forEach((o) => need(typeof o === 'string' ? o : o.label));
  });
  walk(e._schema());
  res.names[k] = names;
  const dup = names.filter((n, i) => names.indexOf(n) !== i); if (dup.length) res.dups[k] = dup;
}
res.nolabel = [...nolabel]; res.node = [...node];
document.getElementById('log').textContent += 'EDITOR ' + JSON.stringify(res) + '\n';
"""


def editor_check():
    page = os.path.join(OUT, 'editor.html')
    card = os.path.relpath(os.path.join(HERE, '..', '..', 'ma-easy-player-card.js'), OUT)
    with open(page, 'w', encoding='utf-8') as f:
        f.write('<!DOCTYPE html><html><head><meta charset="utf-8"></head><body><pre id="log"></pre>'
                '<script>window.onerror=(m,s,l)=>{document.getElementById("log").textContent+="ERR "+m+" @"+l+"\\n";};</script>'
                f'<script src="{card}"></script><script>{EDITOR_JS}</script></body></html>')
    with tempfile.TemporaryDirectory() as prof:
        d = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', f'--user-data-dir={prof}',
                            '--dump-dom', 'file://' + page], capture_output=True, text=True).stdout
    m = re.search(r'<pre id="log"[^>]*>(.*?)</pre>', d, re.S)
    log = html.unescape(m.group(1)) if m else ''
    r = re.search(r'^EDITOR (.*)$', log, re.M)
    res = json.loads(r.group(1)) if r else {'missing': True}
    res['errors'] = [l for l in log.splitlines() if l.startswith('ERR ')]
    return res


def editor_compare(now, old):
    if now.get('missing'): return ['no result (editor page did not finish)'] + now['errors']
    bad = list(now['errors'])
    bad += [f'twice in the editor ({k}): {", ".join(v)}' for k, v in now['dups'].items()]
    if now['nolabel']: bad.append('no label (MAEP_ED_LABELS): ' + ', '.join(now['nolabel']))
    bad += ['no German translation: ' + t for t in now['node']]
    names = sorted({n for v in now['names'].values() for n in v})
    if old is None: return bad + ['new case (not in baseline.json)']
    gone, new = sorted(set(old.get('names', [])) - set(names)), sorted(set(names) - set(old.get('names', [])))
    if gone: bad.append('gone from the editor: ' + ', '.join(gone))
    if new: bad.append('new in the editor (check, then --update): ' + ', '.join(new))
    return bad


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
    for k in ('host', 'np', 'scrollers', 'g', 'bg'):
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
    if not pick or any(p in 'editor' for p in pick):
        ed = editor_check()
        bad = editor_compare(ed, None if update else base.get('editor'))
        if update: bad = [b for b in bad if not b.startswith('new case')]
        fails += bool(bad)
        print(('FAIL ' if bad else 'ok   ') + 'editor' + ''.join('\n       ' + b for b in bad))
        if update and not ed.get('missing'): base['editor'] = {'names': sorted({n for v in ed['names'].values() for n in v})}
    for name, *_ in todo:
        bad = compare(name, res[name], None if update else base.get(name))
        if update: bad = [b for b in bad if not b.startswith('new case')]
        fails += bool(bad)
        print(('FAIL ' if bad else 'ok   ') + name + ''.join('\n       ' + b for b in bad))
    if update:
        base.update(res)
        for v in base.values(): v.pop('errors', None)
        json.dump(base, open(BASE, 'w'), indent=1, sort_keys=True)
        print(f'baseline.json: {len(res)} cases written' + (' and the editor' if 'editor' in base else ''))
    n = len(todo) + (1 if not pick or any(p in 'editor' for p in pick) else 0)
    print(f'{n - fails} ok, {fails} with findings' + (f'  (screenshots: {OUT})' if shots else ''))
    sys.exit(1 if fails and not update else 0)


main()
