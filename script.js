// Shared behaviour for index.html and services.html.
// Every hook is optional: the same file is loaded by pages that only have some of these
// elements. (Previously this file threw a TypeError on the first missing element, which
// silently killed every listener defined after it.)

const $ = (id) => document.getElementById(id);

/* ------------------------------------------- old links to the homepage About section */
// About moved to its own page (Dec 2026). The #about anchor never reaches the server, so old
// bookmarks and shared links to infonet.ng/#about are forwarded here.
if (location.pathname === '/' && location.hash === '#about') location.replace('/about-us');

/* ---------------------------------------------------------------- navigation */
const menuButton = $('mobile-menu-button');
const mobileMenu = $('mobile-menu');
if (menuButton && mobileMenu) {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.addEventListener('click', () => {
        const open = !mobileMenu.classList.toggle('hidden');
        menuButton.setAttribute('aria-expanded', String(open));
    });
}

/* ------------------------------------------------------- scroll-linked buttons */
const backToTopButton = $('backToTop');
const whatsappBtn = $('whatsappBtn');
const heroSection = $('home');

const show = (el) => {
    el.classList.remove('opacity-0', 'invisible');
    el.classList.add('opacity-100', 'visible');
};
const hide = (el) => {
    el.classList.remove('opacity-100', 'visible');
    el.classList.add('opacity-0', 'invisible');
};

if (backToTopButton) {
    backToTopButton.classList.add('cursor-pointer');
    backToTopButton.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

if (whatsappBtn) {
    whatsappBtn.addEventListener('click', () => {
        window.infonetWA?.('floating-button', 'Hello Infonet, I need help with a service request.');
        window.open(
            'https://wa.me/2349056467027?text=' +
            encodeURIComponent('Hello Infonet, I need help with a service request.'),
            '_blank',
            'noopener'
        );
    });
}

if (backToTopButton || whatsappBtn) {
    // One passive listener, one rAF-throttled read. Two unthrottled scroll handlers each
    // calling getBoundingClientRect() was forcing layout on every scroll event.
    let ticking = false;
    const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            if (backToTopButton) (window.scrollY > 300 ? show : hide)(backToTopButton);
            if (whatsappBtn) {
                const past = heroSection
                    ? window.scrollY > heroSection.offsetTop + heroSection.offsetHeight - 100
                    : window.scrollY > 300;
                (past ? show : hide)(whatsappBtn);
            }
            ticking = false;
        });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
}

/* --------------------------------------------------------------- contact form */
// Was: alert() and discard. A form that thanks a customer and throws the enquiry away is
// worse than no form. Now it hands the enquiry to the mail client, matching the service form.
const contactForm = $('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const name = $('name')?.value.trim() || '';
        const email = $('email')?.value.trim() || '';
        const phone = $('phone')?.value.trim() || '';
        const service = $('service')?.value.trim() || 'General enquiry';
        const message = $('message')?.value.trim() || '';
        const subject = encodeURIComponent(`Website enquiry: ${service} — ${name}`);
        const body = encodeURIComponent(
            `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\nService: ${service}\n\n${message}`
        );
        window.location.href = `mailto:info@infonet.ng?subject=${subject}&body=${body}`;
        const note = $('contactSuccess');
        if (note) {
            note.textContent = "Opening your mail app — send the message and we'll reply shortly.";
            note.classList.remove('hidden');
        }
        this.reset();
    });
}

/* --------------------------------------------------------------- service form */
const serviceForm = $('serviceForm');
if (serviceForm) {
    serviceForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const email = $('email')?.value || '';
        const fullname = $('fullname')?.value || '';
        const service = $('service')?.value || '';
        const issue = $('issue')?.value || '';
        const subject = encodeURIComponent(`Service Request: ${service} from ${fullname}`);
        const body = encodeURIComponent(
            `Customer Name: ${fullname}\nEmail: ${email}\nService Needed: ${service}\n\n` +
            `Issue Description:\n${issue}`
        );
        window.location.href = `mailto:info@infonet.ng?subject=${subject}&body=${body}`;
        // Was: reveal #successModal — an element that does not exist on services.html, so
        // submitting opened the mail client and the page said nothing at all.
        const note = $('formSuccess');
        if (note) {
            note.textContent = "Opening your mail app — send the message and we'll reply the same working day.";
            note.classList.remove('hidden');
        }
        $('successModal')?.classList.remove('hidden');
        this.reset();
    });
}

