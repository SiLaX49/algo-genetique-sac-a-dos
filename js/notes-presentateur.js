/* Fenêtre de notes du mode présentateur (presentateur.html). Elle suit la page projetée
   par le cours (js/presentateur.js) grâce à un BroadcastChannel, et peut la piloter.
   Les chiffres cités dans les notes sont ceux du fil rouge (graine 1814). */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);

  // Notes par page : durée prévue en minutes, points à dire, geste à faire à l'écran
  const NOTES = {
    accueil: { min: 1, points: [
      "Présenter le groupe 2 : Maksim, Hugo, Noa, Louis. Sujet 7, programmation linéaire avancée.",
      "Annoncer le fil rouge : un drone, 16 kg maximum, 7 objets à choisir.",
      "Plan : 10 pages pour comprendre l'algorithme (environ 25 min), puis les exercices."],
      geste: "Montrer le QR code (qr.html) pour que la salle suive sur téléphone." },
    probleme: { min: 3, points: [
      "Le randonneur coincé, le drone limité à 16 kg, 7 objets avec un poids et une note d'utilité.",
      "Modèle : maximiser Σ vi·xi sous Σ pi·xi ≤ 16, avec xi ∈ {0 ; 1}.",
      "2^7 = 128 chargements possibles, dont 84 pèsent 16 kg ou moins : on peut encore tout tester.",
      "Avec 60 objets : 2^60 ≈ 1,15 × 10^18. Impossible de tout essayer, d'où une méthode plus maligne."],
      geste: "Faire jouer la salle au défi : demander les meilleurs scores à main levée." },
    idee: { min: 3, points: [
      "Analogie nature / problème : un animal = un chargement, ses gènes = 0 ou 1 par objet, être adapté = la fitness.",
      "Chromosome = 7 chiffres dans l'ordre A à G. Exemple 1100000 : A + B, 8 kg, 21 points.",
      "La boucle en six étapes. Le logigramme à gauche suivra chaque page de haut en bas."],
      geste: "Option : ouvrir principe.html pour l'animation de la boucle (1 min)." },
    population: { min: 2, points: [
      "6 chargements au hasard : un gène vaut 1 si le tirage u est plus petit que 0,5.",
      "La graine 1814 règle le hasard : tout le monde a les mêmes nombres et peut refaire les calculs.",
      "Certains sacs sont trop lourds (lignes signalées) : on s'en occupe à l'étape suivante.",
      "Question possible : pourquoi N pair ? Chaque couple donne deux enfants."] },
    evaluation: { min: 3, points: [
      "Fitness = somme des points du chargement.",
      "Trop lourd : on retire l'objet de plus petit rapport ρ = v ÷ p, et on recommence.",
      "Ordre de retrait : C (1,50), F (1,50), G (2,29), B (2,33), D (2,50), A (2,80), E (3,00).",
      "Exemple A + D + G : 18 kg, on retire G, il reste 11 kg et f = 14 + 15 = 29.",
      "Citer les deux autres façons : pénalité drastique (f = 0, utilisée dans la valise) et pénalité progressive."] },
    selection: { min: 4, points: [
      "Tournoi de taille 2, avec remise : on tire deux chargements, le meilleur devient parent.",
      "Numéro tiré : ⌊r × N⌋ + 1. Exemple : 0,508 → #4 (28) et 0,295 → #2 (34), le #2 gagne.",
      "Bande de 0 à 1 : 12 tirages, deux tirages par tournoi, deux tournois par couple.",
      "Chances avec N = 6 : le meilleur gagne un tournoi avec 11/36 ≈ 0,306, le pire est choisi avec 1/36 ≈ 0,028.",
      "Pourquoi pas la roulette : pas de somme à faire, marche même si toutes les notes valent 0. C'est la méthode du contrôle."],
      geste: "Pointer les traits sur la bande, puis les six duels." },
    croisement: { min: 3, points: [
      "On croise si rc < 0,8 ; sinon les enfants sont des copies des parents.",
      "Point de coupure k = ⌊r × 6⌋ + 1. Exemple r = 0,794 → k = 5.",
      "On échange les morceaux de droite : chaque enfant a un morceau de chaque parent."],
      geste: "Lancer « Rejouer un couple au ralenti » avec « Étape suivante »." },
    mutation: { min: 2, points: [
      "Chaque gène de chaque enfant bascule si son tirage est plus petit que 0,10.",
      "En moyenne 6 × 7 × 0,10 = 4,2 mutations par génération.",
      "Après la mutation, on répare et on note à nouveau.",
      "Rôle : apporter des nouveautés que le croisement seul ne peut pas créer."] },
    generation: { min: 3, points: [
      "Les 6 enfants remplacent les parents.",
      "Élitisme : si le meilleur parent est strictement meilleur que tous les enfants, il remplace le pire enfant.",
      "Arrêt : on continue tant que t < 30 et stagnation < 10.",
      "Fil rouge : le record 40 apparaît au tour 10, arrêt au tour 20 (10 tours sans progrès)."],
      geste: "Montrer le pseudo-code de la boucle complète." },
    simulateur: { min: 2, points: [
      "Le simulateur refait les tours avec exactement les mêmes nombres.",
      "La courbe monte par paliers (37, 38, 39) et atteint 40 au tour 10, puis l'algorithme s'arrête au tour 20.",
      "Changer la graine montre qu'un autre hasard donne un autre parcours."],
      geste: "Cliquer « Fil rouge », puis « Lecture auto »." },
    bilan: { min: 2, points: [
      "Glouton : 39 (E, A, D, B, 15 kg). Algorithme génétique : 40 (A, B, E, G). Énumération des 128 : 40.",
      "L'AG a eu un peu de chance : 570 graines sur 1000 trouvent 40 avec N = 6, 739 avec N = 10, 939 avec N = 20.",
      "Un algorithme génétique ne prouve jamais qu'il tient l'optimum."] },
    exercice: { min: 15, points: [
      "Mallette réseau : 10 kg, N = 4, numéro = ⌊r × 4⌋ + 1. Mêmes réglages que le cours.",
      "Laisser 15 min. L'auto-correction vérifie les fitness (Q1) et la nouvelle population (Q6).",
      "Ouvrir la correction seulement après."] },
    valise: { min: 20, points: [
      "Variante à faire repérer : pénalité de mort (f = 0 au-dessus de 10 kg) et pas d'élitisme.",
      "Tirages fournis, numéro = ⌊r × 4⌋ + 1.",
      "Résultat attendu : le meilleur passe à 28, qui est l'optimum."] },
    pieges: { min: 5, points: [
      "Cinq calculs du fil rouge, une seule ligne fausse dans chacun.",
      "Faire voter la salle avant de cliquer : ce sont les erreurs les plus fréquentes au contrôle."] },
    "auto-eval": { min: 5, points: [
      "Dix questions sur les vrais chiffres du cycle 1.",
      "Réponses à main levée, puis cliquer pour la correction."] },
    refs: { min: 2, points: [
      "Sources : Holland 1975, Goldberg 1989, Kellerer, Pferschy et Pisinger 2004.",
      "Rappeler la fiche mémo et la page Entraînement pour réviser.",
      "Remercier, puis questions."] }
  };

  const canal = "BroadcastChannel" in window ? new BroadcastChannel("sac-a-dos-presentateur") : null;
  let E = null;
  const envoyer = (cmd, index) => { if (canal) canal.postMessage({ type: "cmd", cmd, index }); };
  const mmss = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

  function horloge() {
    const n = new Date();
    $("nHeure").textContent = String(n.getHours()).padStart(2, "0") + ":" + String(n.getMinutes()).padStart(2, "0");
    if (!E) return;
    const ms = Date.now() - E.debut;
    $("nChrono").textContent = mmss(ms);
    const prevu = E.liste.slice(0, E.index).reduce((s, x) => s + ((NOTES[x.id] || {}).min || 0), 0);
    $("nPrevu").textContent = prevu + " min";
    const avance = ms / 60000 - prevu;
    $("nChrono").className = "pn-chrono" + (avance > 2 ? " retard" : "");
  }

  function rendre() {
    if (!E) return;
    $("nAttente").hidden = true;
    $("nActu").hidden = false;
    const x = E.liste[E.index], n = NOTES[x.id] || { points: [] }, s = E.liste[E.index + 1];
    $("nPos").textContent = "Page " + (E.index + 1) + " sur " + E.liste.length + (x.partie ? " · " + x.partie : "") + (E.on ? "" : " · mode présentateur fermé sur le cours");
    $("nTitre").textContent = x.titre;
    $("nDuree").textContent = n.min ? "Prévu : " + n.min + " min" : "";
    $("nPoints").innerHTML = n.points.map(p => "<li>" + esc(p) + "</li>").join("");
    $("nGeste").hidden = !n.geste;
    $("nGeste").innerHTML = n.geste ? "<b>À l'écran :</b> " + esc(n.geste) : "";
    $("nSuite").innerHTML = s ? "<b>Ensuite :</b> " + esc(s.titre) : "<b>Dernière page.</b>";
    $("nPrec").disabled = E.index === 0;
    $("nSuiv").disabled = E.index === E.liste.length - 1;
    $("nListe").innerHTML = E.liste.map((y, i) => '<li><button type="button" data-i="' + i + '"' + (i === E.index ? ' aria-current="page"' : "") + ">" + esc(y.titre) + "</button></li>").join("");
    document.title = x.titre.replace(/^[\d.]+\s*/, "") + " · Notes du présentateur";
    horloge();
  }

  if (canal) {
    canal.onmessage = e => { const m = e.data || {}; if (m.type === "etat") { E = m; rendre(); } };
    canal.postMessage({ type: "demande" });
  } else $("nAttente").textContent = "Ce navigateur ne permet pas de relier les deux fenêtres (BroadcastChannel absent).";

  $("nPrec").onclick = () => envoyer("prec");
  $("nSuiv").onclick = () => envoyer("suiv");
  $("nNoir").onclick = () => envoyer("noir");
  $("nChronoRaz").onclick = () => envoyer("chrono");
  $("nListe").addEventListener("click", e => { const b = e.target.closest("button[data-i]"); if (b) envoyer("aller", Number(b.dataset.i)); });
  document.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key, surBouton = e.target && e.target.tagName === "BUTTON";
    if (k === "ArrowRight" || k === "PageDown" || (k === " " && !surBouton)) { e.preventDefault(); envoyer("suiv"); }
    else if (k === "ArrowLeft" || k === "PageUp") { e.preventDefault(); envoyer("prec"); }
    else if (k === "b" || k === "B" || k === ".") envoyer("noir");
    else if (k === "t" || k === "T") envoyer("chrono");
  });
  horloge();
  setInterval(horloge, 1000);
  window.__NOTES = { NOTES, etat: () => E };
})();
