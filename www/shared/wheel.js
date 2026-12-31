/* TS Tri-Wheel screens (v2.9, step 2): the wheel, the trait sheet, the full-screen overlay and the card on Today.
   TS_WHEEL.open() shows the wheel full screen (the hub does this), TS_WHEEL.card() is the summary Today shows,
   TS_WHEEL.render(circle, data) draws one wheel as an SVG string. It reads TS_PILLARS and never writes scores.
   Needs shared/ts.js and shared/tw.css. No dependencies. */
(function (g) {
  'use strict';
  var P = g.TS_PILLARS, T = g.TS;
  if (!P || !T) return;

  /* step 3 sets this to true once the apps report to the wheel; until then the screen says so plainly */
  var WIRED = false;

  /* the 21 icons: a 24 grid, stroke only (the stroke comes from .tw-ico in tw.css) */
  var ICONS = {
    humility: 'M3 11a9 9 0 0118 0M12 20.5v-6M12 14.5c0-2.6-2-4-4.5-4 0 2.6 1.8 4 4.5 4zM12 17c0-2 1.6-3.2 3.6-3.2 0 2-1.4 3.2-3.6 3.2z',
    charity: 'M12 20.5s-8-4.7-8-10.6A4.5 4.5 0 0112 7.6a4.5 4.5 0 018 2.3c0 5.9-8 10.6-8 10.6z',
    chastity: 'M6.5 11h11a1.5 1.5 0 011.5 1.5v7a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 015 19.5v-7A1.5 1.5 0 016.5 11zM8.5 11V8a3.5 3.5 0 017 0v3M12 15v2.2',
    gratitude: 'M4 8.5h16v3.5H4zM5.5 12v8.5h13V12M12 8.5v12M12 8.5C9.2 8.5 7.3 7.2 7.3 5.6S9.4 3.6 12 8.5zM12 8.5c2.8 0 4.7-1.3 4.7-2.9S14.6 3.6 12 8.5z',
    temperance: 'M7 4h10c0 5.2-2.2 8-5 8S7 9.2 7 4zM12 12v6.5M8.5 20.5h7',
    patience: 'M7 3.5h10M7 20.5h10M8 3.5c0 4.6 4 5.6 4 8.5s-4 3.9-4 8.5M16 3.5c0 4.6-4 5.6-4 8.5s4 3.9 4 8.5',
    diligence: 'M13.2 4.4L19.6 10.8L16.8 13.6L10.4 7.2ZM14.2 10.2L4.5 19.9',
    pride: 'M4 18l-1.5-9 5 3.8L12 5l4.5 7.8 5-3.8L20 18zM4.5 21h15',
    greed: 'M4.5 7c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3zM4.5 7v5c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V7M4.5 12v5c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-5',
    lust: 'M12 2.5c.6 3.7 5.5 5.2 5.5 10.2a5.5 5.5 0 01-11 0c0-2.2 1-3.6 2.3-4.6.1 1.6.8 2.6 1.8 3C10.2 8.3 10.4 5 12 2.5z',
    envy: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 8.8a3.2 3.2 0 100 6.4 3.2 3.2 0 000-6.4zM12 12h.01',
    gluttony: 'M7 3v5M9.5 3v5M12 3v5M7 8a2.5 2.5 0 005 0M9.5 10.5V21M18 3c-2.5 1.5-3.5 4-3.5 7v3.5H18M18 3v18',
    wrath: 'M13.5 2.5L5 13.5h6l-1 8 8.5-11.5h-6z',
    sloth: 'M18.5 14.2A7.3 7.3 0 019.8 5.5a7.3 7.3 0 108.7 8.7zM14.5 3.5h4l-4 4.5h4',
    talent: 'M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.3 6.4 20.3l1.2-6.3L3 9.6l6.3-.8z',
    luck: 'M7 4h10a3 3 0 013 3v10a3 3 0 01-3 3H7a3 3 0 01-3-3V7a3 3 0 013-3zM8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01',
    ego: 'M5 4.5h14a1.5 1.5 0 011.5 1.5v9a1.5 1.5 0 01-1.5 1.5h-6l-4.5 4v-4H5A1.5 1.5 0 013.5 15V6A1.5 1.5 0 015 4.5zM12 8v6M10.2 8h3.6M10.2 14h3.6',
    motivation: 'M3 18.5h18M6.5 18.5a5.5 5.5 0 0111 0M12 5v3.5M4.8 9.3l2.2 2.2M19.2 9.3L17 11.5M2.5 14h2M19.5 14h2',
    adaptability: 'M20 11A8 8 0 006.3 6.3L4 8.5M4 4v4.5h4.5M4 13a8 8 0 0013.7 4.7L20 15.5M20 20v-4.5h-4.5',
    obsession: 'M12 3.5a8.5 8.5 0 100 17 8.5 8.5 0 000-17zM12 8a4 4 0 100 8 4 4 0 000-8zM12 12h.01M12 1.5v2M12 20.5v2M1.5 12h2M20.5 12h2',
    discipline: 'M12 2.5l2.5 11h-5zM6.5 15h11M12 15v4.5M10.5 21h3'
  };
  /* the skull emblem: a 48 grid */
  var EMBLEM = 'M12 25c0-9 5-16 12-16s12 7 12 16c0 4-1.8 6.8-4.5 8.6V39h-15v-5.4C13.8 31.8 12 29 12 25zM18.5 21a4 4 0 100 8 4 4 0 000-8zM29.5 21a4 4 0 100 8 4 4 0 000-8zM24 30l-2 4.5h4zM20 35.5V39M24 35.5V39M28 35.5V39M26.5 10.5l-2.3 5 3.3 2.2';

  var APPS = { today: 'Today', coach: 'Coach', goals: 'Goals', trading: 'Trading', berserker: 'Berserker', forge: 'Forge', cash: 'Cash' };
  var KICKER = { virtue: 'Heavenly virtue', sin: 'Deadly sin', factor: 'Human factor' };
  var ORDER = ['virtue', 'sin', 'factor'];
  var CX = 200, CY = 200, R = 138, NR = 26, CORE = 58;
  var esc = T.esc;

  function n1(x) { return (Math.round(x * 10) / 10).toFixed(1); }
  function sgn(x) { return (x > 0 ? '+' : x < 0 ? '\u2212' : '') + Math.abs(x).toFixed(1); }
  function pt(i, n) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return { x: CX + R * Math.cos(a), y: CY + R * Math.sin(a), ux: Math.cos(a), uy: Math.sin(a) }; }
  function iconSvg(id, size) { return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" aria-hidden="true"><path class="tw-ico" d="' + ICONS[id] + '"/></svg>'; }
  function emblemSvg(cls) { return '<svg class="' + cls + '" viewBox="0 0 48 48" aria-hidden="true"><path class="tw-emblem" d="' + EMBLEM + '"/></svg>'; }
  function day0(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); }
  function when(ms) {
    var d = new Date(ms), t = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }), n = Math.round((day0(new Date()) - day0(d)) / 864e5);
    return n <= 0 ? 'Today ' + t : n === 1 ? 'Yesterday ' + t : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' ' + t;
  }

  /* ---------- what to show: the real wheel, or sample scores while there is nothing real to show ---------- */
  function pref() { var s = T.rd('hub.settings.v1'); return s && (s.wheelSample === 'on' || s.wheelSample === 'off') ? s.wheelSample : 'auto'; }
  function blank(S) { if (S.log.length) return false; for (var k in S.traits) if (S.traits[k].val) return false; return true; }
  function data() {
    var real = P.getState(), p = pref(), sample = p === 'on' || (p === 'auto' && blank(real));
    return { S: sample ? P.getState({ sample: true }) : real, sample: sample, blank: blank(real) };
  }

  /* ---------- one wheel, as an SVG string (viewBox 400 x 400) ---------- */
  function render(c, D, sel, hot) {
    var S = D.S, ids = S.order[c], A = S.alignment, o = [], pts = ids.map(function (id, i) { return pt(i, ids.length); });
    o.push('<svg class="tw-wheel tw-c-' + c + '" viewBox="0 0 400 400" role="group" aria-label="' + esc(S.circles[c].name) + '">');
    o.push('<circle class="tw-ring-o tw-ring-faint" cx="200" cy="200" r="' + R + '"/><circle class="tw-ring-i" cx="200" cy="200" r="' + R + '"/>');
    ids.forEach(function (id, i) {
      var p = pts[i], xy = ' x1="' + n1(CX + CORE * p.ux) + '" y1="' + n1(CY + CORE * p.uy) + '" x2="' + n1(p.x - NR * p.ux) + '" y2="' + n1(p.y - NR * p.uy) + '"';
      o.push('<line class="tw-link-o" style="opacity:' + (0.3 + 0.7 * S.traits[id].glow).toFixed(2) + '"' + xy + '/><line class="tw-link-i"' + xy + '/>');
    });
    o.push('<circle class="tw-core" cx="200" cy="200" r="' + CORE + '"/><circle class="tw-ring-o" cx="200" cy="200" r="' + CORE + '"/><circle class="tw-ring-i" cx="200" cy="200" r="' + CORE + '"/>');
    o.push('<g transform="translate(178 150) scale(.9167)"><path class="tw-emblem" d="' + EMBLEM + '"/></g>');
    o.push('<text class="tw-score" x="200" y="225">' + sgn(A.score) + '</text><text class="tw-band" x="200" y="239">' + esc(A.band) + '</text>');
    ids.forEach(function (id, i) {
      var t = S.traits[id], p = pts[i], x = n1(p.x), y = n1(p.y);
      o.push('<g class="tw-node' + (sel === id ? ' is-on' : '') + (hot && hot[id] ? ' is-hot' : '') + '" data-id="' + id + '" data-tier="' + t.tier + '" style="--lv:' + t.glow + '" tabindex="0" role="button" aria-label="' + esc(t.name + ', ' + Math.round(t.val) + ' of 100, ' + t.tierName) + '">' +
        '<circle class="tw-hit" cx="' + x + '" cy="' + y + '" r="38"/><circle class="tw-nb" cx="' + x + '" cy="' + y + '" r="' + NR + '"/><circle class="tw-nk" cx="' + x + '" cy="' + y + '" r="' + NR + '"/>' +
        '<g transform="translate(' + n1(p.x - 12) + ' ' + n1(p.y - 12) + ')"><path class="tw-ico" d="' + ICONS[id] + '"/></g>' +
        '<text class="tw-nl" x="' + x + '" y="' + n1(p.y + 41) + '">' + esc(t.name) + '</text><text class="tw-nv" x="' + x + '" y="' + n1(p.y + 53) + '">' + Math.round(t.val) + '</text></g>');
    });
    o.push('</svg>');
    return o.join('');
  }

  /* ---------- the sheet that opens when a node is tapped ---------- */
  function sheetHtml(D, id) {
    var S = D.S, t = S.traits[id], c = t.circle, opp = t.opp ? S.traits[t.opp] : null, rows = P.recent(id, 6, { sample: D.sample }), src = P.sources(id).slice(0, 5);
    var h = '<div class="tw-grab"></div><div class="tw-head"><div class="tw-badge">' + iconSvg(id, 28) + '</div><div><div class="tw-kicker">' + KICKER[c] + (c === 'sin' ? ' \u00b7 Corruption' : ' \u00b7 Level') +
      (D.sample ? '<span class="tw-tag">SAMPLE</span>' : '') + '</div><h2 class="tw-title">' + esc(t.name) + '</h2></div></div>' +
      '<div class="tw-big">' + Math.round(t.val) + '<small>/ 100</small></div><div class="tw-tier">' + esc(t.tierName) + '</div><div class="tw-meter"><i style="--v:' + t.val + '"></i></div>' +
      '<p class="tw-lore">' + esc(t.lore) + '</p>' + (opp ? '<div class="tw-opp">' + (c === 'sin' ? 'Weak to ' : 'Pays down ') + '<b>' + esc(opp.name) + '</b></div>' : '') +
      '<div class="tw-sec">Recent activity</div>';
    h += rows.length ? '<ul class="tw-log">' + rows.map(function (r) {
      return '<li><span>' + esc(r.label) + '<small>' + esc(when(r.at)) + ' \u00b7 ' + esc(APPS[r.src] || r.src) + '</small></span><span class="tw-d' + (r.d < 0 ? ' dn' : '') + '">' + sgn(r.d) + '</span></li>';
    }).join('') + '</ul>' : '<div class="tw-empty">Nothing yet.</div>';
    h += '<div class="tw-sec">How it moves</div><ul class="tw-src">' + src.map(function (s) {
      return '<li class="' + (s.dir === 'down' ? 'dn' : '') + '"><span>' + esc(s.label) + ' <em>' + esc(APPS[s.app]) + '</em></span><span>' + (s.dir === 'down' ? '\u2212' : '+') + Math.abs(Math.round(s.d * 10) / 10) + '</span></li>';
    }).join('') + '</ul><button type="button" class="tw-launch" data-app="' + t.app + '">Open ' + APPS[t.app] + '</button>';
    return h;
  }

  /* ---------- the full-screen overlay ---------- */
  var st = { c: 'virtue', sel: '', open: false, hot: {}, hotTimer: 0, launch: null, ov: null, focus: null, listening: false };
  function $(id) { return document.getElementById(id); }
  function build() {
    if (st.ov) return st.ov;
    var el = document.createElement('div');
    el.id = 'tw'; el.className = 'tw tw-ov'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Tri-Wheel'); el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="tw-top"><button type="button" class="tw-x" data-tw="close" aria-label="Close">\u00d7</button><div class="tw-ttl">Tri-Wheel</div>' +
      '<button type="button" class="tw-sw" data-tw="sample" aria-pressed="false">Sample</button></div>' +
      '<div class="tw-tabs" id="tw-tabs" role="tablist"></div><div class="tw-wheel-box" id="tw-wheel"></div><div class="tw-sum" id="tw-sum"></div><p class="tw-note" id="tw-note"></p>' +
      '<div class="tw-sheet-back" id="tw-back" data-tw="back"></div><div class="tw tw-sheet" id="tw-sheet" role="region" aria-label="Trait details" tabindex="-1"></div>';
    document.body.appendChild(el);
    el.addEventListener('click', onClick);
    el.addEventListener('keydown', onKey);
    swipe($('tw-sheet'));
    st.ov = el;
    return el;
  }
  function paint() {
    if (!st.ov) return;
    var D = data(), S = D.S, A = S.alignment;
    $('tw-tabs').innerHTML = ORDER.map(function (c) { return '<button type="button" class="tw-tab tw-c-' + c + (c === st.c ? ' on' : '') + '" data-c="' + c + '" role="tab" aria-selected="' + (c === st.c) + '">' + esc(S.circles[c].short) + '</button>'; }).join('');
    $('tw-wheel').innerHTML = render(st.c, D, st.sel, st.hot);
    $('tw-sum').innerHTML = '<div class="tw-sum-n"><small>Net alignment</small><div><b>' + sgn(A.score) + '</b><em>' + esc(A.band) + '</em></div></div>' + ORDER.map(function (c) {
      return '<div class="tw-sum-c tw-c-' + c + '"><small>' + esc(S.circles[c].short) + '</small><b>' + Math.round(S.circles[c].avg) + '</b><span class="tw-mini"><i style="--v:' + S.circles[c].avg + '"></i></span></div>';
    }).join('');
    $('tw-note').textContent = D.sample ? 'Sample scores, to show how it looks. ' + (WIRED ? 'Tap Sample to see your own.' : 'Your apps do not report to the wheel yet, so there is nothing of yours to show.') :
      D.blank ? (WIRED ? 'Nothing recorded yet. Scores appear here as your apps report what you do.' : 'Nothing recorded yet. Your apps do not report to the wheel in this version.') : 'Sins fade a little every day and are paid down by their opposite virtue.';
    var sw = st.ov.querySelector('.tw-sw'); sw.classList.toggle('on', D.sample); sw.setAttribute('aria-pressed', String(D.sample)); sw.textContent = D.sample ? 'Sample scores' : 'My scores';
    if (st.sel) { var sh = $('tw-sheet'), keep = sh.scrollTop; sh.className = 'tw tw-sheet on tw-c-' + S.traits[st.sel].circle; sh.innerHTML = sheetHtml(D, st.sel); sh.scrollTop = keep; }
  }
  function openSheet(id) {
    if (!P.getTrait(id)) return;
    st.focus = st.ov.querySelector('.tw-node[data-id="' + id + '"]');
    st.sel = id; paint();
    $('tw-back').classList.add('on'); var sh = $('tw-sheet'); sh.classList.add('on'); sh.scrollTop = 0; sh.style.transform = ''; sh.style.transition = '';
    try { T.haptic(6); sh.focus(); } catch (e) { }
  }
  function closeSheet() {
    if (!st.sel) return false;
    st.sel = ''; $('tw-sheet').classList.remove('on'); $('tw-back').classList.remove('on'); $('tw-sheet').style.transform = ''; paint();
    try { var n = st.focus && st.ov.querySelector('.tw-node[data-id="' + st.focus.getAttribute('data-id') + '"]'); if (n) n.focus(); } catch (e) { }
    return true;
  }
  function open(c) {
    if (c && P.CIRCLES[c]) st.c = c;
    build(); st.open = true; st.focus = null; paint();
    st.ov.classList.add('on'); st.ov.setAttribute('aria-hidden', 'false');
    try { st.ov.focus(); } catch (e) { }
  }
  function close() {
    if (!st.ov || !st.open) return;
    closeSheet(); st.open = false; st.ov.classList.remove('on'); st.ov.setAttribute('aria-hidden', 'true');
  }
  /* the Android back button: close the sheet first, then the wheel. true means "handled". */
  function back() { if (!st.open) return false; if (!closeSheet()) close(); return true; }
  function go(app) { close(); if (typeof st.launch === 'function') st.launch(app); }
  function toggleSample() { var D = data(); T.setSetting('wheelSample', D.sample ? 'off' : 'on'); paint(); }
  function onClick(e) {
    var t = e.target; if (!t || !t.closest) return;
    var node = t.closest('.tw-node'), tab = t.closest('.tw-tab'), launch = t.closest('.tw-launch'), btn = t.closest('[data-tw]');
    if (node) { openSheet(node.getAttribute('data-id')); return; }
    if (tab) { st.c = tab.getAttribute('data-c'); st.sel = ''; $('tw-sheet').classList.remove('on'); $('tw-back').classList.remove('on'); paint(); return; }
    if (launch) { go(launch.getAttribute('data-app')); return; }
    if (btn) { var a = btn.getAttribute('data-tw'); if (a === 'close') close(); else if (a === 'sample') toggleSample(); else if (a === 'back') closeSheet(); }
  }
  function onKey(e) {
    if (e.key === 'Escape') { back(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.classList && e.target.classList.contains('tw-node')) { e.preventDefault(); openSheet(e.target.getAttribute('data-id')); }
  }
  /* drag the sheet down to dismiss it */
  function swipe(sheet) {
    var y0 = 0, dy = 0, drag = false;
    sheet.addEventListener('touchstart', function (e) { if (sheet.scrollTop > 0 || !e.touches[0]) return; y0 = e.touches[0].clientY; dy = 0; drag = true; sheet.style.transition = 'none'; }, { passive: true });
    sheet.addEventListener('touchmove', function (e) { if (!drag || !e.touches[0]) return; dy = e.touches[0].clientY - y0; if (dy > 0) sheet.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
    sheet.addEventListener('touchend', function () { if (!drag) return; drag = false; sheet.style.transition = ''; if (dy > 90) closeSheet(); else sheet.style.transform = ''; });
  }
  function refresh() { if (st.open) paint(); }
  /* an app just recorded something: light up the nodes it touched for a few seconds */
  function pulse(info) {
    var list = info && info.applied; if (!list || !st.open) return;
    st.hot = {}; list.forEach(function (a) { st.hot[a.id] = 1; });
    paint(); clearTimeout(st.hotTimer); st.hotTimer = setTimeout(function () { st.hot = {}; paint(); }, 2800);
  }
  function init(o) {
    st.launch = o && o.launch;
    if (!st.listening) {
      st.listening = true;
      try { g.addEventListener('storage', function (e) { if (st.open && (e.key === 'pillars.v1' || e.key === 'hub.settings.v1')) refresh(); }); } catch (e) { }
    }
  }

  /* ---------- the card on Today ---------- */
  function card() {
    var D = data(), S = D.S, A = S.alignment;
    function bar(c) { return '<span class="tw-mini tw-c-' + c + '"><i style="--v:' + S.circles[c].avg + '"></i></span>'; }
    return '<button type="button" class="tw tw-card" data-wheel="1" aria-label="Open the Tri-Wheel">' + emblemSvg('tw-card-emblem') +
      '<span class="tw-card-t"><b>Tri-Wheel' + (D.sample ? '<span class="tw-tag">SAMPLE</span>' : '') + '</b><small>' + esc(A.band) + ' \u00b7 ' + sgn(A.score) + '</small></span>' +
      '<span class="tw-card-bars">' + bar('virtue') + bar('sin') + bar('factor') + '</span><span class="tw-card-go" aria-hidden="true">\u203a</span></button>';
  }

  g.TS_WHEEL = { ICONS: Object.freeze(ICONS), EMBLEM: EMBLEM, WIRED: WIRED, init: init, open: open, close: close, back: back, refresh: refresh, pulse: pulse,
    isOpen: function () { return st.open; }, render: render, data: data, card: card, _t: { st: st, sheetHtml: sheetHtml } };
})(window);