$('closeModalBtn')?.addEventListener('click', () => {
    $('successModal')?.classList.add('hidden');
});

/* ------------------------------------------------------------- fade-in on view */
const fadeElements = document.querySelectorAll('.fade-in');
if (fadeElements.length) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('opacity-100');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    fadeElements.forEach((el) => {
        el.classList.add('opacity-0');
        observer.observe(el);
    });
}

/* ------------------------------------------------------------------- reviews */
// Client-side only: a review added here survives until the page reloads. It is not stored
// or sent anywhere. Persisting reviews is Phase 3 (database) in the roadmap.
const reviewForm = $('reviewForm');
const reviewSuccess = $('reviewSuccess');
const testimonialGrid = $('testimonialGrid');

if (reviewForm && testimonialGrid) {
    reviewForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const name = $('reviewName')?.value.trim() || 'Customer';
        const occupation = $('reviewOccupation')?.value.trim() || '';
        const text = $('reviewText')?.value.trim() || '';
        const rating = Number($('reviewRating')?.value || 5);

        let stars = '';
        for (let i = 1; i <= 5; i++) {
            stars += `<i class="${i <= rating ? 'fas' : 'far'} fa-star text-yellow-400"></i>`;
        }
        const initials = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

        const card = document.createElement('div');
        card.className = 'bg-white p-8 rounded-lg shadow-md fade-in';
        card.innerHTML = `
            <div class="flex items-center mb-4"><div class="flex">${stars}</div></div>
            <p class="text-gray-600 mb-6 js-text"></p>
            <div class="flex items-center">
                <div class="w-12 h-12 rounded-full mr-4 bg-blue-600 text-white flex items-center justify-center font-bold">${initials}</div>
                <div>
                    <h4 class="font-bold text-gray-900 js-name"></h4>
                    <p class="text-gray-500 text-sm js-occupation"></p>
                </div>
            </div>`;
        // textContent, not innerHTML — a review is untrusted input, and the old version
        // interpolated it straight into markup.
        card.querySelector('.js-text').textContent = `"${text}"`;
        card.querySelector('.js-name').textContent = name;
        card.querySelector('.js-occupation').textContent = occupation;

        testimonialGrid.appendChild(card);
        if (reviewSuccess) {
            reviewSuccess.textContent = 'Thank you for your review!';
            reviewSuccess.classList.remove('hidden');
        }
        reviewForm.reset();
    });
}

