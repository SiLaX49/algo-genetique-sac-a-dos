/* Auto-correction de l'exercice : l'étudiant saisit ses résultats, le moteur les compare.
   Réponses attendues tirées de js/ag.js (exercice, graine fixe) : rien n'est écrit en dur. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const { EXERCICE: EX, REGLAGES_EXERCICE: REGX } = DONNEES;
  const rx = AG.executer(EX, REGX), cx = rx.cycles[0], P0 = rx.generations[0].pop, P1 = cx.suivante;
  const n = EX.objets.length;

  const ligne = (q, i, champs) => "<tr><td>#" + (i + 1) + "</td>" + champs.map(c =>
    '<td><input type="text" inputmode="numeric" autocomplete="off" data-q="' + q + '" data-i="' + i + '" data-k="' + c.k + '" maxlength="' + c.max + '" aria-label="' + c.lab + " de l'individu " + (i + 1) + '" placeholder="' + c.ph + '"></td>').join("") +
    '<td class="ac-r" data-r="' + q + i + '"></td></tr>';
  const champsQ1 = [{ k: "f", max: 3, lab: "Fitness", ph: "f" }];
  const champsQ6 = [{ k: "g", max: n, lab: "Chromosome", ph: "0".repeat(n) }, { k: "f", max: 3, lab: "Fitness", ph: "f" }];
  $("acForm").innerHTML =
    '<p class="panel-title">Question 1 : fitness après réparation</p><div class="tab"><table><thead><tr><th>#</th><th>Fitness</th><th></th></tr></thead><tbody>' +
    P0.map((_, i) => ligne(1, i, champsQ1)).join("") + "</tbody></table></div>" +
    '<p class="panel-title">Question 6 : nouvelle population, dans l\'ordre des enfants</p><div class="tab"><table><thead><tr><th>#</th><th>Chromosome</th><th>Fitness</th><th></th></tr></thead><tbody>' +
    P1.map((_, i) => ligne(6, i, champsQ6)).join("") + "</tbody></table></div>";

  function lire(q, i, k) {
    const e = document.querySelector('#acForm input[data-q="' + q + '"][data-i="' + i + '"][data-k="' + k + '"]');
    return e ? e.value.replace(/\s/g, "") : "";
  }
  function indice(q, i) {
    if (q === 1) {
      const x = P0[i];
      return x.retires.length ? "As-tu réparé ? Le chromosome tiré pèse " + x.poidsBrut + " kg pour " + EX.C + " kg autorisés." : "Additionne les utilités des objets pris.";
    }
    const k = Math.floor(i / 2), c = cx.couples[k];
    if (cx.elitisme && cx.elitisme.remplace === i) return "Regarde l'élitisme : cette place change de titulaire.";
    if (cx.enfants[i].muts.length) return "Une mutation touche cet enfant : relis ses tirages.";
    return c.croise ? "Couple " + (k + 1) + " : vérifie le point de coupure." : "Couple " + (k + 1) + " : y a-t-il eu croisement ?";
  }
  function corriger() {
    let ok = 0, tot = 0, vides = 0;
    P0.forEach((x, i) => {
      const v = lire(1, i, "f"), bon = v === String(x.f);
      if (v !== "") { tot++; if (bon) ok++; } vides += v === "" ? 1 : 0;
      $("acForm").querySelector('[data-r="1' + i + '"]').innerHTML = v === "" ? "" : bon ? '<span class="ac-ok">juste</span>' : '<span class="ac-ko">faux</span> <small>' + indice(1, i) + "</small>";
    });
    P1.forEach((x, i) => {
      const g = lire(6, i, "g"), f = lire(6, i, "f"), bonG = g === x.g.join(""), bonF = f === String(x.f);
      if (g !== "") { tot++; if (bonG) ok++; } if (f !== "") { tot++; if (bonF) ok++; } vides += (g === "") + (f === "");
      $("acForm").querySelector('[data-r="6' + i + '"]').innerHTML = g === "" && f === "" ? "" : bonG && bonF ? '<span class="ac-ok">juste</span>' :
        '<span class="ac-ko">' + (!bonG ? (g === "" ? "chromosome à remplir" : "chromosome faux") : (f === "" ? "fitness à remplir" : "fitness fausse")) + "</span> <small>" + indice(6, i) + "</small>";
    });
    $("acScore").textContent = !tot ? "Remplis au moins une case." : ok + " / " + tot + " réponses justes" + (vides ? " (" + vides + " case" + (vides > 1 ? "s" : "") + " vide" + (vides > 1 ? "s" : "") + ")" : "") + (ok === tot && !vides ? ". Le cycle est bon, tu peux comparer avec la correction détaillée." : ".");
  }
  $("acVerif").onclick = corriger;
  $("acVider").onclick = () => { document.querySelectorAll("#acForm input").forEach(e => { e.value = ""; }); document.querySelectorAll("#acForm .ac-r").forEach(e => { e.innerHTML = ""; }); $("acScore").textContent = ""; };
  window.__AUTOCORR = { P0, P1 };
})();
