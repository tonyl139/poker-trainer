"""Hand-written 6-max 100bb reference ranges, in solver range notation.

Each entry: raise list and call list. "AJs:0.5" means that action is taken half the time.
Whatever is left over folds. Hands with a mixed frequency are graded as "either is fine".
These are simplified ranges written for this app: hand-picked, rounded to always / half the time /
never, then trimmed so each chart plays roughly the frequency that modern 100bb solutions play.
"""
R = "23456789TJQKA"
V = {c: i for i, c in enumerate(R)}


def all_hands():
    out = []
    for i in range(12, -1, -1):
        for j in range(12, -1, -1):
            a, b = R[max(i, j)], R[min(i, j)]
            out.append(a + a if i == j else a + b + ("s" if j < i else "o"))
    return out


HANDS = all_hands()  # row-major 13x13 grid: A..2, suited above the diagonal


def combos(h):
    return 6 if len(h) == 2 else 4 if h[2] == "s" else 12


def expand(tok):
    plus = tok.endswith("+")
    if plus:
        tok = tok[:-1]
    if "-" in tok:
        hi, lo = tok.split("-")
        if len(hi) == 2:
            a, b = sorted((V[hi[0]], V[lo[0]]))
            return [R[i] * 2 for i in range(a, b + 1)]
        assert hi[0] == lo[0] and hi[2] == lo[2], tok
        a, b = sorted((V[hi[1]], V[lo[1]]))
        return [hi[0] + R[i] + hi[2] for i in range(a, b + 1)]
    if len(tok) == 2:
        assert tok[0] == tok[1], tok
        return [R[i] * 2 for i in range(V[tok[0]], 13)] if plus else [tok]
    if plus:
        return [tok[0] + R[i] + tok[2] for i in range(V[tok[1]], V[tok[0]])]
    return [tok]


def parse(s):
    d = {}
    for tok in filter(None, (t.strip() for t in s.replace("\n", ",").split(","))):
        f = 1.0
        if ":" in tok:
            tok, f = tok.split(":")
            f = float(f)
        for h in expand(tok):
            assert h in HANDS, (tok, h)
            d[h] = f  # later tokens override earlier ones
    return d



# Every chart: (raise core, raise mix, raise %, call core, call mix, call %).
# Core hands are always played that way. Mix hands are added at half weight, in order,
# until the chart reaches its target frequency.

RFI = {
    "LJ": ("66+,A2s+,K9s+,QTs+,JTs,T9s,ATo+,KQo", "55,KJo,K8s,Q9s,J9s,98s,87s,76s,65s,44,K7s,K6s,K5s,33,22,54s,QJo", 17.1, "", "", 0),
    "HJ": ("55+,A2s+,K7s+,Q9s+,J9s+,T9s,98s,ATo+,KJo+", "44,KTo,QJo,K6s,K5s,87s,76s,65s,33,22,A9o,Q8s,J8s,T8s,54s,QTo,K4s", 21.4, "", "", 0),
    "CO": ("33+,A2s+,K4s+,Q8s+,J8s+,T8s+,98s,87s,76s,65s,A9o+,KTo+,QTo+", "22,A8o,JTo,K3s,Q7s,54s,97s,Q6s,J7s,K9o,86s,T7s,75s,A5o,A7o", 27.8, "", "", 0),
    "BN": ("22+,A2s+,K2s+,Q2s+,J4s+,T6s+,96s+,85s+,75s+,64s+,54s,A5o+,K9o+,Q9o+,J9o+,T8o+,98o", "A4o,K8o,J8o,53s,A3o,87o,43s", 43.4, "", "", 0),
    # "call" here is the limp
    "SB": ("88+,AJs+,A5s,A4s,KTs+,QTs+,JTs,AJo+,KQo,A8o,A7o,K9o", "77,66,ATs,A9s,A8s,K9s,K8s,Q9s,J9s,T9s,98s,T8s,ATo,A9o,KJo,KTo,QJo,QTo,JTo,A6o,A5o,A4o,K8o,K7o,Q9o,J9o,A3s,A2s,K7s,K6s,87s,76s,65s", 24.4,
           "22-55,A6s-A7s,K2s-K5s,Q2s-Q8s,J4s-J8s,T6s-T7s,96s-97s,85s-86s,75s,64s,54s,A2o-A3o,J8o,T8o-T9o,98o,87o",
           "77,66,ATs,A9s,A8s,K9s,K8s,Q9s,J9s,T9s,98s,T8s,ATo,A9o,KJo,KTo,QJo,QTo,JTo,A6o,A5o,A4o,K8o,K7o,Q9o,J9o,A3s,A2s,K7s,K6s,87s,76s,65s,53s,43s,74s,63s,K6o,K5o,Q8o,J3s,J2s,T5s,95s,97o,76o,K4o,84s,52s,K3o,Q7o,J7o,T7o,K2o,T4s,96o,86o,62s,Q6o,T3s,65o,42s", 37.7),
}

