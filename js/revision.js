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
  // Une génération par ligne : le tableau tient en largeur sur une page A4 portrait, avec une colonne à remplir pour s
  $("q2Tab").innerHTML = '<div class="tab q2-tab"><table><thead><tr><th>Tour t</th><th>Meilleure fitness</th><th>Fitness moyenne</th><th>Stagnation s (à remplir)</th></tr></thead><tbody>' +
    G.map(g => "<tr><td>" + g.t + "</td><td>" + g.best + "</td><td>" + virg(g.moyenne, 2) + '</td><td><span class="trou"></span></td></tr>').join("") + "</tbody></table></div>";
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
      "L'élitisme protège seulement le **meilleur** individu, et lui reste stable : " + g2.best + " au tour 2, " + g3.best + " au tour 3",
      "Les autres enfants peuvent être moins bons que leurs parents : un croisement peut casser une bonne association d'objets, une mutation peut ajouter un objet qui sera retiré à la réparation, ou enlever un objet utile",
      "Ce hasard garde de la diversité dans la population, et c'est lui qui permet de quitter un palier : 37, puis 38, 39 et 40"]) +
    "<h4>(c) Peut-on affirmer que " + run.meilleur.f + " est l'optimum ? (2 pts)</h4>" +
    H(["L'algorithme génétique seul ne permet pas de l'affirmer : une métaheuristique donne une bonne solution sans preuve d'optimalité, et l'arrêt dit seulement que le record n'a pas bougé depuis 10 tours",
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
    "<h4>Erreur 2 : le numéro du tournoi (2 pts)</h4><p>L'élève a oublié le « + 1 ». Avec ⌊r × N⌋ seul, les numéros vont de 0 à 3 au lieu de 1 à 4, donc chaque tirage désigne le chargement d'avant.</p>" +
    H([tn]) +
    "<h4>Erreur 3 : le sens de la comparaison en mutation (2 pts)</h4><p>Un gène mute quand son tirage est <b>plus petit</b> que p<sub>m</sub> = 0,10. Avec la règle de l'élève, un gène changerait neuf fois sur dix.</p>" +
    H([CALC.pasMutation("**Calcul juste**", av, tm, O, 0.1, 2, PR.C, ev3.retires)]) +
    "<h4>Erreur 4 : l'élitisme à égalité (1 pt)</h4><p>Le meilleur parent ne remplace un enfant que s'il est <b>strictement</b> meilleur que le meilleur enfant.</p>" +
    H(CALC.pasElitisme(fP4, fE4).concat(["Nouvelle population : " + fE4.join(" ; ") + " (inchangée)"]));


  // ---------- Question 4 : un sujet tiré au hasard (graine affichée, rejouable) ----------
  // Même règles que le cours : réparation, tournoi de taille 2, croisement à 1 point (p_c = 0,8), mutation p_m = 0,10, élitisme.
  function sujet(graine) {
    const rnd = AG.creerTirage(graine), r2 = () => Math.floor(rnd() * 100) / 100, N = 4, n = O.length;
    let pop;
    do pop = Array.from({ length: N }, () => O.map(() => (rnd() < 0.5 ? 1 : 0)));
    while (pop.some(g => !g.some(Boolean)) || !pop.some(g => AG.evaluer(g, PR).retires.length));
    const tournois = Array.from({ length: N }, () => [r2(), r2()]);
    const croisements = Array.from({ length: N / 2 }, () => [r2(), r2()]);
    const mutations = Array.from({ length: N }, () => O.map(() => r2()));
    const ev = pop.map(g => AG.evaluer(g, PR)), fP = ev.map(x => x.f);
    const gagnants = tournois.map(t => { const a = AG.numero(t[0], N), b = AG.numero(t[1], N); return fP[b] > fP[a] ? b : a; });
    const enfants = [];
    croisements.forEach(([rc, rp], k) => {
      const a = ev[gagnants[2 * k]].g, b = ev[gagnants[2 * k + 1]].g;
      if (rc < 0.8) { const q = Math.floor(rp * (n - 1) + 1e-9) + 1; enfants.push(a.slice(0, q).concat(b.slice(q)), b.slice(0, q).concat(a.slice(q))); }
      else enfants.push(a.slice(), b.slice());
    });
    const finaux = enfants.map((e, j) => AG.evaluer(e.map((x, i) => (mutations[j][i] < 0.1 ? 1 - x : x)), PR)), fE = finaux.map(x => x.f);
    const bp = Math.max(...fP), nouv = fE.slice();
    if (bp > Math.max(...fE)) nouv[fE.indexOf(Math.min(...fE))] = bp;
    return { graine, pop, tournois, croisements, mutations, ev, fP, gagnants, enfants, finaux, fE, nouv };
  }
  const v2 = x => virg(x, 2);
  function afficherSujet(graine) {
    const S = sujet(graine);
    $("q4Num").textContent = graine;
    $("q4En").innerHTML = "<p>Mêmes objets que la question 3, capacité 10 kg, N = 4. Population de départ : " + S.pop.map((g, i) => "#" + (i + 1) + " <code class=\"ch\">" + g.join("") + "</code>").join(" ; ") + ".</p>" +
      "<ul><li>Tournois (numéro = ⌊r × 4⌋ + 1) : " + S.tournois.map((t, j) => "parent " + (j + 1) + " : " + t.map(v2).join(" et ")).join(" ; ") + ".</li>" +
      "<li>Croisement : " + S.croisements.map((c, k) => "couple " + (k + 1) + " : " + v2(c[0]) + " pour croiser, " + v2(c[1]) + " pour couper").join(" ; ") + ".</li>" +
      "<li>Mutation (gènes A à E) : " + S.mutations.map((t, j) => "enfant " + (j + 1) + " : " + t.map(v2).join(" ; ")).join(" ; ") + ".</li></ul>" +
      "<ol><li>Répare et note les 4 chargements.</li><li>Fais les quatre tournois et forme les deux couples.</li><li>Réalise les croisements, sur les chromosomes réparés.</li><li>Applique les mutations, répare si besoin et note chaque enfant.</li><li>Applique l'élitisme, donne la nouvelle population et sa moyenne, puis fais le test de boucle (Gmax = 30, Smax = 10, aucun record avant ce tour).</li></ol>";
    $("q4Co").innerHTML =
      "<h4>1. Réparer et noter</h4>" + H(S.pop.map((g, i) => CALC.pasEval("**Chargement #" + (i + 1) + "**", g, S.ev[i].retires, O, PR.C))) +
      "<h4>2. Tournois</h4>" + H(S.tournois.map((t, j) => CALC.pasTournoi("**Parent " + (j + 1) + "** (couple " + (Math.floor(j / 2) + 1) + ")", t, S.fP, { d: 2 }))) +
      "<h4>3. Croisement</h4>" + H(S.croisements.map(([rc, rp], k) => CALC.pasCroisement("**Couple " + (k + 1) + "** : #" + (S.gagnants[2 * k] + 1) + " × #" + (S.gagnants[2 * k + 1] + 1), S.ev[S.gagnants[2 * k]].g, S.ev[S.gagnants[2 * k + 1]].g, { rc, rp: rc < 0.8 ? rp : null, d: 2 }))) +
      "<h4>4. Mutation, puis réparation</h4>" + H(S.enfants.map((e, j) => CALC.pasMutation("**Enfant " + (j + 1) + "**", e, S.mutations[j], O, 0.1, 2, PR.C, S.finaux[j].retires))) +
      "<h4>5. Nouvelle génération et test de boucle</h4>" + H(CALC.pasElitisme(S.fP, S.fE).concat(["Nouvelle population : " + S.nouv.join(" ; "), "Moyenne avant : f̄ = " + CALC.moyenne(S.fP), "Moyenne après : f̄ = " + CALC.moyenne(S.nouv)],
        CALC.pasArret({ t: 0, s: 0, record: Math.max(...S.fP), best: Math.max(...S.nouv), Gmax: 30, Smax: 10 })));
    const d = $("q4Det"); if (d) d.open = false;
    window.__SUJET = { graine, pop: S.pop.map(g => g.join("")), tournois: S.tournois, croisements: S.croisements, mutations: S.mutations,
      fP: S.fP, parents: S.gagnants.map(i => i + 1), enfants: S.finaux.map(x => x.g.join("")), fE: S.fE, nouv: S.nouv };
  }
  // La graine vit dans le paramètre ?sujet=N, indépendant du fragment de section (#q4, #plan…) que change le sommaire.
  // Les anciens liens #sujet-N restent acceptés et sont convertis.
  const lireGraine = () => {
    const q = /[?&]sujet=(\d{1,4})\b/.exec(location.search), h = /sujet-(\d{1,4})/.exec(location.hash);
    return h ? Number(h[1]) : q ? Number(q[1]) : null;
  };
  const garderGraine = (g, ancre) => history.replaceState(null, "", location.pathname + "?sujet=" + g + (ancre ? "#" + ancre : /sujet-/.test(location.hash) ? "#q4" : location.hash));
  $("q4Nouveau").addEventListener("click", () => {
    const g = 1 + Math.floor(Math.random() * 9999);
    garderGraine(g, "q4"); afficherSujet(g);
  });
  // Précédent / Suivant ou changement de section : on relit la graine de l'adresse et on ne recalcule que si elle a changé
  const synchroniser = () => {
    if (/sujet-/.test(location.hash)) garderGraine(lireGraine());
    const g = lireGraine() ?? 2027;
    if (!window.__SUJET || window.__SUJET.graine !== g) afficherSujet(g);
  };
  window.addEventListener("hashchange", synchroniser);
  window.addEventListener("popstate", synchroniser);
  { const g = lireGraine(); if (g !== null) garderGraine(g); afficherSujet(g ?? 2027); }

  window.__REVISION = {
    q2: { stagnation: sTab, arret: tFin, meilleur: run.meilleur.f, generation: run.meilleur.generation, total: ex.total, realisables: ex.realisables, exact: ex.f },
    q3: { reparation: ev1.g.join(""), f1: ev1.f, gagnant: tn.gagnant + 1, mute: ap.join(""), f3: ev3.f, elitisme: Math.max(...fP4) > Math.max(...fE4) }
  };
})();
