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

  const H = CALC.versHTML, PEN = { penalite: true };
  $("valCorr").innerHTML =
    "<p><b>(1)</b> Les gènes à 1 sont les gènes 1, 4 et 6 : on prend " + noms("100101") + ".</p>" +
    "<p><b>(2) Évaluation.</b> Variante : une valise de plus de " + C + " kg n'est pas réparée, sa fitness vaut 0 (pénalité drastique). Sinon, f = V = somme des utilités.</p>" +
    H(pop.map((g, i) => CALC.pasEval("**" + I(i) + "** : `" + g + "` → " + noms(g), g, [], O, C, PEN))) +
    "<p><b>(3) Roulette.</b> P<sub>i</sub> = f<sub>i</sub> ÷ S et Q<sub>i</sub> = Q<sub>i−1</sub> + P<sub>i</sub>.</p>" +
    H(CALC.pasRoulette(F, I)) +
    "<p>Choix des parents : premier individu dont le cumul est strictement plus grand que r.</p>" +
    H(couples.map((_, k) => ({ t: "**Couple " + (k + 1) + "**", sub: [0, 1].map(j => CALC.pasTirage(tirRoue[2 * k + j], cum, par[2 * k + j], I, 2, "Parent " + (j + 1) + " : ")) }))) +
    "<p><b>(4) Croisement.</b> Les points de coupure sont donnés.</p>" +
    H(couples.map(([a, b], k) => CALC.pasCroisement("**Couple " + (k + 1) + "** : " + I(a) + " × " + I(b), pop[a], pop[b], { rc: tirPc[k], k: coupes[k], d: 2 }))) +
    "<p>Évaluation des enfants (même règle de pénalité) :</p>" +
    H(enf.map((e, j) => CALC.pasEval("**E" + (j + 1) + "** : `" + e.g + "` → " + noms(e.g), e.g, [], O, C, PEN))) +
    "<p>Aucun enfant ne bat I1 (" + F[0] + ") : le croisement seul ne suffit pas ici.</p>" +
    "<p><b>(5) Mutation de E2</b>, gène par gène :</p>" +
    H([CALC.pasMutation("**E2**", avant, tmE2, O, 0.1, 2, C, [], { penalite: true, genes: true })]) +
    "<p><b>(6) Bilan.</b></p>" +
    H(["Meilleur avant : max(" + F.join(" ; ") + ") = " + Math.max(...F),
      "Meilleur après : max(" + enf.map((e, j) => (j === 1 ? fit(apres) : fit(e.g))).join(" ; ") + ") = **" + fit(apres) + "**",
      "Force brute : 2^{6} = 2 × 2 × 2 × 2 × 2 × 2 = 64 valises ; en les testant toutes, le maximum est " + fit(opt) + " (`" + opt + "`) : " + fit(apres) + " est bien l'optimum",
      "C'est une mutation, pas le croisement, qui l'a trouvé : un seul gène a transformé un enfant moyen (" + fit(avant) + ") en meilleure solution"]) +
    "<p class=\"note\">À comparer avec l'exercice 1 : avec réparation, I3 aurait perdu les livres (plus petit rapport : ρ = 3 ÷ 3 = 1) pour devenir 110100, " + kg("110100") + " kg et " + ut("110100") + " points, et serait resté dans la roulette.</p>";

  // ---------- Suite : même valise, sélection par tournoi de taille 2 ----------
  const T = { tirs: [[0.62, 0.10], [0.55, 0.30], [0.80, 0.45], [0.20, 0.05]] };
  const nb = x => CALC.nb(x), v2 = r => r.toFixed(2).replace(".", ",");
  const numero = r => Math.floor(r * pop.length + 1e-9);
  const numTxt = r => "⌊" + v2(r) + " × " + pop.length + "⌋ + 1 = ⌊" + nb(r * pop.length) + "⌋ + 1 = " + (numero(r) + 1) + " → " + I(numero(r)) + " (f = " + F[numero(r)] + ")";
  T.duels = T.tirs.map(([ra, rb]) => {
    const a = numero(ra), b = numero(rb), g = F[b] > F[a] ? b : a;
    const cmp = a === b ? "le même individu est sorti deux fois : il gagne contre lui-même" : F[a] === F[b] ? F[a] + " = " + F[b] + " : égalité, on garde le premier tiré" : Math.max(F[a], F[b]) + " > " + Math.min(F[a], F[b]);
    return { a, b, g, cmp };
  });
  T.par = T.duels.map(d => d.g);
  T.couples = [[T.par[0], T.par[1]], [T.par[2], T.par[3]]];
  T.enf = [];
  T.couples.forEach(([a, b], k) => { const x = pop[a], y = pop[b], q = coupes[k]; T.enf.push(x.slice(0, q) + y.slice(q), y.slice(0, q) + x.slice(q)); });
  T.fE = T.enf.map(fit);
  const fRou = enf.map(e => fit(e.g));
  const moy = l => "(" + l.join(" + ") + ") ÷ " + l.length + " = " + l.reduce((a, x) => a + x, 0) + " ÷ " + l.length + " = " + nb(l.reduce((a, x) => a + x, 0) / l.length);
  const q = (pop.length - 1) / pop.length;
  $("valTourCorr").innerHTML =
    "<p><b>(a) Tournois.</b> Rappel des fitness : " + F.map((f, i) => I(i) + " = " + f).join(" ; ") + ".</p>" +
    H(T.duels.map((d, j) => ({ t: "**Parent " + (j + 1) + "**", sub: [numTxt(T.tirs[j][0]), numTxt(T.tirs[j][1]), d.cmp + " → gagnant : **" + I(d.g) + "**"] }))) +
    "<p>Couples : " + T.couples.map(([a, b], k) => "couple " + (k + 1) + " = " + I(a) + " × " + I(b)).join(" ; ") + ". I3 a été tiré deux fois et a perdu ses deux duels : avec une fitness de 0, il perd contre tous les autres.</p>" +
    "<p><b>(b) Croisement et évaluation.</b></p>" +
    H(T.couples.map(([a, b], k) => CALC.pasCroisement("**Couple " + (k + 1) + "** : " + I(a) + " × " + I(b), pop[a], pop[b], { rc: tirPc[k], k: coupes[k], d: 2 }))) +
    H(T.enf.map((g, j) => CALC.pasEval("**E" + (j + 1) + "** : `" + g + "` → " + noms(g), g, [], O, C, PEN))) +
    H(["Avec le tournoi : meilleur enfant = max(" + T.fE.join(" ; ") + ") = **" + Math.max(...T.fE) + "**, moyenne = " + moy(T.fE),
      "Avec la roulette (avant mutation) : meilleur enfant = max(" + fRou.join(" ; ") + ") = " + Math.max(...fRou) + ", moyenne = " + moy(fRou)]) +
    "<p>Le tournoi donne ici un meilleur enfant (22, sans mutation) mais une moyenne plus basse, à cause de E4 qui dépasse 10 kg. Sur un seul tour, le hasard des tirages compte autant que la méthode : on ne conclut pas sur un tour.</p>" +
    "<p><b>(c) Chances de I3.</b></p>" +
    H(["Tournoi de taille 2 : I3 n'est choisi que si les deux tirages donnent I3 (sinon il perd), soit ⟦1|4⟧ × ⟦1|4⟧ = ⟦1|16⟧ = **0,0625**",
      "Roulette : sa case vaut ⟦0|" + S + "⟧ = **0** : il ne peut jamais être choisi",
      "Le tournoi laisse une petite chance aux mauvais individus, la roulette aucune quand la fitness vaut 0"]) +
    "<p><b>(d) Chances de I1, le meilleur.</b> I1 gagne dès qu'il est tiré au moins une fois. On calcule le contraire : il n'est jamais tiré.</p>" +
    H(["Taille 2 : 1 − (⟦3|4⟧)^{2} = 1 − ⟦9|16⟧ = ⟦7|16⟧ = **0,4375**",
      "Taille 3 : 1 − (⟦3|4⟧)^{3} = 1 − ⟦27|64⟧ = ⟦37|64⟧ ≈ **" + nb(1 - q ** 3) + "**",
      "Roulette : P_{1} = ⟦" + F[0] + "|" + S + "⟧ = **" + nb(F[0] / S) + "**",
      "Plus le tournoi est grand, plus le meilleur gagne souvent : la taille du tournoi règle la pression de sélection"]) +
    "<p><b>(e) Avantage du tournoi avec la pénalité.</b> Le tournoi compare seulement deux fitness : pas de somme, pas de division. Si toute la population dépassait 10 kg, toutes les fitness vaudraient 0, la roulette diviserait par S = 0 et ne marcherait plus, alors que le tournoi continue (égalité, on garde le premier tiré). Il marche aussi avec des fitness négatives et ne change pas si on multiplie toutes les fitness par un même nombre.</p>";

  window.__VALISE = { F, par, enfants: enf.map(e => e.g), apres, fApres: fit(apres), opt: fit(opt),
    tournoi: { par: T.par, enfants: T.enf, fE: T.fE } };
})();
