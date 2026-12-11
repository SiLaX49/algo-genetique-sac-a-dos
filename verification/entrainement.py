#!/usr/bin/env python3
"""Recalcule les exercices d'entraînement à la main (entrainement.html), sans le moteur JS.
Règles du cours : réparation (plus petit rapport v/p d'abord, lettre la plus basse à égalité),
tournoi de taille k (numéro = floor(r*N)+1, avec remise, plus grande fitness, premier tiré à égalité), croisement 1 point (point = floor(r*(n-1))+1, si tirage < 0,8),
mutation (bascule si tirage < 0,10), élitisme strict. Usage : python3 verification/entrainement.py [--json]"""
import json, math, sys
from fractions import Fraction as F

OBJ = [("A", "Gourde", 2, 6), ("B", "Pull", 3, 6), ("C", "Lampe frontale", 1, 4), ("D", "Tente", 5, 9), ("E", "Réchaud", 4, 5)]
CAP = 10
n = len(OBJ)
ordre = sorted(range(n), key=lambda i: (F(OBJ[i][3], OBJ[i][2]), i))

def poids(g): return sum(OBJ[i][2] for i in range(n) if g[i])
def val(g): return sum(OBJ[i][3] for i in range(n) if g[i])
def bits(s): return [int(c) for c in s]
def txt(g): return "".join(map(str, g))

def reparer(g):
    g = list(g); ret = []
    for i in ordre:
        if poids(g) <= CAP: break
        if g[i]: g[i] = 0; ret.append(OBJ[i][0])
    return g, ret

def roulette(fits):
    s = sum(fits); cum = []; c = F(0)
    for f in fits: c += F(f, s); cum.append(c)
    return s, cum
def tournoi(tirs, fits):
    idx = [math.floor(F(str(r)) * len(fits)) for r in tirs]
    g = idx[0]
    for i in idx[1:]:
        if fits[i] > fits[g]: g = i
    return idx, g
def choisir(cum, r):
    r = F(str(r))
    for i, c in enumerate(cum):
        if r < c: return i
    return len(cum) - 1

R = {"ordre": [OBJ[i][0] for i in ordre]}
# Ex 1 : réparer et noter
ex1 = []
for s in ["11100", "01011", "11011", "10111", "11111"]:
    g = bits(s); gr, ret = reparer(g)
    ex1.append({"chrom": s, "poids": poids(g), "retires": ret, "final": txt(gr), "poidsFinal": poids(gr), "fitness": val(gr)})
R["ex1"] = ex1
# Ex 2 : tournoi de taille 2 (fitness données)
f2 = [15, 20, 15, 5]; T2 = [[0.62, 0.10], [0.50, 0.30], [0.95, 0.80], [0.24, 0.26]]
R["ex2"] = {"fits": f2, "tours": [dict(zip(("idx", "g"), tournoi(t, f2))) for t in T2]}
R["ex2"]["choix"] = [x["g"] + 1 for x in R["ex2"]["tours"]]
# Ex 3 : chances de chaque rang (notes distinctes 20, 15, 10, 5), k = 2 et 3, comparées à la roulette
f3 = [20, 15, 10, 5]; N3 = 4
def chances(k): return [F((N3 - j) ** k - (N3 - j - 1) ** k, N3 ** k) for j in range(N3)]
# contrôle par énumération de tous les tirages possibles
def chances_enum(k):
    import itertools
    c = [0] * N3
    for t in itertools.product(range(N3), repeat=k):
        g = t[0]
        for i in t[1:]:
            if f3[i] > f3[g]: g = i
        c[g] += 1
    return [F(x, N3 ** k) for x in c]
assert chances(2) == chances_enum(2) and chances(3) == chances_enum(3)
R["ex3b"] = {"k2": [str(x) for x in chances(2)], "k3": [str(x) for x in chances(3)], "roulette": [str(F(f, sum(f3))) for f in f3]}
# Ex 4 : tournoi de taille 3, N = 5
f4 = [18, 21, 9, 21, 14]; T4 = [[0.15, 0.71, 0.66], [0.30, 0.65, 0.97], [0.41, 0.52, 0.48]]
R["ex4b"] = {"choix": [tournoi(t, f4)[1] + 1 for t in T4], "idx": [[i + 1 for i in tournoi(t, f4)[0]] for t in T4]}
# Ex 3 : croisement
ex3 = []
for p1, p2, rc, rp in [("11010", "00111", 0.35, 0.62), ("10101", "01110", 0.85, None), ("11100", "00011", 0.20, 0.10)]:
    a, b = bits(p1), bits(p2)
    if rc < 0.8:
        k = math.floor(rp * (n - 1)) + 1
        e1, e2 = a[:k] + b[k:], b[:k] + a[k:]
    else:
        k, e1, e2 = None, a, b
    ex3.append({"p1": p1, "p2": p2, "rc": rc, "rp": rp, "point": k, "e1": txt(e1), "e2": txt(e2)})
