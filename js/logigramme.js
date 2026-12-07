/* Logigramme de l'algorithme qui accompagne tout le parcours : l'étape de la page affichée
   est en jaune, les étapes déjà vues en vert, et chaque case mène à sa page. */
(function () {
  "use strict";
  const bloc = document.querySelector("main .bloc.p1");
  if (!bloc) return;

  // id de la case, page associée, libellé (lignes), forme et position
  const W = 290;
  const N = [
    { id: "debut", page: "idee", forme: "ovale", y: 6, h: 34, l: ["Début"] },
    { id: "population", page: "population", forme: "boite", y: 58, h: 40, l: ["1. 6 chargements", "au hasard"] },
    { id: "evaluation", page: "evaluation", forme: "boite", y: 116, h: 40, l: ["2. Réparer et noter", "(fitness)"] },
    { id: "test", page: "simulateur", forme: "losange", y: 174, h: 80, l: ["t < 30 et", "stagnation < 10 ?"] },
    { id: "selection", page: "selection", forme: "boite", y: 272, h: 40, l: ["3. Choisir les parents", "(roulette)"] },
    { id: "croisement", page: "croisement", forme: "boite", y: 330, h: 34, l: ["4. Croiser"] },
    { id: "mutation", page: "mutation", forme: "boite", y: 382, h: 40, l: ["5. Muter, puis", "réparer et noter"] },
    { id: "generation", page: "generation", forme: "boite", y: 440, h: 40, l: ["6. Garder le meilleur,", "nouvelle génération, t + 1"] },
    { id: "fin", page: "bilan", forme: "ovale", y: 500, h: 40, l: ["Fin : meilleur", "chargement vu"] }
  ];
  const ordre = ["debut", "population", "evaluation", "test", "selection", "croisement", "mutation", "generation", "fin"];
  // page du parcours → case à mettre en jaune
  const ICI = { probleme: "debut", idee: "debut", population: "population", evaluation: "evaluation", selection: "selection",
    croisement: "croisement", mutation: "mutation", generation: "generation", simulateur: "test", bilan: "fin" };
  const PHRASE = {
    probleme: "On n'a pas encore commencé : d'abord, le problème à résoudre.",
    idee: "Voici tout l'algorithme. Chaque page suivante détaille une case, de haut en bas.",
    population: "Case 1 : on crée la population de départ.",
    evaluation: "Case 2 : on note chaque chargement. Ensuite, le losange décide si on fait un tour de boucle.",
    selection: "Le losange a répondu oui : on entre dans la boucle. Case 3 : on choisit les parents.",
    croisement: "Case 4 : les parents se croisent.",
    mutation: "Case 5 : les enfants mutent, puis on les répare et on les note.",
    generation: "Case 6 : fin du tour. La flèche de gauche ramène au losange pour le tour suivant.",
    simulateur: "Le simulateur refait la boucle tour après tour, jusqu'à ce que le losange réponde non.",
    bilan: "Le losange a répondu non : l'algorithme renvoie le meilleur chargement vu."
  };

  const cx = 150, bw = 200, bx = cx - bw / 2;
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  function forme(n) {
    const yc = n.y + n.h / 2;
    if (n.forme === "ovale") return '<ellipse cx="' + cx + '" cy="' + yc + '" rx="' + (n.id === "fin" ? 72 : 52) + '" ry="' + n.h / 2 + '"/>';
    if (n.forme === "losange") return '<polygon points="' + cx + "," + n.y + " " + (cx + 105) + "," + yc + " " + cx + "," + (n.y + n.h) + " " + (cx - 105) + "," + yc + '"/>';
    return '<rect x="' + bx + '" y="' + n.y + '" width="' + bw + '" height="' + n.h + '" rx="7"/>';
  }
  function texte(n) {
    const yc = n.y + n.h / 2, d = 14, y0 = yc - (n.l.length - 1) * d / 2 + 4;
    return n.l.map((t, i) => '<text x="' + cx + '" y="' + (y0 + i * d) + '" text-anchor="middle">' + esc(t) + "</text>").join("");
  }
  const fl = (d, cl) => '<path class="lg-fl' + (cl ? " " + cl : "") + '" d="' + d + '"/>';
  const bas = id => { const n = N.find(x => x.id === id); return n.y + n.h; };
  const haut = id => N.find(x => x.id === id).y;
  const test = N.find(x => x.id === "test"), ty = test.y + test.h / 2, gen = N.find(x => x.id === "generation"), fin = N.find(x => x.id === "fin");
  let fleches = "";
  for (let i = 0; i < ordre.length - 2; i++) fleches += fl("M" + cx + " " + bas(ordre[i]) + "V" + (haut(ordre[i + 1]) - 2), ordre[i + 1] === "selection" ? "oui" : "");
  fleches += fl("M" + bx + " " + (gen.y + gen.h / 2) + "H18V" + ty + "H" + (cx - 107), "retour");
  fleches += fl("M" + (cx + 105) + " " + ty + "H" + (W - 6) + "V" + (fin.y + fin.h / 2) + "H" + (cx + 74), "non");
  const svg = '<svg class="lg-svg" viewBox="0 0 ' + W + ' 546" role="img" aria-label="Logigramme de l\'algorithme génétique">' +
    '<defs><marker id="lgPointe" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="lg-pointe"/></marker></defs>' +
    fleches +
    '<text class="lg-lab" x="' + (cx + 8) + '" y="' + (test.y + test.h + 13) + '">oui</text>' +
    '<text class="lg-lab" x="' + (cx + 110) + '" y="' + (ty - 6) + '">non</text>' +
    '<text class="lg-lab" x="4" y="' + (ty + 108) + '" transform="rotate(-90 10 ' + (ty + 104) + ')">tour suivant</text>' +
    N.map(n => '<a href="#' + n.page + '" class="lg-n" data-id="' + n.id + '" aria-label="' + esc(n.l.join(" ")) + '">' + forme(n) + texte(n) + "</a>").join("") +
    "</svg>";

  const aside = document.createElement("aside");
  aside.className = "logi";
  aside.setAttribute("aria-label", "Logigramme de l'algorithme");
  aside.innerHTML = '<details class="logi-d" open><summary><span class="logi-t">Où en est-on dans l\'algorithme ?</span><span class="logi-ici" id="lgIci"></span><span class="logi-voir">Voir le logigramme ▾</span></summary>' +
    svg + '<p class="logi-phrase" id="lgPhrase" aria-live="polite"></p></details>';
  bloc.prepend(aside);
  const det = aside.querySelector("details");
  const petit = window.matchMedia("(max-width: 959px)");
  const regler = () => { det.open = !petit.matches; };
  regler();
  if (petit.addEventListener) petit.addEventListener("change", regler);

  function maj() {
    const page = decodeURIComponent(location.hash.slice(1));
    const ici = ICI[page];
    aside.hidden = !ici;
    if (!ici) return;
    const k = ordre.indexOf(ici);
    aside.querySelectorAll(".lg-n").forEach(a => {
      const j = ordre.indexOf(a.dataset.id);
      a.classList.toggle("on", j === k);
      a.classList.toggle("fait", j < k);
      if (j === k) a.setAttribute("aria-current", "step"); else a.removeAttribute("aria-current");
    });
    const n = N.find(x => x.id === ici);
    document.getElementById("lgIci").textContent = n.l.join(" ").replace(/^\d\.\s*/, "");
    document.getElementById("lgPhrase").textContent = PHRASE[page];
  }
  window.addEventListener("hashchange", maj);
  maj();
  window.__LOGI = { ICI, maj };
})();
