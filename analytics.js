// Vercel Web Analytics for the static site: page views, plus every WhatsApp hand-off.
import { inject, track } from '@vercel/analytics';

// Privacy settings (infonet.ng/privacy/settings) are kept in this browser. 'off' stops sending.
const optedOut = (key) => { try { return localStorage.getItem(key) === 'off'; } catch { return false; } };
inject({ debug: false, mode: 'production', beforeSend: (e) => (optedOut('infonet.privacy.vercel') ? null : e) });

// ---------------------------------------------------------------- WhatsApp clicks
// Every chat the site starts goes through here, labelled by where it came from:
//   where — "/products#catalogue", "/repair:repair-form", "/:floating-button" …
//   item  — the first line of the pre-filled message after the greeting, which names the
//           product ("…interested in the HP EliteBook 840 G5…") or the request.
//
// It is recorded twice, because Vercel only stores custom events on the Pro plan:
//   1. track('WhatsApp click', …)  → Analytics › Events (Pro and up)
//   2. a page view of /whatsapp/<page>/<section> → Analytics › Pages, on every plan.
// The second one does add to the page-view total; every such path starts /whatsapp/ so it
// is easy to filter out. Drop it if the account moves to Pro.
function label(text) {
    return (text || '')
        .replace(/^Hello Infonet,?\s*/i, '')
        .split('\n').find((l) => l.trim()) // first non-empty line
        ?.trim().slice(0, 120) || '';
}

function slugify(s) {
    return (s || 'page').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'page';
}

function record(where, text) {
    try {
        const item = label(text);
        track('WhatsApp click', { where, item });
        const [page, section] = where.split(/[#:]/);
        const path = `/whatsapp/${slugify(page === '/' ? 'home' : page)}/${slugify(section || 'page')}`;
        window.va?.('pageview', { route: '/whatsapp/[page]/[section]', path });
    } catch { /* analytics must never break the hand-off */ }
}

// For hand-offs that call window.open themselves (floating button, checkout, forms).
window.infonetWA = (source, text) => record(`${location.pathname}:${source}`, text);

// Every <a href="https://wa.me/…">, including cards rendered after load.
document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href*="wa.me/"]');
    if (!a) return;
    let text = '';
    try { text = new URL(a.href).searchParams.get('text') || ''; } catch {}
    const where = a.closest('[data-wa-source]')?.dataset.waSource
        || (a.closest('nav') ? 'nav' : a.closest('footer') ? 'footer' : '')
        || a.parentElement?.closest('[id]')?.id
        || 'page';
    record(`${location.pathname}#${where}`, text);
}, { capture: true });

// ------------------------------------------------------------ own visitor counter
// Feeds /api/hit, which infonet.ng/admin reads: a page view on load, a heartbeat every
// 30 s while the tab is visible (1 Redis command each) ("on the site now"), and each WhatsApp hand-off.
// The visitor id is random and stays in this browser; no names or IP addresses are kept.
(() => {
    if (navigator.webdriver || location.pathname.startsWith('/admin') || optedOut('infonet.privacy.counter')) return;
    let v = '';
    try {
        v = localStorage.getItem('infonet.vid') || '';
        if (!/^[a-z0-9]{8,32}$/.test(v)) { v = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem('infonet.vid', v); }
    } catch { v = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); }
    const send = (body) => {
        const data = JSON.stringify({ v, ...body });
        try { if (navigator.sendBeacon?.('/api/hit', new Blob([data], { type: 'application/json' }))) return; } catch {}
        fetch('/api/hit', { method: 'POST', body: data, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(() => {});
    };
    const w = Math.min(screen.width, innerWidth);
    const d = /ipad|tablet/i.test(navigator.userAgent) || (w >= 600 && w < 1024 && 'ontouchstart' in window) ? 'tablet'
        : w < 600 || /mobi|android/i.test(navigator.userAgent) ? 'mobile' : 'desktop';
    let r = '';
    try { r = document.referrer ? new URL(document.referrer).hostname : ''; } catch {}
    send({ t: 'pv', p: location.pathname, d, r });
    setInterval(() => { if (document.visibilityState === 'visible') send({ t: 'hb' }); }, 30000);
    const prev = window.infonetWA;
    window.infonetWA = (source, text) => { prev?.(source, text); send({ t: 'wa', w: `${location.pathname}:${source}` }); };
    document.addEventListener('click', (e) => {
        const a = e.target.closest?.('a[href*="wa.me/"]');
        if (!a) return;
        const where = a.closest('[data-wa-source]')?.dataset.waSource || (a.closest('nav') ? 'nav' : a.closest('footer') ? 'footer' : a.parentElement?.closest('[id]')?.id || 'page');
        send({ t: 'wa', w: `${location.pathname}#${where}` });
    }, { capture: true });
})();
