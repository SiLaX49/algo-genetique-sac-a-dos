# Algorithme génétique : problème du sac à dos binaire

Support de cours alternatif du sujet 7 (programmation linéaire avancée, IRA4 ESAIP). Sélection des parents par tournoi de taille 2, comme au contrôle.

**Site :** https://silax49.github.io/algo-genetique-sac-a-dos/

- `index.html`, `style.css`, `js/` : le cours, le simulateur du fil rouge (graine 1814), l'animation pas à pas d'un couple et le quiz (`js/interactif.js`), le défi (`js/defi.js`), « Trouve l'erreur » (`js/pieges.js`) et l'auto-correction de l'exercice de la mallette (`js/autocorr.js`). `js/ui.js` gère le thème clair / sombre, le sommaire actif et la carte d'accueil.
- `index.html` s'ouvre sur un accueil court, puis un parcours guidé de 10 pages (`js/parcours.js`) : le problème avec le défi, l'idée et le codage, puis une étape de l'algorithme par page (population, évaluation, sélection par tournoi avec les duels dessinés, croisement avec le couple au ralenti, mutation, génération suivante), le simulateur et le résultat. Viennent ensuite 5 pages d'exercices (mallette avec auto-correction, valise low cost, trouve l'erreur, quiz, sources). `js/pages.js` affiche une page à la fois, avec un compteur par partie. `js/logigramme.js` dessine le logigramme de l'algorithme à côté du parcours (colonne fixe sur ordinateur, repliable en haut sur téléphone) : l'étape de la page est en jaune, les étapes déjà vues en vert, chaque case mène à sa page.
- Identité visuelle « carnet de terrain » dans `style.css` : courbes de niveau (`images/topo.svg`), titres en Archivo, texte en Public Sans, bits en JetBrains Mono (`fonts/`, licence OFL). Bleu glacier pour agir, jaune balise pour signaler, rouge pour ce qui déborde.
- Mode présentateur (`js/presentateur.js`) pour projeter le cours : touche `P`, le bouton écran de la barre du haut ou `index.html?presentateur`. On présente le fil rouge : sur les 10 pages du parcours, les paragraphes, les « Pour aller plus loin » et les détails de calcul sont masqués ; il reste le titre, une phrase clé, l'état du drone à cette étape (« Fil rouge », chiffres tirés du moteur), les schémas, les tableaux et une formule. Sur les exercices : la consigne en une phrase, ce qui change par rapport au drone, les étapes numérotées, les données et les tirages. Texte agrandi, barre du haut masquée, navigation au clavier ou à la télécommande (`→` `←`, `Page ↓` fait défiler puis change de page), plein écran (`F`), écran noir (`B`), chrono (`T` pour le remettre à zéro), aide (`?`). `N` ouvre `presentateur.html` (`js/notes-presentateur.js`) : notes et durée prévue par page, page suivante, temps écoulé comparé au temps prévu, boutons pour piloter la projection depuis l'écran du portable.
- `qr.html` : QR code à projeter ou imprimer, qui renvoie vers le site.
- `principe.html`, `js/principe.js` : la boucle de l'algorithme animée en six étapes (population, évaluation, tournoi, croisement, mutation, nouvelle génération) avec les chiffres du cycle 1 ; la lecture démarre à l'ouverture.
- `entrainement.html`, `js/entrainement.js` : entraînement à l'examen à la main (méthode en 6 gestes, 8 exercices courts dont 4 sur le tournoi, deux sujets type sur 20 points corrigés, feuille vierge à imprimer), recalculé par `verification/entrainement.py`.
- `js/calculs.js` : écrit chaque nombre des corrections avec son calcul (sommes de poids et d'utilités, réparation pas à pas, numéro tiré et duel de chaque tournoi, cases et limites de la roulette, point de coupure, échange des morceaux, mutation gène par gène, moyenne). Utilisé par le site (`js/site.js`, `js/valise.js`, `js/entrainement.js`) et par le Word (`cours-word/construire_docx.js`).
- `memo.html` : fiche mémo imprimable sur une page A4.
- `labo.html` : grandes instances et alternatives (roulette, pénalité, 2 points, uniforme).
- `verification/` : recalcul indépendant en Python et tests du site.
- `journal_sujet7.md` : suivi semaine par semaine.

## Vérifier les calculs

    node verification/generer.js
    python3 verification/verifier.py
    python3 verification/verifier_docx.py cours-word/sujet7_cours_v2026-12-07.docx

Aucune dépendance pour le site : ouvrir `index.html` via un petit serveur local ou GitHub Pages.
