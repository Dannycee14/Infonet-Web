// forms.js — the /repair, /swap and /easy-buy forms, and the "today" row on the shop pages.
// Each form writes a WhatsApp message and opens it; nothing is sent to our server.
(function () {
    'use strict';

    const WA = 'https://wa.me/2349056467027?text=';
    const $ = (id) => document.getElementById(id);
    const checked = (form, name) =>
        [...form.querySelectorAll(`input[name="${name}"]:checked`)].map((i) => i.value);
    const val = (id) => ($(id)?.value || '').trim();

    // window.open must run synchronously inside the submit/click handler, or popup
    // blockers swallow it. Fall back to same-tab navigation if it is blocked anyway.
    function openWhatsApp(source, text) {
        if (window.infonetWA) window.infonetWA(source, text);
        const url = WA + encodeURIComponent(text);
        const w = window.open(url, '_blank', 'noopener');
        if (!w) window.location.href = url;
    }

    /* ------------------------------------------------------------ repair quote */
    const repair = $('repairForm');
    if (repair) {
        const shops = JSON.parse(repair.dataset.shops || '{}');
        const shopNote = $('rqShopNote');
        const shopInput = (v) => repair.querySelector(`input[name="shop"][value="${v}"]`);

        const sync = () => {
            const device = checked(repair, 'device')[0];
            repair.querySelectorAll('[data-faults-for]').forEach((g) => {
                const on = g.dataset.faultsFor === device;
                g.hidden = !on;
                // a hidden group's ticks must not leak into the message
                if (!on) g.querySelectorAll('input').forEach((i) => { i.checked = false; });
            });
            const ok = shops[device] || ['Choba'];
            const garrison = shopInput('Garrison');
            garrison.disabled = !ok.includes('Garrison');
            if (garrison.disabled && garrison.checked) shopInput('Choba').checked = true;
            shopNote.textContent = garrison.disabled
                ? `${device === 'Phone' ? 'Phone' : 'Desktop'} repairs are done at our Choba Junction shop.`
                : 'Both shops repair these — pick the one closer to you.';
            $('rqTimeNote').classList.toggle('hidden', device !== 'Inverter or UPS');
        };
        // Deep links from the service cards: /repair?device=Laptop&fault=Virus%20or%20software
        const rq = new URLSearchParams(location.search);
        const dev = repair.querySelector(`input[name="device"][value="${CSS.escape(rq.get('device') || '')}"]`);
        if (dev) dev.checked = true;
        sync();
        rq.getAll('fault').forEach((f) => {
            const box = repair.querySelector(`[data-faults-for="${CSS.escape(checked(repair, 'device')[0] || '')}"] input[name="fault"][value="${CSS.escape(f)}"]`);
            if (box) box.checked = true;
        });

        repair.addEventListener('change', (e) => {
            if (e.target.name === 'device') sync();
            if (e.target.name === 'fault') $('rqFaultError').classList.add('hidden');
        });
        sync();

        repair.addEventListener('submit', (e) => {
            e.preventDefault();
            const device = checked(repair, 'device')[0];
            const faults = checked(repair, 'fault');
            if (!faults.length) {
                $('rqFaultError').classList.remove('hidden');
                repair.querySelector(`[data-faults-for="${device}"] input`)?.focus();
                return;
            }
            const shop = checked(repair, 'shop')[0] === 'Garrison'
                ? 'Garrison (6 Aguma St)' : 'Choba Junction (Shop 59, Everyday Supermarket Plaza)';
            const model = val('rqModel');
            const lines = [
                'Hello Infonet, I would like a repair quote.',
                '',
                `Device: ${device}${model ? ` — ${model}` : ''}`,
                `Problem: ${faults.join(', ')}`,
            ];
            if (val('rqDetails')) lines.push(`Details: ${val('rqDetails')}`);
            lines.push(`Shop: ${shop}`);
            if (val('rqName')) lines.push(`Name: ${val('rqName')}`);
            openWhatsApp('repair-form', lines.join('\n'));
        });
    }

    /* ------------------------------------------------------------------ swap */
    const swap = $('swapForm');
    if (swap) {
        const fill = () => {
            const list = $('swModels');
            const recs = window.InfonetPhones?.records;
            if (!list || !recs || list.options.length) return;
            list.innerHTML = recs.map((r) => `<option value="${r.name.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">`).join('');
        };
        // phones.js is deferred too and runs first (it is listed first), but be safe.
        if (window.InfonetPhones) fill(); else window.addEventListener('load', fill);

        // Deep link from the homepage PS4 → PS5 block:
        //   /swap?have=Console&model=PlayStation%204&want=PlayStation%205%20Slim
        const q = new URLSearchParams(location.search);
        const preset = swap.querySelector(`input[name="have"][value="${CSS.escape(q.get('have') || '')}"]`);
        if (preset) preset.checked = true;
        if (q.get('model')) $('swModel').value = q.get('model');
        if (q.get('want')) $('swWant').value = q.get('want');

        const sync = () => {
            const have = checked(swap, 'have')[0];
            const phoneish = ['Phone', 'Tablet'].includes(have);
            swap.querySelectorAll('[data-phone-only]').forEach((el) => { el.hidden = !phoneish; });
            swap.querySelectorAll('[data-console-only]').forEach((el) => { el.hidden = have !== 'Console'; });
        };
        swap.addEventListener('change', (e) => { if (e.target.name === 'have') sync(); });
        sync();

        swap.addEventListener('input', (e) => {
            if (e.target.id === 'swModel') $('swModelError').classList.add('hidden');
            if (e.target.id === 'swWant') $('swWantError').classList.add('hidden');
        });

        swap.addEventListener('submit', (e) => {
            e.preventDefault();
            const model = val('swModel'), want = val('swWant');
            if (!model) { $('swModelError').classList.remove('hidden'); $('swModel').focus(); return; }
            if (!want) { $('swWantError').classList.remove('hidden'); $('swWant').focus(); return; }
            const have = checked(swap, 'have')[0];
            const storage = val('swStorage');
            const lines = [
                'Hello Infonet, I would like to swap my device.',
                '',
                `I have: ${have} — ${model}${storage ? `, ${storage}` : ''}`,
                `Condition: ${checked(swap, 'cond')[0] || 'Not sure'}`,
            ];
            if (['Phone', 'Tablet'].includes(have) && val('swBattery')) lines.push(`Battery health: ${val('swBattery')}`);
            const extras = checked(swap, 'extras');
            lines.push(`Comes with: ${extras.length ? extras.join(' and ') : 'Device only'}`);
            lines.push('', `I want: ${want}`);
            lines.push(`Shop: ${checked(swap, 'swshop')[0] === 'Garrison' ? 'Garrison (6 Aguma St)' : 'Choba Junction (Shop 59, Everyday Supermarket Plaza)'}`);
            if (val('swName')) lines.push(`Name: ${val('swName')}`);
            lines.push('', 'What can you offer for mine?');
            openWhatsApp('swap-form', lines.join('\n'));
        });
    }

    /* -------------------------------------------------------------- easy buy */
    // Interest is 20% of the BALANCE (price minus deposit) for every 4 weeks; payments are
    // weekly. Same sums as the Easy Buy terms — change both together.
    const eb = $('easyBuyForm');
    if (eb) {
        const PLANS = [4, 8, 12, 16, 20];
        const naira = (n) => '₦' + Math.round(n).toLocaleString('en-NG');
        const priceOf = () => Number(($('ebPrice').value || '').replace(/[^\d]/g, '')) || 0;
        const plan = (price, pct, weeks) => {
            const deposit = Math.round(price * pct / 100);
            const balance = price - deposit;
            const interest = balance * 0.2 * (weeks / 4);
            const owed = balance + interest;
            return { deposit, balance, interest, weekly: owed / weeks, total: deposit + owed };
        };

        const fill = () => {
            const list = $('ebModels');
            const recs = window.InfonetPhones?.records;
            if (!list || !recs || list.options.length) return;
            list.innerHTML = recs.filter((r) => /^(iPhone|iPad)/.test(r.name))
                .map((r) => `<option value="${r.name.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">`).join('');
        };
        if (window.InfonetPhones) fill(); else window.addEventListener('load', fill);

        // Deep link, e.g. from a product card: /easy-buy?device=iPhone%2016%20Pro%20Max&price=1450000
        const q = new URLSearchParams(location.search);
        if (q.get('device')) $('ebModel').value = q.get('device');
        if (q.get('price')) $('ebPrice').value = Number(q.get('price').replace(/[^\d]/g, '')).toLocaleString('en-NG');

        const render = () => {
            const price = priceOf();
            const pct = Number(checked(eb, 'ebdep')[0] || 40);
            const weeks = Number(checked(eb, 'ebweeks')[0] || 8);
            $('ebEmpty').hidden = price > 0;
            $('ebFigures').hidden = !(price > 0);
            if (!price) return;
            const r = plan(price, pct, weeks);
            $('ebDeposit').textContent = naira(r.deposit);
            $('ebWeekly').innerHTML = `${naira(r.weekly)}<span class="block text-xs font-medium text-slate-500">for ${weeks} weeks</span>`;
            $('ebInterest').innerHTML = `${naira(r.interest)}<span class="block text-xs font-medium text-slate-500">${weeks / 4 * 20}% of the balance</span>`;
            $('ebTotal').textContent = naira(r.total);
            $('ebPlans').innerHTML = PLANS.map((w) => {
                const p = plan(price, pct, w);
                const on = w === weeks;
                return `<tr class="border-t border-slate-200 whitespace-nowrap ${on ? 'bg-brand-50 font-semibold text-brand-700' : 'text-slate-700'}">`
                    + `<td class="py-2 pr-3 pl-2">${w} weeks</td><td class="hidden sm:table-cell py-2 pr-3 tabular">${w / 4 * 20}%</td>`
                    + `<td class="py-2 pr-3 tabular text-right">${naira(p.weekly)}</td><td class="py-2 pr-2 tabular text-right">${naira(p.total)}</td></tr>`;
            }).join('');
        };

        eb.addEventListener('input', (e) => {
            if (e.target.id === 'ebPrice') {
                // keep the thousands separators as they type
                const n = priceOf();
                e.target.value = n ? n.toLocaleString('en-NG') : '';
                $('ebPriceError').classList.add('hidden');
            }
            render();
        });
        eb.addEventListener('change', render);
        render();

        eb.addEventListener('submit', (e) => {
            e.preventDefault();
            const price = priceOf();
            if (!price) { $('ebPriceError').classList.remove('hidden'); $('ebPrice').focus(); return; }
            const pct = Number(checked(eb, 'ebdep')[0] || 40);
            const weeks = Number(checked(eb, 'ebweeks')[0] || 8);
            const r = plan(price, pct, weeks);
            const lines = [
                'Hello Infonet, I would like to start an Easy Buy.',
                '',
                `Device: ${val('ebModel') || 'Not decided yet'}`,
                `Price: ${naira(price)}`,
                `Deposit: ${pct}% (${naira(r.deposit)})`,
                `Plan: ${weeks} weeks at ${naira(r.weekly)} a week`,
                `Total: ${naira(r.total)}`,
                'Shop: Choba Junction (Shop 59, Everyday Supermarket Plaza)',
            ];
            if (val('ebName')) lines.push(`Name: ${val('ebName')}`);
            lines.push('', 'Is it in stock, and when can I come in?');
            openWhatsApp('easy-buy-form', lines.join('\n'));
        });
    }

    /* ------------------------------------------- shop pages: highlight today */
    // The table lists Monday first; getDay() counts from Sunday. Africa/Lagos has no DST,
    // and the visitor is almost always in it, so local time is good enough.
    const today = (new Date().getDay() + 6) % 7;
    document.querySelectorAll(`tr[data-day="${today}"]`).forEach((tr) => {
        tr.classList.add('bg-white', 'font-semibold');
        tr.firstElementChild.insertAdjacentHTML('beforeend',
            ' <span class="ml-1 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">Today</span>');
    });
})();
