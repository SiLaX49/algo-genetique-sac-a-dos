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

  // ---------- Étape 1 : population ----------
  $("pPop").innerHTML = table(["Sac", "Chromosome tiré (A à G)", "Objets pris", "Poids"],
    P0.map((x, i) => ["#" + (i + 1), chrom(x.brut), noms(x.brut), trop(x.poidsBrut)]), i => (P0[i].poidsBrut > C ? "ko" : ""));
  const lourds = P0.map((x, i) => (x.poidsBrut > C ? i : -1)).filter(i => i >= 0);
  const t0 = run.tiragesInit[0];
  $("pPopTxt").innerHTML = "Exemple, sac #1 : les 7 tirages sont " + t0.map(r => virg(r, 3)).join(" ; ") + ". Seuls les deux premiers sont sous 0,5, d'où " + chrom(P0[0].brut) + ". " +
    (lourds.length ? "Les sacs " + lourds.map(i => "#" + (i + 1)).join(" et ") + " dépassent " + C + " kg : ils sont interdits tels quels." : "");

  // ---------- Étape 2 : évaluer ----------
  $("pOrdre").textContent = AG.ordreReparation(O).map(i => L(i) + " (" + virg(O[i].v / O[i].p, 2) + ")").join(", ");
  $("pEval").innerHTML = table(["Sac", "Tiré", "Poids", "Réparation", "Sac final", "Poids", "Fitness"],
    P0.map((x, i) => ["#" + (i + 1), chrom(x.brut), trop(x.poidsBrut), x.retires.length ? "on retire " + x.retires.map(L).join(", ") : "aucune",
      chrom(x.g, { r: [] }), x.p + " kg", "<b>" + x.f + "</b>"]), i => (P0[i].f === run.generations[0].best ? "best" : ""));
  const x2 = P0.find(x => x.retires.length), i2 = P0.indexOf(x2);
  $("pEvalTxt").innerHTML = "Exemple, sac #" + (i2 + 1) + " : " + noms(x2.brut) + " pèse " + pris(x2.brut).map(i => O[i].p).join(" + ") + " = " + x2.poidsBrut + " kg. Parmi ces objets, " +
    L(x2.retires[0]) + " a le plus petit rapport (" + virg(O[x2.retires[0]].v / O[x2.retires[0]].p, 2) + ") : on le retire, il reste " + x2.p + " kg. Fitness = " +
    pris(x2.g).map(i => O[i].v).join(" + ") + " = <b>" + x2.f + "</b>. Le meilleur sac de départ vaut " + run.generations[0].best + ".";

  // ---------- Étape 3 : sélectionner ----------
  const rou = c0.roulette;
  const couleurs = ["c1", "c2", "c3", "c4", "c5", "c6"];
  let deb = 0;
  const parts = P0.map((x, i) => { const p = rou.probas[i], h = '<span class="seg ' + couleurs[i] + '" style="left:' + (100 * deb) + "%;width:" + (100 * p) + '%"><b>#' + (i + 1) + "</b></span>"; deb += p; return h; }).join("");
  const tirs = c0.couples.flatMap(k => [k.r1, k.r2]);
  const marques = tirs.map((r, j) => '<span class="tick" style="left:' + (100 * r) + '%" title="tirage ' + virg(r, 3) + '"><i>' + (j + 1) + "</i></span>").join("");
  $("pRoue").innerHTML = '<div class="roue" role="img" aria-label="Roulette dépliée sur une règle de 0 à 1, une part par sac, proportionnelle à sa fitness">' + parts + marques + "</div>" +
    '<div class="roue-axe"><span>0</span><span>0,5</span><span>1</span></div>' +
    '<div class="tab">' + table(["Sac", "Fitness", "Part P<sub>i</sub> = f / " + rou.somme, "Cumul"],
      P0.map((x, i) => ['<span class="pastille ' + couleurs[i] + '"></span>#' + (i + 1), x.f, x.f + " / " + rou.somme + " = " + pct(rou.probas[i]), virg(rou.cumuls[i], 3)])) + "</div>";
  const parent = r => rou.cumuls.findIndex(c => r < c);
  $("pTirages").innerHTML = table(["Tirage n°", "Valeur", "Tombe dans la part de", "Couple"],
    tirs.map((r, j) => [j + 1, virg(r, 3), "#" + (parent(r) + 1), "couple " + (Math.floor(j / 2) + 1)]));
  const k0 = c0.couples[0], ip = parent(k0.r1);
  $("pSelTxt").innerHTML = "Lecture du tirage 1 : " + virg(k0.r1, 3) + " est plus grand que le cumul de #" + ip + " (" + virg(rou.cumuls[ip - 1], 3) + ") et plus petit que celui de #" + (ip + 1) +
    " (" + virg(rou.cumuls[ip], 3) + ") : c'est donc #" + (ip + 1) + ". Un même sac peut être tiré plusieurs fois : #2, le meilleur, est parent dans les trois couples.";

  // ---------- Étape 4 : croiser ----------
  const kc = c0.couples.find(k => k.croise && k.point < n - 1) || c0.couples.find(k => k.croise);
  const pa = P0[kc.i1].g, pb = P0[kc.i2].g;
  const src1 = pa.map((_, i) => (i < kc.point ? 1 : 2)), src2 = pa.map((_, i) => (i < kc.point ? 2 : 1));
  $("pCrois").innerHTML = '<div class="card schema"><p class="panel-title">Exemple : couple ' + (c0.couples.indexOf(kc) + 1) + ", tirage " + virg(kc.rc, 3) + " &lt; 0,8, on croise</p>" +
    "<p>Point de coupure : ⌊" + virg(kc.rp, 3) + " × 6⌋ + 1 = " + kc.point + ", donc on coupe après le gène " + L(kc.point - 1) + ".</p>" +
    '<div class="sch-l"><span class="sch-lab">Parent 1 (#' + (kc.i1 + 1) + ")</span>" + chrom(pa, { src: pa.map(() => 1), cut: kc.point }) + "</div>" +
    '<div class="sch-l"><span class="sch-lab">Parent 2 (#' + (kc.i2 + 1) + ")</span>" + chrom(pb, { src: pb.map(() => 2), cut: kc.point }) + "</div>" +
    '<div class="sch-fl" aria-hidden="true">↓ on échange les morceaux de droite</div>' +
    '<div class="sch-l"><span class="sch-lab">Enfant 1</span>' + chrom(kc.e1, { src: src1, cut: kc.point }) + "</div>" +
    '<div class="sch-l"><span class="sch-lab">Enfant 2</span>' + chrom(kc.e2, { src: src2, cut: kc.point }) + "</div></div>";
  $("pCroisTab").innerHTML = table(["Couple", "Parents", "Tirage", "Croisement ?", "Point", "Enfant 1", "Enfant 2"],
    c0.couples.map((k, i) => [i + 1, "#" + (k.i1 + 1) + " et #" + (k.i2 + 1), virg(k.rc, 3), k.croise ? "oui" : "non, ≥ 0,8 : copies", k.croise ? "⌊" + virg(k.rp, 3) + " × 6⌋ + 1 = " + k.point : "-",
      chrom(k.e1, { cut: k.point }), chrom(k.e2, { cut: k.point })]));

  // ---------- Étape 5 : muter ----------
  const em = c0.enfants.find(x => x.muts.length && x.retires.length) || c0.enfants.find(x => x.muts.length), iem = c0.enfants.indexOf(em);
  $("pMutEx").innerHTML = '<div class="card schema"><p class="panel-title">Exemple : enfant ' + (iem + 1) + "</p>" +
    '<div class="tab"><table class="tirages"><thead><tr><th>Gène</th>' + O.map(o => "<th>" + o.id + "</th>").join("") + "</tr></thead><tbody>" +
    "<tr><td>Avant</td>" + em.avantMut.map(b => "<td>" + b + "</td>").join("") + "</tr>" +
    "<tr><td>Tirage</td>" + em.tm.map((r, i) => '<td class="' + (em.muts.includes(i) ? "hit" : "") + '">' + virg(r, 3) + "</td>").join("") + "</tr>" +
    "<tr><td>Après</td>" + em.brut.map((b, i) => '<td class="' + (em.muts.includes(i) ? "hit" : "") + '"><b>' + b + "</b></td>").join("") + "</tr></tbody></table></div>" +
    "<p>Les tirages " + em.muts.map(i => virg(em.tm[i], 3) + " (" + L(i) + ")").join(" et ") + " sont sous 0,10 : ces gènes basculent. L'enfant devient " + chrom(em.brut, { m: em.muts }) + " : " + noms(em.brut) + ", " + trop(em.poidsBrut) + "." +
    (em.retires.length ? " On le répare : on retire " + em.retires.map(L).join(", ") + ", il reste " + em.p + " kg et sa fitness vaut <b>" + em.f + "</b>." : " Sa fitness vaut <b>" + em.f + "</b>.") + "</p></div>";
  $("pMutTab").innerHTML = table(["Enfant", "Après croisement", "Gènes mutés", "Après mutation", "Réparation", "Final", "Fitness"],
    c0.enfants.map((x, i) => [i + 1, chrom(x.avantMut), x.muts.length ? x.muts.map(L).join(", ") : "aucun", chrom(x.brut, { m: x.muts }), x.retires.length ? "retire " + x.retires.map(L).join(", ") : "aucune", chrom(x.g), "<b>" + x.f + "</b>"]),
    i => (c0.enfants[i].f === Math.max(...c0.enfants.map(y => y.f)) ? "best" : ""));

  // ---------- Étape 6 : recommencer ----------
  const g0 = run.generations[0], g1 = run.generations[1], el = c0.elitisme;
  $("pGen").innerHTML = '<div class="card schema"><p class="panel-title">Fin du cycle 1</p>' +
    "<p>Meilleur parent : " + g0.best + ". Meilleur enfant : " + g1.best + ". " + (el ? "Le parent est meilleur : il remplace le pire enfant." : "Un enfant fait mieux que tous les parents, donc l'élitisme ne change rien.") + "</p>" +
    '<div class="tab">' + table(["", "Génération 0 (parents)", "Génération 1 (enfants)"], [
      ["Fitness des 6 sacs", P0.map(x => x.f).join(" ; "), P1.map(x => x.f).join(" ; ")],
      ["Meilleure fitness", g0.best, "<b>" + g1.best + "</b>"],
      ["Fitness moyenne", virg(g0.moyenne, 2), "<b>" + virg(g1.moyenne, 2) + "</b>"]]) + "</div>" +
    "<p>Le record passe de " + g0.best + " à " + g1.best + " : la stagnation repart à 0. On a fait t = 1 génération, 1 &lt; 30 : on recommence la boucle sur la génération 1.</p></div>";

  window.__PARCOURS = { run, kc, em };
})();
