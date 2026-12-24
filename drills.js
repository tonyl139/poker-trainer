// Number drills: every question is generated, so they never run out. Each returns {q, opts:[right,...], why}.
(function () {
  'use strict';
  var P = window.Poker, O = window.ODDS;
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function int(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function r0(x) { return Math.round(x); }
  function num(x) { return String(Math.round(x * 10) / 10); }
  // right answer first, then common mistakes, topped up with near misses at least `gap` apart
  function opts(right, traps, gap, fmt, min, max) {
    var out = [right], ok = function (v) { return v >= min && v <= max && out.every(function (o) { return Math.abs(o - v) >= gap; }); };
    traps.forEach(function (t) { if (out.length < 4 && ok(t)) out.push(t); });
    for (var i = 1; out.length < 4 && i < 60; i++) { var v = right + (Math.random() < 0.5 ? -1 : 1) * gap * (1 + Math.floor(i / 6) + Math.random() * 0.4); v = Math.round(v * 10) / 10; if (fmt === pc) v = r0(v); if (ok(v)) out.push(v); }
    return out.map(fmt);
  }
  function pc(x) { return r0(x) + '%'; }
  function bb(x) { return num(x) + 'bb'; }

  var SIZES = [[0.25, 'a quarter pot'], [1 / 3, 'a third of the pot'], [0.5, 'half pot'], [2 / 3, 'two-thirds pot'], [0.75, 'three-quarters pot'], [1, 'the pot'], [1.5, '1.5× pot'], [2, 'twice the pot']];

  var PRE = {
    odds: function () {
      var o = pick([[2.5, 1, 4], [2.5, 1, 4], [3, 1, 4], [2, 1, 3.5], [8.5, 2.5, 12.5], [10, 2.5, 13], [23, 8.5, 33], [22, 10, 32.5]]), call = o[0] - o[1], pot = o[2], need = call / (pot + call) * 100;
      return { q: 'The pot is ' + bb(pot) + ' and it costs ' + bb(call) + ' to call. What equity do you need?', opts: opts(need, [call / pot * 100, call / (pot + 2 * call) * 100, 50], 5, pc, 5, 90),
        why: num(call) + ' ÷ (' + num(pot) + ' + ' + num(call) + ') = ' + pc(need) + '. Your call counts in the final pot.' };
    },
    outs: function () {
      var d = pick([['a flush draw', 9], ['an open-ended straight draw', 8], ['a gutshot', 4], ['a flush draw and a gutshot', 12], ['a flush draw and an open-ender', 15], ['two overcards', 6], ['a pocket pair that needs a set', 2]]), two = Math.random() < 0.6;
      var p = two ? (1 - (47 - d[1]) / 47 * (46 - d[1]) / 46) * 100 : d[1] / 47 * 100;
      return { q: 'On the flop you have ' + d[1] + ' outs (' + d[0] + '). How often do you hit ' + (two ? 'by the river?' : 'on the turn?'), opts: opts(p, [two ? d[1] / 47 * 100 : (1 - (47 - d[1]) / 47 * (46 - d[1]) / 46) * 100, p * 1.35, p * 0.7], 4, pc, 1, 80),
        why: 'Shortcut: outs × ' + (two ? 4 : 2) + ' = ' + d[1] * (two ? 4 : 2) + '%. Exact: ' + num(p) + '%.' };
    },
    combos: function () {
      var k = int(0, 3);
      if (k === 0) { var h = pick(['AA', 'QQ', '77']), c = P.rankName(P.R.indexOf(h[0])); return { q: 'You hold one ' + c + '. How many combos of ' + h + ' can they have?', opts: ['3', '6', '4', '1'], why: '3 cards left make 3 pairs. One blocker cuts a pair from 6 combos to 3.' }; }
      if (k === 1) { var a = pick(['AK', 'AQ', 'KQ']), one = P.rankName(P.R.indexOf(a[0])), two = P.rankName(P.R.indexOf(a[1])); return { q: 'You hold one ' + one + ' and no ' + two + '. How many combos of ' + a + ' can they have?', opts: ['12', '16', '9', '8'], why: '3 × 4 = 12. Multiply the cards left of each rank.' }; }
      if (k === 2) return { q: 'You hold A♠K♦. How many combos of AK can they have?', opts: ['9', '12', '16', '6'], why: '3 aces × 3 kings = 9. You block almost half of the 16.' };
      var n = pick([['TT+ and AK', 46, '5 pairs × 6 = 30, plus 16 for AK'], ['QQ+ and AK', 34, '3 pairs × 6 = 18, plus 16 for AK'], ['JJ+ and AQs+', 32, '4 pairs × 6 = 24, plus 8 suited'], ['99+ and AK, AQ', 68, '6 pairs × 6 = 36, plus 2 × 16'], ['KK+ and AKs', 16, '2 pairs × 6 = 12, plus 4 suited']]);
      return { q: 'How many combos are in this range: ' + n[0] + '?', opts: opts(n[1], [n[1] + 12, n[1] - 12, n[1] + 6, n[1] - 6], 4, String, 4, 200), why: n[2] + ' = ' + n[1] + '. Pair 6, suited 4, offsuit 12.' };
    },
    match: function () {
      var m = pick(O.eq), flip = Math.random() < 0.3, a = flip ? m[1] : m[0], b = flip ? m[0] : m[1], e = flip ? 100 - m[2] : m[2];
      return { q: 'All-in before the flop: ' + a + ' against ' + b + '. What is the equity of ' + a + '?', opts: opts(e, [100 - e, e + 12, e - 12, 50], 8, pc, 5, 95), why: a + ' wins ' + num(e) + '% of the time. ' + matchNote(a, b) };
    },
    steal: function () {
      var s = pick([[2.5, 1.5, 'You open to 2.5bb into 1.5bb of blinds'], [2, 2.5, 'With antes you raise to 2bb into a 2.5bb pot'], [2.3, 2.5, 'With antes you raise to 2.3bb into a 2.5bb pot'], [8.5, 4, 'You 3-bet to 8.5bb and the pot has 4bb'], [10, 4, 'You 3-bet from the big blind: 9bb more into a 4bb pot'], [3, 1.5, 'You open to 3bb into 1.5bb of blinds'], [10, 2.5, 'You jam 10bb into 2.5bb']]);
      var risk = s[2].indexOf('9bb more') > 0 ? 9 : s[0], a = risk / (risk + s[1]) * 100;
      return { q: s[2] + '. How often must everyone fold for this to profit on its own?', opts: opts(a, [100 - a, risk / (2 * risk + s[1]) * 100, a + 12], 6, pc, 5, 97), why: 'Risk ÷ (risk + reward) = ' + num(risk) + ' ÷ ' + num(risk + s[1]) + ' = ' + pc(a) + '. Any equity when called lowers it.' };
    },
    ev: function () {
      var w = pick([30, 35, 40, 45, 55, 60]), g = int(8, 24), l = int(6, 20), e = w / 100 * g - (1 - w / 100) * l;
      return { q: 'You win ' + g + 'bb ' + w + '% of the time and lose ' + l + 'bb the rest. What is the EV?', opts: opts(Math.round(e * 10) / 10, [-Math.round(e * 10) / 10, Math.round((w / 100 * g) * 10) / 10, Math.round((g - l) * 10) / 10], 1.5, sbb, -30, 30), why: w / 100 + ' × ' + g + ' − ' + (100 - w) / 100 + ' × ' + l + ' = ' + sbb(e) + '. ' + (e > 0 ? 'Better than folding (0).' : 'Worse than folding (0).') };
    }
  };
  function sbb(x) { x = Math.round(x * 10) / 10; return (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x) + 'bb'; }
  function matchNote(a, b) {
    var pa = a.length === 2, pb = b.length === 2;
    if (pa && pb) return 'The bigger pair is about 80%.';
    if (pa || pb) {
      var p = pa ? a : b, h = pa ? b : a, v = P.R.indexOf(p[0]), x = P.R.indexOf(h[0]), y = P.R.indexOf(h[1]);
      if (x === v || y === v) return 'A pair crushes a hand that shares its card.';
      return y > v ? 'Pair against two overcards is close to a coin flip.' : x > v ? 'Pair against one overcard is about 70/30.' : 'Pair against two undercards is about 80/20.';
    }
    var shared = a[0] === b[0] || a[0] === b[1] || a[1] === b[0] || a[1] === b[1];
    return shared ? 'Sharing a card with a better one is domination: about 70/30.' : 'Two live cards usually have 35 to 45%.';
  }

  var POST = {
    alpha: function () { var s = pick(SIZES), a = s[0] / (1 + s[0]) * 100; return { q: 'You bluff ' + s[1] + ' on the river. How often must they fold for you to break even?', opts: opts(a, [s[0] / (1 + 2 * s[0]) * 100, 100 - a, a + 10], 6, pc, 5, 95), why: 'Alpha = bet ÷ (bet + pot) = ' + pc(a) + '.' }; },
    mdf: function () { var s = pick(SIZES), a = 100 / (1 + s[0]); return { q: 'They bet ' + s[1] + ' on the river. How much of your range should you defend?', opts: opts(a, [100 - a, 100 - s[0] / (1 + 2 * s[0]) * 100, a - 10], 6, pc, 5, 95), why: 'MDF = pot ÷ (pot + bet) = ' + pc(a) + '. The rest can fold.' }; },
    need: function () { var pot = pick([40, 60, 80, 100, 120, 200]), s = pick(SIZES), b = r0(pot * s[0]), n = b / (pot + 2 * b) * 100; return { q: 'The pot is ' + pot + ' and they bet ' + b + '. What equity do you need to call?', opts: opts(n, [b / (pot + b) * 100, b / pot * 100, n + 8], 5, pc, 5, 90), why: b + ' ÷ ' + (pot + 2 * b) + ' = ' + pc(n) + '. Count the pot, their bet and your call.' }; },
    bluffs: function () { var s = pick([[0.5, 'half pot', 3], [1, 'the pot', 2], [2, 'twice the pot', 3]]), v = s[2] * int(4, 10), n = v * s[0] / (1 + s[0]); return { q: 'You bet ' + s[1] + ' on the river with ' + v + ' value combos. How many bluff combos balance it?', opts: opts(r0(n), [v, r0(v * s[0] / (1 + 2 * s[0])), r0(n * 1.5), r0(n / 2)], 2, String, 1, 80), why: 'Value × bet ÷ (bet + pot) = ' + v + ' × ' + num(s[0]) + ' ÷ ' + num(1 + s[0]) + ' = ' + r0(n) + '.' }; },
    share: function () { var s = pick(SIZES), n = s[0] / (1 + 2 * s[0]) * 100; return { q: 'On the river you bet ' + s[1] + ' with a polar range. What share of the bets should be bluffs?', opts: opts(n, [s[0] / (1 + s[0]) * 100, 50, n + 9], 5, pc, 3, 90), why: 'Same as the price you offer: bet ÷ (pot + 2 bets) = ' + pc(n) + '.' }; },
    spr: function () { var pot = pick([5, 6, 8, 20, 25, 30]), st = pot * pick([1, 2, 3, 4, 6, 8, 12]), s = st / pot; return { q: 'The pot is ' + pot + 'bb and the effective stack is ' + st + 'bb. What is the SPR, and what does it suit?', opts: s <= 5 ? [num(s) + ': top pairs, overpairs', num(s) + ': only the nuts', num(s * 2 + 6) + ': top pairs, overpairs', num(s * 2 + 6) + ': only the nuts'] : s < 11 ? [num(s) + ': suited and connected', num(s) + ': any top pair', num(pot) + ': suited and connected', num(pot) + ': any top pair'] : [num(s) + ': hands that make the nuts', num(s) + ': top pairs, overpairs', num(s / 4) + ': hands that make the nuts', num(s / 4) + ': top pairs, overpairs'], why: st + ' ÷ ' + pot + ' = ' + num(s) + '. Low is up to 5, medium 6 to 10, high 11+.' }; },
    raise: function () { var pot = pick([60, 80, 100, 120]), b = pot * pick([0.5, 0.25, 1]), t = b + pot + 2 * b; return { q: 'The pot is ' + pot + ' and they bet ' + b + '. A pot-size raise is to how much in total?', opts: opts(t, [pot + 2 * b, 3 * b, pot + b, 2 * t], 15, String, 10, 2000), why: 'Call ' + b + ' first: the pot is ' + (pot + 2 * b) + '. Raise by that much more: ' + t + ' in total.' }; },
    geo: function () { var st = int(2, 3), f = pick([1 / 3, 0.5, 0.75, 1]), pot = pick([10, 20, 40]), fin = pot * Math.pow(1 + 2 * f, st), names = { 0.5: 'Half pot', 0.75: 'Three-quarters pot', 1: 'Full pot' }, nm = function (x) { return names[x] || 'One-third pot'; }; return { q: 'The pot is ' + pot + 'bb and you want it to reach about ' + r0(fin) + 'bb in ' + st + ' streets. Which equal size does it?', opts: [nm(f)].concat([1 / 3, 0.5, 0.75, 1].filter(function (x) { return x !== f; }).map(nm)), why: 'Each street grows the pot × ' + num(1 + 2 * f) + ' (your bet and their call). After ' + st + ' streets that is about ' + r0(fin) + 'bb.' }; },
    bucket: function () { var b = pick([['strong', 75, 95], ['good', 52, 73], ['weak', 34, 48], ['trash', 8, 31]]), e = int(b[1], b[2]), all = { strong: 'Strong', good: 'Good', weak: 'Weak', trash: 'Trash' }; return { q: 'Your hand has ' + e + '% equity against their range. Which bucket is it in?', opts: [all[b[0]]].concat(Object.keys(all).filter(function (k) { return k !== b[0]; }).map(function (k) { return all[k]; })), why: 'Strong 75%+, good 50 to 75%, weak 33 to 50%, trash under 33%.' }; }
  };

  function make(part, last) {
    var set = part === 'pre' ? PRE : POST, keys = Object.keys(set).filter(function (k) { return (last || []).indexOf(k) < 0; }), k = pick(keys), q;
    for (var i = 0; i < 30; i++) { q = set[k](); if (q.opts.length === 4 && q.opts.every(function (o, a) { return q.opts.indexOf(o) === a && o.indexOf('NaN') < 0; })) break; }
    q.kind = k; return q;
  }
  window.Drills = { make: make, PRE: PRE, POST: POST };
})();
