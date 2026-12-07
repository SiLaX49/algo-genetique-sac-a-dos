// Construit le support Word à partir de verification/resultats.json (aucun chiffre saisi à la main dans les tableaux).
const fs = require("fs"), path = require("path");
const d = require("docx");
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun, Footer, PageNumber, AlignmentType, WidthType, ShadingType, BorderStyle, HeadingLevel, LevelFormat, ExternalHyperlink, PageBreak } = d;
const ROOT = path.join(__dirname, "..");
const R = require(path.join(ROOT, "verification/resultats.json"));
const CALC = require(path.join(ROOT, "js/calculs.js"));
const SORTIE = process.argv[2];
const F = R.filRouge, E = R.exercice, SITE = "https://silax49.github.io/algo-genetique-sac-a-dos/", OUTIL = "https://web-apps.thecoatlessprofessor.com/optimization/knapsack-app/";
const FONT = "Calibri", MONO = "Consolas", W = 9638;
const v = (x, n) => x.toFixed(n).replace(".", ",");
const b = g => g.join("");
const t = (s, o = {}) => new TextRun({ text: s, font: FONT, ...o });
function runs(s) { // **gras**, `mono`
  return s.split(/(\*\*[^*]+\*\*|`[^`]+`)/).filter(Boolean).map(x => x.startsWith("**") ? t(x.slice(2, -2), { bold: true }) : x.startsWith("`") ? new TextRun({ text: x.slice(1, -1), font: MONO, size: 19 }) : t(x));
}
const P = (s, o = {}) => new Paragraph({ children: runs(s), spacing: { after: 90, line: 264 }, ...o });
const L = s => new Paragraph({ children: runs(s), numbering: { reference: "puces", level: 0 }, spacing: { after: 30, line: 259 } });
const H1 = s => new Paragraph({ text: s, heading: HeadingLevel.HEADING_1 });
const H1P = s => new Paragraph({ text: s, heading: HeadingLevel.HEADING_1, pageBreakBefore: true });
const H2 = s => new Paragraph({ text: s, heading: HeadingLevel.HEADING_2 });
const lien = (s, u) => new ExternalHyperlink({ link: u, children: [new TextRun({ text: s, style: "Hyperlink", font: FONT })] });
const bord = { style: BorderStyle.SINGLE, size: 4, color: "C9C7BE" };
const bords = { top: bord, bottom: bord, left: bord, right: bord };
function cell(c, w, o = {}) {
  const kids = c instanceof TextRun ? [c] : Array.isArray(c) ? c : [new TextRun({ text: String(c), font: o.mono ? MONO : FONT, size: o.size || 18, bold: o.bold })];
  return new TableCell({ width: { size: w, type: WidthType.DXA }, borders: bords, margins: { top: 25, bottom: 25, left: 70, right: 70 },
    shading: o.fond ? { type: ShadingType.CLEAR, fill: o.fond, color: "auto" } : undefined,
    children: [new Paragraph({ children: kids, alignment: o.centre ? AlignmentType.CENTER : AlignmentType.LEFT })] });
}
function tab(ent, lignes, poids, monoCols = [], fondLigne) {
  const tot = poids.reduce((a, x) => a + x, 0); const cw = poids.map(x => Math.round(x / tot * W)); cw[cw.length - 1] += W - cw.reduce((a, x) => a + x, 0);
  return new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: cw, rows: [
    new TableRow({ tableHeader: true, cantSplit: true, children: ent.map((h, i) => cell(h, cw[i], { bold: true, fond: "EFEEE8", size: 17 })) }),
    ...lignes.map((l, li) => new TableRow({ cantSplit: true, children: l.map((c, i) => cell(c, cw[i], { mono: monoCols.includes(i), fond: fondLigne && fondLigne(li) })) }))
  ] });
}
const esp = (n = 100) => new Paragraph({ children: [], spacing: { after: n, line: 120 } });
const img = (f, w, h, alt) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 50 }, children: [new ImageRun({ type: "png", data: fs.readFileSync(path.join(ROOT, "images", f)), transformation: { width: w, height: h }, altText: { title: alt, description: alt, name: alt } })] });
const qr = () => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 30 }, children: [new ImageRun({ type: "png", data: fs.readFileSync(path.join(ROOT, "images", "qr_site.png")), transformation: { width: 92, height: 92 }, altText: { title: "QR code du site", description: "QR code vers " + SITE, name: "QR code" } })] });
const leg = s => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 110 }, children: [t(s, { italics: true, size: 17, color: "5A606A" })] });
const pseudo = l => l.map((s, i) => new Paragraph({ shading: { type: ShadingType.CLEAR, fill: "F2F1EC", color: "auto" }, spacing: { after: i === l.length - 1 ? 110 : 0, line: 245 }, children: [new TextRun({ text: s, font: MONO, size: 17 })] }));
const rep = (x, pb) => x.retires.length ? "retire " + x.retires.map(i => pb.objets[i].id).join(", ") : "aucune";
function mutRuns(x) { return x.brut.map((g, i) => new TextRun({ text: String(g), font: MONO, size: 18, bold: x.muts.includes(i), underline: x.muts.includes(i) ? {} : undefined, color: x.muts.includes(i) ? "B4431F" : undefined })); }
const coupe = (g, k) => k ? b(g.slice(0, k)) + "|" + b(g.slice(k)) : b(g);
const objets = pb => tab(["Gène", "Objet", "Poids (kg)", "Valeur", "Valeur / poids"], pb.objets.map(o => [o.id, o.nom, o.p, o.v, v(o.v / o.p, 2)]), [8, 40, 16, 16, 20]);
const tabPop = X => { const c = X.run.cycles[0]; return tab(["#", "Tiré", "Poids brut", "Réparation", "Chromosome", "Poids", "Fitness f", "Pᵢ = f / Σf", "Cumul"], X.run.generations[0].pop.map((x, i) => [i + 1, b(x.brut), x.poidsBrut, rep(x, X.pb), b(x.g), x.p, x.f, v(c.roulette.probas[i] * 100, 1) + " %", v(c.roulette.cumuls[i], 3)]), [4, 13, 8, 12, 13, 7, 8, 11, 8], [1, 4]); };
const tabCouples = X => tab(["Couple", "Tirage 1 → parent", "Tirage 2 → parent", "Tirage pc", "Croisement ?", "Tirage point → point", "Enfant 1", "Enfant 2"], X.run.cycles[0].couples.map((k, i) => [i + 1, v(k.r1, 3) + " → #" + (k.i1 + 1), v(k.r2, 3) + " → #" + (k.i2 + 1), v(k.rc, 3), k.croise ? "oui" : "non (≥ 0,8)", k.croise ? v(k.rp, 3) + " → " + k.point : "-", coupe(k.e1, k.point), coupe(k.e2, k.point)]), [6, 13, 13, 8, 10, 12, 14, 14], [6, 7]);
const tabMut = X => tab(["N°", "Avant", "Tirages de mutation (un par gène)", "Après", "Poids", "Réparation", "Final", "f"], X.run.cycles[0].enfants.map((x, i) => [i + 1, b(x.avantMut), x.tm.map(r => v(r, 3)).join(" "), mutRuns(x), x.poidsBrut, rep(x, X.pb), b(x.g), x.f]), [4, 12, 34, 12, 6, 10, 12, 5], [1, 6]);
const noms = (g, pb) => pb.objets.filter((_, i) => g[i]).map(o => o.id).join(" + ");
const c0 = F.run.cycles[0], G = F.run.generations, M = F.run.meilleur;
const phase = (titre, choix, pq, alt) => [H2(titre), P("**Choix.** " + choix), P("**Pourquoi.** " + pq), ...alt.map(a => L(a))];