/* ------------------------------------------------------- animated brand mesh */
// A slow flowing gradient in the brand blues, painted into a 220×220 canvas and
// stretched by the GPU. Cheap: ~30fps, five radial fills a frame, paused when
// off-screen. `.hero-mesh` in styles.css is the CSS ground underneath, so the
// surface is never bare — with JS off, or reduced motion, that is what shows.
(() => {
    const canvases = document.querySelectorAll('canvas.mesh-canvas');
    if (!canvases.length) return;

    const SIZE = 220;                       // internal resolution, not CSS pixels
    const BASE = '#0b1a3e';
    // x/y follow two sine waves at different rates, so the loop never repeats visibly
    // Weighted right: the headline sits on the left, so the bright pools drift
    // over the image side and the left stays dark enough for white type.
    const BLOBS = [
        { color: '30,110,250', alpha: 0.52, r: 0.62, x: [0.68, 0.16, 0.00021], y: [0.30, 0.16, 0.00017] },
        { color: '1,129,250', alpha: 0.38, r: 0.46, x: [0.82, 0.14, 0.00015], y: [0.62, 0.20, 0.00024] },
        { color: '23,60,150', alpha: 0.55, r: 0.80, x: [0.40, 0.20, 0.00011], y: [0.72, 0.16, 0.00013] },
        { color: '77,155,255', alpha: 0.22, r: 0.34, x: [0.30, 0.12, 0.00027], y: [0.24, 0.18, 0.00019] },
        { color: '10,28,78', alpha: 0.72, r: 0.70, x: [0.12, 0.10, 0.00019], y: [0.45, 0.14, 0.00022] },
    ];

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const live = new Set();

    const paint = (ctx, t) => {
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = BASE;
        ctx.fillRect(0, 0, SIZE, SIZE);

        ctx.globalCompositeOperation = 'lighter';
        for (const b of BLOBS) {
            const cx = (b.x[0] + Math.sin(t * b.x[2]) * b.x[1]) * SIZE;
            const cy = (b.y[0] + Math.cos(t * b.y[2]) * b.y[1]) * SIZE;
            const r = b.r * SIZE;
            const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
            g.addColorStop(0, `rgba(${b.color},${b.alpha})`);
            g.addColorStop(0.55, `rgba(${b.color},${b.alpha * 0.35})`);
            g.addColorStop(1, `rgba(${b.color},0)`);
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fill();
        }

        // Vignette last, so the corners stay dark enough to carry white type.
        ctx.globalCompositeOperation = 'source-over';
        const v = ctx.createRadialGradient(SIZE / 2, SIZE * 0.42, SIZE * 0.12, SIZE / 2, SIZE * 0.5, SIZE * 0.78);
        v.addColorStop(0, 'rgba(8,18,48,0)');
        v.addColorStop(1, 'rgba(8,18,48,0.62)');
        ctx.fillStyle = v;
        ctx.fillRect(0, 0, SIZE, SIZE);
    };

    const contexts = [];
    canvases.forEach((c) => {
        c.width = SIZE;
        c.height = SIZE;
        const ctx = c.getContext('2d');
        if (!ctx) return;
        contexts.push({ canvas: c, ctx });
        paint(ctx, 0);
        requestAnimationFrame(() => c.classList.add('is-live'));
    });
    if (!contexts.length) return;

    // Only animate what is actually on screen.
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => (e.isIntersecting ? live.add(e.target) : live.delete(e.target)));
        }, { threshold: 0 });
        contexts.forEach(({ canvas }) => io.observe(canvas));
    } else {
        contexts.forEach(({ canvas }) => live.add(canvas));
    }

    let last = 0;
    let running = false;
    const loop = (now) => {
        if (reduced.matches) { running = false; return; }
        if (now - last > 33) {                       // ~30fps is plenty for this
            last = now;
            contexts.forEach(({ canvas, ctx }) => {
                if (live.has(canvas)) paint(ctx, now);
            });
        }
        requestAnimationFrame(loop);
    };

    const start = () => {
        if (running || reduced.matches) return;      // never stack two rAF loops
        running = true;
        requestAnimationFrame(loop);
    };
    start();
    // Someone can turn reduced motion on mid-visit; respect it without a reload.
    reduced.addEventListener?.('change', (e) => {
        if (e.matches) contexts.forEach(({ ctx }) => paint(ctx, 0));
        else start();
    });
})();

/* ============================================================== cart store ==
 * An order pad, not a till. Items live in localStorage on the customer's own
 * device; nothing is sent anywhere until they press the WhatsApp button at the
 * end of checkout. No payment is taken on this site — see checkout.html.
 * ========================================================================== */
