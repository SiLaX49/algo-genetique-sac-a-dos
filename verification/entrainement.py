#!/usr/bin/env python3
"""Recalcule les exercices d'entraînement à la main (entrainement.html), sans le moteur JS.
Règles du cours : réparation (plus petit rapport v/p d'abord, lettre la plus basse à égalité),
roulette (premier cumul strictement supérieur au tirage), croisement 1 point (point = floor(r*(n-1))+1, si tirage < 0,8),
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
# Ex 2 : roulette (fitness données)
fits = [20, 15, 10, 5]; tirs = [0.12, 0.75, 0.40, 0.93]
s, cum = roulette(fits)
R["ex2"] = {"fits": fits, "somme": s, "probas": [float(F(f, s)) for f in fits], "cumuls": [float(c) for c in cum], "tirages": tirs, "choix": [choisir(cum, r) + 1 for r in tirs]}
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
# Sujet type examen : un cycle complet, N = 4
pop = ["11100", "01011", "10111", "01100"]
P = []
for s0 in pop:
    g = bits(s0); gr, ret = reparer(g)
    P.append({"tire": s0, "poids": poids(g), "retires": ret, "g": txt(gr), "p": poids(gr), "f": val(gr)})
fits = [x["f"] for x in P]; s, cum = roulette(fits)
couples_t = [(0.30, 0.70, 0.55, 0.40), (0.10, 0.90, 0.85, None)]
mut_t = [[0.33, 0.81, 0.15, 0.47, 0.62], [0.71, 0.29, 0.06, 0.58, 0.44], [0.55, 0.38, 0.92, 0.07, 0.26], [0.64, 0.19, 0.83, 0.35, 0.50]]
couples, enfants = [], []
for (r1, r2, rc, rp) in couples_t:
    i1, i2 = choisir(cum, r1), choisir(cum, r2)
    a, b = bits(P[i1]["g"]), bits(P[i2]["g"])
    if rc < 0.8:
        k = math.floor(rp * (n - 1)) + 1; e1, e2 = a[:k] + b[k:], b[:k] + a[k:]
    else:
        k, e1, e2 = None, a, b
    couples.append({"r1": r1, "r2": r2, "i1": i1 + 1, "i2": i2 + 1, "rc": rc, "rp": rp, "point": k, "e1": txt(e1), "e2": txt(e2)})
    enfants += [e1, e2]
E = []
for e, tm in zip(enfants, mut_t):
    gm = [b ^ 1 if t < 0.10 else b for b, t in zip(e, tm)]
    gr, ret = reparer(gm)
    E.append({"avant": txt(e), "tirages": tm, "mutes": [OBJ[i][0] for i in range(n) if tm[i] < 0.10], "apres": txt(gm), "poidsApres": poids(gm), "retires": ret, "g": txt(gr), "p": poids(gr), "f": val(gr)})
mp, me = max(fits), max(x["f"] for x in E)
nv = [x["f"] for x in E]
el = mp > me
if el: nv[nv.index(min(nv))] = mp
# optimum et glouton
best = max((val(bits(format(m, "05b"))), format(m, "05b")) for m in range(32) if poids(bits(format(m, "05b"))) <= CAP)
nb_opt = sum(1 for m in range(32) if poids(bits(format(m, "05b"))) <= CAP and val(bits(format(m, "05b"))) == best[0])
gl = [0] * n
for i in reversed(ordre):
    if poids(gl) + OBJ[i][2] <= CAP: gl[i] = 1
R["examen"] = {"pop": P, "somme": s, "probas": [float(F(f, s)) for f in fits], "cumuls": [float(c) for c in cum], "couples": couples, "enfants": E,
               "meilleurParent": mp, "meilleurEnfant": me, "elitisme": el, "nouvelle": nv, "moyAvant": sum(fits) / 4, "moyApres": sum(nv) / 4,
               "optimum": best[0], "nbOptima": nb_opt, "glouton": {"g": txt(gl), "p": poids(gl), "f": val(gl)}}
if "--json" in sys.argv: print(json.dumps(R, ensure_ascii=False))
else: print(json.dumps(R, ensure_ascii=False, indent=1))