VS_RFI = {
    ("HJ", "LJ"): ("QQ+,AKs,AQs,AKo", "JJ,TT,AJs,KQs,AQo,A5s,ATs,KJs,99,A4s,88,KTs,QJs,77,AJo,KQo,66,55,76s,65s,A3s", 8.1, "", "", 0),
    ("CO", "LJ"): ("QQ+,AKs,AQs,AKo", "JJ,TT,AJs,KQs,AQo,A5s,ATs,KJs,99,A4s,88,KTs,QJs,77,AJo,KQo,66,55,76s,65s,A3s,87s,54s", 8.6, "", "", 0),
    ("CO", "HJ"): ("JJ+,AJs+,KQs,AKo", "TT,99,AQo,ATs,KJs,A5s,A4s,KTs,A9s,QJs,88,77,KQo,AJo,QTs,JTs,66,55,A3s,76s,65s", 9.9, "", "", 0),
    ("BN", "LJ"): ("KK+,AKs", "QQ,AKo,AQs,AJs,A5s,AQo,JJ,KTs,A4s,KQs,KJs,QJs,TT,AJo,KQo,A9s,A3s,ATs,76s,65s,99,K9s,QTs,87s", 7.3,
                   "", "TT,99,JJ,88,ATs,KQs,KJs,QQ,AJs,77,JTs,QJs,AQs,T9s,66,KTs,98s,55,AKo,AQo,87s,44,76s,33", 6.9),
    ("BN", "HJ"): ("KK+,AKs", "QQ,AKo,AQs,AJs,A5s,AQo,JJ,KTs,A4s,KQs,KJs,QJs,AJo,KQo,TT,A9s,A3s,ATs,K9s,QTs,ATo,A8s,76s,65s,99,87s,QJo", 8.8,
                   "", "TT,99,JJ,88,ATs,KQs,KJs,AJs,77,JTs,QJs,AQs,T9s,66,KTs,98s,55,AQo,87s,44,76s,QQ,33", 6.5),
    ("BN", "CO"): ("QQ+,AQs+,AKo", "JJ,TT,AJs,ATs,A5s,A4s,AQo,AJo,KQs,KJs,KTs,KQo,A9s,A8s,A3s,K9s,QJs,QTs,99,ATo,KJo,88,A7s,JTs,Q9s,J9s,T9s,76s,65s,87s,QJo", 11.7,
                   "", "TT,99,88,77,JTs,KQs,KJs,ATs,AJs,QJs,JJ,T9s,66,KTs,98s,55,QTs,87s,AQo,44,76s,33,22,A9s,65s,J9s", 5.4),
    ("SB", "LJ"): ("QQ+,AKs,AQs,AKo", "JJ,TT,AJs,KQs,ATs,KJs,A5s,99,AQo,KTs,QJs,A4s,88,77,QTs,JTs,66,55,A3s,76s,65s,T9s,54s", 7.3, "", "", 0),
    ("SB", "HJ"): ("JJ+,AJs+,KQs,AKo", "TT,ATs,KJs,99,AQo,KTs,A5s,QJs,A4s,88,77,QTs,JTs,A9s,66,KQo,55,76s,65s,T9s,K9s,AJo,J9s", 8.7, "", "", 0),
    ("SB", "CO"): ("TT+,ATs+,KJs+,AQo+", "99,88,KTs,QJs,A5s,A9s,A4s,QTs,JTs,77,AJo,KQo,66,K9s,T9s,A8s,A3s,55,76s,65s,44,J9s", 10.9, "", "", 0),
    ("SB", "BN"): ("99+,A9s+,A5s,KTs+,QTs+,JTs,AJo+", "88,77,66,KQo,K9s,A8s,A4s,A3s,ATo,T9s,J9s,Q9s,55,44,A7s,76s,T8s,98s,KJo,87s,65s,33,22,QJo,54s", 15.0, "", "", 0),
    ("BB", "LJ"): ("KK+,AKs", "QQ,AKo,AQs,JJ,A5s,A4s,KQs,KJs,KTs,QJs,AJs,65s,54s,76s,K9s,QTs,TT,T8s,97s,A3s,86s,75s", 5.8,
                   "22-99,A6s-ATs,A2s,K6s-K8s,Q9s,J9s,T9s,98s,87s,AJo,KQo", "AQo,A5s,TT,JJ,AJs,A3s,KTs,QTs,JTs,K9s,QJs,KJs,KQs,76s,A4s,QQ,AQs,T8s,65s,AKo,54s,97s,86s,ATo,K5s,K4s,K3s,K2s,J8s,Q8s,75s,KJo,64s,AQo,Q7s,53s,T7s,96s,QJo,85s,Q6s,J7s,KTo,74s,43s", 22.8),
    ("BB", "HJ"): ("KK+,AKs", "QQ,AKo,AQs,JJ,A5s,A4s,KQs,KJs,KTs,QJs,AJs,65s,54s,76s,K9s,QTs,TT,T8s,97s,A3s,86s,75s,ATs,J9s,A9s,JTs,64s,K8s,99,Q9s,87s", 7.6,
                   "22-88,A6s-A8s,A2s,K2s-K7s,Q8s,J8s,98s,AQo,AJo,KQo,ATo", "99,TT,JJ,A5s,AJs,ATs,A9s,A3s,KTs,QTs,JTs,K9s,K8s,QJs,KJs,KQs,Q9s,J9s,T9s,87s,76s,A4s,QQ,AQs,T8s,65s,54s,97s,86s,KJo,75s,64s,Q7s,53s,T7s,96s,QJo,KTo,Q6s,J7s,43s,85s,Q5s,Q4s,74s,Q3s,Q2s,QTo,JTo", 23.9),
    ("BB", "CO"): ("QQ+,AKs,AQs,AKo", "JJ,A5s,A4s,AJs,KQs,KJs,KTs,QJs,TT,ATs,65s,54s,76s,K9s,QTs,T8s,97s,A3s,86s,75s,J9s,A9s,JTs,64s,K8s,99,Q9s,87s,AQo,T9s,98s,Q8s,J8s,AJo,53s,A2s", 9.7,
                   "22-88,A6s-A8s,K2s-K7s,Q7s,Q6s,AJo,ATo,KQo,KJo", "99,TT,JJ,AJs,ATs,A9s,A3s,A2s,KTs,QTs,JTs,K9s,K8s,QJs,KJs,KQs,Q9s,Q8s,J9s,J8s,T9s,98s,87s,76s,A4s,T8s,65s,54s,97s,86s,AQo,75s,64s,53s,T7s,96s,QJo,KTo,J7s,43s,Q5s,Q4s,Q3s,85s,A9o,QTo,JTo,74s,Q2s,A8o,96s,63s,J6s,T9o", 25.7),
    ("BB", "BN"): ("JJ+,AJs+,KQs,A5s,A4s,AQo+", "TT,99,88,ATs,KJs,KTs,QJs,QTs,JTs,AJo,KQo,A9s,A3s,K9s,Q9s,J9s,T9s,T8s,98s,97s,86s,75s,65s,54s,87s,76s,ATo,64s,KJo,A8s,K8s,J8s,53s,QJo", 13.4,
                   "22-77,A6s,A7s,A2s,K2s-K7s,Q2s-Q8s,J5s-J7s,T6s-T7s,96s,85s,74s,63s,43s,A4o-A9o,KTo,K9o,QTo,Q9o,JTo,J9o,T9o,T8o,98o",
                   "TT,99,88,ATs,KJs,KTs,QJs,QTs,JTs,AJo,KQo,A9s,A8s,A3s,K9s,K8s,Q9s,J9s,J8s,T9s,T8s,98s,97s,87s,86s,76s,75s,65s,64s,54s,53s,ATo,KJo,QJo,A3o,A2o,87o,J4s,52s,95s,84s,K8o,76o,J8o,Q8o,97o,65o,J3s,T5s,K7o,J2s,42s,94s,K6o,A5o", 43.4),
    ("BB", "SB"): ("JJ+,AQs+,A5s,AQo+", "TT,99,AJs,ATs,KQs,KJs,KTs,QJs,QTs,AJo,A4s,A3s,KQo,A9o,A8o,A7o,K9s,K6o,K5o,K4o,Q9s,J9s,T8s,97s,86s,75s,64s,53s,A6o,A5o,Q8s,J8s,T7s,96s,85s,K7o,Q7o,Q6o,J7o", 16.3,
                   "22-88,A6s-A9s,A2s,K2s-K8s,Q2s-Q7s,J4s-J7s,JTs,T6s,T9s,98s,87s,76s,65s,54s,ATo,KJo,KTo,K9o,K8o,QJo,QTo,Q9o,JTo,J9o,T9o,T8o,98o,A2o-A4o",
                   "TT,99,AJs,ATs,KQs,KJs,KTs,QJs,QTs,AJo,A4s,A3s,KQo,A9o,A8o,A7o,A6o,A5o,K9s,Q9s,Q8s,J9s,J8s,T8s,T7s,97s,96s,86s,85s,75s,64s,53s,43s,74s,63s,K7o,Q8o,J8o,87o,97o,K6o,76o,J3s,J2s,T5s,95s,84s,52s,K5o,65o,T7o,Q7o,T4s,T3s,T2s,94s,42s,32s,73s,62s,K3o,54o,Q6o,J7o,K2o,86o,96o,93s,Q5o", 48.3),
}

