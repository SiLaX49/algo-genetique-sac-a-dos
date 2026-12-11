/* « Le principe en un coup d'œil » : la boucle de l'algorithme génétique dessinée en cercle.
   Chaque étape est animée avec les vrais chiffres du cycle 1 du fil rouge (moteur js/ag.js) :
   la population apparaît, le sac se remplit puis se répare, les tournois désignent les parents, les queues
   de chromosome s'échangent, les gènes mutent, la nouvelle génération remplace l'ancienne. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  if (!$("prBoucle")) return;
  const { FIL_ROUGE: PB, REGLAGES: REG } = DONNEES;
  const run = AG.executer(DONNEES.FIL_ROUGE, DONNEES.REGLAGES), c0 = run.cycles[0], P0 = run.generations[0].pop, G1 = run.generations[1];
  const virg = (x, d) => x.toFixed(d).replace(".", ",");
  const O = PB.objets, L = i => O[i].id, C = PB.C;
  const maxF = Math.max(...P0.map(x => x.f), ...G1.pop.map(x => x.f));
  const COUL = ["var(--accent)", "var(--bleu)", "var(--vert)", "var(--mut)", "var(--accent-2)", "var(--faint)"];
  const reduit = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Minuterie de l'animation en cours (annulée à chaque changement d'étape) ----------
  let minuteurs = [];
  const plus = (ms, fn) => minuteurs.push(setTimeout(fn, reduit ? 0 : ms));
  const annuler = () => { minuteurs.forEach(clearTimeout); minuteurs = []; };
  const q = (sel, r) => (r || $("prVue")).querySelector(sel);
  const qa = (sel, r) => [...(r || $("prVue")).querySelectorAll(sel)];
  const montrer = sel => qa(sel).forEach(e => e.classList.add("on"));
  function compter(el, de, a, dec, ms) {
    if (!el) return;
    if (reduit) { el.textContent = virg(a, dec); return; }
    const t0 = performance.now();
    const pas = t => {
      const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      el.textContent = virg(de + (a - de) * e, dec);
      if (k < 1 && el.isConnected) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  }

  function chrom(g, o) {
    o = o || {};
    return '<span class="chrom">' + g.map((b, i) => {
      const c = [b ? "u" : "", (o.m || []).includes(i) ? "m" : "", o.cut === i ? "cut" : "", o.src ? "s" + o.src[i] : ""].join(" ").trim();
      return '<i data-j="' + i + '" style="--k:' + i + '"' + (c ? ' class="' + c + '"' : "") + ">" + b + "</i>";
    }).join("") + "</span>";
  }
  const barre = () => '<span class="pr-bar"><i></i></span>';

  // ---------- 1. Population : les individus naissent un par un ----------
  const population = {
    duree: 600 + P0.length * 380 + 900,
    html: () => '<p class="pr-cap">Génération 0, tirée au hasard (barre = fitness)</p>' + P0.map((x, i) =>
      '<div class="pr-ligne pr-cache" data-i="' + i + '"><span class="pr-n">#' + (i + 1) + "</span>" + chrom(x.g) + barre() + '<span class="pr-v">0</span></div>').join("") +
      '<p class="pr-res pr-cache" id="prPopRes">Fitness moyenne : ' + virg(run.generations[0].moyenne, 2) + ", meilleur : " + run.generations[0].best + ". C'est le point de départ.</p>",
    anim() {
      qa(".pr-ligne").forEach((l, i) => plus(300 + i * 380, () => {
        l.classList.add("on");
        q(".pr-bar i", l).style.width = (100 * P0[i].f / maxF) + "%";
        compter(q(".pr-v", l), 0, P0[i].f, 0, 700);
      }));
      plus(300 + P0.length * 380 + 300, () => montrer("#prPopRes"));
    }
  };

  // ---------- 2. Évaluation : on charge le sac, il déborde, on le répare ----------
  const xE = P0.find(y => y.retires.length), iE = P0.indexOf(xE);
  const prisE = xE.brut.map((b, j) => (b ? j : -1)).filter(j => j >= 0);
  const echE = Math.max(xE.poidsBrut, C) * 1.1;
  const evaluation = {
    duree: 600 + prisE.length * 650 + 900 + xE.retires.length * 900 + 1600,
    html: () => '<p class="pr-cap">Individu #' + (iE + 1) + " : on charge le drone objet par objet</p>" +
      '<div class="pr-ligne pr-sac">' + chrom(xE.brut) + "</div>" +
      '<div class="pr-poids"><span id="prKg">0 kg</span><span class="pr-jauge" id="prJ"><i></i><b style="left:' + (100 * C / echE) + '%"></b></span></div>' +
      '<p class="pr-fleche pr-cache" id="prTrop">Trop lourd de ' + (xE.poidsBrut - C) + " kg ! On retire l'objet pris de plus petit rapport utilité/poids : " +
      xE.retires.map(j => L(j) + " (" + virg(O[j].v / O[j].p, 2) + ")").join(", ") + ".</p>" +
      '<p class="pr-res pr-cache" id="prFit">Sac réparé : ' + xE.p + " kg. Fitness = " + xE.g.map((b, j) => (b ? O[j].v : null)).filter(v => v !== null).join(" + ") + ' = <b id="prFitV">0</b></p>',
    anim() {
      const kg = $("prKg"), J = $("prJ"), bar = q("i", J);
      qa(".pr-sac i").forEach(i => i.classList.add("eteint"));
      let cumul = 0, t = 500;
      prisE.forEach(j => {
        plus(t, () => {
          cumul += O[j].p;
          q('.pr-sac i[data-j="' + j + '"]').classList.remove("eteint");
          q('.pr-sac i[data-j="' + j + '"]').classList.add("pop");
          bar.style.width = (100 * cumul / echE) + "%";
          kg.textContent = cumul + " kg";
          J.classList.toggle("trop", cumul > C);
        });
        t += 650;
      });
      qa(".pr-sac i").forEach(i => { if (!xE.brut[+i.dataset.j]) plus(t - 300, () => i.classList.remove("eteint")); });
      plus(t + 200, () => montrer("#prTrop"));
      t += 900;
      xE.retires.forEach(j => {
        plus(t, () => {
          const g = q('.pr-sac i[data-j="' + j + '"]');
          g.classList.add("retire");
          cumul -= O[j].p; kg.textContent = cumul + " kg";
          bar.style.width = (100 * cumul / echE) + "%";
          J.classList.toggle("trop", cumul > C);
        });
        t += 900;
      });
      plus(t, () => { montrer("#prFit"); compter($("prFitV"), 0, xE.f, 0, 900); });
    }
  };

  // ---------- 3. Sélection : six tournois de taille 2 ----------
  const tournois = [];
  c0.couples.forEach((k, j) => { tournois.push({ t: k.t1, c: j }); tournois.push({ t: k.t2, c: j }); });
  const PAS_T = 1900, fP = P0.map(x => x.f), N0 = P0.length;
  const iMeil = fP.indexOf(Math.max(...fP)), nMeil = tournois.filter(d => d.t.gagnant === iMeil).length;
  const selection = {
    duree: 400 + tournois.length * PAS_T + 800,
    html() {
      return '<div class="pr-roue"><div class="pr-arene"><div class="pr-duel" id="prDuel"><span class="pr-cand" id="prCa">?</span><span class="pr-vs">contre</span><span class="pr-cand" id="prCb">?</span></div>' +
        '<p class="pr-tirage" id="prTir">Prêt pour les tournois</p></div>' +
        '<div><ul class="pr-leg">' + P0.map((x, i) => '<li data-i="' + i + '"><i style="background:' + COUL[i] + '"></i>#' + (i + 1) + " : " + x.f + ' pts <span class="pr-v" data-v="' + i + '"></span></li>').join("") + "</ul>" +
        '<ol class="pr-couples">' + c0.couples.map((_, j) => '<li data-c="' + j + '">Couple ' + (j + 1) + ' : <span class="a">?</span> × <span class="b">?</span></li>').join("") + "</ol></div></div>" +
        '<p class="pr-res">Numéro tiré = ⌊r × ' + N0 + "⌋ + 1, puis la plus grande fitness gagne. Le #" + (iMeil + 1) + " gagne tous les duels où il est tiré : " + nMeil + " victoires sur " + tournois.length + ".</p>";
    },
    anim() {
      const vic = P0.map(() => 0);
      tournois.forEach((d, k) => {
        const t0 = 400 + k * PAS_T, [ia, ib] = d.t.idx;
        plus(t0, () => {
          qa(".pr-leg li").forEach(e => e.classList.remove("sel", "tire"));
          qa(".pr-cand").forEach(e => { e.classList.remove("gagne", "perd"); e.textContent = "?"; });
          $("prTir").textContent = "Tournoi " + (k + 1) + " / " + tournois.length + " : tirage " + virg(d.t.tirs[0], 3) + "…";
        });
        plus(t0 + 450, () => {
          $("prCa").textContent = "#" + (ia + 1) + " · " + fP[ia]; $("prCa").style.borderColor = COUL[ia];
          q('.pr-leg li[data-i="' + ia + '"]').classList.add("tire");
          $("prTir").textContent = "Tournoi " + (k + 1) + " : " + virg(d.t.tirs[0], 3) + " → #" + (ia + 1) + ", puis " + virg(d.t.tirs[1], 3) + "…";
        });
        plus(t0 + 900, () => {
          $("prCb").textContent = "#" + (ib + 1) + " · " + fP[ib]; $("prCb").style.borderColor = COUL[ib];
          q('.pr-leg li[data-i="' + ib + '"]').classList.add("tire");
        });
        plus(t0 + 1350, () => {
          const g = d.t.gagnant;
          (g === ia ? $("prCa") : $("prCb")).classList.add("gagne");
          if (ia !== ib) (g === ia ? $("prCb") : $("prCa")).classList.add("perd");
          q('.pr-leg li[data-i="' + g + '"]').classList.add("sel");
          vic[g]++; q('.pr-v[data-v="' + g + '"]').textContent = "★".repeat(vic[g]);
          $("prTir").innerHTML = (ia === ib ? "Même chargement deux fois" : Math.max(fP[ia], fP[ib]) + " > " + Math.min(fP[ia], fP[ib])) + " → <b>#" + (g + 1) + "</b> devient parent";
          const s = q('.pr-couples li[data-c="' + d.c + '"] .' + (k % 2 ? "b" : "a"));
          s.textContent = "#" + (g + 1); s.classList.add("pop");
          if (k % 2) q('.pr-couples li[data-c="' + d.c + '"]').classList.add("ok");
        });
      });
    }
  };
  // Couple affiché pour le croisement et la mutation
  const kX = c0.couples.findIndex(x => x.croise), cX = c0.couples[kX];

  // ---------- 4. Croisement : on coupe et les queues changent de chromosome ----------
  const croisement = {
    duree: 4600,
    html: () => '<p class="pr-cap">Couple ' + (kX + 1) + " : parents #" + (cX.i1 + 1) + " et #" + (cX.i2 + 1) + "</p>" +
      '<p class="pr-etape pr-cache" id="prX1">Tirage ' + virg(cX.rc, 3) + " &lt; " + virg(REG.pc, 1) + " : on croise.</p>" +
      '<div class="pr-swap"><div class="pr-ligne" id="prR1"><span class="pr-n">Parent 1</span>' + chrom(P0[cX.i1].g, { src: O.map(() => 1) }) + "</div>" +
      '<div class="pr-ligne" id="prR2"><span class="pr-n">Parent 2</span>' + chrom(P0[cX.i2].g, { src: O.map(() => 2) }) + "</div></div>" +
      '<p class="pr-etape pr-cache" id="prX2">✂ Point de coupure = ⌊' + virg(cX.rp, 3) + " × " + (O.length - 1) + "⌋ + 1 = " + cX.point + ", après le gène " + L(cX.point - 1) + ".</p>" +
      '<p class="pr-res pr-cache" id="prX3"><span class="pr-pastille s1"></span>vient du parent 1 <span class="pr-pastille s2"></span>vient du parent 2. Chaque enfant garde la tête d\'un parent et prend la queue de l\'autre.</p>',
    anim() {
      plus(300, () => montrer("#prX1"));
      plus(1100, () => {
        montrer("#prX2");
        ["prR1", "prR2"].forEach(id => q('i[data-j="' + cX.point + '"]', $(id)).classList.add("cut", "coupe"));
      });
      plus(2100, () => {
        const r1 = $("prR1"), r2 = $("prR2"), dy = r2.offsetTop - r1.offsetTop;
        qa("i", r1).forEach(g => { if (+g.dataset.j >= cX.point) { g.classList.add("vole"); g.style.transform = "translateY(" + dy + "px)"; } });
        qa("i", r2).forEach(g => { if (+g.dataset.j >= cX.point) { g.classList.add("vole"); g.style.transform = "translateY(" + -dy + "px)"; } });
      });
      plus(3100, () => {
        const s1 = O.map((_, j) => (j < cX.point ? 1 : 2)), s2 = O.map((_, j) => (j < cX.point ? 2 : 1));
        $("prR1").innerHTML = '<span class="pr-n">Enfant 1</span>' + chrom(cX.e1, { src: s1, cut: cX.point });
        $("prR2").innerHTML = '<span class="pr-n">Enfant 2</span>' + chrom(cX.e2, { src: s2, cut: cX.point });
        $("prR1").classList.add("ne"); $("prR2").classList.add("ne");
        montrer("#prX3");
      });
    }
  };

  // ---------- 5. Mutation : un dé par gène, certains basculent ----------
  const eM = c0.enfants.find(x => x.muts.length), iM = c0.enfants.indexOf(eM);
  const PAS_MUT = 520;
  const mutation = {
    duree: 400 + O.length * PAS_MUT + 1800,
    html() {
      const cel = (b, j) => '<span class="pr-c' + (b ? " u" : "") + '" data-j="' + j + '">' + b + "</span>";
      return '<p class="pr-cap">Enfant ' + (iM + 1) + " : un tirage par gène, bascule si &lt; " + virg(REG.pm, 2) + "</p>" +
        '<div class="pr-grille" style="grid-template-columns:auto repeat(' + O.length + ',minmax(2.3em,1fr))">' +
        '<span class="pr-n"></span>' + O.map((_, j) => '<span class="pr-h">' + L(j) + "</span>").join("") +
        '<span class="pr-n">Avant</span>' + eM.avantMut.map(cel).join("") +
        '<span class="pr-n">Tirage</span>' + eM.tm.map((_, j) => '<span class="pr-r" data-j="' + j + '">·</span>').join("") +
        '<span class="pr-n">Après</span><span class="pr-apres" style="display:contents">' + eM.avantMut.map(cel).join("") + "</span></div>" +
        '<p class="pr-res pr-cache" id="prMutRes">' + eM.muts.map(L).join(" et ") + " ont tiré moins de " + virg(REG.pm, 2) + " : ils basculent. L'enfant pèse alors " + eM.poidsBrut + " kg" +
        (eM.retires.length ? ", trop lourd : il repasse par la réparation (on retire " + eM.retires.map(L).join(", ") + "), fitness " + eM.f + "." : ", fitness " + eM.f + ".") + "</p>";
    },
    anim() {
      eM.tm.forEach((r, j) => {
        const t = 400 + j * PAS_MUT, cell = q('.pr-r[data-j="' + j + '"]');
        plus(t, () => { cell.classList.add("roule"); });
        for (let f = 1; f <= 5; f++) plus(t + f * 60, () => { cell.textContent = virg(((r * 997 + f * 0.37) % 1), 2); });
        plus(t + 360, () => {
          cell.classList.remove("roule");
          cell.textContent = virg(r, 2);
          if (r < REG.pm) {
            cell.classList.add("oui");
            const a = q('.pr-apres .pr-c[data-j="' + j + '"]');
            a.classList.add("flip");
            plus(170, () => { a.textContent = eM.brut[j]; a.classList.toggle("u", !!eM.brut[j]); a.classList.add("m"); });
          }
        });
      });
      plus(400 + O.length * PAS_MUT + 300, () => montrer("#prMutRes"));
    }
  };

  // ---------- 6. Nouvelle génération : remplacement, puis on reboucle jusqu'à l'arrêt ----------
  const gens = run.generations, nG = gens.length - 1, opt = AG.exact(PB).f;
  const remplacement = {
    duree: 400 + G1.pop.length * 300 + 3600 + 2600,
    html() {
      const W = 300, H = 90, x = t => 4 + t / nG * (W - 40), y = v => H - 14 - (v - 20) / 25 * (H - 22);
      const ligne = gens.map((g, t) => (t ? "L" : "M") + x(t).toFixed(1) + " " + y(g.best).toFixed(1)).join(" ");
      const col = (pop, cl, tit) => '<div class="pr-col ' + cl + '"><span>' + tit + "</span>" + pop.map(z => '<div class="pr-mini">' + chrom(z.g) + "<b>" + z.f + "</b></div>").join("") + "</div>";
      return '<div class="pr-gens">' + col(P0, "parents", "Parents, gén. 0") + '<div class="pr-vs">→</div>' + col(G1.pop, "enfants", "Enfants, gén. 1") + "</div>" +
        '<p class="pr-res pr-cache" id="prRem1">' + (c0.elitisme ? "Le meilleur parent bat tous les enfants : il remplace le pire." : "Meilleur enfant " + G1.best + " &gt; meilleur parent " + gens[0].best + " : l'élitisme n'a rien à faire.") +
        " Fitness moyenne : " + virg(gens[0].moyenne, 2) + ' → <b id="prMoy">' + virg(gens[0].moyenne, 2) + "</b></p>" +
        '<div class="pr-cache" id="prRem2"><p class="pr-cap">Et on recommence, génération après génération</p>' +
        '<svg class="pr-spark" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Meilleure fitness par génération jusqu\'à l\'arrêt"><line class="opt" x1="4" x2="' + (W - 36) + '" y1="' + y(opt) + '" y2="' + y(opt) + '"/>' +
        '<path id="prSpark" d="' + ligne + '"/><text x="' + (W - 32) + '" y="' + (y(opt) + 4) + '">' + opt + '</text><text class="ax" x="4" y="' + (H - 1) + '">t = 0</text><text class="ax" x="' + (x(nG) - 28) + '" y="' + (H - 1) + '">t = ' + nG + "</text>" +
        '<circle id="prSparkPt" cx="' + x(run.meilleur.generation) + '" cy="' + y(run.meilleur.f) + '" r="3.5"/></svg>' +
        '<p class="pr-res">Le record atteint ' + run.meilleur.f + " (l'optimum, trait vert) à la génération " + run.meilleur.generation + ". Après " + REG.Smax + " générations sans nouveau record, la stagnation arrête l'algorithme à t = " + nG + ".</p></div>";
    },
    anim() {
      qa(".enfants .pr-mini").forEach((m, i) => plus(400 + i * 300, () => m.classList.add("on")));
      const t = 400 + G1.pop.length * 300;
      plus(t, () => { q(".parents").classList.add("out"); $("prGen").textContent = "1"; $("prGen").classList.add("pop"); });
      plus(t + 400, () => { montrer("#prRem1"); compter($("prMoy"), gens[0].moyenne, G1.moyenne, 2, 900); });
      plus(t + 1600, () => {
        montrer("#prRem2");
        const p = $("prSpark"), lg = p.getTotalLength ? p.getTotalLength() : 600;
        p.style.strokeDasharray = lg; p.style.strokeDashoffset = lg;
        p.getBoundingClientRect();
        p.style.transition = reduit ? "none" : "stroke-dashoffset 2.6s ease-in-out";
        p.style.strokeDashoffset = 0;
        for (let g = 1; g <= nG; g++) plus(g * (2600 / nG), () => { $("prGen").textContent = g; });
        plus(2600 * run.meilleur.generation / nG, () => $("prSparkPt").classList.add("on"));
      });
    }
  };

  const ICONES = [
    '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="4" rx="1.5"/><rect x="3" y="10" width="18" height="4" rx="1.5"/><rect x="3" y="16" width="18" height="4" rx="1.5"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M12 3v18M5 21h14M4 7h16M7 7l-3 7a3 3 0 0 0 6 0L7 7zM17 7l-3 7a3 3 0 0 0 6 0l-3-7z"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3v9l6.4 6.4M12 12L4.2 16.5"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M3 6h5l8 12h5M3 18h5l8-12h5M18 3l3 3-3 3M18 15l3 3-3 3"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/></svg>'
  ];
  const ETAPES = [
    { t: "Population", bio: "Une tribu d'individus, chacun avec son ADN.", vue: population,
      d: "On tire " + REG.N + " chargements au hasard. Chacun est un chromosome de " + O.length + " gènes : 1 = l'objet monte dans le drone, 0 = il reste au sol." },
    { t: "Évaluation", bio: "La nature juge qui est le plus adapté.", vue: evaluation,
      d: "On pèse chaque sac. S'il dépasse " + C + " kg, on le répare en retirant des objets. Sa fitness est alors l'utilité totale du sac : plus elle est haute, meilleur est le chargement." },
    { t: "Sélection", bio: "Les plus adaptés ont plus de chances de se reproduire.", vue: selection,
      d: "Tournoi : pour chaque parent, on tire deux individus au hasard et celui qui a la meilleure fitness gagne. Les bons gagnent presque tous leurs duels, les faibles gardent une petite chance s'ils tombent contre plus faible qu'eux." },
    { t: "Croisement", bio: "Deux parents mélangent leur ADN pour faire deux enfants.", vue: croisement,
      d: "On coupe les deux parents au même endroit et on échange les morceaux de droite. Les enfants héritent d'une partie des bons choix de chacun." },
    { t: "Mutation", bio: "Une petite erreur de copie, parfois géniale.", vue: mutation,
      d: "Chaque gène des enfants a " + virg(REG.pm * 100, 0) + " % de chances de basculer (0 ↔ 1). Ça ramène des objets que toute la population avait oubliés." },
    { t: "Nouvelle génération", bio: "Les enfants prennent la place des parents.", vue: remplacement,
      d: "Les enfants remplacent les parents, en gardant toujours le meilleur grâce à l'élitisme. Puis on reboucle tant que t < " + REG.Gmax + " et que le record bouge encore." }
  ];

  // ---------- Boucle circulaire ----------
  const n = ETAPES.length, ang = i => (i / n) * 360;
  const pos = i => { const a = ang(i) * Math.PI / 180; return [50 + 41 * Math.sin(a), 50 - 41 * Math.cos(a)]; };
  let fleches = "";
  for (let i = 0; i < n; i++) {
    const a0 = (ang(i) + 16) * Math.PI / 180, a1 = (ang(i + 1) - 16) * Math.PI / 180, r = 41;
    const p = a => [(50 + r * Math.sin(a)).toFixed(2), (50 - r * Math.cos(a)).toFixed(2)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    fleches += '<path data-i="' + i + '" d="M' + x0 + " " + y0 + " A" + r + " " + r + " 0 0 1 " + x1 + " " + y1 + '" marker-end="url(#prPointe)"/>';
  }
  $("prBoucle").innerHTML =
    '<svg class="pr-anneau" viewBox="0 0 100 100" aria-hidden="true"><defs><marker id="prPointe" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"/></marker></defs>' +
    '<g class="pr-fl">' + fleches + '</g><g class="pr-curseur" id="prCurseur"><circle cx="50" cy="9" r="2.2"/></g></svg>' +
    '<div class="pr-centre"><span>Génération</span><b id="prGen">0</b><small>tant que t &lt; ' + REG.Gmax + "<br>et stagnation &lt; " + REG.Smax + "</small></div>" +
    ETAPES.map((e, i) => { const [x, y] = pos(i); return '<button type="button" class="pr-noeud" data-i="' + i + '" style="left:' + x + "%;top:" + y + '%" aria-pressed="false"><span class="pr-ic" aria-hidden="true">' + ICONES[i] + "</span><span>" + e.t + "</span></button>"; }).join("");

  let cur = 0, tour = 0, lecture = false, suivant = null;
  function rendre() {
    annuler(); clearTimeout(suivant);
    const e = ETAPES[cur];
    document.querySelectorAll("#prBoucle .pr-noeud").forEach((b, i) => {
      b.setAttribute("aria-pressed", i === cur ? "true" : "false");
      b.classList.toggle("fait", i < cur);
    });
    document.querySelectorAll("#prBoucle .pr-fl path").forEach((p, i) => p.classList.toggle("fait", i < cur));
    $("prCurseur").style.transform = "rotate(" + (ang(cur) + tour * 360) + "deg)";
    $("prGen").textContent = "0"; $("prGen").classList.remove("pop");
    $("prNum").textContent = "Étape " + (cur + 1) + " / " + n;
    $("prTitre").textContent = e.t;
    $("prBio").textContent = e.bio;
    $("prTexte").textContent = e.d;
    const v = $("prVue");
    v.innerHTML = e.vue.html();
    v.classList.remove("entre"); void v.offsetWidth; v.classList.add("entre");
    $("prPrec").disabled = cur === 0;
    $("prBarre").style.transition = "none"; $("prBarre").style.width = "0";
    void $("prBarre").offsetWidth;
    $("prBarre").style.transition = reduit ? "none" : "width " + e.vue.duree + "ms linear";
    $("prBarre").style.width = "100%";
    e.vue.anim();
    if (lecture) suivant = setTimeout(() => aller(cur + 1), e.vue.duree + 1800);
  }
  function aller(i) {
    if (i >= n) { i = 0; tour++; }
    cur = Math.max(0, i); rendre();
  }
  // Lecture : démarre tout de suite en rejouant l'étape affichée, puis enchaîne les étapes.
  // Pause : l'animation en cours se termine, mais on ne passe plus à l'étape suivante.
  function lire(on) {
    lecture = on;
    $("prAuto").textContent = on ? "❚❚ Pause" : "▶ Lecture";
    $("prAuto").setAttribute("aria-pressed", on ? "true" : "false");
    $("prAuto").classList.toggle("p", !on);
    clearTimeout(suivant);
    if (on) rendre();
  }
  // Clic sur une étape ou sur précédent / suivant : on y va, en gardant la lecture si elle tourne
  document.querySelectorAll("#prBoucle .pr-noeud").forEach(b => { b.onclick = () => aller(+b.dataset.i); });
  $("prPrec").onclick = () => { if (cur > 0) aller(cur - 1); };
  $("prSuiv").onclick = () => aller(cur + 1);
  $("prRejouer").onclick = () => rendre();
  $("prAuto").onclick = () => lire(!lecture);
  document.addEventListener("keydown", e => {
    if (e.target.closest("input, select, textarea")) return;
    if (e.key === " " && !e.target.closest("button")) { e.preventDefault(); lire(!lecture); }
    else if (e.key === "ArrowRight") aller(cur + 1);
    else if (e.key === "ArrowLeft" && cur > 0) aller(cur - 1);
  });

  // La page est faite pour ça : la lecture démarre dès l'ouverture (sauf animations réduites)
  if (reduit) { lire(false); rendre(); } else lire(true);
  window.__PRINCIPE = { etapes: ETAPES, cur: () => cur, lecture: () => lecture, run };
})();