const Cart = (() => {
    const KEY = 'infonet.cart.v1';
    const listeners = new Set();

    // Every read is defensive: private mode throws on access, and a hand-edited
    // or half-written value must never take the whole page down with it.
    const read = () => {
        try {
            const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
            if (!Array.isArray(raw)) return [];
            return raw
                .filter((i) => i && typeof i.id === 'string' && Number.isFinite(+i.price))
                .map((i) => ({
                    id: String(i.id),
                    name: String(i.name || 'Item'),
                    desc: String(i.desc || ''),
                    img: String(i.img || ''),
                    price: Math.max(0, Math.round(+i.price)),
                    qty: Math.min(99, Math.max(1, Math.round(+i.qty) || 1)),
                }));
        } catch { return []; }
    };

    const write = (items) => {
        try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* private mode */ }
        listeners.forEach((fn) => fn(items));
        paintBadges(items);
    };

    const count = (items = read()) => items.reduce((s, i) => s + i.qty, 0);
    const total = (items = read()) => items.reduce((s, i) => s + i.price * i.qty, 0);

    function paintBadges(items = read()) {
        const n = count(items);
        document.querySelectorAll('[data-cart-count]').forEach((el) => {
            el.textContent = n > 99 ? '99+' : String(n);
            el.hidden = n === 0;
        });
    }

    const api = {
        read, count, total,
        onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },

        add(item, qty = 1) {
            const items = read();
            const found = items.find((i) => i.id === item.id);
            if (found) found.qty = Math.min(99, found.qty + qty);
            else items.push({ ...item, price: Math.round(+item.price) || 0, qty });
            write(items);
            return count(items);
        },

        setQty(id, qty) {
            const items = read().map((i) => (i.id === id ? { ...i, qty: Math.min(99, Math.max(0, qty)) } : i))
                                .filter((i) => i.qty > 0);
            write(items);
        },

        remove(id) { write(read().filter((i) => i.id !== id)); },
        clear() { write([]); },

        naira: (n) => '₦' + Number(n || 0).toLocaleString('en-NG'),
        // "₦350,000" -> 350000. The catalogue stores prices as display strings.
        parse: (s) => Math.round(Number(String(s).replace(/[^\d.]/g, '')) || 0),
        slug: (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    };

    paintBadges();
    // A second tab is the same cart. Keep the badge honest across both.
    window.addEventListener('storage', (e) => {
        if (e.key === KEY) { const items = read(); paintBadges(items); listeners.forEach((fn) => fn(items)); }
    });

    return api;
})();
window.Cart = Cart;

/* ------------------------------------------------------------ add-to-cart */
// One delegated listener for every [data-add-to-cart] on the page, so buttons
// rendered later by the catalogue's own JS are picked up without re-binding.
document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add-to-cart]');
    if (!btn) return;
    e.preventDefault();

    Cart.add({
        id: btn.dataset.id || Cart.slug(btn.dataset.name || ''),
        name: btn.dataset.name || 'Item',
        desc: btn.dataset.desc || '',
        img: btn.dataset.img || '',
        price: Cart.parse(btn.dataset.price),
    });

    const original = btn.dataset.label || btn.innerHTML;
    btn.dataset.label = original;
    btn.innerHTML = '<i class="fas fa-check"></i> Added';
    btn.classList.add('is-added');
    clearTimeout(btn._t);
    btn._t = setTimeout(() => {
        btn.innerHTML = btn.dataset.label;
        btn.classList.remove('is-added');
    }, 1400);
});

/* ---------------------------------------------------------------- carousels */
// [data-carousel] wraps a scroll-snap strip ([data-carousel-track]) of slides.
// Swiping is native; this adds arrows, dots, a "3 / 8" counter and arrow-key control.
document.querySelectorAll('[data-carousel]').forEach((root) => {
    const track = root.querySelector('[data-carousel-track]');
    if (!track) return;
    const slides = [...track.children];
    const dots = [...root.querySelectorAll('[data-carousel-dot]')];
    const prev = root.querySelector('[data-carousel-prev]');
    const next = root.querySelector('[data-carousel-next]');
    const count = root.querySelector('[data-carousel-count]');
    let index = 0;

    // Positions are measured from the first slide, so this works for full-width slides
    // and for narrower "peek" slides that show the edge of the next one.
    const pos = (i) => slides[i].offsetLeft - slides[0].offsetLeft;
    const go = (i) => {
        i = Math.max(0, Math.min(slides.length - 1, i));
        track.scrollTo({ left: pos(i), behavior: 'smooth' });
    };
    const paint = () => {
        dots.forEach((d, i) => d.setAttribute('aria-current', String(i === index)));
        if (prev) prev.disabled = index === 0;
        if (next) next.disabled = index === slides.length - 1;
        if (count) count.textContent = `${index + 1} / ${slides.length}`;
    };

    // Which slide is showing — read from scroll position, so swipes and arrows agree.
    let raf = 0;
    track.addEventListener('scroll', () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
            const x = track.scrollLeft;
            // At the far end narrow slides can't reach the left edge, so the last one counts as showing.
            const i = x >= track.scrollWidth - track.clientWidth - 2 ? slides.length - 1
                : slides.reduce((best, _, k) => Math.abs(pos(k) - x) < Math.abs(pos(best) - x) ? k : best, 0);
            if (i !== index) { index = i; paint(); }
        });
    }, { passive: true });

    prev?.addEventListener('click', () => go(index - 1));
    next?.addEventListener('click', () => go(index + 1));
    dots.forEach((d) => d.addEventListener('click', () => go(Number(d.dataset.carouselDot))));
    track.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
    });
    window.addEventListener('resize', () => go(index), { passive: true });
    paint();
});