# "call" is the check behind
VS_LIMP = ("88+,A9s+,A5s,KTs+,QTs+,ATo+,KJo+,QJo,K4o-K6o,Q5o-Q6o", "77,66,A8s,A7s,A4s,A3s,K9s,K8s,Q9s,JTs,J9s,T9s,T8s,98s,97s,87s,86s,76s,75s,65s,64s,54s,53s,A9o,A8o,A7o,KTo,K9o,QTo,Q9o,JTo,J9o,T9o,A5o,A4o,K7o,K3o,K2o,Q7o,Q4o,J7o,J6o,T7o,T6o,96o,86o,75o,55,Q8s,J8s,T7s,96s,43s", 40.6)

VS_3BET = {
    # out of position: 4-bet more, call less
    ("LJ", "HJ"): ("KK+,AKs,AKo", "QQ,AQo,A5s,A4s,AQs,JJ,KQo,AJs,KJs,TT,AJo,A3s,KTs,ATs", 21.8, "", "QQ,JJ,TT,AQs,AJs,KQs,99,ATs,KJs,QJs,JTs,88,77,T9s,KTs,A5s,76s,65s,66", 15.1),
    ("LJ", "CO"): ("KK+,AKs,AKo", "QQ,JJ,AQo,A5s,A4s,AQs,KQo,TT,AJs,KJs,AJo,A3s,KTs,ATs,K9s", 23.8, "", "QQ,JJ,TT,AQs,AJs,KQs,99,ATs,KJs,QJs,JTs,88,77,T9s,KTs,A5s,76s,65s,66", 13.8),
    ("LJ", "BN"): ("KK+,AKs,AKo", "QQ,JJ,AQo,A5s,A4s,KQo,AJo,A3s,KTs,K9s,ATs,A2s,TT,K8s", 21.9, "AJs,KQs,TT", "QQ,JJ,AQs,99,ATs,KJs,88,QJs,JTs,77,T9s,KTs,QTs,98s,87s,76s,66,65s,55,A5s", 23.3),
    ("HJ", "CO"): ("KK+,AKs,AKo", "QQ,JJ,AQo,A5s,A4s,AQs,KQo,TT,AJs,KJs,AJo,A3s,KTs,ATs,K9s,A9s,K8s,KJo,A2s", 22.2, "", "QQ,JJ,TT,AQs,AJs,KQs,99,ATs,KJs,QJs,JTs,88,77,T9s,KTs,A5s,QTs,98s,76s,65s,66", 14.5),
    ("HJ", "BN"): ("KK+,AKs,AKo", "QQ,JJ,AQo,A5s,A4s,KQo,AJo,A3s,KTs,K9s,ATs,A2s,TT,K8s,A9s,KJo,A8s,K7s,ATo", 21.6, "AJs,KQs,TT,AQs", "QQ,JJ,99,ATs,KJs,88,QJs,JTs,77,T9s,KTs,QTs,98s,87s,76s,66,65s,55,A5s", 20.8),
    ("CO", "BN"): ("KK+,AKs,AKo", "QQ,JJ,AQo,A5s,A4s,KQo,AJo,A3s,KTs,K9s,ATs,A2s,TT,K8s,A9s,KJo,A8s,K7s,ATo,A9o,KTo,QJo", 20.6, "AJs,KQs,TT,AQs", "QQ,JJ,99,KJs,ATs,QJs,88,JTs,77,T9s,KTs,QTs,98s,87s,76s,66,65s,55,A5s,Q9s,J9s,44,54s", 20.4),
    # in position against the blinds: mostly call, 4-bet polar
    ("LJ", "SB"): ("KK+,AKs", "AKo,A5s,QQ,A4s,K9s,AQo,KTs,A3s,AJo,K8s", 11.5, "JJ-77,AJs,AQs,ATs,KQs,KJs,QJs,JTs", "QQ,AKo,AQo,KTs,QTs,T9s,98s,87s,76s,65s,66,55,A5s,44,A9s,A4s,33,22,54s", 36.6),
    ("LJ", "BB"): ("KK+,AKs", "AKo,A5s,A4s,A3s,AQo,K9s,K8s,AJo,ATo", 9.5, "JJ-77,AJs,AQs,ATs,KQs,KJs,QJs,JTs,KTs", "QQ,AKo,AQo,QTs,T9s,98s,87s,76s,65s,66,55,A5s,A9s,44,A4s,A8s,33,22,54s", 38.8),
    ("HJ", "SB"): ("KK+,AKs", "AKo,A5s,QQ,A4s,K9s,AQo,KTs,A3s,AJo,K8s,ATo,K7s,A8s,KJo", 11.1, "JJ-77,AJs,AQs,ATs,KQs,KJs,QJs,JTs,QTs,T9s", "QQ,AKo,AQo,KTs,98s,87s,76s,65s,66,55,A9s,A5s,44,J9s,Q9s,A4s,K9s,33,22,54s,KQo", 36.3),
    ("HJ", "BB"): ("KK+,AKs", "AKo,A5s,A4s,A3s,AQo,K8s,AJo,K7s,ATo,KJo,A2s", 9.6, "JJ-77,AJs,AQs,ATs,KQs,KJs,KTs,QJs,JTs,QTs,T9s", "QQ,AKo,AQo,98s,87s,76s,65s,66,55,A9s,A5s,44,J9s,Q9s,K9s,A8s,A4s,33,22,54s,KQo", 39.1),
    ("CO", "SB"): ("KK+,AKs", "AKo,A5s,QQ,A4s,K8s,AQo,K7s,A3s,AJo,ATo,KJo,A9o,JJ,KTs,K6s", 11.1, "TT-66,A9s,AJs,AQs,ATs,KQs,KJs,QJs,JTs,QTs,T9s,98s", "JJ,QQ,AKo,AQo,KTs,87s,76s,65s,55,44,J9s,Q9s,K9s,A8s,A5s,KQo,A4s,33,54s,T8s,22", 35.8),
    ("CO", "BB"): ("KK+,AKs", "AKo,A5s,A4s,A3s,AQo,K8s,K7s,AJo,K6s,ATo,KJo,A9o,A2s,Q8s", 10.3, "JJ-66,A9s,AJs,AQs,ATs,KQs,KJs,KTs,QJs,JTs,QTs,T9s,98s", "QQ,AKo,AQo,87s,76s,65s,55,44,J9s,Q9s,K9s,A8s,A5s,KQo,A7s,A4s,33,54s,T8s,22,AJo", 37.6),
    ("BN", "SB"): ("KK+,AKs", "AKo,A5s,QQ,A4s,K7s,AQo,K6s,A3s,AJo,ATo,KJo,A9o,JJ,K5s,A8o,Q8s,KTo,QJo", 8.1, "TT-22,A7s-AQs,K9s-KQs,Q9s-QJs,J9s,JTs,T8s,T9s,97s,98s,87s,76s,65s,54s", "JJ,QQ,AKo,AQo,KQo,86s,75s,A6s,A5s,A4s,A3s,AJo,Q8s,J8s,K8s,KJo,A2s,64s,53s,K7s,QJo,ATo,T7s,96s,85s,J7s,KTo", 48.9),
    ("BN", "BB"): ("KK+,AKs", "AKo,A5s,QQ,A4s,K7s,AQo,K6s,A3s,AJo,ATo,KJo,A9o,JJ,K5s,A8o,Q8s,KTo,QJo,Q7s,J7s", 8.6, "TT-22,A7s-AQs,K9s-KQs,Q9s-QJs,J9s,JTs,T8s,T9s,97s,98s,87s,76s,65s,54s", "JJ,QQ,AKo,AQo,KQo,86s,75s,A6s,A5s,A4s,A3s,AJo,Q8s,J8s,K8s,KJo,A2s,64s,53s,K7s,QJo,ATo,T7s,96s,85s,J7s,KTo", 47.3),
    ("SB", "BB"): ("KK+,AKs", "AKo,QQ,A5s,A4s,A8o,JJ,AJo,A7o,K9o,AQo,KQo,A9o,A6o,K8o,KJo,A5o,K7o,A4o,TT", 17.2, "88-TT,AJs,AQs,KTs+,QTs+,JTs", "JJ,QQ,AKo,AQo,77,66,ATs,A9s,A8s,K9s,Q9s,J9s,T9s,98s,T8s,87s,76s,65s,KQo,AJo,A5s,A4s,A3s,KJo,QJo,ATo", 37.4),
}

