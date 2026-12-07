/* S'entraîner pour l'examen à la main : énoncés et corrigés calculés par le moteur (js/ag.js).
   Mêmes règles que le cours. Le script verification/entrainement.py recalcule tout indépendamment. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const PB = { C: 10, objets: [
    { id: "A", nom: "Gourde", p: 2, v: 6 }, { id: "B", nom: "Pull", p: 3, v: 6 }, { id: "C", nom: "Lampe frontale", p: 1, v: 4 },
    { id: "D", nom: "Tente", p: 5, v: 9 }, { id: "E", nom: "Réchaud", p: 4, v: 5 }] };
  const O = PB.objets, n = O.length;
  const virg = (x, d) => x.toFixed(d).replace(".", ",");
  const bits = s => s.split("").map(Number);
  const L = i => O[i].id;
  const pris = g => g.map((b, i) => (b ? i : -1)).filter(i => i >= 0);
  const kg = g => pris(g).reduce((s, i) => s + O[i].p, 0);
  const pts = g => pris(g).reduce((s, i) => s + O[i].v, 0);
  function chrom(g, o) {
    o = o || {};
    return '<span class="chrom" aria-label="' + g.join("") + '">' + g.map((b, i) => {
      const c = [b ? "u" : "", (o.m || []).includes(i) ? "m" : "", o.cut === i ? "cut" : ""].join(" ").trim();
      return "<i" + (c ? ' class="' + c + '"' : "") + ">" + b + "</i>";
    }).join("") + "</span>";
  }
  function table(ent, lignes) {
    return '<div class="tab"><table><thead><tr>' + ent.map(h => "<th>" + h + "</th>").join("") + "</tr></thead><tbody>" +
      lignes.map(l => "<tr>" + l.map(c => "<td>" + c + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
  }
  const vide = k => '<span class="trou">' + "&nbsp;".repeat(k || 6) + "</span>";
  const croiser = (a, b, rc, rp) => {
    if (rc >= 0.8) return { point: null, e1: a.slice(), e2: b.slice() };
    const k = Math.floor(rp * (n - 1)) + 1;
    return { point: k, e1: a.slice(0, k).concat(b.slice(k)), e2: b.slice(0, k).concat(a.slice(k)) };
  };
  const muter = (g, tm) => g.map((b, i) => (tm[i] < 0.1 ? b ^ 1 : b));
  const ordre = AG.ordreReparation(O);

  // ---------- Données ----------
  $("enObjets").innerHTML = table(["Objet", "Nom", "Poids (kg)", "Points", "Points par kg"], O.map(o => [o.id, o.nom, o.p, o.v, virg(o.v / o.p, 2)]));
  $("enOrdre").textContent = ordre.map(L).join(", puis ");

  // ---------- Exercice 1 : réparer et noter ----------
  const E1 = ["11100", "01011", "11011", "10111", "11111"].map(s => { const b = bits(s); return { b, x: AG.evaluer(b, PB) }; });
  $("ex1En").innerHTML = table(["Chargement", "Chromosome", "Poids", "Objets enlevés", "Après réparation", "Note"], E1.map((e, i) => ["#" + (i + 1), chrom(e.b), vide(), vide(), vide(), vide()]));
  const H = CALC.versHTML;
  $("ex1Co").innerHTML = H(E1.map((e, i) => CALC.pasEval("**Chargement #" + (i + 1) + "**", e.b, e.x.retires, O, PB.C))) +
    "<p>Le #5 montre qu'on peut devoir enlever <b>deux</b> objets : après E, il pèse encore 11 kg, donc on enlève aussi D. Le #3 s'arrête pile à 10 kg : 10 ≤ 10, c'est autorisé.</p>";

  // ---------- Exercice 2 : roulette ----------
  const F2 = [20, 15, 10, 5], T2 = [0.12, 0.75, 0.40, 0.93];
  const R2 = AG.roulette(F2.map(f => ({ f })));
  $("ex2En").innerHTML = "<p>Notes des 4 chargements : " + F2.map((f, i) => "#" + (i + 1) + " = " + f).join(" ; ") + ". Nombres tirés : " + T2.map(r => virg(r, 2)).join(" ; ") + ".</p>" +
    table(["Chargement", "Note", "Taille de la case", "La case va jusqu'à"], F2.map((f, i) => ["#" + (i + 1), f, vide(), vide()])) +
    table(["Nombre tiré", "Chargement choisi"], T2.map(r => [virg(r, 2), vide()]));
  const ch2 = T2.map(r => AG.choisir(R2.cumuls, r));
  $("ex2Co").innerHTML = "<p><b>1 à 3.</b> Total, taille des cases P<sub>i</sub> = f<sub>i</sub> ÷ S, puis limites Q<sub>i</sub> = Q<sub>i−1</sub> + P<sub>i</sub> :</p>" + H(CALC.pasRoulette(F2)) +
    "<p><b>4.</b> Pour chaque nombre tiré r, on cherche la case telle que Q<sub>i−1</sub> ≤ r &lt; Q<sub>i</sub> :</p>" + H(T2.map((r, j) => CALC.pasTirage(r, R2.cumuls, ch2[j], null, 2))) +
    "<p><b>Le piège</b> : 0,40 tombe pile sur la limite de la case #1. La règle dit « le premier chargement dont la limite est <i>strictement plus grande</i> que le nombre » : 0,40 n'est pas plus petit que 0,40, donc ce n'est pas #1 mais <b>#2</b>.</p>";

  // ---------- Exercice 3 : croiser ----------
  const E3 = [["11010", "00111", 0.35, 0.62], ["10101", "01110", 0.85, null], ["11100", "00011", 0.20, 0.10]].map(([p1, p2, rc, rp]) => ({ p1: bits(p1), p2: bits(p2), rc, rp, c: croiser(bits(p1), bits(p2), rc, rp) }));
  $("ex3En").innerHTML = table(["Couple", "Parent 1", "Parent 2", "Nombre tiré pour croiser", "Nombre tiré pour couper", "Enfant 1", "Enfant 2"],
    E3.map((e, i) => [i + 1, chrom(e.p1), chrom(e.p2), virg(e.rc, 2), e.rp === null ? "(pas tiré)" : virg(e.rp, 2), vide(8), vide(8)]));
  $("ex3Co").innerHTML = H(E3.map((e, i) => CALC.pasCroisement("**Couple " + (i + 1) + "**", e.p1, e.p2, { rc: e.rc, rp: e.rp, d: 2 }))) +
    "<p>Avec 5 gènes, on multiplie par 4 (= 5 − 1). Le point vaut donc entre 1 et 4 : chaque enfant garde au moins un gène de chaque parent. Le symbole ⌊ ⌋ veut dire « partie entière » : on garde le nombre avant la virgule.</p>";

  // ---------- Exercice 4 : muter et réparer ----------
  const b4 = bits("10101"), t4 = [0.52, 0.04, 0.73, 0.08, 0.66], m4 = muter(b4, t4), x4 = AG.evaluer(m4, PB), mut4 = t4.map((t, i) => (t < 0.1 ? i : -1)).filter(i => i >= 0);
  $("ex4En").innerHTML = "<p>Enfant : " + chrom(b4) + ". Nombres tirés pour A, B, C, D, E : " + t4.map(r => virg(r, 2)).join(" ; ") + ". Donne l'enfant après mutation, son poids, puis l'enfant final et sa note.</p>";
  $("ex4Co").innerHTML = H([CALC.pasMutation("**Enfant**", b4, t4, O, 0.1, 2, PB.C, x4.retires)]) +
    "<p>Bilan : la mutation a ajouté B et D, la réparation a enlevé E puis D. L'enfant passe de A + C + E (" + CALC.valeur(b4, O) + " points) à A + B + C (" + x4.f + " points). Sans la réparation, on aurait gardé un sac de 15 kg, interdit.</p>";

  // ---------- Exercice 5 : élitisme et arrêt ----------
  const P5 = [16, 21, 15, 19], C5 = [18, 12, 20, 9];
  const mp = Math.max(...P5), me = Math.max(...C5), N5 = C5.slice();
  if (mp > me) N5[C5.indexOf(Math.min(...C5))] = mp;
  $("ex5En").innerHTML = "<p>Notes des parents : " + P5.join(" ; ") + ". Notes des enfants : " + C5.join(" ; ") + ". Avant ce tour : t = 3, meilleur score déjà vu = 21, stagnation = 9 (Gmax = 30, Smax = 10).</p>" +
    "<p>(a) L'élitisme s'applique-t-il ? Donne les notes de la nouvelle population. (b) Donne t, le meilleur score et la stagnation après ce tour. (c) L'algorithme continue-t-il ?</p>";
  $("ex5Co").innerHTML = "<p>(a) Élitisme</p>" + H(CALC.pasElitisme(P5, C5).concat(["Nouvelle population : **" + N5.join(" ; ") + "**"])) +
    "<p>(b) et (c) Compteurs et test de boucle</p>" + H(["Meilleur de la nouvelle population : max(" + N5.join(" ; ") + ") = " + Math.max(...N5)].concat(CALC.pasArret({ t: 3, s: 9, record: 21, best: Math.max(...N5), Gmax: 30, Smax: 10 }))) +
    "<p>Il faut que les deux tests soient vrais pour continuer. Ici 10 &lt; 10 est faux : on s'arrête et on renvoie le meilleur chargement vu, 21 points.</p>";

  // ---------- Sujet type examen ----------
  const popT = ["11100", "01011", "10111", "01100"].map(s => { const b = bits(s); return { b, x: AG.evaluer(b, PB) }; });
  const R = AG.roulette(popT.map(e => e.x));
  const CT = [[0.30, 0.70, 0.55, 0.40], [0.10, 0.90, 0.85, null]];
  const MT = [[0.33, 0.81, 0.15, 0.47, 0.62], [0.71, 0.29, 0.06, 0.58, 0.44], [0.55, 0.38, 0.92, 0.07, 0.26], [0.64, 0.19, 0.83, 0.35, 0.50]];
  const cpl = CT.map(([r1, r2, rc, rp]) => { const i1 = AG.choisir(R.cumuls, r1), i2 = AG.choisir(R.cumuls, r2); return { r1, r2, rc, rp, i1, i2, c: croiser(popT[i1].x.g, popT[i2].x.g, rc, rp) }; });
  const enf = cpl.flatMap(k => [k.c.e1, k.c.e2]).map((e, j) => { const m = muter(e, MT[j]); return { avant: e, tm: MT[j], m, mut: MT[j].map((t, i) => (t < 0.1 ? i : -1)).filter(i => i >= 0), x: AG.evaluer(m, PB) }; });
  const fP = popT.map(e => e.x.f), fE = enf.map(e => e.x.f), bestP = Math.max(...fP), bestE = Math.max(...fE), elit = bestP > bestE;
  const nouv = fE.slice(); if (elit) nouv[nouv.indexOf(Math.min(...nouv))] = bestP;
  const ex = AG.exact(PB), gl = AG.glouton(PB);

  $("exaEn").innerHTML = "<p>Mêmes objets, capacité 10 kg, N = 4. Population de départ : " + popT.map((e, i) => "#" + (i + 1) + " " + chrom(e.b)).join(" ; ") + ".</p>" +
    "<ul><li>Roulette : " + CT.map(k => virg(k[0], 2) + " et " + virg(k[1], 2)).join(" (couple 1) ; ") + " (couple 2).</li>" +
    "<li>Croisement : " + virg(CT[0][2], 2) + " pour le couple 1, " + virg(CT[1][2], 2) + " pour le couple 2 ; nombre pour couper : " + virg(CT[0][3], 2) + " (couple 1).</li>" +
    "<li>Mutation (gènes A à E) : " + MT.map((t, j) => "enfant " + (j + 1) + " : " + t.map(r => virg(r, 2)).join(" ; ")).join(" ; ") + ".</li></ul>";

  $("exaCo").innerHTML =
    "<h4>Q1. Réparer et noter (4 pts)</h4>" + H(popT.map((e, i) => CALC.pasEval("**Individu #" + (i + 1) + "**", e.b, e.x.retires, O, PB.C))) +
    "<h4>Q2. Roulette (4 pts)</h4>" + H(CALC.pasRoulette(fP)) +
    H(cpl.map((k, j) => ({ t: "**Couple " + (j + 1) + "**", sub: [CALC.pasTirage(k.r1, R.cumuls, k.i1, null, 2, "Parent 1 : "), CALC.pasTirage(k.r2, R.cumuls, k.i2, null, 2, "Parent 2 : ")] }))) +
    "<h4>Q3. Croisement (3 pts)</h4>" +
    "<p class=\"note\">On croise les chromosomes <b>après réparation</b> (#2 = " + chrom(popT[1].x.g) + ", #3 = " + chrom(popT[2].x.g) + ").</p>" +
    H(cpl.map((k, j) => CALC.pasCroisement("**Couple " + (j + 1) + "** : #" + (k.i1 + 1) + " × #" + (k.i2 + 1), popT[k.i1].x.g, popT[k.i2].x.g, { rc: k.rc, rp: k.rp, d: 2 }))) +
    "<h4>Q4. Mutation et réparation (4 pts)</h4>" + H(enf.map((e, j) => CALC.pasMutation("**Enfant " + (j + 1) + "**", e.avant, e.tm, O, 0.1, 2, PB.C, e.x.retires))) +
    "<p>L'enfant 3 gagne D par mutation, passe à 11 kg et perd aussitôt D à la réparation.</p>" +
    "<h4>Q5. Nouvelle génération (3 pts)</h4>" + H(CALC.pasElitisme(fP, fE).concat(["Nouvelle population : " + nouv.join(" ; "), "Moyenne avant : f̄ = " + CALC.moyenne(fP), "Moyenne après : f̄ = " + CALC.moyenne(nouv)], CALC.pasArret({ t: 0, s: 0, record: bestP, best: Math.max(...nouv), Gmax: 30, Smax: 10 }))) +
    "<h4>Q6. Question de cours (2 pts)</h4>" + H([{ t: "**Glouton**", sub: CALC.pasGlouton(O, PB.C) }]) +
    "<p>En testant les 2<sup>5</sup> = 32 chargements, le maximum est " + ex.f + " (atteint par " + ex.nbOptima + " chargements). " +
    "L'algorithme génétique n'a pas encore trouvé 21 après un tour, et même s'il le trouvait, il ne pourrait pas prouver que c'est le maximum : seule une méthode exacte (tout tester, programmation dynamique, branch and bound) le garantit.</p>";

  window.__ENTRAINEMENT = { E1: E1.map(e => ({ final: e.x.g.join(""), f: e.x.f })), ch2, E3: E3.map(e => [e.c.e1.join(""), e.c.e2.join("")]), ex4: { final: x4.g.join(""), f: x4.f }, N5, exa: { fP, cpl: cpl.map(k => [k.i1 + 1, k.i2 + 1]), fE, nouv, opt: ex.f, gl: gl.f } };
})();
