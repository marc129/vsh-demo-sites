/* Sonya Realty | site behaviour: header video, header state, drawer menu, register filter and map, reveals, lead form. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  root.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Header film: lighter portrait file on small screens, always muted inline so iOS and Android autoplay it. */
  var v = d.getElementById("herov"), ctl = d.getElementById("vctl");
  if (v) {
    var small = window.matchMedia("(max-width: 760px), (max-aspect-ratio: 4/5)").matches;
    if (small) {
      v.setAttribute("poster", v.dataset.pm);
      var s = v.querySelector("source"); s.src = v.dataset.m; v.load();
    }
    v.muted = true; v.defaultMuted = true; v.playsInline = true;
    var setCtl = function (paused) {
      if (!ctl) return;
      ctl.setAttribute("aria-pressed", paused ? "true" : "false");
      ctl.querySelector(".vctl-l").textContent = paused ? "Play film" : "Pause film";
    };
    var tryPlay = function () { var p = v.play(); if (p && p.catch) p.catch(function () { setCtl(true); }); };
    if (reduce) { v.removeAttribute("autoplay"); v.pause(); setCtl(true); } else { tryPlay(); }
    v.addEventListener("play", function () { setCtl(false); });
    v.addEventListener("pause", function () { setCtl(true); });
    if (ctl) ctl.addEventListener("click", function () { if (v.paused) tryPlay(); else v.pause(); });
    /* save battery: pause while the hero is off screen, resume if the visitor had not paused it */
    var userPaused = false;
    if (ctl) ctl.addEventListener("click", function () { userPaused = v.paused; });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { if (!userPaused && !reduce) tryPlay(); } else if (!v.paused) { v.pause(); setCtl(true); } });
    }, { threshold: 0.05 }).observe(v);
    d.addEventListener("visibilitychange", function () { if (!d.hidden && !userPaused && !reduce) tryPlay(); });
  }

  /* Header: transparent over the film, solid parchment once you scroll */
  var hd = d.querySelector("[data-hd]"), util = d.querySelector(".util");
  var isHome = d.body.classList.contains("home"), drawerOpen = false;
  function hdState() {
    if (!hd || !isHome) return;
    var y = window.scrollY, uh = util ? util.offsetHeight : 0;
    hd.classList.toggle("is-fixed", y > uh);
    hd.classList.toggle("is-solid", y > uh + 20 || drawerOpen);
  }
  window.addEventListener("scroll", hdState, { passive: true }); hdState();

  /* Drawer menu (below 960px): drops down from the header, Escape and outside click close it, focus stays inside */
  var btn = d.querySelector(".burger"), drawer = d.getElementById("drawer");
  function setDrawer(open) {
    if (!btn || !drawer) return;
    drawerOpen = open; btn.setAttribute("aria-expanded", String(open));
    btn.querySelector(".burger-l").textContent = open ? "Close" : "Menu";
    drawer.hidden = !open;
    if (open) { drawer.classList.remove("anim"); void drawer.offsetWidth; drawer.classList.add("anim"); var a = drawer.querySelector("a"); if (a) a.focus(); }
    hdState(); if (!isHome && hd) hd.classList.add("is-solid");
  }
  if (btn && drawer) {
    btn.addEventListener("click", function () { setDrawer(btn.getAttribute("aria-expanded") !== "true"); });
    drawer.addEventListener("click", function (e) { if (e.target.closest("a")) setDrawer(false); });
    d.addEventListener("keydown", function (e) {
      if (!drawerOpen) return;
      if (e.key === "Escape") { setDrawer(false); btn.focus(); }
      if (e.key === "Tab") {
        var f = [btn].concat([].slice.call(drawer.querySelectorAll("a"))), i = f.indexOf(d.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    d.addEventListener("click", function (e) { if (drawerOpen && !hd.contains(e.target)) setDrawer(false); });
    window.addEventListener("resize", function () { if (drawerOpen && window.innerWidth > 960) setDrawer(false); });
  }

  /* Register: filter by category; hovering or focusing a row lights its town on the map */
  var tabs = d.querySelectorAll(".tab"), rows = d.querySelectorAll("#rows .r"), empty = d.getElementById("rows-empty");
  tabs.forEach(function (t) {
    t.addEventListener("click", function () {
      tabs.forEach(function (o) { o.setAttribute("aria-pressed", String(o === t)); });
      var f = t.dataset.f, n = 0;
      rows.forEach(function (r) { var show = f === "all" || r.dataset.cat === f; r.hidden = !show; if (show) n++; });
      if (empty) empty.hidden = n > 0;
    });
  });
  var towns = d.querySelectorAll(".town");
  function hot(town, on, row) {
    towns.forEach(function (g) { g.classList.toggle("is-hot", on && g.dataset.town === town); });
    if (row) row.classList.toggle("is-hot", on);
  }
  d.querySelectorAll(".rows .r").forEach(function (r) {
    var a = r.querySelector("a");
    ["mouseenter", "focusin"].forEach(function (ev) { r.addEventListener(ev, function () { hot(r.dataset.town, true, r); }); });
    ["mouseleave", "focusout"].forEach(function (ev) { r.addEventListener(ev, function () { hot(r.dataset.town, false, r); }); });
  });

  /* Reveal on scroll, and count the record figures once */
  var rv = d.querySelectorAll(".sec-head, .r, .pr, .lg-photo, .lg-text, .cl-table, .tr-cols, .word figure, .lf, .rec");
  if ("IntersectionObserver" in window && !reduce) {
    rv.forEach(function (el) { el.classList.add("rv"); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    rv.forEach(function (el) { io.observe(el); });
    var nums = d.querySelectorAll("[data-count]");
    var nio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; nio.unobserve(e.target);
        var el = e.target, to = +el.dataset.count, t0 = performance.now();
        (function step(t) { var k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { nio.observe(n); });
  }

  /* Lead form: validate, then compose the note in the visitor's email app */
  var form = d.getElementById("lf");
  if (form) {
    var el = function (n) { return form.elements.namedItem(n); };
    var q = new URLSearchParams(location.search).get("p");
    if (q && window.fetch) fetch((window.SR_PRE || "") + "assets/listings.json").then(function (r) { return r.json(); }).then(function (all) {
      var p = all.filter(function (x) { return x.slug === q; })[0]; if (!p) return;
      el("area").value = p.title + ", " + p.city + ", TX";
      var map = { land: "Land", commercial: "Land", residential: "Residential", lease: "Commercial" };
      if (map[p.cat]) el("type").value = map[p.cat];
      if (p.cat === "lease") form.querySelector('input[value="Lease"]').checked = true;
    }).catch(function () {});
    var check = function (x, ok) { x.closest(".f").classList.toggle("bad", !ok); x.setAttribute("aria-invalid", String(!ok)); d.getElementById("e-" + x.name).hidden = ok; return ok; };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var okName = check(el("name"), el("name").value.trim().length > 1);
      var okMail = check(el("email"), /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el("email").value.trim()));
      if (!okName) { el("name").focus(); return; } if (!okMail) { el("email").focus(); return; }
      var g = function (n) { return (el(n).value || "").trim(); };
      var intent = form.querySelector('input[name="intent"]:checked').value;
      var lines = ["Hi Sonya,", "", "I want to " + intent.toLowerCase() + ".", "Property type: " + g("type")];
      if (g("size")) lines.push("Size: " + g("size"));
      if (g("area")) lines.push("Area, road or address: " + g("area"));
      if (g("msg")) lines.push("", g("msg"));
      lines.push("", g("name"), g("email")); if (g("phone")) lines.push(g("phone"));
      var href = "mailto:Sonya@SonyaRealty.com?subject=" + encodeURIComponent(intent + " inquiry from " + g("name")) + "&body=" + encodeURIComponent(lines.join("\n"));
      var ok = d.getElementById("lf-ok"); d.getElementById("lf-mail").href = href; ok.hidden = false; ok.focus();
      window.SR_LAST_LEAD = { intent: intent, type: g("type"), size: g("size"), area: g("area"), name: g("name"), email: g("email"), phone: g("phone"), msg: g("msg") };
      window.location.href = href;
    });
    ["name", "email"].forEach(function (n) { el(n).addEventListener("input", function () { if (el(n).getAttribute("aria-invalid") === "true") check(el(n), n === "name" ? el(n).value.trim().length > 1 : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el(n).value.trim())); }); });
  }
})();
