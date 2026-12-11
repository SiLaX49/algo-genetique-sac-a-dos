/* Animation pas à pas d'un couple et quiz d'auto-évaluation.
   Tous les nombres viennent du moteur (js/ag.js) sur le fil rouge : rien n'est écrit en dur. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const { FIL_ROUGE: PB, REGLAGES: REG } = DONNEES;
  const run = window.__AG_SITE.run;
  const c0 = run.cycles[0], P0 = run.generations[0].pop;
  const virg = (x, d) => x.toFixed(d).replace(".", ",");
  const L = i => PB.objets[i].id;
  const n = PB.objets.length;

  // Chromosome animé : o.cut (point), o.m (gènes mutés), o.r (gènes retirés), o.src (provenance 1 ou 2 par gène)
  function chrom(g, o) {
    o = o || {};
    return '<span class="chrom">' + g.map((b, i) => {
      const c = [b ? "u" : "", (o.m || []).includes(i) ? "m" : "", (o.r || []).includes(i) ? "r" : "",
        o.cut === i ? "cut" : "", o.src ? "s" + o.src[i] : ""].join(" ").trim();
      return "<i" + (c ? ' class="' + c + '"' : "") + ">" + b + "</i>";
    }).join("") + "</span>";
  }
  const ligne = (lab, html) => '<div class="an-l"><span class="an-lab">' + lab + "</span>" + html + "</div>";
  const lettres = ids => ids.map(L).join(", ");

  // ---------- Animation ----------
  function etapes(k) {
    const cp = c0.couples[k], e = [c0.enfants[2 * k], c0.enfants[2 * k + 1]];
    const pa = P0[cp.i1].g, pb = P0[cp.i2].g;
    const s1 = pa.map(() => 1), s2 = pa.map(() => 2);
    const src1 = cp.croise ? pa.map((_, i) => (i < cp.point ? 1 : 2)) : s1;
    const src2 = cp.croise ? pa.map((_, i) => (i < cp.point ? 2 : 1)) : s2;
    const E = [];
    const duel = t => t.idx.map(i => "#" + (i + 1) + " (" + P0[i].f + ")").join(" contre ") + " → #" + (t.gagnant + 1);
    E.push({ t: "Les parents", d: "Deux tournois : " + duel(cp.t1) + " ; " + duel(cp.t2) + ". Les parents sont les individus #" + (cp.i1 + 1) + " (fitness " + P0[cp.i1].f + ") et #" + (cp.i2 + 1) + " (fitness " + P0[cp.i2].f + ").",
      h: ligne("Parent 1", chrom(pa, { src: s1 })) + ligne("Parent 2", chrom(pb, { src: s2 })) });
    if (cp.croise) {
      E.push({ t: "On croise ?", d: "Tirage " + virg(cp.rc, 3) + " < 0,8 : oui. Point de coupure = ⌊" + virg(cp.rp, 3) + " × 6⌋ + 1 = " + cp.point + ", donc après le gène " + L(cp.point - 1) + ".",
        h: ligne("Parent 1", chrom(pa, { src: s1, cut: cp.point })) + ligne("Parent 2", chrom(pb, { src: s2, cut: cp.point })) });
      E.push({ t: "Échange des queues", d: "Chaque enfant garde la tête d'un parent (gènes " + L(0) + " à " + L(cp.point - 1) + ") et prend la queue de l'autre (" + L(cp.point) + " à " + L(n - 1) + "). Les couleurs montrent d'où vient chaque gène.",
        h: ligne("Enfant 1", chrom(cp.e1, { src: src1, cut: cp.point })) + ligne("Enfant 2", chrom(cp.e2, { src: src2, cut: cp.point })) });
    } else {
      E.push({ t: "On croise ?", d: "Tirage " + virg(cp.rc, 3) + " ≥ 0,8 : non. Les enfants sont des copies exactes des parents.",
        h: ligne("Enfant 1", chrom(cp.e1, { src: src1 })) + ligne("Enfant 2", chrom(cp.e2, { src: src2 })) });
    }
    const nbMut = e[0].muts.length + e[1].muts.length;
    E.push({ t: "Mutation", d: "Un tirage par gène, mutation si < 0,10. " + (nbMut
      ? e.map((x, j) => x.muts.length ? "Enfant " + (j + 1) + " : " + x.muts.map(i => L(i) + " (" + virg(x.tm[i], 3) + ")").join(", ") + " basculent." : "Enfant " + (j + 1) + " : aucun tirage sous 0,10.").join(" ")
      : "Aucun tirage sous 0,10 : rien ne bouge."),
      h: e.map((x, j) => ligne("Enfant " + (j + 1), chrom(x.brut, { m: x.muts }) + ' <span class="an-p">' + x.poidsBrut + " kg</span>")).join("") });
    const rep = e.filter(x => x.retires.length);
    E.push({ t: "Réparation et fitness", d: (rep.length
      ? e.map((x, j) => x.retires.length ? "Enfant " + (j + 1) + " : " + x.poidsBrut + " kg > 16, on retire " + lettres(x.retires) + " (plus petit rapport utilité/poids parmi les objets pris), il reste " + x.p + " kg." : "").filter(Boolean).join(" ") + " "
      : "Les deux enfants tiennent dans les 16 kg, pas de réparation. ") + "Fitness : " + e[0].f + " et " + e[1].f + ".",
      h: e.map((x, j) => ligne("Enfant " + (j + 1), chrom(x.brut, { r: x.retires }) + ' <span class="an-p">→</span> ' + chrom(x.g) + ' <span class="an-p">' + x.p + " kg, fitness " + x.f + "</span>")).join("") });
    return E;
  }
  let couple = 1, pas = 0, E = etapes(couple);
  function rendreAnim() {
    const s = E[pas];
    $("anEtape").textContent = "Étape " + (pas + 1) + " / " + E.length + " : " + s.t;
    $("anTexte").textContent = s.d;
    $("anVue").innerHTML = s.h;
    if ($("anProg")) $("anProg").style.width = (100 * (pas + 1) / E.length) + "%";
    $("anPrec").disabled = pas === 0;
    $("anSuiv").disabled = pas === E.length - 1;
    document.querySelectorAll("#anCouples button").forEach((b, i) => b.setAttribute("aria-pressed", i === couple ? "true" : "false"));
  }
  $("anCouples").innerHTML = c0.couples.map((k, i) => '<button type="button">Couple ' + (i + 1) + (k.croise ? "" : " (sans croisement)") + "</button>").join("");
  document.querySelectorAll("#anCouples button").forEach((b, i) => { b.onclick = () => { couple = i; pas = 0; E = etapes(i); rendreAnim(); }; });
  $("anPrec").onclick = () => { if (pas > 0) { pas--; rendreAnim(); } };
  $("anSuiv").onclick = () => { if (pas < E.length - 1) { pas++; rendreAnim(); } };
  rendreAnim();

  // ---------- Quiz ----------
  const fP = P0.map(x => x.f), N = P0.length;
  const t1 = c0.couples[0].t1, r1 = t1.tirs[0], n1 = AG.numero(r1, N);
  const tD = c0.couples.flatMap(k => [k.t1, k.t2]).find(t => t.idx[0] !== t.idx[1] && fP[t.idx[0]] < fP[t.idx[1]]);
  const iPire = fP.indexOf(Math.min(...fP)), iMeil = fP.indexOf(Math.max(...fP));
  const cpA = c0.couples[0], cpB = c0.couples.find(k => k.croise);
  const eRep = P0.filter(x => x.retires.length).slice(-1)[0];
  const iRep = P0.indexOf(eRep);
  const objetsPris = eRep.brut.map((b, i) => (b ? i : -1)).filter(i => i >= 0);
  const g1 = run.generations[1];
  const pct = x => virg(x * 100, 1) + " %";
  const melange = (bonne, autres) => { const t = [bonne].concat(autres.filter(a => a !== bonne)); return t; };

  const Q = [
    { q: "Tournoi 1 du cycle 1 : N = " + N + " chargements et le nombre tiré vaut " + virg(r1, 3) + ". Quel chargement sort ?",
      c: melange("#" + (n1 + 1), ["#" + n1, "#" + (n1 + 2), "#" + Math.round(r1 * 10)]), ok: 0,
      e: "Numéro = ⌊r × N⌋ + 1 = ⌊" + virg(r1, 3) + " × " + N + "⌋ + 1 = ⌊" + virg(r1 * N, 3) + "⌋ + 1 = " + n1 + " + 1 = " + (n1 + 1) + ". Sans le + 1, on tomberait sur un numéro 0 pour les petits tirages." },
    { q: "Un tournoi met face à face #" + (tD.idx[0] + 1) + " (fitness " + fP[tD.idx[0]] + ", tiré en premier) et #" + (tD.idx[1] + 1) + " (fitness " + fP[tD.idx[1]] + "). Qui devient parent ?",
      c: ["#" + (tD.idx[1] + 1), "#" + (tD.idx[0] + 1), "Les deux"], ok: 0,
      e: "La plus grande fitness gagne : " + fP[tD.idx[1]] + " > " + fP[tD.idx[0]] + ". L'ordre de tirage ne compte qu'en cas d'égalité, et un tournoi ne donne qu'un seul parent." },
    { q: "Dans un tournoi de taille 2, quelle est la chance que le #" + (iPire + 1) + " (" + fP[iPire] + " points, le pire des " + N + ") devienne parent ?",
      c: ["1 ÷ " + N * N + " ≈ " + pct(1 / (N * N)), "0 %", "1 ÷ " + N + " ≈ " + pct(1 / N), pct(fP[iPire] / fP.reduce((a, x) => a + x, 0))], ok: 0,
      e: "Il perd contre tous les autres : il ne gagne que s'il est tiré deux fois, (1 ÷ " + N + ") × (1 ÷ " + N + ") = 1 ÷ " + N * N + " ≈ " + pct(1 / (N * N)) + ". " + pct(fP[iPire] / fP.reduce((a, x) => a + x, 0)) + " serait sa case de roulette." },
    { q: "Dans un tournoi de taille 2, quelle est la chance que le #" + (iMeil + 1) + " (le meilleur) devienne parent ?",
      c: ["1 − (5 ÷ 6)² = 11 ÷ 36 ≈ 30,6 %", "1 ÷ 6 ≈ 16,7 %", "(1 ÷ 6)² ≈ 2,8 %", "100 %"], ok: 0,
      e: "Il gagne dès qu'il est tiré au moins une fois. Il n'est jamais tiré avec la chance (5 ÷ 6) × (5 ÷ 6) = 25 ÷ 36, donc il gagne avec la chance 1 − 25 ÷ 36 = 11 ÷ 36 ≈ 30,6 %. Au cycle 1, il a gagné " + c0.couples.flatMap(k => [k.t1, k.t2]).filter(t => t.gagnant === iMeil).length + " tournois sur 6." },
    { q: "On passe la taille du tournoi de 2 à 4. Que se passe-t-il ?",
      c: ["Les meilleurs gagnent plus souvent : la population se ressemble plus vite", "Les faibles ont plus de chances", "Rien, seule la note compte"], ok: 0,
      e: "Plus il y a de candidats par tournoi, plus il y a de chances qu'un très bon y soit : la pression de sélection monte. On converge plus vite, mais on risque de perdre la diversité trop tôt." },
    { q: "Couple 1 : le tirage de croisement vaut " + virg(cpA.rc, 3) + " avec pc = 0,8. Que se passe-t-il ?",
      c: cpA.croise ? ["On croise", "Les enfants sont des copies des parents", "On mute tous les gènes"] : ["Les enfants sont des copies des parents", "On croise", "On mute tous les gènes"], ok: 0,
      e: cpA.croise ? "Le tirage est inférieur à 0,8 : on croise." : "Le croisement n'a lieu que si le tirage est strictement inférieur à 0,8. Ici " + virg(cpA.rc, 3) + " ≥ 0,8 : les enfants copient les parents, mais ils passeront quand même par la mutation." },
    { q: "Le tirage du point de coupure vaut " + virg(cpB.rp, 3) + " (7 gènes). Où coupe-t-on ?",
      c: ["Point " + cpB.point + ", après le gène " + L(cpB.point - 1), "Point " + (cpB.point - 1) + ", après le gène " + L(cpB.point - 2), "Point " + Math.round(cpB.rp * 7) + ", après le gène " + L(Math.min(n - 1, Math.round(cpB.rp * 7) - 1))], ok: 0,
      e: "Point = ⌊r × (n − 1)⌋ + 1 = ⌊" + virg(cpB.rp, 3) + " × 6⌋ + 1 = " + Math.floor(cpB.rp * 6) + " + 1 = " + cpB.point + ". La formule donne toujours un point entre 1 et 6, pour que chaque enfant reçoive au moins un gène de chaque parent." },
    { q: "Au départ, le chargement #" + (iRep + 1) + " vaut " + eRep.brut.join("") + " (objets " + lettres(objetsPris) + "), soit " + eRep.poidsBrut + " kg pour 16 kg autorisés. Quel objet la réparation retire-t-elle en premier ?",
      c: melange(L(eRep.retires[0]), objetsPris.map(L).concat(["C"])).slice(0, 4), ok: 0,
      e: "On retire l'objet pris qui a le plus petit rapport utilité/poids : " + objetsPris.map(i => L(i) + " = " + virg(PB.objets[i].v / PB.objets[i].p, 2)).join(", ") + ". C'est " + L(eRep.retires[0]) + ". Il reste " + eRep.p + " kg, fitness " + eRep.f + ". Ce n'est pas forcément le plus lourd." },
    { q: "Fin du cycle 1 : meilleur parent " + run.generations[0].best + ", meilleur enfant " + g1.best + ". Que fait l'élitisme ?",
      c: c0.elitisme ? ["Le meilleur parent remplace le pire enfant", "Rien", "Il remplace le meilleur enfant"] : ["Rien, l'enfant est déjà meilleur", "Le meilleur parent remplace le pire enfant", "Il remplace le meilleur enfant"], ok: 0,
      e: c0.elitisme ? "Le meilleur parent bat tous les enfants, il prend la place du pire." : "L'élitisme n'agit que si le meilleur parent est strictement meilleur que le meilleur enfant. " + g1.best + " > " + run.generations[0].best + " : on garde les six enfants tels quels." },
    { q: "L'algorithme s'arrête parce que la stagnation atteint Smax = 10. Qu'est-ce qu'on peut affirmer ?",
      c: ["Le record n'a pas bougé depuis 10 générations", "La solution trouvée est l'optimum", "Toute la population est identique"], ok: 0,
      e: "Le critère dit seulement qu'on ne progresse plus. Un algorithme génétique ne prouve jamais l'optimalité : pour ça, il faut une méthode exacte (énumération, programmation dynamique, branch and bound)." }
  ];

  const reps = Q.map(() => null);
  function rendreQuiz() {
    $("quiz").innerHTML = Q.map((x, i) => '<div class="card qz" id="qz' + i + '"><p class="qz-q"><b>' + (i + 1) + ".</b> " + x.q + '</p><div class="btns">' +
      x.c.map((c, j) => '<button type="button" data-q="' + i + '" data-c="' + j + '"' + (reps[i] !== null ? " disabled" : "") +
        (reps[i] === j ? ' class="' + (j === x.ok ? "bon" : "faux") + '"' : (reps[i] !== null && j === x.ok ? ' class="bon"' : "")) + ">" + c + "</button>").join("") +
      "</div>" + (reps[i] !== null ? '<p class="qz-e">' + (reps[i] === x.ok ? "Exact. " : "Pas tout à fait. ") + x.e + "</p>" : "") + "</div>").join("");
    const faites = reps.filter(r => r !== null).length, bonnes = reps.filter((r, i) => r === Q[i].ok).length;
    $("quizScore").textContent = faites ? "Score : " + bonnes + " / " + faites + (faites === Q.length ? " (quiz terminé)" : "") : "";
    document.querySelectorAll("#quiz button[data-q]").forEach(b => { b.onclick = () => { reps[+b.dataset.q] = +b.dataset.c; rendreQuiz(); }; });
  }
  // Ordre d'affichage des choix mélangé de façon fixe (même ordre pour tout le monde)
  const tirer = AG.creerTirage(REG.graine);
  Q.forEach(x => {
    const idx = x.c.map((_, j) => j);
    for (let j = idx.length - 1; j > 0; j--) { const k = Math.floor(tirer() * (j + 1)); [idx[j], idx[k]] = [idx[k], idx[j]]; }
    x.ok = idx.indexOf(0); x.c = idx.map(j => x.c[j]);
  });
  $("quizReset").onclick = () => { reps.fill(null); rendreQuiz(); };
  rendreQuiz();
  window.__AG_SITE.quiz = Q;
  window.__AG_SITE.anim = () => ({ couple, pas, E });
})();
