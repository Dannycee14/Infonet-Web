#!/usr/bin/env node
// tools/gsc-questions.mjs — "page 2 → page 1" worklist from a Search Console export.
//
// The play: find long, question-shaped searches where Infonet already shows up
// (positions 8–15, lots of impressions, weak CTR), then put that exact question on
// the right page as an H2 with a two-sentence answer directly under it.
//
// Usage (from repo root):
//   node tools/gsc-questions.mjs <export>            # folder, .zip-extracted dir, or Queries.csv
//   node tools/gsc-questions.mjs <export> --words 5  # loosen the word floor (default 8)
//   node tools/gsc-questions.mjs <export> --questions  # question-word queries of any length
//   node tools/gsc-questions.mjs <export> --pos 5-20 --min-impr 20 --out gsc-worklist.md
//
// Export: Search Console → Performance → Search results → Last 16 months →
//         Export → Download CSV → unzip. Point this at the folder (it reads Queries.csv).
// If the CSV has a Page / Landing page column (API or Looker export), that page is used
// directly instead of being guessed.
//
// No dependencies. Reads the repo's HTML to suggest the page and flag questions already answered.

import { readFileSync, readdirSync, statSync, existsSync, writeFileSync } from 'node:fs';
import { join, relative, basename } from 'node:path';

// ---------- args ----------
const argv = process.argv.slice(2);
if (!argv.length || argv.includes('-h') || argv.includes('--help')) {
  console.log(readFileSync(new URL(import.meta.url)).toString().split('\n').slice(1, 20).join('\n').replace(/^\/\/ ?/gm, ''));
  process.exit(0);
}
const opt = (name, dflt) => {
  const i = argv.indexOf(name);
  return i === -1 ? dflt : argv[i + 1];
};
const input = argv[0];
const MIN_WORDS = Number(opt('--words', 8));
const QUESTIONS = argv.includes('--questions');
const [POS_LO, POS_HI] = String(opt('--pos', '8-15')).split('-').map(Number);
const MIN_IMPR = Number(opt('--min-impr', 10));
const OUT = opt('--out', null);
const ROOT = process.cwd();

// The video's line, exactly: 8+ words. Paste this into Search Console's Custom (regex).
const LONG_RE = new RegExp(`^(\\S+\\s+){${MIN_WORDS - 1},}\\S+$`);
const QUESTION_RE = /^(how|what|why|where|which|when|who|whose|is|are|can|could|does|do|should|will|would|best|cheapest)\b/i;

// ---------- CSV ----------
function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some(v => v !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

function findCSV(p) {
  if (!existsSync(p)) die(`Not found: ${p}`);
  if (statSync(p).isFile()) return p;
  const files = readdirSync(p);
  const hit = files.find(f => /^queries\.csv$/i.test(f)) || files.find(f => /quer/i.test(f) && f.endsWith('.csv'));
  if (!hit) die(`No Queries.csv in ${p}. Unzip the Search Console export first.`);
  return join(p, hit);
}

const num = v => Number(String(v ?? '').replace(/[%,\s]/g, '')) || 0;

function loadQueries(file) {
  const raw = readFileSync(file, 'utf8').replace(/^﻿/, '');
  const [head, ...body] = parseCSV(raw);
  const col = re => head.findIndex(h => re.test(h.trim()));
  const iq = col(/quer/i), ic = col(/^clicks$/i), ii = col(/impr/i), ir = col(/ctr/i), ip = col(/position/i);
  const ipg = col(/^(page|landing page|top pages|url)$/i);
  if (iq < 0 || ii < 0 || ip < 0) die(`Unexpected columns in ${basename(file)}: ${head.join(', ')}`);
  return body.map(r => ({
    query: (r[iq] || '').trim().toLowerCase(),
    clicks: num(r[ic]),
    impr: num(r[ii]),
    ctr: num(r[ir]),
    pos: num(r[ip]),
    page: ipg >= 0 ? (r[ipg] || '').trim() : null,
  })).filter(r => r.query);
}

// ---------- site index ----------
const SKIP = new Set(['node_modules', 'dist', '.git', 'Images', 'assets', 'email-signature', 'api', 'data', 'tools', 'src']);
const SKIP_FILES = /^(admin|testing2?|cart|checkout)\.html$/i;

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    if (SKIP.has(f) || f.startsWith('.')) continue;
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (f.endsWith('.html') && !SKIP_FILES.test(f)) out.push(p);
  }
  return out;
}

