# Algorithme génétique : problème du sac à dos binaire

Support de cours alternatif du sujet 7 (programmation linéaire avancée, IRA4 ESAIP). Sélection des parents par tournoi de taille 2, comme au contrôle.

**Site :** https://silax49.github.io/algo-genetique-sac-a-dos/

- `index.html`, `style.css`, `js/` : le cours, le simulateur du fil rouge (graine 1814), l'animation pas à pas d'un couple et le quiz (`js/interactif.js`), le défi (`js/defi.js`), « Trouve l'erreur » (`js/pieges.js`) et l'auto-correction de l'exercice de la mallette (`js/autocorr.js`). `js/ui.js` gère le thème clair / sombre, le sommaire actif et la carte d'accueil.
- `index.html` s'ouvre sur un accueil court, puis un parcours guidé de 10 pages (`js/parcours.js`) : le problème avec le défi, l'idée et le codage, puis une étape de l'algorithme par page (population, évaluation, sélection par tournoi avec les duels dessinés, croisement avec le couple au ralenti, mutation, génération suivante), le simulateur et le résultat. Viennent ensuite 5 pages d'exercices (mallette avec auto-correction, valise low cost, trouve l'erreur, quiz, sources). `js/pages.js` affiche une page à la fois, avec un compteur par partie. `js/logigramme.js` dessine le logigramme de l'algorithme à côté du parcours (colonne fixe sur ordinateur, repliable en haut sur téléphone) : l'étape de la page est en jaune, les étapes déjà vues en vert, chaque case mène à sa page.
- Identité visuelle « carnet de terrain » dans `style.css` : courbes de niveau (`images/topo.svg`), titres en Archivo, texte en Public Sans, bits en JetBrains Mono (`fonts/`, licence OFL). Bleu glacier pour agir, jaune balise pour signaler, rouge pour ce qui déborde.
- Mode présentateur pour expliquer le principe devant la classe : touche `P`, le bouton écran de la barre du haut ou `index.html?presentateur`. Le cours laisse la place à un diaporama de 14 diapos (`js/diapos.js`), du problème du drone jusqu'au résultat : un grand visuel animé par idée (sacs, réparation, duel du tournoi, coupure du croisement, gènes qui basculent, courbe des 20 générations, les 6 chromosomes de la génération 1), qui se dévoile par étapes, avec les chiffres du moteur. `→` / `Espace` / `Page ↓` avancent d'une étape puis d'une diapo, `←` recule, `F` plein écran, `B` écran noir, `T` chrono à zéro, `?` aide, `Échap` retour au cours. `N` ouvre `presentateur.html` (`js/notes-presentateur.js`) : notes en mots-clés par diapo, durée prévue, temps écoulé, boutons pour piloter la projection.
- `qr.html` : QR code à projeter ou imprimer, qui renvoie vers le site.
- `principe.html`, `js/principe.js` : la boucle de l'algorithme animée en six étapes (population, évaluation, tournoi, croisement, mutation, nouvelle génération) avec les chiffres du cycle 1 ; la lecture démarre à l'ouverture.
- `entrainement.html`, `js/entrainement.js` : entraînement à l'examen à la main (méthode en 6 gestes, 8 exercices courts dont 4 sur le tournoi, deux sujets type sur 20 points corrigés, feuille vierge à imprimer), recalculé par `verification/entrainement.py`.
- `js/calculs.js` : écrit chaque nombre des corrections avec son calcul (sommes de poids et d'utilités, réparation pas à pas, numéro tiré et duel de chaque tournoi, cases et limites de la roulette, point de coupure, échange des morceaux, mutation gène par gène, moyenne). Utilisé par le site (`js/site.js`, `js/valise.js`, `js/entrainement.js`, `js/revision.js`).
- `revision.html`, `js/revision.js` : réviser le contrôle du 15/01 (plan en 4 étapes, 10 points à cocher mémorisés dans le navigateur, quatre questions d'examen corrigées : cours à justifier, exécution du fil rouge à analyser, copie d'élève à corriger, sujet complet tiré au hasard à chaque clic, rejouable avec `revision.html?sujet=N`), recalculé par `verification/revision.py` (`--sujet` recalcule un sujet tiré au hasard à partir de son seul énoncé).
- `memo.html` : fiche mémo imprimable sur une page A4.
- `labo.html` : grandes instances et alternatives (roulette, pénalité, 2 points, uniforme).
- `verification/` : recalcul indépendant en Python et tests du site.
- `journal_sujet7.md` : suivi semaine par semaine.

## Vérifier les calculs

    node verification/generer.js
    python3 verification/verifier.py
    python3 verification/entrainement.py
    python3 verification/revision.py

Aucune dépendance pour le site : ouvrir `index.html` via un petit serveur local ou GitHub Pages.
