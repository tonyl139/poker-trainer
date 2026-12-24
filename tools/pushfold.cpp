// Heads-up jam/fold equilibrium in chips (SB = button, no ante) and preflop equities.
// Equities are Monte Carlo: every deal picks two random hands and a board, so each class pair gets a large sample.
#include <bits/stdc++.h>
using namespace std;
static int hi(int m) { return 31 - __builtin_clz(m); }
static int top(int m, int n) { int v = 0; while (n--) { if (m) { int h = hi(m); v = v * 16 + h + 1; m ^= 1 << h; } else v *= 16; } return v; }
static int str8(int m) { for (int h = 12; h >= 4; h--) if (((m >> (h - 4)) & 31) == 31) return h; return (m & 0x100F) == 0x100F ? 3 : -1; }
static int ev7(const int *c) { // category in the top bits, kickers below
  int s[4] = {0}, sn[4] = {0}, a = 0, b = 0, d = 0, q = 0;
  for (int i = 0; i < 7; i++) { int r = 1 << (c[i] >> 2), u = c[i] & 3; s[u] |= r; sn[u]++; q |= d & r; d |= b & r; b |= a & r; a |= r; }
  for (int u = 0; u < 4; u++) if (sn[u] >= 5) { int h = str8(s[u]); return h >= 0 ? (8 << 20) + h : (5 << 20) + top(s[u], 5); }
  if (q) { int h = hi(q); return (7 << 20) + h * 16 + hi(a & ~(1 << h)); }
  if (d) { int h = hi(d), r = b & ~(1 << h); if (r) return (6 << 20) + h * 16 + hi(r); }
  int st = str8(a); if (st >= 0) return (4 << 20) + st;
  if (d) return (3 << 20) + (hi(d) << 8) + top(a & ~d, 2);
  if (b) { int h = hi(b), r = b & ~(1 << h); if (r) { int k = hi(r); return (2 << 20) + h * 256 + k * 16 + hi(a & ~(1 << h) & ~(1 << k)); } return (1 << 20) + (h << 12) + top(a & ~b, 3); }
  return top(a, 5); }
static int cls(int a, int b) { int r = a / 4, s = b / 4; if (r < s) swap(r, s); int i = 12 - r, j = 12 - s; return a % 4 == b % 4 ? i * 13 + j : r == s ? i * 14 : j * 13 + i; }
int main() {
  const int N = 169, per = 24000; vector<vector<int>> H(N); for (int a = 0; a < 52; a++) for (int b = 0; b < a; b++) H[cls(a, b)].push_back(a * 52 + b);
  vector<vector<double>> E(N, vector<double>(N, .5)), W(N, vector<double>(N, 0));
  for (int i = 0; i < N; i++) for (int j = 0; j < N; j++) for (int x : H[i]) for (int y : H[j]) { int a = x / 52, b = x % 52, c = y / 52, d = y % 52; if (a != c && a != d && b != c && b != d) W[i][j]++; }
#pragma omp parallel for schedule(dynamic, 1) num_threads(2)
  for (int i = 0; i < N; i++) { mt19937_64 g(i + 7); for (int j = i + 1; j < N; j++) { double s = 0; int n = 0; while (n < per) { int x = H[i][g() % H[i].size()], y = H[j][g() % H[j].size()], c[7], d[7]; c[0] = x / 52; c[1] = x % 52; d[0] = y / 52; d[1] = y % 52; if (c[0] == d[0] || c[0] == d[1] || c[1] == d[0] || c[1] == d[1]) continue;
      for (int k = 2; k < 7; k++) { again: int z = g() % 52; for (int q = 0; q < k; q++) if (c[q] == z) goto again; if (d[0] == z || d[1] == z) goto again; c[k] = d[k] = z; }
      int p = ev7(c), q = ev7(d); s += p > q ? 1 : p == q ? .5 : 0; n++; } E[i][j] = s / n; } }
  for (int i = 0; i < N; i++) for (int j = 0; j < i; j++) E[i][j] = 1 - E[j][i];
  FILE *f = fopen("equity.txt", "w"); for (auto &r : E) { for (double x : r) fprintf(f, "%.4f ", x); fprintf(f, "\n"); } fclose(f);
  f = fopen("pushfold.txt", "w"); vector<double> T(N, 0); for (int i = 0; i < N; i++) T[i] = H[i].size();
  for (double S : {3., 4., 5., 6., 8., 10., 12., 15.}) { vector<double> P(N, .5), C(N, .5), aP(N, 0), aC(N, 0), RP(N, 0), RC(N, 0); double tot = 0;
    for (int t = 1; t <= 4000; t++) { // regret matching+, averaged linearly
      for (int i = 0; i < N; i++) { double v = 0, w = 0; for (int j = 0; j < N; j++) { w += W[i][j]; v += W[i][j] * (C[j] * (2 * S * E[i][j] - S) + (1 - C[j]) * 1); } RP[i] = clamp(RP[i] + v / w + .5, -0.0, 1e9); double alt = max(0., -(v / w + .5)); static vector<double> RF(N, 0); if (t == 1 && i == 0) RF.assign(N, 0); RF[i] = max(0., RF[i] - (v / w + .5)); RP[i] = max(0., RP[i]); (void)alt; P[i] = RP[i] + RF[i] > 0 ? RP[i] / (RP[i] + RF[i]) : .5; }
      for (int j = 0; j < N; j++) { double v = 0, w = 0; for (int i = 0; i < N; i++) { w += W[j][i] * P[i]; v += W[j][i] * P[i] * (2 * S * E[j][i] - S); } double d = w > 0 ? v / w + 1 : 0; static vector<double> RG(N, 0); if (t == 1 && j == 0) RG.assign(N, 0); RC[j] = max(0., RC[j] + d); RG[j] = max(0., RG[j] - d); C[j] = RC[j] + RG[j] > 0 ? RC[j] / (RC[j] + RG[j]) : .5; }
      for (int i = 0; i < N; i++) { aP[i] += t * P[i]; aC[i] += t * C[i]; } tot += t; }
    double p = 0, c = 0; for (int i = 0; i < N; i++) { aP[i] /= tot; aC[i] /= tot; p += T[i] * aP[i]; c += T[i] * aC[i]; } printf("%gbb jam %.1f%% call %.1f%%\n", S, p / 13.26, c / 13.26);
    fprintf(f, "%g", S); for (double x : aP) fprintf(f, " %.2f", x); for (double x : aC) fprintf(f, " %.2f", x); fprintf(f, "\n"); }
}
