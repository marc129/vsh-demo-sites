window.VSH_LIVE_CFG = {
  site: "sonya", brand: "Sonya Realty", phone: "(972) 948-9200",
  token: "https://irp-ai-concierge.opensignal-tracker.workers.dev/sonya/session-token",
  end: "https://irp-ai-concierge.opensignal-tracker.workers.dev/end",
  livekit: "livekit-client.esm.mjs",
  greeting: "Give an energetic, happy, natural welcome right now in one smooth breath: greet them warmly to Sonya Realty and ask if they're looking at land, commercial, or residential property in Dallas and North Texas today. Say the full name, Sonya Realty, and finish the whole greeting without stopping.",
  textForm: "#ai-f",
  isTextOpen: function () { var a = document.getElementById("ai"); return !!a && (a.classList.contains("on") || a.classList.contains("engulf")); },
  openText: function () { if (window.SR_AI && window.SR_AI.open) window.SR_AI.open(); else { var l = document.getElementById("ai-l"); if (l) l.click(); } },
  closeText: function () { if (window.SR_AI && window.SR_AI.close) window.SR_AI.close(); },
  hideLauncher: ".ai-l{display:none!important}.ai-note-x{}",
  extraCss: ".vl-dock{right:clamp(14px,2vw,28px);bottom:clamp(14px,2vw,28px)}@media (max-width:640px){.vl-dock{right:12px;bottom:calc(12px + env(safe-area-inset-bottom))}}",
  palette: {
    sans: '"Instrument Sans",system-ui,-apple-system,"Segoe UI",sans-serif', title: '"Cormorant Garamond","Cormorant",Georgia,serif', titleWeight: "400", titleSize: "25px", titleTrack: ".005em",
    capFont: '"Cormorant Garamond","Cormorant",Georgia,serif', capWeight: "400", capSize: "19px",
    dockBg: "linear-gradient(160deg,rgba(26,25,23,.95),rgba(14,13,12,.97) 60%)", panelBg: "#0e0d0c", fg: "#f6f3ee", muted: "#b9b2a6",
    accent: "#c9a976", accentHover: "#d8bc8e", onAccent: "#0e0d0c", accentText: "#c9a976",
    line: "rgba(201,169,118,.6)", lineSoft: "rgba(201,169,118,.3)", ghostLine: "rgba(246,243,238,.38)", ghostHover: "rgba(246,243,238,.08)",
    stageBg: "radial-gradient(120% 80% at 50% 20%,#26221c,#0e0d0c 70%)", stageInset: "rgba(14,13,12,.55)", msgBg: "rgba(201,169,118,.1)"
  }
};
/* VSH Live Concierge add-on: Nuance live video + voice (Talk Live) beside the site's existing text concierge.
   Configured per site through window.VSH_LIVE_CFG. Text chat stays on the site's existing concierge. */