const strip = s => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const STOP = new Set('a an the and or of to in on for with is are do does can how what why where which when who my your it its i me be should will would this that from at by vs than about get much many after before you there'.split(' '));
// On every page, so they say nothing about which page a query belongs to.
const SITEWIDE = new Set('port harcourt ph rivers nigeria naija infonet computers computer choba garrison shop store buy price today'.split(' '));
const tokens = s => s.toLowerCase().replace(/[^a-z0-9₦]+/g, ' ').split(' ').filter(w => w.length > 1 && !STOP.has(w));
const keyTokens = s => tokens(s).filter(w => !SITEWIDE.has(w));
const PROPER = { 'port harcourt': 'Port Harcourt', nigeria: 'Nigeria', infonet: 'Infonet', iphone: 'iPhone', ipad: 'iPad', hp: 'HP', ps5: 'PS5', ps4: 'PS4', gta: 'GTA', vi: 'VI', macbook: 'MacBook', samsung: 'Samsung', asus: 'ASUS', rog: 'ROG', tuf: 'TUF', pixel: 'Pixel', redmi: 'Redmi', ups: 'UPS', uk: 'UK', choba: 'Choba', garrison: 'Garrison' };
const headline = q => {
  let h = q.replace(/\bi\b/g, 'I');
  for (const [k, v] of Object.entries(PROPER)) h = h.replace(new RegExp(`\\b${k}\\b`, 'g'), v);
  h = h.replace(/\b([a-z]+)(\d+)\b/g, (m, a, n) => /^(g|gu|fx|fa)$/.test(a) ? m.toUpperCase() : m);
  return h.charAt(0).toUpperCase() + h.slice(1) + (/\?$/.test(h) ? '' : '?');
};

function indexSite() {
  return walk(ROOT).map(file => {
    const html = readFileSync(file, 'utf8');
    const grab = re => [...html.matchAll(re)].map(m => strip(m[1]));
    const title = grab(/<title>([\s\S]*?)<\/title>/gi)[0] || '';
    const desc = (html.match(/<meta\s+name="description"\s+content="([^"]*)"/i) || [])[1] || '';
    const heads = grab(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi);
    const faqs = [...html.matchAll(/"@type"\s*:\s*"Question"\s*,\s*"name"\s*:\s*"([^"]+)"/g)].map(m => m[1]);
    const rel = relative(ROOT, file).replace(/\\/g, '/');
    const url = '/' + rel.replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '');
    const weighted = [...keyTokens(title), ...keyTokens(title), ...keyTokens(url), ...keyTokens(url), ...heads.flatMap(keyTokens), ...keyTokens(desc), ...faqs.flatMap(keyTokens)];
    const bag = new Map();
    for (const t of weighted) bag.set(t, (bag.get(t) || 0) + 1);
    return { file: rel, url, title, questions: [...heads, ...faqs], bag };
  });
}

