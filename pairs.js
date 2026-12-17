// pairs.js — "Pairs well with your order" on /cart.
//
// Reads what is in the cart, works out what each line is (a phone, a PS5, a gaming
// laptop…) and offers up to four add-ons that go with it. Nothing here is fetched:
// the picks are the RULES below, priced either from /phones.js (so a price changed
// there changes here) or from the older catalogue list on /products (LEGACY).
//
// To change what is suggested, edit RULES. To drop an item everywhere, delete it from
// LEGACY. An item with no price is never suggested — it would be an "Add" button that
// adds ₦0. Rendering lives in cart.html (tools/apply-chrome.py → cart_script).
(() => {
    const P = () => window.InfonetPhones;

    // The products page builds a static item's cart id this way (products.html card()).
    // Matching it means adding from here and from /products is the same cart line.
    const legacyId = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    // Accessories that live only in the static list on /products. Same names, prices
    // and photos as there — keep the two in step until that list moves to /admin.
    const LEGACY = [
        ['earbuds', 'Oraimo FreePods 4', 'True Wireless Earbuds, ENC, 8hr Playtime, Bluetooth 5.2', 40000, 'https://ng.oraimo.com/cdn/shop/products/OEB-E104DC-1_600x.png'],
        ['powerbank', 'Oraimo Power Bank 20000mAh', 'OPB-P204D, Fast Charging, Dual USB Output', 33000, 'https://ng.oraimo.com/cdn/shop/products/OPB-P204D-1_600x.png'],
        ['charger', 'Oraimo USB Fast Charger', '2A Output, Dual USB Ports, Compact Design', 20500, 'https://ng.oraimo.com/cdn/shop/products/OCD-M53-1_600x.png'],
        ['watch', 'Oraimo Watch 2 Pro', '1.75" HD Display, 120+ Sports Modes, Heart Rate Monitor', 47000, 'https://ng.oraimo.com/cdn/shop/products/OSW-32-1_600x.png'],
        ['mouse', 'Logitech M185 Wireless Mouse', '2.4GHz Wireless, 12-month Battery Life, USB Nano Receiver', 22500, 'https://resource.logitech.com/w_800,c_limit,q_auto,f_auto,dpr_1.0/d_transparent.gif/content/dam/logitech/en/products/mice/m185/gallery/m185-grey-gallery-1.png'],
        ['gamingmouse', 'Logitech G502 HERO', 'Wired Gaming Mouse, 16,000 DPI, RGB', 40000, 'https://resource.logitech.com/w_800,c_limit,q_auto,f_auto,dpr_1.0/d_transparent.gif/content/dam/logitech/en/products/gaming-mice/g502-hero/gallery/g502-hero-gallery-1.png'],
        ['keyboard', 'HP K150 Wired Keyboard', 'USB, Spill Resistant, Full Size', 20000, 'https://ssl-product-images.www8-hp.com/digmedialib/prodimg/lowres/c06223447.png'],
        ['btkeyboard', 'Logitech K380 Bluetooth Keyboard', 'Multi-Device, Compact, Wireless', 33000, 'https://resource.logitech.com/w_800,c_limit,q_auto,f_auto,dpr_1.0/d_transparent.gif/content/dam/logitech/en/products/keyboards/k380/gallery/k380-gallery-1.png'],
        ['webcam', 'Logitech C270 HD Webcam', '720p, Built-in Microphone, USB', 33000, 'https://resource.logitech.com/w_800,c_limit,q_auto,f_auto,dpr_1.0/d_transparent.gif/content/dam/logitech/en/products/webcams/c270/gallery/c270-gallery-1.png'],
        ['speakers', 'Logitech Z120 USB Speakers', 'Compact Stereo, USB Powered', 24000, 'https://resource.logitech.com/w_800,c_limit,q_auto,f_auto,dpr_1.0/d_transparent.gif/content/dam/logitech/en/products/speakers/z120/gallery/z120-gallery-1.png'],
        ['flash', 'SanDisk 128GB Flash Drive', 'USB 3.0, High Speed, Metal Casing', 23500, 'https://images.sandisk.com/is/image/sandiskprod/ultra-flair-usb3-0-hero'],
        ['ssd', 'Transcend 1TB Portable SSD', 'USB 3.1 Gen 2, Shock Resistant', 70000, 'https://www.transcend-info.com/Images/Products/SSD/ESD350C/ESD350C-hero.png'],
        ['ups', 'APC Back-UPS 650VA', 'Automatic Voltage Regulation, 4 Outlets', 75000, 'https://www.apc.com/resource/image/82516/portrait_ratio1x1/600/600/7d7d6b6f4b2e7e6c5e4e1e6c5e4e1e6c/UX650VA.png'],
        ['gamingmonitor', 'Samsung Odyssey G5', '32" QHD Curved, 144Hz, HDMI, DisplayPort', 305000, 'https://images.samsung.com/is/image/samsung/p6pim/africa_en/ls32ag550emxmm/gallery/africa-en-g5-odyssey-462567-ls32ag550emxmm-537494383'],
    ].reduce((m, [key, name, desc, price, img]) => (m[key] = { id: legacyId(name), name, desc, price, img }, m), {});

    // Items priced in /phones.js, by record id (+ the option to price). Looked up live.
    const FROM_PHONES = {
        gta6: ['grand-theft-auto-vi-ps5-disc', 'New'],
        wolverine: ['marvel-s-wolverine-ps5-disc', 'New'],
        dualsense: ['dualsense-wireless-controller', 'New', 'White'],
        dualshock4: ['dualshock-4-wireless-controller', 'New'],
        kbS11: ['samsung-book-cover-keyboard-slim-for-galaxy-tab-s11', 'New'],
        kbS10: ['samsung-book-cover-keyboard-ai-slim-for-galaxy-tab-s10-fe-s10-lite-s9-fe', 'New'],
        kbS9plus: ['samsung-book-cover-keyboard-slim-for-galaxy-tab-s9-plus', 'New'],
    };

    // What goes with what, best pick first. Keys are LEGACY or FROM_PHONES keys.
    const RULES = {
        phone: ['earbuds', 'powerbank', 'charger', 'watch'],
        tabS11: ['kbS11', 'powerbank', 'earbuds'],
        tabS10: ['kbS10', 'powerbank', 'earbuds'],
        tabS9plus: ['kbS9plus', 'powerbank', 'earbuds'],
        tablet: ['btkeyboard', 'powerbank', 'earbuds', 'charger'],
        ps5: ['dualsense', 'gta6', 'wolverine'],
        ps4: ['dualshock4'],
        gaming: ['gamingmouse', 'ssd', 'gamingmonitor'],
        laptop: ['mouse', 'flash', 'ssd', 'webcam'],
        desktop: ['keyboard', 'mouse', 'ups', 'speakers', 'webcam'],
        any: ['powerbank', 'earbuds', 'flash'],
    };

    // What a cart line is. A phones.js record says it outright; anything else is
    // read from its name. Order matters: a printer called "ENVY" is not a laptop.
    function kindOf(item) {
        const n = item.name;
        if (/ps5 disc|playstation 5|dualsense/i.test(n)) return 'ps5';
        if (/playstation 4|dualshock 4/i.test(n)) return 'ps4';
        const rec = recordFor(item);
        if (rec && rec.kind === 'phone') return 'phone';
        if (rec && rec.kind === 'tablet') {
            if (/tab s11/i.test(n)) return 'tabS11';
            if (/tab s10 (fe|lite)|tab s9 fe/i.test(n)) return 'tabS10';
            if (/tab s9\+/i.test(n)) return 'tabS9plus';
            return 'tablet';
        }
        if (rec) return null; // a keyboard, a game… nothing extra to push
        if (/laserjet|pixma|deskjet|envy \d|printer/i.test(n)) return null;
        if (/rog|tuf gaming|legion|omen|gaming/i.test(n)) return 'gaming';
        if (/optiplex|prodesk|all-in-one \d|desktop|imac/i.test(n)) return 'desktop';
        if (/laptop|elitebook|probook|zbook|thinkpad|thinkbook|ideapad|latitude|inspiron|vostro|xps|pavilion|envy x360|spectre|aspire|swift|zenbook|vivobook|chromebook|yoga|macbook/i.test(n)) return 'laptop';
        return null;
    }

    // The longest record id the cart id starts with: "iphone-16-pro-max-256gb-new"
    // belongs to iphone-16-pro-max, not iphone-16.
    function recordFor(item) {
        const recs = P()?.records || [];
        let best = null;
        for (const r of recs) {
            if ((item.id === r.id || item.id.startsWith(r.id + '-')) && (!best || r.id.length > best.id.length)) best = r;
        }
        return best;
    }

    // One pick, ready for an Add button, or null if it has no price today.
    function resolve(key) {
        if (LEGACY[key]) return { ...LEGACY[key], base: LEGACY[key].id };
        const spec = FROM_PHONES[key];
        const api = P();
        if (!spec || !api?.priceOf) return null;
        const [recId, condition, conn = ''] = spec;
        const p = api.records.find((r) => r.id === recId);
        if (!p) return null;
        const c = p.conditions.includes(condition) ? condition : p.conditions[0];
        const cn = p.conn ? (p.conn.includes(conn) ? conn : p.conn[0]) : '';
        const price = api.priceOf(p, '', c, cn);
        if (!price) return null;
        return {
            id: api.cartId(p, '', cn, c),
            base: p.id,
            name: api.cartName(p, '', cn, c),
            desc: p.desc,
            price,
            img: api.imgFor(p, cn, c) || '/assets/img/product-placeholder.svg',
        };
    }

    // "Apple iPhone 16 Pro Max 256GB (UK-used)" -> "iPhone 16 Pro Max"
    function shortName(item) {
        const rec = recordFor(item);
        const n = rec ? rec.name : item.name.replace(/\s*\(.*\)\s*$/, '');
        return n.length > 28 ? n.slice(0, 26).trimEnd() + '…' : n;
    }

    // Up to `max` picks for the cart, round-robin across its lines so a phone and a
    // laptop in one cart both get something. Nothing already in the cart, in any option.
    function suggest(items, max = 4) {
        const inCart = (base) => items.some((i) => i.id === base || i.id.startsWith(base + '-'));
        const queues = [];
        items.forEach((item) => {
            const kind = kindOf(item);
            if (kind) queues.push({ for: shortName(item), keys: [...RULES[kind]] });
        });
        if (!queues.length && items.length) queues.push({ for: '', keys: [...RULES.any] });

        const out = [];
        const seen = new Set();
        while (out.length < max && queues.some((q) => q.keys.length)) {
            for (const q of queues) {
                if (out.length >= max) break;
                while (q.keys.length) {
                    const key = q.keys.shift();
                    if (seen.has(key)) continue;
                    seen.add(key);
                    const pick = resolve(key);
                    if (!pick || inCart(pick.base)) continue;
                    out.push({ ...pick, reason: q.for ? `For your ${q.for}` : 'Handy to have' });
                    break;
                }
            }
        }
        return out;
    }

    window.InfonetPairs = { suggest, kindOf };
})();
