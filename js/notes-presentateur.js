/* Fenêtre de notes du mode présentateur (presentateur.html). Elle suit la page projetée
   par le cours (js/presentateur.js) grâce à un BroadcastChannel, et peut la piloter.
   Les chiffres cités dans les notes sont ceux du fil rouge (graine 1814). */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);

  // Notes par page, en mots-clés : durée prévue (min), points, geste à l'écran
  const NOTES = {
    accueil: { min: 1, points: ["Groupe 2, sujet 7", "Drone, 16 kg, 7 objets"], geste: "QR code" },
    probleme: { min: 3, points: ["128 sacs, 84 possibles", "60 objets : 10^18, impossible"], geste: "Défi à main levée" },
    idee: { min: 3, points: ["Sac = chromosome de 7 bits", "1100000 = A + B, 21 pts"] },
    population: { min: 2, points: ["6 sacs, gène = 1 si u < 0,5", "Graine 1814"] },
    evaluation: { min: 3, points: ["Fitness = somme des points", "Trop lourd : retirer le plus petit v ÷ p"] },
    selection: { min: 4, points: ["⌊r × N⌋ + 1, le meilleur des deux gagne", "0,508 → #4 contre 0,295 → #2 : #2"], geste: "Les 6 duels" },
    croisement: { min: 3, points: ["Si rc < 0,8", "k = ⌊r × 6⌋ + 1"], geste: "Couple au ralenti" },
    mutation: { min: 2, points: ["Gène bascule si u < 0,10", "≈ 4 mutations par génération"] },
    generation: { min: 3, points: ["Élitisme : garder le meilleur parent", "Arrêt : t = 30 ou 10 tours sans progrès"] },
    simulateur: { min: 2, points: ["40 au tour 10, arrêt au tour 20"], geste: "Fil rouge, Lecture auto" },
    bilan: { min: 2, points: ["Glouton 39, AG 40 = optimum", "Pas de preuve d'optimum"] },
    exercice: { min: 15, points: ["Faire en groupe au tableau, étape par étape", "Ouvrir la correction à la fin"] },
    valise: { min: 20, points: ["Faire trouver la différence avec le drone", "Résultat : 28"] },
    pieges: { min: 5, points: ["Faire voter avant de cliquer"] },
    "auto-eval": { min: 5, points: ["Main levée, puis correction"] },
    refs: { min: 2, points: ["Fiche mémo, entraînement", "Questions"] }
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