const corps = [
  new Paragraph({ heading: HeadingLevel.TITLE, children: [t("Algorithme génétique sur le problème du sac à dos en nombres binaires")] }),
  P("Programmation linéaire avancée, IRA4 ESAIP 2026-2027, classe renversée, sujet 7. Groupe 2 : Maksim Dudarenka, Hugo Maille, Noa Morisseau, Louis Poirier."),
  new Paragraph({ spacing: { after: 110 }, children: [t("Version vivante du cours, avec simulateur : "), lien(SITE, SITE)] }),
  H1("1. Objectif du chapitre"),
  P("À la fin de ce chapitre, vous savez dérouler à la main un cycle complet d'algorithme génétique sur un sac à dos binaire, et justifier chaque réglage. Le sujet 3 résout le même problème de façon exacte par séparation et évaluation (Balas). Ici, on change de famille : un algorithme génétique est une **métaheuristique stochastique**. Il fait évoluer une population de solutions au hasard des croisements et des mutations, et trouve souvent une très bonne réponse en peu de calculs. Il ne prouve jamais qu'elle est optimale."),
  P("Ce document suit le même découpage que le site : **comprendre** (parties 2 à 4), **voir l'algorithme tourner** sur le fil rouge (parties 5 et 6), puis **s'entraîner** avec deux exercices corrigés, la mallette du technicien réseau et la valise low cost. Les chiffres sont les mêmes partout."),
  H1("2. Le problème et le fil rouge"),
  P("Un drone de secours doit ravitailler un randonneur bloqué en montagne. Il emporte **16 kg au maximum** et sept équipements sont disponibles. Chacun a un poids et une valeur, note d'utilité sur le terrain. Un objet est pris ou laissé, jamais à moitié."),
  objets(F.pb), esp(),
  P("Avec x_i = 1 si l'objet i est chargé et 0 sinon, on obtient un programme linéaire en nombres binaires :"),
  ...pseudo(["max  z = 14x_A + 7x_B + 3x_C + 15x_D + 3x_E + 6x_F + 16x_G", "s.c. 5x_A + 3x_B + 2x_C + 6x_D + 1x_E + 4x_F + 7x_G ≤ 16", "     x_i ∈ {0, 1}"]),
  P(`Il y a 2⁷ = ${F.exact.total} chargements possibles, dont ${F.exact.realisables} respectent la capacité. L'énumération reste possible ici, ce qui nous permettra de vérifier le résultat. Mais à 60 objets on dépasse 10¹⁸ combinaisons, et le problème est NP-difficile : d'où l'intérêt d'une métaheuristique.`),
  P("**Codage génétique.** Une solution est un **chromosome** de 7 bits, avec un **gène** par objet dans l'ordre A à G ; 1 signifie que l'objet est pris. Ainsi `1100000` désigne trousse + radio : 8 kg, valeur 21. Une **population** est un ensemble de chromosomes, une **génération** est une population à un instant donné, et la **fitness** mesure la qualité d'un chromosome."),
  H1("3. L'algorithme retenu"),
  P("Il existe de très nombreuses variantes. Nous en fixons une et la gardons pour tous les calculs de ce document et du site. Réglages : N = 6, pc = 0,8, pm = 0,10, Gmax = 30, Smax = 10."),
  ...pseudo(["t ← 0 ; stagnation ← 0", "P ← N chromosomes aléatoires, réparés et évalués", "TANT QUE t < Gmax ET stagnation < Smax", "    calculer les probabilités de la roulette", "    RÉPÉTER N/2 fois", "        tirer 2 parents ; croiser avec la probabilité pc", "        muter chaque gène des 2 enfants avec la probabilité pm", "        réparer et évaluer les 2 enfants", "    SI meilleur parent > meilleur enfant : il remplace le pire enfant", "    P ← enfants ; t ← t + 1", "    SI le record est battu : stagnation ← 0 SINON stagnation ← stagnation + 1", "RENVOYER le meilleur chromosome rencontré"]),
  P("Le même algorithme en logigramme. Le losange est le test de boucle : tant que la réponse est oui, on refait un tour (étapes 3 à 6) ; dès qu'elle est non, on s'arrête et on renvoie le meilleur chargement vu."),
  img("logigramme.png", 210, 393, "Logigramme de l'algorithme génétique retenu : début, population, réparation et notation, test de boucle, sélection, croisement, mutation, nouvelle génération, fin"),
  leg("Figure 1 : logigramme de l'algorithme retenu."),
  H1("4. Chaque phase : choix, raison, alternatives"),
  ...phase("4.1 Initialisation", `6 chromosomes tirés gène par gène : 1 si le tirage uniforme est inférieur à 0,5, sinon 0. **Domaine de définition** : l'espace de recherche est {0,1}⁷ (${F.exact.total} points) et le domaine réalisable en est le sous-ensemble tel que le poids soit ≤ 16 (${F.exact.realisables} points).`,
    "Avec six individus, on forme trois couples et le calcul reste faisable à la main. N est pair car chaque couple donne deux enfants. Le tirage uniforme ne favorise aucune région de l'espace.",
    ["**Grande population (50 et plus)** : meilleure exploration, mais coût élevé par génération.", "**Population amorcée par le glouton** : bon départ, mais risque de convergence prématurée autour de cette solution."]),
  ...phase("4.2 Fitness et dépassement de capacité", "La fitness est la valeur totale du sac. Si le poids dépasse C, on **répare** : on retire l'objet présent de plus petit rapport valeur/poids, et on recommence jusqu'à respecter C. Ordre de retrait du fil rouge : C (1,50), F (1,50), G (2,29), B (2,33), D (2,50), A (2,80), E (3,00). À égalité, la lettre la plus basse part en premier.",
    "Tous les individus restent réalisables : chaque fitness est la valeur d'un vrai chargement, et le calcul manuel reste simple.",
    ["**Pénalité** (on soustrait un terme lié au dépassement) : simple et garde des gènes utiles, mais le coefficient est délicat à régler et le résultat peut être non réalisable.", "**Rejet** (on jette et on retire au sort) : aucun réglage, mais beaucoup de tirages perdus quand la capacité est serrée."]),
  ...phase("4.3 Sélection", "**Roulette** : Pᵢ = fᵢ / Σf. On calcule les cumuls et on retient le premier individu dont le cumul est strictement supérieur au tirage. Un même individu peut être tiré plusieurs fois.",
    "Les bons individus sont favorisés sans éliminer les autres, et le lien entre fitness et reproduction se voit dans le calcul.",
    ["**Tournoi** : pas de somme à calculer, pression réglable, mais moins parlant sur une feuille.", "**Rang** : évite qu'un super-individu écrase les autres, mais demande un tri à chaque génération."]),
  ...phase("4.4 Croisement", "**Un point**, avec pc = 0,8. Si le tirage est inférieur à 0,8, le point de coupure vaut ⌊r × (n − 1)⌋ + 1, soit de 1 à 6 ici, et les enfants échangent leurs fins de chromosome. Sinon, ils sont copies des parents.",
    "L'opérateur est lisible et combine des morceaux de bonnes solutions. pc = 0,8 brasse beaucoup en laissant passer quelques parents intacts.",
    ["**Deux points** : mélange mieux le milieu du chromosome, mais demande un tirage de plus.", "**Uniforme** : indépendant de l'ordre des objets, mais casse davantage les bonnes associations."]),
  ...phase("4.5 Mutation", "**Inversion de bit** : chaque gène de chaque enfant bascule si son tirage est inférieur à pm = 0,10.",
    "La mutation ramène de la diversité et peut réintroduire un gène disparu. La référence classique est 1/n ≈ 0,14 ; 0,10 donne environ 4 mutations par génération (6 × 7 × 0,10), ce qui reste suivable.",
    ["**pm trop faible** : un gène perdu par toute la population ne revient pas.", "**pm trop forte** : on se rapproche d'un tirage au hasard.", "**Échange de deux gènes** : conserve le nombre d'objets, donc ne peut pas le faire évoluer seul."]),
  ...phase("4.6 Remplacement", "Les enfants remplacent les parents, avec **élitisme** : si le meilleur parent est strictement meilleur que le meilleur enfant, il prend la place du pire enfant (le premier en cas d'égalité).",
    "La taille reste constante et le meilleur niveau ne recule jamais, pour une simple comparaison.",
    ["**Sans élitisme** : plus de diversité, mais le meilleur peut disparaître.", "**Élitisme fort** : converge vite, souvent trop vite."]),
  ...phase("4.7 Test de boucle et critères d'arrêt", "On boucle tant que **t < Gmax = 30 et stagnation < Smax = 10**. La stagnation compte les générations sans nouveau record. On renvoie le meilleur chromosome vu depuis le début.",
    "Gmax garantit la terminaison et Smax évite de calculer dans le vide. Quand l'algorithme s'arrête, on sait seulement que le record n'a pas bougé depuis Smax générations.",
    ["**Valeur cible** : arrêt dès qu'elle est atteinte, mais on la connaît rarement.", "**Diversité minimale** : arrêt quand la population a convergé, au prix d'un calcul supplémentaire."]),
  H1("5. Fil rouge : un cycle complet pas à pas"),
  P(`Les tirages sont donnés à 3 décimales (générateur à graine fixe, graine ${F.cfg.graine}) : vous pouvez refaire chaque comparaison, et le simulateur du site rejoue les mêmes chiffres.`),
  H2("Étape 1 : population initiale, réparation, fitness, probabilités"),
  tabPop(F), esp(70),
  P(`Exemple pour le #2 : D + E + F + G pèse 6 + 1 + 4 + 7 = 18 > 16. Parmi les objets présents, F a le plus petit rapport (1,50) : on le retire et il reste 14 kg, valeur 15 + 3 + 16 = 34. Somme : Σf = ${c0.roulette.somme}, moyenne ${v(G[0].moyenne, 2)}, meilleur ${G[0].best}. Calcul de P₁ : 21 / 146 = 14,4 %.`),
  H2("Étapes 2 et 3 : sélection et croisement"),
  tabCouples(F), esp(70),
  P("Lecture du couple 1 : 0,508 tombe entre les cumuls 0,377 et 0,596, donc individu #3 ; 0,295 tombe entre 0,144 et 0,377, donc #2. Le tirage 0,824 ≥ 0,8 : pas de croisement. Pour le couple 2, le point vaut ⌊0,794 × 6⌋ + 1 = 5. La barre | marque la coupure."),
  H2("Étape 4 : mutation, puis réparation"),
  tabMut(F), esp(70),
  P("Seul l'enfant 1 mute : gène E (0,080) et gène G (0,044), en gras souligné. Il passe à A + D + G, soit 18 kg ; on retire G, de plus petit rapport parmi les objets présents, et il reste 11 kg, valeur 29. Le tirage 0,103 de l'enfant 5 ne mute pas, car 0,103 ≥ 0,10."),
  H2("Étape 5 : élitisme et test de boucle"),
  P(`Meilleur parent : ${G[0].best}. Meilleur enfant : ${G[1].best}. L'enfant est meilleur, donc pas de remplacement. Nouvelle population : ${c0.suivante.map(x => "`" + b(x.g) + "` (" + x.f + ")").join(", ")}. Le record passe à ${G[1].best}, stagnation = 0, t = 1 < 30 : on repart. La moyenne monte de ${v(G[0].moyenne, 2)} à ${v(G[1].moyenne, 2)}.`),
  H1P("6. Résultat et comparaison"),
  tab(["Génération", ...G.slice(0, 9).map(g => g.t)], [["Meilleure f", ...G.slice(0, 9).map(g => g.best)], ["Moyenne", ...G.slice(0, 9).map(g => v(g.moyenne, 1))]], [20, 10, 10, 10, 10, 10, 10, 10, 10, 10]), esp(70),
  img("courbe_fil_rouge.png", 500, 189, "Évolution de la meilleure fitness et de la moyenne"),
  leg("Figure 2 : évolution sur le fil rouge. La moyenne oscille : la mutation et le croisement peuvent dégrader des individus."),
  P(`L'optimum apparaît à la génération ${M.generation}. Dix générations sans progrès plus tard, à t = ${G.length - 1}, la stagnation atteint 10 et l'algorithme s'arrête.`),
  tab(["Méthode", "Chromosome", "Objets", "Poids", "Valeur"], [["Glouton (rapport décroissant)", b(F.glouton.g), noms(F.glouton.g, F.pb), F.glouton.p, F.glouton.f], [`Algorithme génétique (génération ${M.generation})`, b(M.g), noms(M.g, F.pb), M.p, M.f], ["Exact (énumération)", b(F.exact.g), noms(F.exact.g, F.pb), F.exact.p, F.exact.f]], [38, 16, 20, 10, 10], [1]), esp(70),
  P("Le glouton s'arrête à 39 avec un kilo inutilisé. L'algorithme génétique trouve 40 en échangeant l'eau contre l'oxygène. Ce succès dépend pourtant du hasard : avec ces réglages, 620 graines sur 1000 (graines 1 à 1000) atteignent 40. Sur les mêmes graines, N = 10 en donne 763 et N = 20 en donne 940, pour un calcul plus long à chaque génération."),
  H1("7. Outils en ligne"),
  new Paragraph({ spacing: { after: 90 }, children: [t("Outil de résolution : "), lien("0/1 Knapsack Problem Solver", OUTIL), t(". Saisir la capacité 16 et les sept couples (poids, valeur), puis « Solve ». Le mode « Solve (Step-by-Step) » montre le raisonnement. L'outil résout le problème par programmation dynamique, donc de façon exacte. Il confirme l'optimum : valeur 40, objets 1, 2, 5 et 7, soit A, B, E et G.")] }),
  img("outil_en_ligne_court.png", 400, 245, "Résultat de l'outil en ligne : valeur 40, poids 16"),
  leg("Figure 3 : l'outil en ligne appliqué au fil rouge (capture du 06/11/2026)."),
  new Paragraph({ spacing: { after: 90 }, children: [t("Notre simulateur : "), lien(SITE + "#simulateur", SITE + "#simulateur"), t(". Le bouton « Fil rouge » redonne exactement les chiffres ci-dessus, génération par génération. Changer la graine ou pm montre l'effet des réglages.")] }),
  P("Le site reprend le fil rouge sous forme de parcours guidé : 10 pages courtes, une étape de l'algorithme par page (population, évaluation, sélection, croisement, mutation, génération suivante), avec les chiffres du cycle 1. Il ajoute ce que le papier ne permet pas : un défi où l'on compose son propre chargement, la roulette dessinée avec les six tirages, un couple rejoué au ralenti, une page « Trouve l'erreur » et un quiz corrigé de 8 questions. Les deux exercices de ce document y sont repris avec leur correction à déplier. La mallette réseau a en plus une auto-correction : on saisit ses fitness et sa nouvelle population, et le site indique ce qui est juste."),
  qr(),
  leg("Figure 4 : QR code vers le site, à projeter pendant la séance."),
  new Paragraph({ spacing: { after: 90 }, children: [t("Fiche mémo d'une page A4, à imprimer pour le monitorat : "), lien(SITE + "memo.html", SITE + "memo.html"), t(". Elle reprend les réglages, les formules à savoir refaire, les résultats du fil rouge et les pièges fréquents.")] }),
  img("simulateur_court.png", 340, 264, "Simulateur du site à la génération 7"),
  leg("Figure 5 : le simulateur à la génération 7, où le record de 40 apparaît."),
  H1("8. Pièges fréquents"),
  L("Oublier de réparer après la mutation : le sac peut redevenir trop lourd."),
  L("Calculer les probabilités sur les poids ou sur les fitness avant réparation."),
  L("Confondre pc, appliqué par couple, et pm, appliqué par gène."),
  L("Conclure à l'optimalité parce que l'algorithme s'est arrêté."),
  L("Retirer l'objet le plus lourd lors de la réparation : la règle vise le plus petit rapport valeur/poids."),
  P("Sur le site, la section « Trouve l'erreur » reprend ces pièges sur les chiffres du fil rouge : dans chaque calcul, une ligne est fausse et il faut la repérer."),
  H1("Références"),
  new Paragraph({ numbering: { reference: "puces", level: 0 }, spacing: { after: 30 }, children: [lien("Wikipédia, Algorithme génétique", "https://fr.wikipedia.org/wiki/Algorithme_g%C3%A9n%C3%A9tique"), t(" (consulté le 03/12/2026)")] }),
  new Paragraph({ numbering: { reference: "puces", level: 0 }, spacing: { after: 30 }, children: [lien("Wikipédia, Problème du sac à dos", "https://fr.wikipedia.org/wiki/Probl%C3%A8me_du_sac_%C3%A0_dos"), t(" (consulté le 03/12/2026)")] }),
  L("J. H. Holland, Adaptation in Natural and Artificial Systems, Ann Arbor, University of Michigan Press, 1975."),
  L("D. E. Goldberg, Genetic Algorithms in Search, Optimization and Machine Learning, Reading (Massachusetts), Addison-Wesley, 1989."),
  L("H. Kellerer, U. Pferschy, D. Pisinger, Knapsack Problems, Berlin, Springer, 2004, DOI 10.1007/978-3-540-24777-7."),
  new Paragraph({ numbering: { reference: "puces", level: 0 }, spacing: { after: 30 }, children: [lien("0/1 Knapsack Problem Solver (outil en ligne)", OUTIL)] }),
  L("Le fil rouge et les deux exercices sont originaux. Leurs calculs sont vérifiés par script (dossier verification/ du dépôt)."),
];
const cx = E.run.cycles[0], Px = E.run.generations[0].pop, el = cx.elitisme;
const annexe = [
  new Paragraph({ children: [new PageBreak()] }),
  H1("Annexe : méthode pour dérouler un cycle à la main"),
  P("Les deux exercices qui suivent se font avec cette méthode. On refait les six gestes dans cet ordre, en écrivant chaque calcul."),
  L("**1. Poids et réparation.** On additionne les poids des objets à 1. Si le total dépasse la capacité, on enlève l'objet pris qui a le plus petit rapport valeur/poids (lettre la plus basse à égalité), et on recommence."),
  L("**2. Note (fitness).** On additionne les valeurs des objets qui restent."),
  L("**3. Roulette.** On calcule le total des notes, puis Pᵢ = fᵢ / Σf pour chaque individu et les probabilités cumulées."),
  L("**4. Parents.** Pour chaque nombre tiré r, le parent est le premier individu dont le cumul est strictement supérieur à r."),
  L("**5. Croisement puis mutation.** Si le tirage est inférieur à pc, on coupe après le gène ⌊r × (n − 1)⌋ + 1 et on échange les fins de chromosome. Puis chaque gène dont le tirage est inférieur à pm bascule (0 ↔ 1), et on répare si besoin."),
  L("**6. Remplacement et test de boucle.** Si le meilleur parent est strictement meilleur que le meilleur enfant, il remplace le pire enfant. Puis t + 1, stagnation remise à 0 en cas de nouveau record (sinon + 1), et on continue tant que t < Gmax et stagnation < Smax."),
  P("Erreurs fréquentes : calculer la roulette avant réparation, retirer l'objet le plus lourd, oublier de réparer après une mutation, croiser les chromosomes tirés au lieu des chromosomes réparés. Des exercices courts sur chaque geste et un sujet type corrigé sont en ligne : " + SITE + "entrainement.html"),
  H1("Exercice complémentaire 1 : la mallette du technicien réseau (15 minutes)"),
  P(`Un technicien réseau part en intervention avec une mallette limitée à **${E.pb.C} kg**. Il doit choisir parmi cinq équipements (valeur = utilité pour l'intervention).`),
  objets(E.pb), esp(70),
  P("Appliquez les choix du cours : réparation, roulette, croisement à 1 point avec point = ⌊r × 4⌋ + 1, pc = 0,8, pm = 0,10, élitisme. N = 4. Effectuez **un cycle complet** avec les données suivantes."),
  P("**Population tirée :** " + Px.map((x, i) => `#${i + 1} \`${b(x.brut)}\``).join(", ") + "."),
  tab(["Couple", "Tirage parent 1", "Tirage parent 2", "Tirage pc", "Tirage point"], cx.couples.map((k, i) => [i + 1, v(k.r1, 3), v(k.r2, 3), v(k.rc, 3), k.croise ? v(k.rp, 3) : "inutile"]), [12, 22, 22, 22, 22]), esp(70),
  tab(["Enfant", "Tirages de mutation (A à E)"], cx.enfants.map((x, i) => [i + 1, x.tm.map(r => v(r, 3)).join(" ; ")]), [15, 85]), esp(70),
  L("Q1. Réparez si nécessaire, calculez poids et fitness."), L("Q2. Calculez Pᵢ et les cumuls."), L("Q3. Identifiez les parents de chaque couple."), L("Q4. Réalisez les croisements."), L("Q5. Appliquez les mutations, puis réparez."), L("Q6. Appliquez l'élitisme et donnez la nouvelle population."), L("Q7. Comparez au glouton et à l'optimum, et dites s'il faut continuer."),
  H1P("Correction de l'exercice 1"),
  H2("Q1. Réparer et noter"),
  tab(["#", "Tiré", "Poids", "Réparation", "Après", "Note"], Px.map((x, i) => [i + 1, b(x.brut), CALC.poids(x.brut, E.pb.objets), CALC.reparation(x.brut, x.retires, E.pb.objets, E.pb.C), b(x.g), CALC.valeur(x.g, E.pb.objets)]), [4, 9, 14, 45, 9, 14], [1, 4]), esp(60),
  H2("Q2. Roulette"),
  P("Total des notes : " + CALC.total(Px.map(x => x.f)) + "."),
  tab(["#", "Note", "Pᵢ = f ÷ total", "Limite (cumul)"], Px.map((x, i) => [i + 1, x.f, CALC.part(x.f, cx.roulette.somme), CALC.limite(Px.map(y => y.f), i, cx.roulette.somme)]), [6, 10, 34, 50]), esp(60),
  H2("Q3. Couples"),
  tab(["Couple", "Parent 1", "Parent 2"], cx.couples.map((k, i) => [i + 1, CALC.choix(k.r1, cx.roulette.cumuls, k.i1, null, 3), CALC.choix(k.r2, cx.roulette.cumuls, k.i2, null, 3)]), [10, 45, 45]), esp(60),
  H2("Q4. Croisement"),
  tab(["Couple", "On croise ?", "Point de coupure", "Échange des morceaux"], cx.couples.map((k, i) => [i + 1, v(k.rc, 3) + (k.croise ? " < 0,80 : oui" : " ≥ 0,80 : non"), k.croise ? CALC.point(k.rp, E.pb.objets.length, 3) : "-", CALC.croisement(Px[k.i1].g, Px[k.i2].g, k.point)]), [8, 18, 30, 44]), esp(60),
  H2("Q5. Mutation, puis réparation"),
  tab(["N°", "Tirages comparés à 0,10", "Après", "Poids", "Réparation", "Note"], cx.enfants.map((x, i) => [i + 1, CALC.mutation(x.avantMut, x.tm, E.pb.objets, 0.1, 3), mutRuns(x), CALC.poids(x.brut, E.pb.objets), CALC.reparation(x.brut, x.retires, E.pb.objets, E.pb.C), CALC.valeur(x.g, E.pb.objets)]), [6, 24, 9, 13, 36, 12], [2]), esp(60),
  H2("Q6. Élitisme et nouvelle population"),
  P(`Meilleur parent = max(${Px.map(x => x.f).join(" ; ")}) = ${Px[el.parent].f} (#${el.parent + 1}). Meilleur enfant = max(${cx.enfants.map(x => x.f).join(" ; ")}) = ${Math.max(...cx.enfants.map(x => x.f))}. Comme ${Px[el.parent].f} > ${Math.max(...cx.enfants.map(x => x.f))}, le parent remplace le plus mauvais enfant, min(${cx.enfants.map(x => x.f).join(" ; ")}) = ${cx.enfants[el.remplace].f} (enfant ${el.remplace + 1}). Nouvelle population : ${cx.suivante.map(x => "`" + b(x.g) + "` (" + x.f + ")").join(", ")}.`),
  P(`Moyenne avant : ${CALC.moyenne(Px.map(x => x.f))}. Moyenne après : ${CALC.moyenne(cx.suivante.map(x => x.f))}.`),
  H2("Q7. Comparaison"),
  P(`Glouton : ${noms(E.glouton.g, E.pb)}, ${CALC.poids(E.glouton.g, E.pb.objets)}, valeur ${CALC.valeur(E.glouton.g, E.pb.objets)}. Optimum, en énumérant les 2⁵ = 32 cas : ${noms(E.exact.g, E.pb)}, ${CALC.poids(E.exact.g, E.pb.objets)}, valeur ${CALC.valeur(E.exact.g, E.pb.objets)}. Après ce cycle, le meilleur vaut ${E.run.meilleur.f} : mieux que le glouton, mais pas l'optimum. Le record n'a pas été battu, donc stagnation = 0 + 1 = 1 ; t = 0 + 1 = 1. Test : 1 < 30 et 1 < 10, on continue.`),
];

