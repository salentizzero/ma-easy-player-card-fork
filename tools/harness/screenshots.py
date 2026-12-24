"""Make the fork's README screenshots from the layout harness: a made-up song with an abstract cover ("harness_demo"),
no private names, at twice the resolution.

  python3 -I tools/harness/screenshots.py

Writes screenshot-fork-phone.jpg (four phone views side by side) and screenshot-fork-medium.jpg (the two-column
layout) to the repository's top folder. Needs Google Chrome and macOS's sips (PNG to JPEG); the single shots stay in
tools/harness/out/shots/.
"""
import html, json, os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(HERE, 'out', 'shots')
CHROME = os.environ.get('CHROME', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
HDR = 56  # the harness's stand-in for the Home Assistant top bar, cut off
BASE = {'harness_demo': True, 'language': 'en'}

PHONE = [
    ('background', 'Cover as the background', {'cover_style': 'background'}),
    ('drawer', 'Controls in a drawer', {'cover_style': 'drawer'}),
    ('drawer-shut', 'Drawer folded, whole cover', {'cover_style': 'drawer', 'cover_fit': True, 'harness_ls': {'maep.drawer': True}}),
    ('colors', 'Colors from the cover', {'color_theme': 'cover', 'card_background': 'cover'}),
]
MEDIUM = ('medium', 'Two-column layout, colors from the cover', {'color_theme': 'cover', 'card_background': 'cover', 'card_background_opacity': 85})


def shot(name, w, h, cfg):
    page = os.path.join(OUT, name + '.html')
    subprocess.run([sys.executable, '-I', os.path.join(HERE, 'make.py'), str(w), json.dumps(dict(BASE, **cfg)), page], check=True)
    png = os.path.join(OUT, name + '.png')
    with tempfile.TemporaryDirectory() as prof:
        subprocess.run([CHROME, '--headless=new', '--disable-gpu', f'--window-size={w},{h}', '--force-device-scale-factor=2',
                        '--virtual-time-budget=6000', '--allow-file-access-from-files', '--hide-scrollbars', f'--user-data-dir={prof}',
                        f'--screenshot={png}', 'file://' + page], capture_output=True, check=True)
    return png


def sheet(name, items, w, h):
    """Put shots side by side, the top bar cut off, each with a caption; save as JPEG in the repository."""
    gap, pad, cap = 24, 24, 40
    W, H = pad * 2 + len(items) * w + (len(items) - 1) * gap, pad * 2 + (h - HDR) + cap
    cells = ''.join(f'<figure><div class="s"><img src="file://{html.escape(p)}"></div><figcaption>{html.escape(c)}</figcaption></figure>' for p, c in items)
    page = os.path.join(OUT, name + '-sheet.html')
    with open(page, 'w', encoding='utf-8') as f:
        f.write(f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>
html,body{{margin:0;background:#111}} body{{display:flex;gap:{gap}px;padding:{pad}px}}
figure{{margin:0;width:{w}px}} .s{{width:{w}px;height:{h - HDR}px;overflow:hidden}} img{{width:{w}px;display:block;margin-top:-{HDR}px}}
figcaption{{height:{cap}px;line-height:{cap}px;text-align:center;color:#bbb;font:600 16px -apple-system,Segoe UI,Roboto,sans-serif}}
</style></head><body>{cells}</body></html>''')
    png = os.path.join(OUT, name + '-sheet.png')
    with tempfile.TemporaryDirectory() as prof:
        subprocess.run([CHROME, '--headless=new', '--disable-gpu', f'--window-size={W},{H}', '--force-device-scale-factor=2',
                        '--allow-file-access-from-files', '--hide-scrollbars', f'--user-data-dir={prof}', f'--screenshot={png}', 'file://' + page],
                       capture_output=True, check=True)
    jpg = os.path.join(ROOT, f'screenshot-fork-{name}.jpg')
    subprocess.run(['sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', '82', png, '--out', jpg], capture_output=True, check=True)
    print(f'{os.path.relpath(jpg, ROOT)}  ({os.path.getsize(jpg) // 1024} KB)')


def main():
    os.makedirs(OUT, exist_ok=True)
    sheet('phone', [(shot(n, 390, 844, dict({'fixed_height_mobile': 'screen'}, **c)), cap) for n, cap, c in PHONE], 390, 844)
    n, cap, c = MEDIUM
    sheet('medium', [(shot(n, 1000, 900, dict({'fixed_height': 'screen'}, **c)), cap)], 1000, 900)


main()
