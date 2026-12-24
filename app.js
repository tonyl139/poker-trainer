(function () {
  'use strict';

  var B = window.BOOK, P = window.Poker, RG = window.RANGES, OD = window.ODDS, SPOTS = window.SPOTS, D = window.Drills, GD = window.GUIDE;
  var KEY = 'pokertrainer.v1';
  var GAP_DAYS = [0, 1, 3, 7, 16, 35];
  var XP_FIRST = 10, XP_RETRY = 5, XP_UNIT = 20, XP_REVIEW = 5, XP_DRILL = 5;
  var RESUME_MS = 12 * 3600 * 1000;
  var N_RANGE = 12, N_DRILL = 10, N_PLAY = 3;
  var PARTS = { pre: 'Preflop', post: 'Postflop' };

  var ORDER = { pre: [], post: [] }, CARDS = {}, ALL = { pre: [], post: [] };
  Object.keys(PARTS).forEach(function (p) {
    B.parts[p].forEach(function (ch) { ch.units.forEach(function (u) { ORDER[p].push(u); B.units[u].cards.forEach(function (c) { CARDS[c.id] = c; ALL[p].push(c); }); }); });
  });

  // ---------- storage ----------
  var S = load();
  function load() {
    var s; try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { s = {}; }
    s.xp = s.xp || 0; delete s.days; s.cards = s.cards || {}; s.units = s.units || {}; s.tab = s.tab === 'post' ? 'post' : 'pre';
    s.tr = s.tr || {}; s.miss = s.miss || {}; s.played = s.played || {}; s.scores = s.scores || []; s.rt = s.rt || {};
    return s;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function stamp(d) { return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  function today() { return stamp(new Date()); }
  function addDays(n) { var d = new Date(); d.setDate(d.getDate() + n); return stamp(d); }
  function cardState(id) { return S.cards[id] || (S.cards[id] = { learnt: false, box: 0, due: 0 }); }
  function isLearnt(c) { return !!(S.cards[c.id] && S.cards[c.id].learnt); }
  function learnt(list) { return list.filter(isLearnt).length; }
  function dueCards(p) { var t = today(); return ALL[p].filter(function (c) { return isLearnt(c) && S.cards[c.id].due <= t; }); }
  function unitNew(u) { return B.units[u].cards.filter(function (c) { return !isLearnt(c); }); }
  function nextUnit(p) { return ORDER[p].filter(function (u) { return unitNew(u).length; })[0] || null; }
  function tally(k, ok) { var t = S.tr[k] || (S.tr[k] = [0, 0]); t[0] += ok ? 1 : 0; t[1]++; if (t[1] > 200) { t[0] = t[0] / 2; t[1] = t[1] / 2; } }
  function acc(k) { var t = S.tr[k]; return t && t[1] ? Math.round(t[0] / t[1] * 100) : null; }

  // ---------- helpers ----------
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function calm() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function bump(id) { var el = $(id); if (!el) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  function bb(x) { x = Math.round(x / 10) / 10; return x + 'bb'; }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function mins(n) { return Math.max(1, Math.round(n * 0.5)); }
  var toastT;
  function toast(msg) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2600); }
  var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  var CHEV = '<svg class="chev" viewBox="0 0 9 16" aria-hidden="true"><path d="M1 1l7 7-7 7"/></svg>';
  var STAR = '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
  function stars(n, big) { var h = ''; for (var i = 0; i < 3; i++) h += '<svg viewBox="0 0 24 24" class="' + (i < n ? 'on' : '') + '"' + (big ? ' style="animation-delay:' + (300 + i * 140) + 'ms"' : '') + '>' + STAR; return h; }

  // ---------- home ----------
  var ICON = {
    range: '<rect x="3" y="3" width="5" height="5" rx="1"/><rect x="9.5" y="3" width="5" height="5" rx="1"/><rect x="16" y="3" width="5" height="5" rx="1"/><rect x="3" y="9.5" width="5" height="5" rx="1"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><rect x="3" y="16" width="5" height="5" rx="1"/>',
    odds: '<path d="M6 19L18 5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="7.5" cy="7.5" r="3"/><circle cx="16.5" cy="16.5" r="3"/>',
    play: '<path d="M12 3c3 4 8 6.500 8 10.500a4 4 0 0 1-6.800 2.800c.1 1.900.8 3.200 2.300 4.700h-7c1.500-1.500 2.200-2.800 2.300-4.700A4 4 0 0 1 4 13.500C4 9.500 9 7 12 3z"/>',
    map: '<path d="M4 6h2M10 6h10M4 12h2M10 12h10M4 18h2M10 18h10" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    words: '<path d="M12 6.500C10 5 7 4.500 3.500 4.500v13.500c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500zM12 6.500V20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    chart: '<rect x="3" y="12" width="4.500" height="9" rx="1"/><rect x="9.750" y="7" width="4.500" height="14" rx="1"/><rect x="16.500" y="3" width="4.500" height="18" rx="1"/>'
  };
  function row(act, icon, title, sub, right) {
    return '<button class="unit" data-act="' + act + '"><span class="ico"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + ICON[icon] + '</svg></span>' +
      '<div class="unit-text"><div class="unit-title">' + title + '</div><div class="unit-meta">' + sub + '</div></div>' + (right ? '<span class="pct">' + right + '</span>' : '') + CHEV + '</button>';
  }
  function resumable() { var r = S.resume; return r && Date.now() - r.t < RESUME_MS && (r.queue || []).every(function (id) { return CARDS[id]; }) ? r : null; }
  // Trainers save their place too, one each, separate from the quiz you may have open
  function trainerKey(s) { return s.kind === 'drill' ? 'drill:' + s.part : s.kind; }
  function saved(k) {
    var r = S.rt[k]; if (!r || Date.now() - r.t > RESUME_MS) return null;
    if (r.kind === 'range' && !r.redo.concat(r.cur || []).every(function (x) { return CH[x.c]; })) return null;
    if (r.kind === 'play' && !r.ids.every(function (id) { return HANDS.some(function (h) { return h.id === id; }); })) return null;
    return r;
  }
  function trainerName(r) { return r.kind === 'range' ? 'Range trainer' : r.kind === 'play' ? 'Play the solver' : r.part === 'pre' ? 'Odds drills' : 'Bet maths drills'; }
  function modeName(m) { return m === 'mix' ? 'Smart mix' : MODES.filter(function (x) { return x.id === m; })[0].t; }
  function whereAt(r) {
    if (r.n >= (r.ids ? r.ids.length : r.total) && !(r.redo && r.redo.length)) return 'See your score';
    if (r.kind === 'play') return 'Hand ' + (r.n + 1) + ' of ' + r.ids.length;
    if (r.kind === 'drill') return 'Question ' + (r.n + 1) + ' of ' + r.total;
    return modeName(r.mode) + ', ' + (r.n < r.total ? 'hand ' + (r.n + 1) + ' of ' + r.total : plural(r.redo.length, 'missed hand') + ' left');
  }
  function sub(k, text) { var r = saved(k); return r ? '<b class="on">Carry on: ' + whereAt(r) + '</b>' : text; }
  function rangeAcc() { var a = 0, b = 0; MODES.forEach(function (m) { var t = S.tr['r_' + m.id]; if (t) { a += t[0]; b += t[1]; } }); return b ? Math.round(a / b * 100) + '%' : ''; }
  function pctText(k) { var a = acc(k); return a === null ? '' : a + '%'; }

  // Where a unit sits: its chapter, place in it and how many are done
  function unitDone(u) { return !unitNew(u).length; }
  function place(u) {
    var U = B.units[u], chs = B.parts[U.part], ch = chs.filter(function (c) { return c.n === U.ch; })[0];
    return { ch: ch, chs: chs, i: ch.units.indexOf(u), n: ch.units.length, got: ch.units.filter(unitDone).length };
  }
  function steps(ch, u) { return '<div class="steps" aria-hidden="true">' + ch.units.map(function (x) { return '<i class="' + (unitDone(x) ? 'on' : x === u ? 'now' : '') + '"></i>'; }).join('') + '</div>'; }
  function unitRow(x, next, brief) {
    var U = B.units[x], k = U.cards.length, got = learnt(U.cards), full = got === k, circ = 2 * Math.PI * 17, st = (S.units[x] || {}).stars || 1;
    return '<button class="unit" data-act="unit:' + x + '"><div class="ring' + (full ? ' complete' : '') + '" aria-hidden="true"><svg viewBox="0 0 38 38"><circle class="bg" cx="19" cy="19" r="17"/><circle class="fg" cx="19" cy="19" r="17" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + (circ * (1 - got / k)).toFixed(1) + '"' + (got ? '' : ' style="opacity:0"') + '/></svg><span>' + (full ? CHECK : place(x).i + 1) + '</span></div>' +
      '<div class="unit-text"><div class="unit-title">' + esc(U.title) + (x === next ? '<span class="next">Next</span>' : '') + '</div>' + (brief && x === next ? '' : '<div class="unit-meta">' + esc(GD.units[x][0]) + '</div>') + (full ? '<span class="stars" role="img" aria-label="Done, ' + st + ' of 3 stars">' + stars(st) + '</span>' : '') + '</div>' + CHEV + '</button>';
  }
  function renderHome() {
    var p = S.tab, due = dueCards(p), r = resumable(), u = nextUnit(p), nd = Math.min(due.length, 10);
    if (r && (r.part || 'pre') !== p) r = null;
    $('title').textContent = PARTS[p]; $('xpN').textContent = S.xp.toLocaleString('en');
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) { var on = t.dataset.tab === p; t.classList.toggle('on', on); if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); });

    var tr = Object.keys(S.rt).map(saved).filter(function (x) { return x && x.tab === p && x.t > (S.lc || 0); }).sort(function (a, b) { return b.t - a.t; })[0];
    // One thing to do next: what it is, what you get from it, how long it takes
    var cur = r && r.kind === 'unit' ? r.unit : u, w = cur && place(cur), over, title, hint, go, label;
    if (tr) { over = 'Carry on'; title = trainerName(tr); hint = whereAt(tr) + '.'; go = 'carry:' + trainerKey(tr); label = 'Continue'; }
    else if (r && r.kind === 'review') { over = 'Carry on'; title = 'Review'; hint = 'A last check on cards you learnt before.'; go = 'resume'; label = 'Continue · ' + r.queue.length + ' left'; w = null; }
    else if (cur) {
      var k = unitNew(cur).length;
      over = (r ? 'Carry on' : 'Next up') + ' · Chapter ' + w.ch.n; title = B.units[cur].title; hint = GD.units[cur][0];
      go = r ? 'resume' : 'unit:' + cur; label = r ? 'Continue · ' + r.queue.length + ' left' : 'Start · ' + plural(k, 'card') + ', ' + mins(k) + ' min';
    }
    else if (nd) { over = 'All chapters done'; title = 'Keep it fresh'; hint = 'Check a few cards before you forget them.'; go = 'review'; label = 'Review ' + plural(nd, 'card') + ' · ' + mins(nd) + ' min'; }
    else { over = 'All chapters done'; title = p === 'pre' ? 'Range trainer' : 'Play the solver'; hint = 'You know the theory. Now use it at the table.'; go = p === 'pre' ? 'range:mix' : 'play'; label = 'Start · 3 min'; }

    var h = '<section class="hero"><div class="over">' + over + '</div><h2>' + esc(title) + '</h2><p>' + esc(hint) + '</p>' +
      '<button class="btn primary" data-act="' + go + '">' + label + '</button>' +
      (nd && go !== 'review' && !(r && r.kind === 'review') ? '<button class="btn secondary" data-act="review">Review ' + plural(nd, 'card') + ' · ' + mins(nd) + ' min</button>' : '') +
      (p === 'post' && place('2b').ch.units.concat(place('1a').ch.units).some(unitNewAny) && !learnt(ALL.post) ? '<button class="link-btn" data-act="tab:pre">New to this? Do Preflop chapters 1 and 2 first</button>' : '') + '</section>';

    if (w) h += '<section class="block"><h2>Chapter ' + w.ch.n + ': ' + esc(w.ch.title) + '</h2><div class="prog">' + steps(w.ch, cur) + '<span>' + w.got + ' of ' + w.n + ' done</span></div><div class="list">' + w.ch.units.map(function (x) { return unitRow(x, cur, !tr); }).join('') + '</div></section>';

    h += '<section class="block"><h2>Practise</h2><div class="list">';
    if (p === 'pre') h += row('ranges', 'range', 'Range trainer', sub('range', 'You get a seat and a hand. Raise, call or fold?'), rangeAcc()) + row('drill:pre', 'odds', 'Odds drills', sub('drill:pre', 'Is the call worth the price? Quick sums.'), pctText('d_pre'));
    else h += row('play', 'play', 'Play the solver', sub('play', 'Play a hand from the flop. Every move is graded.'), S.scores.length ? avgScore() + '%' : '') + row('drill:post', 'odds', 'Bet maths drills', sub('drill:post', 'How often to bluff, call and how much to bet.'), pctText('d_post'));
    h += '</div></section><section class="block"><h2>Look up</h2><div class="list">' +
      row('map', 'map', 'All chapters', B.parts[p].filter(function (c) { return c.units.every(unitDone); }).length + ' of ' + B.parts[p].length + ' done. Jump to any topic.') +
      row('words', 'words', 'Poker words', 'What c-bet, SPR and the rest mean') + (p === 'pre' ? row('charts', 'chart', 'Range charts', 'Which hands to play from each seat') : '') + '</div></section>';
    h += '<p class="foot-note">Based on <i>Modern Poker Theory</i> by Michael Acevedo, in our own words. Range charts are simplified versions made for this app. Postflop hands come from our own small solver.</p>';
    $('home').innerHTML = h;
  }
  function unitNewAny(u) { return unitNew(u).length > 0; }
  function renderMap() {
    var p = S.tab, u = nextUnit(p), cur = u ? B.units[u].ch : 0;
    head(0, 'All ' + PARTS[p].toLowerCase() + ' chapters');
    body(B.parts[p].map(function (ch) {
      var g = ch.units.filter(unitDone).length, full = g === ch.units.length;
      return '<details class="chapter"' + (ch.n === cur ? ' open' : '') + '><summary><span class="ch-n' + (full ? ' done' : '') + '">' + (full ? CHECK : ch.n) + '</span><span class="ch-t">' + esc(ch.title) + '<small>' + esc(GD.chapters[ch.n]) + '</small></span><span class="ch-p" aria-label="' + g + ' of ' + ch.units.length + ' units done">' + g + '/' + ch.units.length + '</span>' + CHEV + '</summary><div class="ch-units">' + ch.units.map(function (x) { return unitRow(x, u); }).join('') + '</div></details>';
    }).join(''));
    foot('');
    var o = $('sBody').querySelector('details[open]'); if (o) $('sBody').scrollTop = Math.max(0, o.offsetTop - $('sBody').offsetTop - 12);
  }

  // ---------- poker words ----------
  function wordList(ws) { return '<dl class="words">' + ws.map(function (w) { return '<dt>' + esc(w[0]) + '</dt><dd>' + esc(w[1]) + '</dd>'; }).join('') + '</dl>'; }
  function renderWords() {
    head(0, 'Poker words');
    body(GD.groups.map(function (g) {
      var ws = g[1].map(function (n) { return GD.words.filter(function (w) { return w[0] === n; })[0]; });
      return '<details class="chapter"><summary><span class="ch-t">' + g[0] + '<small>' + esc(g[1].slice(0, 3).join(', ')) + (ws.length > 3 ? '…' : '') + '</small></span><span class="ch-p">' + ws.length + '</span>' + CHEV + '</summary><div class="ch-words">' + wordList(ws) + '</div></details>';
    }).join('')); foot('');
  }
  // Before the answer, leave out any word the card is testing
  function wordsFor(c, after) {
    var txt = c.q + ' ' + c.opts.join(' ') + (after ? ' ' + c.back : ''), asks = /^What (is|does|are)\b/.test(c.q);
    return GD.words.filter(function (w) { return w[2].test(txt) && (after || !(w[2].test(c.front) || asks && w[2].test(c.q))); });
  }
  function wordsBlock(c, after, open) {
    var ws = wordsFor(c, after); if (!ws.length) return '';
    return '<details class="help"' + (open ? ' open' : '') + '><summary>What do these words mean?</summary>' + wordList(ws) + '</details>';
  }
  $('home').addEventListener('click', function (e) { var b = e.target.closest('[data-act]'); if (b) act(b.dataset.act); });
  document.querySelector('.tabs').addEventListener('click', function (e) {
    var b = e.target.closest('.tab'); if (!b) return;
    if (b.dataset.tab === S.tab) { $('home').scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); return; }
    S.tab = b.dataset.tab; save(); renderHome(); $('home').scrollTop = 0;
  });
  function act(a) {
    var k = a.split(':')[0], v = a.split(':')[1];
    if (k === 'carry') { k = a.slice(6); if (saved(k)) return openSession(saved(k)); a = k; v = k.split(':')[1]; k = k.split(':')[0]; }
    if ((k === 'drill' || k === 'play') && saved(a)) return openSession(saved(a));
    if (k === 'resume') openSession(resumable());
    else if (k === 'unit') startUnit(v);
    else if (k === 'review') startReview();
    else if (k === 'ranges') openSession({ kind: 'menu' });
    else if (k === 'range') startRange(v);
    else if (k === 'charts') openSession({ kind: 'charts' });
    else if (k === 'chart') openSession({ kind: 'chart', id: v });
    else if (k === 'drill') openSession({ kind: 'drill', part: v, n: 0, total: N_DRILL, good: 0, xp: 0, last: [] });
    else if (k === 'play') startPlay();
    else if (k === 'map' || k === 'words') openSession({ kind: k });
    else if (k === 'tab') { S.tab = v; save(); renderHome(); $('home').scrollTop = 0; }
  }
  function avgScore() { var a = S.scores.slice(-20); return Math.round(a.reduce(function (x, y) { return x + y; }, 0) / a.length); }

  // ---------- session shell ----------
  var ss = null, answered = false, timers = [];
  var pending = null; // the solver hand's next step; tapping the table runs it now
  function later(f, ms) { pending = f; timers.push(setTimeout(function () { pending = null; f(); }, calm() ? Math.min(ms, 60) : ms)); }
  function stopTimers() { timers.forEach(clearTimeout); timers = []; pending = null; }
  function isCards() { return ss && (ss.kind === 'unit' || ss.kind === 'review'); }
  function isTrainer() { return !!ss && (ss.kind === 'range' || ss.kind === 'drill' || ss.kind === 'play'); }
  function started() { return isTrainer() && (ss.n > 0 || ss.at > 0); }
  function persist() {
    if (isCards()) { ss.t = S.lc = Date.now(); S.resume = ss; }
    else if (started()) { ss.t = Date.now(); ss.tab = ss.tab || S.tab; S.rt[trainerKey(ss)] = ss; }
    save();
  }
  function openSession(s) {
    stopTimers(); $('toast').classList.remove('show'); ss = s; persist();
    var el = $('session'); el.hidden = false; behind(true);
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('open'); }); });
    render();
  }
  function behind(on) { ['.top', '#home', '.tabs'].forEach(function (q) { document.querySelector(q).inert = on; }); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ss) $('close').click(); });
  function closeSession(finished) {
    stopTimers();
    var keep = !finished && (isCards() || started()); if (finished && isCards()) delete S.resume; else if (keep) persist();
    ss = null; save();
    $('session').classList.remove('open'); behind(false);
    setTimeout(function () { if (!ss) { $('session').hidden = true; $('sBody').innerHTML = ''; $('sFoot').innerHTML = ''; } }, 240);
    renderHome();
    if (keep) toast('Progress saved');
  }
  $('close').addEventListener('click', function () {
    if (ss && ss.kind === 'chart' && ss.from) return openSession({ kind: 'charts', top: ss.top });
    closeSession(false);
  });
  function head(f, title) {
    $('sTitle').hidden = !title; $('sBarWrap').hidden = !!title; $('sXp').hidden = !!title;
    if (title) $('sTitle').textContent = title;
    else { $('sBar').style.transform = 'scaleX(' + f + ')'; $('sXp').textContent = '+' + (ss.xp || 0) + ' XP'; }
  }
  function body(h) { $('sBody').innerHTML = h; $('sBody').scrollTop = 0; }
  // New buttons land where the last ones were, so ignore a second tap that was meant for the old ones
  var GUARD = 400, freshAt = 0;
  function foot(h) { $('sFoot').innerHTML = h; freshAt = performance.now(); }
  $('sBody').addEventListener('click', function () { var f = pending; if (f) { stopTimers(); f(); } });
  $('session').addEventListener('click', function (e) {
    if (performance.now() - freshAt < GUARD && e.target.closest('.s-foot button, .opt')) { e.stopPropagation(); e.preventDefault(); }
  }, true);
  function render() {
    TIPS = {};
    answered = false; $('session').classList.toggle('nofoot', /^(menu|map|words|charts)$/.test(ss.kind));
    if (ss.kind === 'unit' || ss.kind === 'review') { head(ss.correct / ss.qTotal); return ss.queue.length ? renderQuiz(CARDS[ss.queue[0]]) : renderCardsDone(); }
    if (ss.kind === 'browse') return renderBrowse();
    if (ss.kind === 'menu') return renderMenu();
    if (ss.kind === 'map') return renderMap();
    if (ss.kind === 'words') return renderWords();
    if (ss.kind === 'charts') return renderCharts();
    if (ss.kind === 'chart') return renderChart();
    if (ss.kind === 'range') return ss.n < ss.total || ss.redo.length ? renderRange() : renderTrainDone();
    if (ss.kind === 'drill') return ss.n < ss.total ? renderDrill() : renderTrainDone();
    if (ss.kind === 'play') return ss.n < ss.ids.length ? renderPlay() : renderTrainDone();
  }
  function gain(x) { if (!x) return; ss.xp += x; S.xp += x; $('sXp').textContent = '+' + ss.xp + ' XP'; bump('sXp'); }
  function praise() { return pick(['Correct!', 'Nice!', 'Spot on!', 'Yes!']); }
  function feedback(cls, title, text, btn, next) {
    foot('<div class="feedback ' + cls + '" role="status"><div class="badge">' + (cls === 'no' ? CROSS : CHECK) + '</div><div><b>' + title + '</b><span>' + text + '</span></div></div>' +
      '<button class="btn ' + (cls === 'ok' ? 'good' : 'primary') + '" id="cont">' + btn + '</button>');
    $('cont').addEventListener('click', next);
    $('cont').focus({ preventScroll: true }); // before any smooth scroll, so it can't interrupt it
  }
  function reveal(el) { // scroll only if the block isn't fully in view
    var b = $('sBody'), v = b.getBoundingClientRect(), e = el.getBoundingClientRect();
    if (e.top < v.top && e.height < v.height) b.scrollTo({ top: b.scrollTop + e.top - v.top - 12, behavior: calm() ? 'auto' : 'smooth' });
    else if (e.bottom > v.bottom) b.scrollTo({ top: b.scrollTop + Math.min(e.top - v.top - 12, e.bottom - v.bottom + 12), behavior: calm() ? 'auto' : 'smooth' });
  }

  // ---------- chapter quizzes ----------
  function startUnit(u) {
    var r = resumable(); if (r && r.kind === 'unit' && r.unit === u) return openSession(r);
    var fresh = unitNew(u), q = shuffle(fresh.length ? fresh : B.units[u].cards).map(function (c) { return c.id; });
    openSession({ kind: 'unit', part: B.units[u].part, unit: u, queue: q, qTotal: q.length, correct: 0, misses: {}, xp: 0 });
  }
  function startReview() {
    var ids = shuffle(dueCards(S.tab)).slice(0, 10).map(function (c) { return c.id; });
    if (!ids.length) return toast('Nothing to review yet.');
    openSession({ kind: 'review', part: S.tab, queue: ids, qTotal: ids.length, correct: 0, misses: {}, xp: 0 });
  }
  function choices(list, cb) {
    var opts = shuffle(list.map(function (t, i) { return { t: t, ok: i === 0 }; }));
    var h = '<div class="opts">' + opts.map(function (o, i) { return '<button class="opt" data-i="' + i + '">' + esc(o.t) + '</button>'; }).join('') + '</div>';
    return { html: h, bind: function () {
      var btns = $('sBody').querySelectorAll('.opt');
      Array.prototype.forEach.call(btns, function (b) { b.addEventListener('click', function () {
        if (answered) return; answered = true;
        Array.prototype.forEach.call(btns, function (x, i) { x.classList.add(opts[i].ok ? 'right' : x === b ? 'wrong' : 'dim'); });
        cb(opts[+b.dataset.i].ok);
      }); });
    } };
  }
  function phase(tag, text) { return '<div class="phase"><b>' + tag + '</b><span>' + text + '</span></div>'; }
  function renderQuiz(c) {
    var first = !ss.misses[c.id], fresh = ss.queue.filter(function (id) { return !ss.misses[id]; }).length, ch = choices(c.opts, function (ok) { answerCard(c, ok, first); });
    body(phase(first ? (ss.kind === 'review' ? 'Review' : esc(B.units[ss.unit].title)) : 'Missed cards', first ? (ss.qTotal - fresh + 1) + ' of ' + ss.qTotal : ss.queue.length + ' left') + '<div class="enter"><h2 class="question">' + esc(c.q) + '</h2>' + ch.html + wordsBlock(c) + '</div>');
    foot(''); ch.bind();
  }
  function answerCard(c, ok, first) {
    var st = cardState(c.id), x = 0; ss.queue.shift();
    if (ok) {
      ss.correct++;
      if (ss.kind === 'review') { x = XP_REVIEW; st.box = first ? Math.min(st.box + 1, GAP_DAYS.length - 1) : 1; }
      else { x = first ? XP_FIRST : XP_RETRY; st.box = first ? Math.max(st.box, 1) : 0; }
      st.learnt = true; st.due = addDays(st.box ? GAP_DAYS[st.box] : 1); // never again the same day
    } else {
      ss.misses[c.id] = (ss.misses[c.id] || 0) + 1;
      ss.queue.push(c.id); // missed cards wait until every other card is done
    }
    gain(x); persist(); head(ss.correct / ss.qTotal);
    feedback(ok ? 'ok' : 'no', ok ? praise() + ' +' + x + ' XP' : 'Not quite', ok ? esc(c.back) : 'It comes back at the end of the ' + ss.kind + '.', 'Continue', render);
    var hp = $('sBody').querySelector('.help'), nh = wordsBlock(c, true, hp && hp.open);
    if (hp) hp.outerHTML = nh; else $('sBody').querySelector('.enter').insertAdjacentHTML('beforeend', nh);
    if (ok) reveal($('sBody').querySelector('.opt.right'));
    else {
      var t = document.createElement('div'); t.className = 'teach';
      t.innerHTML = '<div class="term-title">' + esc(c.front) + '</div><div class="answer">' + esc(c.back) + '</div>';
      $('sBody').querySelector('.opts').insertAdjacentElement('afterend', t); reveal(t);
    }
  }
  function renderCardsDone() {
    var missed = Object.keys(ss.misses).length, n = missed === 0 ? 3 : missed <= 2 ? 2 : 1, knew = ss.qTotal - missed, unit = ss.unit, kind = ss.kind, p = ss.part, title, sub;
    if (kind === 'unit') {
      S.units[unit] = { stars: Math.max((S.units[unit] || {}).stars || 0, n) }; gain(XP_UNIT);
      var w = place(unit), chDone = w.got === w.n, pr = GD.units[unit][1];
      title = chDone ? 'Chapter ' + w.ch.n + ' done!' : n === 3 ? 'Perfect!' : 'Unit done!'; sub = chDone ? 'You finished ' + w.ch.title + '.' : w.got + ' of ' + w.n + ' units done in ' + w.ch.title + '.';
    } else { title = 'Review done!'; sub = missed ? missed + ' to practise again soon' : 'Everything still sticks'; }
    delete S.resume; S.lc = Date.now(); head(1);
    var nu = nextUnit(p);
    done(title, sub, kind === 'unit' ? n : 0, [['+' + ss.xp, 'XP'], [Math.round(knew / ss.qTotal * 100) + '%', 'right first time']],
      nu ? ['Start next unit', function () { startUnit(nu); }] : null,
      (kind === 'unit' && pr ? [['Practise this: ' + practice(pr), function () { act(pr); }]] : []).concat(kind === 'unit' ? [['Read these cards again', function () { openSession({ kind: 'browse', unit: unit, i: 0 }); }]] : []), nu);
    ss = { kind: 'done' }; save();
  }
  function practice(a) { var m = a.split(':')[1]; return a === 'play' ? 'play the solver' : a === 'drill:pre' ? 'odds drills' : a === 'drill:post' ? 'bet maths drills' : MODES.filter(function (x) { return x.id === m; })[0].t.toLowerCase() + ' hands'; }
  function done(title, sub, n, stats, next, links, nu) {
    links = links || [];
    body('<div class="done">' + (n ? '<div class="big-stars" role="img" aria-label="' + n + ' of 3 stars">' + stars(n, true) + '</div>' : '<div class="tick">' + CHECK + '</div>') + '<h2>' + title + '</h2><p>' + esc(sub) + '</p>' +
      '<div class="stats">' + stats.map(function (s) { return '<div class="stat"><b>' + s[0] + '</b><span>' + s[1] + '</span></div>'; }).join('') + '</div>' +
      (nu ? '<div class="teach upnext"><div class="over">Next up · Chapter ' + B.units[nu].ch + '</div><div class="term-title">' + esc(B.units[nu].title) + '</div><div class="answer sub">' + esc(GD.units[nu][0]) + '</div></div>' : '') +
      links.map(function (l, i) { return '<button class="link-btn" data-l="' + i + '">' + esc(l[0]) + '</button>'; }).join('') + '</div>');
    foot((next ? '<button class="btn primary" id="nx">' + esc(next[0]) + '</button>' : '') + '<button class="btn ' + (next ? 'secondary' : 'primary') + '" id="hm">Back to home</button>');
    if (next) $('nx').addEventListener('click', next[1]);
    Array.prototype.forEach.call($('sBody').querySelectorAll('[data-l]'), function (b) { b.addEventListener('click', links[+b.dataset.l][1]); });
    $('hm').addEventListener('click', function () { closeSession(true); });
    confetti();
  }
  function renderBrowse() {
    var U = B.units[ss.unit], c = U.cards[ss.i], n = U.cards.length;
    head(0, U.title);
    body('<div class="phase">' + (ss.i + 1) + ' of ' + n + '</div><div class="teach flat enter"><div class="term-title big">' + esc(c.front) + '</div><div class="answer"><b>' + esc(c.opts[0]) + '</b></div><div class="answer sub">' + esc(c.back) + '</div></div>');
    foot('<div class="pair"><button class="btn secondary" id="pv"' + (ss.i ? '' : ' disabled') + '>Back</button><button class="btn primary" id="nx">' + (ss.i === n - 1 ? 'Done' : 'Next') + '</button></div>');
    $('pv').addEventListener('click', function () { ss.i--; render(); });
    $('nx').addEventListener('click', function () { if (ss.i === n - 1) closeSession(true); else { ss.i++; render(); } });
  }

  // ---------- number drills ----------
  function renderDrill() {
    head(ss.n / ss.total);
    var q = ss.q; if (!q) { q = ss.q = D.make(ss.part, ss.last); ss.last = [q.kind].concat(ss.last).slice(0, 3); }
    var ch = choices(q.opts, function (ok) {
      tally('d_' + ss.part, ok); ss.n++; delete ss.q; if (ok) { ss.good++; gain(XP_DRILL); }
      persist(); head(ss.n / ss.total);
      feedback(ok ? 'ok' : 'no', ok ? praise() + ' +' + XP_DRILL + ' XP' : 'Not quite', esc(q.why), 'Continue', render); reveal($('sBody').querySelector('.opt.right'));
    });
    body(phase(ss.part === 'pre' ? 'Odds' : 'Maths', (ss.n + 1) + ' of ' + ss.total) + '<div class="enter"><h2 class="question">' + esc(q.q) + '</h2>' + ch.html + '</div>'); foot(''); ch.bind();
  }
  function renderTrainDone() {
    var k = ss.kind, again = k === 'drill' ? 'drill:' + ss.part : k === 'range' ? 'range:' + ss.mode : 'play', stats, title, sub, n;
    if (k === 'play') { var a = Math.round(ss.scores.reduce(function (x, y) { return x + y; }, 0) / ss.scores.length); n = a >= 90 ? 3 : a >= 70 ? 2 : 1; title = a >= 90 ? 'Solver-like!' : 'Session done!'; sub = 'You kept ' + a + '% of the points on offer.'; stats = [['+' + ss.xp, 'XP'], [a + '%', 'solver score']]; }
    else { var c = Math.round(ss.good / ss.total * 100); n = c >= 90 ? 3 : c >= 70 ? 2 : 1; title = c >= 90 ? 'Sharp!' : 'Session done!'; sub = ss.good + ' of ' + ss.total + (k === 'range' ? ' right first time.' + (ss.fixed ? ' You fixed the rest.' : '') : ' right.'); stats = [['+' + ss.xp, 'XP'], [c + '%', k === 'range' ? 'right first time' : 'right']]; }
    head(1); delete S.rt[trainerKey(ss)];
    done(title, sub, n, stats, ['Go again', function () { act(again); }]); ss = { kind: 'done' }; save();
  }

  // ---------- grids ----------
  // get(hand) -> null (not in range) or [share raise, share call, weight 0..1]
  var TIPS = {}, tipN = 0;
  function tipText(names, x, g) { // 'KQo 3-bet 50%, fold 50%'
    if (!g) return '<b>' + x + '</b> not in this range';
    var f = [g[0], g[1], Math.max(0, 1 - g[0] - g[1])].map(function (v) { return Math.round(v * 100); }), on = [0, 1, 2].filter(function (k) { return f[k] > 0; });
    return '<b>' + x + '</b> ' + (on.length === 1 ? 'always ' + names[on[0]].toLowerCase() : on.map(function (k) { return names[k].toLowerCase() + ' ' + f[k] + '%'; }).join(', '));
  }
  function grid(get, mark, label, names) {
    var h = '', id = ++tipN; TIPS[id] = function (x) { return tipText(names, x, get(x)); };
    RG.hands.forEach(function (x) {
      var g = get(x), st = '', cls = 'c';
      if (!g) cls += ' none';
      else {
        var r = Math.round(g[0] * 100), c = Math.round(g[1] * 100);
        if (r > 99) cls += ' r'; else if (c > 99) cls += ' k'; else if (r + c > 0) { cls += ' m'; st = ' style="background:linear-gradient(to right,var(--raise) ' + r + '%,var(--call) ' + r + '% ' + (r + c) + '%,var(--fold) ' + (r + c) + '%)"'; }
      }
      if (x === mark) cls += ' mark';
      h += '<i class="' + cls + '"' + st + '>' + x + '</i>';
    });
    return '<div class="tip" role="status">' + (mark ? TIPS[id](mark) : 'Tap a hand to see it bigger') + '</div><div class="grid13" data-g="' + id + '" role="img" aria-label="' + esc(label) + '">' + h + '</div>';
  }
  function legend(items) { return '<div class="legend2">' + items.map(function (i) { return '<span><i style="background:var(--' + i[0] + ')"></i>' + i[1] + '</span>'; }).join('') + '</div>'; }

  // ---------- preflop ranges ----------
  var SEATS = ['LJ', 'HJ', 'CO', 'BN', 'SB', 'BB'];
  var POS = { LJ: 'lojack', HJ: 'hijack', CO: 'cutoff', BN: 'button', SB: 'small blind', BB: 'big blind' };
  function at(h) { return (h === 'BN' ? 'on the ' : 'in the ') + POS[h]; }
  var MODES = [
    { id: 'rfi', t: 'Opening', s: 'Everyone folds to you' }, { id: 'def', t: 'Facing a raise', s: '3-bet, call or fold' },
    { id: 'v3b', t: 'Facing a 3-bet', s: 'You raised, they re-raised' }, { id: 'v4b', t: 'Facing a 4-bet', s: 'All-in, call or fold' },
    { id: 'pf', t: 'Jam or fold', s: 'Heads-up, 3 to 15bb' }
  ];
  var CH = {}, IX = {}; RG.hands.forEach(function (h, i) { IX[h] = i; });
  RG.charts.forEach(function (c) { CH[c.id] = c; });
  OD.pf.forEach(function (d) { ['jam', 'call'].forEach(function (k) { CH['pf_' + k + '_' + d.bb] = { id: 'pf_' + k + '_' + d.bb, g: 'pf', k: k, bb: d.bb, h: k === 'jam' ? 'SB' : 'BB', v: k === 'jam' ? 'BB' : 'SB', x: d[k] }; }); });
  function byMode(m) { return Object.keys(CH).map(function (k) { return CH[k]; }).filter(function (c) { return c.g === m; }); }
  function base(c, h) { return c.b ? +c.b[IX[h]] / 2 : 1; }
  // [raise, call, fold]
  function mix(c, h) {
    var i = IX[h];
    if (c.g === 'pf') { var f = parseInt(c.x[i], 16) / 10; if (f < 0.15) f = 0; if (f > 0.85) f = 1; return c.k === 'jam' ? [f, 0, 1 - f] : [0, f, 1 - f]; }
    var d = +c.s[i], r = (d % 3) / 2, k = Math.floor(d / 3) / 2; return [r, k, 1 - r - k];
  }
  function info(c) { // words and sizes for a chart
    var h = c.h, v = c.v, blind = v === 'SB' || v === 'BB', limp = c.id === 'limp_BB_SB';
    if (c.g === 'pf') return { t: c.bb + 'bb heads-up: ' + (c.k === 'jam' ? 'SB jam' : 'BB call'), q: c.k === 'jam' ? 'Heads-up, ' + c.bb + 'bb each. You are the small blind. Jam or fold?' : 'Heads-up, ' + c.bb + 'bb each. The small blind goes all-in. Call or fold?', b: c.k === 'jam' ? { SB: 50, BB: 100 } : { SB: c.bb * 100, BB: 100 }, a: c.k === 'jam' ? ['Jam ' + c.bb + 'bb', null, 'Fold'] : [null, 'Call', 'Fold'], n: c.k === 'jam' ? ['Jam', '', 'Fold'] : ['', 'Call', 'Fold'] };
    if (c.g === 'rfi') return { t: h + ' opening', q: 'Folded to you ' + at(h) + '. What do you do?', b: { SB: 50, BB: 100 }, a: h === 'SB' ? ['Raise to 3bb', 'Limp', 'Fold'] : ['Raise to 2.5bb', null, 'Fold'], n: ['Raise', 'Limp', 'Fold'] };
    var open = v === 'SB' ? 300 : 250, b = { SB: 50, BB: 100 };
    if (c.g === 'def') {
      if (limp) return { t: 'BB vs SB limp', q: 'The small blind limps. You are in the big blind.', b: { SB: 100, BB: 100 }, a: ['Raise to 3.5bb', 'Check', null], n: ['Raise', 'Check', ''] };
      b[v] = open; var three = h === 'BB' ? (v === 'SB' ? 9 : 10) : h === 'SB' ? 10 : 8.5;
      return { t: h + ' vs ' + v + ' open', q: 'The ' + POS[v] + ' opens to ' + bb(open) + '. You are ' + at(h) + '.', b: b, a: ['3-bet to ' + three + 'bb', 'Call', 'Fold'], n: ['3-bet', 'Call', 'Fold'] };
    }
    if (c.g === 'v3b') {
      b[h] = h === 'SB' ? 300 : 250; b[v] = h === 'SB' ? 900 : blind ? 1000 : 850;
      return { t: h + ' vs ' + v + ' 3-bet', q: 'You open from the ' + POS[h] + '. The ' + POS[v] + ' 3-bets to ' + bb(b[v]) + '.', b: b, a: ['4-bet to ' + (h === 'SB' ? 24 : 23) + 'bb', 'Call', 'Fold'], n: ['4-bet', 'Call', 'Fold'] };
    }
    b[v] = v === 'SB' ? 2400 : 2300; b[h] = v === 'SB' ? 900 : h === 'BB' || h === 'SB' ? 1000 : 850;
    return { t: h + ' vs ' + v + ' 4-bet', q: 'You 3-bet the ' + POS[v] + '. They 4-bet to ' + bb(b[v]) + '.', b: b, a: ['All-in 100bb', 'Call', 'Fold'], n: ['All-in', 'Call', 'Fold'] };
  }
  function totals(c) { var r = 0, k = 0, n = 0; RG.hands.forEach(function (h) { var w = P.combos(h) * base(c, h), m = mix(c, h); r += w * m[0]; k += w * m[1]; n += w; }); return [Math.round(r / n * 100), Math.round(k / n * 100), Math.round((n - r - k) / n * 100)]; }
  function chartView(c, mark) {
    var i = info(c), t = totals(c), leg = [];
    if (i.a[0]) leg.push(['raise', i.n[0] + ' ' + t[0] + '%']); if (i.a[1] && t[1]) leg.push(['call', i.n[1] + ' ' + t[1] + '%']); if (i.a[2]) leg.push(['fold', i.n[2] + ' ' + t[2] + '%']);
    return grid(function (h) { var b = base(c, h); return b ? mix(c, h) : null; }, mark, i.t + ' chart: ' + leg.map(function (l) { return l[1]; }).join(', '), i.n) + legend(leg);
  }
  function shape(h) {
    var a = P.R.indexOf(h[0]), b = P.R.indexOf(h[1]);
    if (a === b) return a >= 9 ? 'bigpair' : a >= 5 ? 'midpair' : 'smallpair';
    var s = h[2] === 's', gap = a - b;
    if (b >= 8) return s ? 'sbroad' : 'obroad';
    if (a === 12) return s ? (b <= 3 ? 'wheel' : 'sace') : 'oace';
    return s ? (gap <= 2 ? 'conn' : 'suited') : 'offsuit';
  }
  function why(c, h, m) {
    var t = totals(c), s = shape(h), i = info(c), out, best = m[0] >= m[1] && m[0] >= m[2] ? 0 : m[1] >= m[2] ? 1 : 2, mixed = m.filter(function (x) { return x > 0; }).length > 1;
    if (mixed) { var names = [0, 1, 2].filter(function (k) { return m[k] > 0; }).map(function (k) { return i.n[k].toLowerCase(); }); return h + ' is a borderline hand here: ' + names.join(' and ') + ' are both fine.'; }
    if (c.g === 'pf') {
      if (c.k === 'jam') return best === 0 ? 'At ' + c.bb + 'bb the small blind jams about ' + t[0] + '% of hands, and ' + h + ' is one of them.' : h + ' is outside the ' + t[0] + '% jam range. It wins too rarely when called.';
      return best === 1 ? 'The jam is wide, so about ' + t[1] + '% of hands can call at ' + c.bb + 'bb. ' + h + ' has the price.' : h + ' doesn’t have enough equity against a jam. Call about ' + t[1] + '% at ' + c.bb + 'bb.';
    }
    var F = { smallpair: 'Small pairs rarely make a set, and need cheap pots.', midpair: 'It often faces overcards and can’t take much heat.', bigpair: 'Big pairs want money in now.', sbroad: 'Suited high cards make strong pairs and draws.', obroad: 'Offsuit high cards are often dominated.', wheel: 'It blocks AA and AK and can still make straights and flushes.', sace: 'Suited aces can make the nut flush.', oace: 'Weak offsuit aces are often dominated.', conn: 'It plays well after the flop, but needs the right price.', suited: 'Being suited alone isn’t enough here.', offsuit: 'Offsuit and low hands win far less than their raw equity.' };
    if (c.g === 'rfi') {
      if (best === 0) out = h + ' is inside the ' + t[0] + '% opening range of the ' + POS[c.h] + '.' + (s === 'conn' || s === 'smallpair' ? ' It helps you hit all kinds of boards.' : '');
      else if (best === 1) out = 'The small blind limps hands like ' + h + ': playable at a discount, not strong enough to raise.';
      else out = 'The ' + POS[c.h] + ' opens only ' + t[0] + '%. ' + F[s];
    } else if (c.g === 'def') {
      var only = !t[1];
      if (c.id === 'limp_BB_SB') out = best === 0 ? 'Punish the limp with your best hands and some easy raise-folds.' : 'Take the free flop in position with ' + h + '.';
      else if (best === 0) out = only ? 'This seat plays 3-bet or fold, and ' + h + ' is strong enough.' : s === 'wheel' ? 'A classic 3-bet bluff. ' + F.wheel : s !== 'bigpair' && s !== 'sbroad' && s !== 'midpair' && h !== 'AKo' && h !== 'AQo' ? 'A 3-bet bluff: decent blockers or playability, and nice when they fold.' : 'Good enough to raise for value and too good to play passively.';
      else if (best === 1) out = c.h === 'BB' ? 'You close the action at a discount, so ' + h + ' can call.' : 'You have position. ' + h + ' plays well after the flop and hates a 4-bet.';
      else out = only && (s === 'sbroad' || s === 'midpair' || s === 'conn' || s === 'smallpair' || s === 'sace') ? 'No flat calls from this seat: you could be squeezed. ' + h + ' is just below the 3-bet range.' : 'Defend only ' + (t[0] + t[1]) + '% against the ' + POS[c.v] + '. ' + F[s];
    } else if (c.g === 'v3b') {
      var ip = SEATS.indexOf(c.v) > 3;
      if (best === 0) out = s === 'bigpair' || h === 'AKs' || h === 'AKo' ? 'It wants the money in.' : 'A good 4-bet bluff. ' + (h[0] === 'A' ? 'Its ace blocks AA and AK.' : 'It blocks strong hands.');
      else if (best === 1) out = ip ? 'You have position, so calling is your main defence. ' + h + ' realises its equity well.' : 'Strong enough to continue, but it doesn’t want to face a jam.';
      else out = 'You fold about ' + t[2] + '% here. ' + (s === 'smallpair' || s === 'conn' || s === 'suited' ? 'The price is too high for a hand that needs to improve.' : F[s]);
    } else {
      if (best === 0) out = s === 'wheel' ? 'A good jam bluff. ' + F.wheel : 'It is happy to get all the money in.';
      else if (best === 1) out = h[0] + h[1] === 'AA' ? 'Trap: calling with aces keeps their bluffs in.' : 'The pot is big and ' + h + ' has the equity to call.';
      else out = 'It was a bluff or a thin 3-bet. Let it go: you still continue ' + (t[0] + t[1]) + '% of the time.';
    }
    return out;
  }
  function mixed(m) { return m.filter(function (x) { return x > 0; }).length > 1; }
  function verdict(i, h, m, best) {
    if (mixed(m)) return h + ': ' + [0, 1, 2].filter(function (k) { return m[k] > 0; }).map(function (k) { return i.n[k].toLowerCase(); }).join(' or ');
    var n = i.n[best].toLowerCase(); return h + ' is ' + (n === 'all-in' ? 'an ' : 'a ') + n;
  }
  function renderMenu() {
    head(0, 'Range trainer');
    var o = S.tr.r_rfi, isNew = !o || o[1] < N_RANGE, sv = saved('range'), all = { id: 'mix', t: 'Smart mix', s: 'All five spots, weak ones first' };
    var big = function (act, t, s, c) { return '<button class="btn ' + c + '" data-act="' + act + '"><span>' + t + '</span><small>' + s + '</small></button>'; };
    body((sv ? big('carry:range', 'Carry on', whereAt(sv), 'primary') : '') +
      (isNew ? big('range:rfi', 'Start here: Opening', 'Everyone folds to you. ' + N_RANGE + ' hands, about 3 min', sv ? 'secondary' : 'primary') : big('range:mix', 'Smart mix', N_RANGE + ' hands, weak spots first, about 3 min', sv ? 'secondary' : 'primary')) +
      '<h2 class="sect">Or pick one spot</h2><div class="list">' + (isNew ? MODES.slice(1).concat(all) : MODES).map(function (m) { return '<button class="unit" data-act="range:' + m.id + '"><div class="unit-text"><div class="unit-title">' + m.t + '</div><div class="unit-meta">' + m.s + '</div></div><span class="pct">' + pctText('r_' + m.id) + '</span>' + CHEV + '</button>'; }).join('') + '</div>');
    foot('');
  }
  $('sBody').addEventListener('click', function (e) { var b = e.target.closest('[data-act]'); if (b && ss) { if (b.dataset.act.indexOf('chart:') === 0) openSession({ kind: 'chart', id: b.dataset.act.slice(6), from: 1, top: $('sBody').scrollTop }); else act(b.dataset.act); } });

  $('sBody').addEventListener('click', function (e) { // tap a hand in a chart
    var c = e.target.closest('.grid13 .c'); if (!c) return; var g = c.parentNode, o = g.querySelector('.sel'); if (o) o.classList.remove('sel');
    c.classList.add('sel'); g.previousElementSibling.innerHTML = TIPS[g.dataset.g](c.textContent);
  });
  $('sBody').addEventListener('click', function (e) { // opened word help scrolls into view
    var d = e.target.closest('.help summary'); if (d) requestAnimationFrame(function () { var w = d.nextElementSibling; if (d.parentNode.open && w) reveal(w); });
  });

  function startRange(mode) { openSession({ kind: 'range', mode: mode, n: 0, total: N_RANGE, good: 0, fixed: 0, xp: 0, redo: [], seen: {}, last: '' }); }
  function pickMode() { // weaker or newer modes come up more often
    var w = MODES.map(function (m) { var t = S.tr['r_' + m.id]; return t && t[1] > 5 ? 1.15 - t[0] / t[1] : 0.6; }), sum = w.reduce(function (a, b) { return a + b; }, 0), x = Math.random() * sum;
    for (var i = 0; i < w.length; i++) { x -= w[i]; if (x <= 0) return MODES[i].id; } return 'rfi';
  }
  function edge(c, h) { // neighbours that play differently make a hand worth asking
    var i = IX[h], r = Math.floor(i / 13), k = i % 13, a = mix(c, h).join(), n = 0;
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { var y = r + d[0], x = k + d[1]; if (y < 0 || x < 0 || y > 12 || x > 12) return; var o = RG.hands[y * 13 + x]; if (base(c, o) && mix(c, o).join() !== a) n++; });
    return n;
  }
  // New hands first, never the same one twice. Missed hands wait until all of them are done.
  function nextSpot() {
    if (ss.n >= ss.total) return ss.redo[0];
    if (ss.cur) return ss.cur;
    for (var i = 0, s; i < 60; i++) { s = pickSpot(); if (!ss.seen[s.c + '|' + s.h]) break; }
    ss.seen[s.c + '|' + s.h] = 1; return (ss.cur = s);
  }
  function pickSpot() {
    var mode = ss.mode === 'mix' ? pickMode() : ss.mode, old = Object.keys(S.miss).filter(function (k) { var c = CH[k.split('|')[0]]; return c && c.g === mode && !ss.seen[k]; });
    if (old.length && Math.random() < 0.35) { var o = pick(old).split('|'); return { c: o[0], h: o[1] }; }
    var c = pick(byMode(mode)), want = pick([0, 1, 2]), pool = [];
    RG.hands.forEach(function (h) { if (!base(c, h)) return; var m = mix(c, h); if (m[want] <= 0) return; var w = 1 + 3 * edge(c, h); if (c.g === 'rfi' && want === 2 && !edge(c, h)) w = 0.15; pool.push([h, w * (m[want] === 1 ? 1 : 0.5)]); });
    if (!pool.length) return pickSpot();
    var sum = pool.reduce(function (a, b) { return a + b[1]; }, 0), x = Math.random() * sum;
    for (var i = 0; i < pool.length; i++) { x -= pool[i][1]; if (x <= 0) return { c: c.id, h: pool[i][0] }; }
    return { c: c.id, h: pool[0][0] };
  }
  function renderRange() {
    head((ss.good + ss.fixed) / ss.total);
    var again = ss.n >= ss.total, sp = nextSpot(), c = CH[sp.c], h = sp.h, i = info(c), hole = P.deal(h), m = mix(c, h);
    ss.last = c.id + '|' + h;
    var seats = c.g === 'pf' ? ['SB', 'BB'] : SEATS, pot = 0; Object.keys(i.b).forEach(function (k) { pot += i.b[k]; });
    var live = {}; live[c.h] = 1; if (c.v) live[c.v] = 1; if (c.g === 'rfi' || c.g === 'def') seats.forEach(function (s, k) { if (k > seats.indexOf(c.h)) live[s] = 1; });
    body(phase(again ? 'Missed hands' : MODES.filter(function (x) { return x.id === c.g; })[0].t, again ? ss.redo.length + ' left' : (ss.n + 1) + ' of ' + ss.total) +
      '<div class="enter">' + table({ seats: seats, hero: c.h, hole: hole, bets: i.b, live: live, pot: pot, back: c.v }) + '<h2 class="question small">' + esc(i.q) + '</h2><div id="after"></div></div>');
    foot('<div class="acts">' + [2, 1, 0].filter(function (k) { return i.a[k]; }).map(function (k) { return '<button class="btn act a' + k + '" data-k="' + k + '">' + i.a[k] + '</button>'; }).join('') + '</div>');
    Array.prototype.forEach.call($('sFoot').querySelectorAll('.act'), function (b) { b.addEventListener('click', function () {
      if (answered) return; answered = true;
      var k = +b.dataset.k, ok = m[k] > 0, key = c.id + '|' + h, w = why(c, h, m), best = m[0] >= m[1] && m[0] >= m[2] ? 0 : m[1] >= m[2] ? 1 : 2, x = ok ? XP_DRILL : 0;
      if (again) ss.redo.shift(); else { tally('r_' + c.g, ok); ss.n++; delete ss.cur; }
      if (ok) { if (again) ss.fixed++; else ss.good++; gain(x); delete S.miss[key]; }
      else { S.miss[key] = 1; ss.redo.push({ c: c.id, h: h }); }
      persist(); head((ss.good + ss.fixed) / ss.total);
      feedback(ok ? 'ok' : 'no', ok ? praise() + ' +' + x + ' XP' : verdict(i, h, m, best), esc(ok || !mixed(m) ? w : 'A borderline hand, so both are fine. Only ' + i.n[k].toLowerCase() + ' is wrong.') + (ok ? '' : ' It comes back at the end.'), 'Continue', render);
      var a = $('after');
      if (ok) { a.innerHTML = '<button class="link-btn" id="show">Show the full range</button>'; $('show').addEventListener('click', function () { a.innerHTML = '<div class="rise"><div class="cap">' + i.t + '</div>' + chartView(c, h) + '</div>'; reveal(a); }); }
      else { a.innerHTML = '<div class="rise"><div class="cap">' + i.t + '</div>' + chartView(c, h) + '</div>'; reveal(a); }
    }); });
  }
  function renderCharts() {
    head(0, 'Range charts');
    var seat = S.seat || 'BN', cap = function (t) { return t[0].toUpperCase() + t.slice(1); };
    var pills = function (list, name) { return '<div class="chipgrid">' + list.map(function (c) { return '<button class="pill" data-act="chart:' + c.id + '">' + name(c) + '</button>'; }).join('') + '</div>'; };
    var h = '<div class="cap">Which seat are you in?</div><div class="seats">' + SEATS.concat('pf').map(function (x) { return '<button class="seatbtn' + (x === seat ? ' on' : '') + '" data-seatpick="' + x + '" aria-pressed="' + (x === seat) + '">' + (x === 'pf' ? '<b>Jam or fold</b><small>Two players, 3 to 15bb</small>' : '<b>' + x + '</b><small>' + cap(POS[x]) + '</small>') + '</button>'; }).join('') + '</div>';
    if (seat === 'pf') h += ['jam', 'call'].map(function (k) { return '<h2 class="sect">' + (k === 'jam' ? 'Small blind: jam?' : 'Big blind: call a jam?') + '</h2>' + pills(byMode('pf').filter(function (c) { return c.k === k; }), function (c) { return c.bb + 'bb'; }); }).join('');
    else MODES.slice(0, 4).forEach(function (m) {
      var l = byMode(m.id).filter(function (c) { return c.h === seat; });
      if (l.length) h += '<h2 class="sect">' + m.t + '</h2>' + pills(l, function (c) { return m.id === 'rfi' ? 'Folded to you' : c.id === 'limp_BB_SB' ? 'SB limps' : 'vs ' + c.v; });
    });
    body(h);
    foot(''); if (ss.top) $('sBody').scrollTop = ss.top;
  }
  $('sBody').addEventListener('click', function (e) { var b = e.target.closest('[data-seatpick]'); if (b) { S.seat = b.dataset.seatpick; ss.top = 0; save(); render(); } });
  function renderChart() {
    var c = CH[ss.id], i = info(c); head(0, i.t);
    var note = { rfi: 'Position is everything: fewer players behind means more hands.', def: c.h === 'BB' ? 'The big blind closes the action at a discount, so it calls a lot.' : c.h === 'BN' ? 'The button is the one seat outside the blinds that calls.' : 'This seat plays 3-bet or fold.', v3b: SEATS.indexOf(c.v) > 3 && c.h !== 'SB' ? 'In position: mostly call.' : 'Out of position: 4-bet more, call less.', v4b: 'Mostly calls. Only hands that were 3-bet are shown.', pf: 'Chips only: tighten up when prize money is at stake.' }[c.g];
    body('<p class="spot">' + i.q.replace(/ What do you do\?$/, '') + '</p><div class="wide">' + chartView(c) + '</div><p class="foot-note">' + note + (c.g === 'pf' ? '' : ' Split cells are mixed: both plays are fine.') + '</p>');
    foot('<button class="btn primary" id="bk">Back to charts</button>');
    $('bk').addEventListener('click', function () { openSession({ kind: 'charts', top: ss.top }); });
  }

  // ---------- the table ----------
  var XY = { 6: [[50, 100], [6, 68], [6, 24], [50, 4], [94, 24], [94, 68]], 2: [[50, 100], [50, 4]] };
  function card(id, cls) { return '<span class="pc ' + id[1] + ' ' + (cls || '') + '" role="img" aria-label="' + (P.rankName(P.R.indexOf(id[0]))) + ' of ' + P.SUIT[id[1]] + '"><b>' + (id[0] === 'T' ? '10' : id[0]) + '</b><i>' + P.SYM[id[1]] + '</i></span>'; }
  function two(s, cls) { return s.match(/../g).map(function (x) { return card(x, cls); }).join(''); }
  function table(o) {
    var k = o.seats.indexOf(o.hero), n = o.seats.length, h = '<div class="felt n' + n + '"><div class="oval"></div>';
    for (var j = 0; j < n; j++) {
      var s = o.seats[(k + j) % n], xy = XY[n][j], on = o.live[s], bet = o.bets[s], dx = 50 + (xy[0] - 50) * (n === 6 && j % 3 ? (s === o.back ? 0.43 : 0.5) : 1), dy = j === 0 ? 58 : xy[1] === 4 ? 32 : 50 + (xy[1] - 50) * 0.75;
      if (j) h += '<div class="seat' + (on ? '' : ' out') + (s === o.back ? ' foe' : '') + '" style="left:' + xy[0] + '%;top:' + xy[1] + '%" data-seat="' + s + '"><b>' + s + '</b>' + (s === o.back ? '<span class="backs"><i></i><i></i></span>' : '') + '</div>';
      if (bet) h += '<div class="bet" data-bet="' + s + '" style="left:' + dx + '%;top:' + dy + '%"><i></i>' + bb(bet).replace('bb', '') + '</div>';
      if (s === 'BN' || (n === 2 && s === 'SB')) h += '<div class="dealer" style="left:' + (j === 0 ? 78 : xy[0] === 50 ? 64 : xy[0] < 50 ? 20 : 80) + '%;top:' + (j === 0 ? 84 : xy[1] === 4 ? 14 : xy[1] + (xy[1] < 50 ? 21 : 13)) + '%" aria-label="Dealer button">D</div>';
    }
    return h + '<div class="mid">' + (o.board === undefined ? '' : '<div class="board" id="board">' + o.board + '</div>') + '<div class="pot" id="pot">Pot ' + bb(o.pot) + '</div></div>' +
      '<div class="me"><div class="hole">' + two(o.hole) + '</div><b class="mypos">' + o.hero + (o.stack ? ' · ' + o.stack : '') + '</b></div></div>';
  }

  // ---------- play the solver ----------
  var FORM = {
    BN_BB: ['BB', 'BN', 'The button opened, the big blind called.'], CO_BB: ['BB', 'CO', 'The cutoff opened, the big blind called.'], LJ_BB: ['BB', 'LJ', 'The lojack opened, the big blind called.'],
    SB_BB: ['SB', 'BB', 'The small blind raised, the big blind called.'], BB3_BN: ['BB', 'BN', '3-bet pot: the big blind re-raised, the button called.'], BN3_CO: ['CO', 'BN', '3-bet pot: the button re-raised, the cutoff called.']
  };
  var HANDS = []; SPOTS.forEach(function (s) { s.hands.forEach(function (h) { h.spot = s; HANDS.push(h); }); });
  function startPlay() {
    // fresh hands first, a mix of spots
    var pool = shuffle(HANDS).sort(function (a, b) { return (S.played[a.id] || 0) - (S.played[b.id] || 0); }), ids = [], used = {};
    pool.forEach(function (h) { if (ids.length < N_PLAY && !used[h.spot.id]) { used[h.spot.id] = 1; ids.push(h.id); } });
    openSession({ kind: 'play', n: 0, ids: ids, xp: 0, scores: [] });
  }
  var G = null; // the hand being played
  function renderPlay() {
    var h = HANDS.filter(function (x) { return x.id === ss.ids[ss.n]; })[0], sp = h.spot, f = FORM[sp.form];
    G = { h: h, sp: sp, me: f[h.s], foe: f[1 - h.s], names: f, i: 0, pot: sp.pot, put: [0, 0], paid: [0, 0], board: sp.flop, path: '', pts: [], street: 0, over: null, log: [f[2]] };
    head(ss.n / ss.ids.length);
    var live = {}; live[G.me] = live[G.foe] = 1;
    body(phase('Hand ' + (ss.n + 1) + ' of ' + ss.ids.length, G.me + (h.s === 1 ? ' · in position' : ' · out of position')) +
      '<div class="enter">' + table({ seats: [G.me, G.foe], hero: G.me, hole: h.c, bets: {}, live: live, pot: G.pot, back: G.foe, board: two(G.board), stack: bb(sp.st) }) + '<p class="log" id="log"></p><p class="say" id="say">' + f[2] + '</p><div id="after"></div></div>');
    foot('');
    if (ss.at) { // carry on mid-hand: replay what already happened
      G.pts = (ss.pts || []).slice(); while (G.i < ss.at) advance(h.l[G.i]);
      say('Back where you left off.');
    }
    later(step, 700);
  }
  function mySeat() { return G.h.s; }
  function drawBets() {
    Array.prototype.forEach.call($('sBody').querySelectorAll('.bet'), function (b) { b.remove(); });
    var felt = $('sBody').querySelector('.felt');
    [0, 1].forEach(function (p) { if (!G.put[p]) return; var d = document.createElement('div'); d.className = 'bet pop'; d.style.cssText = 'left:' + (p === mySeat() ? 21 : 81) + '%;top:' + (p === mySeat() ? 77 : 17) + '%'; d.innerHTML = '<i></i>' + bb(G.put[p]).replace('bb', ''); felt.appendChild(d); });
    $('pot').textContent = 'Pot ' + bb(G.pot + G.put[0] + G.put[1]);
    var left = G.sp.st - G.paid[mySeat()] - G.put[mySeat()]; $('sBody').querySelector('.mypos').textContent = G.me + ' · ' + bb(Math.max(0, left));
  }
  function apply(p, a) { // -> words
    var k = a[0], v = +a.slice(1), pot = G.pot + G.put[0] + G.put[1], to = G.put[1 - p], txt;
    if (k === 'x') txt = 'checks'; else if (k === 'f') { txt = 'folds'; G.over = p; }
    else if (k === 'c') { G.put[p] = to; txt = 'calls'; }
    else { G.put[p] = v; txt = k === 'a' ? 'goes all-in for ' + bb(v) : k === 'b' ? 'bets ' + bb(v) + ' (' + Math.round(v / pot * 100) + '% pot)' : 'raises to ' + bb(v); }
    G.path += a + '-'; drawBets(); return txt;
  }
  function label(a, pot, p) {
    var k = a[0], v = +a.slice(1);
    if (k === 'x') return 'Check'; if (k === 'f') return 'Fold'; if (k === 'c') return 'Call ' + bb(G.put[1 - p] - G.put[p]);
    if (k === 'a') return 'All-in ' + bb(v); if (k === 'r') return 'Raise to ' + bb(v); return 'Bet ' + bb(v) + ' (' + Math.round(v / pot * 100) + '%)';
  }
  function say(t, turn) { var s = $('say'); if (s) { $('log').textContent = (turn ? G.log : G.log.filter(function (x) { return x !== t; })).join(' '); s.textContent = t; s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); } }
  // Play the next scripted event, note it in the log for this street and return the words
  function advance(s) {
    var t; G.i++;
    if (s.v) t = G.foe + ' ' + apply(1 - mySeat(), s.v) + '.';
    else if (s.card) {
      G.pot += G.put[0] + G.put[1]; G.paid[0] += G.put[0]; G.paid[1] += G.put[1]; G.put = [0, 0]; G.board += s.card; G.street++; G.path = 'later'; G.log = [];
      $('board').insertAdjacentHTML('beforeend', card(s.card, 'pop')); drawBets(); t = (G.board.length === 8 ? 'Turn' : 'River') + ': ' + P.rankName(P.R.indexOf(s.card[0])) + ' of ' + P.SUIT[s.card[1]] + '.';
    } else {
      var a = s.a.length === 1 ? s.a[0] : s.a[s.h]; t = 'You ' + second(a, G.pot + G.put[0] + G.put[1]) + '.'; apply(mySeat(), a);
    }
    G.log.push(t); return t;
  }
  function step() {
    if (!ss || ss.kind !== 'play') return;
    var L = G.h.l, s = L[G.i];
    if (!s || G.over !== null) return endHand();
    if (s.v || s.card || s.a.length === 1) { say(advance(s)); return later(step, 600); }
    decide(s);
  }
  function decide(s) {
    answered = false; var p = mySeat(), pot = G.pot + G.put[0] + G.put[1];
    ss.at = G.i; ss.pts = G.pts; persist();
    say('Your turn. You have ' + P.describe(G.h.c, G.board) + '.', true);
    $('after').innerHTML = '';
    foot('<div class="acts n' + s.a.length + '">' + s.a.map(function (a, i) { return '<button class="btn act a' + (a[0] === 'f' ? 2 : a[0] === 'x' || a[0] === 'c' ? 1 : 0) + '" data-i="' + i + '">' + label(a, pot, p) + '</button>'; }).join('') + '</div>');
    Array.prototype.forEach.call($('sFoot').querySelectorAll('.act'), function (b) { b.addEventListener('click', function () { if (!answered) { answered = true; grade(s, +b.dataset.i, pot); } }); });
  }
  // points: how close to the solver, by frequency first and then by EV lost as a share of the pot
  function judge(s, i, pot) {
    var best = Math.max.apply(null, s.e), loss = Math.max(0, best - s.e[i]) / pot, f = s.f[i];
    if (f >= 0.5 || f === Math.max.apply(null, s.f)) return { p: 100, t: 'Solver’s choice', c: 'ok', loss: loss };
    if (f >= 0.12 || loss < 0.005) return { p: 100, t: 'Also fine', c: 'ok', loss: loss };
    if (loss < 0.03) return { p: 75, t: 'Close', c: 'near', loss: loss };
    if (loss < 0.12) return { p: 35, t: 'Mistake', c: 'no', loss: loss };
    return { p: 0, t: 'Big mistake', c: 'no', loss: loss };
  }
  function grade(s, i, pot) {
    var g = judge(s, i, pot), p = mySeat(), names = s.a.map(function (a) { return label(a, pot, p); }), top = s.f.indexOf(Math.max.apply(null, s.f));
    G.pts.push(g.p); if (g.p === 100) gain(XP_DRILL); ss.at = G.i + 1; ss.pts = G.pts; persist();
    var bars = s.a.map(function (a, k) { var l = Math.max(0, Math.max.apply(null, s.e) - s.e[k]); return '<div class="fr' + (k === i ? ' you' : '') + '"><span class="fl">' + names[k] + (k === i ? ' <em>you</em>' : '') + '</span><span class="fb"><i class="a' + (a[0] === 'f' ? 2 : a[0] === 'x' || a[0] === 'c' ? 1 : 0) + '" style="width:' + Math.round(s.f[k] * 100) + '%"></i></span><span class="fv">' + Math.round(s.f[k] * 100) + '%</span><span class="fe">' + (l < Math.max(5, pot * 0.005) ? 'best' : '−' + bb(l)) + '</span></div>'; }).join('');
    var node = G.street === 0 ? G.sp.n[G.path] : null;
    $('after').innerHTML = '<div class="teach"><div class="cap">How often the solver does it, and what each costs</div>' + bars + '<ul class="why">' + reasons(s, top, pot).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' + (node ? '<button class="link-btn" id="show">Show the whole range</button><div id="rg"></div>' : '') + '</div>';
    if (node) $('show').addEventListener('click', function () { $('show').remove(); $('rg').innerHTML = nodeGrid(node); reveal($('rg')); });
    var a = s.a[s.h], cont = s.a[s.h] === s.a[i] ? '' : ' The hand carries on with ' + { x: 'a check', f: 'a fold', c: 'a call', b: 'a bet', r: 'a raise', a: 'an all-in' }[a[0]] + '.';
    var line = g.c === 'ok' ? names[top] + (g.t === 'Also fine' ? ' is the main play, yours is mixed in.' : ' is the main play.') : names[top] + ' is better. You lose about ' + bb(g.loss * pot) + '.';
    feedback(g.c, g.t + (g.p === 100 ? ' +' + XP_DRILL + ' XP' : ''), esc(line + cont), 'Continue', function () { $('after').innerHTML = ''; foot(''); $('sBody').scrollTop = 0; say(advance(s)); later(step, 600); });
    if ($('after').firstChild) reveal($('after').firstChild);
  }
  function second(a, pot) { var k = a[0], v = +a.slice(1); return k === 'x' ? 'check' : k === 'f' ? 'fold' : k === 'c' ? 'call' : k === 'a' ? 'go all-in' : k === 'b' ? 'bet ' + bb(v) + ' (' + Math.round(v / pot * 100) + '% pot)' : 'raise to ' + bb(v); }
  function nodeGrid(n) {
    var hasCall = n.a.indexOf('c') >= 0 || n.a.indexOf('x') >= 0, t = [0, 0, 0];
    n.a.forEach(function (a, k) { t[a[0] === 'f' ? 2 : a[0] === 'x' || a[0] === 'c' ? 1 : 0] += n.f[k]; });
    var leg = [['raise', (n.a.indexOf('x') >= 0 ? 'Bet ' : 'Raise ') + Math.round(t[0] * 100) + '%']]; if (hasCall) leg.push(['call', (n.a.indexOf('x') >= 0 ? 'Check ' : 'Call ') + Math.round(t[1] * 100) + '%']); if (n.a.indexOf('f') >= 0) leg.push(['fold', 'Fold ' + Math.round(t[2] * 100) + '%']);
    return '<div class="rise">' + grid(function (h) { var g = n.g[h]; if (!g) return null; var r = 0, c = 0; n.a.forEach(function (a, k) { if (a[0] === 'x' || a[0] === 'c') c += g[k + 1]; else if (a[0] !== 'f') r += g[k + 1]; }); return [r / 10, c / 10]; }, P.handClass(G.h.c), 'Whole range at this point', n.a.indexOf('x') >= 0 ? ['Bet', 'Check', 'Fold'] : ['Raise', 'Call', 'Fold']) + legend(leg) + '</div>';
  }
  function reasons(s, top, pot) {
    var out = [], a = s.a[top], k = a[0], e = s.q, bk = P.bucket(e), river = G.board.length === 10, facing = s.a.indexOf('f') >= 0, ip = mySeat() === 1, dr = P.draws(G.h.c, G.board).filter(function (d) { return d.indexOf('backdoor') < 0; }).length, pe = Math.round(e * 100);
    var BK = { strong: 'a strong hand', good: 'a good hand', weak: 'a weak hand', trash: 'trash' };
    out.push('You have <b>' + pe + '% equity</b> against their range: ' + BK[bk] + (dr && bk !== 'strong' ? ' with a draw' : '') + '.');
    if (facing) {
      var call = Math.min(G.put[1 - mySeat()] - G.put[mySeat()], G.sp.st), need = Math.round(call / (pot + call) * 100);
      if (k === 'f') out.push('Calling needs <b>' + need + '%</b>. ' + (pe > need ? 'You have it on paper, but this hand won’t realise it all.' : 'You are short of the price.'));
      else if (k === 'c') out.push('Calling needs <b>' + need + '%</b>, so you have the price. ' + (bk === 'strong' ? 'Calling also keeps their bluffs in.' : river ? 'Your hand catches bluffs; raising only folds worse hands.' : 'Raising would fold worse hands and get you called by better.'));
      else out.push(bk === 'strong' ? 'Raise for value: plenty of worse hands can pay.' : dr ? 'Raise as a semi-bluff: you win now or can still get there.' : bk === 'trash' || bk === 'weak' ? 'A good bluff: better hands fold and you have little to lose.' : 'Raise now: this hand has equity but doesn’t want to face more cards.');
    } else if (k === 'x') {
      out.push(bk === 'strong' ? 'Check some monsters: it traps, and it protects your weaker checks.' : river ? (bk === 'good' ? 'Take the showdown: a bet mostly gets called by better.' : 'Give up: they won’t fold often enough.') : ip ? (bk === 'good' ? 'Keep the pot small: this hand hates a check-raise.' : 'Take the free card.') : bk === 'good' ? 'Out of position, keep the pot under control and let them bluff.' : 'Out of position with little equity, check and see.');
    } else {
      var big = +a.slice(1) / pot > 0.6;
      out.push(bk === 'strong' ? 'Bet for value. Pots grow street by street, so start now.' : bk === 'good' ? 'Bet: worse hands can call and overcards have to fold.' : dr ? 'Semi-bluff: fold out better hands, with outs if called.' : 'Bluff: it rarely wins by checking and loses little if raised.');
      if (big) out.push('Big size: your range here is polar, strong hands and bluffs.');
    }
    var mix2 = s.a.map(function (x, j) { return [s.r[j], x[0]]; }), act2 = 0; mix2.forEach(function (x) { if (x[1] !== 'x' && x[1] !== 'f' && x[1] !== 'c') act2 += x[0]; });
    if (facing) { var f = s.r[s.a.indexOf('f')]; out.push('Your whole range folds ' + Math.round(f * 100) + '% here.'); } else out.push('Your whole range bets ' + Math.round(act2 * 100) + '% here.');
    return out;
  }
  function endHand() {
    var h = G.h, me = mySeat(), pts = G.pts.length ? Math.round(G.pts.reduce(function (a, b) { return a + b; }, 0) / G.pts.length) : 100, r;
    if (G.over !== null) { G.log.pop(); r = G.over === me ? 'You folded.' : G.foe + ' folded. You win the pot.'; }
    else { var w = P.winner(h.c, h.v, G.board); r = w > 0 ? 'You win the showdown.' : w < 0 ? G.foe + ' wins the showdown.' : 'Split pot.'; }
    ss.scores.push(pts); S.scores.push(pts); if (S.scores.length > 60) S.scores.shift(); S.played[h.id] = (S.played[h.id] || 0) + 1; ss.n++; ss.at = 0; ss.pts = []; persist(); head(ss.n / ss.ids.length);
    var bs = $('sBody').querySelector('.backs'); if (bs) bs.outerHTML = '<span class="shown">' + two(h.v, 'sm') + '</span>';
    say(r + ' They had ' + P.describe(h.v, G.board) + '.');
    $('after').innerHTML = '<div class="teach"><div class="cap">Solver score for this hand</div><div class="score">' + pts + '%</div><div class="answer sub">' + (pts === 100 ? 'Every decision matched the solver.' : pts >= 70 ? 'Mostly solver-approved.' : 'Judge the decision, not the result. This one is worth playing again.') + '</div></div>';
    feedback(pts >= 70 ? 'ok' : 'near', 'Hand over', 'The result doesn’t matter. The score does.', ss.n < ss.ids.length ? 'Next hand' : 'See your score', render); reveal($('after').firstChild);
  }

  function confetti() {
    if (calm()) return;
    var box = $('confetti'), cols = ['#0a66d8', '#e5484d', '#ff9f0a', '#30d158', '#64d2ff', '#bf5af2'], h = '';
    for (var i = 0; i < 60; i++) h += '<i style="left:' + Math.random() * 100 + '%;background:' + cols[i % cols.length] + ';--x:' + (Math.random() * 160 - 80) + 'px;--r:' + (Math.random() * 900 - 450) + 'deg;--d:' + (1300 + Math.random() * 1100) + 'ms;animation-delay:' + Math.random() * 300 + 'ms"></i>';
    box.innerHTML = h; setTimeout(function () { box.innerHTML = ''; }, 2900);
  }

  document.addEventListener('touchstart', function () {}, { passive: true }); // iOS :active
  function bg() { if (ss) persist(); else save(); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) bg(); else if (!ss) renderHome(); });
  window.addEventListener('pagehide', bg);
  renderHome();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
  window.__t = { guard: function (ms) { GUARD = ms; }, spot: function () { return ss && ss.last; }, why: why, CH: CH, mix: mix, base: base, info: info, HANDS: HANDS, judge: judge, start: function (id) { openSession({ kind: 'play', n: 0, ids: [id], xp: 0, scores: [] }); } };
})();
