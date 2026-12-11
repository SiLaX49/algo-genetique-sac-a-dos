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
  // Tournoi : numéro = ⌊r × N⌋ (+ 1 à l'écran), la plus grande note gagne, le premier tiré à égalité
  const tournoi = (tirs, f) => { const idx = tirs.map(r => AG.numero(r, f.length)); let g = idx[0]; idx.forEach(i => { if (f[i] > f[g]) g = i; }); return { tirs, idx, g }; };
  const muter = (g, tm) => g.map((b, i) => (tm[i] < 0.1 ? b ^ 1 : b));
  const ordre = AG.ordreReparation(O);

  // ---------- Données ----------
  $("enObjets").innerHTML = table(["Objet", "Nom", "Poids (kg)", "Points", "Points par kg"], O.map(o => [o.id, o.nom, o.p, o.v, virg(o.v / o.p, 2)]));
  $("enOrdre").textContent = ordre.map(L).join(", puis ");

  // ---------- Exercice 1 : réparer et noter ----------
  const E1 = ["11100", "01011", "11011", "10111", "11111"].map(s => { const b = bits(s); return { b, x: AG.evaluer(b, PB) }; });
  $("ex1En").innerHTML = table(["Chargement", "Chromosome", "Poids", "Objets enlevés", "Après réparation", "Note"], E1.map((e, i) => ["#" + (i + 1), chrom(e.b), vide(), vide(), vide(), vide()]));
  const H = CALC.versHTML, CALC_EG = x => (Math.abs(Math.round(x * 1e4) - x * 1e4) < 1e-9 ? " = " + x.toFixed(4).replace(/0+$/, "").replace(".", ",") : " ≈ " + CALC.nb(x));
  $("ex1Co").innerHTML = H(E1.map((e, i) => CALC.pasEval("**Chargement #" + (i + 1) + "**", e.b, e.x.retires, O, PB.C))) +
    "<p>Le #5 montre qu'on peut devoir enlever <b>deux</b> objets : après E, il pèse encore 11 kg, donc on enlève aussi D. Le #3 s'arrête pile à 10 kg : 10 ≤ 10, c'est autorisé.</p>";

  // ---------- Exercice 2 : le tournoi ----------
  const F2 = [15, 20, 15, 5], T2 = [[0.62, 0.10], [0.50, 0.30], [0.95, 0.80], [0.24, 0.26]];
  const R2 = T2.map(t => tournoi(t, F2));
  $("ex2En").innerHTML = "<p>Notes des 4 chargements : " + F2.map((f, i) => "#" + (i + 1) + " = " + f).join(" ; ") + ". Tournoi de taille 2 : numéro tiré = ⌊r × 4⌋ + 1.</p>" +
    table(["Tournoi", "Nombres tirés", "Numéros", "Notes", "Gagnant"], T2.map((t, i) => [i + 1, t.map(r => virg(r, 2)).join(" et "), vide(), vide(), vide()]));
  const ch2 = R2.map(t => t.g);
  $("ex2Co").innerHTML = H(T2.map((t, i) => CALC.pasTournoi("**Tournoi " + (i + 1) + "**", t, F2, { d: 2 }))) +
    "<p><b>Les pièges</b> : au tournoi 1, #3 et #1 ont la même note, c'est le premier tiré (#3) qui gagne. Au tournoi 2, 0,50 × 4 = 2,00 tombe pile sur un entier : ⌊2,00⌋ + 1 = 3, pas 2. " +
    "Au tournoi 3, le #4 sort deux fois : il gagne contre lui-même, alors que c'est le plus mauvais. Au tournoi 4, 0,24 et 0,26 sont proches mais tombent de part et d'autre de 0,25 : #1 puis #2.</p>";

  // ---------- Exercice 3 : les chances de chacun ----------
  const F3 = [20, 15, 10, 5], N3 = F3.length, S3 = F3.reduce((a, x) => a + x, 0);
  const chance = (j, k) => ((N3 - j) ** k - (N3 - j - 1) ** k);   // numérateur sur N^k, j = rang à partir de 0
  $("ex3bEn").innerHTML = "<p>Notes : " + F3.map((f, i) => "#" + (i + 1) + " = " + f).join(" ; ") + " (déjà rangées du meilleur au pire). On tire avec remise.</p>" +
    "<p>(a) Pour un tournoi de taille 2, donne la chance de chaque chargement de devenir parent. Vérifie que la somme vaut 1. (b) Même question pour la taille 3. (c) Compare avec la roulette, où la chance vaut note ÷ " + S3 + ". (d) Que se passe-t-il pour le meilleur quand la taille du tournoi augmente ?</p>" +
    table(["Chargement", "Note", "Tournoi k = 2", "Tournoi k = 3", "Roulette"], F3.map((f, i) => ["#" + (i + 1), f, vide(), vide(), vide()]));
  const lignes3 = k => F3.map((f, j) => j === N3 - 1 ? "**#" + N3 + "** (le pire) ne gagne que si tous les tirés sont #" + N3 + " : (⟦1|" + N3 + "⟧)^{" + k + "} = ⟦1|" + N3 ** k + "⟧" + CALC_EG(1 / N3 ** k) : "**#" + (j + 1) + "** gagne si tous les tirés sont parmi #" + (j + 1) + " à #" + N3 + " (" + (N3 - j) + " choix), mais pas tous parmi #" + (j + 2) + " à #" + N3 + " (" + (N3 - j - 1) + " choix) : (⟦" + (N3 - j) + "|" + N3 + "⟧)^{" + k + "} − (⟦" + (N3 - j - 1) + "|" + N3 + "⟧)^{" + k + "} = ⟦" + (N3 - j) ** k + " − " + (N3 - j - 1) ** k + "|" + N3 ** k + "⟧ = ⟦" + chance(j, k) + "|" + N3 ** k + "⟧" + CALC_EG(chance(j, k) / N3 ** k));
  $("ex3bCo").innerHTML = "<p><b>(a) Taille 2.</b> Le chargement de rang j gagne si le meilleur des tirés est lui.</p>" + H(lignes3(2).concat(["Somme : ⟦" + F3.map((_, j) => chance(j, 2)).join(" + ") + "|" + N3 ** 2 + "⟧ = ⟦" + N3 ** 2 + "|" + N3 ** 2 + "⟧ = 1"])) +
    "<p><b>(b) Taille 3.</b></p>" + H(lignes3(3).concat(["Somme : ⟦" + F3.map((_, j) => chance(j, 3)).join(" + ") + "|" + N3 ** 3 + "⟧ = ⟦" + N3 ** 3 + "|" + N3 ** 3 + "⟧ = 1"])) +
    "<p><b>(c) Roulette.</b></p>" + H(F3.map((f, i) => "#" + (i + 1) + " : ⟦" + f + "|" + S3 + "⟧ = " + CALC.nb(f / S3))) +
    "<p><b>(d)</b> Le meilleur passe de 0,4375 (k = 2) à environ 0,578 (k = 3), le pire de 0,0625 à environ 0,016. Plus le tournoi est grand, plus les bons sont favorisés : c'est la <b>pression de sélection</b>. Au tournoi, seul le <i>classement</i> compte : avec les notes 20, 19, 18, 1, les chances seraient exactement les mêmes, alors que la roulette changerait complètement.</p>";

  // ---------- Exercice 4 : tournoi de taille 3 ----------
  const F4 = [18, 21, 9, 21, 14], T4 = [[0.15, 0.71, 0.66], [0.30, 0.65, 0.97], [0.41, 0.52, 0.48]];
  const R4 = T4.map(t => tournoi(t, F4));
  $("ex4bEn").innerHTML = "<p>Population de 5 chargements, notes : " + F4.map((f, i) => "#" + (i + 1) + " = " + f).join(" ; ") + ". Variante : tournoi de taille <b>3</b>, donc trois tirages par parent, numéro = ⌊r × 5⌋ + 1.</p>" +
    table(["Tournoi", "Nombres tirés", "Numéros", "Gagnant"], T4.map((t, i) => [i + 1, t.map(r => virg(r, 2)).join(" ; "), vide(8), vide()])) +
    "<p>Quelle était la chance que le tournoi 3 se termine ainsi ?</p>";
  $("ex4bCo").innerHTML = H(T4.map((t, i) => CALC.pasTournoi("**Tournoi " + (i + 1) + "**", t, F4, { d: 2 }))) +
    "<p>Au tournoi 2, #2 et #4 ont tous les deux 21 : #2 est sorti avant, il gagne. Au tournoi 3, le #3, le plus mauvais, sort trois fois et gagne : la chance de ce tirage est (1 ÷ 5)<sup>3</sup> = 1 ÷ 125 = 0,008, moins de 1 %.</p>";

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

  // ---------- Exercice 8 : vrai ou faux ----------
  const VF = [
    ["Pour faire un tournoi, il faut d'abord calculer la somme des fitness.", false, "Non : on compare seulement les notes des chargements tirés. C'est la roulette qui a besoin de la somme."],
    ["Avec un tournoi de taille 2, le plus mauvais chargement peut quand même devenir parent.", true, "Oui, s'il est tiré deux fois (chance (1 ÷ N)²), ou s'il tombe contre un chargement de même note tiré après lui."],
    ["Si on ajoute 10 points à toutes les fitness, les gagnants des tournois ne changent pas.", true, "Oui : le classement ne change pas, donc chaque duel a le même gagnant. À la roulette, les cases changeraient de taille."],
    ["Avec un tournoi de taille k = N, le meilleur gagne toujours.", false, "Non : on tire avec remise, le meilleur peut ne jamais sortir. Avec N = 4 et k = 4, il n'est pas tiré avec la chance (3 ÷ 4)⁴ ≈ 0,32."],
    ["Avec un tournoi de taille 1, la sélection ne tient plus compte des notes.", true, "Oui : un seul chargement est tiré, il gagne d'office. C'est un tirage au hasard, chacun a la chance 1 ÷ N."],
    ["Le tournoi fonctionne même si toutes les fitness valent 0.", true, "Oui : tous les duels sont des égalités, le premier tiré gagne. La roulette, elle, diviserait par 0."],
    ["Dans un tournoi, on compare les fitness calculées avant la réparation.", false, "Non : on répare d'abord, puis on note. On compare toujours les fitness des chargements réparés."]
  ];
  $("ex8En").innerHTML = '<ol class="vf">' + VF.map(v => "<li>" + v[0] + " <b>Vrai ou faux ?</b></li>").join("") + "</ol>";
  $("ex8Co").innerHTML = '<ol class="vf">' + VF.map(v => "<li><b>" + (v[1] ? "Vrai" : "Faux") + ".</b> " + v[2] + "</li>").join("") + "</ol>";

  // ---------- Sujets type examen (tournoi de taille 2) ----------
  const ex = AG.exact(PB), gl = AG.glouton(PB);
  function sujet(id, def) {
    const pop = def.pop.map(s => { const b = bits(s); return { b, x: AG.evaluer(b, PB) }; });
    const fP = pop.map(e => e.x.f);
    const tours = def.T.map(t => tournoi(t, fP));
    const cpl = def.CR.map(([rc, rp], k) => { const i1 = tours[2 * k].g, i2 = tours[2 * k + 1].g; return { rc, rp, i1, i2, c: croiser(pop[i1].x.g, pop[i2].x.g, rc, rp) }; });
    const enf = cpl.flatMap(k => [k.c.e1, k.c.e2]).map((e, j) => { const m = muter(e, def.MT[j]); return { avant: e, tm: def.MT[j], m, x: AG.evaluer(m, PB) }; });
    const fE = enf.map(e => e.x.f), bestP = Math.max(...fP), bestE = Math.max(...fE), elit = bestP > bestE;
    const nouv = fE.slice(); if (elit) nouv[nouv.indexOf(Math.min(...nouv))] = bestP;
    $(id + "En").innerHTML = "<p>Mêmes objets, capacité 10 kg, N = 4, tournoi de taille 2 (numéro = ⌊r × 4⌋ + 1). Population de départ : " + pop.map((e, i) => "#" + (i + 1) + " " + chrom(e.b)).join(" ; ") + ".</p>" +
      "<ul><li>Tournois : " + def.T.map((t, j) => "parent " + (j + 1) + " : " + t.map(r => virg(r, 2)).join(" et ")).join(" ; ") + " (parents 1 et 2 = couple 1, parents 3 et 4 = couple 2).</li>" +
      "<li>Croisement : " + def.CR.map((c, k) => virg(c[0], 2) + " pour le couple " + (k + 1) + (c[0] < 0.8 ? " (coupure : " + virg(c[1], 2) + ")" : "")).join(" ; ") + ".</li>" +
      "<li>Mutation (gènes A à E) : " + def.MT.map((t, j) => "enfant " + (j + 1) + " : " + t.map(r => virg(r, 2)).join(" ; ")).join(" ; ") + ".</li></ul>";
    $(id + "Co").innerHTML =
      "<h4>Q1. Réparer et noter (4 pts)</h4>" + H(pop.map((e, i) => CALC.pasEval("**Individu #" + (i + 1) + "**", e.b, e.x.retires, O, PB.C))) +
      "<h4>Q2. Tournois (4 pts)</h4>" + H(tours.map((t, j) => CALC.pasTournoi("**Parent " + (j + 1) + "** (couple " + (Math.floor(j / 2) + 1) + ")", t.tirs, fP, { d: 2 }))) +
      "<p>Couples : " + cpl.map((k, j) => "couple " + (j + 1) + " = #" + (k.i1 + 1) + " × #" + (k.i2 + 1)).join(" ; ") + ".</p>" +
      "<h4>Q3. Croisement (3 pts)</h4>" +
      "<p class=\"note\">On croise les chromosomes <b>après réparation</b>.</p>" +
      H(cpl.map((k, j) => CALC.pasCroisement("**Couple " + (j + 1) + "** : #" + (k.i1 + 1) + " × #" + (k.i2 + 1), pop[k.i1].x.g, pop[k.i2].x.g, { rc: k.rc, rp: k.rc < 0.8 ? k.rp : null, d: 2 }))) +
      "<h4>Q4. Mutation et réparation (4 pts)</h4>" + H(enf.map((e, j) => CALC.pasMutation("**Enfant " + (j + 1) + "**", e.avant, e.tm, O, 0.1, 2, PB.C, e.x.retires))) +
      "<h4>Q5. Nouvelle génération (3 pts)</h4>" + H(CALC.pasElitisme(fP, fE).concat(["Nouvelle population : " + nouv.join(" ; "), "Moyenne avant : f̄ = " + CALC.moyenne(fP), "Moyenne après : f̄ = " + CALC.moyenne(nouv)], CALC.pasArret({ t: 0, s: 0, record: bestP, best: Math.max(...nouv), Gmax: 30, Smax: 10 }))) +
      "<h4>Q6. Question de cours (2 pts)</h4>" + def.q6(fP, nouv);
    return { fP, tours: tours.map(t => t.g + 1), cpl: cpl.map(k => [k.i1 + 1, k.i2 + 1]), fE, nouv, elit };
  }
  const SA = sujet("exa", {
    pop: ["11100", "01011", "10111", "01100"],
    T: [[0.18, 0.80], [0.97, 0.63], [0.36, 0.27], [0.54, 0.96]],
    CR: [[0.15, 0.86], [0.96, null]],
    MT: [[0.20, 0.87, 0.79, 0.95, 0.04], [0.21, 0.79, 0.68, 0.51, 0.02], [0.90, 0.55, 0.15, 0.94, 0.74], [0.16, 0.85, 0.77, 0.36, 0.91]],
    q6: (fP, nv) => H([{ t: "**Glouton**", sub: CALC.pasGlouton(O, PB.C) }]) +
      "<p>En testant les 2<sup>5</sup> = 32 chargements, le maximum est " + ex.f + " (atteint par " + ex.nbOptima + " chargements). L'algorithme génétique a trouvé " + Math.max(...nv) + " dès le premier tour, " + (Math.max(...nv) > gl.f ? "mieux que" : Math.max(...nv) === gl.f ? "autant que" : "moins bien que") + " le glouton (" + gl.f + "). Ici, les deux méthodes tombent sur l'optimum, mais aucune ne peut le prouver que c'est le maximum : seule une méthode exacte (tout tester, programmation dynamique, branch and bound) le garantit.</p>"
  });
  const SB = sujet("exb", {
    pop: ["10010", "00111", "11001", "01110"],
    T: [[0.35, 0.55], [0.16, 0.84], [0.66, 0.68], [0.36, 0.91]],
    CR: [[0.65, 0.75], [0.35, 0.19]],
    MT: [[0.90, 0.45, 0.47, 0.73, 0.20], [0.48, 0.39, 0.03, 0.31, 0.29], [0.29, 0.58, 0.64, 0.69, 0.05], [0.60, 0.12, 0.38, 0.31, 0.93]],
    q6: () => "<p>(a) Le tournoi ne regarde que le classement : avec les notes " + "15, 18, 17, 19" + " ou 15, 18, 17, 190, les gagnants seraient les mêmes. Avec la roulette, un chargement noté 190 prendrait presque toute la roue. (b) On passe à un tournoi de taille 3 : le meilleur des 4 devient parent avec la chance 1 − (3 ÷ 4)<sup>3</sup> = 1 − 27 ÷ 64 = 37 ÷ 64 ≈ 0,578 au lieu de 1 − (3 ÷ 4)<sup>2</sup> = 7 ÷ 16 = 0,4375 : la pression de sélection augmente, la population converge plus vite mais perd de la diversité.</p>"
  });

  window.__ENTRAINEMENT = { E1: E1.map(e => ({ final: e.x.g.join(""), f: e.x.f })), ch2, ch4: R4.map(t => t.g), E3: E3.map(e => [e.c.e1.join(""), e.c.e2.join("")]), ex4: { final: x4.g.join(""), f: x4.f }, N5, exa: Object.assign(SA, { opt: ex.f, gl: gl.f }), exb: SB };
})();
