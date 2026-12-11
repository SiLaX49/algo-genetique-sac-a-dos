// Test du site : aucune erreur JS, simulateur identique à verification/resultats.json.
// Usage : servir le dépôt sur localhost:8123 puis node verification/test_site.js [dossier_captures]
const { chromium } = require("playwright");
const R = require("./resultats.json");
(async () => {
  const b = await chromium.launch(); let err = 0;
  const check = (c, m) => { if (!c) { err++; console.log("ERREUR", m); } };
  const p = await b.newPage({ viewport: { width: 1200, height: 900 } });
  p.on("pageerror", e => check(false, "JS " + e.message));
  p.on("console", m => { if (m.type() === "error") check(false, "console " + m.text()); });
  await p.goto("http://localhost:8123/index.html", { waitUntil: "load" });
  const aller = async (pg, id) => { await pg.evaluate(id => { location.hash = id; }, id); await pg.waitForFunction(id => document.getElementById(id).classList.contains("on"), id); };
  // Pages : l'accueil n'affiche aucune section, chaque section est une page avec précédent / suivant
  check(await p.evaluate(() => document.querySelectorAll("main .bloc > section.on").length === 0 && !document.querySelector(".hero").hidden), "pages : accueil seul");
  const nPages = await p.evaluate(() => window.__PAGES.total);
  check(nPages === 15, "pages : 15 pages (10 de parcours, 5 d'exercices)");
  await p.click('.plan a[href="#probleme"]');
  await p.waitForFunction(() => document.getElementById("probleme").classList.contains("on"));
  check(await p.evaluate(() => document.querySelectorAll("main .bloc > section.on").length === 1 && document.querySelector(".hero").hidden), "pages : une seule section affichée");
  await p.click("#probleme .page-nav a.p");
  await p.waitForFunction(() => document.getElementById("idee").classList.contains("on"));
  check((await p.innerText("#idee .page-fil")).includes("Page 2 sur 10"), "pages : compteur du parcours");
  const hauteurs = await p.evaluate(() => [...document.querySelectorAll("main .bloc > section")].map(s => s.id));
  for (const id of hauteurs) { await aller(p, id); check((await p.$$("#" + id + " .page-nav a")).length === 2, "pages : boutons sur " + id); }
  const J = R.filRouge.run;
  await aller(p, "simulateur");
  await p.click("#bFil");
  for (let t = 0; t < J.generations.length; t++) {
    const lignes = await p.$$eval("#tPop tbody tr", tr => tr.map(l => [...l.children].map(c => c.innerText.replace(/\s/g, ""))));
    J.generations[t].pop.forEach((x, i) => check(lignes[i][1] === x.g.join("") && +lignes[i][3] === x.f && +lignes[i][2] === x.p, "gén " + t + " ind " + i));
    if (t < J.generations.length - 1) await p.click("#bSuiv");
  }
  check((await p.innerText("#vArret")).includes("40 points"), "arrêt");
  // Le cours renvoie vers la page animée
  check(!!(await p.$('#idee a[href="principe.html"]')), "cours : lien vers la page Principe");
  // Parcours guidé : chaque étape affiche les chiffres du moteur
  const C0 = J.cycles[0], G0 = J.generations[0].pop;
  await aller(p, "population");
  check((await p.$$("#pPop tbody tr")).length === 6 && (await p.$$("#pPop tr.ko")).length === G0.filter(x => x.poidsBrut > 16).length, "parcours : population et sacs trop lourds");
  await aller(p, "evaluation");
  const ev = (await p.innerText("#pEval")).replace(/\s/g, "");
  check(G0.every(x => ev.includes(x.g.join("") + x.p + "kg" + x.f)) && (await p.innerText("#pOrdre")).startsWith("C (1,50), F (1,50)"), "parcours : évaluation et réparation");
  await aller(p, "selection");
  check((await p.$$("#pRoue .seg")).length === 6 && (await p.$$("#pRoue .tick")).length === 6, "parcours : roulette dépliée");
  const tir = await p.$$eval("#pTirages tbody tr", tr => tr.map(l => l.children[2].innerText.trim()));
  check(C0.couples.flatMap(k => [k.i1, k.i2]).every((i, j) => tir[j] === "#" + (i + 1)), "parcours : parents tirés");
  await aller(p, "croisement");
  check((await p.innerText("#pCrois")).includes("⌊0,794 × 6⌋ + 1 = 5"), "parcours : point de coupure");
  check((await p.innerText("#croisement")).includes("Enfant 2 = début du parent 2 + fin du parent 1"), "parcours : croisement ligne par ligne");
  await aller(p, "evaluation");
  check((await p.innerText("#evaluation")).includes("Plus petit rapport : ρF = 1,50") && (await p.innerText("#evaluation")).includes("Fitness : f = 15 + 3 + 16 = 34"), "parcours : réparation ligne par ligne");
  await aller(p, "croisement");
  await aller(p, "mutation");
  const mu = await p.innerText("#pMutEx");
  check(mu.includes("E (0,080) et G (0,044)") && mu.includes("sa note vaut 29"), "parcours : mutation puis réparation");
  check((await p.$$eval("#pMutTab tbody tr", tr => tr.map(l => +l.lastElementChild.innerText))).join() === C0.enfants.map(x => x.f).join(), "parcours : fitness des enfants");
  await aller(p, "generation");
  const ge = await p.innerText("#pGen");
  check(ge.includes("Meilleur enfant : " + J.generations[1].best) && ge.includes(String(J.generations[1].moyenne.toFixed(2)).replace(".", ",")), "parcours : génération suivante");
  // Page Principe : la lecture démarre seule et passe d'elle-même à l'étape 2
  const pp = await b.newPage({ viewport: { width: 1200, height: 900 } });
  pp.on("pageerror", e => check(false, "JS principe " + e.message));
  await pp.goto("http://localhost:8123/principe.html", { waitUntil: "load" });
  check(await pp.evaluate(() => window.__PRINCIPE.lecture()), "principe : lecture automatique au chargement");
  check((await pp.innerText("#prAuto")).includes("Pause"), "principe : bouton en mode pause");
  await pp.waitForFunction(() => window.__PRINCIPE.cur() === 1, null, { timeout: 10000 });
  await pp.click("#prAuto");
  check(!(await pp.evaluate(() => window.__PRINCIPE.lecture())), "principe : pause");
  await pp.click("#prAuto");
  check(await pp.evaluate(() => window.__PRINCIPE.lecture()) && (await pp.$$("#prVue .pr-sac i.eteint")).length > 0, "principe : relance immédiate de l'étape");
  await pp.click("#prAuto");
  // 6 étapes, la roulette a 6 parts et tire les couples du moteur, la boucle revient à l'étape 1
  const nE = await pp.evaluate(() => window.__PRINCIPE.etapes.length);
  check(nE === 6, "principe : 6 étapes");
  { const p = pp;
  await p.click('#prBoucle .pr-noeud[data-i="2"]');
  check((await p.$$("#prVue .pr-parts path")).length === 6 && (await p.$$("#prVue .pr-couples li")).length === 3, "principe : roulette");
  await p.waitForFunction(() => document.querySelectorAll("#prVue .pr-couples li.ok").length === 3, null, { timeout: 15000 });
  const cpl = (await p.innerText("#prVue .pr-couples")).replace(/\s/g, "");
  check(R.filRouge.run.cycles[0].couples.every((k, j) => cpl.includes("Couple" + (j + 1) + ":#" + (k.i1 + 1) + "×#" + (k.i2 + 1))), "principe : couples tirés par la roulette");
  await p.click('#prBoucle .pr-noeud[data-i="5"]');
  check((await p.innerText("#prVue")).includes(String(J.meilleur.f)), "principe : record final");
  await p.click("#prSuiv");
  check((await p.evaluate(() => window.__PRINCIPE.cur())) === 0, "principe : la boucle repart");
  await p.close(); }
  // Animation : la dernière étape de chaque couple doit afficher les enfants finaux du cycle 1
  await aller(p, "croisement");
  const C1 = J.generations[1].pop;
  for (let k = 0; k < 3; k++) {
    await p.click("#anCouples button:nth-child(" + (k + 1) + ")");
    while (!(await p.$eval("#anSuiv", b => b.disabled))) await p.click("#anSuiv");
    const txt = (await p.innerText("#anVue")).replace(/\s/g, "");
    const att = await p.evaluate(k => window.__AG_SITE.run.cycles[0].enfants.slice(2 * k, 2 * k + 2).map(x => x.g.join("") + x.p + "kg,fitness" + x.f), k);
    att.forEach(a => check(txt.includes(a), "animation couple " + (k + 1) + " : " + a));
  }
  check(C1.length === 6, "génération 1 présente");
  await aller(p, "auto-eval");
  // Quiz : 8 questions, cliquer la bonne réponse partout donne 8 / 8
  const nQ = await p.evaluate(() => window.__AG_SITE.quiz.length);
  check(nQ === 8, "quiz à 8 questions");
  for (let i = 0; i < nQ; i++) {
    const ok = await p.evaluate(i => window.__AG_SITE.quiz[i].ok, i);
    await p.click('#quiz button[data-q="' + i + '"][data-c="' + ok + '"]');
  }
  check((await p.innerText("#quizScore")).includes("8 / 8"), "score du quiz");
  const q1 = await p.innerText("#qz0");
  check(q1.includes("34 / 146 = 23,3 %"), "correction question 1");
  await aller(p, "probleme");
  // Défi : A + B + E + G = 16 kg et 40 points (optimum) ; ajouter D fait déborder
  for (const i of [0, 1, 4, 6]) await p.click('#dfObjets .df-o[data-i="' + i + '"]');
  check((await p.innerText("#dfVal")) === "40 pts" && (await p.innerText("#dfPoids")) === "16 / 16 kg", "défi : optimum 40 pts, 16 kg");
  check((await p.innerText("#dfMsg")).includes("l'optimum"), "défi : message optimum");
  check((await p.innerText("#dfChrom")).replace(/\s/g, "") === "1100101", "défi : chromosome");
  await p.click('#dfObjets .df-o[data-i="3"]');
  check((await p.innerText("#dfMsg")).startsWith("Trop lourd de 6 kg"), "défi : surcharge");
  await p.click("#dfVider");
  check((await p.innerText("#dfVal")) === "0 pts", "défi : vider");
  await aller(p, "exercice");
  // Auto-correction de l'exercice : les réponses de resultats.json donnent 12 / 12, une erreur est signalée
  const EXR = R.exercice.run, ac = (q, i, k) => '#acForm input[data-q="' + q + '"][data-i="' + i + '"][data-k="' + k + '"]';
  for (let i = 0; i < 4; i++) {
    await p.fill(ac(1, i, "f"), String(EXR.generations[0].pop[i].f));
    await p.fill(ac(6, i, "g"), EXR.generations[1].pop[i].g.join(""));
    await p.fill(ac(6, i, "f"), String(EXR.generations[1].pop[i].f));
  }
  await p.click("#acVerif");
  check((await p.innerText("#acScore")).startsWith("12 / 12"), "auto-correction : 12 / 12");
  await p.fill(ac(1, 2, "f"), String(EXR.generations[0].pop[2].f + 1));
  await p.click("#acVerif");
  check((await p.innerText("#acScore")).startsWith("11 / 12") && (await p.innerText("#acForm")).includes("As-tu réparé"), "auto-correction : erreur de réparation signalée");
  await p.click("#acVider");
  await aller(p, "pieges");
  // Trouve l'erreur : 4 cas, la bonne ligne donne 4 / 4 et des corrections conformes au moteur
  const nP = await p.evaluate(() => window.__PIEGES.length);
  check(nP === 4, "trouve l'erreur : 4 cas");
  for (let i = 0; i < nP; i++) {
    const f = await p.evaluate(i => window.__PIEGES[i].faux, i);
    await p.click('#pgListe button[data-c="' + i + '"][data-l="' + f + '"]');
  }
  check((await p.innerText("#pgScore")).includes("4 / 4"), "trouve l'erreur : score");
  const pg = await p.innerText("#pgListe");
  check(pg.includes("34 / 146 = 23,3 %") && pg.includes("C'est F") && pg.includes("la fitness vaut 29") && pg.includes("mute sur E et G"), "trouve l'erreur : corrections");
  // Entraînement à la main : corrigés du moteur identiques au recalcul Python indépendant
  {
    const PY = JSON.parse(require("child_process").execFileSync("python3", [require("path").join(__dirname, "entrainement.py"), "--json"]).toString());
    const pe = await b.newPage({ viewport: { width: 1200, height: 900 } });
    pe.on("pageerror", e => check(false, "JS entraînement " + e.message));
    pe.on("console", m => { if (m.type() === "error") check(false, "console entraînement " + m.text()); });
    await pe.goto("http://localhost:8123/entrainement.html", { waitUntil: "load" });
    const W = await pe.evaluate(() => window.__ENTRAINEMENT);
    check(JSON.stringify(W.E1) === JSON.stringify(PY.ex1.map(x => ({ final: x.final, f: x.fitness }))), "entraînement : ex 1");
    check(W.ch2.map(i => i + 1).join() === PY.ex2.choix.join(), "entraînement : ex 2 roulette");
    check(JSON.stringify(W.E3) === JSON.stringify(PY.ex3.map(x => [x.e1, x.e2])), "entraînement : ex 3 croisement");
    check(W.ex4.final === PY.ex4.final && W.ex4.f === PY.ex4.fitness, "entraînement : ex 4 mutation");
    check(W.N5.join() === PY.ex5.nouvelle.join(), "entraînement : ex 5 élitisme");
    const X = PY.examen;
    check(W.exa.fP.join() === X.pop.map(x => x.f).join() && W.exa.cpl.map(c => c.join("-")).join() === X.couples.map(c => c.i1 + "-" + c.i2).join(), "entraînement : examen Q1 Q2");
    check(W.exa.fE.join() === X.enfants.map(x => x.f).join() && W.exa.nouv.join() === X.nouvelle.join() && W.exa.opt === X.optimum && W.exa.gl === X.glouton.f, "entraînement : examen Q3 à Q6");
    await pe.$$eval("details", ds => ds.forEach(d => { d.open = true; }));
    const co = await pe.innerText("#exaCo");
    check(co.includes("16 + 15 + 19 + 10 = 60") && co.includes("0,267 + 0,25 = 0,517") && co.includes("⌊0,40 × 4⌋ + 1 = ⌊1,60⌋ + 1 = 1 + 1 = 2") && co.includes("(19 + 19 + 16 + 10) ÷ 4 = 64 ÷ 4 = 16") && co.includes("pas d'élitisme") && co.includes("E : P = 6 + 4 = 10 kg ≤ 10 → on le prend"), "entraînement : calculs détaillés du corrigé");
    const mob = await b.newPage({ viewport: { width: 390, height: 800 } });
    await mob.goto("http://localhost:8123/entrainement.html", { waitUntil: "load" });
    check(await mob.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, "entraînement : pas de débordement mobile");
    await mob.close(); await pe.close();
  }
  // Logigramme : visible sur les 10 pages du parcours, la bonne case en jaune ; caché sur les exercices
  {
    const ICI = { probleme: "debut", idee: "debut", population: "population", evaluation: "evaluation", selection: "selection",
      croisement: "croisement", mutation: "mutation", generation: "generation", simulateur: "test", bilan: "fin" };
    for (const [pg, id] of Object.entries(ICI)) {
      await aller(p, pg);
      const r = await p.evaluate(() => ({ cache: document.querySelector(".logi").hidden, on: [...document.querySelectorAll(".lg-n.on")].map(a => a.dataset.id) }));
      check(!r.cache && r.on.length === 1 && r.on[0] === id, "logigramme sur " + pg + " : " + JSON.stringify(r));
    }
    await aller(p, "exercice");
    check(await p.evaluate(() => document.querySelector(".logi").hidden), "logigramme caché sur les exercices");
    await aller(p, "selection");
    await p.click('.lg-n[data-id="croisement"]');
    await p.waitForFunction(() => document.getElementById("croisement").classList.contains("on"));
    check(true, "logigramme : clic vers la page Croiser");
  }
  // Corrections détaillées : chaque nombre avec son calcul (mallette et valise)
  {
    await aller(p, "exercice");
    await p.$$eval("#exercice details", ds => ds.forEach(d => { d.open = true; }));
    const mc = await p.innerText("#exoCorr");
    check(mc.includes("10 + 19 + 12 + 20 = 61") && mc.includes("0,164 + 0,311 = 0,475") && mc.includes("r = 0,545 : Q2 = 0,475 ≤ 0,545 < Q3 = 0,672 → #3") && mc.includes("Enfant 1 = début du parent 1 + fin du parent 2") && mc.includes("⌊0,792 × 4⌋ + 1 = ⌊3,168⌋ + 1 = 3 + 1 = 4") && mc.includes("égalité avec E") && mc.includes("15 − 2 = 13 kg"), "mallette : calculs détaillés");
    await aller(p, "valise");
    await p.$$eval("#valise details", ds => ds.forEach(d => { d.open = true; }));
    const vc = await p.innerText("#valCorr");
    const V = await p.evaluate(() => window.__VALISE);
    check(V.F.join() === "23,12,0,15" && V.par.join() === "0,3,1,0" && V.enfants.join() === "100011,001101,010101,101010" && V.fApres === 28 && V.opt === 28, "valise : résultats");
    check(vc.includes("4 + 1 + 2 = 7 kg") && vc.includes("10 + 6 + 7 = 23") && vc.includes("11 > 10 : trop lourd") && vc.includes("f = 0") && vc.includes("0,46 + 0,24 = 0,70") && vc.includes("gène 1 : 0,07 < 0,10") && vc.includes("10 + 5 + 6 + 7 = 28"), "valise : calculs détaillés");
    const VT = V.tournoi, tc = await p.innerText("#valTourCorr");
    check(VT.par.join() === "0,1,3,0" && VT.enfants.join() === "100010,011101,000101,101011" && VT.fE.join() === "13,22,13,0", "valise tournoi : résultats");
    check(tc.includes("⌊0,62 × 4⌋ + 1 = ⌊2,48⌋ + 1 = 3 → I3 (f = 0)") && tc.includes("gagne contre lui-même") && tc.includes("0,0625") && tc.includes("0,4375") && tc.includes("≈ 0,578") && tc.includes("= 0,46") && tc.includes("48 ÷ 4 = 12"), "valise tournoi : calculs détaillés");
  }
  // Barre du haut identique sur toutes les pages (Principe était introuvable depuis le cours)
  {
    const attendu = "index.html|principe.html|entrainement.html|memo.html|labo.html|qr.html";
    const pb = await b.newPage({ viewport: { width: 1280, height: 700 } });
    for (const f of ["index.html", "principe.html", "labo.html", "memo.html", "qr.html", "entrainement.html"]) {
      await pb.goto("http://localhost:8123/" + f, { waitUntil: "load" });
      const liens = await pb.$$eval(".top-links a", as => as.map(x => x.getAttribute("href")).join("|"));
      check(liens === attendu, "barre du haut identique sur " + f + " : " + liens);
    }
    await pb.close();
  }
  // Fiche mémo : chiffres du moteur, une seule page A4 à l'impression
  await p.goto("http://localhost:8123/memo.html", { waitUntil: "load" });
  const memo = (await p.innerText("#mRes")).replace(/\s/g, "");
  check(memo.includes("A+B+E+G16" + "40") && memo.includes("39") && memo.includes("génération" + J.meilleur.generation), "mémo : tableau des résultats");
  check((await p.innerText("#mOrdre")).startsWith("C (1,50), F (1,50), G (2,29)"), "mémo : ordre de réparation");
  const pdf = await p.pdf({ format: "A4", printBackground: true });
  const nbPages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
  check(nbPages === 1, "mémo imprimé sur " + nbPages + " page(s)");
  await p.goto("http://localhost:8123/labo.html", { waitUntil: "load" });
  await p.click("#btnStep");
  for (const [w, u] of [[390, "index.html"], [390, "labo.html"], [390, "memo.html"], [390, "principe.html"]]) {
    const m = await b.newPage({ viewport: { width: w, height: 800 } });
    m.on("pageerror", e => check(false, "JS mobile " + e.message));
    await m.goto("http://localhost:8123/" + u, { waitUntil: "load" });
    const d = await m.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check(d <= 0, u + " déborde de " + d + " px en mobile");
    if (process.argv[2] && u === "index.html") await m.screenshot({ path: process.argv[2] + "/mobile.png", fullPage: true });
  }
  if (process.argv[2]) {
    const c = await b.newPage({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 1 });
    await c.goto("http://localhost:8123/index.html#simulateur", { waitUntil: "load" });
    for (let i = 0; i < 7; i++) await c.click("#bSuiv");
    await (await c.$("#simulateur .card")).screenshot({ path: process.argv[2] + "/simu.png" });
    await c.screenshot({ path: process.argv[2] + "/haut.png" });
    await aller(c, "cycle");
    await (await c.$("#cycle")).screenshot({ path: process.argv[2] + "/cycle.png" });
  }
  await b.close(); console.log("Test site", err ? "KO (" + err + ")" : "OK"); process.exit(err ? 1 : 0);
})();
