#!/usr/bin/env python3
"""Recalcul indépendant des questions 2 et 3 de la page revision.html. Usage : revision.py [--json] ; revision.py --sujet < enonce.json"""
import itertools, json, pathlib, sys
R = json.loads((pathlib.Path(__file__).parent / "resultats.json").read_text())

# Question 2 : stagnation recalculée à partir des meilleures fitness, arrêt, énumération exhaustive
F = R["filRouge"]
best = [g["best"] for g in F["run"]["generations"]]
rec, s, stag = best[0], 0, [0]
for b in best[1:]:
    if b > rec: rec, s = b, 0
    else: s += 1
    stag.append(s)
arret = next(t for t, x in enumerate(stag) if x >= F["cfg"]["Smax"])
ob = F["pb"]["objets"]; C = F["pb"]["C"]
sacs = list(itertools.product([0, 1], repeat=len(ob)))
real = [g for g in sacs if sum(o["p"] for o, x in zip(ob, g) if x) <= C]
opt = max(sum(o["v"] for o, x in zip(ob, g) if x) for g in real)
gen = next(t for t, b in enumerate(best) if b == max(best))
q2 = {"stagnation": stag, "arret": arret, "meilleur": max(best), "generation": gen, "total": len(sacs), "realisables": len(real), "exact": opt}

# Question 3 : objets de la page Entraînement, capacité 10
O = [("A", 2, 6), ("B", 3, 6), ("C", 1, 4), ("D", 5, 9), ("E", 4, 5)]
def reparer(g):
    g = list(g)
    while sum(O[i][1] for i in range(5) if g[i]) > 10:
        pris = [i for i in range(5) if g[i]]
        g[min(pris, key=lambda i: (O[i][2] / O[i][1], i))] = 0
    return g, sum(O[i][2] for i in range(5) if g[i])
g1, f1 = reparer([0, 1, 0, 1, 1])
notes = [16, 15, 19, 10]
tires = [int(r * 4) for r in (0.62, 0.31)]
gagnant = tires[0]
for i in tires[1:]:
    if notes[i] > notes[gagnant]: gagnant = i
av, tm = [1, 0, 1, 0, 0], [0.45, 0.91, 0.07, 0.12, 0.03]
mute = [1 - x if r < 0.10 else x for x, r in zip(av, tm)]
g3, f3 = reparer(mute)
q3 = {"reparation": "".join(map(str, g1)), "f1": f1, "gagnant": gagnant + 1, "mute": "".join(map(str, mute)), "f3": f3,
      "elitisme": max([16, 15, 19, 10]) > max([19, 12, 17, 14])}

def corriger_sujet(S):
    """Recalcule un sujet tiré au hasard à partir de son énoncé seul (population et tirages)."""
    pop = [[int(c) for c in g] for g in S["pop"]]
    ev = [reparer(g) for g in pop]
    fP = [f for _, f in ev]
    num = lambda r: int(r * 4 + 1e-9)
    gagn = []
    for a, b in S["tournois"]:
        i, j = num(a), num(b)
        gagn.append(j if fP[j] > fP[i] else i)
    enf = []
    for k, (rc, rp) in enumerate(S["croisements"]):
        a, b = ev[gagn[2 * k]][0], ev[gagn[2 * k + 1]][0]
        if rc < 0.8:
            q = int(rp * 4 + 1e-9) + 1
            enf += [a[:q] + b[q:], b[:q] + a[q:]]
        else:
            enf += [a[:], b[:]]
    fin = [reparer([1 - x if r < 0.10 else x for x, r in zip(e, t)]) for e, t in zip(enf, S["mutations"])]
    fE = [f for _, f in fin]
    nouv = fE[:]
    if max(fP) > max(fE): nouv[fE.index(min(fE))] = max(fP)
    return {"fP": fP, "parents": [i + 1 for i in gagn], "enfants": ["".join(map(str, g)) for g, _ in fin], "fE": fE, "nouv": nouv}

out = {"q2": q2, "q3": q3}
if "--sujet" in sys.argv: print(json.dumps(corriger_sujet(json.loads(sys.stdin.read()))))
elif "--json" in sys.argv: print(json.dumps(out))
else:
    ok = q2["arret"] == 20 and q2["exact"] == 40 and q3 == {"reparation": "01010", "f1": 15, "gagnant": 3, "mute": "10001", "f3": 11, "elitisme": False}
    print("Révision", "OK" if ok else "KO", out); sys.exit(0 if ok else 1)
