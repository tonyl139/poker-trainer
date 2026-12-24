// Flop-to-river heads-up poker solver (Discounted CFR, no card abstraction), written for this app.
// Tree: one raise per street. Amounts are in 1/100 bb. Reads a plain-text spec, writes JSON.
#include <algorithm>
#include <chrono>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <fstream>
#include <iostream>
#include <map>
#include <set>
#include <sstream>
#include <string>
#include <vector>
#include <omp.h>
using namespace std;
typedef uint64_t u64;

static const char *RK = "23456789TJQKA", *SU = "cdhs";
static int card(const string &s) { return (int)(strchr(RK, s[0]) - RK) * 4 + (int)(strchr(SU, s[1]) - SU); }
static string cs(int c) { return string() + RK[c / 4] + SU[c % 4]; }

// ---- 7-card evaluator ----
static int straightHigh(int m) {
  for (int h = 12; h >= 4; h--) if (((m >> (h - 4)) & 31) == 31) return h;
  if ((m & 0x100F) == 0x100F) return 3;
  return -1;
}
static int eval7(const int *c, int n) {
  int cnt[13] = {0}, sm[4] = {0}, sc[4] = {0}, m = 0;
  for (int i = 0; i < n; i++) { int r = c[i] / 4, s = c[i] % 4; cnt[r]++; sm[s] |= 1 << r; sc[s]++; m |= 1 << r; }
  int fl = -1;
  for (int s = 0; s < 4; s++) if (sc[s] >= 5) fl = s;
  if (fl >= 0) { int h = straightHigh(sm[fl]); if (h >= 0) return (8 << 20) | h; }
  int q = -1, t = -1, t2 = -1, p1 = -1, p2 = -1;
  for (int r = 12; r >= 0; r--) {
    if (cnt[r] == 4) { if (q < 0) q = r; }
    else if (cnt[r] == 3) { if (t < 0) t = r; else if (t2 < 0) t2 = r; }
    else if (cnt[r] == 2) { if (p1 < 0) p1 = r; else if (p2 < 0) p2 = r; }
  }
  auto kick = [&](int ex, int k) { int v = 0; for (int r = 12; r >= 0 && k; r--) if (cnt[r] && !((ex >> r) & 1)) { v = v << 4 | r; k--; } return v; };
  if (q >= 0) return (7 << 20) | (q << 4) | kick(1 << q, 1);
  if (t >= 0 && (t2 >= 0 || p1 >= 0)) return (6 << 20) | (t << 4) | max(t2, p1);
  if (fl >= 0) { int v = 0, k = 5; for (int r = 12; r >= 0 && k; r--) if ((sm[fl] >> r) & 1) { v = v << 4 | r; k--; } return (5 << 20) | v; }
  int st = straightHigh(m);
  if (st >= 0) return (4 << 20) | st;
  if (t >= 0) return (3 << 20) | (t << 8) | kick(1 << t, 2);
  if (p1 >= 0 && p2 >= 0) return (2 << 20) | (p1 << 8) | (p2 << 4) | kick(1 << p1 | 1 << p2, 1);
  if (p1 >= 0) return (1 << 20) | (p1 << 12) | kick(1 << p1, 3);
  return kick(0, 5);
}

// ---- problem ----
struct Hand { int a, b; float w; };
static vector<Hand> H[2];
static int N[2], flopc[3], startPot, startStack, hero, wantHands, iters, seedv;
static bool oopLeads;
static vector<double> fbet, tbet, rbet;
static string id, form, flopStr;
static vector<int> deck;
static int dpos[52];
static vector<int> same[2];  // index of the identical combo in the other player's list, or -1

struct Node { char type; int street, player, na, child[5]; int put[2]; int winner; long off; string act[5]; };  // type: D decision, F fold, S showdown, C chance
static vector<Node> T;
static long storeSz = 0;
static float *REG, *STR;

