// Build step: the ASUS ROG Rapture GT-BE98 Pro page → networking/asus-rog-rapture-gt-be98-pro.html
//
// A one-off, hand-tuned product page. It reuses the stock renderer (api/_lib/render.mjs) for
// the chrome, carousel, price, cart button and Product schema, so it matches every stock page,
// then adds the ROG showcase (hero + official video + stat rows) and the buying notes.
// Not in data/stock.json on purpose: the admin's validator only knows laptops.
// Edit price / status here, then `npm run build`.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { chromeFrom, productPage } from '../api/_lib/render.mjs';

export const GT_BE98 = {
    slug: 'asus-rog-rapture-gt-be98-pro',
    section: 'networking',
    name: 'ASUS ROG Rapture GT-BE98 Pro',
    brand: 'ASUS',
    condition: 'Brand new, sealed',
    status: 'in_stock',            // 'sold' greys out the price and swaps the buttons
    price: 1350000,
    summary: 'ASUS\'s flagship quad-band WiFi 7 gaming router. Plug it into your MTN Fibre, Starlink or 5G router and it carries fast, stable WiFi to every room, with dual 10G ports for wired gear.',
    subcategory: 'Networking',
    photos: [1, 2, 3, 4].map((i) => ({
        base: `/assets/img/asus-rog-rapture-gt-be98-pro-${i}`, ext: 'webp',
        alt: `ASUS ROG Rapture GT-BE98 Pro, ${['top view', 'top view, straight on', 'back panel and ports', 'side panel with USB and power'][i - 1]}`,
    })),
    highlights: [
        'Quad-band WiFi 7, up to 30 Gbps (BE30000)',
        'Dual 10G ports + four 2.5G ports',
        '8 external antennas',
        '2.6 GHz quad-core CPU, 2GB RAM',
        'Free AiProtection Pro security + VPN',
        'AiMesh: add nodes for a bigger home',
    ],
    specs: [
        ['Model', 'ROG Rapture GT-BE98 Pro (US version)'],
        ['Condition', 'Brand new, factory sealed'],
        ['WiFi standard', 'WiFi 7 (802.11be), backwards compatible with WiFi 6/5/4'],
        ['Speed class', 'BE30000: 1376 + 5764 + 11529 + 11529 Mbps'],
        ['Bands', '2.4 GHz, 5 GHz, and two 6 GHz bands (320 MHz channels on 6 GHz), all 4×4, 4096-QAM'],
        ['Antennas', '8 external'],
        ['Processor', '2.6 GHz quad-core'],
        ['Memory', '2GB RAM, 256MB flash'],
        ['Ethernet ports', '1× 10G WAN/LAN, 1× 2.5G WAN/LAN, 1× 10G LAN, 3× 2.5G LAN, 1× 1G LAN'],
        ['USB', '1× USB 3.2 Gen 1, 1× USB 2.0'],
        ['Internet sources', 'Fibre, Starlink or any modem by cable; dual WAN; 3G/4G USB dongle; 4G/5G phone tethering'],
        ['Gaming', 'Gaming port, Game Boost, WTFast, OpenNAT, ROG First'],
        ['Security', 'AiProtection Pro (Trend Micro), WPA3, two-way IPS, no subscription'],
        ['VPN', 'WireGuard, OpenVPN, IPSec, PPTP, L2TP; VPN Fusion; Instant Guard'],
        ['Modes', 'Router, AiMesh node, access point, repeater, media bridge'],
        ['Power', 'Adapter 110–240V, 19.5V 3.33A output (US plug)'],
        ['Size and weight', '350 × 350 × 221 mm, 2 kg'],
        ['In the box', 'Router, power adapter, network cable, quick start guide, warranty card'],
        ['Warranty', 'No warranty in Nigeria (US unit)'],
    ],
    in_box: 'Router, adapter, network cable',
    warranty: '',
    shops: 'Choba Junction',
    updated: '2026-12-12',
};

export const GT_BE98_PATH = 'networking/asus-rog-rapture-gt-be98-pro.html';
const VIDEO_ID = 'RqbKFAceWnY';   // ASUS ROG official video, as on rog.asus.com

const stat = (eyebrow, big, unit, note) => `                    <div>
                        <p class="text-sm text-slate-300">${eyebrow}</p>
                        <p class="mt-1 text-4xl sm:text-5xl font-extrabold tracking-tight leading-none"><span class="bg-gradient-to-r from-cyan-300 to-sky-400 bg-clip-text text-transparent">${big}</span> <span class="text-2xl sm:text-3xl bg-gradient-to-r from-fuchsia-400 to-pink-500 bg-clip-text text-transparent">${unit}</span></p>
                        <p class="mt-2 text-sm text-slate-300">${note}</p>
                    </div>`;