R["ex3"] = ex3
# Ex 4 : mutation puis réparation
g = bits("10101"); tm = [0.52, 0.04, 0.73, 0.08, 0.66]
gm = [b ^ 1 if t < 0.10 else b for b, t in zip(g, tm)]
gr, ret = reparer(gm)
R["ex4"] = {"avant": "10101", "tirages": tm, "mutes": [OBJ[i][0] for i in range(n) if tm[i] < 0.10], "apres": txt(gm), "poidsApres": poids(gm), "retires": ret, "final": txt(gr), "poidsFinal": poids(gr), "fitness": val(gr)}
# Ex 5 : élitisme et test d'arrêt
par, enf = [16, 21, 15, 19], [18, 12, 20, 9]
mp, me = max(par), max(enf)
nv = list(enf)
if mp > me: nv[enf.index(min(enf))] = mp
record_avant, stag_avant, t = 21, 9, 3
rec = max(record_avant, max(nv)); stag = 0 if max(nv) > record_avant else stag_avant + 1
R["ex5"] = {"parents": par, "enfants": enf, "nouvelle": nv, "elitisme": mp > me, "record": rec, "stagnation": stag, "t": t + 1, "continue": (t + 1) < 30 and stag < 10}
# Sujets type examen A et B : un cycle complet, N = 4, tournoi de taille 2
def sujet(pop, T, CR, MT):
    P = []
    for s0 in pop:
        g = bits(s0); gr, ret = reparer(g)
        P.append({"tire": s0, "poids": poids(g), "retires": ret, "g": txt(gr), "p": poids(gr), "f": val(gr)})
    fits = [x["f"] for x in P]
    tours = [tournoi(t, fits) for t in T]
    couples, enfants = [], []
    for k, (rc, rp) in enumerate(CR):
        i1, i2 = tours[2 * k][1], tours[2 * k + 1][1]
        a, b = bits(P[i1]["g"]), bits(P[i2]["g"])
        if rc < 0.8:
            pt = math.floor(F(str(rp)) * (n - 1)) + 1; e1, e2 = a[:pt] + b[pt:], b[:pt] + a[pt:]
        else:
            pt, e1, e2 = None, a, b
        couples.append({"i1": i1 + 1, "i2": i2 + 1, "rc": rc, "rp": rp, "point": pt, "e1": txt(e1), "e2": txt(e2)})
        enfants += [e1, e2]
    E = []
    for e, tm in zip(enfants, MT):
        gm = [b ^ 1 if t < 0.10 else b for b, t in zip(e, tm)]
        gr, ret = reparer(gm)
        E.append({"avant": txt(e), "apres": txt(gm), "poidsApres": poids(gm), "retires": ret, "g": txt(gr), "p": poids(gr), "f": val(gr)})
    mp, me = max(fits), max(x["f"] for x in E)
    nv = [x["f"] for x in E]
    el = mp > me
    if el: nv[nv.index(min(nv))] = mp
    return {"pop": P, "tours": [g + 1 for _, g in tours], "couples": couples, "enfants": E, "meilleurParent": mp, "meilleurEnfant": me,
            "elitisme": el, "nouvelle": nv, "moyAvant": sum(fits) / 4, "moyApres": sum(nv) / 4}
A = sujet(["11100", "01011", "10111", "01100"], [[0.18, 0.80], [0.97, 0.63], [0.36, 0.27], [0.54, 0.96]], [(0.15, 0.86), (0.96, None)],
          [[0.20, 0.87, 0.79, 0.95, 0.04], [0.21, 0.79, 0.68, 0.51, 0.02], [0.90, 0.55, 0.15, 0.94, 0.74], [0.16, 0.85, 0.77, 0.36, 0.91]])
B = sujet(["10010", "00111", "11001", "01110"], [[0.35, 0.55], [0.16, 0.84], [0.66, 0.68], [0.36, 0.91]], [(0.65, 0.75), (0.35, 0.19)],
          [[0.90, 0.45, 0.47, 0.73, 0.20], [0.48, 0.39, 0.03, 0.31, 0.29], [0.29, 0.58, 0.64, 0.69, 0.05], [0.60, 0.12, 0.38, 0.31, 0.93]])
# optimum et glouton
best = max((val(bits(format(m, "05b"))), format(m, "05b")) for m in range(32) if poids(bits(format(m, "05b"))) <= CAP)
nb_opt = sum(1 for m in range(32) if poids(bits(format(m, "05b"))) <= CAP and val(bits(format(m, "05b"))) == best[0])
gl = [0] * n
for i in reversed(ordre):
    if poids(gl) + OBJ[i][2] <= CAP: gl[i] = 1
R["examen"] = dict(A, optimum=best[0], nbOptima=nb_opt, glouton={"g": txt(gl), "p": poids(gl), "f": val(gl)})
R["examenB"] = B
if "--json" in sys.argv: print(json.dumps(R, ensure_ascii=False))
else: print(json.dumps(R, ensure_ascii=False, indent=1))