static int build(int street, int player, int p0, int p1, int bets, bool checked, int lastBet) {
  int me = (int)T.size();
  T.push_back(Node());
  Node n; n.type = 'D'; n.street = street; n.player = player; n.put[0] = p0; n.put[1] = p1; n.na = 0; n.winner = -1; n.off = 0;
  int put[2] = {p0, p1}, opp = 1 - player, facing = put[opp] - put[player], pot = startPot + p0 + p1;
  auto closeStreet = [&](int a, int b) {
    int x = (int)T.size(); T.push_back(Node()); Node c; c.put[0] = a; c.put[1] = b; c.street = street; c.na = 0; c.player = -1; c.winner = -1; c.off = 0;
    if (street == 2) c.type = 'S';
    else { c.type = 'C'; if (a >= startStack && b >= startStack) c.child[0] = -1; else c.child[0] = build(street + 1, 0, a, b, 0, false, 0); }
    T[x] = c; return x;
  };
  auto add = [&](const string &a, int ch) { n.act[n.na] = a; n.child[n.na++] = ch; };
  if (facing == 0) {
    add("x", player == 1 ? closeStreet(p0, p1) : build(street, 1, p0, p1, 0, true, 0));
    const vector<double> &bs = street == 0 ? fbet : street == 1 ? tbet : rbet;
    bool lead = !(player == 0 && street == 0 && !oopLeads);
    int left = startStack - put[player], prev = 0;
    if (lead && left > 0) for (double f : bs) {
      int amt = (int)lround(f * pot);
      if (amt > left * 0.8) amt = left;
      if (amt == prev) continue;
      prev = amt;
      int q[2] = {p0, p1}; q[player] += amt;
      add((amt == left ? "a" : "b") + to_string(amt), build(street, opp, q[0], q[1], 1, checked, amt));
      if (amt == left) break;
    }
  } else {
    { int x = (int)T.size(); T.push_back(Node()); Node c; c.type = 'F'; c.winner = opp; c.put[0] = p0; c.put[1] = p1; c.street = street; c.na = 0; c.player = -1; c.off = 0; T[x] = c; add("f", x); }
    int q[2] = {p0, p1}; q[player] = put[opp];
    add("c", closeStreet(q[0], q[1]));
    if (bets == 1 && put[opp] < startStack) {
      int base = put[player], to = 3 * lastBet, left = startStack - base;
      if (to > left * 0.7) to = left;
      int z[2] = {p0, p1}; z[player] = base + to;
      add((to == left ? "a" : "r") + to_string(to), build(street, opp, z[0], z[1], 2, checked, to));
    }
  }
  int mult = street == 0 ? 1 : street == 1 ? 49 : 49 * 49;
  n.off = storeSz; storeSz += (long)n.na * N[player] * mult;
  T[me] = n;
  return me;
}
static inline long at(const Node &n, int t, int r) {
  long k = n.street == 0 ? 0 : n.street == 1 ? dpos[t] : dpos[t] * 49 + dpos[r];
  return n.off + k * n.na * N[n.player];
}

// strengths per runout
struct Run { vector<int> ord[2], val[2]; vector<int> sv[2]; vector<uint8_t> sa[2], sb[2]; };
static vector<uint8_t> HA[2], HB[2];
// bump allocator, one per thread
struct Arena { vector<float> m; size_t p = 0; Arena() { m.resize(1 << 21); } float *get(size_t n) { float *x = &m[p]; p += (n + 15) & ~size_t(15); if (p > m.size()) abort(); return x; } };
static thread_local Arena AR;
struct Mark { size_t p; Mark() : p(AR.p) {} ~Mark() { AR.p = p; } };
static vector<Run> runs;  // index by unordered (i<j)
static inline int rid(int t, int r) { int i = dpos[t], j = dpos[r]; if (i > j) swap(i, j); return i * 49 + j; }

