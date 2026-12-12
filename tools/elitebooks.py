"""One-off loader for the HP EliteBook range (Dec 2026).

Writes 23 laptops into data/stock.json as status "draft" (hidden: no page, no card) and draws
one spec card per model at assets/img/<slug>-1-{640,1080}.webp, in the same style as the ASUS
cards. Prices are left at 0: Daniel fills them in /admin, then sets Status to In stock.

RAM choices follow the hardware, not a blanket 8/16/32:
  * 820 G2, 820 G3, 840 G2 top out at 16GB (two slots, HP's own limit).
  * Every x360 1030 / 1040 has its RAM soldered to the board: the choices are the sizes
    those units were built with, and the page says it can't be upgraded later.
  * Everything else takes 32GB (G8 to G10 take more, but 32GB is the top option sold).
Re-running is safe: models already in stock.json are skipped. Needs the Python playwright
package and Google Chrome (both are on the cloud workspace).
"""
import json, sys, html
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent

GEN = {5: '5th Gen', 6: '6th Gen', 7: '7th Gen', 8: '8th Gen', 10: '10th Gen', 11: '11th Gen', 12: '12th Gen', 13: '13th Gen'}

def m(series, gen_label, cpu_gen, screen, ram, kind, ram_type, year):
    return dict(series=series, g=gen_label, cpu=cpu_gen, screen=screen, ram=ram, kind=kind, ram_type=ram_type, year=year)

MODELS = [
    # series,           gen,  cpu, screen,  RAM choices,           kind,       memory type
    m('EliteBook 820',  'G2', 5,  '12.5', ['8GB', '16GB'],        'slots16',  'DDR3L', 2015),
    m('EliteBook 820',  'G3', 6,  '12.5', ['8GB', '16GB'],        'slots16',  'DDR4', 2016),
    m('EliteBook 830',  'G5', 8,  '13.3', ['8GB', '16GB', '32GB'], 'slots32', 'DDR4', 2018),
    m('EliteBook 830',  'G6', 8,  '13.3', ['8GB', '16GB', '32GB'], 'slots32', 'DDR4', 2019),
    m('EliteBook 840',  'G2', 5,  '14',   ['8GB', '16GB'],        'slots16',  'DDR3L', 2015),
    m('EliteBook 840',  'G3', 6,  '14',   ['8GB', '16GB', '32GB'], 'slots32', 'DDR4', 2016),
    m('EliteBook 840',  'G4', 7,  '14',   ['8GB', '16GB', '32GB'], 'slots32', 'DDR4', 2017),
    m('EliteBook 840',  'G5', 8,  '14',   ['8GB', '16GB', '32GB'], 'slots32', 'DDR4', 2018),
    m('EliteBook 840',  'G8', 11, '14',   ['8GB', '16GB', '32GB'], 'slots32', 'DDR4', 2021),
    m('EliteBook 840',  'G9', 12, '14',   ['8GB', '16GB', '32GB'], 'slots32', 'DDR5', 2022),
    m('EliteBook 840',  'G10', 13, '14',  ['8GB', '16GB', '32GB'], 'slots32', 'DDR5', 2023),
    m('EliteBook x360 1030', 'G2', 7,  '13.3', ['8GB', '16GB'],         'soldered', 'LPDDR3', 2017),
    m('EliteBook x360 1030', 'G3', 8,  '13.3', ['8GB', '16GB'],         'soldered', 'LPDDR3', 2018),
    m('EliteBook x360 1030', 'G4', 8,  '13.3', ['8GB', '16GB'],         'soldered', 'LPDDR3', 2019),
    m('EliteBook x360 1030', 'G7', 10, '13.3', ['8GB', '16GB', '32GB'], 'soldered', 'LPDDR4', 2020),
    m('EliteBook x360 1030', 'G8', 11, '13.3', ['8GB', '16GB', '32GB'], 'soldered', 'LPDDR4', 2021),
    m('EliteBook x360 1040', 'G5', 8,  '14',   ['8GB', '16GB'],         'soldered', 'LPDDR3', 2018),
    m('EliteBook x360 1040', 'G6', 8,  '14',   ['8GB', '16GB', '32GB'], 'soldered', 'LPDDR3', 2019),
    m('EliteBook x360 1040', 'G7', 10, '14',   ['8GB', '16GB', '32GB'], 'soldered', 'LPDDR4', 2020),
    m('EliteBook x360 1040', 'G8', 11, '14',   ['8GB', '16GB', '32GB'], 'soldered', 'LPDDR4', 2021),
    m('Elite x360 1040',     'G9', 12, '14',   ['16GB', '32GB'],        'soldered', 'LPDDR5', 2022),
    m('Elite x360 1040',     'G10', 13, '14',  ['16GB', '32GB'],        'soldered', 'LPDDR5', 2023),
    m('Elite x360 1040',     'G11', 'ultra', '14', ['16GB', '32GB'],    'soldered', 'LPDDR5x', 2024),
]

