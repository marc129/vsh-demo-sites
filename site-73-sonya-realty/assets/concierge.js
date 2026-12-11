/* Sonya Realty office concierge. Scripted and client side: it answers only from Sonya's published facts and never sends anything. */
(function () {
  "use strict";
  var d = document, PRE = window.SR_PRE || "";
  var PH = "(972) 948-9200", MAIL = "Sonya@SonyaRealty.com";
  var lk = function (slug) { return PRE + "properties/" + slug + ".html"; };
  var KB = [
    { k: ["hours", "phone", "call", "email", "address", "reach"], a: ["Call " + PH + " or email " + MAIL + ". The office is at 1306 Wall St, Dallas, TX 75216, open Monday to Friday, 9 AM to 6 PM."] },
    { k: ["celina", "tollway", "9.26"], a: ["9.26 acres on the Dallas North Tollway in Celina is listed at $12,500,000, as shown on RealtyHop and HAR.com."], l: ["Open the Celina listing", lk("celina-dallas-north-tollway-9-26-acres")] },
    { k: ["preston", "151"], a: ["151 acres on Preston Road in Sherman is listed at $18,900,000, as shown on RealtyHop."], l: ["Open the Preston Road listing", lk("sherman-preston-road-151-acres")] },
    { k: ["gunter", "fm 121", "123"], a: ["123 acres on FM 121 in Gunter is listed at $11,999,000, as shown on RealtyHop."], l: ["Open the Gunter listing", lk("gunter-fm-121-123-acres")] },
    { k: ["suite 120", "#120", "lease", "leasing", " rent", "rental"], a: ["Suite 120 at 820 N Zang Blvd in Dallas is offered for lease at $3,570 a month, as shown on RealtyHop."], l: ["Open Suite 120", lk("dallas-820-n-zang-blvd-suite-120")] },
    { k: ["zang"], a: ["820 N Zang Blvd in Dallas 75208 is a 0.32 acre lot listed at $1,695,000. Suite 120 at the same address is also offered for lease."], l: ["Open 820 N Zang Blvd", lk("dallas-820-n-zang-blvd")] },
    { k: ["mesquite", "susan", "house", "home", "bedroom"], a: ["3525 Susan Drive in Mesquite has 3 bedrooms, 1 bath and 1,051 sq ft, listed at $310,000 as shown on RealtyHop and HAR.com."], l: ["Open 3525 Susan Drive", lk("mesquite-3525-susan-drive")] },
    { k: ["melton", "howe"], a: ["877 Melton Road in Howe sold for $3,588,000. Sonya represented the seller, per RealtyHop's transaction history."], l: ["Open 877 Melton Road", lk("howe-877-melton-road")] },
    { k: ["land", "acre", "acreage", "lot", "ranch", "develop", "invest"], a: ["Land is the heart of Sonya's practice. Current listings include 9.26 acres on the Dallas North Tollway in Celina, 151 acres on Preston Road in Sherman and 123 acres on FM 121 in Gunter.", "She helps investors buy lots and acreage to develop or hold, with a clear view of market value and growth potential."], l: ["See the register", PRE + "index.html#register"] },
    { k: ["commercial", "retail", "office", "industrial", "mixed", "business"], a: ["Sonya Realty handles commercial acquisitions, dispositions and leasing for investors, developers and business owners, including industrial, retail, office and mixed use property."] },
    { k: ["sold", "sale", "record", "track", "closed", "numbers"], a: ["Sonya's site cites 40 years in real estate and over $50M in total sales. HAR.com shows 43 sales in the last five years.", "Recent seller sides include 877 Melton Road in Howe ($3,588,000), 22300 State Hwy 56 in Southmayd ($3,000,000) and 5277 County Road 52 in Celina ($3,000,000)."] },
    { k: ["sell", "selling", "worth", "value", "valuation"], a: ["Sonya has represented sellers of homes, commercial sites and large tracts across Dallas and Grayson County. The contact form lets you tell her about your property, or call " + PH + "."], l: ["Go to the contact form", PRE + "index.html#contact"] },
    { k: ["buy", "buying", "purchase", "looking"], a: ["Sonya searches the market for property that fits your needs and budget, negotiates on your behalf and stays with you through closing."], l: ["Tell Sonya what you need", PRE + "index.html#contact"] },
    { k: ["where", "area", "county", "grayson", "collin", "dallas", "sherman", "territory"], a: ["Sonya works across Dallas County (Dallas, Mesquite), Collin County (Celina) and Grayson County (Sherman, Gunter, Howe, Whitesboro, Southmayd, Bells and Collinsville)."] },
    { k: ["review", "client", "testimonial", "say"], a: ["Park Dental, quoted on sonyarealty.com: \u201cSonya delivered exceptional results with expert guidance. We couldn\u2019t have asked for a better partner!\u201d"] },
    { k: ["who", "about", "story", "father", "experience", "years", "license", "broker", "sonya"], a: ["Sonya Rafie founded Sonya Realty, LLC in Dallas. Her Texas license number is 0330549 and her site cites 40 years in real estate.", "Her passion started watching her father, Mostafa Rafie, turn raw land into opportunity. The company's mission: help you build your future, one piece of land at a time."] },
    { k: ["contact", "call", "phone", "email", "office", "hours", "talk", "reach", "address"], a: ["Call " + PH + " or email " + MAIL + ". The office is at 1306 Wall St, Dallas, TX 75216, open Monday to Friday, 9 AM to 6 PM."] }
  ];
  var SUG = ["Land for sale", "Commercial property", "What has Sonya sold?", "Where does she work?", "Office hours and phone"];
  var MISS = "I only answer from Sonya's published information, and I don't have that one. Sonya can answer it directly at " + PH + ".";

  var fab = d.createElement("button");
  fab.type = "button"; fab.className = "cc-fab"; fab.setAttribute("aria-haspopup", "dialog");
  fab.innerHTML = '<span class="cc-dot" aria-hidden="true"></span>Ask the office';
  var box = d.createElement("section");
  box.className = "cc"; box.hidden = true; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "false"); box.setAttribute("aria-labelledby", "cc-t");
  box.innerHTML = '<div class="cc-h"><img src="' + PRE + 'media/img/sonya-rafie.jpg" alt=""><div><b id="cc-t">Sonya Realty concierge</b><small>Automated answers from published facts</small></div><button type="button" class="cc-x" aria-label="Close concierge">\u00d7</button></div>' +
    '<div class="cc-log" aria-live="polite"></div><div class="cc-sug"></div>' +
    '<form class="cc-f"><label class="sr-only" for="cc-in">Your question</label><input id="cc-in" autocomplete="off" placeholder="Ask about land, listings or the office"><button type="submit">Ask</button></form>' +
    '<p class="cc-n">Demo concierge. It does not send messages. For anything else call ' + PH + '.</p>';
  d.body.appendChild(fab); d.body.appendChild(box);
  var log = box.querySelector(".cc-log"), sug = box.querySelector(".cc-sug"), inp = box.querySelector("#cc-in"), started = false;

  function msg(text, who, link) {
    var p = d.createElement("p"); p.className = "m " + (who === "u" ? "m-u" : "m-b"); p.textContent = text;
    if (link) { p.appendChild(d.createTextNode(" ")); var a = d.createElement("a"); a.href = link[1]; a.textContent = link[0]; p.appendChild(a); }
    log.appendChild(p); log.scrollTop = log.scrollHeight;
  }
  function chips() {
    sug.innerHTML = "";
    SUG.forEach(function (s) { var b = d.createElement("button"); b.type = "button"; b.textContent = s; b.addEventListener("click", function () { ask(s); }); sug.appendChild(b); });
  }
  function answer(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < KB.length; i++) for (var j = 0; j < KB[i].k.length; j++) if (s.indexOf(KB[i].k[j]) > -1) return KB[i];
    return null;
  }
  function ask(q) {
    q = (q || "").trim(); if (!q) return;
    msg(q, "u"); var hit = answer(q);
    setTimeout(function () {
      if (!hit) { msg(MISS, "b"); return; }
      hit.a.forEach(function (t, i) { msg(t, "b", i === hit.a.length - 1 ? hit.l : null); });
    }, 250);
  }
  function open(q) {
    box.hidden = false; fab.hidden = true;
    if (!started) { started = true; msg("Hello. I can tell you about Sonya's listings, recent sales, the areas she works in and how to reach the office.", "b"); chips(); }
    if (q) ask(q);
    inp.focus();
  }
  function close() { box.hidden = true; fab.hidden = false; fab.focus(); }
  fab.addEventListener("click", function () { open(); });
  box.querySelector(".cc-x").addEventListener("click", close);
  box.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  box.querySelector("form").addEventListener("submit", function (e) { e.preventDefault(); var q = inp.value; inp.value = ""; ask(q); });
  d.querySelectorAll("[data-ask]").forEach(function (b) { b.addEventListener("click", function () { open(b.getAttribute("data-ask")); }); });
  window.SRConcierge = { open: open, ask: ask, close: close };
})();
