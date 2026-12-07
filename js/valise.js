/* Correction détaillée de l'exercice 2 (valise low cost, variante pénalité, sans élitisme).
   Mêmes données que le Word (cours-word/construire_docx.js) ; chaque nombre est écrit avec son calcul (js/calculs.js). */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  if (!$("valCorr")) return;
  const C = 10;
  const O = [["1", "Ordinateur", 4, 10], ["2", "Chaussures", 3, 4], ["3", "Pull", 2, 5], ["4", "Trousse de toilette", 1, 6], ["5", "Livres", 3, 3], ["6", "Appareil photo", 2, 7]].map(([id, nom, p, v]) => ({ id, nom, p, v }));
  const pop = ["100101", "011010", "110110", "001011"];
  const tirRoue = [0.21, 0.85, 0.55, 0.40], tirPc = [0.35, 0.62], coupes = [3, 2], tmE2 = [0.07, 0.52, 0.33, 0.91, 0.18, 0.64];
  const bits = g => g.split("").map(Number);
  const kg = g => CALC.pris(g).reduce((a, i) => a + O[i].p, 0), ut = g => CALC.pris(g).reduce((a, i) => a + O[i].v, 0);
  const fit = g => (kg(g) <= C ? ut(g) : 0);
  const noms = g => CALC.pris(g).map(i => O[i].nom.toLowerCase() + " (" + O[i].id + ")").join(", ");
  const chrom = (g, o) => { o = o || {}; return '<span class="chrom" aria-label="' + g + '">' + bits(g).map((b, i) => "<i" + ((b ? " u" : "") + ((o.m || []).includes(i) ? " m" : "") + (o.cut === i ? " cut" : "") ? ' class="' + ((b ? "u" : "") + ((o.m || []).includes(i) ? " m" : "") + (o.cut === i ? " cut" : "")).trim() + '"' : "") + ">" + b + "</i>").join("") + "</span>"; };
  const table = (ent, lignes) => '<div class="tab"><table><thead><tr>' + ent.map(h => "<th>" + h + "</th>").join("") + "</tr></thead><tbody>" + lignes.map(l => "<tr>" + l.map(c => "<td>" + c + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
  const fitTxt = g => (kg(g) <= C ? kg(g) + " ≤ " + C + " : fitness = utilité = <b>" + ut(g) + "</b>" : kg(g) + " &gt; " + C + " : pénalité, fitness = <b>0</b>");

  const F = pop.map(fit), S = F.reduce((a, x) => a + x, 0);
  let c = 0; const cum = F.map(f => (c += f / S));
  const tire = r => cum.findIndex(q => r < q);
  const par = tirRoue.map(tire);
  const couples = [[par[0], par[1]], [par[2], par[3]]];
  const enf = [];
  couples.forEach(([a, b], k) => { const x = pop[a], y = pop[b], q = coupes[k]; enf.push({ g: x.slice(0, q) + y.slice(q), k, q }, { g: y.slice(0, q) + x.slice(q), k, q }); });
  const avant = enf[1].g, apres = bits(avant).map((x, i) => (tmE2[i] < 0.1 ? 1 - x : x)).join(""), mut = tmE2.map((r, i) => (r < 0.1 ? i : -1)).filter(i => i >= 0);
  let opt = "000000"; for (let m = 0; m < 64; m++) { const g = m.toString(2).padStart(6, "0"); if (fit(g) > fit(opt)) opt = g; }
  const I = i => "I" + (i + 1);

  $("valCorr").innerHTML =
    "<p><b>(1)</b> Les gènes à 1 sont les gènes 1, 4 et 6 : on prend " + noms("100101") + ".</p>" +
    "<p><b>(2) Évaluation.</b> Poids et utilité = sommes des objets à 1. Variante : une valise de plus de " + C + " kg n'est pas réparée, sa fitness vaut 0.</p>" +
    table(["Individu", "Chromosome", "Poids", "Utilité", "Fitness"], pop.map((g, i) => [I(i), chrom(g), CALC.poids(g, O), CALC.valeur(g, O), fitTxt(g)])) +
    "<p>I3 a une bonne utilité (" + ut(pop[2]) + "), mais il pèse " + kg(pop[2]) + " kg : sa fitness tombe à 0.</p>" +
    "<p><b>(3) Roulette.</b> Total des fitness : " + CALC.total(F) + ".</p>" +
    table(["Individu", "Fitness", "P<sub>i</sub> = f ÷ total", "Limite (cumul)"], F.map((f, i) => [I(i), f, CALC.part(f, S), CALC.limite(F, i, S)])) +
    "<p>I3 a une case de taille 0 (sa limite est la même que celle de I2) : il ne peut jamais être tiré.</p>" +
    table(["Tirage", "Dans quelle case ?", "Couple"], tirRoue.map((r, j) => [CALC.nb(r), CALC.choix(r, cum, par[j], I, 2), "couple " + (j < 2 ? 1 : 2)])) +
    "<p>Couple 1 = " + I(par[0]) + " × " + I(par[1]) + ", couple 2 = " + I(par[2]) + " × " + I(par[3]) + ".</p>" +
    "<p><b>(4) Croisement.</b> " + tirPc.map((r, k) => CALC.nb(r) + " &lt; 0,80 : le couple " + (k + 1) + " croise").join(" ; ") + ". Les points de coupure sont donnés.</p>" +
    table(["Couple", "Échange des morceaux", "Enfants : poids, utilité, fitness"], couples.map(([a, b], k) => [k + 1, CALC.croisement(pop[a], pop[b], coupes[k]),
      enf.slice(2 * k, 2 * k + 2).map((e, j) => "E" + (2 * k + j + 1) + " " + chrom(e.g, { cut: e.q }) + " : " + CALC.poids(e.g, O) + " ; " + CALC.valeur(e.g, O) + " ; " + fitTxt(e.g)).join("<br>")])) +
    "<p>Aucun enfant ne bat I1 (" + F[0] + ") : le croisement seul ne suffit pas ici.</p>" +
    "<p><b>(5) Mutation de E2</b>, gène par gène : " + CALC.mutation(avant, tmE2, O.map(o => ({ id: "gène " + o.id + " :" })), 0.1, 2) + ". " + chrom(avant) + " devient " + chrom(apres, { m: mut }) +
    ", soit " + noms(apres) + " : " + CALC.poids(apres, O) + " ≤ " + C + ", utilité " + CALC.valeur(apres, O) + ", fitness <b>" + fit(apres) + "</b>.</p>" +
    "<p><b>(6) Bilan.</b> Meilleur avant = max(" + F.join(" ; ") + ") = " + Math.max(...F) + ". Meilleur après = max(" + enf.map((e, j) => (j === 1 ? fit(apres) : fit(e.g))).join(" ; ") + ") = " + fit(apres) + ". En force brute, il y a 2<sup>6</sup> = 2 × 2 × 2 × 2 × 2 × 2 = 64 valises ; en les testant toutes, le maximum est " + fit(opt) + " (" + chrom(opt) +
    ") : " + fit(apres) + " est bien l'optimum. C'est une mutation, pas le croisement, qui l'a trouvé : un seul gène a transformé un enfant moyen (" + fit(avant) + ") en meilleure solution.</p>" +
    "<p class=\"note\">À comparer avec l'exercice 1 : avec réparation, I3 aurait perdu les livres (plus petit rapport : 3 ÷ 3 = 1) pour devenir 110100, " + kg("110100") + " kg et " + ut("110100") + " points, et serait resté dans la roulette.</p>";

  window.__VALISE = { F, par, enfants: enf.map(e => e.g), apres, fApres: fit(apres), opt: fit(opt) };
})();
