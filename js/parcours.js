/* Parcours guidé : une étape de l'algorithme par page, sur le cycle 1 du fil rouge.
   Tous les nombres viennent du moteur (js/ag.js, graine fixe) : rien n'est saisi à la main. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  if (!$("pPop")) return;
  const { FIL_ROUGE: PB, REGLAGES: REG } = DONNEES;
  const O = PB.objets, C = PB.C, n = O.length;
  const run = AG.executer(PB, REG), c0 = run.cycles[0], P0 = run.generations[0].pop, P1 = run.generations[1].pop;
  const virg = (x, d) => x.toFixed(d).replace(".", ",");
  const pct = x => virg(x * 100, 1) + " %";
  const L = i => O[i].id;
  const pris = g => g.map((b, i) => (b ? i : -1)).filter(i => i >= 0);
  const noms = g => pris(g).map(L).join(" + ") || "rien";
  const somme = (g, k) => pris(g).reduce((s, i) => s + O[i][k], 0);

  function chrom(g, o) {
    o = o || {};
    return '<span class="chrom" aria-label="' + g.join("") + '">' + g.map((b, i) => {
      const c = [b ? "u" : "", (o.m || []).includes(i) ? "m" : "", (o.r || []).includes(i) ? "r" : "", o.cut === i ? "cut" : "", o.src ? "s" + o.src[i] : ""].join(" ").trim();
      return "<i" + (c ? ' class="' + c + '"' : "") + ">" + b + "</i>";
    }).join("") + "</span>";
  }
  function table(ent, lignes, cl) {
    return "<table><thead><tr>" + ent.map(h => "<th>" + h + "</th>").join("") + "</tr></thead><tbody>" +
      lignes.map((l, i) => "<tr" + (cl && cl(i) ? ' class="' + cl(i) + '"' : "") + ">" + l.map(c => "<td>" + c + "</td>").join("") + "</tr>").join("") + "</tbody></table>";
  }
  const trop = p => (p > C ? '<span class="trop">' + p + " kg, trop lourd</span>" : p + " kg");

  const H = CALC.versHTML, calc = (titre, items, ouvert) => "<details class=\"pq calc\"" + (ouvert ? " open" : "") + "><summary>" + titre + "</summary>" + H(items) + "</details>";
  // ---------- Étape 1 : population ----------
  $("pPop").innerHTML = table(["Chargement", "Chromosome (A à G)", "Objets pris", "Poids"],
    P0.map((x, i) => ["#" + (i + 1), chrom(x.brut), noms(x.brut), trop(x.poidsBrut)]), i => (P0[i].poidsBrut > C ? "ko" : ""));
  const lourds = P0.map((x, i) => (x.poidsBrut > C ? i : -1)).filter(i => i >= 0);
  const t0 = run.tiragesInit[0];
  $("pPopTxt").innerHTML = "Exemple avec le chargement #1 : l'ordinateur a tiré " + t0.map(r => virg(r, 3)).join(" ; ") + ". Seuls les deux premiers nombres sont plus petits que 0,5 : on prend donc seulement A et B, ce qui donne " + chrom(P0[0].brut) + ". " +
    (lourds.length ? "Les chargements " + lourds.map(i => "#" + (i + 1)).join(" et ") + " pèsent plus de " + C + " kg (en rouge) : ils ne peuvent pas partir comme ça." : "");

  $("pPopTxt").insertAdjacentHTML("afterend", calc("Le calcul ligne par ligne : chargement #1", ["Règle : x_{i} = 1 si u_{i} < 0,5, sinon x_{i} = 0"].concat(t0.map((r, i) => L(i) + " : u = " + virg(r, 3) + (r < 0.5 ? " < 0,5 → x_{" + L(i) + "} = **1**" : " ≥ 0,5 → x_{" + L(i) + "} = **0**")), ["Chromosome : `" + P0[0].brut.join("") + "`"]), true));
  // ---------- Étape 2 : évaluer ----------
  $("pOrdre").textContent = AG.ordreReparation(O).map(i => L(i) + " (" + virg(O[i].v / O[i].p, 2) + ")").join(", ");
  $("pEval").innerHTML = table(["Chargement", "Au départ", "Poids", "Réparation", "Après réparation", "Poids", "Note (fitness)"],
    P0.map((x, i) => ["#" + (i + 1), chrom(x.brut), trop(x.poidsBrut), x.retires.length ? "on retire " + x.retires.map(L).join(", ") : "aucune",
      chrom(x.g, { r: [] }), x.p + " kg", "<b>" + x.f + "</b>"]), i => (P0[i].f === run.generations[0].best ? "best" : ""));
  const x2 = P0.find(x => x.retires.length), i2 = P0.indexOf(x2);
  const ro = O[x2.retires[0]];
  $("pEvalTxt").innerHTML = "Exemple avec le chargement #" + (i2 + 1) + " : " + noms(x2.brut) + " pèse " + pris(x2.brut).map(i => O[i].p).join(" + ") + " = " + x2.poidsBrut + " kg, c'est " + (x2.poidsBrut - C) + " kg de trop. " +
    "Parmi ces objets, celui qui rapporte le moins par kilo est " + L(x2.retires[0]) + " (" + ro.nom.toLowerCase() + " : " + ro.v + " points pour " + ro.p + " kg, soit " + virg(ro.v / ro.p, 2) + " point par kilo). On l'enlève : il reste " + x2.p + " kg. " +
    "Sa note : " + pris(x2.g).map(i => O[i].v).join(" + ") + " = <b>" + x2.f + "</b>. C'est le meilleur des 6 chargements de départ.";

  $("pEvalTxt").insertAdjacentHTML("afterend", calc("Le calcul ligne par ligne : chargement #" + (i2 + 1), CALC.pasEval("**Chargement #" + (i2 + 1) + "**", x2.brut, x2.retires, O, C).sub, true) +
    calc("Le calcul des 6 chargements", P0.map((x, i) => CALC.pasEval("**Chargement #" + (i + 1) + "**", x.brut, x.retires, O, C))));
  // ---------- Étape 3 : sélectionner (tournoi de taille 2) ----------
  const N = P0.length, couleurs = ["c1", "c2", "c3", "c4", "c5", "c6"];
  const tours = c0.couples.flatMap(k => [k.t1, k.t2]);
  const tirs = tours.flatMap(t => t.tirs);
  const parts = P0.map((x, i) => '<span class="seg ' + couleurs[i] + '" style="left:' + (100 * i / N) + "%;width:" + (100 / N) + '%"><b>#' + (i + 1) + "</b></span>").join("");
  // Étiquettes sur deux hauteurs quand deux tirages sont proches, pour qu'elles ne se chevauchent pas
  const haut = [];
  tirs.forEach((r, j) => { haut[j] = tirs.some((q, i) => i < j && !haut[i] && Math.abs(q - r) < 0.035) ? 1 : 0; });
  const marques = tirs.map((r, j) => '<span class="tick' + (haut[j] ? " haut" : "") + '" style="left:' + (100 * r) + '%" title="tirage ' + virg(r, 3) + '"><i>' + (j + 1) + "</i></span>").join("");
  const fP = P0.map(x => x.f);
  const ib = fP.indexOf(run.generations[0].best);
  const nGagne = tours.filter(t => t.gagnant === ib).length;
  $("pRoue").innerHTML = '<div class="roue roue-t" role="img" aria-label="Règle de 0 à 1 découpée en 6 cases égales, une par chargement, avec les 12 nombres tirés">' + parts + marques + "</div>" +
    '<div class="roue-axe"><span>0</span><span>0,5</span><span>1</span></div>' +
    '<div class="duels">' + tours.map((t, j) => {
      const c = t.idx.map(i => '<span class="duel-c' + (i === t.gagnant ? " gagne" : "") + '"><span class="pastille ' + couleurs[i] + '"></span>#' + (i + 1) + " <small>" + P0[i].f + " pts</small></span>").join('<span class="duel-vs">contre</span>');
      return '<div class="duel"><p class="duel-t">Tournoi ' + (j + 1) + " <small>parent " + (j % 2 + 1) + " du couple " + (Math.floor(j / 2) + 1) + "</small></p>" + c + '<p class="duel-g">→ #' + (t.gagnant + 1) + "</p></div>";
    }).join("") + "</div>";
  $("pSelIntro").innerHTML = "Ici, N = " + N + " chargements : la règle est coupée en " + N + " cases de même taille, 1 ÷ " + N + " ≈ 0,167 chacune. La note ne change pas la taille des cases : elle sert seulement pendant le duel.";
  $("pTirages").innerHTML = table(["Tournoi", "Nombres tirés", "Chargements tirés", "Notes", "Gagnant", "Couple"],
    tours.map((t, j) => [j + 1, t.tirs.map(r => virg(r, 3)).join(" et "), t.idx.map(i => "#" + (i + 1)).join(" et "), t.idx.map(i => P0[i].f).join(" et "), "<b>#" + (t.gagnant + 1) + "</b>", "couple " + (Math.floor(j / 2) + 1)]),
    j => (tours[j].gagnant === ib ? "best" : ""));
  const t0s = tours[0];
  $("pSelTxt").innerHTML = "Par exemple, pour le tournoi 1, l'ordinateur tire " + virg(t0s.tirs[0], 3) + " : " + virg(t0s.tirs[0], 3) + " × " + N + " = " + virg(t0s.tirs[0] * N, 3) + ", partie entière " + t0s.idx[0] + ", plus 1 : c'est le chargement #" + (t0s.idx[0] + 1) + " (" + fP[t0s.idx[0]] + " points). " +
    "Puis " + virg(t0s.tirs[1], 3) + " donne le #" + (t0s.idx[1] + 1) + " (" + fP[t0s.idx[1]] + " points). Le #" + (t0s.gagnant + 1) + " a la meilleure note : il gagne et devient parent. " +
    "Le #" + (ib + 1) + ", le meilleur, gagne " + nGagne + " tournois sur " + tours.length + " : il est parent dans " + c0.couples.filter(k => k.i1 === ib || k.i2 === ib).length + " couples sur " + c0.couples.length + ". C'est la force du tournoi : le meilleur gagne tous ses duels. Le #" + (fP.indexOf(Math.min(...fP)) + 1) + " (" + Math.min(...fP) + " points) ne peut gagner que contre lui-même.";

  $("pSelTxt").insertAdjacentHTML("afterend", calc("Le calcul ligne par ligne : les 6 tournois", tours.map((t, j) => CALC.pasTournoi("**Tournoi " + (j + 1) + "** (parent " + (j % 2 + 1) + " du couple " + (Math.floor(j / 2) + 1) + ")", t.tirs, fP, { d: 3 })), true));
  // ---------- Étape 4 : croiser ----------
  const kc = c0.couples.find(k => k.croise && k.point < n - 1) || c0.couples.find(k => k.croise);
  const pa = P0[kc.i1].g, pb = P0[kc.i2].g;
  const src1 = pa.map((_, i) => (i < kc.point ? 1 : 2)), src2 = pa.map((_, i) => (i < kc.point ? 2 : 1));
  $("pCrois").innerHTML = '<div class="card schema"><p class="panel-title">Exemple : couple ' + (c0.couples.indexOf(kc) + 1) + ", tirage " + virg(kc.rc, 3) + " &lt; 0,8, on croise</p>" +
    "<p>Où couper ? L'ordinateur tire un nombre, ici " + virg(kc.rp, 3) + ". On le multiplie par 6 : " + virg(kc.rp, 3) + " × 6 = " + virg(kc.rp * 6, 3) + ". On garde la partie entière, " + Math.floor(kc.rp * 6) + ", et on ajoute 1 : on coupe après le chiffre n°" + kc.point + " (objet " + L(kc.point - 1) + "). On écrit ce calcul ⌊" + virg(kc.rp, 3) + " × 6⌋ + 1 = " + kc.point + ".</p>" +
    '<div class="sch-l"><span class="sch-lab">Parent 1 (#' + (kc.i1 + 1) + ")</span>" + chrom(pa, { src: pa.map(() => 1), cut: kc.point }) + "</div>" +
    '<div class="sch-l"><span class="sch-lab">Parent 2 (#' + (kc.i2 + 1) + ")</span>" + chrom(pb, { src: pb.map(() => 2), cut: kc.point }) + "</div>" +
    '<div class="sch-fl" aria-hidden="true">↓ on échange les morceaux de droite</div>' +
    '<div class="sch-l"><span class="sch-lab">Enfant 1</span>' + chrom(kc.e1, { src: src1, cut: kc.point }) + "</div>" +
    '<div class="sch-l"><span class="sch-lab">Enfant 2</span>' + chrom(kc.e2, { src: src2, cut: kc.point }) + "</div></div>";
  $("pCroisTab").innerHTML = table(["Couple", "Parents", "Nombre tiré", "On croise ?", "On coupe après le chiffre", "Enfant 1", "Enfant 2"],
    c0.couples.map((k, i) => [i + 1, "#" + (k.i1 + 1) + " et #" + (k.i2 + 1), virg(k.rc, 3), k.croise ? "oui (plus petit que 0,8)" : "non (pas plus petit que 0,8) : copies", k.croise ? "⌊" + virg(k.rp, 3) + " × 6⌋ + 1 = " + k.point : "-",
      chrom(k.e1, { cut: k.point }), chrom(k.e2, { cut: k.point })]));

  $("pCroisTab").insertAdjacentHTML("afterend", calc("Le calcul ligne par ligne : les trois couples", c0.couples.map((k, i) => CALC.pasCroisement("**Couple " + (i + 1) + "** : #" + (k.i1 + 1) + " × #" + (k.i2 + 1), P0[k.i1].g, P0[k.i2].g, { rc: k.rc, rp: k.croise ? k.rp : null, d: 3 })), true));
  // ---------- Étape 5 : muter ----------
  const em = c0.enfants.find(x => x.muts.length && x.retires.length) || c0.enfants.find(x => x.muts.length), iem = c0.enfants.indexOf(em);
  $("pMutEx").innerHTML = '<div class="card schema"><p class="panel-title">Exemple : enfant ' + (iem + 1) + "</p>" +
    '<div class="tab"><table class="tirages"><thead><tr><th>Gène</th>' + O.map(o => "<th>" + o.id + "</th>").join("") + "</tr></thead><tbody>" +
    "<tr><td>Avant</td>" + em.avantMut.map(b => "<td>" + b + "</td>").join("") + "</tr>" +
    "<tr><td>Tirage</td>" + em.tm.map((r, i) => '<td class="' + (em.muts.includes(i) ? "hit" : "") + '">' + virg(r, 3) + "</td>").join("") + "</tr>" +
    "<tr><td>Après</td>" + em.brut.map((b, i) => '<td class="' + (em.muts.includes(i) ? "hit" : "") + '"><b>' + b + "</b></td>").join("") + "</tr></tbody></table></div>" +
    "<p>Les nombres tirés pour " + em.muts.map(i => L(i) + " (" + virg(em.tm[i], 3) + ")").join(" et ") + " sont plus petits que 0,10 : ces deux chiffres changent (surlignés en jaune). L'enfant devient " + chrom(em.brut, { m: em.muts }) + ", c'est-à-dire " + noms(em.brut) + " : " + trop(em.poidsBrut) + "." +
    (em.retires.length ? " On le répare comme à l'étape 2 : on enlève " + em.retires.map(L).join(", ") + ". Il reste " + em.p + " kg, et sa note vaut <b>" + em.f + "</b>." : " Sa note vaut <b>" + em.f + "</b>.") + "</p></div>";
  $("pMutTab").innerHTML = table(["Enfant", "Après croisement", "Chiffres qui changent", "Après mutation", "Réparation", "Final", "Note"],
    c0.enfants.map((x, i) => [i + 1, chrom(x.avantMut), x.muts.length ? x.muts.map(L).join(", ") : "aucun", chrom(x.brut, { m: x.muts }), x.retires.length ? "retire " + x.retires.map(L).join(", ") : "aucune", chrom(x.g), "<b>" + x.f + "</b>"]),
    i => (c0.enfants[i].f === Math.max(...c0.enfants.map(y => y.f)) ? "best" : ""));

  $("pMutTab").insertAdjacentHTML("beforebegin", calc("Le calcul ligne par ligne : enfant " + (iem + 1), [CALC.pasMutation("**Enfant " + (iem + 1) + "**", em.avantMut, em.tm, O, 0.1, 3, C, em.retires)], true));
  $("pMutTab").insertAdjacentHTML("afterend", calc("Le calcul des 6 enfants", c0.enfants.map((x, i) => CALC.pasMutation("**Enfant " + (i + 1) + "**", x.avantMut, x.tm, O, 0.1, 3, C, x.retires))));
  // ---------- Étape 6 : recommencer ----------
  const g0 = run.generations[0], g1 = run.generations[1], el = c0.elitisme;
  $("pGen").innerHTML = '<div class="card schema"><p class="panel-title">Fin du cycle 1</p>' +
    "<p>Meilleur parent : " + g0.best + " points. Meilleur enfant : " + g1.best + " points. " + (el ? "Le parent est meilleur : on le garde, il remplace le plus mauvais enfant." : "Un enfant a battu tous les parents, donc pas besoin de garder un parent : les 6 enfants forment la nouvelle population.") + "</p>" +
    '<div class="tab">' + table(["", "Génération 0 (parents)", "Génération 1 (enfants)"], [
      ["Notes des 6 chargements", P0.map(x => x.f).join(" ; "), P1.map(x => x.f).join(" ; ")],
      ["Meilleure note", g0.best, "<b>" + g1.best + "</b>"],
      ["Note moyenne", virg(g0.moyenne, 2), "<b>" + virg(g1.moyenne, 2) + "</b>"]]) + "</div>" +
    "<p>En un seul tour, le meilleur score passe de " + g0.best + " à " + g1.best + " et la moyenne de " + virg(g0.moyenne, 2) + " à " + virg(g1.moyenne, 2) + " : la population s'est améliorée. On a fait 1 tour sur 30 et on vient de progresser, donc on continue avec la génération 1.</p></div>";

  $("pGen").insertAdjacentHTML("beforeend", calc("Le calcul ligne par ligne : élitisme, moyennes et test de boucle", CALC.pasElitisme(P0.map(x => x.f), c0.enfants.map(x => x.f)).concat(
    ["Moyenne avant : f̄ = " + CALC.moyenne(P0.map(x => x.f)), "Moyenne après : f̄ = " + CALC.moyenne(P1.map(x => x.f))],
    CALC.pasArret({ t: 0, s: 0, record: g0.best, best: g1.best, Gmax: 30, Smax: 10 })), true));
  window.__PARCOURS = { run, kc, em };
})();