static void foldVal(int p, const float *opp, float *out, float amt) {
  int q = 1 - p, np = N[p], nq = N[q]; float tot = 0, c[52] = {0};
  const uint8_t *qa = HA[q].data(), *qb = HB[q].data(), *pa = HA[p].data(), *pb = HB[p].data(); const int *sm = same[p].data();
  for (int i = 0; i < nq; i++) { float o = opp[i]; tot += o; c[qa[i]] += o; c[qb[i]] += o; }
  for (int i = 0; i < np; i++) out[i] = amt * (tot - c[pa[i]] - c[pb[i]] + (sm[i] >= 0 ? opp[sm[i]] : 0));
}
// out = win*P(ahead) + tie*P(tie) + lose*P(behind), weighted by opponent reach
static void showVal(int p, int t, int r, const float *opp, float *out, float win, float tie, float lose) {
  int q = 1 - p; const Run &R = runs[rid(t, r)];
  int mp = (int)R.ord[p].size(), mq = (int)R.ord[q].size();
  const int *op = R.ord[p].data(), *oq = R.ord[q].data(), *vp = R.sv[p].data(), *vq = R.sv[q].data(), *sm = same[p].data();
  const uint8_t *pa = R.sa[p].data(), *pb = R.sb[p].data(), *qa = R.sa[q].data(), *qb = R.sb[q].data();
  memset(out, 0, sizeof(float) * N[p]);
  // pass up: everything strictly weaker; pass down: strictly stronger; ties are the rest
  float s = 0, c[52] = {0}; int j = 0;
  float tot = 0, tc[52] = {0};
  for (int k = 0; k < mp; k++) {
    int v = vp[k];
    while (j < mq && vq[j] < v) { float o = opp[oq[j]]; s += o; c[qa[j]] += o; c[qb[j]] += o; j++; }
    out[op[k]] = (win - tie) * (s - c[pa[k]] - c[pb[k]]);
  }
  while (j < mq) { float o = opp[oq[j]]; s += o; c[qa[j]] += o; c[qb[j]] += o; j++; }
  if (s <= 0) { memset(out, 0, sizeof(float) * N[p]); return; }
  tot = s; memcpy(tc, c, sizeof c); s = 0; memset(c, 0, sizeof c); j = mq - 1;
  for (int k = mp - 1; k >= 0; k--) {
    int v = vp[k], a = pa[k], b = pb[k], h = op[k];
    while (j >= 0 && vq[j] > v) { float o = opp[oq[j]]; s += o; c[qa[j]] += o; c[qb[j]] += o; j--; }
    out[h] += (lose - tie) * (s - c[a] - c[b]) + tie * (tot - tc[a] - tc[b] + (sm[h] >= 0 ? opp[sm[h]] : 0));
  }
}
static void strat(const Node &n, const float *src, float *out) {
  int m = N[n.player];
  Mark mk; float *__restrict sum = AR.get(m); memset(sum, 0, 4 * m);
  for (int a = 0; a < n.na; a++) for (int i = 0; i < m; i++) { float v = src[a * m + i]; v = v > 0 ? v : 0; out[a * m + i] = v; sum[i] += v; }
  float u = 1.f / n.na;
  for (int a = 0; a < n.na; a++) for (int i = 0; i < m; i++) out[a * m + i] = sum[i] > 1e-12f ? out[a * m + i] / sum[i] : u;
}
static float dpos_, dneg_, dstr_;
enum { CFR, AVG, BR };

