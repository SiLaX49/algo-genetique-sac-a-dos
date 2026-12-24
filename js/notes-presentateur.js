/* Fenêtre de notes du mode présentateur (presentateur.html). Elle suit la page projetée
   par le cours (js/presentateur.js) grâce à un BroadcastChannel, et peut la piloter.
   Les chiffres cités dans les notes sont ceux du fil rouge (graine 1814). */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);

  // Notes par diapo, en mots-clés (→ = ce qu'une étape fait apparaître) : durée prévue (min), points, geste
  const NOTES = {
    titre: { min: 1, points: ["Groupe 2, sujet 7", "Fil rouge : le drone"] },
    probleme: { min: 2, points: ["7 objets, 16 kg max", "→ 128 chargements", "→ 60 objets : impossible"], geste: "Demander à la salle : vous prendriez quoi ?" },
    idee: { min: 2, points: ["→ A et B passent à 1", "→ l'analogie avec la nature"] },
    boucle: { min: 2, points: ["→ les 6 étapes une par une", "→ on recommence"] },
    population: { min: 1, points: ["Tirage au hasard", "Barres rouges = trop lourd"] },
    noter: { min: 2, points: ["→ points par kg : le plus petit est retiré en premier", "→ réparation : les gènes s'éteignent", "→ les notes, le meilleur en jaune"] },
    tournoi: { min: 2, points: ["→ 1er tirage", "→ 2e tirage", "→ le meilleur gagne"] },
    croiser: { min: 2, points: ["→ la coupure", "→ les enfants (couleurs = parent)"] },
    muter: { min: 2, points: ["→ les tirages, en rouge < 0,10", "→ les gènes basculent", "→ la nouvelle note"] },
    generation: { min: 2, points: ["→ génération 1", "→ meilleur et moyenne montent"] },
    tourner: { min: 2, points: ["La courbe se dessine", "→ record", "→ arrêt"] },
    six: { min: 1, points: ["Rappel : il y a 6 chromosomes, pas un seul", "Les 6 chromosomes de la génération 1", "→ meilleur et moyenne montent"] },
    resultat: { min: 2, points: ["→ ce que l'AG fait de mieux", "→ pas de preuve"] },
    fin: { min: 2, points: ["Récapituler la boucle", "→ Questions"] }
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
    $("nPos").textContent = "Diapo " + (E.index + 1) + " sur " + E.liste.length + (E.etapes ? " · étape " + E.pas + " sur " + E.etapes : "") + (E.on ? "" : " · mode présentateur fermé");
    $("nTitre").textContent = x.titre;
    $("nDuree").textContent = n.min ? "Prévu : " + n.min + " min" : "";
    $("nPoints").innerHTML = n.points.map(p => "<li>" + esc(p) + "</li>").join("");
    $("nGeste").hidden = !n.geste;
    $("nGeste").innerHTML = n.geste ? "<b>À l'écran :</b> " + esc(n.geste) : "";
    $("nSuite").innerHTML = s ? "<b>Ensuite :</b> " + esc(s.titre) : "<b>Dernière diapo.</b>";
    $("nPrec").disabled = E.index === 0 && E.pas === 0;
    $("nSuiv").disabled = E.index === E.liste.length - 1 && E.pas === E.etapes;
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