const card = (title, body) => `                <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                    <h3 class="font-bold text-slate-900">${title}</h3>
                    <p class="mt-2 text-sm text-slate-600">${body}</p>
                </div>`;

const port = (n, name, use) => `                    <li class="flex items-start gap-4 py-3 border-t border-slate-200 first:border-0">
                        <span class="shrink-0 w-14 rounded-lg bg-slate-900 py-1.5 text-center text-xs font-bold text-white tabular">${n}</span>
                        <span><span class="block font-semibold text-slate-900">${name}</span><span class="block text-sm text-slate-600">${use}</span></span>
                    </li>`;

const SHOWCASE = `    <!-- ======================================================= ROG showcase -->
    <section aria-labelledby="rog-hero" class="relative overflow-hidden bg-black text-white">
        <div class="absolute inset-0 bg-[radial-gradient(60%_55%_at_70%_45%,rgba(124,58,237,.35),transparent_70%),radial-gradient(45%_45%_at_15%_80%,rgba(28,91,228,.30),transparent_70%)]" aria-hidden="true"></div>
        <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-2 gap-10 items-center">
            <div>
                <p class="text-xs font-bold uppercase tracking-[0.3em] text-red-500">For those who dare</p>
                <h2 id="rog-hero" class="mt-4 text-5xl sm:text-6xl lg:text-7xl font-extrabold italic uppercase leading-[0.95] tracking-tight">Game<br><span class="bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent">beyond speeds</span></h2>
                <p class="mt-6 max-w-md text-lg text-slate-300">ASUS's top Republic of Gamers router. Four WiFi bands, eight antennas and two 10G ports, built for homes where everyone is online at once.</p>
            </div>
            <div class="relative" data-yt="${VIDEO_ID}">
                <div class="relative aspect-video rounded-2xl overflow-hidden" data-yt-frame>
                    <img src="/assets/img/asus-rog-rapture-gt-be98-pro-cutout-640.webp"
                         srcset="/assets/img/asus-rog-rapture-gt-be98-pro-cutout-640.webp 640w, /assets/img/asus-rog-rapture-gt-be98-pro-cutout-1080.webp 1080w"
                         sizes="(min-width: 1024px) 600px, 100vw" width="1080" height="910" loading="lazy" decoding="async"
                         alt="ASUS ROG Rapture GT-BE98 Pro with its ROG logo lit red" class="absolute inset-0 w-full h-full object-contain drop-shadow-[0_30px_60px_rgba(124,58,237,.45)]">
                    <button type="button" data-yt-play
                            class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-3 whitespace-nowrap rounded-full bg-white/90 backdrop-blur pl-4 sm:pl-5 pr-2 py-1.5 sm:py-2 text-sm sm:text-base font-semibold text-slate-900 shadow-lift transition hover:bg-white focus:outline-none focus-visible:ring-4 focus-visible:ring-red-500/60">
                        Watch full video
                        <span class="grid place-items-center w-9 h-9 rounded-full bg-red-600 text-white" aria-hidden="true"><svg class="w-4 h-4"><use href="#i-arrow-right"/></svg></span>
                    </button>
                </div>
                <p class="mt-3 text-center text-xs text-slate-400">Official ASUS ROG video. Plays from YouTube when you press play.</p>
            </div>
        </div>
    </section>

    <section aria-labelledby="rog-wifi7" class="relative overflow-hidden bg-slate-950 text-white border-t border-white/10">
        <div class="absolute inset-0 opacity-30 bg-[linear-gradient(rgba(255,255,255,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.06)_1px,transparent_1px)] bg-[size:48px_48px]" aria-hidden="true"></div>
        <div class="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 text-center">
            <h2 id="rog-wifi7" class="text-3xl sm:text-5xl font-extrabold tracking-tight">Leap forward with WiFi 7</h2>
            <p class="mt-4 mx-auto max-w-2xl text-slate-300">WiFi 7 uses wider 320 MHz channels and joins several bands into one connection (Multi-Link Operation), so a phone or console stays fast and steady even in a busy house.</p>
            <div class="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
${stat('Up to', '30', 'Gbps', 'across four WiFi bands')}
${stat('Up to', '2.4×', 'faster', 'than WiFi 6 / 6E*')}
${stat('Two', '320', 'MHz', 'channels on the 6 GHz bands')}
${stat('Up to', '1.2×', 'data', 'more per signal with 4K-QAM*')}
            </div>
        </div>
    </section>

    <section aria-labelledby="rog-hw" class="relative overflow-hidden bg-[#0b1033] text-white border-t border-white/10">
        <div class="absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_30%,rgba(59,130,246,.30),transparent_70%)]" aria-hidden="true"></div>
        <div class="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 text-center">
            <h2 id="rog-hw" class="text-3xl sm:text-5xl font-extrabold tracking-tight">Forged for performance</h2>
            <p class="mt-4 mx-auto max-w-2xl text-slate-300">A 2.6 GHz quad-core processor runs the router, so it keeps up with 10 Gbps connections, cloud gaming and dozens of devices at once, and a redesigned body keeps it cooler.</p>
            <div class="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
${stat('Next-gen CPU', '2.6', 'GHz', 'quad-core, 2GB RAM')}
${stat('Dual', '10G', 'ports', 'plus four 2.5G ports')}
${stat('Up to', '18%', 'cooler', 'heat dissipation*')}
${stat('Eight', '8', 'antennas', 'with 16 internal elements')}
            </div>
            <p class="mt-12 text-xs text-slate-400">*ASUS's figures: speed and 4K-QAM gains compared with WiFi 6/6E; cooling compared with the ROG Rapture GT-AXE16000. WiFi 7 features need WiFi 7 devices.</p>
        </div>
    </section>

    <!-- ===================================================== what it does -->
    <section aria-labelledby="gt-why" class="py-14 lg:py-20 bg-white">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 id="gt-why" class="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900">What it does for you</h2>
            <p class="mt-2 max-w-2xl text-slate-600">It doesn't replace your internet plan. It takes the internet you already pay for and gets it to every room, at full speed.</p>
            <div class="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
${card('WiFi in every room', 'Eight antennas and four bands reach upstairs rooms, the boys\' quarters and the far end of the office, where a basic ISP router gives up.')}
${card('Many devices, no slowdown', 'Dozens of phones, TVs, laptops and cameras online together, without the evening slowdown.')}
${card('Built for gaming', 'A dedicated gaming port and game acceleration put your PS5 or PC first, even while Netflix streams in the next room.')}
${card('Security included', 'AiProtection Pro blocks bad sites and infected devices, with no yearly subscription. VPN is built in for remote work.')}
            </div>
        </div>
    </section>

    <!-- ================================================= works with -->
    <section aria-labelledby="gt-works" class="py-14 lg:py-20 bg-slate-50 border-y border-slate-200">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-10">
            <div>
                <h2 id="gt-works" class="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900">Works with the internet you have</h2>
                <p class="mt-2 text-slate-600">There's no SIM slot. Connect any of these and the GT-BE98 Pro takes over your WiFi.</p>
                <ul class="mt-6 space-y-4 text-[15px] text-slate-700">
                    <li class="flex gap-3"><svg class="w-5 h-5 mt-0.5 text-emerald-500 shrink-0"><use href="#i-check"/></svg><span><strong class="text-slate-900">MTN Fibre and other fibre:</strong> a cable from the fibre box into the WAN port.</span></li>
                    <li class="flex gap-3"><svg class="w-5 h-5 mt-0.5 text-emerald-500 shrink-0"><use href="#i-check"/></svg><span><strong class="text-slate-900">Starlink:</strong> set the Starlink router to bypass mode and connect it by cable (older kits need Starlink's Ethernet adapter).</span></li>
                    <li class="flex gap-3"><svg class="w-5 h-5 mt-0.5 text-emerald-500 shrink-0"><use href="#i-check"/></svg><span><strong class="text-slate-900">5G router or MiFi:</strong> connect it by cable, and the ASUS spreads that connection around the building.</span></li>
                    <li class="flex gap-3"><svg class="w-5 h-5 mt-0.5 text-emerald-500 shrink-0"><use href="#i-check"/></svg><span><strong class="text-slate-900">USB:</strong> supports 3G/4G USB dongles and 4G/5G phone tethering, and dual WAN for a backup line.</span></li>
                </ul>
                <p class="mt-6 text-sm text-slate-500">Not sure it fits your setup? <a href="https://wa.me/2349056467027?text=${encodeURIComponent('Hello Infonet, will the ASUS ROG GT-BE98 Pro work with my internet?')}" target="_blank" rel="noopener" class="font-semibold text-brand-600 hover:text-brand-700">Ask us on WhatsApp</a>.</p>
            </div>
            <div class="rounded-2xl border border-slate-200 bg-white px-6 py-3 shadow-card">
                <h3 class="pt-3 pb-1 font-bold text-slate-900">The ports, and what they're for</h3>
                <ul>
${port('10G', 'WAN / LAN', 'Internet in from fibre or Starlink, or a fast wired device')}
${port('2.5G', 'WAN / LAN', 'A second internet line (dual WAN backup) or a wired device')}
${port('10G', 'LAN', 'Gaming PC, NAS or a 10G switch')}
${port('3×2.5G', 'LAN', 'Consoles, smart TVs, desktops, access points')}
${port('1G', 'LAN', 'Printers, CCTV recorders, older devices')}
${port('USB', '3.2 Gen 1 + 2.0', 'Share a hard drive on the network, or a 4G/5G dongle or phone')}
                </ul>
            </div>
        </div>
    </section>

    <!-- ================================================== good to know -->
    <section aria-labelledby="gt-notes" class="py-14 lg:py-16 bg-white">
        <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 id="gt-notes" class="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900">Good to know before you buy</h2>
            <ul class="mt-6 space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-[15px] text-amber-950">
                <li><strong>US unit.</strong> Made for the US market and sold sealed. The adapter works on Nigerian power (110–240V) but has a US plug, so you'll need a plug converter.</li>
                <li><strong>No warranty in Nigeria.</strong> ASUS's warranty can't be claimed here, and we don't add one. It's sold as new, sealed.</li>
                <li><strong>It's big.</strong> About 35 × 35 cm and 2 kg, with antennas up. Give it open space, not a closed cabinet: it needs airflow.</li>
                <li><strong>Speed depends on your plan.</strong> It makes your WiFi reach further and handle more devices. It can't make your internet plan faster than it is.</li>
            </ul>
        </div>
    </section>

    <script>
        // Click-to-play: nothing loads from YouTube until the visitor presses play.
        document.querySelectorAll('[data-yt]').forEach((box) => {
            const btn = box.querySelector('[data-yt-play]');
            btn.addEventListener('click', () => {
                const f = document.createElement('iframe');
                f.src = 'https://www.youtube-nocookie.com/embed/' + box.dataset.yt + '?autoplay=1&rel=0';
                f.title = 'ASUS ROG Rapture GT-BE98 Pro official video';
                f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';
                f.allowFullscreen = true;
                f.className = 'absolute inset-0 w-full h-full';
                const frame = box.querySelector('[data-yt-frame]');
                frame.classList.add('bg-black');
                frame.replaceChildren(f);
                f.focus();
            });
        });
    </script>

`;