VS_4BET = {
    ("HJ", "LJ"): ("KK,AKs", "AKo,AA,QQ,A5s", 18.4, "", "AA,QQ,JJ,TT,AKo,AQs,AJs,99,KQs,88,77,76s,65s,66,55,A5s,A4s,ATs,KJs", 43.3),
    ("CO", "LJ"): ("KK,AKs", "AKo,AA,QQ,A5s", 17.5, "", "AA,QQ,JJ,TT,AKo,AQs,AJs,99,KQs,88,77,76s,65s,66,55,87s,54s,A5s,A4s,ATs,KJs", 45.1),
    ("CO", "HJ"): ("KK,AKs", "AKo,AA,QQ,A5s", 16.1, "AQs", "AA,QQ,JJ,TT,AKo,AJs,99,KQs,KJs,88,77,76s,65s,66,55,A5s,A4s,ATs,KTs", 48.2),
    ("BN", "LJ"): ("KK,AKs", "AKo,AA,QQ,A5s", 19.4, "", "AA,QQ,JJ,TT,AKo,AQs,AJs,KQs,99,KJs,A5s,A4s,76s,65s,87s,ATs,KTs,AQo,QJs", 40.0),
    ("BN", "HJ"): ("KK,AKs", "AKo,QQ,AA", 18.4, "", "AA,QQ,JJ,TT,AKo,AQs,AJs,KQs,99,KJs,A5s,AQo,JTs,KTs,A4s,76s,65s,87s,QJs,ATs", 41.6),
    ("BN", "CO"): ("KK,AKs,AKo", "QQ,JJ,A5s", 17.1, "AA,TT,99,AJs,AQs,KQs,JTs", "QQ,JJ,KJs,AQo,QJs,A5s,A4s,KTs,ATs,K9s,76s,65s,87s,88,T9s,A9s,A3s", 45.2),
    ("SB", "LJ"): ("AKs", "AA,KK,AKo,QQ,JJ", 20.6, "TT,99,AQs", "AA,KK,AKo,QQ,JJ,88,77,AJs,66,55,A5s,76s,65s,JTs,T9s,KQs,54s,ATs", 45.7),
    ("SB", "HJ"): ("AKs", "KK,AA,AKo,QQ,JJ", 20.0, "TT,99,AQs", "AA,KK,AKo,QQ,JJ,88,77,AJs,66,55,A5s,76s,65s,KJs,KQs,JTs,T9s,ATs,KTs,AQo", 46.8),
    ("SB", "CO"): ("KK,AKs", "AKo,QQ,AA,JJ,A5s,ATs", 18.6, "TT,99,88,AQs,AJs,KQs", "AA,AKo,QQ,JJ,77,66,55,A5s,A4s,A3s,76s,65s,KJs,JTs,AQo,T9s,ATs,KTs,QJs,QTs", 52.2),
    ("SB", "BN"): ("KK,QQ,AKs,AKo", "A5s,JJ,TT", 17.3, "AA,99,88,77,66,ATs+,KTs+,QJs,JTs,T9s,98s,87s,76s,AQo", "JJ,TT,55,A5s,A4s,A3s,A9s,K9s,QTs,AJo,65s,44,J9s", 56.0),
    ("BB", "LJ"): ("AKs", "AA,KK,AKo,A5s,QQ", 21.4, "", "JJ,AA,KK,QQ,AKo,AQs,AJs,TT,KQs,76s,65s,54s,JTs,97s,T8s,A5s,A4s", 42.2),
    ("BB", "HJ"): ("AKs", "AA,KK,AKo,JJ,QQ,A5s", 21.0, "", "QQ,AA,KK,JJ,AKo,AQs,AJs,TT,KQs,76s,65s,54s,KJs,ATs,97s,T8s,A5s,A4s,KTs,JTs", 42.5),
    ("BB", "CO"): ("KK,AKs", "AKo,AA,QQ,JJ,A5s", 18.8, "TT,99,AQs,AJs", "AA,AKo,QQ,JJ,KQs,ATs,A5s,A4s,76s,65s,54s,KJs,AQo,T8s,97s,JTs,87s,KTs,QJs,J9s", 49.6),
    ("BB", "BN"): ("KK,AKs,AKo", "QQ,AA,JJ,TT,A5s,A4s", 19.4, "99,88,ATs+,A9s,KTs+,QJs,JTs,T9s,98s,87s,76s,65s,54s", "AA,QQ,JJ,TT,AQo,K9s,A5s,A4s,A3s,QTs,97s,86s,75s,J9s", 54.1),
    ("BB", "SB"): ("", "AKo,QQ,JJ,KK,A5s,AKs,TT", 12.6, "AA,99,AQs,AJs,ATs", "KK,AKs,QQ,JJ,AKo,TT,KQs,KJs,AQo,KTs,QJs,QTs,A5s,A4s,T8s,97s,86s,75s,64s,J9s,AJo,KQo,Q9s,K9s", 46.2),
}


