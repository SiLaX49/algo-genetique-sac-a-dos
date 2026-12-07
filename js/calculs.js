/* Calculs détaillés pour les corrections : chaque nombre est écrit avec l'opération qui y mène.
   Partagé par le site (navigateur) et par le générateur du Word (Node). Objets : { id, nom, p, v }. */
(function (root) {
  "use strict";
  const virg = (x, d) => x.toFixed(d).replace(".", ",");
  // Écriture d'un nombre : entier sans virgule (16), 2 décimales s'il tombe juste (0,40 ; 1,60), sinon 3 (0,267)
  const juste = (x, d) => Math.abs(Math.round(x * 10 ** d) / 10 ** d - x) < 1e-9;
  const nb = x => (juste(x, 0) ? String(Math.round(x)) : juste(x, 2) ? virg(x, 2) : virg(x, 3));
  const exact = x => juste(x, 2);
  const egal = x => (exact(x) ? " = " : " ≈ ") + nb(x);
  const bits = g => (typeof g === "string" ? g.split("").map(Number) : g);
  const pris = g => bits(g).map((b, i) => (b ? i : -1)).filter(i => i >= 0);

  function sommeTxt(termes, total, unite) {
    const u = unite ? " " + unite : "";
    if (!termes.length) return "0" + u + " (sac vide)";
    if (termes.length === 1) return termes[0] + u;
    return termes.join(" + ") + " = " + total + u;
  }
  // « 4 + 3 + 6 = 13 kg »
  function poids(g, objets) { const t = pris(g).map(i => objets[i].p); return sommeTxt(t, t.reduce((a, x) => a + x, 0), "kg"); }
  // « 9 + 7 = 16 »
  function valeur(g, objets) { const t = pris(g).map(i => objets[i].v); return sommeTxt(t, t.reduce((a, x) => a + x, 0), ""); }
  // Réparation pas à pas : « 13 kg > 10 kg : parmi A, B, E, le plus petit rapport est E (12 ÷ 6 = 2) ; 13 − 6 = 7 kg ≤ 10 kg. »
  function reparation(brut, retires, objets, C) {
    const g = bits(brut).slice();
    let p = pris(g).reduce((a, i) => a + objets[i].p, 0);
    if (!retires.length) return p + " kg ≤ " + C + " kg : rien à enlever.";
    const etapes = retires.map(r => {
      const presents = pris(g);
      const rap = presents.map(i => objets[i].id + " = " + objets[i].v + " ÷ " + objets[i].p + egal(objets[i].v / objets[i].p)).join(" ; ");
      const avant = p; p -= objets[r].p; g[r] = 0;
      const min = objets[r].v / objets[r].p, ex = presents.filter(i => i !== r && Math.abs(objets[i].v / objets[i].p - min) < 1e-9).map(i => objets[i].id);
      const tie = ex.length ? " (égalité avec " + ex.join(", ") + " : on prend la lettre la plus basse)" : "";
      return avant + " kg > " + C + " kg. Rapports utilité ÷ poids : " + rap + ". Le plus petit est " + objets[r].id + tie + " : on l'enlève, " + avant + " − " + objets[r].p + " = " + p + " kg.";
    });
    return etapes.join(" ") + " " + p + " kg ≤ " + C + " kg : c'est bon.";
  }
  // Roulette : « 16 ÷ 60 ≈ 0,267 » et « (16 + 15) ÷ 60 = 31 ÷ 60 ≈ 0,517 »
  function part(f, S) { return f + " ÷ " + S + egal(f / S); }
  function limite(fits, i, S) {
    const t = fits.slice(0, i + 1), s = t.reduce((a, x) => a + x, 0);
    return (t.length === 1 ? t[0] + " ÷ " + S : "(" + t.join(" + ") + ") ÷ " + S + " = " + s + " ÷ " + S) + egal(s / S);
  }
  function total(fits) { return fits.join(" + ") + " = " + fits.reduce((a, x) => a + x, 0); }
  // Choix d'un parent : « 0,30 : 0,267 ≤ 0,30 < 0,517 → #2 »
  const tr = (r, d) => (d ? virg(r, d) : nb(r));
  function choix(r, cumuls, i, nom, d) {
    const bas = i ? nb(cumuls[i - 1]) : "0";
    return tr(r, d) + " : " + bas + " ≤ " + tr(r, d) + " < " + nb(cumuls[i]) + " → " + (nom ? nom(i) : "#" + (i + 1));
  }
  // Point de coupure : « ⌊0,40 × 4⌋ + 1 = ⌊1,6⌋ + 1 = 1 + 1 = 2 »
  function point(r, n, d) {
    const x = r * (n - 1), f = Math.floor(x + 1e-9);
    return "⌊" + tr(r, d) + " × " + (n - 1) + "⌋ + 1 = ⌊" + nb(x) + "⌋ + 1 = " + f + " + 1 = " + (f + 1);
  }
  // Croisement : « 01 | 010 et 10 | 110 → 01 + 110 = 01110 ; 10 + 010 = 10010 »
  function croisement(a, b, k) {
    a = bits(a).join(""); b = bits(b).join("");
    if (!k) return "pas de croisement : enfant 1 = " + a + ", enfant 2 = " + b + " (copies)";
    return "on coupe après le gène " + k + " : " + a.slice(0, k) + " | " + a.slice(k) + " et " + b.slice(0, k) + " | " + b.slice(k) +
      " → enfant 1 = " + a.slice(0, k) + " + " + b.slice(k) + " = " + a.slice(0, k) + b.slice(k) + " ; enfant 2 = " + b.slice(0, k) + " + " + a.slice(k) + " = " + b.slice(0, k) + a.slice(k);
  }
  // Mutation : « A 0,33 ; B 0,81 ; C 0,06 < 0,10 → change ; … »
  function mutation(avant, tirages, objets, pm, d) {
    const g = bits(avant);
    const t = tirages.map((r, i) => objets[i].id + " " + tr(r, d) + (r < pm ? " < " + nb(pm) + " → " + g[i] + " devient " + (1 - g[i]) : "")).join(" ; ");
    const n = tirages.filter(r => r < pm).length;
    return t + (n ? "" : " : aucun tirage < " + nb(pm) + ", rien ne change");
  }
  // Moyenne : « (19 + 19 + 16 + 10) ÷ 4 = 64 ÷ 4 = 16 »
  function moyenne(fits) { const s = fits.reduce((a, x) => a + x, 0); return "(" + fits.join(" + ") + ") ÷ " + fits.length + " = " + s + " ÷ " + fits.length + egal(s / fits.length); }

  const CALC = { nb, poids, valeur, reparation, part, limite, total, choix, point, croisement, mutation, moyenne, pris };
  if (typeof module !== "undefined" && module.exports) module.exports = CALC;
  else root.CALC = CALC;
})(this);