function swap(html, from, to) {
    if (!html.includes(from)) throw new Error(`gt-be98-pro: expected text not found: ${from.slice(0, 80)}`);
    return html.split(from).join(to);
}

export function buildGtBe98() {
    const chrome = chromeFrom(readFileSync('index.html', 'utf8'));
    const p = GT_BE98;
    let html = productPage({ ...p, option_label: '', options: [{ label: '', price: p.price }] }, chrome);

    // It lives under Accessories on /products (there's no Networking tab).
    html = swap(html, '/products?category=networking', '/products?category=accessories');
    html = swap(html, '>Networking</a>', '>Accessories</a>');
    html = swap(html, '"name":"Networking"', '"name":"Accessories"');
    // No warranty: replace the warranty tile, and the empty warranty in the meta description.
    html = swap(html, '<span class="block font-semibold text-slate-900"> warranty</span><span class="block text-slate-600">Bring it back if it misbehaves</span>',
        '<span class="block font-semibold text-slate-900">Sealed US unit</span><span class="block text-slate-600">No warranty in Nigeria</span>');
    html = swap(html, 'included,  warranty.', 'included. Sealed US unit.');
    // No swaps on this one.
    html = html.replace(/Pay by cash, bank transfer or POS\. Got an old device\?[^\n]*<\/a>\./,
        'Pay by cash, bank transfer or POS. Needs an internet source: fibre, Starlink or a 5G router. <a href="#gt-works" class="font-semibold text-brand-600 hover:text-brand-700">See what it works with</a>.');
    // Showcase + buying sections go between the product block and the full specs.
    html = swap(html, '    <!-- ============================================================== specs -->', `${SHOWCASE}    <!-- ============================================================== specs -->`);

    mkdirSync('networking', { recursive: true });
    writeFileSync(GT_BE98_PATH, html);
    return GT_BE98_PATH;
}

if (import.meta.url === `file://${process.argv[1]}`) console.log(`✅ ${buildGtBe98()}`);
