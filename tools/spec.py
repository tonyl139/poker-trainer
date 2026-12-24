"""Turn a formation + flop into a plain-text spec for solve.cpp."""
from ranges import parse, expand
S = "cdhs"


def weights(d):
    out = []
    for h, f in d.items():
        a, b = h[0], h[1]
        if len(h) == 2:
            out += [(a + S[i] + b + S[j], f) for i in range(4) for j in range(i)]
        elif h[2] == "s":
            out += [(a + s + b + s, f) for s in S]
        else:
            out += [(a + s + b + t, f) for s in S for t in S if s != t]
    return out


def write(path, **k):
    with open(path, "w") as f:
        for key in ("id", "form", "flop", "pot", "stack", "hero", "hands", "iters", "seed", "oop_leads"):
            f.write("%s %s\n" % (key, k[key]))
        for key in ("fbet", "tbet", "rbet"):
            f.write("%s %d %s\n" % (key, len(k[key]), " ".join(map(str, k[key]))))
        for key in ("oop", "ip"):
            w = weights(k[key])
            f.write("%s %d %s\n" % (key, len(w), " ".join("%s %g" % x for x in w)))