/* ------------------------------------------------------------ colour swatches */
// [data-swatches] holds buttons carrying data-src / data-srcset / data-alt; pressing one
// swaps the [data-swatch-img] in the same [data-swatch-scope].
document.querySelectorAll('[data-swatches]').forEach((group) => {
    const img = group.closest('[data-swatch-scope]')?.querySelector('[data-swatch-img]');
    const btns = [...group.querySelectorAll('button[data-src]')];
    if (!img) return;
    btns.forEach((b) => b.addEventListener('click', () => {
        img.src = b.dataset.src;
        if (b.dataset.srcset) img.srcset = b.dataset.srcset;
        if (b.dataset.alt) img.alt = b.dataset.alt;
        btns.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    }));
});

/* ---------------------------------------------------------- product variants */
// [data-variants] holds radio inputs carrying data-price (the RAM/option choice, its full price)
// and, on laptops with SSD upgrades, a second group carrying data-add (what that SSD adds).
// Picking either updates the shown price, the add-to-cart button (id, name, desc, price) and
// the WhatsApp message.
document.querySelectorAll('[data-variants]').forEach((box) => {
    const priceEl = box.querySelector('[data-variant-price]');
    const btn = box.querySelector('[data-add-to-cart]');
    const wa = box.querySelector('[data-variant-wa]');
    const base = box.dataset.baseName || btn?.dataset.name.replace(/\s*\(.*\)$/, '') || '';
    const baseId = box.dataset.baseId || btn?.dataset.id.replace(/-\d+gb$/, '') || '';
    const lab = box.dataset.optionLabel || 'RAM';
    const naira = (n) => '₦' + Math.round(n).toLocaleString('en-NG');
    const optText = (v) => (/^config/i.test(lab) ? v : `${v} ${lab}`);   // "Configuration" options name themselves
    box.addEventListener('change', (e) => {
        if (!e.target.matches('input[type="radio"]')) return;
        const opt = box.querySelector('input[type="radio"][data-price]:checked');
        if (!opt) return;
        const ssdPick = box.querySelector('input[type="radio"][data-add]:checked');
        const ssdUnpriced = !!ssdPick && ssdPick.dataset.add === '';   // SSD size not priced yet
        const add = ssdPick ? Number(ssdPick.dataset.add) || 0 : 0;
        const base0 = Number(opt.dataset.amount || String(opt.dataset.price).replace(/[^\d]/g, '')) || 0;
        const ask = !base0 || ssdUnpriced;         // RAM or SSD not priced yet: "Ask for today's price"
        const price = ask ? "Ask for today's price" : naira(base0 + add);
        const ssd = ssdPick ? ssdPick.value : '';
        const choice = [opt.value && optText(opt.value), ssd && `${ssd} SSD`].filter(Boolean).join(', ');
        if (priceEl) {
            priceEl.textContent = price;
            priceEl.classList.toggle('text-4xl', !ask);
            priceEl.classList.toggle('text-2xl', ask);
        }
        if (btn) btn.classList.toggle('hidden', ask);
        if (btn && !ask) {
            btn.dataset.price = price;
            btn.dataset.name = choice ? `${base} (${choice})` : base;
            // the base SSD keeps the plain id, so it matches the same machine added from /products
            btn.dataset.id = [baseId, opt.value.toLowerCase(), add ? ssd.toLowerCase() : ''].filter(Boolean).join('-');
            if (box.dataset.highlights !== undefined) {
                btn.dataset.desc = [box.dataset.condition, opt.value && optText(opt.value), ssd && `${ssd} SSD`, box.dataset.highlights]
                    .filter(Boolean).join(' · ');
            } else {
                btn.dataset.desc = btn.dataset.desc.replace(new RegExp(`[^·]*\\b${lab}\\b`), ` ${opt.value} ${lab} `).replace(/\s+·/g, ' ·').replace(/·\s+/g, '· ').trim();
            }
        }
        if (wa) {
            const cond = box.dataset.condition ? ` (${box.dataset.condition})` : '';
            const text = ask
                ? `Hello Infonet, what's today's price for the ${base}${cond}${choice ? `, ${choice}` : ''}?`
                : `Hello Infonet, I'm interested in the ${base}${cond}${choice ? `, ${choice}` : ''} (${price}). Is it in stock?`;
            wa.href = `https://wa.me/2349056467027?text=${encodeURIComponent(text)}`;
        }
    });
});

