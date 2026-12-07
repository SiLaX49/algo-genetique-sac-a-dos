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
  $("ex1Co").innerHTML = table(["Chargement", "Chromosome", "1. Poids des objets à 1", "2. Réparation (si plus de 10 kg)", "Après", "3. Note"],
    E1.map((e, i) => ["#" + (i + 1), chrom(e.b), CALC.poids(e.b, O), CALC.reparation(e.b, e.x.retires, O, PB.C), chrom(e.x.g), "<b>" + CALC.valeur(e.x.g, O) + "</b>"])) +
    "<p>Le #5 montre qu'on peut devoir enlever <b>deux</b> objets : après E, il pèse encore 11 kg, donc on enlève aussi D. Le #3 s'arrête pile à 10 kg : 10 ≤ 10, c'est autorisé.</p>";

  // ---------- Exercice 2 : roulette ----------
  const F2 = [20, 15, 10, 5], T2 = [0.12, 0.75, 0.40, 0.93];
  const R2 = AG.roulette(F2.map(f => ({ f })));
  $("ex2En").innerHTML = "<p>Notes des 4 chargements : " + F2.map((f, i) => "#" + (i + 1) + " = " + f).join(" ; ") + ". Nombres tirés : " + T2.map(r => virg(r, 2)).join(" ; ") + ".</p>" +
    table(["Chargement", "Note", "Taille de la case", "La case va jusqu'à"], F2.map((f, i) => ["#" + (i + 1), f, vide(), vide()])) +
    table(["Nombre tiré", "Chargement choisi"], T2.map(r => [virg(r, 2), vide()]));
  const ch2 = T2.map(r => AG.choisir(R2.cumuls, r));
  $("ex2Co").innerHTML = "<p>1. Total des notes : " + CALC.total(F2) + ".</p>" +
    table(["Chargement", "Note", "2. Taille de la case = note ÷ total", "3. Limite = somme des notes jusqu'à lui ÷ total"], F2.map((f, i) => ["#" + (i + 1), f, CALC.part(f, R2.somme), CALC.limite(F2, i, R2.somme)])) +
    table(["Nombre tiré", "4. Dans quelle case ? (limite d'avant ≤ nombre < sa limite)", "Choisi"], T2.map((r, j) => [virg(r, 2), CALC.choix(r, R2.cumuls, ch2[j]), "<b>#" + (ch2[j] + 1) + "</b>"])) +
    "<p><b>Le piège</b> : 0,40 tombe pile sur la limite de la case #1. La règle dit « le premier chargement dont la limite est <i>strictement plus grande</i> que le nombre » : 0,40 n'est pas plus petit que 0,40, donc ce n'est pas #1 mais <b>#2</b>.</p>";

  // ---------- Exercice 3 : croiser ----------
  const E3 = [["11010", "00111", 0.35, 0.62], ["10101", "01110", 0.85, null], ["11100", "00011", 0.20, 0.10]].map(([p1, p2, rc, rp]) => ({ p1: bits(p1), p2: bits(p2), rc, rp, c: croiser(bits(p1), bits(p2), rc, rp) }));
  $("ex3En").innerHTML = table(["Couple", "Parent 1", "Parent 2", "Nombre tiré pour croiser", "Nombre tiré pour couper", "Enfant 1", "Enfant 2"],
    E3.map((e, i) => [i + 1, chrom(e.p1), chrom(e.p2), virg(e.rc, 2), e.rp === null ? "(pas tiré)" : virg(e.rp, 2), vide(8), vide(8)]));
  $("ex3Co").innerHTML = table(["Couple", "1. On croise ?", "2. Point de coupure", "3. Échange des morceaux", "Enfant 1", "Enfant 2"],
    E3.map((e, i) => [i + 1, e.rc < 0.8 ? virg(e.rc, 2) + " &lt; 0,80 : oui" : virg(e.rc, 2) + " ≥ 0,80 : non", e.c.point ? CALC.point(e.rp, n) : "-", CALC.croisement(e.p1, e.p2, e.c.point),
      chrom(e.c.e1, { cut: e.c.point }), chrom(e.c.e2, { cut: e.c.point })])) +
    "<p>Avec 5 gènes, on multiplie par 4 (= 5 − 1). Le point vaut donc entre 1 et 4 : chaque enfant garde au moins un gène de chaque parent. Le symbole ⌊ ⌋ veut dire « partie entière » : on garde le nombre avant la virgule.</p>";

  // ---------- Exercice 4 : muter et réparer ----------
  const b4 = bits("10101"), t4 = [0.52, 0.04, 0.73, 0.08, 0.66], m4 = muter(b4, t4), x4 = AG.evaluer(m4, PB), mut4 = t4.map((t, i) => (t < 0.1 ? i : -1)).filter(i => i >= 0);
  $("ex4En").innerHTML = "<p>Enfant : " + chrom(b4) + ". Nombres tirés pour A, B, C, D, E : " + t4.map(r => virg(r, 2)).join(" ; ") + ". Donne l'enfant après mutation, son poids, puis l'enfant final et sa note.</p>";
  $("ex4Co").innerHTML = "<p><b>1. Mutation</b>, gène par gène (on compare chaque nombre à 0,10) : " + CALC.mutation(b4, t4, O, 0.1) + ". Après mutation : " + chrom(m4, { m: mut4 }) + ".</p>" +
    "<p><b>2. Poids</b> : " + CALC.poids(m4, O) + ".</p>" +
    "<p><b>3. Réparation</b> : " + CALC.reparation(m4, x4.retires, O, PB.C) + "</p>" +
    "<p><b>4. Note</b> de l'enfant final " + chrom(x4.g) + " : <b>" + CALC.valeur(x4.g, O) + "</b>.</p>" +
    "<p>Bilan : la mutation a ajouté B et D, la réparation a enlevé E puis D. L'enfant passe de A + C + E (" + CALC.valeur(b4, O) + " points) à A + B + C (" + x4.f + " points). Sans la réparation, on aurait gardé un sac de 15 kg, interdit.</p>";

  // ---------- Exercice 5 : élitisme et arrêt ----------
  const P5 = [16, 21, 15, 19], C5 = [18, 12, 20, 9];
  const mp = Math.max(...P5), me = Math.max(...C5), N5 = C5.slice();
  if (mp > me) N5[C5.indexOf(Math.min(...C5))] = mp;
  $("ex5En").innerHTML = "<p>Notes des parents : " + P5.join(" ; ") + ". Notes des enfants : " + C5.join(" ; ") + ". Avant ce tour : t = 3, meilleur score déjà vu = 21, stagnation = 9 (Gmax = 30, Smax = 10).</p>" +
    "<p>(a) L'élitisme s'applique-t-il ? Donne les notes de la nouvelle population. (b) Donne t, le meilleur score et la stagnation après ce tour. (c) L'algorithme continue-t-il ?</p>";
  $("ex5Co").innerHTML = "<p>(a) Meilleur parent = max(" + P5.join(" ; ") + ") = " + mp + ". Meilleur enfant = max(" + C5.join(" ; ") + ") = " + me + ". Comme " + mp + " &gt; " + me + ", l'élitisme s'applique : le parent " + mp + " remplace le plus mauvais enfant, min(" + C5.join(" ; ") + ") = " + Math.min(...C5) + ". Nouvelle population : <b>" + N5.join(" ; ") + "</b>.</p>" +
    "<p>(b) t = 3 + 1 = 4. Meilleur de la nouvelle population = max(" + N5.join(" ; ") + ") = " + Math.max(...N5) + ". " + Math.max(...N5) + " n'est pas plus grand que le record 21 : pas de nouveau record, donc stagnation = 9 + 1 = <b>10</b>.</p>" +
    "<p>(c) Test de boucle : t &lt; 30 ? 4 &lt; 30, vrai. Stagnation &lt; 10 ? 10 &lt; 10, faux. Il faut que les deux soient vrais pour continuer : <b>on s'arrête</b> et on renvoie le meilleur chargement vu, 21 points.</p>";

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
    "<h4>Q1. Réparer et noter (4 pts)</h4>" +
    table(["", "Tiré", "Poids", "Réparation", "Après", "Note"], popT.map((e, i) => ["#" + (i + 1), chrom(e.b), CALC.poids(e.b, O), CALC.reparation(e.b, e.x.retires, O, PB.C), chrom(e.x.g), "<b>" + CALC.valeur(e.x.g, O) + "</b>"])) +
    "<h4>Q2. Roulette (4 pts)</h4><p>Total des notes : " + CALC.total(fP) + ".</p>" +
    table(["", "Note", "Taille de la case", "Limite de la case"], popT.map((e, i) => ["#" + (i + 1), e.x.f, CALC.part(e.x.f, R.somme), CALC.limite(fP, i, R.somme)])) +
    table(["Couple", "Parent 1", "Parent 2"], cpl.map((k, j) => [j + 1, CALC.choix(k.r1, R.cumuls, k.i1), CALC.choix(k.r2, R.cumuls, k.i2)])) +
    "<h4>Q3. Croisement (3 pts)</h4>" +
    "<p class=\"note\">On croise les chromosomes <b>après réparation</b> (#2 = " + chrom(popT[1].x.g) + ", #3 = " + chrom(popT[2].x.g) + ").</p>" +
    table(["Couple", "On croise ?", "Point de coupure", "Échange des morceaux"], cpl.map((k, j) => [j + 1, k.rc < 0.8 ? virg(k.rc, 2) + " &lt; 0,80 : oui" : virg(k.rc, 2) + " ≥ 0,80 : non", k.c.point ? CALC.point(k.rp, n) : "-", CALC.croisement(popT[k.i1].x.g, popT[k.i2].x.g, k.c.point)])) +
    "<h4>Q4. Mutation et réparation (4 pts)</h4>" +
    table(["Enfant", "Avant", "Tirages comparés à 0,10", "Après", "Poids", "Réparation", "Note"], enf.map((e, j) => [j + 1, chrom(e.avant), CALC.mutation(e.avant, e.tm, O, 0.1), chrom(e.m, { m: e.mut }), CALC.poids(e.m, O), CALC.reparation(e.m, e.x.retires, O, PB.C), "<b>" + CALC.valeur(e.x.g, O) + "</b>"])) +
    "<p>L'enfant 3 gagne D par mutation, passe à 11 kg et perd aussitôt D à la réparation.</p>" +
    "<h4>Q5. Nouvelle génération (3 pts)</h4><p>Meilleur parent = max(" + fP.join(" ; ") + ") = " + bestP + ". Meilleur enfant = max(" + fE.join(" ; ") + ") = " + bestE + ". " +
    (elit ? "Le parent est strictement meilleur : il remplace le plus mauvais enfant." : bestP + " n'est pas strictement plus grand que " + bestE + " : l'élitisme ne s'applique pas, les 4 enfants forment la nouvelle population.") +
    " Nouvelle population : " + nouv.join(" ; ") + ".</p><p>Moyenne avant : " + CALC.moyenne(fP) + ". Moyenne après : " + CALC.moyenne(nouv) + ".</p>" +
    "<p>Record avant = " + bestP + ", meilleur après = " + Math.max(...nouv) + " : pas de nouveau record, stagnation = 0 + 1 = 1. t = 0 + 1 = 1. Test : 1 &lt; 30 vrai et 1 &lt; 10 vrai, donc on continue.</p>" +
    "<h4>Q6. Question de cours (2 pts)</h4><p>Glouton : on trie par points/kg décroissants, C (4) ; A (3) ; B (2) ; D (1,80) ; E (1,25), et on ajoute tant que ça rentre : C → 1 kg ; + A → 1 + 2 = 3 kg ; + B → 3 + 3 = 6 kg ; D ferait 6 + 5 = 11 &gt; 10, on le saute ; + E → 6 + 4 = 10 kg. Résultat " + chrom(gl.g) + " : " + CALC.valeur(gl.g, O) + " = <b>" + gl.f + "</b> points. " +
    "En testant les 2<sup>5</sup> = 32 chargements, le maximum est " + ex.f + " (atteint par " + ex.nbOptima + " chargements). " +
    "L'algorithme génétique n'a pas encore trouvé 21 après un tour, et même s'il le trouvait, il ne pourrait pas prouver que c'est le maximum : seule une méthode exacte (tout tester, programmation dynamique, branch and bound) le garantit.</p>";

  window.__ENTRAINEMENT = { E1: E1.map(e => ({ final: e.x.g.join(""), f: e.x.f })), ch2, E3: E3.map(e => [e.c.e1.join(""), e.c.e2.join("")]), ex4: { final: x4.g.join(""), f: x4.f }, N5, exa: { fP, cpl: cpl.map(k => [k.i1 + 1, k.i2 + 1]), fE, nouv, opt: ex.f, gl: gl.f } };
})();
