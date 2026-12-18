/* VetTitle AI concierge. Live replies come from a Cloudflare Workers AI concierge grounded on VetTitle's
   published facts (same pattern as Ben Getman / Sonya Realty). The scripted answers from VT_FACTS are only
   the offline fallback, used when the live request truly fails. Desktop exit intent opens the same live
   thread as a full-page takeover with a short welcome and quick starters. A prepared note to the team is
   still an email the visitor sends. */
(function () {
  "use strict";
  var d = document, w = window, F = w.VT_FACTS, root = d.getElementById("ai");
  if (!F || !root) return;
  var $ = function (id) { return d.getElementById(id); };
  var L = $("ai-l"), P = $("ai-p"), X = $("ai-x"), BACK = $("ai-back"), EN = $("ai-en"), log = $("ai-log"), Q = $("ai-q"), form = $("ai-f"), inp = $("ai-in"),
      T = $("ai-tease"), TQ = $("ai-tq"), TC = $("ai-tc"), TX = $("ai-tx");
  var S = F.say, K = F.links, LUTZ = F.offices[0], BRANDON = F.offices[1];
  var phone = w.matchMedia("(max-width: 640px)"), fine = w.matchMedia("(hover: hover) and (pointer: fine)"), reduce = w.matchMedia("(prefers-reduced-motion: reduce)");
  var lead = null, started = false, opener = null, firstBot = null, wait = null, onYes = null;
  var ICE = "Hello, and welcome to VetTitle. Are you buying, selling, refinancing, or planning a 1031 exchange?";
  var API = "https://vettitle-ai-concierge.opensignal-tracker.workers.dev/chat";
  var hist = [], aiBusy = false, liveOK = 0;
  var EXIT_LINE = "Before you go: I can answer questions about your closing, refinance or 1031 exchange right here, and the team can follow up with you personally. What would you like to know?";

  /* Messages. Facts may carry [label](key) links; anything the visitor typed is passed as {raw} and never parsed. */
  function node(tag, cls, txt) { var e = d.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function link(t, h) {
    var a = node("a", null, t); a.href = h;
    if (/^https?:/.test(h)) { a.target = "_blank"; a.rel = "noopener"; a.appendChild(node("span", "vh", " (opens in a new tab)")); }
    return a;
  }
  function fill(el, p) {
    if (typeof p !== "string") { el.textContent = p.raw; return el; }
    var re = /\[([^\]]+)\]\(([^)]+)\)/g, last = 0, m;
    while ((m = re.exec(p))) { el.appendChild(d.createTextNode(p.slice(last, m.index))); el.appendChild(link(m[1], K[m[2]] || m[2])); last = re.lastIndex; }
    el.appendChild(d.createTextNode(p.slice(last))); return el;
  }
  function say(paras, who) {
    var me = who === "me", m = node("div", "ai-m " + (me ? "ai-me" : "ai-bot"));
    [].concat(paras).forEach(function (p) {
      if (Array.isArray(p)) { var ul = node("ul"); p.forEach(function (x) { ul.appendChild(fill(node("li"), x)); }); m.appendChild(ul); }
      else m.appendChild(fill(node("p"), p));
    });
    log.appendChild(m);
    if (me) firstBot = null; else if (!firstBot) firstBot = m;
    settle(); return m;
  }
  /* Keep the start of a long answer in view instead of jumping to its end */
  function settle() { log.scrollTop = firstBot ? firstBot.offsetTop - 14 : log.scrollHeight; }

  /* A short pause before each reply; a new message finishes the pending one first */
  function later(fn) {
    flush(); if (reduce.matches) return fn();
    var dots = node("div", "ai-m ai-typing"); dots.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 3; i++) dots.appendChild(node("i"));
    log.appendChild(dots); log.scrollTop = log.scrollHeight;
    wait = { fn: fn, dots: dots, id: setTimeout(flush, 520) };
  }
  function flush() { if (!wait) return; var x = wait; wait = null; clearTimeout(x.id); x.dots.remove(); x.fn(); }

  /* Chips: [label, action, runNow] or a {t, h} link */
  function isLocal(label) { return /^(write to|yes, please|copy the note|cancel|skip|no, that)/i.test(label); }
  function press(c) {
    flush();
    if (!lead && !isLocal(c[0])) return userAsk(c[0]);
    say({ raw: c[0] }, "me"); if (c[2]) c[1](); else later(function () { c[1](); });
  }
  function chips(list) {
    var had = Q.contains(d.activeElement);
    Q.textContent = "";
    list.forEach(function (c) {
      var b;
      if (c.h) b = link(c.t, c.h);
      else { b = node("button", null, c[0]); b.type = "button"; b.addEventListener("click", function () { press(c); }); }
      b.className = "ai-c"; Q.appendChild(b);
    });
    if (had && Q.firstChild) Q.firstChild.focus({ preventScroll: true });
    settle();
  }
  var CALL = { t: "Call " + LUTZ.phone, h: "tel:" + LUTZ.tel };
  var MORE = ["Something else", function () { say("Of course. What would you like to know?"); home(); }];
  function write(topic) { return ["Write to the team", function () { startLead(topic); }, true]; }
  function home() { chips([["Order title", order], ["Closing cost estimate", quote], ["1031 exchange", exchange], ["Send earnest money", earnest], ["Our team", team], ["Offices & phone", offices]]); }
  var STARTERS = [["Order title", order], ["Closing cost estimate", quote], ["1031 exchange", exchange]];
  /* A plain answer followed by next steps */
  function reply(key, next) { return function () { say(S[key]); chips(next()); }; }

  /* Topics */
  var order = reply("order", function () { return [["Closing cost estimate", quote], write("Title order"), CALL, MORE]; });
  var quote = reply("quote", function () { return [["Online closing sign-in", online], write("Closing cost estimate"), CALL, MORE]; });
  var earnest = reply("earnest", function () { return [{ t: "Send earnest money", h: K.emd }, write("Earnest money deposit"), MORE]; });
  var online = reply("online", function () { return [["Closing cost estimate", quote], ["Order title", order], write("Online closing"), MORE]; });
  var offices = reply("offices", function () { return [{ t: "Call " + LUTZ.city, h: "tel:" + LUTZ.tel }, { t: "Call " + BRANDON.city, h: "tel:" + BRANDON.tel }, ["Our team", team], write(""), MORE]; });
  var hours = reply("hours", function () { return [CALL, ["Offices & phone", offices], write(""), MORE]; });
  var services = reply("services", function () { return [["Buying or selling", buysell], ["For brokers", brokers], ["For lenders", lenders], ["1031 exchange", exchange], MORE]; });
  var brokers = reply("brokers", function () { return [["Send earnest money", earnest], ["Online closing sign-in", online], write("Working with brokers"), MORE]; });
  var lenders = reply("lenders", function () { return [["Online closing sign-in", online], write("Working with lenders"), MORE]; });
  var buysell = reply("buysell", function () { return [["Order title", order], ["Closing cost estimate", quote], ["Send earnest money", earnest], write("Buying or selling"), MORE]; });
  var refinance = reply("refinance", function () { return [["Order title", order], write("Refinance"), MORE]; });
  var scale = reply("scale", function () { return [["Order title", order], ["Why VetTitle", why], write("Commercial or public-sector work"), MORE]; });
  var types = reply("types", function () { return [["Order title", order], write("Closing type"), CALL, MORE]; });
  var record = reply("record", function () { return [["Order title", order], ["Why VetTitle", why], write("Title question"), MORE]; });
  var why = reply("why", function () { return [["Our team", team], ["Order title", order], MORE]; });
  var veteran = reply("veteran", function () { return [["Our team", team], ["Why VetTitle", why], MORE]; });
  var underwriter = reply("underwriter", function () { return [["Closing cost estimate", quote], write("Title policy"), CALL, MORE]; });
  var area = reply("area", function () { return [["Offices & phone", offices], ["Online closing sign-in", online], MORE]; });
  var founded = reply("founded", function () { return [["Our team", team], ["Why VetTitle", why], MORE]; });
  var bbb = reply("bbb", function () { return [["Why VetTitle", why], ["Our team", team], MORE]; });
  var timing = reply("timing", function () { return [write("Closing timeline"), CALL, MORE]; });
  var social = reply("social", function () { return [["Offices & phone", offices], MORE]; });
  var wire = reply("wire", function () { return [CALL, ["Send earnest money", earnest], MORE]; });
  var complaint = reply("complaint", function () { return [{ t: "Call " + BRANDON.phone, h: "tel:" + BRANDON.tel }, write("Complaint"), MORE]; });
  var advice = reply("advice", function () { return [["1031 exchange", exchange], write(""), MORE]; });
  var privacy = reply("privacy", function () { return [["Send earnest money", earnest], CALL, MORE]; });
  var who = reply("who", function () { return [write(""), CALL, MORE]; });
  var START = { t: "Start a 1031", h: K.start };
  var deadlines = reply("deadlines", function () { return [["What may qualify", qualify], ["Who does what", roles], START, write("1031 exchange"), MORE]; });
  var qualify = reply("qualify", function () { return [["See the deadlines", deadlines], ["Who does what", roles], START, write("1031 exchange"), MORE]; });
  var roles = reply("roles", function () { return [["See the deadlines", deadlines], ["What may qualify", qualify], START, write("1031 exchange"), MORE]; });
  function exchange(q) {
    q = q || "";
    if (/\b(deadlines?|days?|how long|timeline|when|identif\w*|late|extensions?|clock|dates?)\b/.test(q)) return deadlines();
    if (/\b(qualif(y|ies|ying)|eligib\w*|primary|residences?|vacation|flip\w*|rentals?|condos?|land|what (kind|type)s?)\b/.test(q)) return qualify();
    if (/\b(intermediar(y|ies)|qi|who)\b/.test(q)) return roles();
    say(S.exchange); chips([["See the deadlines", deadlines], ["What may qualify", qualify], ["Who does what", roles], START, write("1031 exchange")]);
  }
  function team() {
    say(["The people on your file:", F.team.map(function (p) { return p.name + ", " + p.role; }), "Who would you like to know about?"]);
    chips(F.team.map(function (p) { return [p.first, function () { person(p); }]; }).concat([MORE]));
  }
  function person(p) {
    say([p.name + ", " + p.role + ".", p.bio, "Email [" + p.email + "](mailto:" + p.email + ")" + (p.ext ? ", or call [" + LUTZ.phone + "](lutz), ext. " + p.ext + "." : ".")]);
    chips([["Write to " + p.first, function () { startLead("", "", p.name); }, true], ["Our team", team], CALL, MORE]);
  }
  function people(q) {
    var has = function (k) { return new RegExp("\\b" + k.toLowerCase() + "\\b").test(q); };
    var hit = F.team.filter(function (p) { return has(p.first) || (p.first === "Fran" && has("Frances")); });
    if (!hit.length) hit = F.team.filter(function (p) { return has(p.last); });
    if (!hit.length) return false;
    if (hit.length === 1) person(hit[0]);
    else { say(["Which one would you like?", hit.map(function (p) { return p.name + ", " + p.role; })]); chips(hit.map(function (p) { return [p.first, function () { person(p); }]; }).concat([MORE])); }
    return true;
  }

  /* Intent matching, specific before general */
  var ROUTES = [
    [/\b(are you|is this|am i)\b.*\b(bot|robot|ai|human|real(?! estate)|live|automated|person|computer)\b/, who],
    [/\b(wire|wires|wired|wiring|fraud|scams?|hacked)\b/, wire],
    [/\b(complain\w*|unhappy|dissatisf\w*|grievance)\b/, complaint],
    [/./, people],
    [/\b(call|contact|text|e-?mail|reach) me\b|\b(talk|speak|chat) (to|with)\b|\b(human|representative|someone|call ?back|appointment|consultation|get in touch|reach out|schedule)\b|\bmeet(ing)? (with|in person)\b/, function (q, t) { startLead("", t); }],
    [/\b(legal|tax) (advice|questions?|help)\b|\b(lawsuit|sue|irs|deduct\w*)\b|\bhow much tax\b|\btax(es)? (do|will|would) i\b/, advice],
    [/1031|like[- ]kind|\bexchanges?\b|\bintermediar|\bqi\b|\breplacement propert|\bdefer|\bcapital gain|\b(45|180)[- ]?days?\b/, exchange],
    [/\bearnest\b|\bemd\b|\be-?pay\b|\bdeposits?\b|\b(paper|personal|cashier'?s?) checks?\b|\bchecks\b|\bby check\b|\brefunds?\b|\bcommissions?\b/, earnest],
    [/\b(quotes?|estimates?|net sheets?|closing costs?|costs?|how much|fees?|pric(e|es|ing)|premiums?|calculat\w*|cash to close)\b/, quote],
    [/\bshort sales?\b|\bforeclos|\bdeed[- ]in[- ]lieu\b|\bfha\b|\bva\b|\b203 ?k\b|\bconventional\b/, types],
    [/\b(order|open|start|begin) (a |an |my |the |our )?(new )?(title|closing|file|escrow|order|transaction)\b/, order],
    [/\b(online|log ?-?in|sign(ing)? ?-?in|portal|platform|qualia|title ?capture|track\w*|status|remote\w*|virtual\w*|password|out of (state|town|country)|overseas|abroad)\b/, online],
    [/\b(orders?|ordering|contracts?|get started|mail[- ]?away)\b/, order],
    [/\b(hours|are you open|what time (do|are) you|when (do|are) you (open|close)|open (on|today|now|until|late)|closing time|weekends?|saturdays?|sundays?|holidays?)\b/, hours],
    [/\b(founded|founding|established|how long have you|years in business|how old|since when)\b/, founded],
    [/\b(how (long|fast|quick\w*|soon)|turn ?-?around|timeline|time ?frame|rush)\b/, timing],
    [/\bwestcor\b|\bunderwrit|\binsur|\bpolic(y|ies)\b|\blicen[sc]/, underwriter],
    [/\b(liens?|title search|public records?|ownership|clear title|title (issues?|problems?|defects?)|what (is|does) (a )?title|escrow(?! officer))\b/, record],
    [/\b(bbb|better business|accredit\w*|testimonials?|ratings?|reviews)\b/, bbb],
    [/\b(facebook|linked ?in|social media)\b/, social],
    [/\b(offices?|address(es)?|where|located|locations?|directions?|map|lutz|brandon|phone|telephone|numbers?|extensions?|ext|e-?mails?|contact)\b/, offices],
    [/\bdiscounts?\b/, unknown],
    [/\bveterans?\b|\bmilitary\b|\barmy\b|\bvet[- ]owned\b/, veteran],
    [/\b(team|staff|who (works|runs|owns|are you|is (the|your))|owners?|founders?|employees?|escrow officer|processor)\b/, team],
    [/\b(brokers?|realtors?|agents?)\b/, brokers],
    [/\brefinanc\w*|\brefi\b/, refinance],
    [/\b(lenders?|mortgages?|loans?|loan officers?)\b/, lenders],
    [/\b(commercial|multi-?parcel|public[- ]sector|government|public agenc(y|ies)|investors?)\b/, scale],
    [/\b(why|differen\w*|better|compar\w*|versus|vs|volume|choose|trust\w*|complian\w*|attorneys?|lawyers?|quality)\b/, why],
    [/\b(buy|buying|buyers?|purchas\w*|sell|selling|sellers?|sale|house|home|condo|residential|property)\b/, buysell],
    [/\b(areas?|count(y|ies)|tampa|florida|statewide|serve|pasco|hillsborough|pinellas)\b/, area],
    [/\b(privacy|private|confidential\w*|safe|secure|security|encrypt\w*|my (data|info\w*))\b/, privacy],
    [/\b(services?|what (do|can) you|do you (do|offer|handle)|help)\b/, services]
  ];
  function unknown(q, t) {
    say("I don’t have a published answer to that, but the team can help. Shall I prepare a note to them?");
    onYes = function () { startLead("", t); };
    chips([["Yes, please", function () { startLead("", t); }, true], CALL, MORE]);
  }
  function answer(t) {
    var q = t.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\bin order to\b/g, "to"), yes = onYes; onYes = null;
    if (yes && /^(yes|yeah|yep|sure|please|ok|okay)\b/.test(q)) return yes();
    /* "Thanks for the help" is a goodbye, not a question about services */
    if (q.length < 48 && !/\?/.test(q) && /^((ok|okay|great|perfect|awesome)[,.!]* )?(thanks|thank you|thx)\b/.test(q)) { say("You’re welcome. Anything else I can help with?"); return home(); }
    for (var i = 0; i < ROUTES.length; i++) if (ROUTES[i][0].test(q) && ROUTES[i][1](q, t) !== false) return;
    if (/^(hi|hello|hey|good (morning|afternoon|evening))\b/.test(q)) { say("Hello. What can I help you with today?"); return home(); }
    if (/\b(thanks|thank you|thx|appreciate)\b/.test(q)) { say("You’re welcome. Anything else I can help with?"); return home(); }
    if (/^(no|nope|bye|goodbye|that's (all|it)|nothing)\b/.test(q)) { say("Thank you for stopping by. The office is at [" + LUTZ.phone + "](lutz) whenever you need us."); return home(); }
    if (/^(yes|yeah|yep|sure|ok|okay)\b/.test(q)) { say("Happy to help. Where shall we start?"); return home(); }
    unknown(q, t);
  }

  /* Lead capture: name, then email or phone, then a note, then an email the visitor sends */
  var STEPS = ["name", "contact", "note"], CANCEL = ["Cancel", function () { endLead(); say("No problem. Anything else I can help with?"); home(); }, true];
  var MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function isPhone(t) { return /^[\d\s().+-]+(ext\.?\s*\d+|x\s*\d+)?$/i.test(t) && t.replace(/\D/g, "").length >= 10; }
  function endLead() { lead = null; inp.setAttribute("autocomplete", "off"); }
  function startLead(topic, note, to) {
    lead = { step: 0, topic: topic || "", note: note || "", to: to || "", name: "", contact: "" };
    inp.setAttribute("autocomplete", "name");
    say("I’ll prepare a note to " + (to || "the team") + ". May I have your name?"); chips([CANCEL]); inp.focus();
  }
  function ask() {
    if (STEPS[lead.step] === "contact" && lead.contact) lead.step++;
    if (STEPS[lead.step] === "contact") {
      inp.setAttribute("autocomplete", "email");
      say({ raw: "Thank you, " + lead.name.split(" ")[0] + ". What is the best email or phone number for you?" }); return chips([CANCEL]);
    }
    inp.setAttribute("autocomplete", "off");
    if (lead.note) say([{ raw: "I’ll include what you asked: “" + lead.note + "”" }, "Anything to add?"]);
    else say("What should the team know? A property address or closing date is helpful.");
    chips([[lead.note ? "No, that’s all" : "Skip", finish, true], CANCEL]);
  }
  function leadInput(t) {
    var k = STEPS[lead.step];
    if (/^(cancel|stop|quit|never ?mind|forget it|no thanks|no thank you)[.!]*$/i.test(t)) return CANCEL[1]();
    if (k === "name") {
      if (MAIL.test(t) || isPhone(t)) { lead.contact = t; return say("Thank you. And your name?"); }
      t = t.replace(/^(hi|hello|hey)[,.!]*\s+/i, "").replace(/^(my name is|my name['’]s|this is)\s+/i, "").replace(/^([Ii] am|[Ii]['’]m)\s+(?=[A-Z])/, "").replace(/[.,!]+$/, "");
      if (/\?/.test(t) || t.split(/\s+/).length > 5) { endLead(); return answer(t); }
      if (t.length < 2) return say("Please tell me your name, so the team knows who to reply to.");
      lead.name = t; lead.step++; return ask();
    }
    if (k === "contact") {
      if (!MAIL.test(t) && !isPhone(t)) return say("That doesn’t look like an email address or a 10-digit phone number. Could you check it?");
      lead.contact = t; lead.step++; return ask();
    }
    lead.note = lead.note ? lead.note + "\n" + t : t; finish();
  }
  function finish() {
    var x = lead; endLead(); ss("vt-lead", "1");
    var subj = "Website request" + (x.topic ? ": " + x.topic : "") + " (" + x.name + ")";
    var body = ["Hello VetTitle team,", "", (x.to ? "This note is for " + x.to + ". " : "") + (x.topic ? "I would like to talk about: " + x.topic + "." : "I would like to talk with you.")];
    if (x.note) body.push("", x.note);
    body.push("", x.name, x.contact);
    var text = body.join("\n"), href = "mailto:" + F.email + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(text.replace(/\n/g, "\r\n"));
    var sum = [{ raw: x.name }, { raw: x.contact }];
    if (x.to) sum.push({ raw: "For " + x.to });
    if (x.topic) sum.push({ raw: x.topic });
    if (x.note) sum.push({ raw: x.note });
    say(["Your note is ready:", sum, "Nothing has been sent yet. Open it in your email, look it over, and press send. It goes to " + F.email + "."]);
    chips([{ t: "Open my email", h: href }, ["Copy the note", function () { copy(text); }, true], CALL, MORE]);
  }
  function copy(text) {
    var ok = function () { say("Copied. Paste it into an email to [" + F.email + "](mail)."); },
        no = function () { say(["Your browser blocked copying, so here is the note to select:", { raw: text }]); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, no); else no();
  }

  /* Numbers that should never be typed into a chat are dropped, not repeated or emailed */
  function sensitive(t) {
    return /\b\d{3}[- ]\d{2}[- ]\d{4}\b/.test(t) || /\b(?:\d{4}[ -]?){3}\d{1,4}\b|\b3\d{3}[ -]?\d{6}[ -]?\d{5}\b/.test(t) || (/\b(ssn|social security|routing|account|acct)\b/i.test(t) && /\d{6,}/.test(t.replace(/[\s-]/g, "")));
  }
  function send(t) {
    flush();
    if (sensitive(t)) return say("For your safety, I left that message out. Please don’t share account, card, routing, or Social Security numbers here.");
    if (aiBusy) return;
    say({ raw: t }, "me");
    if (lead) return later(function () { leadInput(t); });
    live(t);
  }
  function userAsk(t) { if (aiBusy) return; flush(); say({ raw: t }, "me"); live(t); }

  /* Live AI. History (messages) goes with every request; the scripted answer runs only if the request fails. */
  function dots() {
    var e = node("div", "ai-m ai-typing"); e.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 3; i++) e.appendChild(node("i"));
    log.appendChild(e); log.scrollTop = log.scrollHeight; return e;
  }
  function live(t) {
    hist.push({ role: "user", content: t });
    aiBusy = true; Q.textContent = "";
    var dd = dots(), ctl = w.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 20000);
    fetch(API, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: hist.slice(-8), context: (root.classList.contains("engulf") ? "Exit intent takeover. " : "") + d.title }),
      signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (res) {
        clearTimeout(timer); dd.remove(); aiBusy = false;
        var text = String(res && res.reply || "").replace(/\s*[\u2014\u2013]\s*/g, ", ").trim();
        if (!text) throw new Error("empty");
        liveOK++; hist.push({ role: "assistant", content: text });
        say(text.split(/\n+/).map(function (x) { return { raw: x.trim() }; }).filter(function (x) { return x.raw; }));
        afterLive(t);
      })
      .catch(function () { clearTimeout(timer); dd.remove(); aiBusy = false; hist.pop(); answer(t); });
  }
  function afterLive(t) {
    var q = t.toLowerCase();
    if (/\b(write|note|contact|call|reach|talk|speak|follow up|get in touch)\b/.test(q)) chips([write(""), CALL, ["1031 exchange", exchange], ["Offices & phone", offices]]);
    else chips([["Order title", order], ["Closing cost estimate", quote], ["1031 exchange", exchange], write(""), CALL]);
  }
  form.addEventListener("submit", function (e) { e.preventDefault(); var t = inp.value.trim(); if (!t) return; inp.value = ""; send(t); });

  /* Open and close */
  function ss(k, v) { try { if (v) sessionStorage.setItem(k, v); return sessionStorage.getItem(k); } catch (e) { return null; } }
  function modal() { return P.getAttribute("aria-modal") === "true"; }
  function hideTease() { T.hidden = true; }
  function open(auto) {
    P.hidden = false; L.setAttribute("aria-expanded", "true"); root.classList.add("on"); hideTease(); ss("vt-ai-seen", "1");
    if (phone.matches || root.classList.contains("engulf")) { P.setAttribute("aria-modal", "true"); lock(); }
    if (!started) { started = true; say(ICE); home(); } else settle();
    if (auto !== true) (phone.matches ? X : inp).focus({ preventScroll: true });
  }
  function close(keepFocus) {
    flush(); P.hidden = true; L.setAttribute("aria-expanded", "false"); root.classList.remove("on", "engulf"); P.setAttribute("aria-modal", "false");
    unlock(); EN.hidden = true; ss("vt-ai-closed", "1");
    if (keepFocus !== true) (opener || L).focus({ preventScroll: true });
    opener = null;
  }
  /* Body scroll lock that also holds on iOS, and a panel height that follows the soft keyboard */
  var lockY = null, vv = w.visualViewport, vvH = 0;
  function fitVV() {
    if (!vv || !phone.matches || lockY === null) return;
    P.style.height = vv.height + "px"; P.style.top = vv.offsetTop + "px"; P.style.bottom = "auto";
    /* With the keyboard up, the extras step aside so the conversation stays readable */
    root.classList.toggle("ai-kb", d.activeElement === inp && vv.height < 560);
    if (vv.height !== vvH) { vvH = vv.height; settle(); }
  }
  function lock() {
    if (lockY !== null) return; lockY = w.scrollY; var b = d.body.style;
    d.documentElement.classList.add("ai-lock"); b.position = "fixed"; b.top = -lockY + "px"; b.left = "0"; b.right = "0"; b.width = "100%";
    if (vv) { vv.addEventListener("resize", fitVV); vv.addEventListener("scroll", fitVV); } fitVV();
  }
  function unlock() {
    if (vv) { vv.removeEventListener("resize", fitVV); vv.removeEventListener("scroll", fitVV); }
    P.style.height = P.style.top = P.style.bottom = ""; vvH = 0; root.classList.remove("ai-kb"); d.documentElement.classList.remove("ai-lock");
    if (lockY === null) return; var b = d.body.style, y = lockY; lockY = null;
    b.position = b.top = b.left = b.right = b.width = ""; w.scrollTo({ top: y, behavior: "instant" });
  }
  function engulf() {
    root.classList.add("engulf"); EN.hidden = false; open(true);
    if (!lead) {
      say(EXIT_LINE); hist.push({ role: "assistant", content: EXIT_LINE });
      chips([["Order title", order], ["Closing cost estimate", quote], ["1031 exchange", exchange], ["Send earnest money", earnest]]);
    }
    BACK.focus({ preventScroll: true });
  }
  L.addEventListener("click", function () { if (P.hidden) open(); else close(); });
  X.addEventListener("click", close); BACK.addEventListener("click", close);
  d.addEventListener("keydown", function (e) {
    if (e.key === "Tab" && modal()) {
      var f = [].slice.call(P.querySelectorAll("button, a, input, [tabindex='0']")).filter(function (x) { return x.offsetParent !== null; }), k = f.indexOf(d.activeElement);
      if (e.shiftKey && k <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (k < 0 || k === f.length - 1)) { e.preventDefault(); f[0].focus(); }
    }
    if (e.key !== "Escape" || drawerOpen()) return;
    if (!P.hidden) close(); else if (!T.hidden) { hideTease(); ss("vt-ai-closed", "1"); L.focus(); }
  });
  /* A link to a section of this page scrolls there, leaving the panel open unless it covers the page */
  P.addEventListener("click", function (e) {
    var a = e.target.closest("a[href^='#']"), to = a && $(a.getAttribute("href").slice(1)); if (!to) return;
    e.preventDefault(); if (modal()) close(true);
    to.setAttribute("tabindex", "-1"); to.focus({ preventScroll: true }); to.scrollIntoView();
  });
  /* Any [data-ask] button on the page opens the concierge, with its question if it has one */
  d.querySelectorAll("[data-ask]").forEach(function (b) {
    b.addEventListener("click", function () { var t = b.getAttribute("data-ask"); opener = b; if (t && lead) endLead(); open(); if (t) userAsk(t); });
  });

  /* Teaser: once per visit, after 30 seconds or once 80% of the page is read */
  var TEASE = 30000, invited = false, teaseT = null, exitFired = false;
  function drawerOpen() { var s = $("side"); return !!s && !s.hidden; }
  TQ.textContent = ICE;
  STARTERS.forEach(function (c) {
    var b = node("button", "ai-c", c[0]); b.type = "button";
    b.addEventListener("click", function () { open(); if (lead) endLead(); userAsk(c[0]); }); TC.appendChild(b);
  });
  TX.addEventListener("click", function () { hideTease(); ss("vt-ai-closed", "1"); L.focus({ preventScroll: true }); });
  function invite() {
    if (invited || exitFired || !P.hidden || ss("vt-ai-seen") || ss("vt-ai-closed") || ss("vt-ai-exit")) return;
    clearTimeout(teaseT);
    if (drawerOpen()) { teaseT = setTimeout(invite, 10000); return; }
    invited = true; T.hidden = false; ss("vt-ai-seen", "1");
  }
  teaseT = setTimeout(invite, TEASE);

  /* Exit note: one full-screen invitation per visit. With a mouse, when the pointer leaves through the top of the window.
     On touch, after 25% of the page is read and then one clear scroll up of a full screen. Following an in-page link is not leaving. */
  var t0 = Date.now(), navAt = 0, lastY = w.scrollY, turnY = lastY, deepest = 0;
  function fireExit() {
    if (exitFired || !P.hidden || drawerOpen() || Date.now() - t0 < 5000 || ss("vt-ai-exit") || ss("vt-lead")) return;
    exitFired = true; ss("vt-ai-exit", "1"); opener = null; engulf();
  }
  d.addEventListener("mouseout", function (e) { if (!e.relatedTarget && e.clientY <= 4 && fine.matches) fireExit(); });
  d.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("a[href^='#']")) navAt = Date.now(); }, true);
  w.addEventListener("scroll", function () {
    var y = w.scrollY, max = d.documentElement.scrollHeight - w.innerHeight;
    if (lockY !== null || max <= 0) return;
    deepest = Math.max(deepest, y / max);
    if (y / max >= 0.8) invite();
    if (y > lastY + 2 || Date.now() - navAt < 2500) turnY = y;
    lastY = y;
    if (!fine.matches && deepest >= 0.25 && turnY - y >= w.innerHeight) { turnY = y; fireExit(); }
  }, { passive: true });

  w.VT_AI = { open: open, close: close, engulf: engulf, teaseMs: TEASE, send: userAsk, api: API };
  w.VetTitleChat = w.VT_AI;
})();