def pct(d, base=None):
    num = sum(f * combos(h) * (base.get(h, 0) if base else 1) for h, f in d.items())
    den = sum(f * combos(h) for h, f in base.items()) if base else 1326
    return 100 * num / den


def build(spec, base=None):
    rc, rm, rt, cc, cm, ct = spec
    r, c = parse(rc), {}
    if base is not None:
        r = {h: 1.0 for h in r if h in base}
    for h in parse(rm):
        if pct(r, base) >= rt - 0.15:
            break
        if h not in r and (base is None or h in base):
            r[h] = 0.5
    for h in parse(rm):  # still short: play the first mix hands every time
        if pct(r, base) >= rt - (1.2 if base else 0.3):
            break
        if r.get(h) == 0.5:
            r[h] = 1.0
    if ct:
        for h in parse(cc):
            if base is None or h in base:
                if r.get(h, 0) < 1:
                    c[h] = 1 - r.get(h, 0)
        for h in parse(cm):
            if pct(c, base) >= ct - 0.15:
                break
            if h not in c and r.get(h, 0) < 1 and (base is None or h in base):
                c[h] = 0.5
        # still short: hands that were half raise / half fold become raise-or-call, then full calls
        for h in parse(cm):
            if pct(c, base) >= ct - 0.15:
                break
            if (base is None or h in base) and c.get(h) == 0.5 and r.get(h, 0) == 0:
                c[h] = 1.0
    return r, c


