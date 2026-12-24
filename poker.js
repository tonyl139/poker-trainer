// Pure poker helpers: cards, hand descriptions, showdowns, equity buckets. No DOM.
(function (root) {
  'use strict';
  var R = '23456789TJQKA';
  var NAME = { T: '10', J: 'jack', Q: 'queen', K: 'king', A: 'ace' };
  var SUIT = { s: 'spades', h: 'hearts', d: 'diamonds', c: 'clubs' }, SYM = { s: '♠', h: '♥', d: '♦', c: '♣' };
  function cards(s) { return (s.match(/../g) || []).map(function (x) { return { r: R.indexOf(x[0]), s: x[1], id: x }; }); }
  function rankName(r) { var c = R[r]; return NAME[c] || c; }
  function plural(r) { return R[r] === '6' ? 'sixes' : rankName(r) + 's'; }
  function straightHigh(set) { // set: {rank:true}; ace also plays low
    for (var h = 12; h >= 3; h--) { var ok = true; for (var k = 0; k < 5; k++) { var x = h - k; if (!set[x < 0 ? 12 : x]) { ok = false; break; } } if (ok) return h; }
    return -1;
  }
  function rankSet(cs) { var o = {}; cs.forEach(function (c) { o[c.r] = true; }); return o; }
  // -> [category, tiebreaks...]; 8 straight flush ... 0 high card
  function evaluate(cs) {
    var bySuit = {}, cnt = {};
    cs.forEach(function (c) { (bySuit[c.s] = bySuit[c.s] || []).push(c); cnt[c.r] = (cnt[c.r] || 0) + 1; });
    var fl = null; Object.keys(bySuit).forEach(function (s) { if (bySuit[s].length >= 5) fl = bySuit[s]; });
    var desc = function (a) { return a.sort(function (x, y) { return y - x; }); };
    var ranks = desc(Object.keys(cnt).map(Number));
    if (fl) { var sf = straightHigh(rankSet(fl)); if (sf >= 0) return [8, sf]; }
    var of = function (n) { return ranks.filter(function (r) { return cnt[r] === n; }); };
    var q = of(4), t = of(3), p = of(2);
    var kick = function (used, n) { return ranks.filter(function (r) { return used.indexOf(r) < 0; }).slice(0, n); };
    if (q.length) return [7, q[0]].concat(kick([q[0]], 1));
    if (t.length > 1) return [6, t[0], Math.max(t[1], p.length ? p[0] : -1)];
    if (t.length && p.length) return [6, t[0], p[0]];
    if (fl) return [5].concat(desc(fl.map(function (c) { return c.r; })).slice(0, 5));
    var st = straightHigh(rankSet(cs)); if (st >= 0) return [4, st];
    if (t.length) return [3, t[0]].concat(kick([t[0]], 2));
    if (p.length > 1) return [2, p[0], p[1]].concat(kick([p[0], p[1]], 1));
    if (p.length) return [1, p[0]].concat(kick([p[0]], 3));
    return [0].concat(ranks.slice(0, 5));
  }
  function compare(a, b) { for (var i = 0; i < Math.max(a.length, b.length); i++) { var d = (a[i] || 0) - (b[i] || 0); if (d) return d > 0 ? 1 : -1; } return 0; }
  function winner(h1, h2, board) { var b = cards(board); return compare(evaluate(cards(h1).concat(b)), evaluate(cards(h2).concat(b))); }

  function made(hole, board) {
    var h = cards(hole), b = cards(board), v = evaluate(h.concat(b)), bv = b.length >= 5 ? evaluate(b) : null;
    var br = b.map(function (c) { return c.r; }).sort(function (x, y) { return y - x; });
    var uniq = br.filter(function (r, i) { return br.indexOf(r) === i; }), pocket = h[0].r === h[1].r;
    if (bv && compare(v, bv) === 0) return 'the board plays';
    if (v[0] === 8) return 'a straight flush';
    if (v[0] === 7) return b.filter(function (c) { return c.r === v[1]; }).length === 4 ? 'quads on the board' : 'four of a kind';
    if (v[0] === 6) return 'a full house';
    if (v[0] === 5) { var s = ['s', 'h', 'd', 'c'].filter(function (x) { return h.concat(b).filter(function (c) { return c.s === x; }).length >= 5; })[0];
      var mine = h.filter(function (c) { return c.s === s; }).map(function (c) { return c.r; }); if (!mine.length) return 'the flush on the board'; var top = Math.max.apply(null, mine), nut = 12; while (b.some(function (c) { return c.s === s && c.r === nut; })) nut--; return top === nut ? 'the nut flush' : 'a flush'; }
    if (v[0] === 4) return 'a straight';
    if (v[0] === 3) return pocket && h[0].r === v[1] ? 'a set' : h.some(function (c) { return c.r === v[1]; }) ? 'trips' : 'trips on the board, ' + rankName(Math.max(h[0].r, h[1].r)) + ' high';
    var onBoard = uniq.filter(function (r) { return br.filter(function (x) { return x === r; }).length === 2; });
    if (v[0] === 2) {
      var hit = h.filter(function (c) { return uniq.indexOf(c.r) >= 0; });
      if (!pocket && hit.length === 2 && h[0].r !== h[1].r) return 'two pair';
      if (onBoard.length === 2 && !hit.length && !pocket) return 'only the two pair on the board';
    }
    if (pocket) {
      var above = uniq.filter(function (r) { return r > h[0].r; }).length;
      return above === 0 ? 'an overpair (' + plural(h[0].r) + ')' : 'a pocket pair below the ' + (above === 1 ? 'top card' : above === 2 ? 'top two cards' : 'board');
    }
    var pairs = h.filter(function (c) { return uniq.indexOf(c.r) >= 0; }).sort(function (x, y) { return y.r - x.r; });
    if (pairs.length) {
      var pr = pairs[0].r, other = h[0].r === pr ? h[1].r : h[0].r, pos = uniq.indexOf(pr);
      var base = pos === 0 ? 'top pair' : pos === uniq.length - 1 && uniq.length > 2 ? 'bottom pair' : pos === 1 ? 'second pair' : 'a low pair';
      if (pos === 0) { var best = 12; while (uniq.indexOf(best) >= 0) best--; base += other === best ? ', top kicker' : other >= 9 ? ', good kicker' : ', weak kicker'; }
      return base;
    }
    var hi = Math.max(h[0].r, h[1].r);
    return (onBoard.length ? 'the board pair, ' : '') + rankName(hi) + ' high';
  }
  function draws(hole, board) {
    var h = cards(hole), b = cards(board), all = h.concat(b), out = [];
    if (b.length >= 5) return out;
    var v = evaluate(all)[0];
    if (v < 5) ['s', 'h', 'd', 'c'].forEach(function (s) {
      var mine = h.filter(function (c) { return c.s === s; }).length, n = all.filter(function (c) { return c.s === s; }).length;
      if (!mine) return;
      if (n === 4) { var top = Math.max.apply(null, h.filter(function (c) { return c.s === s; }).map(function (c) { return c.r; })), nut = 12; while (b.some(function (c) { return c.s === s && c.r === nut; })) nut--; out.push(top === nut ? 'a nut flush draw' : 'a flush draw'); }
      else if (n === 3 && b.length === 3 && mine === 2) out.push('a backdoor flush draw');
    });
    if (v < 4) {
      var set = rankSet(all), bs = rankSet(b), hits = 0;
      for (var r = 0; r < 13; r++) if (!set[r]) { set[r] = bs[r] = true; var x = straightHigh(set), y = straightHigh(bs); if (x >= 0 && x > y) hits++; delete set[r]; delete bs[r]; }
      if (hits >= 2) out.push('an open-ended straight draw'); else if (hits === 1) out.push('a gutshot');
    }
    return out;
  }
  function describe(hole, board) {
    var d = draws(hole, board), m = made(hole, board);
    if (d.length > 1 || evaluate(cards(hole).concat(cards(board)))[0] > 1) d = d.filter(function (x) { return x.indexOf('backdoor') < 0; });
    return m + (d.length ? ' with ' + d.join(' and ') : '');
  }
  function bucket(eq) { return eq >= 0.75 ? 'strong' : eq >= 0.5 ? 'good' : eq >= 0.33 ? 'weak' : 'trash'; }
  function handClass(c) { var a = cards(c); if (a[0].r < a[1].r) a.reverse(); var s = R[a[0].r] + R[a[1].r]; return a[0].r === a[1].r ? s : s + (a[0].s === a[1].s ? 's' : 'o'); }
  function combos(h) { return h.length === 2 ? 6 : h[2] === 's' ? 4 : 12; }
  function deal(h) { // random suits for a hand class
    var s = ['s', 'h', 'd', 'c'], a = Math.floor(Math.random() * 4), b = h[2] === 's' ? a : (a + 1 + Math.floor(Math.random() * 3)) % 4;
    return h[0] + s[a] + h[1] + s[b];
  }
  root.Poker = { R: R, SUIT: SUIT, SYM: SYM, cards: cards, rankName: rankName, evaluate: evaluate, winner: winner, made: made, draws: draws, describe: describe, bucket: bucket, handClass: handClass, combos: combos, deal: deal };
})(typeof window !== 'undefined' ? window : global);