static void trav(int id_, int t, int r, int p, const float *opp, float *out, int mode);
static void chance(const Node &n, int t, int p, const float *opp, float *out, int mode) {
  int np = N[p], q = 1 - p, nq = N[q];
  bool turn = n.street == 0;
  double pr = 1.0 / (turn ? 45 : 44);
  Mark mk0; float *res = AR.get(turn ? 49 * np : 1); memset(out, 0, sizeof(float) * np);
#pragma omp parallel for schedule(dynamic, 1) if (turn)
  for (int k = 0; k < 49; k++) {
    int c = deck[k]; if (!turn && c == t) continue;
    Mark mk; float *o = AR.get(nq), *z = AR.get(np); memset(z, 0, 4 * np);
    for (int i = 0; i < nq; i++) o[i] = (HA[q][i] == c || HB[q][i] == c) ? 0 : opp[i];
    if (n.child[0] >= 0) trav(n.child[0], turn ? c : t, turn ? -1 : c, p, o, z, mode);
    else {  // all in: run it out
      float pot = startPot + n.put[0] + n.put[1], me = n.put[p];
      if (!turn) showVal(p, t, c, o, z, pot - me, pot / 2 - me, -me);
      else { float *y = AR.get(np), *o2 = AR.get(nq);
        for (int k2 = 0; k2 < 49; k2++) { int d = deck[k2]; if (d == c) continue;
          for (int i = 0; i < nq; i++) o2[i] = (HA[q][i] == d || HB[q][i] == d) ? 0 : o[i];
          showVal(p, c, d, o2, y, pot - me, pot / 2 - me, -me);
          for (int i = 0; i < np; i++) if (HA[p][i] != d && HB[p][i] != d) z[i] += y[i] / 44; } }
    }
    float *dst = turn ? res + k * np : out;
    const uint8_t *pa = HA[p].data(), *pb = HB[p].data();
    if (turn) for (int i = 0; i < np; i++) dst[i] = (pa[i] == c || pb[i] == c) ? 0 : z[i];
    else for (int i = 0; i < np; i++) dst[i] += (pa[i] == c || pb[i] == c) ? 0 : z[i];
  }
  if (turn) for (int k = 0; k < 49; k++) for (int i = 0; i < np; i++) out[i] += res[k * np + i];
  for (int i = 0; i < np; i++) out[i] *= (float)pr;
}
static void trav(int id_, int t, int r, int p, const float *opp, float *out, int mode) {
  const Node &n = T[id_]; int np = N[p];
  if (n.type == 'F') { float me = n.put[p]; foldVal(p, opp, out, n.winner == p ? startPot + n.put[0] + n.put[1] - me : -me); return; }
  if (n.type == 'S') { float pot = startPot + n.put[0] + n.put[1], me = n.put[p]; showVal(p, t, r, opp, out, pot - me, pot / 2 - me, -me); return; }
  if (n.type == 'C') { chance(n, t, p, opp, out, mode); return; }
  int m = N[n.player]; long o = at(n, t, r);
  Mark mk; float *s = AR.get(n.na * m);
  if (!(mode == BR && n.player == p)) strat(n, mode == CFR ? REG + o : STR + o, s);
  if (n.player == p) {
    float *v = AR.get(n.na * np);
    for (int a = 0; a < n.na; a++) trav(n.child[a], t, r, p, opp, &v[a * np], mode);
    if (mode == BR) { for (int i = 0; i < np; i++) { float b = v[i]; for (int a = 1; a < n.na; a++) b = max(b, v[a * np + i]); out[i] = b; } return; }
    memset(out, 0, sizeof(float) * np);
    for (int a = 0; a < n.na; a++) for (int i = 0; i < np; i++) out[i] += s[a * np + i] * v[a * np + i];
    if (mode == CFR) for (int a = 0; a < n.na; a++) { float *g = REG + o + a * np;
      for (int i = 0; i < np; i++) { float x = g[i]; x *= x > 0 ? dpos_ : dneg_; g[i] = x + v[a * np + i] - out[i]; } }
  } else {
    float *o2 = AR.get(m), *v = AR.get(np); memset(out, 0, sizeof(float) * np);
    for (int a = 0; a < n.na; a++) {
      for (int i = 0; i < m; i++) o2[i] = opp[i] * s[a * m + i];
      if (mode == CFR) { float *g = STR + o + a * m; for (int i = 0; i < m; i++) g[i] = g[i] * dstr_ + o2[i]; }
      { float z = 0; for (int i = 0; i < m; i++) z += o2[i]; if (z <= 0) continue; }
      trav(n.child[a], t, r, p, o2, v, mode);
      for (int i = 0; i < np; i++) out[i] += v[i];
    }
  }
}
static vector<float> compat(int p, const vector<float> &opp) { vector<float> o(N[p]); foldVal(p, opp.data(), o.data(), 1); return o; }
static vector<float> equity(int p, int t, int r, const vector<float> &opp) {
  int np = N[p], q = 1 - p, nq = N[q]; vector<double> s(np, 0), w(np, 0); vector<float> z(np), z1(np), o(nq);
  auto one = [&](int a, int b) {
    for (int i = 0; i < nq; i++) o[i] = (H[q][i].a == a || H[q][i].b == a || H[q][i].a == b || H[q][i].b == b) ? 0 : opp[i];
    showVal(p, a, b, o.data(), z.data(), 1, .5, 0); foldVal(p, o.data(), z1.data(), 1);
    for (int i = 0; i < np; i++) if (H[p][i].a != a && H[p][i].b != a && H[p][i].a != b && H[p][i].b != b) { s[i] += z[i]; w[i] += z1[i]; }
  };
  if (r >= 0) one(t, r);
  else if (t >= 0) { for (int d : deck) if (d != t) one(t, d); }
  else for (int i = 0; i < 49; i++) for (int j = i + 1; j < 49; j++) one(deck[i], deck[j]);
  vector<float> e(np); for (int i = 0; i < np; i++) e[i] = w[i] > 1e-9 ? s[i] / w[i] : 0; return e;
}

