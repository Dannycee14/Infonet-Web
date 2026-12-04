// Build step: data/stock.json → /<section>/<slug>.html, the stock block in products.html,
// the stock cards on the landing pages, and the stock block in sitemap.xml. Same renderer the
// admin uses when it saves (api/_lib/render.mjs), so a local build and an admin save produce the
// same files.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync, existsSync } from 'node:fs';
import { chromeFrom, productPage, pagePath, patchProducts, patchSitemap, patchStockCards, STOCK_CARD_PAGES } from '../api/_lib/render.mjs';

// The renderer's patterns are written for LF, which is what GitHub (and so the admin) serves.
// A Windows checkout with core.autocrlf=true has CRLF on disk, and chromeFrom() then finds no
// sprite block - so read as LF. Git stores LF either way.
const read = (f) => readFileSync(f, 'utf8').replace(/\r\n/g, '\n');

export function buildStock() {
    const stock = JSON.parse(read('data/stock.json'));
    const chrome = chromeFrom(read('index.html'));
    const keep = new Set();
    for (const p of stock.products) {
        mkdirSync(p.section, { recursive: true });
        const file = `${pagePath(p).slice(1)}.html`;
        writeFileSync(file, productPage(p, chrome));
        keep.add(file);
    }
    // a product deleted from stock.json loses its page
    for (const dir of ['laptops']) {
        if (!existsSync(dir)) continue;
        for (const f of readdirSync(dir)) if (f.endsWith('.html') && !keep.has(`${dir}/${f}`)) unlinkSync(`${dir}/${f}`);
    }
    writeFileSync('products.html', patchProducts(read('products.html'), stock));
    // landing pages with a <!-- stock-cards --> block (gaming-laptops.html)
    for (const f of STOCK_CARD_PAGES) if (existsSync(f)) writeFileSync(f, patchStockCards(read(f), stock));
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' });
    writeFileSync('sitemap.xml', patchSitemap(read('sitemap.xml'), stock, today));
    return stock.products.length;
}

if (import.meta.url === `file://${process.argv[1]}`) console.log(`✅ stock — ${buildStock()} product page(s)`);
