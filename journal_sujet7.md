# Journal du sujet 7

## 06/11/2026 : semaine ISO 45, humaniser : non (semaine impaire)

**Site**
- Nouvelle page `index.html` : cours complet, phases avec choix et alternatives, cycle à la main, bilan, exercice avec correction, références.
- Simulateur du fil rouge à graine fixe (1814), génération par génération, avec courbe et comparaison au glouton et à l'optimum.
- L'ancien simulateur devient `labo.html`, avec roulette ajoutée et réglages par défaut alignés sur le cours (roulette, 1 point, pc = 0,8, élitisme 1, réparation). Sa mutation par défaut reste à 2 % par gène car l'instance a 40 objets, et ses nombres ne sont pas arrondis à 3 décimales.

**Word**
- Première version : `cours-word/sujet7_cours_v2026-11-06.docx`, 5 pages de cours + 2 pages d'annexe (rendu LibreOffice, à recontrôler dans Word).

**Données fixées**
- Fil rouge : drone de secours, C = 16, 7 objets, N = 6, pc = 0,8, pm = 0,10, Gmax = 30, Smax = 10, graine 1814. Résultat : 40 à la génération 7, arrêt à t = 17. Glouton 39, optimum 40.
- Exercice : mallette réseau, C = 10, 5 objets, N = 4, graine 8414, un cycle. Meilleur 20, glouton 19, optimum 21.

**Vérification**
- Moteur JS, recalcul Python indépendant, simulateur (Playwright, aucune erreur JS, pas de débordement à 390 px) et contenu du Word : concordants. Aucune erreur restante.
- Outil en ligne : 40, objets 1, 2, 5, 7 (capture du 06/11/2026). Il utilise la programmation dynamique, pas un algorithme génétique.
- 620 graines sur 1000 (1 à 1000) atteignent 40.

**Blocages à la date de cette entrée**
- Push refusé : le dépôt n'est pas autorisé en écriture pour la tâche planifiée, et l'outil add_repo n'était pas disponible.
- `https://silax49.github.io/algo-genetique-sac-a-dos/` répondait 404 : vérifier que Pages est activé.

**À valider par le groupe ou le prof**
- Choix : réparation plutôt que pénalité, N = 6, pm = 0,10 au lieu de 1/n.
- Outil en ligne exact accepté alors que le sujet porte sur un algorithme génétique ?
- Noms du groupe à compléter dans le Word. Fiche de déclaration d'usage de l'IA à joindre au dépôt Moodle.
- Références (Holland, Goldberg, Kellerer et al.) citées de mémoire, à contrôler avant dépôt.

**Pour la suite** : quiz, animation du croisement, mini-défi « bats l'algo », fiche mémo, page pièges. Semaine paire : passe humaniser.

## 06/11/2026 (second passage, test de la tâche planifiée) : semaine ISO 45, humaniser : non (semaine impaire)