/* ------------------------------------------------------- in-view video loops */
// <video data-inview-play muted loop playsinline preload="none" poster="…"> plays only while
// it is on screen, so it costs nothing until it is seen and stops eating CPU off screen.
// Under prefers-reduced-motion it never plays and the poster stays.
(() => {
    const vids = document.querySelectorAll('video[data-inview-play]');
    if (!vids.length || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver((entries) => {
        entries.forEach(({ target: v, isIntersecting }) => {
            if (isIntersecting) { v.play().catch(() => {}); } else { v.pause(); }
        });
    }, { threshold: 0.35 });
    vids.forEach((v) => io.observe(v));
})();

/* ------------------------------------------------------- trust-strip count-up */
// Every [data-count-to] inside a [data-count-group] starts at 0 and counts to its value, all
// together, the first time the group is half in view (straight away if it already is on load).
// One shared clock, ease-out, done in DURATION ms. Each number's final width is locked first so
// the row doesn't shuffle while digits grow. Reduced motion or no IntersectionObserver: the
// numbers just stay as written in the HTML.
(() => {
    const DURATION = 3500;
    const groups = document.querySelectorAll('[data-count-group]');
    if (!groups.length || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const format = (el, v) => {
        const d = Number(el.dataset.countDecimals || 0);
        return v.toLocaleString('en-NG', { minimumFractionDigits: d, maximumFractionDigits: d }) + (el.dataset.countSuffix || '');
    };
    const ease = (t) => 1 - Math.pow(1 - t, 3);

    groups.forEach((group) => {
        const nums = [...group.querySelectorAll('[data-count-to]')];
        if (!nums.length) return;
        nums.forEach((el) => {
            el.style.minWidth = `${Math.ceil(el.getBoundingClientRect().width)}px`;
            el.textContent = format(el, 0);
        });
        const run = () => {
            const start = performance.now();
            const tick = (now) => {
                const t = Math.min(1, (now - start) / DURATION);
                const k = ease(t);
                nums.forEach((el) => {
                    const to = Number(el.dataset.countTo);
                    const d = Number(el.dataset.countDecimals || 0);
                    const v = t === 1 ? to : Math.floor(to * k * 10 ** d) / 10 ** d;
                    el.textContent = format(el, v);
                });
                if (t < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
        };
        const io = new IntersectionObserver((entries) => {
            if (entries.some((e) => e.isIntersecting)) { io.disconnect(); run(); }
        }, { threshold: 0.5 });
        io.observe(group);
    });
})();

/* ------------------------------------------------------------ card carousels */
// [data-carousel] holds a [data-carousel-track] (a scroll-snapping row) and prev/next buttons
// inside [data-carousel-controls], which stays hidden until this runs. Each press moves one card;
// the buttons dim at either end. Reduced motion jumps instead of gliding.
(() => {
    document.querySelectorAll('[data-carousel]').forEach((root) => {
        const track = root.querySelector('[data-carousel-track]');
        const controls = root.querySelector('[data-carousel-controls]');
        const prev = root.querySelector('[data-carousel-prev]');
        const next = root.querySelector('[data-carousel-next]');
        if (!track || !controls || !prev || !next) return;
        const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
        const step = () => {
            const card = track.firstElementChild;
            const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
            return card ? card.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
        };
        let raf = 0;
        const update = () => {
            raf = 0;
            const max = track.scrollWidth - track.clientWidth;
            controls.hidden = max <= 4;
            prev.disabled = track.scrollLeft <= 4;
            next.disabled = track.scrollLeft >= max - 4;
        };
        const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
        prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior }));
        next.addEventListener('click', () => track.scrollBy({ left: step(), behavior }));
        track.addEventListener('scroll', queue, { passive: true });
        window.addEventListener('resize', queue);
        update();
    });
})();

/* -------------------------------------------------- "From ₦…" from the stock list */
// [data-stock-from="<brand>"] (the #laptops cards) gets the lowest option price among that
// brand's laptops in /data/stock.json — the same file /admin edits — skipping sold and draft ones.
// No match, no network: the HTML's own text stays.
(() => {
    const slots = document.querySelectorAll('[data-stock-from]');
    if (!slots.length || !window.fetch) return;
    fetch('/data/stock.json', { cache: 'no-cache' })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
            const products = (data && data.products) || [];
            const naira = (n) => '₦' + Math.round(n).toLocaleString('en-NG');
            slots.forEach((el) => {
                const brand = el.dataset.stockFrom.toLowerCase();
                const prices = products
                    .filter((p) => p.section === 'laptops' && p.status === 'in_stock' && String(p.brand).toLowerCase() === brand)
                    .flatMap((p) => (p.options || []).map((o) => Number(o.price)))
                    .filter((v) => Number.isFinite(v) && v > 0);
                if (prices.length) el.textContent = `From ${naira(Math.min(...prices))}`;
            });
        })
        .catch(() => {});
})();