def cpu_name(x):
    return 'Intel Core Ultra 5 or 7 (Series 1)' if x['cpu'] == 'ultra' else f"Intel Core i5 or i7, {GEN[x['cpu']]}"

def cpu_short(x):
    return 'Intel Core Ultra' if x['cpu'] == 'ultra' else f"{GEN[x['cpu']]} Intel Core"

def build(x):
    name = f"HP {x['series']} {x['g']}"
    slug = name.lower().replace(' ', '-')
    x360 = 'x360' in x['series']
    soldered = x['kind'] == 'soldered'
    cap = '16GB' if x['kind'] == 'slots16' else '32GB'
    screen = f"{x['screen']}-inch"
    tall = x['cpu'] in (12, 13, 'ultra')            # the 2022+ models moved to 16:10
    screen_full = f"{screen}{' 16:10' if tall else ''}{' touchscreen' if x360 else ''}"
    if x360:
        summary = (f"A {screen} touchscreen that folds flat into a tablet, on {('an ' if x['cpu'] == 'ultra' else 'a ')}{cpu_short(x)} processor. "
                   "The RAM is built into the board, so pick the size you need now; the SSD can be upgraded.")
        highlights = [cpu_name(x).replace(' or ', '/'), f'{screen_full}', '360° hinge: laptop, tent or tablet', 'Backlit keyboard', 'USB-C charging']
    else:
        summary = (f"A {screen} all-metal business laptop with a {cpu_short(x)} processor. "
                   f"Pick your RAM (up to {cap}) and SSD (up to 1TB); we fit the upgrade before you collect it.")
        highlights = [cpu_name(x).replace(' or ', '/'), screen_full, f'Takes up to {cap} RAM']
        if x['cpu'] != 'ultra' and x['cpu'] >= 8 or x['series'].endswith('830'):
            highlights.append('USB-C charging')
    memory = (f"{' or '.join(x['ram'])} {x['ram_type']}, soldered to the board (can't be upgraded later)" if soldered
              else f"{', '.join(x['ram'][:-1])} or {x['ram'][-1]} {x['ram_type']}, two slots (max {cap})")
    specs = [
        ['Model', name],
        ['Condition', 'Direct UK'],
        ['Processor', cpu_name(x)],
        ['Memory', memory],
        ['Storage', 'M.2 SSD: 128GB, 256GB, 512GB or 1TB'],
        ['Screen', screen_full],
        ['Operating system', 'Windows 11' if (x['cpu'] == 'ultra' or x['cpu'] >= 8) else 'Windows 10'],
        ['Released', str(x['year'])],
        ['In the box', 'Original charger'],
        ['Warranty', '30 days'],
    ]
    eyebrow = ('HP ' + x['series'].rsplit(' ', 1)[0]).upper().replace('X360', 'x360')   # "HP ELITEBOOK x360"
    big = f"{x['series'].rsplit(' ', 1)[1]} {x['g']}"                                     # "1030 G7"
    chips = [screen, 'Touchscreen 2-in-1' if x360 else f'Up to {cap} RAM', 'Up to 1TB SSD']
    product = {
        'slug': slug, 'section': 'laptops', 'name': name, 'brand': 'HP', 'condition': 'Direct UK', 'status': 'draft',
        'summary': summary, 'subcategory': 'Notebook Laptops',
        'photos': [{'base': f'/assets/img/{slug}-1', 'ext': 'webp',
                    'alt': f'Illustration of the {name} with its key specs — product photo coming soon'}],
        'option_label': 'RAM', 'options': [{'label': r, 'price': 0} for r in x['ram']],
        'base_storage': '128GB', 'ssd_upgrades': True,
        'highlights': highlights, 'specs': specs,
        'in_box': 'Original charger', 'warranty': '30 days', 'shops': 'Garrison or Choba Junction', 'updated': '2026-12-12',
    }
    card = dict(eyebrow=eyebrow, big=big, pill=cpu_short(x), chips=chips, x360=x360)
    return product, card

