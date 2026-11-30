/* Habillage de l'interface : thème clair / sombre, sommaire actif, apparition des sections
   et carte d'accueil. Aucun calcul du cours ici : les chiffres viennent du moteur (js/ag.js). */
(function () {
  "use strict";
  const d = document.documentElement;

  // ---------- Thème ----------
  const sombreSysteme = () => window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
  document.querySelectorAll("[data-theme-toggle]").forEach(b => {
    b.addEventListener("click", () => {
      const actuel = d.dataset.theme || (sombreSysteme() ? "dark" : "light");
      const t = actuel === "dark" ? "light" : "dark";
      d.dataset.theme = t;
      try { localStorage.setItem("theme", t); } catch (e) { /* stockage indisponible : thème non mémorisé */ }
      window.dispatchEvent(new Event("resize")); // les canvas relisent les couleurs
    });
  });
  if (window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => window.dispatchEvent(new Event("resize")));

  // ---------- Carte d'accueil (cours uniquement) ----------
  const hc = document.getElementById("hChrom");
  if (hc && window.AG && window.DONNEES) {
    const PB = DONNEES.FIL_ROUGE, ex = AG.exact(PB), gl = AG.glouton(PB);
    hc.innerHTML = PB.objets.map((o, i) => '<div title="' + o.nom + " (" + o.p + " kg, " + o.v + ' pts)"><span class="g' + (ex.g[i] ? " u" : "") + '">' + ex.g[i] + "</span><small>" + o.id + "</small></div>").join("");
    document.getElementById("hPoids").textContent = ex.p + " / " + PB.C + " kg";
    document.getElementById("hJauge").style.width = Math.min(100, 100 * ex.p / PB.C) + "%";
    document.getElementById("hTotal").textContent = ex.total;
    document.getElementById("hReal").textContent = ex.realisables;
    document.getElementById("hOpt").textContent = ex.f;
    document.getElementById("hGl").textContent = gl.f;
  }

  // ---------- Sommaire actif ----------
  const liens = [...document.querySelectorAll("nav.som a[href^='#']")];
  const cibles = liens.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if (liens.length && "IntersectionObserver" in window) {
    const visibles = new Map();
    const io = new IntersectionObserver(es => {
      es.forEach(e => visibles.set(e.target.id, e.isIntersecting ? e.boundingClientRect.top : null));
      let id = null, haut = Infinity;
      visibles.forEach((top, k) => { if (top !== null && top < haut) { haut = top; id = k; } });
      if (!id) return;
      liens.forEach(a => {
        const on = a.getAttribute("href") === "#" + id;
        a.classList.toggle("actif", on);
        if (on && a.scrollIntoView) {
          const box = a.parentElement, gauche = a.offsetLeft - box.clientWidth / 2 + a.clientWidth / 2;
          box.scrollTo({ left: Math.max(0, gauche), behavior: "smooth" });
        }
      });
    }, { rootMargin: "-130px 0px -55% 0px" });
    cibles.forEach(c => io.observe(c));
  }

  // ---------- Apparition des sections ----------
  const rev = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("vu"); io2.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    rev.forEach(r => io2.observe(r));
    window.addEventListener("beforeprint", () => rev.forEach(r => r.classList.add("vu")));
  } else rev.forEach(r => r.classList.add("vu"));
})();