/* ---------------------------------------------------- full-screen video player */
// [data-video-open] buttons (data-src, data-poster, data-title) open #videoPlayer: a black
// overlay with the browser's own video controls and a Back button. It asks for real full
// screen (phones that refuse still get the whole viewport). Back, Esc, the phone's back
// gesture and leaving full screen all close it and return focus to the thumbnail.
(() => {
    const box = document.getElementById('videoPlayer');
    if (!box) return;
    const video = box.querySelector('video');
    const title = box.querySelector('[data-video-title]');
    const back = box.querySelector('[data-video-back]');
    let opener = null, isOpen = false, pushed = false, wentFull = false;

    const shut = () => {
        if (!isOpen) return;
        isOpen = false;
        video.pause();
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        box.hidden = true;
        document.documentElement.style.overflow = '';
        // after full screen has let go, or the focus is dropped on the way out
        const back = opener;
        if (back) setTimeout(() => back.focus({ preventScroll: true }), 60);
    };
    const close = () => {
        if (pushed) { pushed = false; history.back(); }   // popstate below does the shutting
        else shut();
    };

    document.addEventListener('click', (e) => {
        const b = e.target.closest('[data-video-open]');
        if (!b) return;
        opener = b; isOpen = true; wentFull = false;
        if (video.getAttribute('src') !== b.dataset.src) video.src = b.dataset.src;
        video.poster = b.dataset.poster || '';
        if (title) title.textContent = b.dataset.title || '';
        box.hidden = false;
        document.documentElement.style.overflow = 'hidden';
        history.pushState({ videoPlayer: true }, '');
        pushed = true;
        if (box.requestFullscreen) box.requestFullscreen().then(() => { wentFull = true; }).catch(() => {});
        video.play().catch(() => {});
        back.focus({ preventScroll: true });
    });
    back.addEventListener('click', close);
    window.addEventListener('popstate', () => { if (isOpen) { pushed = false; shut(); } });
    document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement && isOpen && wentFull) close();
    });
    box.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { e.preventDefault(); close(); }
    });
})();