struct St { vector<float> eq, ev, f, w; double req, tot; vector<double> rf; };  // per-node cache for the player to act
static St nodeStats(int id_, int t, int r, const vector<float> &mine, const vector<float> &opp) {
  const Node &n = T[id_]; int p = n.player, np = N[p]; St s;
  vector<float> cm = compat(p, opp);
  s.f.resize(n.na * np); strat(n, STR + at(n, t, r), s.f.data());
  s.ev.resize(n.na * np);
  for (int a = 0; a < n.na; a++) { trav(n.child[a], t, r, p, opp.data(), &s.ev[a * np], AVG);
    for (int i = 0; i < np; i++) s.ev[a * np + i] = cm[i] > 1e-9 ? s.ev[a * np + i] / cm[i] + n.put[p] : 0; }
  s.eq = equity(p, t, r, opp); s.w.resize(np); s.tot = 0; s.req = 0; s.rf.assign(n.na, 0);
  for (int i = 0; i < np; i++) { s.w[i] = mine[i] * cm[i]; s.tot += s.w[i]; s.req += s.w[i] * s.eq[i]; for (int a = 0; a < n.na; a++) s.rf[a] += s.w[i] * s.f[a * np + i]; }
  s.req /= max(s.tot, 1e-12); for (auto &x : s.rf) x /= max(s.tot, 1e-12);
  return s;
}
static string cls(const Hand &h) { int a = h.a, b = h.b; if (a / 4 < b / 4) swap(a, b); string s = string() + RK[a / 4] + RK[b / 4]; return a / 4 == b / 4 ? s : s + (a % 4 == b % 4 ? "s" : "o"); }
static u64 rs;
static double rnd() { rs ^= rs << 13; rs ^= rs >> 7; rs ^= rs << 17; return (rs >> 12) / (double)(1ull << 52); }
static int pick(const vector<double> &w) { double s = 0; for (double x : w) s += x; double x = rnd() * s; int last = 0; for (size_t i = 0; i < w.size(); i++) if (w[i] > 0) { last = (int)i; x -= w[i]; if (x <= 0) return (int)i; } return last; }
static double r3(double x) { return round(x * 1000) / 1000; }

