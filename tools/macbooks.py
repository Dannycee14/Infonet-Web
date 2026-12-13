"""MacBook deals (13 Dec 2026): three listings in data/stock.json plus a spec card each.

Daniel's trade prices + ₦50,000 each (his instruction). The two 2018 Pro configs are one
listing with option_label "Configuration" (RAM and SSD differ per option); the two M1 Airs
are one listing with a RAM choice. MacBook SSDs are soldered or proprietary, so no SSD
upgrade picker. Re-running redraws the cards and skips listings already in stock.json.
Uses the card renderer from tools/elitebooks.py.
"""
import json, sys
from pathlib import Path
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent))
from elitebooks import card_html, ROOT

COMMON = {'section': 'laptops', 'brand': 'Apple', 'condition': 'Direct UK', 'status': 'in_stock',
          'subcategory': 'Notebook Laptops', 'base_storage': '', 'ssd_upgrades': False,
          'in_box': 'Charger', 'warranty': '30 days', 'shops': 'Garrison or Choba Junction', 'updated': '2026-12-13'}

MACS = [
    ({'slug': 'macbook-air-2017', 'name': 'MacBook Air 2017',
      'summary': "Apple's classic 13-inch MacBook Air with an Intel Core i5. A light, dependable machine for school, browsing and office work.",
      'option_label': 'RAM', 'options': [{'label': '8GB', 'price': 250000}],
      'highlights': ['Intel Core i5 (dual-core)', '128GB SSD', '13.3-inch screen', 'MagSafe 2 charging', 'macOS Monterey'],
      'specs': [['Model', 'MacBook Air 13-inch, 2017'], ['Condition', 'Direct UK'], ['Processor', 'Intel Core i5, dual-core 1.8GHz'],
                ['Memory', '8GB'], ['Storage', '128GB SSD'], ['Screen', '13.3-inch, 1440 × 900'],
                ['Ports', '2 × USB-A, Thunderbolt 2, SD card slot, MagSafe 2'], ['Operating system', 'macOS Monterey (the last version it runs)'],
                ['In the box', 'Charger'], ['Warranty', '30 days']]},
     dict(eyebrow='APPLE MACBOOK AIR', big='2017', pill='Intel Core i5', chips=['13.3-inch', '8GB RAM', '128GB SSD'], x360=False)),
    ({'slug': 'macbook-pro-2018-touch-bar', 'name': 'MacBook Pro 2018 with Touch Bar',
      'summary': 'A 2018 MacBook Pro with Touch Bar and Touch ID on a Core i7. Pick the setup you need: more storage, or more memory.',
      'option_label': 'Configuration', 'options': [{'label': '8GB RAM, 1TB SSD', 'price': 600000}, {'label': '16GB RAM, 512GB SSD', 'price': 600000}],
      'highlights': ['Intel Core i7', 'Touch Bar and Touch ID', 'Retina display', '4 × Thunderbolt 3 (USB-C)', 'macOS Sequoia'],
      'specs': [['Model', 'MacBook Pro 13-inch, 2018, Four Thunderbolt 3 ports'], ['Condition', 'Direct UK'], ['Processor', 'Intel Core i7, 8th Gen'],
                ['Memory', '8GB or 16GB'], ['Storage', '1TB SSD (with 8GB) or 512GB SSD (with 16GB)'], ['Screen', '13.3-inch Retina, 2560 × 1600, True Tone'],
                ['Ports', '4 × Thunderbolt 3 (USB-C), headphone jack'], ['Operating system', 'macOS Sequoia (the last version it runs)'],
                ['In the box', 'Charger'], ['Warranty', '30 days']]},
     dict(eyebrow='APPLE MACBOOK PRO', big='2018', pill='Core i7 · Touch Bar', chips=['13.3-inch Retina', '8GB or 16GB RAM', 'Up to 1TB SSD'], x360=False)),
    ({'slug': 'macbook-air-m1-2020', 'name': 'MacBook Air M1 2020',
      'summary': "The M1 MacBook Air: Apple Silicon, all-day battery and no fan, so it's silent. Still runs the latest macOS.",
      'option_label': 'RAM', 'options': [{'label': '8GB', 'price': 650000}, {'label': '16GB', 'price': 900000}],
      'highlights': ['Apple M1 chip', '256GB SSD', '13.3-inch Retina display', 'Touch ID', 'Fanless and silent', 'Latest macOS'],
      'specs': [['Model', 'MacBook Air 13-inch, M1, 2020'], ['Condition', 'Direct UK'], ['Chip', 'Apple M1 (8-core CPU)'],
                ['Memory', '8GB or 16GB unified memory'], ['Storage', '256GB SSD'], ['Screen', '13.3-inch Retina, 2560 × 1600, True Tone'],
                ['Ports', '2 × Thunderbolt / USB 4 (USB-C), headphone jack'], ['Operating system', 'Latest macOS'],
                ['In the box', 'Charger'], ['Warranty', '30 days']]},
     dict(eyebrow='APPLE MACBOOK AIR', big='M1 2020', pill='Apple M1 chip', chips=['13.3-inch Retina', '8GB or 16GB RAM', '256GB SSD'], x360=False)),
]

def main():
    from playwright.sync_api import sync_playwright
    p = ROOT / 'data/stock.json'; stock = json.loads(p.read_text())
    have = {x['slug'] for x in stock['products']}
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = b.new_page(viewport={'width': 1080, 'height': 1350})
        for prod, card in MACS:
            pg.set_content(card_html(card)); pg.wait_for_timeout(60)
            png = Path('/tmp') / f"{prod['slug']}.png"; pg.screenshot(path=str(png))
            im = Image.open(png).convert('RGB')
            for w in (1080, 640):
                (im if w == 1080 else im.resize((640, 800), Image.LANCZOS)).save(ROOT / f"assets/img/{prod['slug']}-1-{w}.webp", 'WEBP', quality=82, method=6)
        b.close()
    added = 0
    for prod, _ in MACS:
        if prod['slug'] in have: continue
        stock['products'].append({**prod, **COMMON, 'slug': prod['slug'], 'name': prod['name'],
            'photos': [{'base': f"/assets/img/{prod['slug']}-1", 'ext': 'webp', 'alt': f"Illustration of the {prod['name']} with its key specs — product photo coming soon"}]})
        added += 1
    p.write_text(json.dumps(stock, indent=2, ensure_ascii=False) + '\n')
    print('added', added)

if __name__ == '__main__':
    main()
