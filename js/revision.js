/* Page « Réviser » : plan de révision, liste à cocher et trois questions d'examen corrigées.
   Les chiffres viennent du moteur (js/ag.js) ; verification/revision.py les recalcule indépendamment. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const H = CALC.versHTML;
  const virg = (x, d) => x.toFixed(d).replace(".", ",");

  // ---------- Liste à cocher (mémorisée dans ce navigateur seulement) ----------
  const CLE = "revision-coches";
  let coches = {};
  try { coches = JSON.parse(localStorage.getItem(CLE) || "{}") || {}; } catch (e) { coches = {}; }
  const boites = [...document.querySelectorAll("#rvListe input[type=checkbox]")];
  const compter = () => { const n = boites.filter(b => b.checked).length; $("rvCompte").textContent = n + " / " + boites.length + " points maîtrisés"; };
  boites.forEach(b => {
    b.checked = !!coches[b.id];
    b.addEventListener("change", () => { coches[b.id] = b.checked; try { localStorage.setItem(CLE, JSON.stringify(coches)); } catch (e) { /* stockage indisponible : on garde l'état à l'écran */ } compter(); });
  });
  compter();

  // ---------- Question 2 : analyser une exécution (fil rouge, graine fixe) ----------
  const { FIL_ROUGE: PB, REGLAGES: REG } = DONNEES;
  const run = AG.executer(PB, REG), G = run.generations, ex = AG.exact(PB);
  $("q2Tab").innerHTML = '<div class="tab"><table><thead><tr><th>Tour t</th>' + G.map(g => "<th>" + g.t + "</th>").join("") + "</tr></thead><tbody>" +
    "<tr><td>Meilleure fitness</td>" + G.map(g => "<td>" + g.best + "</td>").join("") + "</tr>" +
    "<tr><td>Fitness moyenne</td>" + G.map(g => "<td>" + virg(g.moyenne, 2) + "</td>").join("") + "</tr></tbody></table></div>";
  // Stagnation recalculée à partir de la seule colonne « meilleure fitness »
  let record = G[0].best, s = 0;
  const lignes = ["t = 0 : record de départ = " + record + ", s = 0"], sTab = [0];
  for (let t = 1; t < G.length; t++) {
    const b = G[t].best;
    if (b > record) { lignes.push("t = " + t + " : " + b + " > " + record + " → nouveau record " + b + ", s = **0**"); record = b; s = 0; }
    else { lignes.push("t = " + t + " : " + b + " ≤ " + record + " → pas de nouveau record, s = " + s + " + 1 = **" + (s + 1) + "**"); s++; }
    sTab.push(s);
  }
  const tFin = G.length - 1;
  lignes.push("Test au début du tour suivant : t < 30 ? " + tFin + " < 30 vrai ; s < 10 ? " + s + " < 10 faux → **l'algorithme s'arrête à t = " + tFin + "**, par stagnation et non par Gmax");
  const g2 = G[2], g3 = G[3];
  $("q2Co").innerHTML =
    "<h4>(a) Stagnation et arrêt (3 pts)</h4>" + H(lignes) +
    "<p>Le meilleur chargement vu, " + run.meilleur.f + " points, apparaît au tour " + run.meilleur.generation + ". Les dix tours suivants n'ont rien apporté, d'où l'arrêt.</p>" +
    "<h4>(b) La moyenne qui baisse (2 pts)</h4>" +
    H(["Moyenne : " + virg(g2.moyenne, 2) + " au tour 2, " + virg(g3.moyenne, 2) + " au tour 3, soit une baisse de " + virg(g2.moyenne - g3.moyenne, 2) + " points",
      "Ce n'est pas une erreur : l'élitisme protège seulement le **meilleur** individu (ici " + g2.best + " → " + g3.best + ", il ne baisse pas)",
      "Les autres enfants peuvent être moins bons que leurs parents : un croisement peut casser une bonne association d'objets, une mutation peut ajouter un objet qui sera retiré à la réparation, ou enlever un objet utile",
      "Ce hasard est voulu : il garde de la diversité et permet de sortir d'un palier (37, puis 38, 39 et 40)"]) +
    "<h4>(c) Peut-on affirmer que " + run.meilleur.f + " est l'optimum ? (2 pts)</h4>" +
    H(["Non, pas avec l'algorithme génétique seul : c'est une métaheuristique, elle trouve une bonne solution mais ne prouve rien. L'arrêt dit seulement que le record n'a pas bougé depuis 10 tours",
      "Ici on peut le vérifier parce que n = 7 est petit : 2^{7} = " + ex.total + " chargements, dont " + ex.realisables + " pèsent 16 kg ou moins. En les testant tous (ou avec l'outil en ligne, qui fait de la programmation dynamique), le maximum vaut bien " + ex.f,
      "Avec 30 objets : 2^{30} = 1 073 741 824 chargements, déjà plus d'un milliard. Avec 60 objets, 2^{60} ≈ 1,15 × 10^{18} : la force brute devient impossible, d'où l'intérêt d'une métaheuristique"]);

  // ---------- Question 3 : corriger une copie ----------
  const PR = { C: 10, objets: [
    { id: "A", nom: "Gourde", p: 2, v: 6 }, { id: "B", nom: "Pull", p: 3, v: 6 }, { id: "C", nom: "Lampe frontale", p: 1, v: 4 },
    { id: "D", nom: "Tente", p: 5, v: 9 }, { id: "E", nom: "Réchaud", p: 4, v: 5 }] };
  const O = PR.objets, bits = t => t.split("").map(Number);
  const ev1 = AG.evaluer(bits("01011"), PR);
  const F3 = [16, 15, 19, 10], T3 = [0.62, 0.31];
  const tn = CALC.pasTournoi("**Tournoi**", T3, F3, { d: 2 });
  const av = bits("10100"), tm = [0.45, 0.91, 0.07, 0.12, 0.03], ap = av.map((x, i) => (tm[i] < 0.1 ? 1 - x : x)), ev3 = AG.evaluer(ap, PR);
  const fP4 = [16, 15, 19, 10], fE4 = [19, 12, 17, 14];
  $("q3Co").innerHTML =
    "<h4>Erreur 1 : la réparation (2 pts)</h4><p>L'élève a retiré l'objet le plus lourd. La règle du cours retire l'objet de plus petit rapport ρ = v ÷ p.</p>" +
    H([CALC.pasEval("**Calcul juste**", bits("01011"), ev1.retires, O, PR.C)]) +
    "<h4>Erreur 2 : le numéro du tournoi (2 pts)</h4><p>L'élève a oublié le « + 1 » : avec ⌊r × N⌋ seul, les numéros vont de 0 à 3 au lieu de 1 à 4, et tout est décalé d'un rang.</p>" +
    H([tn]) +
    "<h4>Erreur 3 : le sens de la comparaison en mutation (2 pts)</h4><p>Un gène mute quand son tirage est <b>plus petit</b> que p<sub>m</sub> = 0,10, pas plus grand. Avec la règle de l'élève, presque tous les gènes changeraient : ce ne serait plus une mutation rare.</p>" +
    H([CALC.pasMutation("**Calcul juste**", av, tm, O, 0.1, 2, PR.C, ev3.retires)]) +
    "<h4>Erreur 4 : l'élitisme à égalité (1 pt)</h4><p>Le meilleur parent ne remplace un enfant que s'il est <b>strictement</b> meilleur que le meilleur enfant.</p>" +
    H(CALC.pasElitisme(fP4, fE4).concat(["Nouvelle population : " + fE4.join(" ; ") + " (inchangée)"]));

  window.__REVISION = {
    q2: { stagnation: sTab, arret: tFin, meilleur: run.meilleur.f, generation: run.meilleur.generation, total: ex.total, realisables: ex.realisables, exact: ex.f },
    q3: { reparation: ev1.g.join(""), f1: ev1.f, gagnant: tn.gagnant + 1, mute: ap.join(""), f3: ev3.f, elitisme: Math.max(...fP4) > Math.max(...fE4) }
  };
})();
