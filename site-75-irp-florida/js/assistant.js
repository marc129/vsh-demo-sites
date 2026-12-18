/* International Realty Plus AI concierge. Live replies come from Nuance Labs (Nuance Live), reached through the
   irp-ai-concierge Cloudflare Worker, which holds the Nuance API key as a secret and opens a Nuance conversation
   grounded on IRP's published facts. The page joins that conversation, sends the typed question and shows the
   persona's reply text. If Nuance is unavailable, the Worker's Cloudflare Workers AI concierge answers instead, and
   the scripted answers from js/irp-facts.js are only the offline fallback when both live requests fail. The scripted answers from js/irp-facts.js are
   only the offline fallback, used when the live request truly fails. Desktop exit intent opens the same live thread
   as a full-page takeover with a short welcome and quick starters. Requests still reach the office by email or phone. */
(function () {
  "use strict";
  var d = document, w = window, F = w.IRP_FACTS;
  var $ = function (id) { return d.getElementById(id); };
  var root = $("ai"), L = $("ai-l"), P = $("ai-p"), X = $("ai-x"), log = $("ai-log"), Q = $("ai-q"), form = $("ai-f"), inp = $("ai-in");
  if (!root || !F) return;
  var O = F.office, TEL = "tel:" + O.tel, calm = w.matchMedia("(prefers-reduced-motion: reduce)");
  var lead = null, started = false, busy = false, anchor = null, HINT = inp.placeholder;
  var ICE = "Welcome to International Realty Plus. Are you buying or selling?";
  var API = "https://irp-ai-concierge.opensignal-tracker.workers.dev/chat";
  var END = "https://irp-ai-concierge.opensignal-tracker.workers.dev/end";
  var provider = null;
  var hist = [], liveOK = 0;
  var EXIT_LINE = "Before you go: ask me anything about buying, selling, neighborhoods or property management in Tampa Bay, and Dwight or an agent can follow up personally. What would you like to know?";

  /* ---- Messages ---- */
  function node(tag, cls, txt) { var e = d.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function link(p, cls) {
    var a = node("a", cls, p.t); a.href = p.h;
    if (/^https?:/.test(p.h)) { a.target = "_blank"; a.rel = "noopener"; a.appendChild(node("span", "vh", " (opens in a new tab)")); }
    return a;
  }
  function put(el, p) { el.appendChild(typeof p === "string" ? d.createTextNode(p) : link(p)); }
  function table(p) {
    var t = node("table", "ai-tb"), h = t.createTHead().insertRow(), b = t.createTBody();
    p.head.forEach(function (x) { var th = node("th", null, x); th.scope = "col"; h.appendChild(th); });
    p.rows.forEach(function (r) { var tr = b.insertRow(); r.forEach(function (c) { put(tr.insertCell(), c); }); });
    return t;
  }
  /* Keep the start of the newest exchange in view, so long answers are read from the top */
  function settle() { if (anchor) log.scrollTop = anchor.offsetTop - 14; }
  /* paras: a string, or a list of paragraphs. A paragraph is a string, a list of strings and {t, h} links, or a {head, rows} table. */
  function say(paras, who) {
    var m = node("div", "ai-m " + (who === "me" ? "ai-me" : "ai-bot"));
    (Array.isArray(paras) ? paras : [paras]).forEach(function (x) {
      if (x.rows) { m.appendChild(table(x)); return; }
      var p = node("p"); [].concat(x).forEach(function (y) { put(p, y); }); m.appendChild(p);
    });
    log.appendChild(m);
    var prev = m.previousElementSibling;
    anchor = who !== "me" && prev && prev.classList.contains("ai-me") ? prev : m;
    settle();
  }
  function reply(fn) {
    busy = true; Q.textContent = "";
    var dots = node("div", "ai-m ai-bot ai-typing"); dots.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 3; i++) dots.appendChild(node("i"));
    log.appendChild(dots); log.scrollTop = log.scrollHeight;
    setTimeout(function () { dots.remove(); busy = false; fn(); }, calm.matches ? 0 : 450);
  }
  /* list: [label, function] answers in the chat; [label, "href"] is a real link (call, email) */
  function chips(list) {
    Q.textContent = "";
    list.forEach(function (c) {
      if (typeof c[1] === "string") { Q.appendChild(link({ t: c[0], h: c[1] }, "ai-c")); return; }
      var b = node("button", "ai-c", c[0]); b.type = "button";
      b.addEventListener("click", function () {
        if (busy) return;
        if (!lead && !isLocal(c[0])) { userAsk(c[0]); return; }
        say(c[0], "me"); log.focus({ preventScroll: true }); reply(c[1]);
      });
      Q.appendChild(b);
    });
    settle();
  }
  function isLocal(label) { return /^(send dwight a note|request a valuation|finish in the request form|cancel|skip|more topics)/i.test(label); }
  function hint(text, auto) { inp.placeholder = text || HINT; inp.setAttribute("autocomplete", auto || "off"); }

  /* ---- Topics ---- */
  function home() {
    chips([["Areas and prices", areas], ["Buying", buying], ["Selling", selling], ["Property management", management],
      ["Foreclosure help", foreclosure], ["About Dwight", dwight], ["Office details", office]]);
  }
  function more() { say("Of course. What would you like to know?"); home(); }
  function offer(interest, extra) {
    chips((extra || []).concat([["Send Dwight a note", function () { startLead(interest); }], ["Call " + O.phone, TEL], ["More topics", more]]));
  }
  var ASOF = "Figures at time of writing, " + F.asOf + ". They change often.";
  function showAreas(list) {
    var live = [{ t: "Search live listings", h: F.links.search }];
    if (list.length === 1) {
      var a = list[0];
      say([a.name + " had " + a.homes + " homes for sale and a median sale price of " + a.median + " over the last 90 days.", ASOF, live]);
    } else {
      say([list.length === F.areas.length ? "These are our six featured areas. Median sale price covers the last 90 days." : "Here they are side by side. Median sale price covers the last 90 days.",
        { head: ["Area", "For sale", "Median sale"], rows: list.map(function (x) { return [x.name, x.homes, x.median]; }) }, ASOF,
        list.length === F.areas.length ? "Not seeing your area? Dwight can tell you whether we cover it." : live]);
    }
    offer("Buying a home", [["Steps to buy", buying]]);
  }
  function areas() { showAreas(F.areas); }
  function listings() {
    say(["Listings come from the MLS and change daily, so I don\u2019t quote them here. The live search shows what is on the market today.", [{ t: "Search live listings", h: F.links.search }]]);
    offer("Buying a home", [["Areas and prices", areas]]);
  }
  function buying() {
    say([F.buying.first + " " + F.buying.time, F.buying.perks, [F.buying.tools + " ", { t: "Open the buying page", h: F.links.buying }]]);
    offer("Buying a home", [["Areas and prices", areas]]);
  }
  function timeline() { say([F.buying.time, F.buying.first]); offer("Buying a home"); }
  function mortgage() {
    say([F.buying.first + " " + F.dwight.loans, ["I can\u2019t quote rates or loan terms. " + F.buying.tools + " ", { t: "Open the buying page", h: F.links.buying }]]);
    offer("Buying a home");
  }
  function selling() {
    say([F.selling.start, F.selling.market, "Would you like to request the free valuation?"]);
    chips([["Request a valuation", function () { startLead("Selling a home", "I would like a free home valuation."); }], ["Preparing my home", prep], ["Call " + O.phone, TEL], ["More topics", more]]);
  }
  function prep() { say([F.selling.prep, [{ t: "Open the selling page", h: F.links.sell }]]); offer("Selling a home"); }
  function management() {
    say([F.management.owners, [F.management.portals + " ", { t: "Open the property management page", h: F.links.management }]]);
    offer("Property management");
  }
  function portals() { say([[F.management.portals + " ", { t: "Open the property management page", h: F.links.management }], "If you have trouble signing in, call the office at " + O.phone + "."]); offer("Property management"); }
  function leasing() { say([F.leasing, "I don\u2019t have a list of current rentals. The office can tell you what is available."]); offer("Something else"); }
  function foreclosure() {
    var t = F.agents.filter(function (a) { return /Wondrow/.test(a.name); })[0];
    say(["I\u2019m sorry you\u2019re facing this. " + F.foreclosure.help, [F.foreclosure.who + " Call ", telLink(t), "."], ["This is general information, not legal advice. ", { t: "Read more about foreclosure help", h: F.links.foreclosure }]]);
    offer("Facing foreclosure or short sale");
  }
  function relocation() {
    say("We can help with a relocation. Tell us where you are coming from, where you are headed and when you need to be there, and I\u2019ll put it in a note for the office.");
    offer("Relocation", [["Areas and prices", areas]]);
  }
  function commercial() { say([F.commercial, F.dwight.invest]); offer("Commercial sales or leasing"); }
  function dwight() { say([F.dwight.role, F.dwight.army]); offer("", [["Leadership and ethics", function () { say(F.dwight.lead); offer(""); }], ["Education", function () { say(F.dwight.school); offer(""); }]]); }
  function company() { say([F.company.what + " " + F.company.since, F.company.first, F.company.values]); offer("", [["About Dwight", dwight]]); }
  function services() { say([F.company.what, "That includes buying, selling, property management, foreclosure and short-sale guidance, and relocation. Which one can I help with?"]); home(); }
  function office() {
    say([[O.name + ", " + O.addr + ". ", { t: "Open in Google Maps", h: F.links.map }], ["Phone: ", { t: O.phone, h: TEL }], ["Office: ", { t: O.email, h: "mailto:" + O.email }], ["Broker: ", { t: O.broker, h: "mailto:" + O.broker }],
      ["We are also on ", { t: "Facebook", h: F.links.facebook }, " and ", { t: "YouTube", h: F.links.youtube }, "."]]);
    offer("");
  }
  function telLink(a) { return { t: a.phone, h: "tel:+1" + a.phone.replace(/\D/g, "") }; }
  function showAgents(list) {
    say([list.length === 1 ? "Here is the number:" : "Here are the numbers for our agents:", { head: ["Agent", "Phone"], rows: list.map(function (a) { return [a.name, telLink(a)]; }) }]);
    offer("");
  }
  function agents() { showAgents(F.agents); }
  function unknown(t) {
    say("I don\u2019t have an answer for that one, and I\u2019d rather not guess. Dwight can help directly at " + O.phone + ", or I can put your question in a note to him.");
    chips([["Send Dwight a note", function () { startLead("", t); }], ["Call " + O.phone, TEL], ["More topics", more]]);
  }

  var STARTERS = [["Looking to buy", buying], ["Thinking of selling", selling], ["Areas and prices", areas]];
  function icebreak() { chips(STARTERS.concat([["More topics", more]])); }

  /* ---- Lead capture: name, then phone or email, then the handoff ---- */
  var STEPS = ["name", "contact", "interest", "note"];
  function startLead(interest, note) { lead = { step: 0, name: "", email: "", phone: "", interest: interest || "", note: note || "" }; ask(); }
  function cancel() { lead = null; hint(); say("No problem. Is there anything else I can help with?"); home(); }
  function ask() {
    var k = STEPS[lead.step], stop = ["Cancel", cancel];
    if (k === "name") { say("I\u2019ll put together a note for Dwight. What is your name?"); hint("Your name", "name"); chips([stop]); inp.focus(); }
    else if (k === "contact") { say("Thank you, " + lead.name.split(" ")[0] + ". What is the best phone number or email to reach you?"); hint("Phone or email", "email"); chips([stop]); inp.focus(); }
    else if (k === "interest") {
      if (lead.interest) { lead.step++; return ask(); }
      hint(); say("What do you need help with?");
      chips([].map.call($("x-int").options, function (o) { return [o.text, function () { lead.interest = o.text; lead.step++; ask(); }]; }));
    } else {
      if (lead.note) return finish();
      hint("Timing, an area or an address"); say("Anything Dwight should know? Timing, an area or an address helps.");
      chips([["Skip", finish], stop]); inp.focus();
    }
  }
  function finish() {
    var v = lead, reach = [v.phone, v.email].filter(Boolean).join(", ");
    var body = ["Hello " + O.name + ",", "", "I need help with: " + v.interest];
    if (v.note) body.push("", v.note);
    body.push("", v.name, reach);
    var href = "mailto:" + O.email + "?subject=" + encodeURIComponent(v.interest + ": " + v.name) + "&body=" + encodeURIComponent(body.join("\r\n"));
    lead = null; hint(); ss("irp-lead", "1");
    say(["Your note is ready:", v.name + ", " + reach, v.interest + (v.note ? ": " + v.note : ""), "Nothing has been sent yet. Email it to the office, or call Dwight at " + O.phone + "."]);
    chips([["Email it to the office", href], ["Call " + O.phone, TEL], ["Finish in the request form", function () {
      var el = function (n) { return $("xf").elements.namedItem(n); };
      ["name", "email", "phone", "interest"].forEach(function (n) { el(n).value = v[n]; });
      el("msg").value = v.note;
      chips([["More topics", more]]); close();
      if (w.IRP) w.IRP.go("#valuation"); else $("valuation").scrollIntoView();
      setTimeout(function () { el(v.email ? "msg" : "email").focus({ preventScroll: true }); }, calm.matches ? 0 : 1600);
    }], ["More topics", more]]);
  }
  function leadInput(t) {
    var k = STEPS[lead.step];
    if (/^\s*(cancel|stop|never ?mind|no thanks?|quit)\b/i.test(t)) return cancel();
    if ((k === "name" || k === "contact") && /\?\s*$/.test(t)) { lead = null; hint(); return answer(t); }
    if (k === "name") {
      var n = t.replace(/^(hi|hello|hey)[,!. ]+/i, "").replace(/^(my name is|my name's|i am|i['\u2019]m|this is|it['\u2019]s)\s+/i, "").replace(/[.!,]+$/, "").trim();
      if (!/[^\W\d_]|[^\x00-\x7f]/.test(n) || n.length < 2 || n.length > 80) return say("Please type your name, so Dwight knows who to ask for.");
      lead.name = n; lead.step++; return ask();
    }
    if (k === "contact") {
      var mail = t.match(/[^\s@,;<>]+@[^\s@,;<>]+\.[a-z]{2,}/i), ph = t.match(/\+?[\d(][\d\s().-]{8,}\d/), digits = ph ? ph[0].replace(/\D/g, "").length : 0;
      if (digits < 10 || digits > 15) ph = null;
      if (!mail && !ph) return say("That doesn\u2019t look like an email address or a 10-digit phone number. Could you check it?");
      lead.email = mail ? mail[0] : ""; lead.phone = ph ? ph[0].trim() : ""; lead.step++; return ask();
    }
    if (k === "interest") { lead.interest = guess(t.toLowerCase()) || "Something else"; if (lead.interest === "Something else") lead.note = t; lead.step++; return ask(); }
    lead.note = t; finish();
  }

  /* ---- Matching a typed question to a topic. First match wins, so narrow topics come before broad ones. ---- */
  var RE = {
    foreclosure: /\b(foreclos\w*|short[- ]sales?|missed (a |my |some |\w+ )?(mortgage )?payments?|behind on|underwater|can'?t (pay|afford|make) (my|the|our)|losing my (home|house))\b/,
    management: /\b(property manag\w*|manag(e|es|ing) (my|our|a)|landlords?|tenants?|rental (rates?|propert\w+|income|analysis)|rent(ing)? (it |this )?out|rent(ing)? my|screen(ing)?)\b/,
    relocation: /\b(relocat\w*|mov(e|ing) (to|from|here|down)|new to (the area|tampa|florida)|transferr(ed|ing)|pcs(ing)?)\b/,
    commercial: /\b(commercial|retail|warehouses?|industrial|office space|storefronts?|invest(or|ors|ing|ment|ments)?|flip(ping)?|renovat\w*)\b/,
    selling: /\b(sell|selling|sellers?|list(ing)? (my|our)|valuations?|worth|apprais\w*|home value|value of)\b/,
    buying: /\b(buy|buying|buyers?|purchas\w*|first[- ]time|first step|incentives?|rewards?|house[- ]?hunt\w*|looking for an? (home|house|condo|place|townhome|townhouse|property))\b/
  };
  function guess(q) {
    return RE.foreclosure.test(q) ? "Facing foreclosure or short sale" : RE.management.test(q) ? "Property management" : RE.relocation.test(q) ? "Relocation"
      : RE.commercial.test(q) ? "Commercial sales or leasing" : RE.selling.test(q) ? "Selling a home" : RE.buying.test(q) ? "Buying a home" : "";
  }
  function areasIn(q) {
    return F.areas.filter(function (a) {
      return a.name === "Tampa" ? /\btampa\b(?! bay)/.test(q.replace(/new tampa|new to tampa/g, "")) : q.indexOf(a.name.toLowerCase()) > -1;
    });
  }
  /* A full name always matches. A single name needs a cue such as "phone" or "agent", because Long, Peace and Flowers are also words. */
  function agentsIn(q) {
    var words = q.match(/[a-z]+/g) || [], cue = words.length < 3 || (/\b(agents?|phone|number|call|reach|contact|talk|speak|text|email|realtor|work with)\b/.test(q) && !/\b(my name|i'?m|i am|this is)\b/.test(q));
    return F.agents.filter(function (a) {
      var n = a.name.toLowerCase().replace(/,.*$/, "").split(" "), first = n[0], last = n[n.length - 1];
      var has = function (x) { return words.indexOf(x) > -1; };
      return (has(first) && has(last)) || (cue && [first, last].some(function (x) { return has(x) && !/^(long|peace|flowers|christian)$/.test(x); }));
    });
  }
  function answer(t) {
    var q = t.toLowerCase().replace(/[\u2018\u2019]/g, "'").trim(), is = function (re) { return re.test(q); };
    if (is(/^(hi|hello|hey|good (morning|afternoon|evening))( there)?[\s!.,]*$/)) { say("Hello. What can I help you with today?"); return home(); }
    if (is(/^(thanks?( you)?( so much| very much)?|ok(ay)?|great|perfect|got it)[\s!.,]*$/)) { say("You\u2019re welcome. Is there anything else I can help with?"); return home(); }
    if (is(/\b(are you|is this|am i (talking|speaking|chatting) (to|with)) (an? )?(real|human|bot|robot|ai|person|computer|machine|automated|live)\b/)) {
      say("I\u2019m an automated assistant. I answer from information International Realty Plus has published, and I can put you in touch with Dwight."); return offer("");
    }
    if (is(/\b(dwight|mcdonald)\b/)) {
      if (is(/\b(degrees?|educat\w*|universit\w*|college|school|studied)\b/)) { say(F.dwight.school); return offer(""); }
      if (is(/\b(title|escrow)\b/)) { say(F.dwight.title); return offer(""); }
      if (is(/\b(phone|number|e-?mail|contact info)\b/)) { say([["Call Dwight at ", { t: O.phone, h: TEL }, " or write to ", { t: O.broker, h: "mailto:" + O.broker }, "."]]); return offer(""); }
      if (is(/\b(talk|speak|call|meet|message|reach|contact|appointment|schedule|consult\w*|note)\b/)) return startLead(guess(q), t);
      return dwight();
    }
    var who = agentsIn(q); if (who.length) return showAgents(who);
    if (is(/\b(join (you|your|irp|the team|international)|careers?|hiring|recruit\w*|become an? (agent|realtor)|work for (you|irp)|jobs?)\b/)) { say([[F.join + " ", { t: "Visit joinirp.com", h: F.links.join }]]); return offer("Something else"); }
    if (is(/\b(reviews?|testimonials?|ratings?|references|track record|sales volume|awards?|recent(ly)? (sales|sold)|sold (recently|lately)|how many homes (have|did|has))\b/)) { say("I don\u2019t have client reviews or sales totals to share, so I won\u2019t quote any. Dwight can talk you through his experience."); return offer("", [["About Dwight", dwight]]); }
    if (is(/\b(safe|safer|safest|safety|crime|schools?|demographics?|divers\w+|religio\w*|church(es)?|ethnic\w*|rac(e|ial)|(kid|family)[- ]friendly|(good|best|bad|nice) (areas?|neighborhoods?))\b/)) { say("I only carry market figures, so I can\u2019t speak to schools, safety or who lives in an area. I can show you homes for sale and median prices."); return offer("", [["Areas and prices", areas]]); }
    if (is(/\b(commissions?|fees?|charge|who pays|cost to (use|hire|sell|list|work))\b/)) { say("I don\u2019t have fee or commission details I can quote. Dwight can answer that directly at " + O.phone + "."); return offer(guess(q)); }
    if (is(/\b((call|contact|text|email) me|get back to me|(talk|speak|chat) (to|with) (you|some(one|body)|an? \w+)|appointment|consult(ation)?|(schedule|book|set up) an?|meet with)\b/)) return startLead(guess(q), t);
    if (is(RE.foreclosure)) return foreclosure();
    if (is(/\b(hours|what time|open (today|now|on|late|saturdays?|sundays?|weekends?)|are you open|walk[- ]?ins?)\b/)) { say("I don\u2019t have published office hours. Please call " + O.phone + " before you visit."); return offer(""); }
    if (is(/\b(portals?|pay(ing)? (my |the |our )?rent|rent payments?|log ?in|sign in)\b/)) return portals();
    if (is(RE.management)) return management();
    if (is(/\b(title (company|insurance|services?|work)|vettitle|veterans escrow|(escrow|closing) company)\b/)) { say(F.dwight.title); return offer(""); }
    if (is(RE.relocation)) return relocation();
    var near = areasIn(q);
    if (is(/\b(stag(e|ing)|prepar(e|ing) (my|our|to sell)|declutter)\b/)) return prep();
    if (is(RE.selling) && !(near.length && !is(/\b(my|our|i|i'm|i'd|we)\b/))) return selling();
    if (is(RE.commercial)) return commercial();
    if (is(/\b(rent|rents|rentals?|renting|lease|leasing|apartments?)\b/)) return leasing();
    if (is(/\b(in business|founded|established|how long have you|compan(y|ies)|who are you|about (you|irp|international)|why (choose|you|irp|should)|your values|what makes you)\b/)) return company();
    if (is(/\b(owners?|broker|founder|veteran|military|army|pilot|aviator|licensed?)\b/)) return dwight();
    if (is(/\b(office|address|located|directions|find you|visit you)\b/)) return office();
    if (near.length) return showAreas(near);
    if (is(/\b(mortgages?|loans?|lenders?|pre-?approv\w*|pre-?qualif\w*|interest rates?|rates?|down ?payments?|credit score|calculator|financ\w*|fha|refinanc\w*)\b/)) return mortgage();
    if (is(/\b(how long|timeline|time ?frame|how many (weeks|days|months)|escrow|how (fast|soon|quickly))\b/)) return timeline();
    if (is(RE.buying)) return buying();
    if (is(/\b(agents?|realtors?|team|staff|roster)\b/)) return agents();
    if (is(/\b(phone|telephone|number|e-?mail|contact|reach|call|facebook|youtube|social)\b/)) return office();
    if (is(/\b(where|areas?|serve|cit(y|ies)|count(y|ies)|neighborhoods?|tampa bay|markets?|median|pric(e|es|ing))\b/)) return areas();
    if (is(/\b(listings?|for sale|available|mls|search|homes?|houses?|condos?|townho(me|use)s?|bed(room)?s?|pool|waterfront|open houses?|budget)\b/)) return listings();
    if (is(/\b(services?|what (do|can) you|help|offer)\b/)) return services();
    unknown(t);
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault(); var t = inp.value.trim(); if (!t || busy) return;
    inp.value = "";
    if (lead) { say(t, "me"); return reply(function () { leadInput(t); }); }
    userAsk(t);
  });
  function userAsk(t) {
    if (busy) return;
    say(t, "me"); hist.push({ role: "user", content: t });
    busy = true; Q.textContent = "";
    var dd = node("div", "ai-m ai-bot ai-typing"); dd.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 3; i++) dd.appendChild(node("i"));
    log.appendChild(dd); log.scrollTop = log.scrollHeight;
    var ctl = w.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 75000);
    var body = { messages: hist.slice(-8), context: (root.classList.contains("engulf") ? "Exit intent takeover. " : "") + d.title };
    function workersAI(b) {
      return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b), signal: ctl ? ctl.signal : undefined })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (res) { return { text: res && res.reply, provider: (res && res.provider) || "workers-ai" }; });
    }
    fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (res) {
        if (res && res.provider === "nuance" && res.livekit_url) {
          return nuanceReply(res).then(function (text) { return { text: text, provider: "nuance" }; },
            function () { var b = {}; for (var k in body) b[k] = body[k]; b.provider = "workers-ai"; return workersAI(b); });
        }
        return { text: res && res.reply, provider: (res && res.provider) || "workers-ai" };
      })
      .then(function (res) {
        clearTimeout(timer); dd.remove(); busy = false;
        var text = String(res && res.text || "").replace(/\s*[\u2014\u2013]\s*/g, ", ").trim();
        if (!text) throw new Error("empty");
        provider = res.provider; w.IRP_AI_PROVIDER = provider;
        liveOK++; hist.push({ role: "assistant", content: text });
        say(text.split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean));
        afterLive(t);
      })
      .catch(function () { clearTimeout(timer); dd.remove(); busy = false; hist.pop(); answer(t); });
  }
  /* Nuance Live: join the conversation the Worker opened, publish a silent audio track (Nuance starts the
     persona once it has an audio input, so no microphone permission is needed), type the question, and collect
     the persona's reply transcript. The conversation is ended right after, to free the account's single slot. */
  var LK = null;
  /* Path is relative to the page URL, so it must include js/; a bare "./" 404s at the site root. */
  function livekit() { if (!LK) LK = import(new URL("js/livekit-client.esm.mjs", d.baseURI).href); return LK; }
  function nuanceReply(res) {
    var room = null, conv = res.conversation_id;
    function endConv() {
      try { fetch(END, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ conversation_id: conv }), keepalive: true }).catch(function () {}); } catch (e) {}
    }
    return livekit().catch(function (e) { endConv(); throw e; }).then(function (lk) {
      room = new lk.Room();
      var dec = new TextDecoder(), enc = new TextEncoder();
      var reply = "", started = false, audioDone = 0, lastChange = 0;
      room.on(lk.RoomEvent.DataReceived, function (payload, p, k, topic) {
        var ev; try { ev = JSON.parse(dec.decode(payload)); } catch (e) { return; }
        if (topic === "clock-sync") {
          if (ev.type === "clock_sync_ping") room.localParticipant.publishData(enc.encode(JSON.stringify({ type: "clock_sync_pong", seq: ev.seq, t0: ev.t0, t1: Date.now() / 1000, t2: Date.now() / 1000 })), { reliable: true, topic: topic });
          return;
        }
        if (ev.type === "session.started") started = true;
        if (ev.type === "session.output_transcript.delta") { reply += ev.delta; lastChange = Date.now(); }
        if (ev.type === "session.output_audio.done") audioDone++;
      });
      function waitFor(fn, ms) {
        return new Promise(function (resolve, reject) {
          var t0 = Date.now(), iv = setInterval(function () {
            if (fn()) { clearInterval(iv); resolve(); } else if (Date.now() - t0 > ms) { clearInterval(iv); reject(new Error("timeout")); }
          }, 150);
        });
      }
      return room.connect(res.livekit_url, res.room_token).then(function () {
        var ctx = new (w.AudioContext || w.webkitAudioContext)();
        var dst = ctx.createMediaStreamDestination(), g = ctx.createGain(), o = ctx.createOscillator();
        g.gain.value = 0; o.connect(g); g.connect(dst); o.start();
        var go = function () { return room.localParticipant.publishTrack(dst.stream.getAudioTracks()[0], { source: "microphone" }); };
        return ctx.state === "suspended" ? ctx.resume().then(go, go) : go();
      }).then(function () { return waitFor(function () { return started; }, 25000); })
      .then(function () {
        var send = function (e) { return room.localParticipant.publishData(enc.encode(JSON.stringify(e)), { reliable: true, topic: "nuance_live" }); };
        return send({ type: "response.item.create", item: { type: "message", role: "user", content: String(res.question || "") } })
          .then(function () { return send({ type: "response.create" }); });
      }).then(function () {
        return new Promise(function (resolve, reject) {
          var t0 = Date.now(), iv = setInterval(function () {
            var finished = reply.trim() && audioDone > 0 && Date.now() - lastChange > 2200;
            if (finished || Date.now() - t0 > 35000) {
              clearInterval(iv);
              if (reply.trim()) resolve(reply.trim()); else reject(new Error("no reply"));
            }
          }, 200);
        });
      }).then(function (text) { try { room.disconnect(); } catch (e) {} endConv(); return text; },
        function (e) { try { room.disconnect(); } catch (x) {} endConv(); throw e; });
    });
  }
  function afterLive(t) {
    var q = t.toLowerCase(), extra = [];
    if (/\b(worth|valu\w*|sell|selling|list my)\b/.test(q)) extra.push(["Request a valuation", function () { startLead("Selling a home", "I would like a free home valuation."); }]);
    if (/\b(listings?|for sale|homes?|houses?|condos?)\b/.test(q)) extra.push(["Search live listings", F.links.search]);
    offer("", extra.concat([["Looking to buy", buying], ["Thinking of selling", selling]]));
  }

  /* ---- Opening and closing ---- */
  var EN = $("ai-en"), BACK = $("ai-back"), T = $("ai-tease");
  function ss(k, v) { try { if (v) sessionStorage.setItem(k, v); return sessionStorage.getItem(k); } catch (e) { return null; } }
  function remember() { ss("irp-ai-closed", "1"); }
  function seen() { ss("irp-ai-seen", "1"); }
  function hideTease() { T.hidden = true; }
  /* Full screen (exit invitation, or any open panel on a phone): the page behind is locked and focus stays in the panel */
  var phone = w.matchMedia("(max-width: 640px)");
  function full() { return !P.hidden && (phone.matches || root.classList.contains("engulf")); }
  function fit() { P.setAttribute("aria-modal", String(full())); if (full()) lock(); else unlock(); }
  function open(auto) {
    P.hidden = false; fit(); L.setAttribute("aria-expanded", "true"); root.classList.add("on"); hideTease(); seen();
    if (!started) { started = true; say(ICE); icebreak(); } else settle();
    if (auto !== true) inp.focus();
  }
  function close() {
    P.hidden = true; L.setAttribute("aria-expanded", "false"); root.classList.remove("on", "engulf"); fit(); EN.hidden = true; remember(); L.focus();
  }
  /* Body scroll lock that also holds on iOS, and a panel height that follows the soft keyboard */
  var lockY = null, vv = w.visualViewport;
  function fitVV() { if (!vv || !full() || !phone.matches) return; P.style.height = vv.height + "px"; P.style.top = vv.offsetTop + "px"; P.style.bottom = "auto"; }
  function lock() {
    if (lockY !== null) return; lockY = w.scrollY; var b = d.body.style; if (w.IRP && w.IRP.lenis) w.IRP.lenis.stop();
    d.documentElement.classList.add("ai-lock"); b.position = "fixed"; b.top = -lockY + "px"; b.left = b.right = "0"; b.width = "100%";
    if (vv) { vv.addEventListener("resize", fitVV); vv.addEventListener("scroll", fitVV); } fitVV();
  }
  function unlock() {
    if (vv) { vv.removeEventListener("resize", fitVV); vv.removeEventListener("scroll", fitVV); }
    P.style.height = P.style.top = P.style.bottom = ""; d.documentElement.classList.remove("ai-lock");
    if (lockY === null) return; var b = d.body.style, y = lockY; lockY = null;
    b.position = b.top = b.left = b.right = b.width = ""; w.scrollTo({ top: y, behavior: "instant" }); if (w.IRP && w.IRP.lenis) w.IRP.lenis.start();
  }
  function engulf() {
    root.classList.add("engulf"); EN.hidden = false; open(true);
    if (lead) ask();
    else {
      say(EXIT_LINE); hist.push({ role: "assistant", content: EXIT_LINE });
      chips([["Request a free valuation", function () { startLead("Selling a home", "I would like a free home valuation."); }], ["Looking to buy", buying],
        ["Thinking of selling", selling], ["Areas and prices", areas]]);
    }
    BACK.focus();
  }
  phone.addEventListener("change", function () { if (!P.hidden) fit(); });
  L.addEventListener("click", function () { if (P.hidden) open(); else close(); });
  X.addEventListener("click", close);
  BACK.addEventListener("click", close);
  var drawerOpen = function () { var s = $("side"); return s && !s.hidden; };
  d.addEventListener("keydown", function (e) {
    if (full() && e.key === "Tab") {
      var f = [].filter.call(P.querySelectorAll("button, a, input, [tabindex='0']"), function (x) { return x.offsetParent !== null; }), k = f.indexOf(d.activeElement);
      if (e.shiftKey && k <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (k < 0 || k === f.length - 1)) { e.preventDefault(); f[0].focus(); }
    }
    if (e.key !== "Escape" || drawerOpen()) return;
    if (!P.hidden) close(); else if (!T.hidden) { hideTease(); remember(); L.focus(); }
  });

  /* Invitation: once per visit, after 80% of the page is read or a two minute pause. Phones get the small teaser bubble. */
  $("ai-tq").textContent = ICE;
  STARTERS.forEach(function (c) {
    var b = node("button", "ai-c", c[0]); b.type = "button";
    b.addEventListener("click", function () { open(true); if (lead) lead = null; userAsk(c[0]); });
    $("ai-tc").appendChild(b);
  });
  $("ai-tx").addEventListener("click", function () { hideTease(); remember(); L.focus(); });
  var invited = false, exitFired = false, t0 = Date.now(), STALL = 120000;
  function invite() {
    if (invited || exitFired || ss("irp-ai-seen") || ss("irp-ai-closed") || ss("irp-ai-exit") || !P.hidden || drawerOpen()) return;
    invited = true; w.removeEventListener("scroll", onScroll); clearTimeout(stall);
    if (phone.matches) { T.hidden = false; seen(); } else open(true);
  }
  function onScroll() { var max = d.documentElement.scrollHeight - w.innerHeight; if (max > 0 && w.scrollY / max >= 0.8) invite(); }
  w.addEventListener("scroll", onScroll, { passive: true });
  var stall = setTimeout(invite, STALL);

  /* Exit intent: one last, full screen invitation, once per visit */
  function exitOk() { return !(exitFired || ss("irp-ai-exit") || ss("irp-lead") || drawerOpen() || !P.hidden || Date.now() - t0 < 5000); }
  function fireExit() { if (!exitOk()) return; exitFired = true; ss("irp-ai-exit", "1"); if (d.activeElement && d.activeElement.blur) d.activeElement.blur(); engulf(); }
  var fine = w.matchMedia("(hover: hover) and (pointer: fine)");
  d.addEventListener("mouseout", function (e) { if (!e.relatedTarget && e.clientY <= 4 && fine.matches) fireExit(); });
  /* Phones have no cursor: past 25% of the page, one clear scroll up of a full screen height counts as leaving */
  var lastY = w.scrollY, turnY = lastY, deepest = 0;
  w.addEventListener("scroll", function () {
    var y = w.scrollY, max = d.documentElement.scrollHeight - w.innerHeight;
    if (lockY !== null || max <= 0) { lastY = turnY = y; return; }
    deepest = Math.max(deepest, y / max);
    if (y > lastY + 2) turnY = y;
    lastY = y;
    if (!fine.matches && w.matchMedia("(max-width: 1024px)").matches && deepest >= 0.25 && turnY - y >= w.innerHeight) { turnY = y; fireExit(); }
  }, { passive: true });
  d.addEventListener("click", function (e) {
    var b = e.target.closest("[data-chat]"), t = b && b.getAttribute("data-chat"); if (!b) return;
    open(); if (t && !busy) { lead = null; hint(); userAsk(t); }
  });
  w.IRP_AI = { open: open, close: close, engulf: engulf, send: userAsk, api: API };
  w.IRPChat = w.IRP_AI;
})();
