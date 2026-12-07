# Algorithme génétique : problème du sac à dos binaire

Support de cours alternatif du sujet 7 (programmation linéaire avancée, IRA4 ESAIP).

**Site :** https://silax49.github.io/algo-genetique-sac-a-dos/

- `index.html`, `style.css`, `js/` : le cours, le simulateur du fil rouge (graine 1814), l'animation pas à pas d'un couple et le quiz (`js/interactif.js`), le défi (`js/defi.js`), « Trouve l'erreur » (`js/pieges.js`) et l'auto-correction de l'exercice de la mallette (`js/autocorr.js`). `js/ui.js` gère le thème clair / sombre, le sommaire actif et la carte d'accueil.
- `index.html` s'ouvre sur un accueil, puis `js/pages.js` affiche une section par page (13 pages courtes, chacune avec sa barre de progression et ses boutons précédent / suivant, et sa propre adresse `index.html#id`). Les pages sont regroupées en quatre parties (Comprendre, Voir l'algorithme tourner, S'entraîner, Conclure) ; la partie 3 contient deux exercices corrigés : la mallette réseau (`js/site.js`) et la valise low cost (HTML statique, variante pénalité).
- Identité visuelle « carnet de terrain » dans `style.css` : courbes de niveau (`images/topo.svg`), titres en Archivo, texte en Public Sans, bits en JetBrains Mono (`fonts/`, licence OFL). Bleu glacier pour agir, jaune balise pour signaler, rouge pour ce qui déborde.
- `qr.html` : QR code à projeter ou imprimer, qui renvoie vers le site.
- `principe.html`, `js/principe.js` : la boucle de l'algorithme animée en six étapes (population, évaluation, roulette, croisement, mutation, nouvelle génération) avec les chiffres du cycle 1 ; la lecture démarre à l'ouverture.
- `memo.html` : fiche mémo imprimable sur une page A4.
- `labo.html` : grandes instances et alternatives (tournoi, pénalité, 2 points, uniforme).
- `cours-word/` : support Word daté et script qui le génère.
- `verification/` : recalcul indépendant en Python et tests du site.
- `journal_sujet7.md` : suivi semaine par semaine.

## Vérifier les calculs

    node verification/generer.js
    python3 verification/verifier.py
    python3 verification/verifier_docx.py cours-word/sujet7_cours_v2026-12-07.docx

Aucune dépendance pour le site : ouvrir `index.html` via un petit serveur local ou GitHub Pages.