**Contexte** : la PR de la semaine 45 (SiLaX49/algo-genetique-sac-a-dos#1) est fusionnée et le site est en ligne. Ce passage sert aussi à tester la nouvelle tâche planifiée du jeudi 11h45, qui travaille sur une branche et ouvre une PR.

**Site**
- Nouvelle section « Croisement et mutation au ralenti » (`#animation`) : on rejoue un couple du cycle 1, au choix, en 4 ou 5 étapes (parents, test de croisement, échange des queues, mutation, réparation). Un trait coloré sous chaque gène montre son parent d'origine.
- Nouvelle section « Quiz » (`#auto-eval`) : 8 questions avec correction rédigée (probabilité de roulette, choix d'un parent, test pc, point de coupure, réparation, élitisme, rôle de la mutation, sens du critère d'arrêt). Les chiffres viennent du moteur, rien n'est écrit en dur.
- Code dans `js/interactif.js`, liens ajoutés au sommaire.

**Word** : pas de nouvelle version. La v2026-11-06 date d'aujourd'hui, et une nouvelle version porterait le même nom. Les deux ajouts sont propres au site.

**Vérification**
- `verifier.py`, `verifier_docx.py` : OK, données inchangées.
- `test_site.js` étendu : pour chacun des 3 couples, la dernière étape de l'animation affiche les enfants finaux du moteur ; le quiz a 8 questions, 8 / 8 avec les bonnes réponses, correction de la question 1 = 34 / 146 = 23,3 %. Aucune erreur JavaScript, pas de débordement à 390 px.
- Aucune erreur trouvée dans les calculs.

**À valider par le groupe ou le prof** : les points de l'entrée précédente restent ouverts (choix N = 6 et pm = 0,10, outil en ligne exact, références citées de mémoire, noms du groupe, fiche IA).

**Pour la suite** : mini-défi « bats l'algo », fiche mémo imprimable, page pièges fréquents. Prochain passage le 12/11 (semaine 46, paire) : humaniser.

## 12/11/2026 : semaine ISO 46, humaniser : oui (semaine paire)

**Site**
- Nouvelle section « Défi » (`#defi`, `js/defi.js`) : on compose son chargement objet par objet, le chromosome, le poids et l'utilité se mettent à jour, et un message compare au glouton (39), à l'algorithme génétique du fil rouge (40) et à l'optimum. Les références sont calculées par le moteur.
- Passe humaniser sur le texte visible rédigé en HTML : accroche, problème, introduction des phases, note sur l'arrêt, animation, bilan, outil en ligne, quiz. Les textes produits par le JavaScript (corrections du quiz, phrases du cycle) n'ont pas été touchés, comme le demande la consigne.

**Word** : nouvelle version `cours-word/sujet7_cours_v2026-11-12.docx` (la v2026-11-06 est conservée).
- Humaniser sur le texte : objectif du chapitre, raison du critère d'arrêt, outil en ligne (suppression des tournures « pas A, mais B »).
- Ajout chiffré : sur les graines 1 à 1000, N = 10 atteint 40 dans 763 cas et N = 20 dans 940 cas (contre 620 pour N = 6). La phrase « augmenter N améliore ce taux » n'avait pas de chiffre.
- Ajout d'un paragraphe sur les outils interactifs du site (animation, quiz, défi).
- 7 pages sous LibreOffice : 5 de cours, 2 d'annexe.

**Vérification**
- `verifier.py`, `verifier_docx.py` sur les deux versions du Word : OK.
- `test_site.js` étendu au défi (A + B + E + G = 16 kg et 40 points reconnu comme optimum, surcharge de 6 kg détectée en ajoutant D, bouton vider). Aucune erreur JavaScript, pas de débordement à 390 px.
- Taux de réussite par taille de population recalculés par script (moteur `js/ag.js`).
- Aucune erreur trouvée dans les calculs.

**À valider par le groupe ou le prof** : toujours ouverts (choix N = 6 et pm = 0,10, outil en ligne exact, références citées de mémoire, noms du groupe, fiche IA). Le style du Word (titres en couleur, gras) n'a pas été changé : à décider si on veut un rendu plus sobre.

**Pour la suite** : fiche mémo imprimable, page pièges fréquents sur le site. Prochain passage le 19/11 (semaine 47, impaire) : travail de fond.

## 19/11/2026 : semaine ISO 47, humaniser : non (semaine impaire)

**Site**
- Nouvelle page `memo.html` : fiche mémo imprimable sur une page A4 (problème, réglages, boucle, formules à savoir refaire, résultats du fil rouge, six pièges fréquents). Les chiffres (exemple de chromosome, ordre de réparation, glouton, AG, optimum, nombre de points réalisables) sont calculés par le moteur. Lien « Fiche mémo » ajouté au sommaire du cours.

**Word** : nouvelle version `cours-word/sujet7_cours_v2026-11-19.docx` (les versions du 06/11 et du 12/11 sont conservées).
- Ajout du lien vers la fiche mémo dans la partie « Outils en ligne ».
- 7 pages sous LibreOffice : 5 de cours, 2 d'annexe.

**Vérification**
- `verifier.py` : OK. `verifier_docx.py` sur les trois versions du Word : OK.
- `test_site.js` étendu à la fiche mémo : tableau des résultats et ordre de réparation identiques au moteur, impression sur exactement 1 page A4, pas de débordement à 390 px (un débordement de 22 px trouvé puis corrigé avant le commit). Aucune erreur JavaScript.
- Aucune erreur trouvée dans les calculs.

**À valider par le groupe ou le prof** : toujours ouverts (choix N = 6 et pm = 0,10, outil en ligne exact, références citées de mémoire, noms du groupe, fiche IA, style du Word). Il reste moins de trois semaines avant le dépôt Moodle du 08/12.

**Pour la suite** : section « pièges fréquents » interactive sur le site (trouver l'erreur dans un calcul). Prochain passage le 26/11 (semaine 48, paire) : humaniser, dont la fiche mémo.

## 26/11/2026 : semaine ISO 48, humaniser : oui (semaine paire)

**Site**
- Nouvelle section « Trouve l'erreur » (`#pieges`, `js/pieges.js`) : quatre calculs du fil rouge, chacun avec une ligne fausse à repérer (roulette calculée sur les poids, réparation qui retire l'objet le plus lourd, réparation oubliée après mutation, mutation sautée parce qu'il n'y a pas eu de croisement). Les corrections affichent les vrais chiffres du moteur.
- Passe humaniser : fiche mémo (sous-titre, deux pièges reformulés sans « au lieu de ») et une phrase du défi. Le reste du texte visible avait été repris en semaine 46.

**Word** : nouvelle version `cours-word/sujet7_cours_v2026-11-26.docx` (versions précédentes conservées).
- Humaniser : justification de N = 6 et un piège reformulés.
- Ajout d'un renvoi vers la section « Trouve l'erreur » du site, dans la partie « Pièges fréquents ».
- 7 pages sous LibreOffice : 5 de cours, 2 d'annexe.

**Vérification**
- `verifier.py` : OK. `verifier_docx.py` sur les quatre versions du Word : OK.
- `test_site.js` étendu : les 4 cas de « Trouve l'erreur » donnent 4 / 4 avec les bonnes lignes, et les corrections contiennent 34 / 146 = 23,3 %, le retrait de F, la fitness 29 après réparation et la mutation sur E et G. Fiche mémo toujours sur 1 page A4. Aucune erreur JavaScript, pas de débordement à 390 px.
- Aucune erreur trouvée dans les calculs.

**À valider par le groupe ou le prof** : toujours ouverts (choix N = 6 et pm = 0,10, outil en ligne exact, références citées de mémoire, noms du groupe, fiche IA, style du Word). Le prochain passage (03/12) est le dernier avant le dépôt Moodle du 08/12 : ces points doivent être tranchés d'ici là.

**Pour la suite** : 03/12 (semaine 49, impaire), relecture finale du Word avant dépôt. Du 08 au 11/12, fiche d'animation orale.

## 03/12/2026 : semaine ISO 49, humaniser : non (semaine impaire)

**Entre le 26/11 et le 03/12** : les PR #6, #7 et #8 ont été fusionnées depuis d'autres sessions (nouveau design du site, page `principe.html` avec la boucle animée, `js/ui.js`, refonte de `labo.html`). Elles n'avaient pas d'entrée dans ce journal. Les vérifications de cette semaine portent sur ce nouvel état : tout passe.

**Site**
- Auto-correction de l'exercice (`js/autocorr.js`, dans la section Exercice, avant la correction) : on saisit les fitness de la question 1 et la nouvelle population de la question 6, le site dit ce qui est juste, compte les cases vides et donne une piste pour chaque erreur (réparation oubliée, mutation, point de coupure, élitisme). Réponses attendues calculées par le moteur.

**Word** : nouvelle version `cours-word/sujet7_cours_v2026-12-03.docx`, prévue pour le dépôt Moodle du 08/12 (versions précédentes conservées).
- Références vérifiées en ligne le 03/12 : Holland 1975 (Ann Arbor, University of Michigan Press), Goldberg 1989 (Reading, Addison-Wesley), Kellerer, Pferschy et Pisinger 2004 (Berlin, Springer, DOI 10.1007/978-3-540-24777-7). Lieux d'édition et DOI ajoutés, date de consultation ajoutée aux deux pages Wikipédia.
- Mention de l'auto-correction de l'exercice dans la partie « Outils en ligne ».
- 7 pages sous LibreOffice : 5 de cours, 2 d'annexe.

**Vérification**
- `verifier.py` : OK. `verifier_docx.py` sur les cinq versions du Word : OK.
- `test_site.js` étendu : les réponses du moteur donnent 12 / 12, une fitness fausse sur l'individu réparé donne 11 / 12 avec l'indice « As-tu réparé ? ». Aucune erreur JavaScript, pas de débordement à 390 px.
- Liens du Word : les deux pages Wikipédia, le site et la fiche mémo répondent 200. L'outil en ligne (web-apps.thecoatlessprofessor.com) échoue depuis le conteneur sur une erreur de certificat TLS, alors que le certificat présenté couvre bien ce nom : la cause peut être le proxy du conteneur. À vérifier dans un navigateur avant le dépôt.
- Aucune erreur trouvée dans les calculs.

**À trancher avant le dépôt Moodle du 08/12 à 8h30**
- Noms du groupe : le Word affiche encore « [membres à compléter] ».
- Fiche de déclaration d'usage de l'IA à joindre.
- Lien de l'outil en ligne à ouvrir dans un navigateur.
- Choix N = 6 et pm = 0,10, outil exact accepté par le prof, style du Word (titres en couleur).
- Références : vérifiées, point clos.

**Pour la suite** : à partir du 08/12, plus de modification du Word ; fiche d'animation orale pour le 11/12 dans `cours-word/`.
