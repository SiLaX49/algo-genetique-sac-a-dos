/* Correction détaillée de l'exercice 2 (valise low cost : pénalité, tournoi de taille 2, sans élitisme).
   Chaque nombre est écrit avec son calcul (js/calculs.js). */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  if (!$("valCorr")) return;
  const C = 10;
  const O = [["1", "Ordinateur", 4, 10], ["2", "Chaussures", 3, 4], ["3", "Pull", 2, 5], ["4", "Trousse de toilette", 1, 6], ["5", "Livres", 3, 3], ["6", "Appareil photo", 2, 7]].map(([id, nom, p, v]) => ({ id, nom, p, v }));
  const pop = ["100101", "011010", "110110", "001011"];
  const tirTournoi = [[0.62, 0.10], [0.55, 0.30], [0.80, 0.45], [0.20, 0.05]], tirPc = [0.35, 0.62], coupes = [3, 2];
  const iMut = 3, tmMut = [0.52, 0.33, 0.71, 0.04, 0.08, 0.64];
  const bits = g => g.split("").map(Number);
  const kg = g => CALC.pris(g).reduce((a, i) => a + O[i].p, 0), ut = g => CALC.pris(g).reduce((a, i) => a + O[i].v, 0);
  const fit = g => (kg(g) <= C ? ut(g) : 0);
  const noms = g => CALC.pris(g).map(i => O[i].nom.toLowerCase() + " (" + O[i].id + ")").join(", ");
  const I = i => "I" + (i + 1), H = CALC.versHTML, PEN = { penalite: true }, nb = CALC.nb;

  const F = pop.map(fit), S = F.reduce((a, x) => a + x, 0), N = pop.length;
  const tours = tirTournoi.map((t, j) => CALC.pasTournoi("**Parent " + (j + 1) + "** (couple " + (Math.floor(j / 2) + 1) + ")", t, F, { nom: I, d: 2 }));
  const par = tours.map(t => t.gagnant);
  const couples = [[par[0], par[1]], [par[2], par[3]]];
  const enf = [];
  couples.forEach(([a, b], k) => { const x = pop[a], y = pop[b], q = coupes[k]; enf.push(x.slice(0, q) + y.slice(q), y.slice(0, q) + x.slice(q)); });
  const avant = enf[iMut], apres = bits(avant).map((x, i) => (tmMut[i] < 0.1 ? 1 - x : x)).join("");
  const fE = enf.map((g, j) => (j === iMut ? fit(apres) : fit(g)));
  let opt = "000000"; for (let m = 0; m < 64; m++) { const g = m.toString(2).padStart(6, "0"); if (fit(g) > fit(opt)) opt = g; }
  // « = **0,4375** » si le nombre tombe juste en 4 décimales, sinon « ≈ **0,578** »
  const exact4 = x => (Math.abs(Math.round(x * 1e4) - x * 1e4) < 1e-9 ? "= **" + x.toFixed(4).replace(/0+$/, "").replace(".", ",") + "**" : "≈ **" + nb(x) + "**");
  const iMin = F.indexOf(Math.min(...F)), iMax = F.indexOf(Math.max(...F)), q = (N - 1) / N;

  $("valCorr").innerHTML =
    "<p><b>(1)</b> Les gènes à 1 sont les gènes 1, 4 et 6 : on prend " + noms("100101") + ".</p>" +
    "<p><b>(2) Évaluation.</b> Variante : une valise de plus de " + C + " kg n'est pas réparée, sa fitness vaut 0 (pénalité drastique). Sinon, f = V = somme des utilités.</p>" +
    H(pop.map((g, i) => CALC.pasEval("**" + I(i) + "** : `" + g + "` → " + noms(g), g, [], O, C, PEN))) +
    "<p><b>(3) Tournois.</b> Pour chaque parent, deux tirages ; numéro = ⌊r × " + N + "⌋ + 1 ; la plus grande fitness gagne. Rappel : " + F.map((f, i) => I(i) + " = " + f).join(" ; ") + ".</p>" +
    H(tours) +
    "<p>Couples : " + couples.map(([a, b], k) => "couple " + (k + 1) + " = " + I(a) + " × " + I(b)).join(" ; ") + ". " + I(iMin) + " a été tiré deux fois et a perdu ses deux duels : avec une fitness de 0, il perd contre tous les autres. Au tournoi 4, " + I(par[3]) + " est sorti deux fois : c'est permis, le tirage se fait avec remise.</p>" +
    "<p><b>(4) Croisement.</b> Les points de coupure sont donnés.</p>" +
    H(couples.map(([a, b], k) => CALC.pasCroisement("**Couple " + (k + 1) + "** : " + I(a) + " × " + I(b), pop[a], pop[b], { rc: tirPc[k], k: coupes[k], d: 2 }))) +
    "<p>Évaluation des enfants (même règle de pénalité) :</p>" +
    H(enf.map((g, j) => CALC.pasEval("**E" + (j + 1) + "** : `" + g + "` → " + noms(g), g, [], O, C, PEN))) +
    "<p>E" + (iMut + 1) + " contient de bons objets, mais il pèse " + kg(avant) + " kg : la pénalité le met à 0.</p>" +
    "<p><b>(5) Mutation de E" + (iMut + 1) + "</b>, gène par gène :</p>" +
    H([CALC.pasMutation("**E" + (iMut + 1) + "**", avant, tmMut, O, 0.1, 2, C, [], { penalite: true, genes: true })]) +
    "<p><b>(6) Bilan.</b></p>" +
    H(["Meilleur avant : max(" + F.join(" ; ") + ") = " + Math.max(...F),
      "Meilleur après : max(" + fE.join(" ; ") + ") = **" + Math.max(...fE) + "**",
      "Force brute : 2^{6} = 2 × 2 × 2 × 2 × 2 × 2 = 64 valises ; en les testant toutes, le maximum est " + fit(opt) + " (`" + opt + "`) : " + fit(apres) + " est bien l'optimum",
      "Deux mutations ont transformé un enfant pénalisé (f = 0) en meilleure valise : on échange les livres (1 point par kg) contre la trousse de toilette (6 points par kg)"]) +
    "<p><b>(7) Probabilités.</b> On tire avec remise, chaque individu a la chance 1 ÷ " + N + " à chaque tirage.</p>" +
    H(["" + I(iMin) + " (f = 0) n'est choisi que si les deux tirages donnent " + I(iMin) + " : ⟦1|" + N + "⟧ × ⟦1|" + N + "⟧ = ⟦1|" + N * N + "⟧ " + exact4(1 / (N * N)),
      "" + I(iMax) + " (le meilleur) gagne dès qu'il est tiré au moins une fois. Le contraire : il n'est jamais tiré",
      "Taille 2 : 1 − (⟦" + (N - 1) + "|" + N + "⟧)^{2} = 1 − ⟦" + (N - 1) ** 2 + "|" + N ** 2 + "⟧ = ⟦" + (N ** 2 - (N - 1) ** 2) + "|" + N ** 2 + "⟧ " + exact4(1 - q ** 2),
      "Taille 3 : 1 − (⟦" + (N - 1) + "|" + N + "⟧)^{3} = 1 − ⟦" + (N - 1) ** 3 + "|" + N ** 3 + "⟧ = ⟦" + (N ** 3 - (N - 1) ** 3) + "|" + N ** 3 + "⟧ " + exact4(1 - q ** 3),
      "Plus le tournoi est grand, plus le meilleur gagne souvent : la taille du tournoi règle la pression de sélection"]) +
    "<p><b>(8) Tournoi et pénalité.</b> Le tournoi compare seulement deux fitness : pas de somme, pas de division. Avec la roulette, la case de " + I(iMin) + " vaudrait 0 ÷ " + S + " = 0 et, si toutes les valises dépassaient " + C + " kg, on diviserait par S = 0 : la roulette ne marcherait plus. Le tournoi continue (égalité, on garde le premier tiré). Il marche aussi avec des fitness négatives et ne change pas si on ajoute ou multiplie toutes les fitness par un même nombre.</p>" +
    "<p class=\"note\">À comparer avec l'exercice 1 : avec réparation, I3 aurait perdu les livres (plus petit rapport : ρ = 3 ÷ 3 = 1) pour devenir 110100, " + kg("110100") + " kg et " + ut("110100") + " points, et aurait gagné des duels.</p>";

  window.__VALISE = { F, par, enfants: enf, apres, fApres: fit(apres), fE, opt: fit(opt) };
})();