def to_solver(d):
    return ",".join(h if f >= 1 else "%s:%g" % (h, f) for h, f in d.items() if f > 0)


OPEN = {p: build(s) for p, s in RFI.items()}
DEF = {k: build(s) for k, s in VS_RFI.items()}


def charts():
    """[(id, group, hero, villain, raise, call, base, target raise, target call)]"""
    out = []
    for p, s in RFI.items():
        out.append(("rfi_" + p, "rfi", p, None, *OPEN[p], None, s[2], s[5]))
    for (h, v), s in VS_RFI.items():
        out.append(("def_%s_%s" % (h, v), "def", h, v, *DEF[(h, v)], None, s[2], s[5]))
    r, _ = build((*VS_LIMP, "", "", 0))
    c = {h: 1 - r.get(h, 0) for h in HANDS if r.get(h, 0) < 1}
    out.append(("limp_BB_SB", "def", "BB", "SB", r, c, None, 40.6, 59.4))
    for (h, v), s in VS_3BET.items():
        out.append(("v3b_%s_%s" % (h, v), "v3b", h, v, *build(s, OPEN[h][0]), OPEN[h][0], s[2], s[5]))
    for (h, v), s in VS_4BET.items():
        out.append(("v4b_%s_%s" % (h, v), "v4b", h, v, *build(s, DEF[(h, v)][0]), DEF[(h, v)][0], s[2], s[5]))
    return out


if __name__ == "__main__":
    for cid, g, h, v, r, c, base, rt, ct in charts():
        for x in set(r) | set(c):
            if r.get(x, 0) + c.get(x, 0) > 1.001:
                print("  OVER 1:", cid, x)
        a, b = pct(r, base), pct(c, base)
        print("%-12s raise %5.1f (%4.1f)  call %5.1f (%4.1f)  %s" % (cid, a, rt, b, ct, "<<<" if abs(a - rt) > 1.2 or abs(b - ct) > 1.5 else ""))
