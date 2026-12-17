/* Mode présentateur du cours : pour projeter le parcours en classe.
   Touche P (ou le bouton de la barre du haut, ou index.html?presentateur) pour l'ouvrir.
   Texte agrandi, barre du haut masquée, navigation au clavier ou à la télécommande,
   chrono, écran noir, et une fenêtre de notes (presentateur.html) synchronisée par
   BroadcastChannel. Aucun calcul du cours ici. */
(function () {
  "use strict";
  const d = document.documentElement;
  const P = window.__PAGES;
  if (!P || !P.liste) return;
  const liste = P.liste;
  const CLE = "presentateur";
  const canal = "BroadcastChannel" in window ? new BroadcastChannel("sac-a-dos-presentateur") : null;

  let etat = { on: false, debut: 0 };
  try { etat = Object.assign(etat, JSON.parse(sessionStorage.getItem(CLE) || "{}")); } catch (e) { /* stockage indisponible */ }
  if (/[?&]presentateur\b/.test(location.search)) etat.on = true;
  const sauver = () => { try { sessionStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* stockage indisponible */ } };

  // ---------- Interface : barre de commandes, écran noir, aide ----------
  const barre = document.createElement("div");
  barre.className = "pz-barre";
  barre.setAttribute("role", "toolbar");
  barre.setAttribute("aria-label", "Mode présentateur");
  barre.innerHTML =
    '<button type="button" data-a="prec" aria-label="Page précédente" title="Page précédente (←)">←</button>' +
    '<span class="pz-pos" aria-live="polite"><b></b><span class="pz-titre"></span></span>' +
    '<button type="button" data-a="suiv" aria-label="Page suivante" title="Page suivante (→)">→</button>' +
    '<button type="button" class="pz-chrono" data-a="chrono" title="Temps écoulé, cliquer pour remettre à zéro (T)">00:00</button>' +
    '<button type="button" data-a="notes" title="Ouvrir les notes dans une autre fenêtre (N)">Notes</button>' +
    '<button type="button" data-a="plein" title="Plein écran (F)">Plein écran</button>' +
    '<button type="button" data-a="noir" title="Écran noir (B)">Écran noir</button>' +
    '<button type="button" data-a="aide" aria-label="Raccourcis clavier" title="Raccourcis clavier (?)">?</button>' +
    '<button type="button" data-a="quitter" title="Quitter le mode présentateur (P)">Quitter</button>';
  const noir = document.createElement("div");
  noir.className = "pz-noir";
  noir.hidden = true;
  noir.title = "Cliquer ou appuyer sur B pour revenir";
  const aide = document.createElement("div");
  aide.className = "pz-aide";
  aide.hidden = true;
  aide.setAttribute("role", "dialog");
  aide.setAttribute("aria-label", "Raccourcis du mode présentateur");
  aide.innerHTML = '<div class="pz-aide-c"><h2>Raccourcis</h2><dl>' +
    "<dt><kbd>→</kbd> <kbd>←</kbd></dt><dd>page suivante, page précédente</dd>" +
    "<dt><kbd>Espace</kbd> <kbd>Page ↓</kbd> <kbd>Page ↑</kbd></dt><dd>défiler, puis changer de page</dd>" +
    "<dt><kbd>Début</kbd> <kbd>Fin</kbd></dt><dd>accueil, dernière page</dd>" +
    "<dt><kbd>F</kbd></dt><dd>plein écran</dd>" +
    "<dt><kbd>B</kbd> ou <kbd>.</kbd></dt><dd>écran noir</dd>" +
    "<dt><kbd>N</kbd></dt><dd>notes</dd>" +
    "<dt><kbd>T</kbd></dt><dd>chrono à zéro</dd>" +
    "<dt><kbd>P</kbd> ou <kbd>Échap</kbd></dt><dd>quitter</dd>" +
    '</dl><button type="button" class="btn p" data-a="aide">Fermer</button></div>';
  document.body.append(barre, noir, aide);
  const $a = a => barre.querySelector('[data-a="' + a + '"]');

  // Bouton d'entrée dans la barre du haut
  document.querySelectorAll("[data-presentateur-toggle]").forEach(b => b.addEventListener("click", () => basculer(true)));

  // ---------- Navigation ----------
  const index = () => Math.max(0, liste.findIndex(x => x.id === P.courante()));
  function aller(i) {
    i = Math.min(liste.length - 1, Math.max(0, i));
    const id = liste[i].id;
    if (location.hash.slice(1) === id) P.afficher(); else location.hash = id;
  }
  const suivante = () => aller(index() + 1);
  const precedente = () => aller(index() - 1);
  // Télécommande : Page ↓ fait défiler la page, et ne passe à la suivante qu'en bas de page
  // (en remontant, on arrive en bas de la page précédente). Des appuis rapprochés s'additionnent.
  let visee = null, viseeT = 0, finDePage = false;
  function defiler(sens) {
    const h = window.innerHeight, max = d.scrollHeight - h;
    const y = visee !== null && Date.now() - viseeT < 700 ? visee : window.scrollY;
    if (sens > 0 ? y >= max - 4 : y <= 4) {
      visee = null;
      if (sens > 0) return suivante();
      finDePage = true;
      return precedente();
    }
    visee = Math.min(max, Math.max(0, y + sens * h * 0.8)); viseeT = Date.now();
    window.scrollTo({ top: visee, behavior: "smooth" });
  }

  // ---------- Chrono ----------
  const mmss = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
  let tic = null;
  function chrono() { $a("chrono").textContent = mmss(Date.now() - etat.debut); }
  function remettreChrono() { etat.debut = Date.now(); sauver(); chrono(); diffuser(); }

  // ---------- Plein écran, écran noir, aide ----------
  function pleinEcran() {
    if (document.fullscreenElement) { if (document.exitFullscreen) document.exitFullscreen(); }
    else if (d.requestFullscreen) d.requestFullscreen().catch(() => { /* refusé par le navigateur */ });
  }
  document.addEventListener("fullscreenchange", () => { $a("plein").textContent = document.fullscreenElement ? "Quitter le plein écran" : "Plein écran"; });
  function ecranNoir(v) { noir.hidden = v === undefined ? !noir.hidden : !v; }
  function basculerAide(v) {
    aide.hidden = v === undefined ? !aide.hidden : !v;
    if (!aide.hidden) aide.querySelector("button").focus();
  }
  noir.addEventListener("click", () => ecranNoir(false));
  aide.addEventListener("click", e => { if (e.target === aide) basculerAide(false); });

  // ---------- Fenêtre de notes ----------
  let fen = null;
  function ouvrirNotes() {
    fen = window.open("presentateur.html", "sac-a-dos-notes", "width=980,height=720");
    if (fen) fen.focus();
  }
  function diffuser() {
    if (!canal) return;
    canal.postMessage({ type: "etat", on: etat.on, debut: etat.debut, index: index(), liste: liste });
  }
  if (canal) canal.onmessage = e => {
    const m = e.data || {};
    if (m.type === "demande") return diffuser();
    if (m.type !== "cmd") return;
    if (!etat.on && m.cmd !== "aller") basculer(true);
    if (m.cmd === "suiv") suivante();
    else if (m.cmd === "prec") precedente();
    else if (m.cmd === "aller") aller(m.index);
    else if (m.cmd === "chrono") remettreChrono();
    else if (m.cmd === "noir") ecranNoir();
  };

  // ---------- Activation ----------
  function rafraichir() {
    const i = index(), x = liste[i];
    barre.querySelector(".pz-pos b").textContent = (i + 1) + " / " + liste.length;
    barre.querySelector(".pz-titre").textContent = x.titre;
    $a("prec").disabled = i === 0;
    $a("suiv").disabled = i === liste.length - 1;
    diffuser();
  }
  function basculer(v) {
    etat.on = v === undefined ? !etat.on : v;
    if (etat.on && !etat.debut) etat.debut = Date.now();
    sauver();
    d.classList.toggle("pz", etat.on);
    barre.hidden = !etat.on;
    if (!etat.on) {
      ecranNoir(false); basculerAide(false);
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
      clearInterval(tic); tic = null;
    } else if (!tic) { chrono(); tic = setInterval(chrono, 1000); }
    rafraichir();
    window.dispatchEvent(new Event("resize")); // le simulateur redessine sa courbe à la nouvelle taille
  }

  barre.addEventListener("click", e => {
    const b = e.target.closest("[data-a]");
    if (!b) return;
    ({ prec: precedente, suiv: suivante, chrono: remettreChrono, notes: ouvrirNotes, plein: pleinEcran,
      noir: () => ecranNoir(), aide: () => basculerAide(), quitter: () => basculer(false) })[b.dataset.a]();
  });
  aide.querySelector("button").addEventListener("click", () => basculerAide(false));

  // La barre s'efface quand la souris ne bouge plus, pour ne pas gêner la projection
  let calme = null;
  const reveil = () => { d.classList.remove("pz-calme"); clearTimeout(calme); calme = setTimeout(() => { if (!barre.matches(":hover, :focus-within")) d.classList.add("pz-calme"); }, 2500); };
  ["mousemove", "pointerdown", "keydown"].forEach(t => document.addEventListener(t, () => { if (etat.on) reveil(); }, { passive: true }));

  // ---------- Clavier ----------
  const champ = el => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  const activable = el => el && el !== document.body && /^(BUTTON|A|SUMMARY)$/.test(el.tagName);
  document.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey || champ(e.target)) return;
    const k = e.key;
    if (!etat.on) {
      if (k === "p" || k === "P") { e.preventDefault(); basculer(true); }
      return;
    }
    let fait = true;
    if (k === "ArrowRight") suivante();
    else if (k === "ArrowLeft") precedente();
    else if (k === "PageDown" || (k === " " && !e.shiftKey && !activable(e.target))) defiler(1);
    else if (k === "PageUp" || (k === " " && e.shiftKey && !activable(e.target))) defiler(-1);
    else if (k === "Home") aller(0);
    else if (k === "End") aller(liste.length - 1);
    else if (k === "f" || k === "F") pleinEcran();
    else if (k === "b" || k === "B" || k === ".") ecranNoir();
    else if (k === "n" || k === "N") ouvrirNotes();
    else if (k === "t" || k === "T") remettreChrono();
    else if (k === "?" || k === "h" || k === "H") basculerAide();
    else if (k === "Escape") { if (!aide.hidden) basculerAide(false); else if (!noir.hidden) ecranNoir(false); else basculer(false); }
    else if (k === "p" || k === "P") basculer(false);
    else fait = false;
    if (fait) e.preventDefault();
  });

  window.addEventListener("hashchange", () => {
    // Saut immédiat, sans finir un défilement doux commencé sur la page d'avant
    if (etat.on) window.scrollTo({ top: finDePage ? d.scrollHeight : 0, behavior: "instant" });
    finDePage = false; visee = null;
    rafraichir();
  });
  // ---------- Fil rouge : une phrase par page et l'état du drone à cette étape ----------
  // En mode présentateur, les paragraphes du cours sont masqués (style.css) : il reste le titre,
  // cette phrase, les schémas, les tableaux, les formules et « À retenir ».
  const S = window.__AG_SITE;
  if (S && window.AG && window.DONNEES) {
    const PB = DONNEES.FIL_ROUGE, G = S.run.generations, M = S.run.meilleur;
    const ex = AG.exact(PB), gl = AG.glouton(PB);
    const v2 = x => x.toFixed(2).replace(".", ",");
    const bits = g => '<code class="pz-bits">' + g.join("") + "</code>";
    const meilleurDe = P => P.reduce((a, x) => (x.f > a.f ? x : a));
    const b0 = meilleurDe(G[0].pop), b1 = meilleurDe(G[1].pop), c0 = S.run.cycles[0];
    const gagnants = c0.couples.flatMap(k => [k.t1.gagnant, k.t2.gagnant]);
    const iTop = G[0].pop.indexOf(b0), nTop = gagnants.filter(i => i === iTop).length;
    const nCrois = c0.couples.filter(k => k.croise).length;
    const nMut = c0.enfants.reduce((n, x) => n + x.muts.length, 0), bE = meilleurDe(c0.enfants);
    const FIL = {
      probleme: ["16 kg maximum, 7 objets : quel chargement rapporte le plus de points ?", PB.C + " kg · " + PB.objets.length + " objets · " + ex.total + " chargements possibles"],
      idee: ["Un chargement = 7 gènes : 1 on prend l'objet, 0 on le laisse.", bits([1, 1, 0, 0, 0, 0, 0]) + " = A + B : 8 kg, 21 points"],
      population: ["On part de 6 chargements tirés au hasard.", "Génération 0 : " + G[0].pop.filter(x => x.poidsBrut > PB.C).length + " sacs sur 6 sont trop lourds"],
      evaluation: ["Un sac trop lourd est réparé, puis chaque sac reçoit sa note.", "Génération 0 : meilleur sac " + bits(b0.g) + " = " + b0.f + " points, moyenne " + v2(G[0].moyenne)],
      selection: ["Deux sacs tirés au hasard : le meilleur des deux devient parent.", "Le sac #" + (iTop + 1) + " (" + b0.f + " points) gagne " + nTop + " tournois sur " + gagnants.length],
      croisement: ["Deux parents coupés au même endroit échangent leur fin.", nCrois + (nCrois > 1 ? " couples" : " couple") + " sur " + c0.couples.length + (nCrois > 1 ? " se croisent → " : " se croise → ") + c0.enfants.length + " enfants"],
      mutation: ["De temps en temps, un gène bascule : c'est la nouveauté.", nMut + " gènes basculent · meilleur enfant " + bits(bE.g) + " = " + bE.f + " points"],
      generation: ["Les enfants remplacent les parents, et on recommence.", "Génération 1 : meilleur " + bits(b1.g) + " = " + b1.f + " points, moyenne " + v2(G[0].moyenne) + " → " + v2(G[1].moyenne)],
      simulateur: ["On laisse tourner la boucle jusqu'à l'arrêt.", "Record " + M.f + " points à la génération " + M.generation + ", arrêt à la génération " + (G.length - 1)],
      bilan: ["L'algorithme génétique trouve l'optimum, le glouton non.", "AG " + M.f + " · glouton " + gl.f + " · optimum " + ex.f + " (" + ex.total + " sacs testés)"]
    };
    const h1 = document.querySelector(".hero h1");
    if (h1) h1.insertAdjacentHTML("afterend", '<div class="pz-fil"><p class="pz-cle">Un drone, 16 kg maximum, 7 objets : lesquels emporter ?</p><p class="pz-etat"><span>Fil rouge</span>On suit ce seul exemple du début à la fin</p></div>');
    Object.keys(FIL).forEach(id => {
      const sec = document.getElementById(id), h2 = sec && sec.querySelector("h2");
      if (!h2) return;
      const f = document.createElement("div");
      f.className = "pz-fil";
      f.innerHTML = '<p class="pz-cle">' + FIL[id][0] + '</p><p class="pz-etat"><span>Fil rouge</span>' + FIL[id][1] + "</p>";
      h2.after(f);
    });

    // Exercices : la consigne en une phrase, ce qui change par rapport au drone, et les étapes à faire
    const EX = DONNEES.EXERCICE;
    const etapes = l => '<ol class="pz-etapes">' + l.map(x => "<li>" + x + "</li>").join("") + "</ol>";
    const EXOS = {
      exercice: ["À vous : un cycle complet, à la main, comme pour le drone.",
        "Même méthode que le drone · " + EX.C + " kg · " + EX.objets.length + " objets · 4 sacs",
        ["Réparer et noter", "Tournois", "Croiser", "Muter", "Nouvelle population", "Comparer à l'optimum"]],
      valise: ["Même algorithme, une seule différence : on ne répare plus.",
        "Valise de plus de 10 kg = 0 point · pas d'élitisme",
        ["Noter (0 si trop lourd)", "Tournois", "Croiser", "Muter", "Comparer avant / après"]],
      pieges: ["Dans chaque calcul, une seule ligne est fausse. Laquelle ?", "Les erreurs les plus fréquentes au contrôle"],
      "auto-eval": ["Dix questions pour vérifier qu'on a compris.", "Réponse à main levée, puis on clique"],
      refs: ["Pour aller plus loin.", "Fiche mémo et page Entraînement pour réviser"]
    };
    Object.keys(EXOS).forEach(id => {
      const sec = document.getElementById(id), h2 = sec && sec.querySelector("h2");
      if (!h2) return;
      const x = EXOS[id], f = document.createElement("div");
      f.className = "pz-fil";
      f.innerHTML = '<p class="pz-cle">' + x[0] + '</p><p class="pz-etat"><span>' + (id === "valise" ? "Ce qui change" : "Le principe") + "</span>" + x[1] + "</p>" + (x[2] ? etapes(x[2]) : "");
      h2.after(f);
    });
  }

  basculer(etat.on);
  window.__PRESENTATEUR = { basculer, actif: () => etat.on, index };
})();
