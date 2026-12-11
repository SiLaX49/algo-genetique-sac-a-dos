/* « Trouve l'erreur » : cinq calculs du fil rouge, chacun avec une ligne fausse.
   Les bonnes valeurs viennent du moteur (js/ag.js) ; seules les lignes fausses sont fabriquées ici. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const { FIL_ROUGE: PB, REGLAGES: REG } = DONNEES;
  const run = AG.executer(PB, REG), c0 = run.cycles[0], P0 = run.generations[0].pop;
  const virg = (x, d) => x.toFixed(d).replace(".", ",");
  const pct = x => virg(x * 100, 1) + " %";
  const O = PB.objets, L = i => O[i].id;
  const pris = g => g.map((b, i) => (b ? i : -1)).filter(i => i >= 0);
  const ratio = i => virg(O[i].v / O[i].p, 2);

  const fP = P0.map(x => x.f), N = P0.length;
  const tours = c0.couples.flatMap(k => [k.t1, k.t2]);
  const nt = (r) => "⌊" + virg(r, 3) + " × " + N + "⌋ + 1 = ⌊" + virg(r * N, 3) + "⌋ + 1 = " + (AG.numero(r, N) + 1);
  // Cas 1 : dans un tournoi, le premier tiré gagne (au lieu de la meilleure fitness)
  const jA = tours.findIndex(t => fP[t.idx[0]] < fP[t.idx[1]]), tA = tours[jA];
  // Cas 2 : numéro tiré sans le + 1
  const jB = tours.findIndex((t, j) => j !== jA && AG.numero(t.tirs[0], N) > 0), tB = tours[jB], rB = tB.tirs[0], nB = AG.numero(rB, N);
  // Cas 3 : réparation de l'individu #2 (le plus lourd retiré au lieu du plus petit rapport)
  const x2 = P0[1], br2 = pris(x2.brut), lourd = br2.reduce((m, i) => (O[i].p > O[m].p ? i : m), br2[0]);
  // Cas 4 : la mutation « met à 1 » au lieu de faire basculer le gène
  const e = c0.enfants.slice().reverse().find(x => x.muts.some(i => x.avantMut[i] === 1)), ie = c0.enfants.indexOf(e), m1 = e.muts.find(i => e.avantMut[i] === 1);
  // Cas 5 : pas de croisement, mais la mutation s'applique quand même
  const k = c0.couples.findIndex(x => !x.croise && (c0.enfants[2 * c0.couples.indexOf(x)].muts.length)), cp = c0.couples[k];
  const duel = t => t.idx.map(i => "#" + (i + 1) + " (fitness " + fP[i] + ")").join(" et ");

  const CAS = [
    { titre: "Tournoi " + (jA + 1) + " du cycle 1", lignes: [
      "Tirages " + tA.tirs.map(r => virg(r, 3)).join(" et ") + " : " + tA.tirs.map(nt).join(" et ") + ".",
      "Les deux chargements tirés sont " + duel(tA) + ".",
      "Le #" + (tA.idx[0] + 1) + " est sorti en premier : il gagne et devient parent.",
      "On recommence avec deux nouveaux tirages pour l'autre parent."
    ], faux: 2,
      corr: "Le gagnant est celui qui a la plus grande fitness : " + fP[tA.idx[1]] + " > " + fP[tA.idx[0]] + ", c'est le #" + (tA.gagnant + 1) + ". L'ordre de tirage ne sert qu'à départager une égalité." },
    { titre: "Tournoi " + (jB + 1) + " du cycle 1", lignes: [
      "Population de " + N + " chargements : on coupe la règle de 0 à 1 en " + N + " cases égales.",
      "Premier tirage " + virg(rB, 3) + " : numéro = ⌊" + virg(rB, 3) + " × " + N + "⌋ = ⌊" + virg(rB * N, 3) + "⌋ = " + nB + ", c'est le #" + nB + ".",
      "On fait de même avec le deuxième tirage, " + virg(tB.tirs[1], 3) + ".",
      "Le chargement qui a la plus grande fitness gagne."
    ], faux: 1,
      corr: "Il manque le + 1 : numéro = " + nt(rB) + ", c'est le #" + (nB + 1) + ". Sans le + 1, un tirage sous " + virg(1 / N, 3) + " donnerait le numéro 0, qui n'existe pas, et le #" + N + " ne sortirait jamais." },
    { titre: "Réparation de l'individu #2 tiré au départ", lignes: [
      "Chromosome tiré : " + x2.brut.join("") + ", objets " + br2.map(L).join(", ") + ".",
      "Poids : " + br2.map(i => O[i].p).join(" + ") + " = " + x2.poidsBrut + " kg > " + PB.C + " kg, il faut réparer.",
      "On retire " + L(lourd) + ", l'objet le plus lourd (" + O[lourd].p + " kg).",
      "On vérifie le poids et on recommence tant qu'il dépasse " + PB.C + " kg."
    ], faux: 2,
      corr: "On retire l'objet pris de plus petit rapport utilité/poids : " + br2.map(i => L(i) + " = " + ratio(i)).join(", ") + ". C'est " + L(x2.retires[0]) + ". Il reste " + x2.p + " kg pour une fitness de " + x2.f + "." },
    { titre: "Enfant " + (ie + 1) + " du cycle 1 après mutation", lignes: [
      "Avant mutation : " + e.avantMut.join("") + ".",
      "Tirages sous 0,10 sur les gènes " + e.muts.map(L).join(" et ") + ".",
      "Le gène " + L(m1) + " vaut déjà 1 : la mutation ne le change pas.",
      "On vérifie le poids, puis on calcule la fitness."
    ], faux: 2,
      corr: "Muter, c'est faire basculer le gène : 1 devient 0 et 0 devient 1. " + L(m1) + " passe à 0, l'enfant devient " + e.brut.join("") + " (" + e.poidsBrut + " kg) et sa fitness vaut " + e.f + "." },
    { titre: "Couple " + (k + 1) + " du cycle 1", lignes: [
      "Parents : #" + (cp.i1 + 1) + " et #" + (cp.i2 + 1) + ", gagnants de leurs tournois.",
      "Tirage de croisement : " + virg(cp.rc, 3) + " ≥ 0,8, donc pas de croisement.",
      "Les enfants ne sont donc pas mutés : ce sont des copies exactes des parents.",
      "On réparera ensuite les enfants si besoin."
    ], faux: 2,
      corr: "pc décide seulement du croisement. La mutation s'applique à chaque gène de chaque enfant, qu'il y ait eu croisement ou non : ici l'enfant " + (2 * k + 1) + " mute sur " + c0.enfants[2 * k].muts.map(L).join(" et ") + "." }
  ];

  const rep = CAS.map(() => null);
  function rendre() {
    $("pgListe").innerHTML = CAS.map((c, i) => '<div class="card pg"><p><b>' + (i + 1) + ". " + c.titre + '</b></p><ol class="pg-l">' +
      c.lignes.map((l, j) => '<li><button type="button" data-c="' + i + '" data-l="' + j + '"' + (rep[i] !== null ? " disabled" : "") +
        (rep[i] !== null && j === c.faux ? ' class="bon"' : (rep[i] === j ? ' class="faux"' : "")) + ">" + l + "</button></li>").join("") +
      "</ol>" + (rep[i] !== null ? '<p class="qz-e">' + (rep[i] === c.faux ? "Bien vu. " : "C'est la ligne " + (c.faux + 1) + " qui est fausse. ") + c.corr + "</p>" : "") + "</div>").join("");
    const n = rep.filter(r => r !== null).length, ok = rep.filter((r, i) => r === CAS[i].faux).length;
    $("pgScore").textContent = n ? "Erreurs trouvées : " + ok + " / " + n : "";
    document.querySelectorAll("#pgListe button[data-c]").forEach(b => { b.onclick = () => { rep[+b.dataset.c] = +b.dataset.l; rendre(); }; });
  }
  $("pgReset").onclick = () => { rep.fill(null); rendre(); };
  rendre();
  window.__PIEGES = CAS;
})();