LAPTOP = '''<svg viewBox="0 0 560 300" width="560" height="300" fill="none" stroke="#c9d6ff" stroke-width="4" stroke-linejoin="round">
  <rect x="70" y="10" width="420" height="240" rx="10"/>
  <rect x="90" y="26" width="380" height="208" rx="4" fill="url(#scr)" stroke="none"/>
  <polyline points="150,190 240,120 290,160 360,90 420,150" stroke="#8fb0ff" stroke-opacity=".7" stroke-width="3" fill="none"/>
  <path d="M10 262 H550 L530 284 Q528 288 522 288 H38 Q32 288 30 284 Z"/>
  <path d="M232 250 h96 v6 a4 4 0 0 1 -4 4 h-88 a4 4 0 0 1 -4 -4 Z"/>
  <line x1="80" y1="274" x2="480" y2="274" stroke-opacity=".5" stroke-width="2"/>
  {hinge}
  <defs><linearGradient id="scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b63e6"/><stop offset="1" stop-color="#0d1c45"/></linearGradient></defs>
</svg>'''
HINGE = '<path d="M500 230 A70 70 0 0 1 538 150" stroke="#8fb0ff" stroke-width="3" fill="none"/><path d="M530 146 L540 148 L536 158" stroke="#8fb0ff" stroke-width="3" fill="none" stroke-linecap="round"/>'

def card_html(c):
    e = html.escape
    chips = ''.join(f'<span class="chip">{e(t)}</span>' for t in c['chips'])
    return f'''<!doctype html><meta charset="utf-8"><style>
*{{margin:0;box-sizing:border-box}} html,body{{width:1080px;height:1350px}}
body{{font-family:Inter,system-ui,sans-serif;color:#fff;background:radial-gradient(ellipse 70% 55% at 50% 48%,#1c4bb8 0%,#0f2a74 45%,#0a1a4a 100%);padding:96px 88px;position:relative}}
.eb{{font-size:34px;letter-spacing:.14em;font-weight:500;color:#9db8ff}}
.big{{font-size:{124 if len(c['big']) > 7 else 140}px;font-weight:800;letter-spacing:-.02em;margin-top:18px;line-height:1}}
.pill{{display:inline-block;margin-top:34px;border:2px solid rgba(201,214,255,.45);border-radius:999px;padding:14px 28px;font-size:30px;font-weight:600;background:rgba(255,255,255,.04)}}
.art{{position:absolute;left:0;right:0;top:470px;display:flex;justify-content:center}} .art svg{{width:880px;height:auto}}
.chips{{position:absolute;left:88px;right:88px;bottom:190px;display:flex;gap:18px;flex-wrap:wrap}}
.chip{{border:1px solid rgba(201,214,255,.25);background:rgba(255,255,255,.07);border-radius:16px;padding:18px 26px;font-size:30px;font-weight:600}}
.foot{{position:absolute;left:88px;right:88px;bottom:96px;display:flex;justify-content:space-between;font-size:27px;color:#b9c8f2}}
.foot b{{color:#fff;font-weight:700}}
</style><body>
<div class="eb">{e(c['eyebrow'])}</div><div class="big">{e(c['big'])}</div><div class="pill">{e(c['pill'])}</div>
<div class="art">{LAPTOP.format(hinge=HINGE if c['x360'] else '')}</div>
<div class="chips">{chips}</div>
<div class="foot"><span><b>Direct UK</b> · 30-day warranty</span><span>Product photo coming soon</span></div>
</body>'''

def main():
    from playwright.sync_api import sync_playwright
    stock_path = ROOT / 'data/stock.json'
    stock = json.loads(stock_path.read_text())
    have = {p['slug'] for p in stock['products']}
    built = [build(x) for x in MODELS]
    new = [(p, c) for p, c in built if p['slug'] not in have]
    tmp = ROOT / 'tools/.cards'; tmp.mkdir(exist_ok=True)
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = b.new_page(viewport={'width': 1080, 'height': 1350})
        for p, c in built:                     # (re)draw every card, so a style tweak reaches all of them
            pg.set_content(card_html(c)); pg.wait_for_timeout(60)
            png = tmp / f"{p['slug']}.png"; pg.screenshot(path=str(png))
            im = Image.open(png).convert('RGB')
            for w in (1080, 640):
                out = im if w == 1080 else im.resize((640, 800), Image.LANCZOS)
                out.save(ROOT / f"assets/img/{p['slug']}-1-{w}.webp", 'WEBP', quality=82, method=6)
        b.close()
    for f in tmp.glob('*.png'): f.unlink()
    tmp.rmdir()
    stock['products'].extend(p for p, _ in new)
    stock.setdefault('storage_upgrades', {'256GB': None, '512GB': None, '1TB': None})
    for p in stock['products']:                # the two EliteBooks already on the site ship with 256GB
        if p['slug'] in ('hp-elitebook-840-g6', 'hp-elitebook-840-g7'):
            p.setdefault('base_storage', '256GB'); p.setdefault('ssd_upgrades', True)
    stock_path.write_text(json.dumps(stock, indent=2, ensure_ascii=False) + '\n')
    print(f'added {len(new)} drafts, drew {len(built)} cards')

if __name__ == '__main__':
    main()