(function () {
  "use strict";
  var d = document, w = window, C = w.VSH_LIVE_CFG;
  if (!C || d.getElementById("vl-dock")) return;
  var me = d.currentScript;
  var LK_URL = new URL(C.livekit, me ? me.src : location.href).href;
  var NOTE = "Preview demo: live calls run 1 min (up to 5/day). On full client sites, AI-captured leads route straight to your CRM, email, or text.";
  var LIMIT_NOTE = "The one-minute live session has ended. You can keep chatting by text, or call " + C.phone + ".";
  var BUSY_NOTE = "Live video concierge is with another client right now. You can keep chatting by text.";
  var DEMO_MAX = 5;
  var DEMO_LIMIT_MSG = "You've reached the 5-call live video preview limit for today. Text chat is still open anytime, or ask about activating full client access.";
  function node(tag, cls, txt) { var e = d.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  /* Styles: bespoke per site (palette + type passed in config), namespaced vl- so the site's own chat is untouched. */
  var P = C.palette;
  var css = [
    ".vl-dock{position:fixed;right:max(20px,env(safe-area-inset-right));bottom:calc(20px + env(safe-area-inset-bottom));z-index:2147482000;display:flex;align-items:center;gap:18px;padding:9px 10px 9px 18px;background:" + P.dockBg + ";-webkit-backdrop-filter:blur(22px) saturate(1.2);backdrop-filter:blur(22px) saturate(1.2);border:1px solid " + P.line + ";box-shadow:0 30px 80px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.08);font-family:" + P.sans + ";animation:vlIn .8s cubic-bezier(.2,.8,.2,1)}",
    "@keyframes vlIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}",
    ".vl-dock[hidden],.vl-desk[hidden],.vl-note[hidden]{display:none!important}",
    ".vl-k{display:flex;align-items:center;gap:9px;margin:0;white-space:nowrap;padding-right:18px;border-right:1px solid " + P.lineSoft + ";font:500 11.5px/1 " + P.sans + ";letter-spacing:.22em;text-transform:uppercase;color:" + P.accentText + "}",
    ".vl-k i{position:relative;width:8px;height:8px;border-radius:50%;background:#3fd17a;box-shadow:0 0 0 3px rgba(63,209,122,.2)}",
    ".vl-k i:after{content:'';position:absolute;inset:-4px;border-radius:50%;border:1px solid rgba(63,209,122,.7);animation:vlPulse 2.2s ease-out infinite}",
    "@keyframes vlPulse{0%{opacity:.9;transform:scale(.7)}80%,100%{opacity:0;transform:scale(1.7)}}",
    ".vl-a{display:flex;gap:8px}",
    ".vl-a button{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 20px;white-space:nowrap;cursor:pointer;font:600 11.5px/1 " + P.sans + ";letter-spacing:.16em;text-transform:uppercase;transition:background .3s,color .3s,border-color .3s,transform .3s}",
    ".vl-live{min-width:150px;background:" + P.accent + ";color:" + P.onAccent + ";border:1px solid " + P.accent + "}",
    ".vl-live svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linejoin:round}",
    ".vl-live:hover{background:" + P.accentHover + ";border-color:" + P.accentHover + ";transform:translateY(-1px)}",
    ".vl-text{background:transparent;border:1px solid " + P.ghostLine + ";color:" + P.fg + "}",
    ".vl-text:hover{background:" + P.ghostHover + ";border-color:" + P.fg + "}",
    ".vl-a button:focus-visible,.vl-desk button:focus-visible{outline:2px solid " + P.fg + ";outline-offset:2px}",
    /* desk */
    ".vl-desk{position:fixed;right:max(20px,env(safe-area-inset-right));bottom:calc(20px + env(safe-area-inset-bottom));z-index:2147483001;box-sizing:border-box;width:min(440px,calc(100vw - 24px));max-height:calc(100dvh - 40px);display:flex;flex-direction:column;background:" + P.panelBg + ";color:" + P.fg + ";border:1px solid " + P.line + ";box-shadow:0 40px 90px rgba(0,0,0,.6);font:400 15px/1.55 " + P.sans + ";animation:vlIn .5s cubic-bezier(.2,.8,.2,1)}",
    ".vl-hd{flex:none;display:flex;align-items:center;gap:12px;padding:16px 16px 14px 20px;border-bottom:1px solid " + P.lineSoft + "}",
    ".vl-hd div{flex:1 1 auto;min-width:0}",
    ".vl-hd small{display:block;margin:0 0 4px;font:500 10.5px/1 " + P.sans + ";letter-spacing:.22em;text-transform:uppercase;color:" + P.accentText + "}",
    ".vl-hd b{display:block;font:" + P.titleWeight + " " + P.titleSize + "/1.1 " + P.title + ";letter-spacing:" + P.titleTrack + ";color:" + P.fg + "}",
    ".vl-hd button{flex:none;cursor:pointer;background:none;color:" + P.fg + "}",
    ".vl-totext{height:40px;padding:0 14px;border:1px solid " + P.ghostLine + ";font:600 10.5px/1 " + P.sans + ";letter-spacing:.18em;text-transform:uppercase}",
    ".vl-x{position:relative;width:40px;height:40px;border:1px solid " + P.lineSoft + "}",
    ".vl-x span,.vl-x span:after{position:absolute;left:11px;right:11px;top:50%;height:1px;background:" + P.fg + ";transform:rotate(45deg)}",
    ".vl-x span:after{content:'';left:0;right:0;transform:rotate(-45deg)}",
    ".vl-stage{flex:none;padding:14px 16px 4px}",
    ".vl-fr{position:relative;width:100%;height:clamp(240px,46vh,380px);overflow:hidden;background:" + P.stageBg + ";border:1px solid " + P.line + ";box-shadow:inset 0 0 0 5px " + P.stageInset + ",inset 0 0 0 6px " + P.lineSoft + "}",
    ".vl-fr video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 28%;opacity:0;transition:opacity .8s ease}",
    ".vl-desk.has-video .vl-fr video{opacity:1}",
    ".vl-wait{position:absolute;left:20px;right:20px;top:50%;transform:translateY(-50%);margin:0;text-align:center;font:" + P.titleWeight + " clamp(19px,2vw,23px)/1.3 " + P.title + ";color:" + P.fg + ";transition:opacity .5s}",
    ".vl-desk.has-video .vl-wait{opacity:0;visibility:hidden}",
    ".vl-desk.connecting .vl-wait:after{content:'';display:block;width:42px;height:1px;margin:14px auto 0;background:linear-gradient(90deg,transparent," + P.accentText + ",transparent);animation:vlSweep 1.6s ease-in-out infinite}",
    "@keyframes vlSweep{0%,100%{opacity:.25;transform:scaleX(.5)}50%{opacity:1;transform:scaleX(1)}}",
    ".vl-badge{position:absolute;top:14px;left:14px;display:none;align-items:center;gap:7px;margin:0;padding:6px 10px;background:rgba(0,0,0,.66);border:1px solid " + P.line + ";font:500 11px/1 " + P.sans + ";letter-spacing:.2em;text-transform:uppercase;color:" + P.fg + "}",
    ".vl-desk.has-video .vl-badge{display:inline-flex}",
    ".vl-badge i{width:6px;height:6px;border-radius:50%;background:#e0483a;box-shadow:0 0 0 3px rgba(224,72,58,.22)}",
    ".vl-badge span{font-variant-numeric:tabular-nums;letter-spacing:.08em;color:" + P.accentText + "}",
    ".vl-cap{flex:none;min-height:1.5em;margin:12px 20px 0;text-align:center;font:" + P.capWeight + " " + P.capSize + "/1.45 " + P.capFont + ";color:" + P.fg + "}",
    ".vl-cap:empty{min-height:0;margin-top:4px}",
    ".vl-msg{flex:none;margin:10px 20px 0;padding:10px 14px;border-left:1px solid " + P.accent + ";background:" + P.msgBg + ";font-size:14px;color:" + P.fg + "}",
    ".vl-bar{flex:none;display:flex;justify-content:center;gap:10px;margin:12px 16px 0}",
    ".vl-bar button{min-height:40px;padding:0 16px;cursor:pointer;background:transparent;border:1px solid " + P.line + ";font:500 11.5px/1 " + P.sans + ";letter-spacing:.14em;text-transform:uppercase;color:" + P.fg + ";transition:background .3s,color .3s}",
    ".vl-bar button:hover:not(:disabled){background:" + P.accent + ";color:" + P.onAccent + "}",
    ".vl-bar button:disabled{opacity:.55;cursor:default}",
    ".vl-end{border-color:" + P.ghostLine + "!important}",
    ".vl-note{flex:none;margin:12px 20px 16px;text-align:center;font:400 12px/1.45 " + P.sans + ";letter-spacing:.02em;color:" + P.muted + "}",
    C.hideLauncher,
    "@media (max-width:640px){",
    ".vl-dock{left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));gap:8px;padding:8px 8px 8px 14px;justify-content:space-between}",
    ".vl-k{padding-right:0;border-right:0;font-size:10.5px;letter-spacing:.16em;gap:7px}",
    ".vl-a button{min-height:48px;padding:0 12px;font-size:11px;letter-spacing:.12em}",
    ".vl-live{min-width:0;padding:0 14px}.vl-live svg{width:16px;height:16px}",
    ".vl-desk{inset:0;right:0;bottom:0;width:100%;max-height:none;height:100vh;height:100dvh;border:0;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}",
    ".vl-fr{height:clamp(240px,44dvh,400px)}",
    ".vl-bar button{min-height:48px}",
    ".vl-note{font-size:11.5px}",
    "}",
    "@media (max-width:360px){.vl-k{display:none}}",
    "@media (max-height:720px) and (min-width:641px){.vl-fr{height:clamp(200px,38vh,280px)}}",
    C.extraCss || ""
  ].join("\n");
  var st = node("style"); st.id = "vl-style"; st.textContent = css; d.head.appendChild(st);

  /* Dock */
  var dock = node("div", "vl-dock"); dock.id = "vl-dock"; dock.setAttribute("role", "group"); dock.setAttribute("aria-label", C.brand + " live concierge");
  var k = node("p", "vl-k"); k.appendChild(node("i")); k.lastChild.setAttribute("aria-hidden", "true"); k.appendChild(d.createTextNode("Live Concierge"));
  var acts = node("div", "vl-a");
  var bLive = node("button", "vl-live"); bLive.type = "button"; bLive.id = "vl-dock-live";
  bLive.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 7.5A2.5 2.5 0 0 1 6.5 5h7A2.5 2.5 0 0 1 16 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 4 16.5z"/><path d="m16 10 4-2.5v9L16 14"/></svg>';
  bLive.appendChild(d.createTextNode("Talk Live"));
  var bText = node("button", "vl-text", "Text chat"); bText.type = "button"; bText.id = "vl-dock-text";
  acts.appendChild(bLive); acts.appendChild(bText); dock.appendChild(k); dock.appendChild(acts);
  d.body.appendChild(dock);

  /* Live desk */
  var desk = node("section", "vl-desk"); desk.id = "vl-desk"; desk.hidden = true;
  desk.setAttribute("role", "dialog"); desk.setAttribute("aria-modal", "false"); desk.setAttribute("aria-label", C.brand + " live video concierge");
  var hd = node("header", "vl-hd"), hdt = node("div");
  hdt.appendChild(node("small", null, "Live Concierge")); hdt.appendChild(node("b", null, C.brand));
  var toText = node("button", "vl-totext", "Text chat"); toText.type = "button";
  var x = node("button", "vl-x"); x.type = "button"; x.setAttribute("aria-label", "Close live concierge"); var xs = node("span"); xs.setAttribute("aria-hidden", "true"); x.appendChild(xs);
  hd.appendChild(hdt); hd.appendChild(toText); hd.appendChild(x);
  var stage = node("div", "vl-stage"), fr = node("div", "vl-fr");
  var v = d.createElement("video"); v.autoplay = true; v.playsInline = true; v.muted = true; v.setAttribute("playsinline", ""); v.setAttribute("aria-label", "Live video concierge");
  var wait = node("p", "vl-wait", "Connecting you to the live concierge");
  var badge = node("p", "vl-badge"); badge.appendChild(node("i")); badge.appendChild(d.createTextNode("Live")); var btime = node("span", null, ""); badge.appendChild(btime);
  fr.appendChild(v); fr.appendChild(wait); fr.appendChild(badge); stage.appendChild(fr);
  var au = d.createElement("audio"); au.autoplay = true; au.setAttribute("playsinline", ""); au.hidden = true;
  var cap = node("p", "vl-cap"); cap.setAttribute("aria-live", "polite");
  var msg = node("p", "vl-msg"); msg.hidden = true; msg.setAttribute("role", "status");
  var bar = node("div", "vl-bar");
  var mic = node("button", "vl-mic", "Mute mic"); mic.type = "button"; mic.id = "vl-mic";
  var end = node("button", "vl-end", "End live session"); end.type = "button"; end.id = "vl-end";
  bar.appendChild(mic); bar.appendChild(end);
  var note = node("p", "vl-note", NOTE);
  desk.appendChild(hd); desk.appendChild(stage); desk.appendChild(au); desk.appendChild(cap); desk.appendChild(msg); desk.appendChild(bar); desk.appendChild(note);
  d.body.appendChild(desk);

  /* Preview note inside the site's own text chat, above its input */
  function placeTextNote() {
    var form = d.querySelector(C.textForm);
    if (!form || !form.parentNode || form.parentNode.querySelector(":scope > .vl-note")) return;
    var n = node("p", "vl-note vl-note-text", NOTE); n.style.margin = "10px 16px 0";
    form.parentNode.insertBefore(n, form);
  }
  placeTextNote();

  function textOpen() { return C.isTextOpen(); }
  function syncDock() {
    var hide = !desk.hidden || textOpen() || (C.isBusy && C.isBusy());
    hide = !!hide;
    if (dock.hidden !== hide) dock.hidden = hide;
    if (!hide) placeTextNote();
  }
  new MutationObserver(syncDock).observe(d.documentElement, { attributes: true, subtree: true, attributeFilter: ["class", "hidden", "aria-hidden"] });

  bText.addEventListener("click", function () { placeTextNote(); C.openText(); setTimeout(syncDock, 50); });

  /* ---- Live video session ---- */
  var LK = null, NZ = null;
  function livekit() { if (!LK) LK = import(LK_URL); return LK; }
  function preloadLK() { livekit().catch(function () {}); }
  ["pointerenter", "focus", "touchstart"].forEach(function (ev) { bLive.addEventListener(ev, preloadLK, { passive: true }); });
  function endConv(conv) {
    if (!conv) return;
    var payload = JSON.stringify({ conversation_id: conv });
    try { if (navigator.sendBeacon && navigator.sendBeacon(C.end, new Blob([payload], { type: "text/plain" }))) return; } catch (e) {}
    try { fetch(C.end, { method: "POST", headers: { "Content-Type": "text/plain" }, body: payload, keepalive: true }).catch(function () {}); } catch (e) {}
  }
  var S = { on: false, starting: false, micOn: false, micReal: false, micHold: false, holdTimer: null, idle: null, tick: null, liveAt: 0, conv: null };
  var IDLE = 90000, LIMIT_MS = 60000;
  function showMsg(t) { msg.textContent = t || ""; msg.hidden = !t; }
  function caption(t) { cap.textContent = String(t || "").replace(/\s*[\u2014\u2013]\s*/g, ", ").trim(); }
  function armIdle() { clearTimeout(S.idle); S.idle = setTimeout(function () { stop("idle"); }, IDLE); }
  function micLabel() {
    if (!S.micReal) { mic.textContent = "Mic unavailable"; mic.disabled = true; return; }
    mic.disabled = false; mic.textContent = S.micOn ? "Mute mic" : "Unmute mic"; mic.setAttribute("aria-pressed", String(!S.micOn));
  }
  function releaseMic() {
    clearTimeout(S.holdTimer);
    if (!S.micHold) return;
    S.micHold = false;
    var z = NZ; if (!z || !S.micReal || !S.micOn) return;
    var pub = z.room.localParticipant.getTrackPublication && z.room.localParticipant.getTrackPublication("microphone");
    var tr = pub && pub.track;
    if (tr && tr.unmute) tr.unmute().catch(function () {});
    else z.room.localParticipant.setMicrophoneEnabled(true).catch(function () {});
  }
  mic.addEventListener("click", function () {
    var z = NZ; if (!z || !S.micReal) return;
    var want = !S.micOn;
    if (S.micHold) { S.micOn = want; micLabel(); if (want) return; S.micHold = false; clearTimeout(S.holdTimer); }
    z.room.localParticipant.setMicrophoneEnabled(want).then(function () { S.micOn = want; micLabel(); }, function () {});
    armIdle();
  });
  function silent(z) {
    var ctx = new (w.AudioContext || w.webkitAudioContext)();
    var dst = ctx.createMediaStreamDestination(), g = ctx.createGain(), o = ctx.createOscillator();
    g.gain.value = 0; o.connect(g); g.connect(dst); o.start();
    var go = function () { return z.room.localParticipant.publishTrack(dst.stream.getAudioTracks()[0], { source: "microphone" }); };
    return ctx.state === "suspended" ? ctx.resume().then(go, go) : go();
  }
  function connect(sess) {
    return livekit().catch(function (e) { endConv(sess.conversation_id); throw e; }).then(function (lk) {
      var z = { room: new lk.Room(), conv: sess.conversation_id, started: false, closed: false, spoken: "", capDone: 0, greeted: false };
      var dec = new TextDecoder(); z.enc = new TextEncoder();
      z.send = function (e) { return z.room.localParticipant.publishData(z.enc.encode(JSON.stringify(e)), { reliable: true, topic: "nuance_live" }); };
      z.room.on(lk.RoomEvent.TrackSubscribed, function (track) {
        if (track.kind === lk.Track.Kind.Video) { track.attach(v); v.play().catch(function () {}); desk.classList.add("has-video"); }
        else if (track.kind === lk.Track.Kind.Audio) { track.attach(au); au.play().catch(function () {}); }
      });
      z.room.on(lk.RoomEvent.DataReceived, function (payload, p, kk, topic) {
        var ev; try { ev = JSON.parse(dec.decode(payload)); } catch (e) { return; }
        if (topic === "clock-sync") {
          if (ev.type === "clock_sync_ping") z.room.localParticipant.publishData(z.enc.encode(JSON.stringify({ type: "clock_sync_pong", seq: ev.seq, t0: ev.t0, t1: Date.now() / 1000, t2: Date.now() / 1000 })), { reliable: true, topic: topic });
          return;
        }
        if (ev.type === "session.started") { z.started = true; return; }
        if (ev.type === "session.closed") { z.closed = true; if (NZ === z) stop("closed"); return; }
        if (ev.type === "session.output_transcript.delta") {
          armIdle();
          if (z.capDone && Date.now() - z.capDone > 900) { z.spoken = ""; z.capDone = 0; }
          z.spoken += ev.delta; caption(z.spoken);
          w.VSH_LIVE_TRANSCRIPT = z.spoken;
        } else if (ev.type === "session.output_audio.done") {
          if (S.micHold && z.greeted) releaseMic();
          z.capDone = Date.now();
        }
      });
      z.room.on(lk.RoomEvent.Disconnected, function () { z.closed = true; if (NZ === z) stop("closed"); });
      return z.room.connect(sess.livekit_url, sess.room_token).then(function () {
        return z.room.localParticipant.setMicrophoneEnabled(true, { echoCancellation: true, noiseSuppression: true, autoGainControl: true }).then(function (pub) {
          if (pub && pub.track) { S.micReal = true; S.micOn = true; S.micHold = true; return pub.track.mute(); }
          throw new Error("no mic");
        }, function () { S.micReal = false; S.micOn = false; return silent(z); });
      }).then(function () {
        return new Promise(function (resolve, reject) {
          var t0 = Date.now(), iv = setInterval(function () {
            if (z.started) { clearInterval(iv); resolve(z); }
            else if (z.closed || Date.now() - t0 > 25000) { clearInterval(iv); reject(new Error("not started")); }
          }, 60);
        });
      }).then(function () {
        if (!z.greeted) {
          z.greeted = true;
          z.send({ type: "response.create", response: { instructions: C.greeting } }).catch(function () {});
          S.holdTimer = setTimeout(releaseMic, 9000);
        }
        return z;
      }, function (e) { try { z.room.disconnect(); } catch (xx) {} endConv(z.conv); throw e; });
    });
  }
  function tick() {
    if (!S.on) return;
    var left = Math.max(0, Math.ceil((LIMIT_MS - (Date.now() - S.liveAt)) / 1000));
    btime.textContent = " \u00b7 " + Math.floor(left / 60) + ":" + (left % 60 < 10 ? "0" : "") + (left % 60);
    if (left <= 0) { stop("limit"); return; }
    S.tick = setTimeout(tick, 250);
  }
  function demoKey() { var d0 = new Date(); return "vsh_live_demo_" + C.site + "_" + d0.getFullYear() + "-" + ("0" + (d0.getMonth() + 1)).slice(-2) + "-" + ("0" + d0.getDate()).slice(-2); }
  function demoUsed() { try { return parseInt(localStorage.getItem(demoKey()) || "0", 10) || 0; } catch (e) { return 0; } }
  function demoBump() { try { localStorage.setItem(demoKey(), String(demoUsed() + 1)); } catch (e) {} }
  function openDesk() { desk.hidden = false; syncDock(); }
  function showLimit() {
    S.starting = false; openDesk();
    stage.hidden = true; bar.hidden = true; desk.classList.remove("has-video", "connecting");
    caption(""); showMsg(DEMO_LIMIT_MSG);
  }
  function start() {
    if (S.on || S.starting) return;
    if (C.closeText && textOpen()) C.closeText();
    stage.hidden = false; bar.hidden = false; showMsg("");
    if (demoUsed() >= DEMO_MAX) { showLimit(); return; }
    S.starting = true; openDesk();
    desk.classList.remove("has-video"); desk.classList.add("connecting"); caption("");
    w.VSH_LIVE_TRANSCRIPT = "";
    preloadLK();
    var pending = fetch(C.token, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: [], context: d.title }) })
      .then(function (r) { w.VSH_LIVE_STATUS = r.status; if (r.status === 429) throw new Error("demo_limit"); return r.ok ? r.json() : null; })
      .then(function (s) {
        if (!s || s.provider !== "nuance" || !s.livekit_url) throw new Error("unavailable");
        if (!S.starting) { endConv(s.conversation_id); throw new Error("cancelled"); }
        S.conv = s.conversation_id; demoBump();
        return connect(s);
      });
    pending.then(function (z) {
      if (!S.starting) { try { z.room.disconnect(); } catch (e) {} endConv(z.conv); return; }
      NZ = z; S.on = true; S.starting = false; S.conv = null;
      desk.classList.remove("connecting"); micLabel(); armIdle();
      S.liveAt = Date.now(); clearTimeout(S.tick); tick();
      w.VSH_LIVE_ON = true;
    }, function (e) {
      if (!S.starting) return;
      S.starting = false; S.conv = null;
      desk.classList.remove("connecting");
      if (e && e.message === "demo_limit") { showLimit(); return; }
      if (e && e.message === "cancelled") return;
      stage.hidden = true; bar.hidden = true; showMsg(BUSY_NOTE);
    });
  }
  function stop(why) {
    clearTimeout(S.idle); clearTimeout(S.holdTimer); clearTimeout(S.tick); S.micHold = false;
    var wasStarting = S.starting; S.starting = false;
    btime.textContent = "";
    if (wasStarting && S.conv) { endConv(S.conv); S.conv = null; }
    var z = NZ;
    if (z) { NZ = null; z.closed = true; try { z.room.disconnect(); } catch (e) {} endConv(z.conv); }
    var wasOn = S.on; S.on = false; w.VSH_LIVE_ON = false;
    desk.classList.remove("has-video", "connecting");
    try { v.srcObject = null; au.srcObject = null; } catch (e) {}
    stage.hidden = false; bar.hidden = false;
    if (why === "text" || why === "close") { desk.hidden = true; caption(""); showMsg(""); if (why === "text") { placeTextNote(); C.openText(); } syncDock(); return; }
    /* Session ended on its own: keep the desk open with the reason and the way back to text. */
    stage.hidden = true; bar.hidden = true; caption("");
    if (why === "idle" && wasOn) showMsg("The live session ended after a quiet moment. Press Talk Live to start again, or keep chatting by text.");
    else if (why === "limit" && wasOn) showMsg(LIMIT_NOTE);
    else if (why === "closed" && wasOn) showMsg(S.liveAt && Date.now() - S.liveAt >= 50000 ? LIMIT_NOTE : "The live session has ended. You can keep chatting by text.");
    if (!wasOn && !wasStarting) { desk.hidden = true; }
    syncDock();
  }
  bLive.addEventListener("click", start);
  end.addEventListener("click", function () { stop("text"); });
  toText.addEventListener("click", function () { stop("text"); });
  x.addEventListener("click", function () { stop("close"); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape" && !desk.hidden) stop("close"); });
  w.addEventListener("pagehide", function () { if (S.on || S.starting) stop("close"); });
  d.addEventListener("visibilitychange", function () { if (d.visibilityState === "hidden" && (S.on || S.starting)) stop("close"); });
  w.VSH_LIVE = { start: start, stop: stop };
  syncDock();
})();
