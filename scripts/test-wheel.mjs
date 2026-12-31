// Tests for the Tri-Wheel screens (shared/wheel.js): the drawing, the 21 icons, the sheet, the Today card, sample vs real.
// Plain Node, no dependencies. The drawing functions return strings, so they are tested without a browser.
// Run: node scripts/test-wheel.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const www = path.join(root, 'www');
let passed = 0, failed = 0;
const ok = (c, m) => { if (c) passed++; else { failed++; console.error('FAIL  ' + m); } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + '  (got ' + JSON.stringify(a) + ', wanted ' + JSON.stringify(b) + ')');
const T0 = new Date(2026, 11, 1, 12, 0, 0).getTime();

function env(seed = {}) {
  const store = new Map(Object.entries(seed)); const clock = { t: T0 };
  const ls = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { store.set(k, String(v)); }, removeItem: (k) => { store.delete(k); }, get length() { return store.size; }, key: (i) => [...store.keys()][i] ?? null };
  class FakeDate extends Date { constructor(...a) { if (a.length) super(...a); else super(clock.t); } static now() { return clock.t; } }
  const win = { console, Math, JSON, Object, Array, Number, String, Promise, parseInt, RegExp, Error, Set, Map, Date: FakeDate, localStorage: ls, setTimeout, clearTimeout };
  win.window = win; win.parent = win; vm.createContext(win);
  for (const f of ['shared/ts.js', 'shared/wheel.js']) vm.runInContext(fs.readFileSync(path.join(www, f), 'utf8'), win, { filename: f });
  return { win, store, clock, W: win.TS_WHEEL, P: win.TS_PILLARS, TS: win.TS };
}
const ids = (P) => P.TRAITS.map((t) => t.id);
const nodes = (svg) => [...svg.matchAll(/<g class="tw-node[^"]*" data-id="([a-z]+)"/g)].map((m) => m[1]);

/* ---------- the icons ---------- */
{
  const { W, P } = env();
  eq(Object.keys(W.ICONS).sort(), ids(P).sort(), 'there is exactly one icon for each of the 21 traits');
  ok(Object.isFrozen(W.ICONS), 'the icon set cannot be edited by a screen');
  ok(Object.values(W.ICONS).every((d) => /^[MmLlHhVvCcSsQqTtAaZz0-9 .,\-]+$/.test(d) && /^M/.test(d)), 'every icon is plain SVG path data (no colour, no script)');
  ok(Object.values(W.ICONS).every((d) => !/NaN|undefined/.test(d) && d.length > 20), 'no icon is empty or broken');
  ok(new Set(Object.values(W.ICONS)).size === 21, 'no two traits share a drawing');
  ok(/^M/.test(W.EMBLEM) && !/NaN/.test(W.EMBLEM) && W.EMBLEM.length > 100, 'the skull emblem is real path data');
}

/* ---------- one wheel ---------- */
{
  const { W, P } = env(), D = W.data();
  for (const c of ['virtue', 'sin', 'factor']) {
    const svg = W.render(c, D, '', {});
    eq(nodes(svg), P.TRAITS.filter((t) => t.c === c).map((t) => t.id), c + ': seven nodes, in the order you listed them');
    ok(!/NaN|undefined|null/.test(svg), c + ': no NaN, undefined or null anywhere in the drawing');
    eq((svg.match(/<line class="tw-link-o"/g) || []).length, 7, c + ': seven double-line links (outer line)'); eq((svg.match(/<line class="tw-link-i"/g) || []).length, 7, c + ': ... and their inner lines');
    ok(svg.startsWith('<svg class="tw-wheel tw-c-' + c + '"') && svg.endsWith('</svg>'), c + ': one svg, coloured by its circle');
    ok((svg.match(/<g /g) || []).length === (svg.match(/<\/g>/g) || []).length, c + ': tags are balanced');
    ok(/role="button"/.test(svg) && (svg.match(/tabindex="0"/g) || []).length === 7, c + ': every node can be reached by keyboard and screen reader');
    ok(P.TRAITS.filter((t) => t.c === c).every((t) => svg.includes('aria-label="' + t.name + ', ')), c + ': each node announces its name, score and tier');
    for (const m of svg.matchAll(/cx="([\d.\-]+)" cy="([\d.\-]+)"/g)) ok(+m[1] >= 0 && +m[1] <= 400 && +m[2] >= 0 && +m[2] <= 400, c + ': a circle at (' + m[1] + ',' + m[2] + ') is inside the 400 x 400 drawing');
  }
  const sv = W.render('sin', D, 'sloth', { wrath: 1 });
  ok(/tw-node is-on" data-id="sloth"/.test(sv), 'the selected node is marked'); ok(/tw-node is-hot" data-id="wrath"/.test(sv), 'a node that just changed is marked hot');
  ok(!/is-on" data-id="(?!sloth)/.test(sv), 'only one node is selected');
  const lv = [...sv.matchAll(/data-id="(\w+)" data-tier="\d" style="--lv:([\d.]+)"/g)].map((m) => +m[2]); ok(lv.length === 7 && lv.every((x) => x >= 0 && x <= 1), 'each node carries its glow strength, 0 to 1');
  const g88 = W.render('virtue', D, '', {}).match(/data-id="diligence" data-tier="(\d)" style="--lv:([\d.]+)"/);
  eq([g88[1], +g88[2] > 0.9], ['4', true], 'a score of 88 is tier 4 (Exalted) with a strong glow');
  ok(W.render('virtue', D, '', {}).includes('>' + (D.S.alignment.score > 0 ? '+' : '') + D.S.alignment.score.toFixed(1) + '<'), 'the centre shows the net alignment');
}

/* ---------- sample versus real ---------- */
{
  let E = env();
  let D = E.W.data(); ok(D.sample === true && D.blank === true, 'an empty phone shows sample scores automatically'); eq(D.S.sample, true, '... and the state says so');
  E.P.recordEvent('lesson.done');
  D = E.W.data(); ok(D.sample === false && D.blank === false, 'once anything real is recorded, the real wheel is shown');
  ok(D.S.traits.diligence.val < 5 && D.S.traits.diligence.val > 0, '... with the real, small score (not the sample 88)');
  E.TS.setSetting('wheelSample', 'on'); D = E.W.data(); ok(D.sample === true && D.S.traits.diligence.val === 88, 'the switch can force the sample on even with real data');
  E.TS.setSetting('wheelSample', 'off'); E = env({ 'hub.settings.v1': JSON.stringify({ wheelSample: 'off' }) });
  D = E.W.data(); ok(D.sample === false && D.blank === true && D.S.traits.diligence.val === 0, 'forcing "my scores" on an empty phone shows an honest empty wheel');
  E = env({ 'hub.settings.v1': JSON.stringify({ wheelSample: 'garbage' }) }); ok(E.W.data().sample === true, 'a damaged setting falls back to automatic');
  const before = JSON.stringify([...E.store]); E.W.data(); E.W.card(); eq(JSON.stringify([...E.store]), before, 'looking at the wheel or the card never writes anything');
}

/* ---------- the sheet ---------- */
{
  const { W, P } = env(), D = W.data();
  for (const id of ids(P)) {
    const h = W._t.sheetHtml(D, id), t = D.S.traits[id];
    ok(h.includes('<h2 class="tw-title">' + t.name + '</h2>') && h.includes('>' + Math.round(t.val) + '<small>/ 100</small>'), id + ': sheet shows the name and the score');
    ok(h.includes(t.lore.replace(/\u2019/g, '\u2019')), id + ': sheet shows the lore');
    ok(/<ul class="tw-log">/.test(h) && !/Nothing yet/.test(h), id + ': sample mode always has recent activity to show');
    ok(h.includes('data-app="' + t.app + '">Open '), id + ': the launch button points at its linked app (' + t.app + ')');
    ok(/class="tw-tag">SAMPLE</.test(h), id + ': a sample sheet is labelled SAMPLE');
    ok(!/NaN|undefined|null/.test(h), id + ': no NaN or undefined in the sheet');
  }
  ok(W._t.sheetHtml(D, 'sloth').includes('Weak to <b>Diligence</b>') && W._t.sheetHtml(D, 'diligence').includes('Pays down <b>Sloth</b>'), 'a Sin is "weak to" its virtue and the virtue "pays down" the Sin');
  ok(!/Weak to|Pays down/.test(W._t.sheetHtml(D, 'luck')), 'a factor has no opposite, so nothing is claimed');
  const real = env(); const RD = real.W.data(); real.TS.setSetting('wheelSample', 'off');
  const h2 = real.W._t.sheetHtml(real.W.data(), 'luck'); ok(/Nothing yet\./.test(h2) && !/SAMPLE/.test(h2), 'with no real activity the sheet says "Nothing yet." and is not labelled sample');
  ok(/How it moves/.test(h2) && /<ul class="tw-src">/.test(h2), '... and still explains how the trait moves');
  eq([...W._t.sheetHtml(D, 'sloth').matchAll(/class="tw-d( dn)?">([^<]+)</g)].map((m) => (m[1] ? 'dn' : 'up') + m[2]), ['up+3.8', 'dn\u22120.9'], 'sloth: the rise is styled as a rise and the repayment as a repayment');
}

/* ---------- the card on Today ---------- */
{
  const { W } = env(); const h = W.card();
  ok(h.startsWith('<button type="button" class="tw tw-card" data-wheel="1"') && h.endsWith('</button>'), 'the card is one button Today can listen for (data-wheel)');
  ok(/Tri-Wheel/.test(h) && /SAMPLE/.test(h) && /(Radiant|Ascendant|Tempered|Balanced|Tempted|Fallen|Consumed)/.test(h), 'it names the wheel, flags sample scores and shows the band');
  eq((h.match(/class="tw-mini tw-c-/g) || []).length, 3, 'one thin meter per circle'); ok(!/NaN|undefined|null/.test(h), 'no NaN in the card');
  ok(/aria-label="Open the Tri-Wheel"/.test(h), 'the card has an accessible name');
  const r = env({ 'hub.settings.v1': JSON.stringify({ wheelSample: 'off' }) }); r.P.recordEvent('lock.bypass'); ok(!/SAMPLE/.test(r.W.card()) && /Tempted|Balanced/.test(r.W.card()), 'with real data the card drops the SAMPLE tag');
}

/* ---------- text from outside is never trusted ---------- */
{
  const { W, P } = env(); const D = W.data();
  D.S.traits.pride.name = '<img src=x onerror=alert(1)>'; D.S.traits.pride.lore = '<script>alert(1)</script>'; D.S.traits.pride.tierName = '"><b>';
  const svg = W.render('sin', D, '', {}), sh = W._t.sheetHtml(D, 'pride');
  ok(!/<img |<script/.test(svg + sh), 'hostile names and lore never become live tags');
  ok(!/aria-label="[^"]*"><b>/.test(svg), 'a quote in the tier text cannot break out of an attribute');
  ok(svg.includes('&lt;img src=x') && sh.includes('&lt;script&gt;alert(1)&lt;/script&gt;') && svg.includes('&quot;&gt;&lt;b&gt;'), 'the hostile text is shown as plain text, escaped');
}

console.log(`${passed + failed} checks, ${failed} problems`);
process.exit(failed ? 1 : 0);