function suggest(query, pages) {
  const qt = keyTokens(query);
  return pages
    .map(p => ({ p, score: qt.reduce((s, t) => s + Math.min(p.bag.get(t) || 0, 3), 0) / Math.max(qt.length, 1) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);
}

function alreadyAnswered(query, page) {
  const qt = new Set(keyTokens(query));
  if (!qt.size) return null;
  let best = null, bestScore = 0;
  for (const h of page.questions) {
    if (!/\?\s*$/.test(h) && !QUESTION_RE.test(h)) continue; // only question-shaped headings count
    const ht = keyTokens(h);
    const overlap = ht.filter(t => qt.has(t)).length / qt.size;
    if (overlap > bestScore) { bestScore = overlap; best = h; }
  }
  return bestScore >= 0.6 ? best : null;
}

function pageFromUrl(u, pages) {
  try {
    const path = new URL(u, 'https://infonet.ng').pathname.replace(/\/$/, '') || '/';
    return pages.find(p => p.url === path) || null;
  } catch { return null; }
}

// ---------- run ----------
function die(msg) { console.error(`gsc-questions: ${msg}`); process.exit(1); }

const rows = loadQueries(findCSV(input));
const pages = indexSite();
const filter = QUESTIONS ? (q => QUESTION_RE.test(q)) : (q => LONG_RE.test(q));

const picked = rows
  .filter(r => filter(r.query) && r.pos >= POS_LO && r.pos <= POS_HI && r.impr >= MIN_IMPR)
  .sort((a, b) => b.impr - a.impr);

const lines = [];
const rule = QUESTIONS ? 'question-word queries' : `${MIN_WORDS}+ word queries`;
lines.push(`# Search Console worklist — ${new Date().toISOString().slice(0, 10)}`, '');
lines.push(`${rows.length} queries in export → **${picked.length}** ${rule}, position ${POS_LO}–${POS_HI}, ≥${MIN_IMPR} impressions.`, '');

if (!picked.length) {
  lines.push('Nothing qualifies yet. Try, in order:', '',
    '1. `--words 5` (local searches are shorter than the video\'s US examples)',
    '2. `--questions` (any length, starts with how/what/where/is/can…)',
    `3. \`--pos 5-20 --min-impr 5\``, '',
    'Still empty? The site needs more weeks of Search Console data. Long, rare queries are also',
    'the first ones Google hides as "anonymized", so small sites see fewer of them.');
} else {
  lines.push('For each: add the query as an **H2 on the page, word for word**, then answer it in **two sentences**',
    'directly underneath. Add the same Q&A to that page\'s FAQPage JSON-LD. Re-check position in 2–4 weeks.', '');
  picked.forEach((r, i) => {
    const given = r.page ? pageFromUrl(r.page, pages) : null;
    const [a, b] = given ? [{ p: given, score: 1 }] : suggest(r.query, pages);
    const target = a && a.score > 0 ? a.p : null;
    const coveredHere = target ? alreadyAnswered(r.query, target) : null;
    const coveredElsewhere = coveredHere ? null : pages.map(p => [p, alreadyAnswered(r.query, p)]).find(([, h]) => h);
    lines.push(`## ${i + 1}. ${r.query}`);
    lines.push(`${r.impr.toLocaleString()} impressions · ${r.clicks} clicks · ${r.ctr}% CTR · position ${r.pos.toFixed(1)}`, '');
    if (target) {
      lines.push(`- **Page:** \`${target.file}\` (${target.url})${given ? '' : ' — suggested, confirm in Search Console: click the query → Pages tab'}`);
      if (!given && b && b.score > 0 && b.score >= a.score * 0.7) lines.push(`- Runner-up: \`${b.p.file}\``);
    } else {
      lines.push('- **Page:** no good match on the site. This query wants a new page (a `/guides/` article).');
    }
    if (coveredHere) lines.push(`- ⚠️ This page already has a close heading/FAQ: "${coveredHere}". Rewrite that one to match the query instead of adding a duplicate.`);
    if (coveredElsewhere) lines.push(`- ⚠️ \`${coveredElsewhere[0].file}\` already has "${coveredElsewhere[1]}". If that's the page Google ranks for this query, edit it there instead.`);
    lines.push('- **H2:** ' + headline(r.query));
    lines.push('- **Answer (2 sentences):** _…_', '');
  });
}

const out = lines.join('\n') + '\n';
if (OUT) { writeFileSync(OUT, out); console.log(`Wrote ${OUT} (${picked.length} queries)`); }
else process.stdout.write(out);
