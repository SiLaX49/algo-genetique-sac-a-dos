/* Navigation par pages : l'accueil, puis une section du cours par page, avec une barre
   de progression et des boutons précédent / suivant. Chaque page a sa propre adresse
   (index.html#probleme, index.html#simulateur...). Sans JavaScript, tout reste affiché. */
(function () {
  "use strict";
  const d = document.documentElement;
  const pages = [...document.querySelectorAll("main .bloc > section[id]")];
  if (!pages.length) return;
  const hero = document.querySelector(".hero"), plan = document.querySelector(".plan");
  const total = pages.length;

  const infos = pages.map((s, i) => {
    const bloc = s.closest(".bloc");
    const tete = bloc.querySelector("header.partie");
    const n = tete.id.replace("partie-", "");
    return {
      s, i, bloc, n,
      partie: tete.querySelector("h2").textContent,
      titre: (s.querySelector(".eyebrow").dataset.n || "") + " " + s.querySelector("h2").textContent.replace(/\s*\(\d+ min\)$/, "")
    };
  });

  // Fil d'Ariane et progression en haut, boutons en bas, posés une seule fois
  infos.forEach(o => {
    const fil = document.createElement("div");
    fil.className = "page-fil p" + o.n;
    const dansBloc = infos.filter(y => y.bloc === o.bloc), k = dansBloc.indexOf(o) + 1;
    fil.innerHTML = '<a href="#partie-' + o.n + '">' + o.partie + "</a><span>Page " + k + " sur " + dansBloc.length + "</span>" +
      '<div class="page-prog" aria-hidden="true"><i style="width:' + (100 * k / dansBloc.length) + '%"></i></div>';
    o.s.prepend(fil);
    const prec = infos[o.i - 1], suiv = infos[o.i + 1];
    const nav = document.createElement("nav");
    nav.className = "page-nav";
    nav.setAttribute("aria-label", "Page précédente ou suivante");
    nav.innerHTML =
      (prec ? '<a class="btn" href="#' + prec.s.id + '"><small>Précédent</small>← ' + prec.titre + "</a>" : '<a class="btn" href="#accueil"><small>Précédent</small>← Accueil</a>') +
      (suiv ? '<a class="btn p" href="#' + suiv.s.id + '"><small>Suivant</small>' + suiv.titre + " →</a>" : '<a class="btn p" href="#accueil"><small>Terminé</small>Retour à l\'accueil →</a>');
    o.s.append(nav);
  });

  function cible() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (!h || h === "haut" || h === "accueil") return { page: null };
    const m = /^partie-(\d)$/.exec(h);
    if (m) { const o = infos.find(x => x.n === m[1]); return { page: o || null }; }
    const el = document.getElementById(h);
    if (!el) return { page: null };
    const o = infos.find(x => x.s === el || x.s.contains(el));
    return { page: o || null, el: o && x(o.s, el) };
  }
  const x = (s, el) => (s === el ? null : el);

  function afficher() {
    const c = cible();
    const p = c.page;
    d.dataset.vue = p ? "page" : "accueil";
    if (hero) hero.hidden = !!p;
    if (plan) plan.hidden = !!p;
    infos.forEach(o => { o.s.classList.toggle("on", o === p); });
    document.querySelectorAll("main .bloc").forEach(b => { b.classList.toggle("on", !!p && p.bloc === b); });
    if (p) {
      p.s.classList.add("vu");
      p.s.querySelectorAll(".reveal").forEach(r => r.classList.add("vu"));
      document.title = p.titre.replace(/^[\d.]+\s*/, "") + " · Sac à dos génétique";
    } else document.title = "Sac à dos génétique";
    document.querySelectorAll("nav.som a[href^='#']").forEach(a => {
      const on = !!p && a.getAttribute("href") === "#" + p.s.id;
      a.classList.toggle("actif", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
      if (on && a.parentElement.scrollTo) a.parentElement.scrollTo({ left: Math.max(0, a.offsetLeft - a.parentElement.clientWidth / 2 + a.clientWidth / 2) });
    });
    window.dispatchEvent(new Event("resize")); // le canvas du simulateur se redessine à sa vraie taille
    if (c.el) {
      if (c.el.tagName === "DETAILS") c.el.open = true;
      c.el.scrollIntoView();
    } else window.scrollTo(0, 0);
  }

  window.addEventListener("hashchange", afficher);
  afficher();
  // Liste ordonnée des pages (l'accueil d'abord), lue par le mode présentateur
  const liste = [{ id: "accueil", titre: "Accueil", partie: "" }].concat(infos.map(o => ({ id: o.s.id, titre: o.titre.trim(), partie: o.partie })));
  const courante = () => { const p = cible().page; return p ? p.s.id : "accueil"; };
  window.__PAGES = { total, afficher, liste, courante };
})();
