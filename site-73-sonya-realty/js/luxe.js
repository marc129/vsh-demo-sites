/* Sonya Realty, luxury edition: cinema header, transparent to solid bar, side drawer, portfolio views, reveals, consultation form. */
(function () {
  "use strict";
  var d = document, w = window, root = d.documentElement;
  root.classList.add("js");
  var reduce = w.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Cinema header: muted inline loop; Play/Pause control; paused for reduced motion and while off screen */
  var v = d.getElementById("cinev"), pp = d.getElementById("cinepp"), held = false;
  if (v) {
    v.muted = true; v.defaultMuted = true; v.playsInline = true;
    var mark = function (p) { if (!pp) return; pp.setAttribute("aria-pressed", p ? "true" : "false"); pp.querySelector(".pp-l").textContent = p ? "Play" : "Pause"; };
    var go = function () { var r = v.play(); if (r && r.catch) r.catch(function () { mark(true); }); };
    v.addEventListener("play", function () { mark(false); });
    v.addEventListener("pause", function () { mark(true); });
    if (reduce) { held = true; v.removeAttribute("autoplay"); v.pause(); mark(true); } else go();
    /* From 21s the film shows the INVESTMENT lettering and then the Sonya Realty monument sign: step the title aside until the loop restarts */
    var tx = d.getElementById("cinetx");
    if (tx) v.addEventListener("timeupdate", function () { var t = v.currentTime, dur = v.duration || 30, on = t > 21 && t < dur - 0.05; tx.classList.toggle("off", on); v.parentNode.classList.toggle("sign", on); });
    /* Pick the right cut again if the frame was sized late (for example inside an embedding iframe) or the window is resized */
    var mq = "(max-width: 760px), (max-aspect-ratio: 4/5)", rz = null;
    var fit = function () {
      var want = v.getAttribute(w.matchMedia(mq).matches ? "data-m" : "data-d"), s = v.querySelector("source");
      if (!want || !s || s.getAttribute("src") === want) return;
      s.setAttribute("src", want); v.poster = v.getAttribute(w.matchMedia(mq).matches ? "data-pm" : "data-pd") || v.poster; v.load(); if (!held) go();
    };
    w.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(fit, 250); });
    w.addEventListener("load", fit);
    if (pp) pp.addEventListener("click", function () { if (v.paused) { held = false; go(); } else { held = true; v.pause(); } });
    if ("IntersectionObserver" in w) new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { if (!held) go(); } else if (!v.paused) v.pause(); });
    }, { threshold: 0.04 }).observe(v);
  }

  /* Bar: transparent over the cinema, solid alabaster after it */
  var bar = d.getElementById("bar"), home = d.body.classList.contains("pg-home");
  var setBar = function () { if (home && bar) bar.classList.toggle("bar-solid", w.scrollY > 60); };
  w.addEventListener("scroll", setBar, { passive: true }); setBar();

  /* Side drawer */
  var btn = d.querySelector(".bar-menu"), side = d.getElementById("side"), last = null;
  var open = function () {
    last = d.activeElement; side.hidden = false; btn.setAttribute("aria-expanded", "true"); d.body.style.overflow = "hidden";
    requestAnimationFrame(function () { side.classList.add("on"); }); side.querySelector(".side-x").focus();
  };
  var close = function () {
    side.classList.remove("on"); btn.setAttribute("aria-expanded", "false"); d.body.style.overflow = "";
    setTimeout(function () { if (!side.classList.contains("on")) side.hidden = true; }, reduce ? 0 : 450);
    if (last && last.focus) last.focus();
  };
  if (btn && side) {
    btn.addEventListener("click", open);
    side.querySelectorAll("[data-close]").forEach(function (x) { x.addEventListener("click", close); });
    side.querySelectorAll(".side-list a").forEach(function (a) { a.addEventListener("click", function () { last = null; close(); }); });
    side.addEventListener("click", function (e) { if (e.target === side) close(); });
    d.addEventListener("keydown", function (e) {
      if (side.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        var f = [].slice.call(side.querySelectorAll("button, a")), i = f.indexOf(d.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
  }

  /* Portfolio: exclusive listings or recent sales, filter by type */
  var segs = d.querySelectorAll(".seg-b"), fls = d.querySelectorAll(".fl"), A = d.getElementById("pg-active"), S = d.getElementById("pg-sold"), F = d.querySelector(".fls"), H = d.getElementById("props-h");
  segs.forEach(function (b) {
    b.addEventListener("click", function () {
      var sold = b.dataset.v === "sold";
      segs.forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
      A.hidden = sold; S.hidden = !sold; if (F) F.hidden = sold; if (H) H.textContent = sold ? "Recent sales" : "Exclusive listings";
    });
  });
  fls.forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.dataset.f;
      fls.forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
      A.querySelectorAll(".pc").forEach(function (c) { c.hidden = !(f === "all" || c.dataset.k === f); });
    });
  });

  /* Recent sales deep link */
  var goSold = function () { if (location.hash === "#sales") { var b = d.querySelector('.seg-b[data-v="sold"]'); if (b) b.click(); } };
  goSold(); w.addEventListener("hashchange", goSold);

  /* Testimonials: three quotes in a sideways track that advances on its own; swipe, hover or focus pauses it */
  var pt = d.getElementById("praise-track");
  if (pt) {
    var sl = [].slice.call(pt.querySelectorAll(".praise-s")), pc = d.getElementById("praise-i"), pg = [].slice.call(d.querySelectorAll(".praise-prog i")), pi = 0;
    var pad = function (n) { return (n < 9 ? "0" : "") + (n + 1); };
    var current = function () {
      if (pt.scrollLeft >= pt.scrollWidth - pt.clientWidth - 2) return sl.length - 1;
      var x = pt.getBoundingClientRect().left, best = 0, bd = Infinity;
      sl.forEach(function (s, k) { var dd = Math.abs(s.getBoundingClientRect().left - x); if (dd < bd) { bd = dd; best = k; } });
      return best;
    };
    var sync = function () { pi = current(); if (pc) pc.textContent = pad(pi); pg.forEach(function (p, k) { p.className = k === pi ? "on" : ""; }); };
    var slideTo = function (n) {
      n = (n + sl.length) % sl.length;
      var left = pt.scrollLeft + sl[n].getBoundingClientRect().left - pt.getBoundingClientRect().left;
      pt.scrollTo({ left: left, behavior: reduce ? "auto" : "smooth" });
    };
    var tk = null; pt.addEventListener("scroll", function () { clearTimeout(tk); tk = setTimeout(sync, 60); }, { passive: true });
    pt.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") { e.preventDefault(); slideTo(pi + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); slideTo(pi - 1); } });
    w.addEventListener("resize", sync); sync();
    pg.forEach(function (p, k) { p.addEventListener("click", function () { slideTo(k); }); });
    /* auto advance: every 5.5s, loops to the first, stays still while the visitor touches, hovers or focuses, and when off screen */
    if (!reduce && sl.length > 1) {
      var timer = null, hold = 0, vis = false, resumeT = null;
      var tick = function () { if (hold > 0 || !vis || d.hidden) return; slideTo(pi + 1); };
      var start = function () { clearInterval(timer); timer = setInterval(tick, 5500); };
      var pause = function () { hold++; clearTimeout(resumeT); };
      var release = function () { clearTimeout(resumeT); resumeT = setTimeout(function () { hold = Math.max(0, hold - 1); start(); }, 4000); };
      var down = false;
      pt.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") pause(); });
      pt.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") release(); });
      pt.addEventListener("touchstart", function () { if (!down) { down = true; pause(); } }, { passive: true });
      var up = function () { if (down) { down = false; release(); } };
      pt.addEventListener("touchend", up, { passive: true }); pt.addEventListener("touchcancel", up, { passive: true });
      pt.addEventListener("focusin", pause); pt.addEventListener("focusout", release);
      if ("IntersectionObserver" in w) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) start(); }, { threshold: 0.5 }).observe(pt); else vis = true;
      start();
    }
  }

  /* Reveal */
  var rv = d.querySelectorAll(".intro-in, .props-top, .pc, .num, .meet-t, .mkts-top, .mk, .praise-in, .co-l, .xf, .es-dl, .es-side");
  if ("IntersectionObserver" in w && !reduce) {
    rv.forEach(function (e) { e.classList.add("rv"); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -5% 0px", threshold: 0.05 });
    rv.forEach(function (e) { io.observe(e); });
  }

  /* Consultation form */
  var form = d.getElementById("xf");
  if (form) {
    var el = function (n) { return form.elements.namedItem(n); };
    var re = new URLSearchParams(location.search).get("re");
    if (re && w.fetch) fetch("js/estates.json").then(function (r) { return r.json(); }).then(function (m) {
      if (!m[re]) return; el("msg").value = "I would like details on " + m[re] + ", Texas.";
      if (/suite/i.test(m[re])) el("interest").value = "Leasing";
    }).catch(function () {});
    var ok = function (n, good) { var f = el(n); f.parentNode.classList.toggle("bad", !good); f.setAttribute("aria-invalid", String(!good)); d.getElementById("x-" + n + "-e").hidden = good; return good; };
    var mailOk = function () { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el("email").value.trim()); };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var a = ok("first", el("first").value.trim().length > 0), b = ok("email", mailOk());
      if (!a) { el("first").focus(); return; } if (!b) { el("email").focus(); return; }
      var g = function (n) { return (el(n).value || "").trim(); };
      var name = (g("first") + " " + g("last")).trim();
      var body = ["Dear Sonya,", "", "I would like a private consultation about: " + g("interest") + "."];
      if (g("msg")) body.push("", g("msg"));
      body.push("", name, g("email")); if (g("phone")) body.push(g("phone"));
      var href = "mailto:Sonya@SonyaRealty.com?subject=" + encodeURIComponent("Private consultation request: " + name) + "&body=" + encodeURIComponent(body.join("\n"));
      d.getElementById("xf-mail").href = href; var o = d.getElementById("xf-ok"); o.hidden = false; o.focus();
      w.SR_REQUEST = { name: name, email: g("email"), phone: g("phone"), interest: g("interest"), msg: g("msg") };
      w.location.href = href;
    });
    ["first", "email"].forEach(function (n) { el(n).addEventListener("input", function () { if (el(n).getAttribute("aria-invalid") === "true") ok(n, n === "email" ? mailOk() : el(n).value.trim().length > 0); }); });
  }
})();
