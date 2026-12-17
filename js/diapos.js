/* Diaporama du mode présentateur : le principe de l'algorithme génétique expliqué en 14 diapos,
   avec le drone comme fil rouge. Chaque diapo a un grand visuel et se dévoile par étapes
   (→ fait avancer l'étape, puis la diapo). Tous les chiffres viennent du moteur (js/ag.js).
   Attributs utilisés dans les diapos :
     data-f="n"  l'élément apparaît à l'étape n
     data-s="n"  l'élément prend la classe « apres » à l'étape n (gène qui bascule, barre qui raccourcit...) */
(function () {
  "use strict";
  if (!window.AG || !window.DONNEES) return;
  const { FIL_ROUGE: PB, REGLAGES: REG } = DONNEES;
  const run = window.__AG_SITE ? window.__AG_SITE.run : AG.executer(PB, REG);
  const G = run.generations, c0 = run.cycles[0], P0 = G[0].pop, M = run.meilleur;
  const ex = AG.exact(PB), gl = AG.glouton(PB), O = PB.objets, C = PB.C, N = P0.length;
  const virg = (x, d) => x.toFixed(d).replace(".", ",");
  const meilleur = P => P.reduce((a, x) => (x.f > a.f ? x : a));
  const b0 = meilleur(P0), b1 = meilleur(G[1].pop), iB0 = P0.indexOf(b0);

  // ---------- Petits morceaux de dessin ----------
  const gene = (v, lab, cl) => '<i class="d-g v' + v + (cl ? " " + cl : "") + '">' + v + (lab ? "<small>" + lab + "</small>" : "") + "</i>";
  // Gène qui bascule de a à b à l'étape s
  const flip = (a, b, s, lab) => '<span class="d-flip" data-s="' + s + '">' + gene(a, lab) + gene(b, lab, "neuf") + "</span>";
  const chrom = (g, o) => {
    o = o || {};
    return '<span class="d-ch">' + g.map((v, i) => {
      const lab = o.lettres ? O[i].id : "";
      const cut = o.cut === i ? '<i class="d-cut"' + (o.cutF ? ' data-f="' + o.cutF + '"' : "") + "></i>" : "";
      if (o.flips && o.flips[i] !== undefined) return cut + flip(v, 1 - v, o.flips[i], lab);
      return cut + gene(v, lab, o.src ? "src" + o.src[i] : "");
    }).join("") + "</span>";
  };
  const ETAPES = ["Population", "Noter", "Tournoi", "Croiser", "Muter", "Recommencer"];
  const suivi = n => '<ol class="d-suivi">' + ETAPES.map((e, i) => '<li class="' + (i + 1 === n ? "ici" : i + 1 < n ? "fait" : "") + '"><b>' + (i + 1) + "</b>" + e + "</li>").join("") + "</ol>";
  const drone = '<svg class="d-drone" viewBox="0 0 240 150" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round">' +
    '<path d="M50 40h140M70 40v18M170 40v18"/><ellipse cx="50" cy="32" rx="34" ry="7"/><ellipse cx="190" cy="32" rx="34" ry="7"/>' +
    '<rect x="70" y="56" width="100" height="28" rx="10"/><path d="M100 84l-8 18M140 84l8 18"/></g>' +
    '<rect class="d-colis" x="84" y="102" width="72" height="40" rx="5"/><text x="120" y="129" text-anchor="middle">16 kg</text></svg>';
  const kg = (p, max) => '<span class="d-jauge' + (p > C ? " lourd" : "") + '" style="--w:' + (100 * p / max) + '%;--c:' + (100 * C / max) + '%"><i></i></span>';

  // ---------- Les diapos ----------
  const D = [];
  const diapo = (id, titre, o) => D.push(Object.assign({ id, titre }, o));

  diapo("titre", "Comprendre un algorithme génétique", {
    classe: "d-titre",
    html: '<p class="d-sur">Sujet 7 · Programmation linéaire avancée · IRA4 ESAIP</p><h1>Comprendre un algorithme génétique</h1>' + drone +
      '<p class="d-phrase">Un drone, 16 kg maximum, 7 objets : lesquels emporter ?</p>' +
      '<p class="d-groupe">Groupe 2 : Maksim Dudarenka, Hugo Maille, Noa Morisseau, Louis Poirier</p>'
  });

  diapo("probleme", "Quoi mettre dans le drone ?", {
    sur: "Le problème", phrase: "Le plus de points possible, sans dépasser " + C + " kg.",
    vis: '<div class="d-objets">' + O.map((o, i) => '<div class="d-obj pop" style="--k:' + i + '"><b>' + o.id + "</b><span>" + o.nom + "</span><small>" + o.p + " kg · " + o.v + " pts</small></div>").join("") + "</div>" +
      '<div class="d-gros"><p data-f="1">2 choix par objet : 2<sup>' + O.length + "</sup> = <b>" + ex.total + "</b> chargements possibles</p>" +
      '<p data-f="2">Avec 60 objets : 2<sup>60</sup> ≈ 10<sup>18</sup>. <b>Impossible de tout tester.</b></p></div>'
  });

  const ab = O.map((_, i) => (i < 2 ? 1 : 0)), fAB = O[0].v + O[1].v, pAB = O[0].p + O[1].p;
  diapo("idee", "Un chargement = un chromosome", {
    sur: "L'idée", phrase: "1 = je prends l'objet, 0 = je le laisse.",
    vis: '<div class="d-centre">' + '<span class="d-ch d-ch-noms">' + O.map(o => "<i>" + o.nom + "</i>").join("") + "</span>" +
      chrom(O.map(() => 0), { lettres: true, flips: { 0: 1, 1: 1 } }) +
      '<span class="d-ch d-ch-info">' + O.map(o => "<i>" + o.p + " kg<br><b>" + o.v + " pts</b></i>").join("") + "</span>" +
      '<p class="d-gros" data-f="1"><code>' + ab.join("") + "</code> = A + B : " + pAB + " kg, " + fAB + " points</p></div>"
  });

  diapo("boucle", "La boucle en 6 étapes", {
    sur: "Le principe", phrase: "On fait évoluer " + N + " chargements, génération après génération.",
    vis: '<ol class="d-boucle">' + ETAPES.map((e, i) => '<li data-f="' + (i + 1) + '"><b>' + (i + 1) + "</b>" + e + "</li>").join("") + "</ol>" +
      '<p class="d-retour" data-f="7">↺ On recommence, jusqu\'à ' + REG.Gmax + " générations ou " + REG.Smax + " générations sans progrès</p>"
  });

  const lourds = P0.filter(x => x.poidsBrut > C).length, maxP = Math.max(...P0.map(x => x.poidsBrut)) + 2;
  diapo("population", "Six sacs au hasard", {
    sur: "Étape 1", etape: 1, phrase: "Pile ou face pour chaque objet.",
    vis: '<div class="d-sacs">' + P0.map((x, i) => '<div class="d-sac pop' + (x.poidsBrut > C ? " lourd" : "") + '" style="--k:' + i + '"><b>#' + (i + 1) + "</b>" + chrom(x.brut) + kg(x.poidsBrut, maxP) + "<span>" + x.poidsBrut + " kg</span></div>").join("") + "</div>",
    fil: lourds + " sacs sur " + N + " sont trop lourds"
  });

  // Réparation : classement des objets par points par kilo (le plus petit part en premier)
  const ordreR = AG.ordreReparation(O), retiresP0 = new Set(P0.flatMap(x => x.retires));
  const rapport = '<div class="d-rapport" data-f="1"><p class="d-rapport-t">Points par kg</p><ol>' + ordreR.map((j, r) =>
    '<li class="' + (retiresP0.has(j) ? "retire" : "") + '" data-s="2"><b>' + O[j].id + "</b><span>" + O[j].v + " pts ÷ " + O[j].p + " kg</span><em>" + virg(O[j].v / O[j].p, 2) + "</em></li>").join("") +
    '</ol><p class="d-rapport-b">↑ retiré en premier</p></div>';
  diapo("noter", "Réparer, puis noter", {
    sur: "Étape 2", etape: 2, phrase: "Trop lourd ? On retire l'objet qui rapporte le moins par kilo.",
    vis: '<div class="d-repar"><div class="d-sacs"><div class="d-sac d-sac-tete"><b></b><span class="d-ch">' + O.map(o => "<i>" + o.id + "</i>").join("") + "</span></div>" + P0.map((x, i) => {
      const fl = {}; x.retires.forEach(j => { fl[j] = 2; });
      return '<div class="d-sac' + (i === iB0 ? " top" : "") + '"><b>#' + (i + 1) + "</b>" + chrom(x.brut, { flips: fl }) +
        '<span class="d-jauge d-anim' + (x.poidsBrut > C ? " lourd" : "") + '" data-s="2" style="--w:' + (100 * x.poidsBrut / maxP) + "%;--w2:" + (100 * x.p / maxP) + "%;--c:" + (100 * C / maxP) + '%"><i></i></span>' +
        '<span class="d-kg">' + (x.retires.length ? '<s data-s="2">' + x.poidsBrut + '</s><em data-f="2">' + x.p + "</em>" : x.p) + " kg</span>" +
        '<span class="d-note" data-f="3">' + x.f + " pts</span></div>";
    }).join("") + "</div>" + rapport + "</div>",
    fil: "Meilleur sac : " + b0.f + " points"
  });

  // Tournoi : le premier duel du cycle 1 sur la bande de 0 à 1
  const t = c0.couples[0].t1, fP = P0.map(x => x.f);
  const gagnants = c0.couples.flatMap(k => [k.t1.gagnant, k.t2.gagnant]), nTop = gagnants.filter(i => i === iB0).length;
  diapo("tournoi", "Le tournoi", {
    sur: "Étape 3", etape: 3, phrase: "On tire deux sacs au hasard : le meilleur des deux devient parent.",
    vis: '<div class="d-bande">' + P0.map((x, i) => '<span class="' + (t.idx.includes(i) ? "tire" + (t.idx.indexOf(i) + 1) : "") + '"><b>#' + (i + 1) + "</b><small>" + x.f + " pts</small></span>").join("") +
      t.tirs.map((r, j) => '<i class="d-tic" data-f="' + (j + 1) + '" style="left:' + (100 * r) + '%"><em>' + virg(r, 3) + "</em></i>").join("") + "</div>" +
      '<div class="d-duel">' + t.idx.map((i, j) => '<div class="d-cand ' + (i === t.gagnant ? "gagne" : "perd") + '" data-f="' + (j + 1) + '" data-s="3"><b>#' + (i + 1) + "</b><span>" + fP[i] + " pts</span></div>" + (j === 0 ? '<span class="d-vs" data-f="2">contre</span>' : "")).join("") +
      '<p class="d-verdict" data-f="3">→ le #' + (t.gagnant + 1) + " devient parent</p></div>",
    finale: 3,
    fil: "Sur les " + gagnants.length + " tournois, le #" + (iB0 + 1) + " (" + b0.f + " pts) gagne " + nTop + " fois"
  });

  // Croisement : le premier couple qui se croise
  const kc = c0.couples.find(k => k.croise) || c0.couples[0], ic = c0.couples.indexOf(kc);
  const pa = P0[kc.i1].g, pb = P0[kc.i2].g, cut = kc.point;
  const e1 = kc.e1, e2 = kc.e2;
  const src1 = pa.map((_, i) => (i < cut ? 1 : 2)), src2 = pa.map((_, i) => (i < cut ? 2 : 1));
  const nCrois = c0.couples.filter(k => k.croise).length;
  diapo("croiser", "Mélanger deux parents", {
    sur: "Étape 4", etape: 4, phrase: "On coupe les deux parents au même endroit et on échange les fins.",
    vis: '<div class="d-crois">' +
      '<p><b>Parent 1</b> <small>#' + (kc.i1 + 1) + "</small></p>" + chrom(pa, { lettres: true, src: pa.map(() => 1), cut, cutF: 1 }) +
      '<p><b>Parent 2</b> <small>#' + (kc.i2 + 1) + "</small></p>" + chrom(pb, { src: pb.map(() => 2), cut, cutF: 1 }) +
      '<p class="d-fleche" data-f="2">↓ échange des fins</p><span data-f="2"></span>' +
      '<p data-f="2"><b>Enfant 1</b></p><span data-f="2">' + chrom(e1, { src: src1, cut }) + "</span>" +
      '<p data-f="2"><b>Enfant 2</b></p><span data-f="2">' + chrom(e2, { src: src2, cut }) + "</span></div>",
    fil: "Couple " + (ic + 1) + " : tirage " + virg(kc.rc, 3) + " < 0,8, on croise (" + nCrois + " couple" + (nCrois > 1 ? "s" : "") + " sur " + c0.couples.length + ")"
  });

  // Mutation : l'enfant qui a le plus de gènes qui basculent
  const em = c0.enfants.reduce((a, x) => (x.muts.length > a.muts.length ? x : a)), iem = c0.enfants.indexOf(em);
  const flm = {}; em.muts.forEach(j => { flm[j] = 2; });
  const nMut = c0.enfants.reduce((n, x) => n + x.muts.length, 0);
  diapo("muter", "Un peu de hasard", {
    sur: "Étape 5", etape: 5, phrase: "Pour chaque gène, 1 chance sur 10 de basculer.",
    vis: '<div class="d-centre"><p class="d-cap">Enfant ' + (iem + 1) + "</p>" + chrom(em.avantMut, { lettres: true, flips: flm }) +
      '<span class="d-ch d-tirages" data-f="1">' + em.tm.map((u, i) => '<i class="' + (em.muts.includes(i) ? "sous" : "") + '">' + virg(u, 2) + "</i>").join("") + "</span>" +
      '<p class="d-gros" data-f="1">tirage &lt; 0,10 → le gène bascule</p>' +
      '<p class="d-gros" data-f="3">' + em.muts.map(i => O[i].id).join(" et ") + " ont basculé" + (em.retires.length ? ", on répare" : "") + " : <b>" + em.f + " points</b></p></div>",
    fil: nMut + " gènes ont basculé sur les " + c0.enfants.length + " enfants"
  });

  const fMax = Math.max(...P0.map(x => x.f), ...G[1].pop.map(x => x.f));
  const barres = (P, f) => '<div class="d-barres"' + (f ? ' data-f="' + f + '"' : "") + ">" + P.map((x, i) => '<span class="' + (x === meilleur(P) ? "top" : "") + '" style="--h:' + (100 * x.f / fMax) + "%;--k:" + i + '"><em>' + x.f + "</em></span>").join("") + "</div>";
  const el = c0.elitisme;
  diapo("generation", "La génération suivante", {
    sur: "Étape 6", etape: 6, phrase: "Les enfants remplacent les parents. On ne perd jamais le meilleur.",
    vis: '<div class="d-gens"><div><p class="d-cap">Génération 0 (parents)</p>' + barres(P0) + '<p class="d-moy">moyenne ' + virg(G[0].moyenne, 2) + "</p></div>" +
      '<p class="d-fleche-h" data-f="1">→</p>' +
      '<div><p class="d-cap" data-f="1">Génération 1 (enfants)</p>' + barres(G[1].pop, 1) + '<p class="d-moy" data-f="1">moyenne ' + virg(G[1].moyenne, 2) + "</p></div></div>" +
      '<p class="d-gros" data-f="2">Meilleur : ' + b0.f + " → <b>" + b1.f + "</b> · moyenne " + virg(G[0].moyenne, 2) + " → <b>" + virg(G[1].moyenne, 2) + "</b></p>",
    fil: el ? "Élitisme : le meilleur parent remplace le pire enfant" : "Un enfant bat déjà tous les parents : pas besoin d'élitisme"
  });

  // Courbe des 20 générations en SVG
  const W = 1000, H = 420, nb = G.length - 1, yMax = 45;
  const X = i => 40 + i / nb * (W - 60), Y = v => 10 + (1 - v / yMax) * (H - 50);
  const ligne = k => G.map((g, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(g[k]).toFixed(1)).join(" ");
  const hor = (v, cl, txt, dy) => '<line class="' + cl + '" x1="40" x2="' + (W - 20) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text class="' + cl + '-t" x="' + (W - 22) + '" y="' + (Y(v) + dy) + '" text-anchor="end">' + txt + "</text>";
  diapo("tourner", "On laisse tourner la boucle", {
    sur: "Le simulateur", phrase: "Le meilleur score monte par paliers, puis se stabilise.",
    vis: '<svg class="d-courbe" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Meilleure fitness et fitness moyenne au fil des générations">' +
      [0, 15, 30, 45].map(v => '<line class="d-grille" x1="40" x2="' + (W - 20) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text class="d-ax" x="30" y="' + (Y(v) + 5) + '" text-anchor="end">' + v + "</text>").join("") +
      G.map((_, i) => (i % 5 ? "" : '<text class="d-ax" x="' + X(i) + '" y="' + (H - 14) + '" text-anchor="middle">' + i + "</text>")).join("") +
      hor(ex.f, "d-opt", "optimum " + ex.f, -10) + hor(gl.f, "d-gl", "glouton " + gl.f, 28) +
      '<path class="d-moyl" pathLength="1" d="' + ligne("moyenne") + '"/><path class="d-best" pathLength="1" d="' + ligne("best") + '"/>' +
      '<g data-f="1"><circle class="d-pt" cx="' + X(M.generation) + '" cy="' + Y(M.f) + '" r="11"/><text class="d-pt-t" x="' + X(M.generation) + '" y="' + (Y(M.f) - 24) + '" text-anchor="middle">' + M.f + " au tour " + M.generation + "</text></g>" +
      '<g data-f="2"><line class="d-stop" x1="' + X(nb) + '" x2="' + X(nb) + '" y1="10" y2="' + (H - 40) + '"/><text class="d-pt-t" x="' + (X(nb) - 12) + '" y="' + (Y(15)) + '" text-anchor="end">arrêt : ' + REG.Smax + " tours sans progrès</text></g></svg>" +
      '<p class="d-leg"><span class="b">meilleur sac</span><span class="m">moyenne</span></p>',
    fil: "Record " + M.f + " points à la génération " + M.generation + ", arrêt à la génération " + nb
  });

  // Les 6 chromosomes : génération 0 face à la dernière génération (la population a convergé)
  const PF = G[nb].pop, cle = x => x.g.join("");
  const freq = {}; PF.forEach(x => { freq[cle(x)] = (freq[cle(x)] || 0) + 1; });
  const dom = Object.keys(freq).reduce((a, k) => (freq[k] > freq[a] ? k : a)), nDom = freq[dom], xDom = PF.find(x => cle(x) === dom);
  const objDom = O.filter((_, i) => xDom.g[i]).map(o => o.id).join(" + ");
  const six = (P, cap, f) => '<div class="d-six"' + (f ? ' data-f="' + f + '"' : "") + '><p class="d-cap">' + cap + '</p><div class="d-six-g"><b></b><span class="d-ch">' + O.map(o => "<i>" + o.id + "</i>").join("") + "</span><b></b>" +
    P.map((x, i) => '<b>#' + (i + 1) + "</b>" + chrom(x.g) + '<span class="d-note' + (x.f === meilleur(P).f ? " top" : "") + '">' + x.f + " pts</span>").join("") + "</div>" +
    '<p class="d-moy">moyenne ' + virg(P.reduce((s, x) => s + x.f, 0) / P.length, 2) + "</p></div>";
  diapo("six", "Et les 6 chromosomes ?", {
    sur: "La population", phrase: "On a suivi un seul sac, mais la boucle fait évoluer les " + N + " ensemble.",
    vis: '<div class="d-gens">' + six(P0, "Génération 0 (au hasard)") + '<p class="d-fleche-h" data-f="1">→</p>' + six(PF, "Génération " + nb + " (à l'arrêt)", 1) + "</div>" +
      '<p class="d-gros" data-f="2">' + (nDom > 1 ? nDom + " sacs sur " + N + " ont le même chromosome <code>" + dom + "</code> (" + objDom + ", " + xDom.f + " points) : la population a convergé."
        : "Les " + N + " sacs sont tous différents.") + "</p>",
    fil: "Moyenne des " + N + " sacs : " + virg(G[0].moyenne, 2) + " → " + virg(G[nb].moyenne, 2) + " points"
  });

  const enPlus = O.map((o, i) => (M.g[i] && !gl.g[i] ? o : null)).filter(Boolean), enMoins = O.map((o, i) => (!M.g[i] && gl.g[i] ? o : null)).filter(Boolean);
  const res = [["Glouton", gl.f, "gl"], ["Algorithme génétique", M.f, "ag"], ["Tout tester (" + ex.total + " sacs)", ex.f, "ex"]];
  diapo("resultat", "A-t-on trouvé le meilleur ?", {
    sur: "Le résultat", phrase: M.f === ex.f ? M.f + " points : le meilleur chargement possible." : M.f + " points, à " + (ex.f - M.f) + " de l'optimum.",
    vis: '<div class="d-res">' + res.map((r, i) => '<div class="pop" style="--k:' + i + '"><span>' + r[0] + '</span><i class="' + r[2] + '" style="--w:' + (100 * r[1] / ex.f) + '%"></i><b>' + r[1] + "</b></div>").join("") + "</div>" +
      '<div class="d-centre" data-f="1"><p class="d-cap">Algorithme génétique</p>' + chrom(M.g, { lettres: true }) + '<p class="d-cap">Glouton</p>' + chrom(gl.g, { lettres: true }) +
      '<p class="d-gros">' + (enPlus.length ? "L'AG prend " + enPlus.map(o => o.id + " (" + o.nom.toLowerCase() + ")").join(" et ") + (enMoins.length ? " au lieu de " + enMoins.map(o => o.id + " (" + o.nom.toLowerCase() + ")").join(" et ") : "") : "") + "</p></div>" +
      '<p class="d-gros d-attention" data-f="2">Mais un algorithme génétique ne <b>prouve</b> jamais qu\'il a trouvé le meilleur.</p>',
    fil: "AG " + M.f + " · glouton " + gl.f + " · optimum " + ex.f
  });

  diapo("fin", "À retenir", {
    sur: "Conclusion", phrase: "Imiter l'évolution pour trouver un très bon chargement, sans tout essayer.",
    vis: '<ol class="d-boucle d-boucle-fin">' + ["Population au hasard", "Noter (réparer)", "Tournoi", "Croiser", "Muter", "Recommencer"].map((e, i) => '<li class="pop" style="--k:' + i + '"><b>' + (i + 1) + "</b>" + e + "</li>").join("") + "</ol>" +
      '<p class="d-questions" data-f="1">Questions ?</p>'
  });

  // ---------- Construction du diaporama ----------
  const deck = document.createElement("div");
  deck.className = "pz-deck";
  deck.setAttribute("role", "region");
  deck.setAttribute("aria-label", "Diaporama");
  deck.innerHTML = D.map((d, i) => '<section class="d-slide ' + (d.classe || "") + '" data-id="' + d.id + '" aria-label="Diapo ' + (i + 1) + " : " + d.titre + '">' + (d.html ||
    '<header class="d-tete"><p class="d-sur">' + d.sur + "</p>" + (d.etape ? suivi(d.etape) : "") + "</header><h2>" + d.titre + '</h2><p class="d-phrase">' + d.phrase + '</p><div class="d-vis">' + d.vis + "</div>" +
    (d.fil ? '<p class="d-fil"><span>Fil rouge</span>' + d.fil + "</p>" : "")) + "</section>").join("");
  document.body.append(deck);
  const slides = [...deck.querySelectorAll(".d-slide")];
  const nbEtapes = slides.map(s => Math.max(0, ...[...s.querySelectorAll("[data-f],[data-s]")].map(e => +(e.dataset.f || e.dataset.s))));

  let cur = -1, pas = 0;
  function montrer(i, p) {
    i = Math.min(D.length - 1, Math.max(0, i));
    p = Math.min(nbEtapes[i], Math.max(0, p));
    const s = slides[i];
    if (i !== cur) {
      slides.forEach((x, j) => x.classList.toggle("on", j === i));
      // relance les animations d'entrée
      s.classList.remove("entre"); void s.offsetWidth; s.classList.add("entre");
    }
    s.querySelectorAll("[data-f]").forEach(e => e.classList.toggle("vu", p >= +e.dataset.f));
    s.querySelectorAll("[data-s]").forEach(e => e.classList.toggle("apres", p >= +e.dataset.s));
    cur = i; pas = p;
  }
  window.__DIAPOS = {
    liste: D.map(d => ({ id: d.id, titre: d.titre })),
    montrer, nbEtapes,
    position: () => ({ i: cur, pas }),
    // → : étape suivante, sinon diapo suivante ; ← : étape précédente, sinon fin de la diapo précédente
    avancer: () => (pas < nbEtapes[cur] ? montrer(cur, pas + 1) : cur < D.length - 1 ? montrer(cur + 1, 0) : null),
    reculer: () => (pas > 0 ? montrer(cur, pas - 1) : cur > 0 ? montrer(cur - 1, nbEtapes[cur - 1]) : null)
  };
})();