int main(int argc, char **argv) {
  ifstream in(argv[1]); string k; vector<string> hs[2]; 
  while (in >> k) {
    if (k == "id") in >> id; else if (k == "form") in >> form; else if (k == "flop") in >> flopStr;
    else if (k == "pot") in >> startPot; else if (k == "stack") in >> startStack; else if (k == "hero") in >> hero;
    else if (k == "hands") in >> wantHands; else if (k == "iters") in >> iters; else if (k == "seed") in >> seedv;
    else if (k == "oop_leads") { int x; in >> x; oopLeads = x; }
    else if (k == "fbet" || k == "tbet" || k == "rbet") { int c; in >> c; vector<double> v(c); for (auto &x : v) in >> x; (k == "fbet" ? fbet : k == "tbet" ? tbet : rbet) = v; }
    else if (k == "oop" || k == "ip") { int c; in >> c; int p = k == "ip"; for (int i = 0; i < c; i++) { string h; float w; in >> h >> w; Hand x; x.a = card(h.substr(0, 2)); x.b = card(h.substr(2, 2)); x.w = w; H[p].push_back(x); } }
  }
  for (int i = 0; i < 3; i++) flopc[i] = card(flopStr.substr(2 * i, 2));
  memset(dpos, -1, sizeof dpos);
  for (int c = 0; c < 52; c++) if (c != flopc[0] && c != flopc[1] && c != flopc[2]) { dpos[c] = (int)deck.size(); deck.push_back(c); }
  for (int p = 0; p < 2; p++) { vector<Hand> z; for (auto &h : H[p]) if (dpos[h.a] >= 0 && dpos[h.b] >= 0 && h.w > 0) z.push_back(h); H[p] = z; N[p] = (int)z.size(); }
  for (int p = 0; p < 2; p++) { map<pair<int, int>, int> m; for (int i = 0; i < N[1 - p]; i++) m[minmax(H[1 - p][i].a, H[1 - p][i].b)] = i; same[p].assign(N[p], -1); for (int i = 0; i < N[p]; i++) { auto it = m.find(minmax(H[p][i].a, H[p][i].b)); if (it != m.end()) same[p][i] = it->second; } }
  for (int p = 0; p < 2; p++) for (auto &h : H[p]) { HA[p].push_back(h.a); HB[p].push_back(h.b); }
  runs.resize(49 * 49);
#pragma omp parallel for schedule(dynamic, 1)
  for (int i = 0; i < 49; i++) for (int j = i + 1; j < 49; j++) { Run &R = runs[i * 49 + j]; int c[7] = {flopc[0], flopc[1], flopc[2], deck[i], deck[j], 0, 0};
    for (int p = 0; p < 2; p++) { R.val[p].assign(N[p], -1); for (int x = 0; x < N[p]; x++) { c[5] = H[p][x].a; c[6] = H[p][x].b; if (c[5] == c[3] || c[5] == c[4] || c[6] == c[3] || c[6] == c[4]) continue; R.val[p][x] = eval7(c, 7); R.ord[p].push_back(x); }
      auto &v = R.val[p]; sort(R.ord[p].begin(), R.ord[p].end(), [&](int a, int b) { return v[a] < v[b]; }); for (int x : R.ord[p]) { R.sv[p].push_back(v[x]); R.sa[p].push_back(H[p][x].a); R.sb[p].push_back(H[p][x].b); } } }
  int root = build(0, 0, 0, 0, 0, false, 0);
  fprintf(stderr, "%s hands %d/%d nodes %zu mem %.2f GB\n", id.c_str(), N[0], N[1], T.size(), storeSz * 8 / 1073741824.0);
  if (storeSz * 8 / 1073741824.0 > 13) return 2;
  REG = (float *)calloc(storeSz, 4); STR = (float *)calloc(storeSz, 4);
  vector<float> W[2]; for (int p = 0; p < 2; p++) for (auto &h : H[p]) W[p].push_back(h.w);
  auto t0 = chrono::steady_clock::now();
  auto secs = [&] { return chrono::duration<double>(chrono::steady_clock::now() - t0).count(); };
  double total = 0; { auto c = compat(0, W[1]); for (int i = 0; i < N[0]; i++) total += c[i] * W[0][i]; }
  auto expl = [&] { double s = 0; for (int p = 0; p < 2; p++) { vector<float> v(N[p]); trav(root, -1, -1, p, W[1 - p].data(), v.data(), BR); for (int i = 0; i < N[p]; i++) s += v[i] * W[p][i]; } return 100 * (s / total - startPot) / 2 / startPot; };
  double ex = 0;
  for (int it = 1; it <= iters; it++) {
    double a = pow(it, 1.5); dpos_ = a / (a + 1); dneg_ = 0.5; dstr_ = ((it & (it - 1)) == 0 && (it & 0x55555555)) ? 0 : pow((double)(it - 1) / it, 3);
    if (it == 1) dpos_ = dneg_ = dstr_ = 1;
    for (int p = 0; p < 2; p++) { vector<float> v(N[p]); trav(root, -1, -1, p, W[1 - p].data(), v.data(), CFR); }
    if (it % 50 == 0 || it == iters) { ex = expl(); fprintf(stderr, "%s it %d  %.0fs  exploitability %.2f%% of pot\n", id.c_str(), it, secs(), ex); if (ex < 0.4) break; }
  }

  FILE *f = fopen(argv[2], "w");
  fprintf(f, "{\"id\":\"%s\",\"form\":\"%s\",\"flop\":\"%s\",\"pot\":%d,\"stack\":%d,\"hero\":%d,\"expl\":%.2f,\"nodes\":{", id.c_str(), form.c_str(), flopStr.c_str(), startPot, startStack, hero, ex);
  map<int, St> fl; map<int, pair<vector<float>, vector<float>>> flr; bool first = true;
  // flop nodes: stats, range grid, cached for sampling
  struct Q { int n; string name; vector<float> r0, r1; }; vector<Q> qs; qs.push_back({root, "", W[0], W[1]});
  for (size_t z = 0; z < qs.size(); z++) { Q u = qs[z]; const Node &n = T[u.n]; if (n.type != 'D') continue; int p = n.player, np = N[p];
    St s = nodeStats(u.n, -1, -1, p ? u.r1 : u.r0, p ? u.r0 : u.r1); fl[u.n] = s;
    fprintf(f, "%s\"%s\":{\"p\":%d,\"pot\":%d,\"acts\":[", first ? "" : ",", u.name.c_str(), p, startPot + n.put[0] + n.put[1]); first = false;
    for (int a = 0; a < n.na; a++) fprintf(f, "%s\"%s\"", a ? "," : "", n.act[a].c_str());
    fprintf(f, "],\"freq\":["); for (int a = 0; a < n.na; a++) fprintf(f, "%s%g", a ? "," : "", r3(s.rf[a]));
    double ev = 0; for (int i = 0; i < np; i++) for (int a = 0; a < n.na; a++) ev += s.w[i] * s.f[a * np + i] * s.ev[a * np + i];
    fprintf(f, "],\"eq\":%g,\"ev\":%g,\"grid\":{", r3(s.req), s.tot > 0 ? r3(ev / s.tot) : 0.0);
    map<string, vector<double>> g; for (int i = 0; i < np; i++) { auto &v = g[cls(H[p][i])]; v.resize(n.na + 2, 0); v[0] += s.w[i]; v[1] = max(v[1], (double)(p ? u.r1 : u.r0)[i]); for (int a = 0; a < n.na; a++) v[a + 2] += s.w[i] * s.f[a * np + i]; }
    bool g1 = true; for (auto &kv : g) if (kv.second[0] > 0 && kv.second[1] > 0.005) { fprintf(f, "%s\"%s\":[%g", g1 ? "" : ",", kv.first.c_str(), r3(kv.second[1])); g1 = false; for (int a = 0; a < n.na; a++) fprintf(f, ",%g", r3(kv.second[a + 2] / kv.second[0])); fprintf(f, "]"); }
    fprintf(f, "}}");
    for (int a = 0; a < n.na; a++) { Q v; v.n = n.child[a]; v.name = u.name + n.act[a] + "-"; v.r0 = u.r0; v.r1 = u.r1; auto &x = p ? v.r1 : v.r0; for (int i = 0; i < np; i++) x[i] *= s.f[a * np + i]; qs.push_back(v); }
  }
  fprintf(f, "},\"hands\":["); rs = (u64)seedv * 0x9E3779B97F4A7C15ull | 1; for (int i = 0; i < 20; i++) rnd();
  int tries = 0, wrote = 0; int from = hero == 2 ? 0 : hero, to = hero == 2 ? 1 : hero;
  for (hero = from; hero <= to; hero++) {
  set<string> seen; int got = 0; tries = 0;
  while (got < wantHands && tries < wantHands * 40) {
    tries++; int v = 1 - hero;
    auto c0 = compat(hero, W[v]); vector<double> hw(N[hero]); for (int i = 0; i < N[hero]; i++) hw[i] = c0[i] * W[hero][i];
    int hi = pick(hw); if (seen.count(cls(H[hero][hi])) && rnd() < .8) continue;
    vector<double> vw(N[v]); auto cl = [&](const Hand &a, const Hand &b) { return a.a == b.a || a.a == b.b || a.b == b.a || a.b == b.b; };
    for (int i = 0; i < N[v]; i++) vw[i] = cl(H[v][i], H[hero][hi]) ? 0 : W[v][i];
    int vi = pick(vw), cur = root, t = -1, r = -1, nd = 0, good = 0, dull = 0; vector<float> rr[2] = {W[0], W[1]}; ostringstream o; bool sep = false;
    auto deal = [&] { vector<double> w(52, 0); for (int c : deck) if (c != t && c != H[hero][hi].a && c != H[hero][hi].b && c != H[v][vi].a && c != H[v][vi].b) w[c] = 1; int c = pick(w);
      for (int p = 0; p < 2; p++) for (int i = 0; i < N[p]; i++) if (H[p][i].a == c || H[p][i].b == c) rr[p][i] = 0; if (t < 0) t = c; else r = c; o << (sep ? "," : "") << "{\"card\":\"" << cs(c) << "\"}"; sep = true; };
    while (true) { const Node &n = T[cur];
      if (n.type == 'F' || n.type == 'S') break;
      if (n.type == 'C') { deal(); if (n.child[0] < 0) { if (r < 0) deal(); break; } cur = n.child[0]; continue; }
      int p = n.player, np = N[p], i = p == hero ? hi : vi, x;
      if (p != hero) { vector<float> s(n.na * np); strat(n, STR + at(n, t, r), s.data()); vector<double> w; for (int a = 0; a < n.na; a++) { double q = s[a * np + i]; w.push_back(q < .03 ? 0 : q); } x = pick(w);
        for (int j = 0; j < np; j++) rr[p][j] *= s[x * np + j]; o << (sep ? "," : "") << "{\"v\":\"" << n.act[x] << "\"}"; sep = true;
      } else { St s = n.street == 0 ? fl[cur] : nodeStats(cur, t, r, rr[p], rr[1 - p]); int pot = startPot + n.put[0] + n.put[1]; vector<double> w; vector<double> e;
        for (int a = 0; a < n.na; a++) { double q = s.f[a * np + i]; w.push_back(q < .15 ? 0 : q); e.push_back(s.ev[a * np + i]); } x = pick(w);
        double below = 0; for (int j = 0; j < np; j++) if (s.eq[j] < s.eq[i]) below += s.w[j];
        vector<double> e2 = e; sort(e2.rbegin(), e2.rend()); double gap = (e2[0] - e2[1]) / pot; nd++; if (gap > .005 && gap < .45) good++; if (gap >= .8 || (n.act[0] == "f" && s.eq[i] < .06) || s.eq[i] > .995) dull++;
        o << (sep ? "," : "") << "{\"h\":" << x << ",\"acts\":["; sep = true; for (int a = 0; a < n.na; a++) o << (a ? "," : "") << "\"" << n.act[a] << "\""; o << "],\"f\":["; for (int a = 0; a < n.na; a++) o << (a ? "," : "") << r3(s.f[a * np + i]);
        o << "],\"ev\":["; for (int a = 0; a < n.na; a++) o << (a ? "," : "") << (int)lround(e[a]); o << "],\"rf\":["; for (int a = 0; a < n.na; a++) o << (a ? "," : "") << r3(s.rf[a]);
        o << "],\"eq\":" << r3(s.eq[i]) << ",\"req\":" << r3(s.req) << ",\"pc\":" << r3(below / s.tot) << ",\"pot\":" << pot << ",\"put\":[" << n.put[0] << "," << n.put[1] << "]}";
        for (int j = 0; j < np; j++) rr[p][j] *= s.f[x * np + j]; }
      cur = n.child[x]; }
    if (!(good >= 1 && dull <= 1 && (nd >= 2 || rnd() < .2))) continue;
    seen.insert(cls(H[hero][hi])); 
    fprintf(f, "%s{\"seat\":%d,\"hero\":\"%s%s\",\"vill\":\"%s%s\",\"line\":[%s]}", wrote ? "," : "", hero, cs(H[hero][hi].a).c_str(), cs(H[hero][hi].b).c_str(), cs(H[v][vi].a).c_str(), cs(H[v][vi].b).c_str(), o.str().c_str()); got++; wrote++;
  } }
  fprintf(f, "]}\n"); fclose(f); fprintf(stderr, "%s wrote %d hands (%d tries) %.0fs\n", id.c_str(), wrote, tries, secs());
}
