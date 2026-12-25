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

## 06/12/2026 : ajout manuel (hors tâche planifiée)

**Site**
- Page du cours découpée en quatre parties : Comprendre (problème, principe, phases), Voir l'algorithme tourner (cycle à la main, animation, simulateur), S'entraîner (défi, deux exercices, trouve l'erreur, quiz), Conclure (bilan, références). Plan en cartes sous l'accueil, bandeau de couleur par partie, sommaire groupé par partie, sections numérotées 1.1 à 4.2. Le bilan passe en partie 4.
- Nouvel exercice 2 « La valise low cost » (`#valise`) : C = 10 kg, 6 objets, N = 4, variante pénalité (fitness 0 si trop lourd), sans élitisme, tirages fournis. Correction : le meilleur passe de 23 à 28 grâce à une mutation sur l'enfant E2 ; 28 est l'optimum (64 valises testées).
- Nouvelle page `qr.html` : QR code (SVG en dur, aucune dépendance) vers https://silax49.github.io/algo-genetique-sac-a-dos/, imprimable. Lien « QR code » ajouté dans la barre de toutes les pages.

**Vérification** : `test_site.js` OK, QR décodé avec OpenCV, aucun débordement à 390 px, calculs de la valise recalculés en Python.
- Plus de défilement d'un seul bloc : `js/pages.js` affiche l'accueil (hero et plan), puis une section par page, 13 pages en tout. Chaque page montre sa partie, « Page k sur 13 », une barre de progression et des boutons précédent / suivant. Les liens internes (`#simulateur`, `#defi`...) ouvrent la bonne page. Sans JavaScript ou à l'impression, tout reste affiché. `test_site.js` navigue maintenant page par page et vérifie les 13 pages.

**Word** : nouvelle version `cours-word/sujet7_cours_v2026-12-06.docx`, prête pour le dépôt du 08/12 (versions précédentes conservées).
- Le document suit le découpage du site (comprendre, voir tourner, s'entraîner) et l'annonce dès l'objectif.
- L'annexe devient « Exercice complémentaire 1 : la mallette du technicien réseau », avec sa correction.
- Nouvel « Exercice complémentaire 2 : la valise low cost », énoncé et correction sur une page. Les chiffres sont calculés par `construire_docx.js` (aucun saisi à la main) et identiques à la section `#valise` du site.
- Section 7 : nom du bouton corrigé (« Fil rouge »), organisation du site en 13 pages, QR code vers le site (`images/qr_site.png`, décodé et vérifié).
- 8 pages sous LibreOffice, la limite du sujet. `verifier_docx.py` : OK.

**Reste à faire avant le dépôt** : noms du groupe à la place de « [membres à compléter] », fiche de déclaration d'usage de l'IA, ouverture dans Word pour contrôler la mise en page (rendu vérifié sous LibreOffice).

## 07/12/2026 : résolution du conflit de la PR #9 (hors passage hebdomadaire)

La PR #9 (semaine 49) était en conflit avec `main` après les PR #10 à #13. `main` a été fusionnée dans la branche.
- Gardé de `main` : découpage en 13 pages (`js/pages.js`), deux exercices, refonte visuelle, QR code, navigation page par page dans `test_site.js`.
- Reporté de la PR #9 : auto-correction de la mallette (`js/autocorr.js`, page `#exercice`), son test (lancé après `aller(p, "exercice")`), références vérifiées et complétées dans `construire_docx.js`.
- Journal : les entrées du 03/12 et du 06/12 sont conservées toutes les deux.

**Word** : nouvelle version `cours-word/sujet7_cours_v2026-12-07.docx`, construite à partir de la v2026-12-06 de Noa. Seules différences avec elle : références complétées (lieux, DOI, dates de consultation) et une phrase sur l'auto-correction de la mallette. 8 pages sous LibreOffice, même découpage (cours p. 1 à 5, exercice 1 p. 6 et 7, exercice 2 p. 8). C'est la version à déposer si cette PR est fusionnée avant le 08/12 à 8h30 ; sinon la v2026-12-06 reste valable.

**Vérification** : `verifier.py`, `test_site.js` (13 pages, auto-correction 12 / 12 puis 11 / 12), `verifier_docx.py` sur les v2026-12-06 et v2026-12-07 : OK.

**Reste avant le dépôt** : noms du groupe, fiche IA, contrôle de la mise en page dans Word, lien de l'outil en ligne à ouvrir dans un navigateur.

## 07/12/2026 : refonte du site en parcours guidé (demande de Noa, hors passage hebdomadaire)

**Problème signalé** : on se perd dans le site, il y a trop de choses, les explications ne sont pas assez claires et le début ne permet pas de comprendre l'algorithme.

**Constat** : l'accueil proposait 5 boutons, 4 parties et 13 pages ; la partie 1 enchaînait modèle mathématique, pseudo-code et 7 accordéons de choix et d'alternatives avant de voir l'algorithme tourner ; le cycle 1 arrivait d'un bloc dans des tableaux de 9 colonnes.

**Site**
- Accueil réduit : un titre simple, un bouton « Commencer le parcours », le plan en deux colonnes (comprendre, s'entraîner). Le bordereau de chargement (qui donnait la réponse dès l'accueil) est retiré.
- Parcours de 10 pages, une idée par page, sur le même exemple : 1 le problème (avec le défi pour essayer soi-même), 2 l'idée (correspondance nature / problème, chromosome, boucle en six étapes), 3 population, 4 évaluer (règle de réparation), 5 sélectionner (roulette dessinée sur une règle de 0 à 1 avec les six tirages), 6 croiser (schéma d'un croisement, tableau des 3 couples, couple au ralenti), 7 muter (tirages gène par gène de l'enfant 1, puis tableau des 6 enfants), 8 recommencer (élitisme, génération 0 contre génération 1, critère d'arrêt, boucle complète), 9 laisser tourner (simulateur), 10 résultat.
- Chaque étape finit par un encadré « À retenir ». Les choix, raisons et alternatives exigés par le prof sont toujours là, repliés sous « Pourquoi ce choix ? » à l'étape concernée. Les grands tableaux du cycle 1 restent disponibles, repliés à l'étape 8.
- Sommaire et compteur : « Page k sur 10 » dans le parcours, « Page k sur 5 » dans les exercices. Barre du haut réduite à Cours, Fiche mémo, Labo.
- Nouveau `js/parcours.js` : tous les chiffres des étapes viennent du moteur.

**Word** : v2026-12-07 reconstruite (non encore déposée) : la phrase qui décrivait le site en « 13 pages courtes, quatre parties » décrit maintenant le parcours guidé. 8 pages, même découpage.

**Vérification** : `verifier.py` OK, `verifier_docx.py` v2026-12-07 OK, `test_site.js` OK avec de nouveaux contrôles sur chaque étape du parcours (sacs trop lourds, évaluation et ordre de réparation, roulette à 6 parts et 6 tirages, parents tirés, point de coupure 5, mutation sur E et G puis fitness 29, fitness des 6 enfants, génération 1). Aucune erreur JavaScript, aucun débordement à 390 et 1280 px.

**À valider par le groupe** : le nouveau déroulé, à tester par quelqu'un qui découvre le sujet avant l'oral du 11/12.

## 07/12/2026 : explications du parcours réécrites niveau collège (demande de Noa)

**Demande** : « il faut vraiment que les explications soient faites comme si on était au collège ».

**Site** (pages 1 à 10 du parcours ; exercices, quiz et « Trouve l'erreur » inchangés)
- Vocabulaire : chaque mot technique est expliqué la première fois (chromosome, gène, fitness = la note, population, parents, mutation, élitisme, graine). Les tableaux parlent de « chargement », « note », « case de la roulette » au lieu de « sac », « fitness », « P<sub>i</sub> », « cumul ».
- Images de la vie courante : pile ou face pour la population, roulette de casino pour la sélection, enfant qui a les yeux de sa mère et le sourire de son père pour le croisement.
- Calculs faits devant l'élève : 2 × 2 × ... = 128, points par kilo de la corde, total des notes 146 et case du #2 = 34 ÷ 146, coupure 0,794 × 6 = 4,764 puis partie entière + 1 = 5.
- Le modèle mathématique, le pseudo-code et les choix / alternatives restent disponibles, repliés (« Pour aller plus loin »).
- Bilan : explication du glouton (« méthode gourmande ») et de l'énumération (« on teste tout »).

**Vérification** : `verifier.py` OK, `test_site.js` OK (formulations mises à jour dans le test), aucune erreur JavaScript, pas de débordement à 390 et 1280 px. Aucun chiffre modifié.

**Word** : inchangé (v2026-12-07, à déposer le 08/12).

## 07/12/2026 : conformité au sujet V7 et entraînement à l'examen à la main (demande de Noa)

**Sujet officiel V7 (30/11/2026) relu.** Ce qui change pour nous :
- Dépôt Moodle le **9/12/2026 à 19h** (et non le 08/12 à 8h30) : une seule archive avec le cours au format traitement de texte (pas de PDF), la charte d'usage de l'IA de l'IUT d'Angers, le diaporama s'il y en a un.
- Groupe 2, sujet 7 : Maksim Dudarenka, Louis Poirier, Hugo Maille, Noa Morisseau.
- L'exercice complémentaire (en annexe, hors 8 pages) sert d'exercice de révision à toute la promo si le sujet est choisi pour l'évaluation individuelle (15/01/2027, 1h30). Le détail du raisonnement est attendu à chaque cycle.
- Sujet 7 : chromosome binaire, un bit par objet, en s'appuyant sur la partie « algorithme génétique » de la page Wikipédia « Problème du sac à dos ». Cette page décrit exactement nos choix (évaluation, sélection, croisement, mutation 0 ↔ 1, élitisme).

**Site** : nouvelle page `entrainement.html` (`js/entrainement.js`) sur un sac de randonnée à 5 objets et 10 kg, chiffres choisis pour un calcul sans calculatrice : méthode en 6 gestes et 4 erreurs fréquentes ; exercice 1 réparer et noter (dont une double réparation et un sac à exactement 10 kg) ; exercice 2 roulette (total 50, piège du tirage 0,40 sur une limite) ; exercice 3 croiser (dont un cas sans croisement et une coupure après le 1er gène) ; exercice 4 muter puis réparer ; exercice 5 élitisme et arrêt par stagnation ; sujet type examen sur 20 points (élitisme qui ne s'applique pas à égalité, mutation annulée par la réparation) ; feuille de calcul vierge imprimable. Lien depuis l'accueil et la barre du haut du cours.

**Word** : v2026-12-07 reconstruite le même jour (pas encore déposée) : noms du groupe en première page ; en tête d'annexe, la méthode en 6 gestes et les erreurs fréquentes, avec le lien vers l'entraînement. 8 pages au total, cours inchangé sur les pages 1 à 5.

**Vérification** : `verification/entrainement.py` recalcule tous les exercices sans le moteur JS ; `test_site.js` compare la page à ce recalcul (5 exercices et sujet type) et vérifie l'absence de débordement mobile (un débordement trouvé puis corrigé) ; `verifier.py` OK ; `verifier_docx.py` OK sur les v2026-12-03, 06 et 07.

**À faire avant le 9/12 19h** : charte IA à joindre ; ouvrir le Word dans Word pour contrôler la mise en page ; tester le lien de l'outil en ligne dans un navigateur.

## 07/12/2026 : barre du haut identique sur toutes les pages

Signalé par le groupe : la page « Principe » n'apparaissait qu'en passant par la fiche mémo. La barre du cours avait été simplifiée (sans Principe ni QR code) mais pas celles des autres pages. Les 6 pages ont maintenant la même barre : Cours, Principe, Entraînement, Fiche mémo, Labo, QR code. Sur tablette, Labo et QR code se replient ; sur téléphone, il reste Principe et Entraînement (le logo ramène au cours, le pied de page garde tous les liens). Aucun débordement de 320 à 1300 px sur les 6 pages ; `test_site.js` vérifie la barre sur chaque page.

## 07/12/2026 : logigramme qui accompagne le parcours (demande du groupe)

Trois propositions dessinées (A logigramme complet en colonne, B boucle en cercle, C bandeau « ligne de métro ») ; le groupe a choisi la A.
- `js/logigramme.js` : le logigramme complet (début, 6 étapes, losange « t < 30 et stagnation < 10 ? » avec oui / non, flèche « tour suivant », fin). Sur ordinateur, il reste fixé dans une colonne à gauche pendant toute la lecture du parcours ; sur téléphone, il est replié en haut de chaque page (« Voir le logigramme »).
- La case de la page en cours est en jaune, les cases déjà vues en vert, une phrase dit où on en est ; chaque case est un lien vers sa page. Page 9 (simulateur) : le losange ; page 10 (résultat) : la fin. Caché sur les pages d'exercices.
- `test_site.js` : bonne case en jaune sur chacune des 10 pages, logigramme caché sur les exercices, clic vers la page Croiser. Aucun débordement à 390 et 1280 px.

## 07/12/2026 : logigramme ajouté au Word (demande du groupe)

- `images/logigramme.png` : le logigramme du site (version neutre, sans case surlignée), rendu à partir de `js/logigramme.js`.
- Word v2026-12-07 reconstruit (pas encore déposé) : en section 3, après le pseudo-code, une phrase sur le test de boucle et la figure « Figure 1 : logigramme de l'algorithme retenu ». Figures renumérotées dans l'ordre du document (1 logigramme, 2 courbe, 3 outil en ligne, 4 QR code, 5 simulateur ; avant, la figure 4 venait avant la 3).
- Cours sur 6 pages (limite : 8 hors annexe), annexe sur 3 pages, 9 pages au total. `verifier_docx.py` OK.

## 07/12/2026 : calculs détaillés dans toutes les corrections (demande du groupe)

Demande : « dans les corrections, précise bien les calculs que tu as faits pour trouver tes chiffres ».
- Nouveau `js/calculs.js`, partagé par le site et le Word : poids et utilités en sommes (« 4 + 3 + 2 = 9 kg »), réparation pas à pas avec les rapports utilité ÷ poids et le départage à égalité, case de roulette (« 19 ÷ 61 ≈ 0,311 ») et limite (« (10 + 19) ÷ 61 = 29 ÷ 61 ≈ 0,475 »), choix du parent (« 0,545 : 0,475 ≤ 0,545 < 0,672 → #3 »), point de coupure (« ⌊0,792 × 4⌋ + 1 = ⌊3,168⌋ + 1 = 3 + 1 = 4 »), échange des morceaux, mutation gène par gène, moyenne, max et min pour l'élitisme.
- Site : corrections de la mallette (`js/site.js`), de la valise (désormais générée par `js/valise.js` au lieu d'être écrite à la main, mêmes résultats) et de toute la page d'entraînement (exercices 1 à 5 et sujet type, glouton compris).
- Word v2026-12-07 reconstruit (pas encore déposé) : corrections des exercices 1 et 2 en annexe avec les mêmes calculs détaillés. Cours inchangé sur les pages 1 à 6 ; l'annexe passe de 3 à 5 pages (hors limite des 8 pages).
- Vérification : `test_site.js` contrôle les calculs détaillés de la mallette, de la valise et du sujet type ; `verifier_docx.py` accepte maintenant les tirages séparés par « ; » ; `verifier.py` OK. Aucun résultat numérique n'a changé.

## 07/12/2026 : barres retirées et formules mathématiques (demande du groupe)

- Demande : « enlève toutes les barres en dessous des cases, ça fait très IA ». Retrait du trait coloré sous les gènes (origine parent 1 ou 2) et sous l'onglet actif du sommaire. La note de l'animation du croisement parle maintenant du trait rouge de coupure.
- Demande : « rajoute des formules de maths pour vraiment bien comprendre ». Un encadré « La formule » sur chaque étape du parcours (problème, chromosome, tirage initial, poids/note/réparation, roulette, croisement, mutation, élitisme/moyenne/arrêt), chacun avec un exemple chiffré calculé pas à pas.
- Page « Noter » : les trois fitness possibles pour un sac trop lourd, écrites en formules (réparation, notre choix ; pénalité drastique f = 0, variante de l'exercice de la valise ; pénalité progressive avec α), comparées sur le même sac A + D + G (29, 0 et 35). La méthode du cours ne change pas.
- Word non modifié. `test_site.js` et `verifier.py` OK, aucun débordement à 390 et 1280 px.

## 07/12/2026 : corrections et explications ligne par ligne (demande du groupe)

Demande : « la correction des exos doit vraiment tout bien expliquer, et les explications du cours doivent ressembler à ça » (exemple de correction ligne par ligne fourni par le groupe).
- `js/calculs.js` : nouveaux générateurs partagés par le site et le Word (`pasEval`, `pasRoulette`, `pasTirage`, `pasCroisement`, `pasMutation`, `pasElitisme`, `pasArret`, `pasGlouton`). Chaque ligne donne la formule, les nombres remplacés et le résultat : « P₂ = 19/61 ≈ 0,311 | Cumul : Q₂ = Q₁ + P₂ = 0,164 + 0,311 = 0,475 », « r = 0,545 : Q₂ = 0,475 ≤ 0,545 < Q₃ = 0,672 → #3 », rapports ρ de chaque objet avant chaque retrait, comparaison de chaque tirage de mutation à 0,10, test de boucle avec t et s.
- Site : corrections de la mallette, de la valise et de toute la page Entraînement réécrites en listes pas à pas (fractions affichées en vraies fractions). Pages du cours (départ, noter, roulette, croiser, muter, recommencer) : encadrés « Le calcul ligne par ligne » sur les chiffres du fil rouge, sous les tableaux existants.
- Word v2026-12-07 reconstruit (pas encore déposé) : corrections des exercices 1 et 2 en listes pas à pas ; partie 5 du cours (fil rouge) au même format. Cours sur 7 pages (limite 8), annexe sur 6 pages, 13 pages au total.
- Vérifications : `test_site.js` mis à jour sur les nouveaux textes (et deux contrôles ajoutés sur le cours), `verifier.py`, `entrainement.py` et `verifier_docx.py` OK. Aucun résultat numérique n'a changé.

## 09/12/2026 : noms du groupe sur le site (demande de Noa)

- « Groupe 2 : Maksim Dudarenka, Hugo Maille, Noa Morisseau, Louis Poirier. » ajouté sur l'accueil (sous les boutons), dans le pied de page de index, principe, entrainement et labo, dans le sous-titre de la fiche mémo (toujours 1 page A4) et sur la page QR code.

## 11/12/2026 : tout le site passe à la sélection par tournoi (demande de Noa, consigne du prof pour le contrôle)

- Moteur (`js/ag.js`) : la roulette est remplacée par un tournoi de taille 2 avec remise. Pour chaque parent, deux tirages, numéro = ⌊r × N⌋ + 1, la plus grande fitness gagne, le premier tiré à égalité. Réglage `k` ajouté (`js/donnees.js`, simulateur, labo réglé par défaut sur tournoi k = 2, roulette gardée en alternative).
- Fil rouge (graine 1814 inchangée) : même population de départ, puis record 37 dès le cycle 1, paliers 38 et 39, optimum 40 au tour 10, arrêt au tour 20. Sur 1000 graines : 570 réussites (N = 6), 739 (N = 10), 939 (N = 20).
- Cours : page « Sélectionner » réécrite (règle de 0 à 1 en 6 cases égales, les 6 duels, formules du tournoi et des chances 1 − ((N − 1)/N)^k et (1/N)^k, roulette et rang en alternatives). Boucle, pseudo-code, exemple d'arrêt, simulateur et bilan mis à jour. Animation de la page Principe : six duels à la place de la roue.
- Exercices : mallette et valise en tournoi (la valise se termine sur deux mutations qui transforment un enfant pénalisé en optimum, 28), quiz à 10 questions (5 sur le tournoi), « Trouve l'erreur » à 5 cas (premier tiré déclaré gagnant, + 1 oublié, mutation qui « met à 1 »).
- Entraînement : exercices 2 (tournoi avec égalité, frontière 0,50 et même chargement tiré deux fois), 3 (chances de chaque rang pour k = 2 et 3, comparées à la roulette), 4 (tournoi de taille 3), 8 (vrai ou faux), sujet type A (sans élitisme, optimum atteint) et sujet type B (avec élitisme).
- Vérifications : `verifier.py` et `entrainement.py` recalculent le tournoi indépendamment (avec contrôle des chances par énumération), `test_site.js` OK. Le Word n'est pas concerné (dossier `cours-word` retiré du dépôt).


## 17/12/2026 : semaine 51 (impaire, pas d'humanisation) : page « Réviser » pour le contrôle

- Lancement hebdomadaire du 10/12 non exécuté (arrivé le 17/12 seulement) : la fiche d'animation orale prévue pour l'oral du 11/12 n'a donc pas été faite. Traité ici : la phase « après le 11/12 » (fiche de révision et questions d'examen corrigées).
- Pas de nouvelle version Word : le dossier `cours-word` a été retiré du dépôt le 11/12 avec le passage au tournoi. La fiche de révision est publiée sur le site, en page imprimable.
- Nouvelle page `revision.html` (`js/revision.js`), en lien dans la barre du haut de toutes les pages (« Réviser »), sur l'accueil et sur la page Entraînement :
  - plan de révision en 4 étapes datées jusqu'au 15/01 ;
  - 10 points « je sais le faire sans regarder », à cocher (mémorisés dans le navigateur seulement) ;
  - question 1 (6 pts) : cinq questions de cours à justifier (codage binaire, réparation ou pénalité, tournoi et taille k, rôle de p_c et p_m, deux critères d'arrêt), avec corrigé et ce que le correcteur attend ;
  - question 2 (7 pts) : analyse de l'exécution du fil rouge (meilleure et moyenne fitness de t = 0 à 20) : stagnation tour par tour et arrêt à t = 20 par Smax, moyenne qui baisse de 31,00 à 26,00 entre t = 2 et t = 3 malgré l'élitisme, pourquoi 40 n'est pas prouvé optimal (2^7 = 128 dont 84 réalisables, 2^30 et 2^60) ;
  - question 3 (7 pts) : copie d'élève à corriger, quatre erreurs (objet le plus lourd retiré au lieu du plus petit rapport, « + 1 » oublié dans le numéro du tournoi, comparaison de mutation inversée, élitisme appliqué à égalité), chacune refaite ligne par ligne.
- Accueil : la carte « S'entraîner » annonçait encore « 5 exercices courts et un sujet type » ; corrigé en « 8 exercices courts et deux sujets type ». README mis à jour (page Réviser, plus de commande Word).
- Vérifications : nouveau `verification/revision.py` (recalcul indépendant des questions 2 et 3, avec énumération des 128 chargements), `test_site.js` compare la page au recalcul Python, contrôle la liste à cocher, l'absence de débordement à 390 px et la barre du haut sur 7 pages. `verifier.py`, `entrainement.py`, `revision.py` et `test_site.js` OK.
- Point à valider : la réappropriation a lieu demain (18/12) ; la page peut servir de support. Dire si une version Word ou PDF de la fiche est voulue.

## 24/12/2026 : semaine 52 (paire, humanisation) : sujets d'examen tirés au hasard

- La PR de la semaine 51 (#20, page « Réviser ») n'était pas fusionnée : travail continué sur sa branche, après fusion de main (diapos du mode présentateur, numéros de version des CSS et JS). Pas de conflit.
- Site : question 4 de la page « Réviser », un sujet complet tiré au hasard (4 chargements, 4 tournois, 2 croisements, 4 enfants à muter, élitisme et test de boucle, sur 20 points). Chaque clic tire une nouvelle graine, affichée et gardée dans l'adresse (`revision.html#sujet-1234`) pour refaire le même sujet ou l'envoyer au groupe. La correction ligne par ligne est calculée par le moteur avec les mêmes règles que le cours ; le tirage garantit au moins un chargement trop lourd à réparer.
- Humanisation (semaine paire) appliquée aux textes rédigés de la page « Réviser » uniquement : introduction, plan, consigne de la liste, deux réponses de cours, corrections des questions 2 et 3 (tournures « ce n'est pas une erreur : … », « non, pas avec … », « …, pas plus grand » remplacées par des phrases directes ; « presque tous les gènes changeraient » remplacé par « un gène changerait neuf fois sur dix »). Chiffres, formules, tableaux et chromosomes inchangés.
- Numéros de version des CSS et JS passés à `20261224a` sur toutes les pages, page « Réviser » comprise.
- Word : rien à faire, le dossier `cours-word` n'est plus dans le dépôt.
- Vérifications : `revision.py --sujet` recalcule un sujet à partir de son seul énoncé ; `test_site.js` compare moteur et Python sur 7 graines (2027, 1, 42, 777, 1814, 5000, 9999) et teste le bouton. `verifier.py`, `entrainement.py`, `revision.py` et `test_site.js` OK, aucun débordement à 390 px.
- Point à valider : fusionner la PR #20 avant les révisions de janvier.
- Relecture automatique de la PR #20, deux remarques vérifiées et corrigées :
  - la graine du sujet passe dans un paramètre (`revision.html?sujet=1234`), séparé du fragment de section : avant, un clic dans le sommaire remplaçait `#sujet-1234` par `#q4` et le rechargement affichait le sujet 2027. Les liens `#sujet-1234` restent acceptés et sont convertis. Test ajouté (navigation dans le sommaire puis rechargement) ;
  - question 1 : « une pénalité drastique (f = 0) élimine le sac de la sélection » était faux avec un tournoi avec remise. Le texte dit maintenant que le sac perd tous ses duels contre une note positive et ne devient parent que si le tournoi le tire deux fois.
- Deuxième relecture automatique, deux remarques vérifiées et corrigées : le tableau de la question 2 passe à une génération par ligne (avec une colonne « Stagnation s » à remplir), car avec 21 colonnes l'impression A4 coupait les dernières générations ; la page relit le numéro du sujet dans l'adresse à chaque Précédent / Suivant (`popstate`), pour que l'adresse et le sujet affiché restent d'accord. Deux tests ajoutés.
