/* VetTitle: smooth scroll, header and rail state, full-screen menu, parallax, the 1031 clock, reveals. */
(function () {
  "use strict";
  var d = document, w = window, root = d.documentElement;
  var $ = function (id) { return d.getElementById(id); };
  var all = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  var reduce = w.matchMedia("(prefers-reduced-motion: reduce)").matches, hasIO = "IntersectionObserver" in w;

  /* Lenis: skipped for reduced motion, and the page still works if it fails to load */
  var lenis = null;
  if (w.Lenis && !reduce) {
    try {
      lenis = new w.Lenis({ lerp: 0.16, smoothWheel: true, syncTouch: false });
      var raf = function (t) { lenis.raf(t); w.requestAnimationFrame(raf); };
      w.requestAnimationFrame(raf);
    } catch (e) { lenis = null; }
  }
  var hold = function (on) { if (lenis) { if (on) lenis.stop(); else lenis.start(); } };

  /* Anchor links travel through Lenis, then hand focus to the section */
  d.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    var a = e.target.closest && e.target.closest("a[href^='#']"), to = a && $(a.getAttribute("href").slice(1));
    if (!to) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(to.id === "top" ? 0 : to, { duration: 1.6, force: true }); else if (to.id === "top") w.scrollTo(0, 0); else to.scrollIntoView();
    to.setAttribute("tabindex", "-1"); to.style.outline = "none"; to.focus({ preventScroll: true });
    if (w.history.replaceState) w.history.replaceState(null, "", "#" + to.id);
  });

  /* One scroll frame drives the header, the rail, the hero hand-off and the parallax */
  var bar = $("bar"), hero = $("top"), hin = $("hero-in"), hph = $("hero-ph"), rail = $("rail"), railT = $("rail-t"), railB = $("rail-b");
  var chapters = all("[data-ch]"), plx = all("[data-plx]").map(function (e) { return { e: e, box: e.closest("[data-box]"), k: parseFloat(e.getAttribute("data-plx")) || 8 }; });
  var nav = {}; all(".bar-nav a").forEach(function (a) { nav[a.getAttribute("href").slice(1)] = a; });
  var rows = all(".sv"), touch = w.matchMedia("(hover: none)"); /* no hover on touch: the service row at reading height opens onto its photograph */
  var queued = false, cur = null;
  function frame() {
    queued = false;
    if (root.classList.contains("ai-lock")) return; /* the concierge has the page pinned, so scrollY reads 0 */
    var y = w.scrollY, vh = w.innerHeight, max = root.scrollHeight - vh, i, r;
    bar.classList.toggle("on", y > 24);
    root.classList.toggle("past", y > vh * 0.62);
    hero.classList.toggle("away", y > vh * 1.1);
    railB.style.transform = "scaleY(" + (max > 0 ? Math.min(1, y / max) : 0).toFixed(4) + ")";
    for (i = chapters.length - 1; i > 0; i--) if (chapters[i].getBoundingClientRect().top <= vh * 0.5) break;
    if (chapters[i] !== cur) {
      cur = chapters[i];
      railT.textContent = i ? cur.getAttribute("data-ch") + " / " + cur.getAttribute("data-name") : "Scroll";
      rail.classList.toggle("lt", cur.getAttribute("data-tone") === "light");
      var id = cur.id === "compare" ? "why" : cur.id;
      Object.keys(nav).forEach(function (k) { if (k === id) nav[k].setAttribute("aria-current", "true"); else nav[k].removeAttribute("aria-current"); });
    }
    if (reduce) return;
    if (touch.matches) rows.forEach(function (e) { r = e.getBoundingClientRect(); e.classList.toggle("lit", r.top < vh * 0.56 && r.bottom > vh * 0.56); });
    if (y < vh * 1.3) {
      var p = Math.min(1, y / (vh * 0.82));
      hin.style.transform = y > 0 ? "translate3d(0," + (-p * 90).toFixed(1) + "px,0)" : "";
      hin.style.opacity = y > 0 ? (1 - p * p).toFixed(3) : "";
      hph.style.transform = y > 0 ? "translate3d(0," + (-p * 4).toFixed(2) + "%,0)" : "";
    }
    plx.forEach(function (x) {
      r = x.box.getBoundingClientRect(); if (r.bottom < -80 || r.top > vh + 80) return;
      var q = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
      x.e.style.transform = "translate3d(0," + (Math.max(-1, Math.min(1, q)) * -x.k).toFixed(2) + "%,0)";
    });
  }
  function ask() { if (!queued) { queued = true; w.requestAnimationFrame(frame); } }
  w.addEventListener("scroll", ask, { passive: true }); w.addEventListener("resize", ask); w.addEventListener("load", ask);
  frame();

  /* The concierge pins the body when it covers the page; Lenis waits for it */
  if ("MutationObserver" in w) {
    var locked = false;
    new MutationObserver(function () {
      var on = root.classList.contains("ai-lock"); if (on === locked) return;
      locked = on; hold(on); if (!on) ask();
    }).observe(root, { attributes: true, attributeFilter: ["class"] });
  }

  /* The concierge teaser stays out of the way of the trust ribbon, the BBB seal and the footer */
  if (hasIO) {
    var near = [], quiet = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var k = near.indexOf(e.target); if (e.isIntersecting && k < 0) near.push(e.target); else if (!e.isIntersecting && k >= 0) near.splice(k, 1); });
      root.classList.toggle("quiet", near.length > 0);
    }, { rootMargin: "160px 0px" }); /* early, so the teaser has faded before they arrive */
    all("[data-quiet]").forEach(function (e) { quiet.observe(e); });
  }

  /* Hero film control */
  var pp = $("pp");
  if (pp) pp.addEventListener("click", function () {
    var still = hero.classList.toggle("still");
    pp.setAttribute("aria-pressed", String(still)); pp.setAttribute("aria-label", still ? "Play background motion" : "Pause background motion");
  });

  /* Full-screen menu */
  var btn = d.querySelector(".bar-menu"), side = $("side");
  if (btn && side) {
    var label = btn.querySelector(".bar-ml"), timer = 0;
    var isOpen = function () { return btn.getAttribute("aria-expanded") === "true"; };
    var menu = function (on, keep) {
      clearTimeout(timer); btn.setAttribute("aria-expanded", String(on)); label.textContent = on ? "Close" : "Menu";
      btn.setAttribute("aria-label", on ? "Close menu" : "Open menu");
      root.classList.toggle("menu-on", on); hold(on); d.body.style.overflow = on ? "hidden" : "";
      $("main").inert = on; d.querySelector(".ft").inert = on; $("ai").style.visibility = on ? "hidden" : "";
      if (on) { side.hidden = false; side.getBoundingClientRect(); side.classList.add("on"); side.querySelector("a").focus({ preventScroll: true }); }
      else { side.classList.remove("on"); timer = setTimeout(function () { side.hidden = true; }, reduce ? 0 : 760); if (!keep) btn.focus({ preventScroll: true }); }
    };
    btn.setAttribute("aria-label", "Open menu");
    btn.addEventListener("click", function () { menu(!isOpen()); });
    all("a", side).concat(all(".mark")).forEach(function (a) { a.addEventListener("click", function () { if (isOpen()) menu(false, true); }); });
    d.addEventListener("keydown", function (e) {
      if (!isOpen()) return;
      if (e.key === "Escape") return menu(false);
      if (e.key !== "Tab") return;
      var f = [btn].concat(all("a", side)), k = f.indexOf(d.activeElement);
      if (e.shiftKey && k <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (k < 0 || k === f.length - 1)) { e.preventDefault(); f[0].focus(); }
    });
    w.matchMedia("(min-width: 1240px)").addEventListener("change", function (m) { if (m.matches && isOpen()) menu(false, true); });
  }

  /* 1031 clock: hover, focus, click or arrow keys choose a milestone */
  var clk = $("clk"), tabs = all(".ms"), panels = all(".mp");
  function milestone(n, focus) {
    tabs.forEach(function (t, i) { t.setAttribute("aria-selected", String(i === n)); t.tabIndex = i === n ? 0 : -1; panels[i].classList.toggle("on", i === n); });
    clk.setAttribute("data-on", n); if (focus) tabs[n].focus({ preventScroll: true });
  }
  if (clk) {
    milestone(1);
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { milestone(i); });
      t.addEventListener("focus", function () { milestone(i); });
      t.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") milestone(i); });
      t.addEventListener("keydown", function (e) {
        var to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (to === undefined) return; e.preventDefault(); milestone((to + tabs.length) % tabs.length, true);
      });
    });
    /* Calendar arithmetic only: the closing date plus 45 and plus 180 days */
    var din = $("clk-in"), out = $("clk-o");
    var day = function (s, n) { var p = s.split("-"); return new Date(+p[0], p[1] - 1, +p[2] + n).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }); };
    var row = function (k, v) { var s = d.createElement("span"), b = d.createElement("strong"); s.appendChild(d.createTextNode(k)); b.textContent = v; s.appendChild(b); return s; };
    var calc = function () {
      out.textContent = ""; if (!/^[12]\d{3}-\d\d-\d\d$/.test(din.value)) return;
      out.appendChild(row("Identify by", day(din.value, 45))); out.appendChild(row("Complete by", day(din.value, 180)));
      var note = d.createElement("small"); note.textContent = "Or your tax return due date including extensions, if that comes first. Confirm your dates with your qualified intermediary."; out.appendChild(note);
    };
    din.addEventListener("input", calc); din.addEventListener("change", calc);
    $("clk-d").addEventListener("submit", function (e) { e.preventDefault(); calc(); });
  }

  /* Reveals. Three ways in: the observer, a sweep on scroll, and a timeout if the observer never reports. */
  var wait = all(".rv, .rv-i, .rv-c, .rule"), alive = false, last = 0;
  function show(e) { e.classList.add("in"); var k = wait.indexOf(e); if (k >= 0) wait.splice(k, 1); }
  function showAll() { wait.slice().forEach(show); }
  function sweep() {
    var now = Date.now(); if (!wait.length || now - last < 180) return; last = now;
    var vh = w.innerHeight; wait.slice().forEach(function (e) { if (e.getBoundingClientRect().top < vh * 0.9) show(e); });
  }
  if (hasIO && !reduce) {
    var seen = new IntersectionObserver(function (es) {
      alive = true; es.forEach(function (e) { if (e.isIntersecting) { show(e.target); seen.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -7% 0px" });
    wait.slice().forEach(function (e) { seen.observe(e); });
    w.addEventListener("scroll", sweep, { passive: true });
    setTimeout(function () { if (!alive) showAll(); }, 2500);
    w.addEventListener("beforeprint", showAll);
  } else showAll();

  /* Service photographs are hover/tap reveals below the fold: fetch them only when the services list is near, not during first load */
  var bgs = all("[data-bg]");
  function paintBg() { bgs.forEach(function (e) { e.style.backgroundImage = 'url("' + e.getAttribute("data-bg") + '")'; }); bgs = []; }
  if (bgs.length) {
    var svList = bgs[0].closest("ul, ol, section") || bgs[0];
    if ("IntersectionObserver" in w) { var bgIO = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { bgIO.disconnect(); paintBg(); } }, { rootMargin: "800px 0px" }); bgIO.observe(svList); }
    else paintBg();
    w.addEventListener("beforeprint", paintBg);
  }

  w.VT_READY = true;
})();