/* ------------------------------------------------------- long documents ([data-doc], /privacy) */
// Print, Expand all / Collapse all, and opening a section's "Learn more" when the contents list
// or a link jumps to it. Every section summary is readable with the details shut, so none of
// this is needed to read the page.
(() => {
    const doc = document.querySelector('[data-doc]');
    if (!doc) return;
    const details = [...doc.querySelectorAll('details[data-doc-detail]')];
    const setAll = (open) => details.forEach((d) => { d.open = open; });
    doc.querySelector('[data-doc-expand]')?.addEventListener('click', () => setAll(true));
    doc.querySelector('[data-doc-collapse]')?.addEventListener('click', () => setAll(false));
    doc.querySelector('[data-doc-print]')?.addEventListener('click', () => window.print());
    let before = null;
    addEventListener('beforeprint', () => { before = details.map((d) => d.open); setAll(true); });
    addEventListener('afterprint', () => { if (before) details.forEach((d, i) => { d.open = before[i]; }); before = null; });
    const openHash = () => {
        const id = decodeURIComponent(location.hash.slice(1));
        if (!id || id === 'top') return;
        const target = document.getElementById(id);
        const d = target?.querySelector('details[data-doc-detail]');
        if (d) d.open = true;
        // The mobile contents list closes itself once a section is picked.
        doc.querySelectorAll('nav details[open]').forEach((n) => { n.open = false; });
    };
    addEventListener('hashchange', openHash);
    openHash();
})();

/* ------------------------------------------- privacy dashboard and settings (/privacy/*) */
// Both act on this browser's own storage only; nothing here talks to the server.
(() => {
    const ls = {
        get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
        set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
        del: (k) => { try { localStorage.removeItem(k); } catch {} },
    };
    const CART = 'infonet.cart.v1', VID = 'infonet.vid';
    const SETTINGS = ['infonet.privacy.counter', 'infonet.privacy.vercel'];
    const on = (k) => ls.get(k) !== 'off';

    const dash = document.querySelector('[data-privacy-dashboard]');
    if (dash) {
        const q = (s) => dash.querySelector(s);
        const status = (t) => { const el = q('[data-pd-status]'); if (el) el.textContent = t; };
        const render = () => {
            let items = [];
            try { items = JSON.parse(ls.get(CART) || '[]'); if (!Array.isArray(items)) items = []; } catch { items = []; }
            const n = items.reduce((t, i) => t + (Number(i.qty) || 1), 0);
            q('[data-pd-cart-count]').textContent = n ? `${n} item${n === 1 ? '' : 's'}` : 'Empty';
            q('[data-pd-cart-list]').replaceChildren(...items.slice(0, 8).map((i) => {
                const li = document.createElement('li');
                li.textContent = `${i.name || 'Item'}${Number(i.qty) > 1 ? ` × ${i.qty}` : ''}`;
                return li;
            }));
            q('[data-pd-clear-cart]').disabled = !items.length;
            const vid = ls.get(VID);
            q('[data-pd-vid]').textContent = vid || 'None stored';
            q('[data-pd-clear-vid]').disabled = !vid;
            dash.querySelectorAll('[data-pd-state]').forEach((el) => {
                const v = on(el.dataset.pdState);
                el.textContent = v ? 'On' : 'Off';
                el.className = `font-semibold ${v ? 'text-emerald-600' : 'text-slate-500'}`;
            });
        };
        q('[data-pd-clear-cart]').addEventListener('click', () => { ls.del(CART); render(); status('Your cart was cleared.'); });
        q('[data-pd-clear-vid]').addEventListener('click', () => {
            ls.del(VID); render();
            status('Your visitor ID was deleted. If the visit counter is on, a new one is made on your next page view.');
        });
        q('[data-pd-clear-all]').addEventListener('click', () => {
            [CART, VID, ...SETTINGS].forEach(ls.del); render(); status('All site data in this browser was cleared.');
        });
        render();
    }

    const set = document.querySelector('[data-privacy-settings]');
    if (set) {
        const status = (t) => { const el = set.querySelector('[data-ps-status]'); if (el) el.textContent = t; };
        set.querySelectorAll('[data-ps-toggle]').forEach((btn) => {
            const key = btn.dataset.psToggle;
            const name = btn.closest('div').querySelector('h2').textContent;
            const paint = () => btn.setAttribute('aria-checked', String(on(key)));
            btn.addEventListener('click', () => {
                const next = !on(key);
                if (next) ls.del(key); else ls.set(key, 'off');
                if (key === 'infonet.privacy.counter' && !next) ls.del(VID);
                paint();
                status(`Saved. ${name} is ${next ? 'on' : 'off'} in this browser.`);
            });
            paint();
        });
    }
})();
