/* International Realty Plus: smooth scroll, pinned hero, chapter rail, parallax, reveals, menu, valuation form (mailto only, no network calls). */
(function () {
  "use strict";
  var d = document, w = window, root = d.documentElement;
  var $ = function (id) { return d.getElementById(id); }, all = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  var reduce = w.matchMedia("(prefers-reduced-motion: reduce)").matches, motion = !reduce && "IntersectionObserver" in w;

  /* Lenis smooth scroll; plain scrolling when motion is reduced */
  var lenis = null;
  if (w.Lenis && !reduce) lenis = new w.Lenis({ lerp: 0.085, smoothWheel: true });
  function go(target, done) {
    var el = typeof target === "string" ? d.querySelector(target) : target; if (!el) return;
    var top = el.id === "hero" ? 0 : el.getBoundingClientRect().top + w.scrollY;
    if (lenis) lenis.scrollTo(top, { duration: 1.5, force: true, onComplete: done }); else { w.scrollTo(0, top); if (done) done(); }
  }
  w.IRP = { lenis: lenis, go: go };

  /* Headlines: each word rises out of its own mask */
  if (motion) {
    root.classList.add("mo");
    all("[data-sp]").forEach(function (el) {
      var n = 0;
      (function walk(node) {
        [].slice.call(node.childNodes).forEach(function (c) {
          if (c.nodeType === 1) return walk(c);
          if (c.nodeType !== 3) return;
          var f = d.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { f.appendChild(d.createTextNode(" ")); return; }
            var o = d.createElement("span"), i = d.createElement("span"); o.className = "w"; i.style.setProperty("--i", n++); i.textContent = t;
            /* hand-kern a leading W: Bodoni leaves a hole after it */
            if (/^W[a-z]/.test(t)) { var k = d.createElement("span"); k.className = "k"; k.textContent = "W"; i.textContent = t.slice(1); i.insertBefore(k, i.firstChild); }
            o.appendChild(i); f.appendChild(o);
          });
          node.replaceChild(f, c);
        });
      })(el);
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { (e.target.irpMask || e.target).classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -9% 0px", threshold: 0.01 });
    all("[data-rv],[data-sp]").forEach(function (e) { io.observe(e); });
    /* a fully clipped element never counts as visible, so watch its parent instead */
    all("[data-mk]").forEach(function (e) { e.parentNode.irpMask = e; io.observe(e.parentNode); });
  }

  /* Scroll-linked work: header, hero exit, rail, parallax, timeline */
  var hd = $("hd"), hero = $("hero"), heroIn = $("hero-in"), dim = $("hero-dim"), rail = $("rail"), railT = $("rail-t"), railP = $("rail-p"), tl = $("tl");
  var pars = all(".par").map(function (el) { var k = +el.dataset.par; el.style.setProperty("--k", k); return { el: el, box: el.parentNode, k: k }; });
  var chs = all("[data-ch]"), tones = all("[data-tone]"), links = all(".hd-nav a"), lastT = "", lastCur = "";
  var plates = all(".st-f .fr,.nb-a:not(.nb-b) .ar-l .fr"); /* photographs that run under the rail */
  function frame() {
    var y = w.scrollY, vh = w.innerHeight, mid = vh / 2, i, r, moves = [];
    hd.classList.toggle("on", y > 40);
    if (!reduce && y < vh * 1.3) {
      var t = Math.min(1, y / vh);
      heroIn.style.transform = "translate3d(0," + (-y * 0.16).toFixed(1) + "px,0)"; heroIn.style.opacity = Math.max(0, 1 - t * 1.25).toFixed(3); dim.style.opacity = (t * 0.6).toFixed(3);
    }
    hero.classList.toggle("gone", !reduce && y > vh * 1.05);
    if (!reduce) {
      pars.forEach(function (p) {
        var b = p.box.getBoundingClientRect(); if (b.bottom < -80 || b.top > vh + 80) return;
        var q = (b.top + b.height / 2 - mid) / (mid + b.height / 2); moves.push([p.el, -q * p.k * b.height]);
      });
      moves.forEach(function (m) { m[0].style.transform = "translate3d(0," + m[1].toFixed(1) + "px,0)"; });
    }
    var cur = null, sec = null;
    for (i = 0; i < chs.length; i++) { r = chs[i].getBoundingClientRect(); if (chs[i] !== hero && r.top <= mid && r.bottom > mid) { cur = chs[i]; if (chs[i].id) sec = chs[i]; } }
    rail.classList.toggle("on", !!cur && !plates.some(function (p) { var b = p.getBoundingClientRect(); return b.top < mid + 150 && b.bottom > mid - 150; }));
    if (cur) {
      if (cur.dataset.ch !== lastT) { lastT = cur.dataset.ch; railT.textContent = lastT; }
      r = cur.getBoundingClientRect(); railP.style.transform = "scaleY(" + Math.min(1, Math.max(0, (mid - r.top) / r.height)).toFixed(3) + ")";
      var gx = rail.getBoundingClientRect().left, dark = false;
      tones.forEach(function (s) { var b = s.getBoundingClientRect(); if (s !== hero && b.top <= mid && b.bottom > mid && b.left <= gx) dark = s.dataset.tone === "dark"; });
      rail.classList.toggle("dk", dark);
    }
    var id = sec ? sec.id : ""; if (id !== lastCur) { lastCur = id; links.forEach(function (a) { if (a.getAttribute("href") === "#" + id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); }
    if (tl) { r = tl.getBoundingClientRect(); tl.style.setProperty("--p", reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.72 - r.top) / r.height)).toFixed(3)); }
  }
  var dirty = true, mark = function () { dirty = true; };
  w.addEventListener("scroll", mark, { passive: true }); w.addEventListener("resize", mark); w.addEventListener("load", mark);
  (function loop(t) { if (lenis) lenis.raf(t); if (dirty) { dirty = false; frame(); } requestAnimationFrame(loop); })(performance.now());

  /* Full-screen menu */
  var btn = $("menu-open"), side = $("side"), timer = null;
  function openSide() {
    clearTimeout(timer); side.hidden = false; btn.setAttribute("aria-expanded", "true"); if (lenis) lenis.stop(); d.body.style.overflow = "hidden";
    side.getBoundingClientRect(); side.classList.add("on"); side.querySelector(".side-x").focus();
  }
  function closeSide(back) {
    side.classList.remove("on"); btn.setAttribute("aria-expanded", "false"); if (lenis) lenis.start(); d.body.style.overflow = "";
    timer = setTimeout(function () { side.hidden = true; }, reduce ? 0 : 750); if (back) btn.focus();
  }
  btn.addEventListener("click", openSide);
  all("[data-close]", side).forEach(function (x) { x.addEventListener("click", function () { closeSide(true); }); });
  d.addEventListener("keydown", function (e) {
    if (!side.classList.contains("on")) return;
    if (e.key === "Escape") return closeSide(true);
    if (e.key !== "Tab") return;
    var f = all("button,a", side), a = f[0], z = f[f.length - 1];
    if (e.shiftKey && d.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && d.activeElement === z) { e.preventDefault(); a.focus(); }
  });

  /* Valuation form: builds an email to the office */
  var form = $("xf"), OFFICE = "irptampabay@verizon.net";
  var field = function (n) { return form.elements.namedItem(n); }, val = function (n) { return field(n).value.trim(); };
  var tests = { name: function () { return val("name").length > 0; }, email: function () { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val("email")); } };
  function check(n) { var ok = tests[n](); field(n).setAttribute("aria-invalid", String(!ok)); $("x-" + n + "-e").hidden = ok; return ok; }
  Object.keys(tests).forEach(function (n) { field(n).addEventListener("input", function () { if (field(n).getAttribute("aria-invalid") === "true") check(n); }); });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var a = check("name"), b = check("email"); if (!a) return field("name").focus(); if (!b) return field("email").focus();
    var body = ["Hello International Realty Plus,", "", "I would like help with: " + val("interest")];
    if (val("addr")) body.push("Property or area: " + val("addr"));
    if (val("msg")) body.push("", val("msg"));
    body.push("", val("name"), val("email")); if (val("phone")) body.push(val("phone"));
    var href = "mailto:" + OFFICE + "?subject=" + encodeURIComponent(val("interest") + ": " + val("name")) + "&body=" + encodeURIComponent(body.join("\r\n"));
    $("xf-mail").href = href; $("xf-ok").hidden = false; $("xf-ok").focus(); w.location.href = href;
  });

  /* In-page links: smooth travel, and "Request a valuation" style links choose the topic */
  d.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute("href"), el = d.querySelector(id); if (!el) return;
    if (a.dataset.interest) field("interest").value = a.dataset.interest;
    e.preventDefault(); if (side.contains(a)) closeSide(false);
    go(el); history.replaceState(null, "", id); el.setAttribute("tabindex", "-1"); el.style.outline = "none"; el.focus({ preventScroll: true });
  });
})();
