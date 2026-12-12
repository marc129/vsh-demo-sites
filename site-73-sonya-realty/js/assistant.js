/* Sonya Realty assistant: answers only from published Sonya Realty facts, then captures the lead. */
(function () {
  "use strict";
  var d = document, w = window, F = w.SR_FACTS || { listings: [], sold: [], markets: [] };
  var root = d.getElementById("ai"); if (!root) return;
  var pre = root.getAttribute("data-pre") || "", L = d.getElementById("ai-l"), P = d.getElementById("ai-p"), X = d.getElementById("ai-x"),
      log = d.getElementById("ai-log"), Q = d.getElementById("ai-q"), form = d.getElementById("ai-f"), inp = d.getElementById("ai-in");
  var OFFICE = { phone: "(972) 948-9200", tel: "+19729489200", email: "Sonya@SonyaRealty.com", addr: "1306 Wall St, Dallas, TX 75216", hours: "Monday to Friday, 9 AM to 6 PM" };
  var active = F.listings.filter(function (x) { return x.status !== "Sold"; });
  var lead = null, started = false;
  var ICE = "Welcome to Sonya Realty. Are you looking to buy land or commercial property in North Texas, or thinking about selling a tract you own?";

  function node(tag, cls, txt) { var e = d.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function say(parts, who) {
    var m = node("div", "ai-m " + (who === "me" ? "ai-me" : "ai-bot"));
    (Array.isArray(parts) ? parts : [parts]).forEach(function (p) {
      if (typeof p === "string") m.appendChild(d.createTextNode(p));
      else if (p.br) m.appendChild(d.createElement("br"));
      else { var a = node("a", null, p.t); a.href = p.h; m.appendChild(a); }
    });
    log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
  }
  function rich(text) {
    var parts = [], re = /(https?:\/\/[^\s)]+[^\s).,])|([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})|(\(972\) 948-9200)/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) parts.push(text.slice(last, m.index));
      if (m[1]) { var u = m[1], own = u.indexOf("marc129.github.io/vsh-demo-sites/site-73-sonya-realty/") > -1; parts.push({ t: own ? "View the listing" : u, h: own ? pre + u.split("site-73-sonya-realty/")[1] : u }); }
      else if (m[2]) parts.push({ t: m[2], h: "mailto:" + m[2] }); else parts.push({ t: m[3], h: "tel:" + OFFICE.tel });
      last = re.lastIndex;
    }
    if (last < text.length) parts.push(text.slice(last));
    return parts;
  }
  function chips(list) {
    Q.innerHTML = "";
    list.forEach(function (c) { var b = node("button", "ai-c", c[0]); b.type = "button"; b.addEventListener("click", function () { say(c[0], "me"); c[1](); }); Q.appendChild(b); });
    log.scrollTop = log.scrollHeight;
  }
  function icebreak() { chips(STARTERS); }
  function home() {
    chips([["Exclusive listings", listings], ["Sell my land", sell], ["Buy or invest", buy], ["Lease space", lease], ["Book a consultation", function () { startLead(); }], ["Office and hours", office]]);
  }
  function url(x) { return pre + "estates/" + x.slug + ".html"; }
  function line(x) { return x.name + ", " + x.city + ": " + x.price + (x.sum ? " (" + x.sum + ")" : ""); }
  function offer(prop, interest) {
    chips([["Request details", function () { startLead(prop, interest); }], ["Call " + OFFICE.phone, function () { w.location.href = "tel:" + OFFICE.tel; }], ["Something else", function () { say("Of course. What else would you like to know?"); home(); }]]);
  }
  function showList(xs, intro, interest) {
    var parts = [intro];
    xs.forEach(function (x) { parts.push({ br: 1 }, { t: line(x), h: url(x) }); });
    parts.push({ br: 1 }, "Would you like Sonya to send you the details?");
    say(parts); offer(xs.length === 1 ? xs[0] : null, interest);
  }
  function listings() { showList(active, "Sonya's current exclusive listings:", "Buying"); }
  function buy() { showList(active.filter(function (x) { return x.kind === "land"; }), "Land currently offered by Sonya Realty in North Texas:", "Investing"); }
  function lease() { showList(active.filter(function (x) { return /lease/i.test(x.status); }), "Available for lease:", "Leasing"); }
  function home_() { showList(active.filter(function (x) { return x.kind === "residential"; }), "Residential listing:", "Buying"); }
  function commercial() { showList(active.filter(function (x) { return x.kind === "commercial"; }), "Commercial property on North Zang Boulevard in Dallas:", "Buying"); }
  function sell() {
    var s = F.sold.slice(0, 3).map(function (x) { return x.name + ", " + x.city + " (" + x.price + ")"; }).join("; ");
    say("Sonya represents sellers of land, commercial and residential property across Dallas and North Texas, with 40 years in real estate and over $50M in total sales. Recent closings include " + s + ". Shall I arrange a private consultation about your property?");
    chips([["Yes, request a consultation", function () { startLead(null, "Selling"); }], ["Recent sales", sold], ["Something else", function () { say("Of course. What else would you like to know?"); home(); }]]);
  }
  function sold() {
    var parts = ["Recent closed sales:"];
    F.sold.forEach(function (x) { parts.push({ br: 1 }, x.name + ", " + x.city + ": " + x.price + " (" + x.role.toLowerCase() + ")"); });
    F.listings.filter(function (x) { return x.status === "Sold"; }).forEach(function (x) { parts.push({ br: 1 }, x.name + ", " + x.city + ": " + x.price + " (seller represented)"); });
    say(parts); offer(null, "Selling");
  }
  function about() {
    say("Sonya Rafie is the founder and broker of Sonya Realty, LLC in Dallas (Texas license 0330549). She has 40 years in real estate and over $50M in total sales across land, commercial and residential property. Her approach, learned from her father Mostafa Rafie: build your future, one piece of land at a time.");
    offer(null, "");
  }
  function office() {
    say(["Sonya Realty, " + OFFICE.addr + ".", { br: 1 }, OFFICE.hours + ".", { br: 1 }, { t: OFFICE.phone, h: "tel:" + OFFICE.tel }, " or ", { t: OFFICE.email, h: "mailto:" + OFFICE.email }]);
    offer(null, "");
  }
  function markets() { say("Sonya works across " + F.markets.join(", ") + ", from Dallas city lots north along the Tollway, Preston Road and US 75 into Grayson County."); offer(null, ""); }

  var STARTERS = [["Buying land or commercial", function () { ask_ai("I am interested in buying land or commercial property in North Texas."); }],
    ["Thinking of selling", function () { ask_ai("I am thinking of selling a tract of land I own."); }], ["Ask about a listing", function () { ask_ai("Which properties do you have listed right now?"); }]];

  /* Lead capture */
  var STEPS = ["name", "contact", "interest", "note"];
  function startLead(prop, interest, note) {
    lead = { step: 0, prop: prop || null, interest: interest || "", note: note || "" };
    say(prop ? "I will pass your request about " + prop.name + ", " + prop.city + " to Sonya. First, may I have your name?" : "I will prepare your request for Sonya. First, may I have your name?");
    chips([["Cancel", cancel]]); inp.focus();
  }
  function cancel() { lead = null; say("No problem. Anything else I can help with?"); home(); }
  function ask() {
    var k = STEPS[lead.step];
    if (k === "contact") { say("Thank you, " + lead.name.split(" ")[0] + ". What is the best email or phone number to reach you?"); chips([["Cancel", cancel]]); }
    else if (k === "interest") {
      if (lead.interest) { lead.step++; return ask(); }
      say("What would you like to discuss?");
      chips(["Buying", "Selling", "Leasing", "Investing"].map(function (t) { return [t, function () { lead.interest = t; lead.step++; ask(); }]; }));
    } else if (k === "note") { say("Anything Sonya should know? A short note, timing or acreage is helpful."); chips([["Skip", function () { lead.step++; finish(); }], ["Cancel", cancel]]); }
  }
  function selectValue(dn) {
    var i = dn.interest, p = dn.prop;
    if (i === "Leasing") return "Leasing";
    if (p && p.kind === "residential") return i === "Selling" ? "Selling a home" : "Buying a home";
    if (p && p.kind === "commercial") return "Commercial property";
    return i === "Selling" ? "Selling land" : "Acquiring land";
  }
  function finish() {
    var c = lead.contact, isMail = /@/.test(c), subj = "Consultation request: " + lead.name + (lead.prop ? " (" + lead.prop.name + ", " + lead.prop.city + ")" : "");
    var body = ["Dear Sonya,", "", "I would like to talk about: " + (lead.interest || "a private consultation") + "."];
    if (lead.prop) body.push("Property: " + lead.prop.name + ", " + lead.prop.city + ", Texas (" + lead.prop.price + ").");
    if (lead.note) body.push("", lead.note);
    body.push("", lead.name, c);
    var href = "mailto:" + OFFICE.email + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body.join("\n"));
    try { sessionStorage.setItem("sr-lead", "1"); } catch (e) {}
    w.SR_LEAD = { name: lead.name, contact: c, interest: lead.interest, property: lead.prop ? lead.prop.slug : "", note: lead.note, mailto: href };
    say(["Your request is ready:", { br: 1 }, lead.name + ", " + c, { br: 1 }, (lead.interest || "Consultation") + (lead.prop ? ", " + lead.prop.name + ", " + lead.prop.city : ""), { br: 1 }, "Send it to Sonya by email, or continue in the consultation form."]);
    var xf = d.getElementById("xf"), done = lead; lead = null;
    var list = [["Email Sonya now", function () { w.location.href = href; }]];
    if (xf) list.push(["Fill the consultation form", function () {
      var el = function (n) { return xf.elements.namedItem(n); }, parts = done.name.split(" ");
      el("first").value = parts.shift(); el("last").value = parts.join(" ");
      if (isMail) el("email").value = c; else el("phone").value = c;
      el("interest").value = selectValue(done);
      el("msg").value = (done.prop ? "Property: " + done.prop.name + ", " + done.prop.city + ", Texas. " : "") + (done.note || "");
      close(); d.getElementById("consult").scrollIntoView({ behavior: "smooth" }); setTimeout(function () { (isMail ? el("phone") : el("email")).focus({ preventScroll: true }); }, 600);
    }]);
    else list.push(["Open the consultation form", function () { w.location.href = pre + "index.html" + (done.prop ? "?re=" + done.prop.slug : "") + "#consult"; }]);
    list.push(["Start over", function () { say("How else may I help?"); home(); }]);
    chips(list);
  }
  function leadInput(t) {
    var k = STEPS[lead.step];
    if (k === "name") { if (t.length < 2) return say("Please share your name so Sonya knows who to reply to."); lead.name = t; lead.step++; return ask(); }
    if (k === "contact") {
      var mail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t), ph = (t.replace(/\D/g, "").length >= 10);
      if (!mail && !ph) return say("That does not look like an email or a 10 digit phone number. Could you check it?");
      lead.contact = t; lead.step++; return ask();
    }
    if (k === "interest") { lead.interest = t; lead.step++; return ask(); }
    if (k === "note") { lead.note = t; lead.step++; return finish(); }
  }

  /* Intent matching against published facts only */
  var KEYS = { "tollway": "celina-dallas-north-tollway", "celina": "celina-dallas-north-tollway", "preston": "sherman-preston-road", "sherman": "sherman-preston-road", "gunter": "gunter-fm-121", "fm 121": "gunter-fm-121",
    "suite": "dallas-820-n-zang-blvd-suite-120", "zang": "dallas-820-n-zang-blvd", "susan": "mesquite-3525-susan-drive", "mesquite": "mesquite-3525-susan-drive", "melton": "howe-877-melton-road", "howe": "howe-877-melton-road" };
  function bySlug(s) { return F.listings.filter(function (x) { return x.slug === s; })[0]; }
  function answer(t) {
    var q = t.toLowerCase();
    if (/(consult|appointment|schedule|meet|call me|contact me|talk to|speak)/.test(q)) return startLead(null, "", t);
    for (var k in KEYS) if (q.indexOf(k) > -1) {
      var x = bySlug(KEYS[k]);
      if (x.status === "Sold") { say(["877 Melton Road in Howe sold for " + x.price + ", with Sonya representing the seller. ", { t: "View the sale", h: url(x) }]); return offer(null, "Selling"); }
      say([x.name + ", " + x.city + ", Texas " + x.zip + ". " + x.status + ", " + x.price + (x.sum ? ", " + x.sum : "") + ". ", { t: "View the listing", h: url(x) }, { br: 1 }, "Would you like Sonya to send you the full details?"]);
      return offer(x, /lease/i.test(x.status) ? "Leasing" : "Buying");
    }
    if (/(sell|selling|list my|my land|my property|my home|worth|valu)/.test(q)) return sell();
    if (/(lease|rent|office space)/.test(q)) return lease();
    if (/(sold|recent sale|track record|closed)/.test(q)) return sold();
    if (/(home|house|bed|bath|residential)/.test(q)) return home_();
    if (/(commercial|retail|industrial)/.test(q)) return commercial();
    if (/(buy|purchase|acre|ranch|land|invest|tract)/.test(q)) return buy();
    if (/(listing|propert|available|for sale|price)/.test(q)) return listings();
    if (/(where|market|area|cities|city|county|north texas)/.test(q)) return markets();
    if (/(hour|open|address|office|phone|email|located|number)/.test(q)) return office();
    if (/(who|sonya|experience|years|about|license|broker|background)/.test(q)) return about();
    if (/^(hi|hello|hey|good (morning|afternoon|evening))\b/.test(q)) { say("Hello. I can share Sonya's listings, recent sales and office details, or arrange a private consultation."); return home(); }
    say("I only answer from Sonya Realty's published details, so let me pass your question to Sonya personally. May I have your name?");
    lead = { step: 0, prop: null, interest: "", note: t }; chips([["Cancel", cancel]]);
  }
  /* Live concierge: Cloudflare Workers AI grounded on Sonya Realty's verified facts; the scripted answers above are only a fallback */
  var API = "https://sonya-ai-concierge.opensignal-tracker.workers.dev/chat", hist = [], busy = false, offline = false;
  function typing() { var m = node("div", "ai-m ai-bot ai-typing"); m.setAttribute("aria-label", "Concierge is typing"); m.appendChild(node("i")); m.appendChild(node("i")); m.appendChild(node("i")); log.appendChild(m); log.scrollTop = log.scrollHeight; return m; }
  function aiLead(L2) {
    var c = String(L2.contact || ""), g = String(L2.goal || "").toLowerCase(), prop = null;
    if (L2.property) { var q = String(L2.property).toLowerCase(); F.listings.forEach(function (x) { var n = x.name.toLowerCase(); if ((q.indexOf(n) > -1 || n.indexOf(q) > -1) && (!prop || n.length > prop.name.length)) prop = x; }); }
    lead = { name: String(L2.name || "").trim(), contact: c, interest: g ? g.charAt(0).toUpperCase() + g.slice(1) : "", prop: prop, note: String(L2.note || "") };
    try { sessionStorage.setItem("sr-lead", "1"); } catch (e) {}
    finish();
  }
  function ask_ai(t) {
    if (offline) return answer(t);
    hist.push({ role: "user", content: t }); busy = true; var dots = typing(), ctl = w.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 20000);
    fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: hist.slice(-8), context: d.title }), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (res) {
        clearTimeout(timer); dots.remove(); busy = false;
        var text = String(res.reply || "").replace(/[\u2014\u2013]/g, ","); hist.push({ role: "assistant", content: text });
        var m = say(rich(text)); m.setAttribute("data-ai", "1"); w.SR_AI_LAST = text;
        if (res.lead && res.lead.name && res.lead.contact) aiLead(res.lead);
        else chips([["Talk to Sonya directly", function () { startLead(); }], ["Call " + OFFICE.phone, function () { w.location.href = "tel:" + OFFICE.tel; }]]);
      })
      .catch(function () { clearTimeout(timer); dots.remove(); busy = false; hist.pop(); offline = true; answer(t); });
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault(); var t = inp.value.trim(); if (!t || busy) return; inp.value = ""; say(t, "me");
    if (lead) leadInput(t); else ask_ai(t);
  });

  var EN = d.getElementById("ai-en");
  function open(auto) {
    auto = auto === true;
    P.hidden = false; L.setAttribute("aria-expanded", "true"); root.classList.add("on");
    hideTease(); seen();
    if (!started) { started = true; say(ICE); if (hist.length === 0) hist.push({ role: "assistant", content: ICE }); icebreak(); }
    if (!auto) inp.focus();
  }
  function close() {
    var was = root.classList.contains("engulf");
    P.hidden = true; L.setAttribute("aria-expanded", "false"); root.classList.remove("on", "engulf"); P.setAttribute("aria-modal", "false"); unlock();
    if (EN) EN.hidden = true; remember(); L.focus(); void was;
  }
  /* Body scroll lock that also holds on iOS, and a panel height that follows the soft keyboard */
  var lockY = null, vv = w.visualViewport;
  function fitVV() { if (!root.classList.contains("engulf") || !vv || !w.matchMedia("(max-width: 640px)").matches) return; P.style.height = vv.height + "px"; P.style.top = vv.offsetTop + "px"; P.style.bottom = "auto"; }
  function lock() {
    if (lockY !== null) return; lockY = w.scrollY; var b = d.body;
    d.documentElement.classList.add("ai-lock"); b.style.position = "fixed"; b.style.top = -lockY + "px"; b.style.left = "0"; b.style.right = "0"; b.style.width = "100%";
    if (vv) { vv.addEventListener("resize", fitVV); vv.addEventListener("scroll", fitVV); } fitVV();
  }
  function unlock() {
    if (vv) { vv.removeEventListener("resize", fitVV); vv.removeEventListener("scroll", fitVV); }
    P.style.height = ""; P.style.top = ""; P.style.bottom = "";
    d.documentElement.classList.remove("ai-lock");
    if (lockY === null) return; var b = d.body, y = lockY; lockY = null;
    b.style.position = ""; b.style.top = ""; b.style.left = ""; b.style.right = ""; b.style.width = ""; w.scrollTo({ top: y, behavior: "instant" });
  }
  function engulf() {
    root.classList.add("engulf"); P.setAttribute("aria-modal", "true"); lock(); if (EN) EN.hidden = false;
    open(true);
    if (started) { say("Before you go, may I help you find the right property, or pass a quick note to Sonya?"); chips(STARTERS); }
    var b = d.getElementById("ai-back"); if (b) b.focus();
  }
  L.addEventListener("click", function () { P.hidden ? open() : close(); });
  X.addEventListener("click", close);
  var back = d.getElementById("ai-back"); if (back) back.addEventListener("click", close);
  d.addEventListener("keydown", function (e) {
    if (root.classList.contains("engulf") && e.key === "Tab") {
      var f = [].slice.call(P.querySelectorAll("button, a, input, [tabindex='0']")).filter(function (x) { return x.offsetParent !== null; }), k = f.indexOf(d.activeElement);
      if (e.shiftKey && k <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && k === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
    if (e.key !== "Escape") return; var s = d.getElementById("side"); if (s && !s.hidden) return;
    if (!P.hidden) close(); else if (T && !T.hidden) { hideTease(); remember(); L.focus(); }
  });

  /* Natural invitation: opens once per session after 30% of the page is read or after a two minute pause */
  var T = d.getElementById("ai-tease"), TX = d.getElementById("ai-tx"), TQ = d.getElementById("ai-tq"), TC = d.getElementById("ai-tc");
  function ss(k, v) { try { if (v) sessionStorage.setItem(k, v); return sessionStorage.getItem(k); } catch (e) { return null; } }
  function remember() { ss("sr-ai-closed", "1"); }
  function seen() { ss("sr-ai-seen", "1"); }
  function hideTease() { if (T) T.hidden = true; }
  if (TQ) TQ.textContent = ICE;
  if (TC) STARTERS.forEach(function (c) { var b = node("button", "ai-c", c[0]); b.type = "button"; b.addEventListener("click", function () { open(true); started = true; say(c[0], "me"); c[1](); inp.focus(); }); TC.appendChild(b); });
  if (TX) TX.addEventListener("click", function () { hideTease(); remember(); L.focus(); });
  var drawerOpen = function () { var s = d.getElementById("side"); return s && !s.hidden; };
  var invited = false, STALL = 120000, stallT = null;
  function invite(why) {
    if (invited || ss("sr-ai-seen") || ss("sr-ai-closed") || !P.hidden) return;
    if (drawerOpen()) return;
    invited = true; w.removeEventListener("scroll", onScroll); clearTimeout(stallT); w.SR_AI_TRIGGER = why;
    if (w.matchMedia("(max-width: 640px)").matches) { if (T) { T.hidden = false; seen(); } } else open(true);
  }
  function onScroll() { var max = d.documentElement.scrollHeight - w.innerHeight; if (max > 0 && w.scrollY / max >= 0.3) invite("scroll"); }
  w.addEventListener("scroll", onScroll, { passive: true });
  stallT = setTimeout(function () { invite("stall"); }, STALL);

  /* Exit intent: one last, full screen invitation, once per visit */
  var t0 = Date.now();
  function exitOk() { return !(ss("sr-ai-exit") || ss("sr-lead") || drawerOpen() || root.classList.contains("engulf") || !P.hidden || Date.now() - t0 < 5000); }
  function fireExit(why) { if (!exitOk()) return; ss("sr-ai-exit", "1"); w.SR_AI_TRIGGER = why; try { if (d.activeElement && d.activeElement.blur) d.activeElement.blur(); } catch (e) {} engulf(); }
  var fine = w.matchMedia("(hover: hover) and (pointer: fine)");
  d.addEventListener("mouseout", function (e) {
    if (e.relatedTarget || e.clientY > 4 || !fine.matches) return;
    fireExit("exit");
  });
  /* Phones have no cursor: a quick flick upward toward the address bar, after the visitor has read past 35% of the page */
  var lastY = w.scrollY, lastT = Date.now(), deepest = 0, upDist = 0, upT = 0;
  w.addEventListener("scroll", function () {
    var y = w.scrollY, now = Date.now(), max = d.documentElement.scrollHeight - w.innerHeight;
    if (lockY !== null || max <= 0) { lastY = y; lastT = now; return; }
    deepest = Math.max(deepest, y / max);
    if (y < lastY) { if (now - upT > 450) upDist = 0; upDist += lastY - y; upT = now; } else { upDist = 0; }
    var dt = Math.max(1, now - lastT), v = (lastY - y) / dt;
    lastY = y; lastT = now;
    if (fine.matches || deepest < 0.35 || w.matchMedia("(max-width: 1024px)").matches === false) return;
    if (upDist >= Math.max(360, w.innerHeight * 0.55) && v > 0.9 && y > 80) { upDist = 0; fireExit("exit-mobile"); }
  }, { passive: true });
  w.SR_AI = { open: open, close: close, engulf: engulf, stallMs: STALL, api: API };
})();