// ---------- Exercice 2 : la valise low cost (variante pénalité, sans élitisme) ----------
const VA = { C: 10, objets: [["1", "Ordinateur", 4, 10], ["2", "Chaussures", 3, 4], ["3", "Pull", 2, 5], ["4", "Trousse de toilette", 1, 6], ["5", "Livres", 3, 3], ["6", "Appareil photo", 2, 7]].map(([id, nom, p, v]) => ({ id, nom, p, v })) };
const VAL = (() => {
  const ev = g => { const p = VA.objets.reduce((a, o, i) => a + (g[i] === "1" ? o.p : 0), 0), u = VA.objets.reduce((a, o, i) => a + (g[i] === "1" ? o.v : 0), 0); return { g, p, u, f: p <= VA.C ? u : 0 }; };
  const pop = ["100101", "011010", "110110", "001011"].map(ev);
  const S = pop.reduce((a, x) => a + x.f, 0); let c = 0; const cum = pop.map(x => (c += x.f / S));
  const tire = r => cum.findIndex(q => q > r);
  const tir = [0.21, 0.85, 0.55, 0.40], par = tir.map(tire), coupes = [3, 2];
  const enf = []; [[par[0], par[1]], [par[2], par[3]]].forEach(([a, b2], k) => { const x = pop[a].g, y = pop[b2].g, q = coupes[k]; enf.push({ g: x.slice(0, q) + y.slice(q), k, q }, { g: y.slice(0, q) + x.slice(q), k, q }); });
  const tm = [0.07, 0.52, 0.33, 0.91, 0.18, 0.64];
  const mute = enf[1].g.split("").map((x, i) => (tm[i] < 0.10 ? (x === "1" ? "0" : "1") : x)).join("");
  let opt = ev("000000"); for (let m = 0; m < 64; m++) { const e = ev(m.toString(2).padStart(6, "0")); if (e.f > opt.f) opt = e; }
  return { ev, pop, S, cum, tir, par, enf: enf.map(e => ({ ...e, ...ev(e.g) })), tm, mute: ev(mute), avant: ev(enf[1].g), opt };
})();
const nomsVA = g => VA.objets.filter((_, i) => g[i] === "1").map(o => o.nom.toLowerCase()).join(", ");
const exo2 = [
  H1P("Exercice complémentaire 2 : la valise low cost (15 minutes)"),
  P(`Week-end avec une compagnie low cost : le bagage cabine est limité à **${VA.C} kg**. Six affaires attendent sur le lit, chacune avec une note d'utilité.`),
  tab(["Gène", "Objet", "Poids (kg)", "Utilité", "Utilité / poids"], VA.objets.map(o => [o.id, o.nom, o.p, o.v, v(o.v / o.p, 2)]), [8, 40, 16, 16, 20]), esp(60),
  P("**Variante à repérer.** Ici, une valise trop lourde n'est pas réparée : sa fitness vaut 0 (pénalité, alternative vue en 4.2). Pas d'élitisme. Le reste ne change pas : roulette, croisement à 1 point avec pc = 0,8, pm = 0,10 par gène. N = 4."),
  P("**Population :** " + VAL.pop.map((x, i) => `I${i + 1} \`${x.g}\``).join(", ") + ". **Tirages :** roulette " + VAL.tir.map(r => v(r, 2)).join(" ; ") + " (parents 1 et 2 = couple 1) ; pc : 0,35 et 0,62 ; coupure après le gène 3 (couple 1) et après le gène 2 (couple 2) ; mutation de l'enfant 2 : " + VAL.tm.map(r => v(r, 2)).join(" ; ") + " ; aucun tirage sous 0,10 pour les autres enfants."),
  L("Q1. Que signifie `100101` ? Calculez poids, utilité et fitness de I1 à I4."), L("Q2. Calculez Pᵢ et les cumuls, puis formez les couples."), L("Q3. Croisez et évaluez les enfants, puis appliquez la mutation."), L("Q4. Comparez le meilleur avant et après. Combien de valises faudrait-il tester en force brute ?"),
  H2("Correction de l'exercice 2"),
  P(`Q1. \`100101\` : les gènes 1, 4 et 6 sont à 1, donc ${nomsVA("100101")}. Poids et utilité = sommes des objets à 1 ; au-delà de ${VA.C} kg, la fitness vaut 0 (pénalité).`),
  tab(["Individu", "Chromosome", "Poids", "Utilité", "Fitness"], VAL.pop.map((x, i) => [`I${i + 1}`, x.g, CALC.poids(x.g, VA.objets), CALC.valeur(x.g, VA.objets), x.p > VA.C ? `${x.p} > ${VA.C} : 0 (pénalité)` : `${x.p} ≤ ${VA.C} : ${x.f}`]), [10, 14, 26, 26, 24], [1]), esp(60),
  P(`Q2. Total des fitness : ${CALC.total(VAL.pop.map(x => x.f))}.`),
  tab(["Individu", "Pᵢ = f ÷ total", "Limite (cumul)"], VAL.pop.map((x, i) => [`I${i + 1}`, CALC.part(x.f, VAL.S), CALC.limite(VAL.pop.map(y => y.f), i, VAL.S)]), [14, 36, 50]), esp(60),
  P(`I3 a une case de taille 0 : il ne peut jamais être tiré. ` + VAL.tir.map((r, j) => CALC.choix(r, VAL.cum, VAL.par[j], i => "I" + (i + 1), 2)).join(" ; ") + `. Couple 1 = I${VAL.par[0] + 1} × I${VAL.par[1] + 1}, couple 2 = I${VAL.par[2] + 1} × I${VAL.par[3] + 1}.`),
  P(`Q3. 0,35 < 0,80 et 0,62 < 0,80 : les deux couples croisent. Couple 1 : ${CALC.croisement(VAL.pop[VAL.par[0]].g, VAL.pop[VAL.par[1]].g, 3)}. Couple 2 : ${CALC.croisement(VAL.pop[VAL.par[2]].g, VAL.pop[VAL.par[3]].g, 2)}.`),
  tab(["Enfant", "Chromosome", "Poids", "Utilité", "Fitness"], VAL.enf.map((e, i) => [`E${i + 1}`, coupe(e.g.split(""), e.q), CALC.poids(e.g, VA.objets), CALC.valeur(e.g, VA.objets), e.f]), [10, 18, 28, 28, 16], [1]), esp(60),
  P(`Aucun enfant ne bat I1 (${VAL.pop[0].f}). Mutation de E2, gène par gène : ${CALC.mutation(VAL.avant.g, VAL.tm, VA.objets.map(o => ({ id: "gène " + o.id + " :" })), 0.1, 2)}. \`${VAL.avant.g}\` devient \`${VAL.mute.g}\`, soit ${nomsVA(VAL.mute.g)} : ${CALC.poids(VAL.mute.g, VA.objets)} ≤ ${VA.C}, utilité ${CALC.valeur(VAL.mute.g, VA.objets)}, fitness **${VAL.mute.f}**.`),
  P(`Q4. Meilleur avant = max(${VAL.pop.map(x => x.f).join(" ; ")}) = ${Math.max(...VAL.pop.map(x => x.f))}. Meilleur après = max(${VAL.enf.map((e, i) => (i === 1 ? VAL.mute.f : e.f)).join(" ; ")}) = ${VAL.mute.f}. La force brute teste 2⁶ = 64 valises et confirme l'optimum ${VAL.opt.f} (\`${VAL.opt.g}\`). Ici, c'est une seule mutation, et non le croisement, qui trouve la meilleure solution. Avec la réparation du cours, I3 aurait perdu les livres (plus petit rapport : 3 ÷ 3 = 1) et serait resté dans la roulette avec 20 points.`),
];
const tete = (lvl, size, before, after, color) => ({ run: { font: FONT, size, bold: true, color }, paragraph: { spacing: { before, after }, keepNext: true, outlineLevel: lvl } });
const doc = new Document({
  creator: "Noa Morisseau", title: "Algorithme génétique sur le sac à dos binaire", language: { value: "fr-FR" },
  styles: { default: { document: { run: { font: FONT, size: 21, language: { value: "fr-FR" } } }, title: { run: { font: FONT, size: 36, bold: true, color: "B4431F" }, paragraph: { spacing: { before: 0, after: 80 } } }, heading1: tete(0, 26, 170, 70, "B4431F"), heading2: tete(1, 22, 110, 40, "25619E") } },
  numbering: { config: [{ reference: "puces", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 300, hanging: 200 } } } }] }] },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1000, bottom: 900, left: 1134, right: 1134 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [t("Sujet 7, algorithme génétique, page ", { size: 16, color: "5A606A" }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: "5A606A" })] })] }) },
    children: [...corps, ...annexe, ...exo2] }]
});
Packer.toBuffer(doc).then(buf => fs.writeFileSync(SORTIE, buf));
