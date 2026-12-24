"""Solve every postflop spot used by the app. Slow: a few minutes per spot."""
import os, subprocess, sys
from ranges import OPEN, DEF, VS_3BET, build
from spec import write

def caller3(h, v):
    base = OPEN[h][0]
    c = build(VS_3BET[(h, v)], base)[1]
    return {x: f * base[x] for x, f in c.items()}

FORM = {  # id: (pot, stack, oop range, ip range, oop may bet the flop)
    "BN_BB": (550, 9750, DEF[("BB", "BN")][1], OPEN["BN"][0], 0),
    "CO_BB": (550, 9750, DEF[("BB", "CO")][1], OPEN["CO"][0], 0),
    "LJ_BB": (550, 9750, DEF[("BB", "LJ")][1], OPEN["LJ"][0], 0),
    "SB_BB": (600, 9700, OPEN["SB"][0], DEF[("BB", "SB")][1], 1),
    "BB3_BN": (2050, 9000, DEF[("BB", "BN")][0], caller3("BN", "BB"), 1),
    "BN3_CO": (1850, 9150, caller3("CO", "BN"), DEF[("BN", "CO")][0], 0),
}
SPOTS = [("BN_BB", "Ks7d2c"), ("BB3_BN", "Ah9d4s"), ("LJ_BB", "AhQd3s"), ("BN_BB", "Jh6h6d"), ("SB_BB", "Ad9d4c"),
         ("BN_BB", "8h6d2s"), ("BN3_CO", "Kd8s3c"), ("LJ_BB", "QhJhTh"), ("BB3_BN", "Tc9c6d"), ("CO_BB", "KcJc5h"),
         ("BN_BB", "6s5d4h"), ("LJ_BB", "9h8h4d"), ("SB_BB", "Ts7d5c"), ("BB3_BN", "7h7d3s"), ("BN3_CO", "JhTh6s"),
         ("CO_BB", "Qs8d3c"), ("BN_BB", "AcTc7d"), ("BN_BB", "9d5d3d")]
os.makedirs("out", exist_ok=True)
for i, (form, flop) in enumerate(SPOTS):
    sid = form + "_" + flop
    if os.path.exists("out/%s.json" % sid):
        continue
    pot, stack, oop, ip, lead = FORM[form]
    if flop == "6s5d4h":
        lead = 1
    write("out/%s.txt" % sid, id=sid, form=form, flop=flop, pot=pot, stack=stack, hero=2, hands=10, iters=128, seed=11 + i,
          oop_leads=lead, fbet=(.33, .75), tbet=(.7,), rbet=(.5, 1.25), oop=oop, ip=ip)
    subprocess.run(["./solve", "out/%s.txt" % sid, "out/tmp.json"], check=True)
    os.rename("out/tmp.json", "out/%s.json" % sid)
