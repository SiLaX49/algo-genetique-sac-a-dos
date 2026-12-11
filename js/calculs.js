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

  // ================= Corrections « pas à pas » =================
  // Chaque générateur renvoie une liste d'items : une chaîne, ou { t, sub: [...] } pour une ligne avec sous-lignes.
  // Balises légères, rendues par versHTML (site) ou par le générateur du Word :
  //   **gras**   `chromosome`   _{indice}   ^{exposant}   ⟦numérateur|dénominateur⟧ (fraction)
  const r3 = x => Math.round(x * 1000) / 1000;
  const objetsDe = (g, objets) => { const l = pris(g).map(i => objets[i].id); return l.length ? (l.length > 1 ? "objets " : "objet ") + l.join(", ") : "aucun objet"; };
  const sommeEq = (termes, unite) => { const s = termes.reduce((a, x) => a + x, 0), u = unite ? " " + unite : ""; return !termes.length ? "0" + u : termes.length === 1 ? termes[0] + u : termes.join(" + ") + " = " + s + u; };
  const chaine = g => bits(g).join("");

  // Poids, réparation (ou pénalité) et fitness d'un chromosome
  function pasEval(titre, brut, retires, objets, C, o) {
    o = o || {};
    const g = bits(brut).slice(), sub = [];
    let p = pris(g).reduce((a, i) => a + objets[i].p, 0);
    sub.push("Poids : P = " + sommeEq(pris(g).map(i => objets[i].p), "kg"));
    if (o.penalite) {
      sub.push("Utilité : V = " + sommeEq(pris(g).map(i => objets[i].v)));
      sub.push(p > C ? p + " > " + C + " : trop lourd, pas de réparation dans cette variante → pénalité, f = **0**" : p + " ≤ " + C + " : la capacité est respectée → f = V = **" + pris(g).reduce((a, i) => a + objets[i].v, 0) + "**");
      return { t: titre, sub };
    }
    if (p <= C) sub.push(p + " ≤ " + C + " : la capacité est respectée, rien à réparer");
    else {
      sub.push(p + " > " + C + " : trop lourd de " + p + " − " + C + " = " + (p - C) + " kg → on répare");
      retires.forEach((r, k) => {
        const presents = pris(g);
        if (k) sub.push(p + " > " + C + " : encore trop lourd → on recommence");
        sub.push("Rapports ρ = v ÷ p des objets pris : " + presents.map(i => "ρ_{" + objets[i].id + "} = ⟦" + objets[i].v + "|" + objets[i].p + "⟧" + egal(objets[i].v / objets[i].p)).join(" ; "));
        const min = objets[r].v / objets[r].p, ex = presents.filter(i => i !== r && Math.abs(objets[i].v / objets[i].p - min) < 1e-9).map(i => objets[i].id);
        const avant = p; p -= objets[r].p; g[r] = 0;
        sub.push("Plus petit rapport : ρ_{" + objets[r].id + "} = " + nb(min) + (ex.length ? " (égalité avec " + ex.join(", ") + " : on prend la lettre la plus basse)" : "") + " → on retire " + objets[r].id + " : P = " + avant + " − " + objets[r].p + " = " + p + " kg");
      });
      sub.push(p + " ≤ " + C + " : c'est bon. Chromosome réparé : `" + chaine(g) + "` (" + objetsDe(g, objets) + ")");
    }
    sub.push("Fitness : f = " + (pris(g).length > 1 ? pris(g).map(i => objets[i].v).join(" + ") + " = " : "") + "**" + pris(g).reduce((a, i) => a + objets[i].v, 0) + "**" + (pris(g).length ? "" : " (sac vide)"));
    return { t: titre + " : `" + chaine(brut) + "` → " + objetsDe(brut, objets), sub };
  }

  // Roulette : somme, Pᵢ et cumuls Qᵢ
  function pasRoulette(fits, nom) {
    nom = nom || (i => "#" + (i + 1));
    const S = fits.reduce((a, x) => a + x, 0), out = ["Somme des fitness : S = " + fits.join(" + ") + " = **" + S + "**"];
    let q = 0, qAff = 0;
    fits.forEach((f, i) => {
      const P = f / S; q += P;
      const pTxt = "P_{" + (i + 1) + "} = ⟦" + f + "|" + S + "⟧" + egal(P);
      let qTxt;
      if (!i) qTxt = "Q_{1} = P_{1} = **" + nb(q) + "**";
      else { const juste = Math.abs(r3(qAff + r3(P)) - r3(q)) < 1e-9; qTxt = "Q_{" + (i + 1) + "} = Q_{" + i + "} + P_{" + (i + 1) + "} = " + nb(qAff) + " + " + nb(r3(P)) + (juste ? " = " : " ≈ ") + "**" + nb(r3(q)) + "**"; }
      qAff = r3(q);
      out.push("**" + nom(i) + "** : " + pTxt + " | Cumul : " + qTxt + (f ? "" : " (case vide : " + nom(i) + " ne peut jamais être tiré)"));
    });
    out.push("Contrôle : le dernier cumul vaut 1, toute la roulette est couverte");
    return out;
  }

  // Choix d'un parent : premier individu dont le cumul est strictement plus grand que r
  function pasTirage(r, cumuls, i, nom, d, pre) {
    nom = nom || (k => "#" + (k + 1));
    const rr = tr(r, d), bas = i ? "Q_{" + i + "} = " + nb(cumuls[i - 1]) : "0";
    const piege = i && Math.abs(r - cumuls[i - 1]) < 1e-9 ? " (r = Q_{" + i + "} : r n'est pas strictement plus petit que Q_{" + i + "}, on passe à la case suivante)" : "";
    return (pre || "") + "r = " + rr + " : " + bas + " ≤ " + rr + " < Q_{" + (i + 1) + "} = " + nb(cumuls[i]) + " → **" + nom(i) + "**" + piege;
  }

  // Tournoi : numéro tiré = ⌊r × N⌋ + 1 (avec remise), le plus fort gagne, le premier tiré à égalité
  function numTournoi(r, N, d) {
    const x = r * N, f = Math.floor(x + 1e-9);
    return "⌊" + tr(r, d) + " × " + N + "⌋ + 1 = ⌊" + nb(x) + "⌋ + 1 = " + f + " + 1 = " + (f + 1);
  }
  function pasTournoi(titre, tirs, fits, o) {
    o = o || {};
    const nom = o.nom || (k => "#" + (k + 1)), N = fits.length, d = o.d;
    const idx = tirs.map(r => Math.floor(r * N + 1e-9));
    let g = idx[0];
    idx.forEach(i => { if (fits[i] > fits[g]) g = i; });
    const sub = tirs.map((r, j) => "Tirage " + (j + 1) + " : r = " + tr(r, d) + " → " + numTournoi(r, N, d) + " → " + nom(idx[j]) + " (f = " + fits[idx[j]] + ")");
    const distincts = idx.filter((i, j) => idx.indexOf(i) === j);
    let cmp;
    if (distincts.length === 1) cmp = nom(g) + " est sorti " + (idx.length === 2 ? "deux fois" : idx.length + " fois") + " : il gagne contre lui-même";
    else {
      const fs = idx.map(i => fits[i]), m = Math.max(...fs), nbMax = idx.filter(i => fits[i] === m && i !== g).length;
      cmp = (idx.length === 2 ? (fs[0] === fs[1] ? fs[0] + " = " + fs[1] : Math.max(...fs) + " > " + Math.min(...fs)) : "max(" + fs.join(" ; ") + ") = " + m) +
        (nbMax ? " (égalité entre " + idx.filter(i => fits[i] === m).filter((i, j, a) => a.indexOf(i) === j).map(nom).join(" et ") + " : on garde le premier tiré)" : "");
    }
    sub.push(cmp + " → gagnant : **" + nom(g) + "**" + (o.suite || ""));
    return { t: titre, sub, gagnant: g, idx };
  }

  // Croisement à un point
  function pasCroisement(titre, a, b, o) {
    o = o || {};
    a = chaine(a); b = chaine(b);
    const n = a.length, pc = o.pc === undefined ? 0.8 : o.pc, sub = [];
    if (o.rc !== undefined && o.rc !== null) {
      if (o.rc >= pc) {
        sub.push("Faut-il croiser ? r_{c} = " + tr(o.rc, o.d) + " ≥ p_{c} = " + nb(pc) + " → **non** : les enfants sont des copies des parents");
        sub.push("Enfant 1 = `" + a + "` ; Enfant 2 = `" + b + "`");
        return { t: titre, sub };
      }
      sub.push("Faut-il croiser ? r_{c} = " + tr(o.rc, o.d) + " < p_{c} = " + nb(pc) + " → **oui**");
    }
    let k = o.k;
    if (o.rp !== undefined && o.rp !== null) { const x = o.rp * (n - 1); k = Math.floor(x + 1e-9) + 1; sub.push("Point de coupure : k = ⌊r × (n − 1)⌋ + 1 = ⌊" + tr(o.rp, o.d) + " × " + (n - 1) + "⌋ + 1 = ⌊" + nb(x) + "⌋ + 1 = " + (k - 1) + " + 1 = **" + k + "**"); }
    else sub.push("Point de coupure donné : k = **" + k + "**");
    sub.push("On coupe après le gène " + k + " : Parent 1 = `" + a.slice(0, k) + "|" + a.slice(k) + "` ; Parent 2 = `" + b.slice(0, k) + "|" + b.slice(k) + "`");
    sub.push("Enfant 1 = début du parent 1 + fin du parent 2 = " + a.slice(0, k) + " + " + b.slice(k) + " = `" + a.slice(0, k) + b.slice(k) + "`");
    sub.push("Enfant 2 = début du parent 2 + fin du parent 1 = " + b.slice(0, k) + " + " + a.slice(k) + " = `" + b.slice(0, k) + a.slice(k) + "`");
    return { t: titre, sub };
  }

  // Mutation gène par gène, puis poids, réparation et fitness de l'enfant
  function pasMutation(titre, avant, tirages, objets, pm, d, C, retires, o) {
    o = o || {};
    const g = bits(avant), apres = g.map((x, i) => (tirages[i] < pm ? 1 - x : x)), m = tirages.map((r, i) => (r < pm ? i : -1)).filter(i => i >= 0);
    const id = i => (o.genes ? "gène " + objets[i].id : objets[i].id);
    const sub = ["On compare chaque tirage u à p_{m} = " + nb(pm) + " : " + tirages.map((r, i) => id(i) + " : " + tr(r, d) + (r < pm ? " **< " + nb(pm) + "**" : " ≥ " + nb(pm))).join(" ; ")];
    sub.push(m.length ? m.map(i => id(i) + " mute : " + g[i] + " devient " + (1 - g[i])).join(" ; ") + " → après mutation : `" + apres.join("") + "`" : "Aucun tirage < " + nb(pm) + " : pas de mutation, l'enfant reste `" + apres.join("") + "`");
    if (C !== undefined) sub.push(...pasEval("", apres, retires || [], objets, C, o).sub);
    return { t: titre + " : `" + g.join("") + "`", sub };
  }

  // Élitisme et nouvelle population
  function pasElitisme(fP, fE, o) {
    o = o || {};
    const nomP = o.nomP || (i => "#" + (i + 1)), mp = Math.max(...fP), me = Math.max(...fE), ip = fP.indexOf(mp), mn = Math.min(...fE), ir = fE.indexOf(mn);
    const out = ["Meilleur parent : max(" + fP.join(" ; ") + ") = " + mp + " (" + nomP(ip) + ")", "Meilleur enfant : max(" + fE.join(" ; ") + ") = " + me];
    if (mp > me) out.push(mp + " > " + me + " → **élitisme** : le parent " + nomP(ip) + " remplace le plus mauvais enfant, min(" + fE.join(" ; ") + ") = " + mn + " (enfant " + (ir + 1) + ")");
    else out.push(mp + " ≤ " + me + " → **pas d'élitisme** : le meilleur parent n'est pas strictement meilleur, les enfants forment la nouvelle population");
    return out;
  }
  // Test de boucle
  function pasArret(o) {
    const t1 = o.t + 1, nouveau = o.best > o.record, s1 = nouveau ? 0 : o.s + 1;
    return ["Tour suivant : t = " + o.t + " + 1 = " + t1,
      "Nouveau meilleur " + o.best + (nouveau ? " > record " + o.record + " → nouveau record, la stagnation repart à s = **0**" : " ≤ record " + o.record + " → pas de nouveau record, s = " + o.s + " + 1 = **" + s1 + "**"),
      "Test : t < " + o.Gmax + " ? " + t1 + " < " + o.Gmax + (t1 < o.Gmax ? " vrai" : " faux") + " ; s < " + o.Smax + " ? " + s1 + " < " + o.Smax + (s1 < o.Smax ? " vrai" : " faux") + " → " + (t1 < o.Gmax && s1 < o.Smax ? "**on continue**" : "**on s'arrête** et on renvoie le meilleur chargement vu")];
  }

  // Glouton : tri par rapport décroissant (lettre la plus basse à égalité), on ajoute tant que ça rentre
  function pasGlouton(objets, C) {
    const dec = objets.map((_, i) => i).sort((i, j) => { const d = objets[j].v * objets[i].p - objets[i].v * objets[j].p; return d !== 0 ? d : i - j; });
    const out = ["Tri par rapport ρ = v ÷ p décroissant : " + dec.map(i => objets[i].id + " (" + nb(objets[i].v / objets[i].p) + ")").join(" ; ")];
    let p = 0; const g = objets.map(() => 0);
    dec.forEach(i => {
      const q = p + objets[i].p;
      if (q <= C) { out.push(objets[i].id + " : P = " + p + " + " + objets[i].p + " = " + q + " kg ≤ " + C + " → on le prend"); p = q; g[i] = 1; }
      else out.push(objets[i].id + " : P = " + p + " + " + objets[i].p + " = " + q + " kg > " + C + " → on le saute");
    });
    out.push("Résultat : `" + g.join("") + "`, " + p + " kg, f = " + sommeEq(pris(g).map(i => objets[i].v)).replace(/= (\d+)$/, "= **$1**"));
    return out;
  }

  // Rendu HTML d'une liste d'items
  function enLigne(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/⟦([^|⟧]+)\|([^⟧]+)⟧/g, '<span class="fr"><span>$1</span><span>$2</span></span>')
      .replace(/_\{([^}]+)\}/g, "<sub>$1</sub>")
      .replace(/\^\{([^}]+)\}/g, "<sup>$1</sup>")
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/`([01|]+)`/g, '<code class="ch">$1</code>');
  }
  function versHTML(items, cl) {
    return '<ul class="' + (cl || "pas") + '">' + items.map(x => typeof x === "string" ? "<li>" + enLigne(x) + "</li>" :
      "<li>" + (x.t ? enLigne(x.t) : "") + (x.sub && x.sub.length ? versHTML(x.sub, "pas-s") : "") + "</li>").join("") + "</ul>";
  }

  const CALC = { nb, poids, valeur, reparation, part, limite, total, choix, point, croisement, mutation, moyenne, pris,
    pasEval, pasRoulette, pasTirage, numTournoi, pasTournoi, pasCroisement, pasMutation, pasElitisme, pasArret, pasGlouton, versHTML, enLigne };
  if (typeof module !== "undefined" && module.exports) module.exports = CALC;
  else root.CALC = CALC;
})(this);
