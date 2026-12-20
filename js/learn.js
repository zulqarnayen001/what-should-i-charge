/* Learner module: one page, chapters with hash deep links. Words come from content.js only. */
(function () {
  "use strict";
  var C = window.WSIC, E = window.WSICEngine, U = window.U, el = U.el, $ = U.$, $$ = U.$$;
  var L = C.learn, CH = C.checks;
  var stage = $("#stage"), topbar = $("#topbar");
  var S = U.store.get();
  var current = null, practice = null, activeFilm = null, activeCoach = null, cleanup = [];
  var audioPrimed = false, actx = null;

  /* ------------------------------------------------------------------ */
  /* Screens and chapters                                               */
  /* ------------------------------------------------------------------ */
  var ORDER = ["start", "hook", "goals", "checkin", "watch", "try", "try2", "d0", "d1", "c1", "c2", "call0", "call", "d3", "x", "c6", "c7", "results", "wrap1", "wrap2", "wrap3", "end"];
  var CHAPTER = { start: "start", hook: "hook", goals: "hook", checkin: "checkin", watch: "watch", "try": "try", try2: "try", d0: "do", d1: "do", c1: "do", c2: "do", call0: "do", call: "do", d3: "do", x: "transfer", c6: "transfer", c7: "transfer", results: "results", wrap1: "wrap", wrap2: "wrap", wrap3: "wrap", end: "wrap" };
  var FIRST = { hook: "hook", checkin: "checkin", watch: "watch", "try": "try", test: "try2", "do": "d0", transfer: "x", results: "results", wrap: "wrap1" };
  var HASH = { try2: "test" };   /* screens with their own deep link */
  var SCORED = { d0: 1, d1: 1, c1: 1, c2: 1, call0: 1, call: 1, d3: 1, x: 1, c6: 1, c7: 1, results: 1 };
  var RENDER = {};

  function nextOf(id) { var i = ORDER.indexOf(id); return ORDER[Math.min(i + 1, ORDER.length - 1)]; }
  function hashOf(id) { return HASH[id] || CHAPTER[id]; }

  function teardown() {
    if (activeFilm) { activeFilm.destroy(); activeFilm = null; }
    if (activeCoach) { activeCoach.destroy(); activeCoach = null; }
    cleanup.forEach(function (f) { try { f(); } catch (e) {} }); cleanup = [];
    openModals.slice().forEach(function (m) { m.close(true); });   /* leaving a screen never strands a dialog */
    if (heldFocus) { heldFocus(); heldFocus = null; }
    Speaker.stop();
  }

  /* opts.practice: a check id (or "review") when the screen opens as a practice copy that never changes the record */
  function go(id, opts) {
    opts = opts || {};
    teardown();
    current = id;
    practice = opts.practice || null;
    if (!practice && isAnsweredScreen(id)) practice = "again";   /* going back to an answered check opens a practice copy */
    var ch = CHAPTER[id];
    document.body.className = "learn screen-" + id + (SCORED[id] ? " mode-do" : "") + (practice ? " is-practice" : "");
    topbar.classList.remove("is-faded");
    renderTracker(); renderCalendar(id === "d3" && !practice && dealDone() ? "fill" : (S.calendarFilled ? "full" : "empty"));
    $("#tracker").hidden = !SCORED[id];
    $("#cal").hidden = !(CHAPTER[id] === "do");
    U.clear(stage);
    if (practice) stage.appendChild(el("p.practice-banner", { role: "note" }, C.learn.results.practiceBanner));
    RENDER[id](opts);
    if (ch !== "start") {
      try { history.replaceState(null, "", "#" + hashOf(id)); } catch (e) {}
      U.store.update(function (s) { s.chapter = ch; if (!practice) s.screen = id; });   /* exact resume (round 2, E8) */
      U.scorm.location(id);
    }
    if (!opts.noFocus) {
      var h = stage.querySelector("h1, h2");
      if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
      window.scrollTo(0, 0);
    }
  }
  function isAnsweredScreen(id) {
    if (CH[id] && CH[id].type !== "call" && S.checks[id] && S.checks[id].status) return true;
    if (id === "call" && S.call && S.call.ended && S.call.phase === "done") return true;
    return false;
  }
  function dealDone() { var o = callOutcomeNow(); return o.ended && o.deal; }
  function callOutcomeNow() { var c = S.call || {}; return E.callOutcome(c.c3, c.c4, c.c5); }

  function screen(cls, label) {
    var s = el("section.scr." + cls, { "aria-label": label || null });
    stage.appendChild(s);
    return s;
  }
  function primary(text, onClick, attrs) {
    var b = el("button.btn.btn-primary", Object.assign({ type: "button", onclick: onClick }, attrs || {}), text);
    return b;
  }
  function ready(btn) { btn.classList.remove("is-ready"); void btn.offsetWidth; btn.classList.add("is-ready"); }
  function foot() { return el("p.learn-foot", C.label); }

  /* ------------------------------------------------------------------ */
  /* Audio                                                              */
  /* ------------------------------------------------------------------ */
  function primeAudio() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        actx = actx || new AC();
        if (actx.state === "suspended") actx.resume();
        var b = actx.createBuffer(1, 1, 22050), src = actx.createBufferSource();
        src.buffer = b; src.connect(actx.destination); src.start(0);
      }
    } catch (e) {}
    audioPrimed = true;
    setTimeout(function () { if (actx && actx.state !== "running") showBlocked(true); }, 400);
  }
  function showBlocked(on) {
    var b = $("#sound-blocked");
    b.hidden = !on;
  }
  function estimate(text) { var w = text.split(/\s+/).length; return Math.max(1600, w * 400); } /* 150 words a minute */
  function lineDur(id, text) { var d = U.audioDur(id); return d ? d * 1000 : estimate(text); }

  /* Pausable timer */
  function PTimer(ms, cb) {
    var start, left = ms, h = null, done = false;
    this.resume = function () { if (done || h) return; start = Date.now(); h = setTimeout(function () { done = true; h = null; cb(); }, Math.max(0, left)); };
    this.pause = function () { if (!h) return; clearTimeout(h); h = null; left -= Date.now() - start; };
    this.cancel = function () { if (h) clearTimeout(h); h = null; done = true; };
    this.resume();
  }

  /* One voice at a time. Never touches playbackRate. */
  var Speaker = {
    a: null, t: null,
    say: function (id, opts) {
      opts = opts || {};
      Speaker.stop();
      var line = C.lines[id];
      if (!opts.silent && U.hasAudio(id)) {
        var a = new Audio("assets/audio/" + id + ".mp3");
        a.muted = !!S.prefs.muted;
        Speaker.a = a;
        a.addEventListener("ended", function () { if (Speaker.a === a) { Speaker.a = null; opts.onend && opts.onend(); } });
        var p = a.play();
        if (p && p.catch) p.catch(function (err) {
          if (Speaker.a !== a) return;
          if (err && err.name === "NotAllowedError") showBlocked(true);
          Speaker.a = null;
          Speaker.t = new PTimer(estimate(line.text), function () { Speaker.t = null; opts.onend && opts.onend(); });
        });
        return a;
      }
      Speaker.t = new PTimer(opts.silent ? Math.min(estimate(line.text), 2500) : estimate(line.text), function () { Speaker.t = null; opts.onend && opts.onend(); });
      return null;
    },
    pause: function () { if (Speaker.a) Speaker.a.pause(); if (Speaker.t) Speaker.t.pause(); },
    resume: function () { if (Speaker.a) { var p = Speaker.a.play(); if (p && p.catch) p.catch(function () {}); } if (Speaker.t) Speaker.t.resume(); },
    stop: function () { if (Speaker.a) { Speaker.a.pause(); Speaker.a = null; } if (Speaker.t) { Speaker.t.cancel(); Speaker.t = null; } },
    mute: function (m) { if (Speaker.a) Speaker.a.muted = m; }
  };

  /* ------------------------------------------------------------------ */
  /* Icons (inline SVG, decorative)                                     */
  /* ------------------------------------------------------------------ */
  var ICON = {
    play: "M8 5v14l11-7z", pause: "M7 5h4v14H7zM13 5h4v14h-4z", prev: "M6 6h2v12H6zM9.5 12L18 6v12z", next: "M16 6h2v12h-2zM6 6l8.5 6L6 18z",
    replay: "M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z", cc: "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm3 9.5c.6.6 1.3.9 2.2.9 1 0 1.8-.4 2.3-1l-1-.8c-.3.3-.7.5-1.2.5-.9 0-1.5-.7-1.5-1.7s.6-1.7 1.5-1.7c.5 0 .9.2 1.2.5l1-.8c-.5-.6-1.3-1-2.3-1-1.7 0-2.9 1.3-2.9 3 0 .8.3 1.5.7 2.1zm6 0c.6.6 1.3.9 2.2.9 1 0 1.8-.4 2.3-1l-1-.8c-.3.3-.7.5-1.2.5-.9 0-1.5-.7-1.5-1.7s.6-1.7 1.5-1.7c.5 0 .9.2 1.2.5l1-.8c-.5-.6-1.3-1-2.3-1-1.7 0-2.9 1.3-2.9 3 0 .8.3 1.5.7 2.1z",
    vol: "M4 9h4l5-4v14l-5-4H4zM16 8.5a5 5 0 0 1 0 7l-1.4-1.4a3 3 0 0 0 0-4.2z", mute: "M4 9h4l5-4v14l-5-4H4zM16.3 9.3l1.4-1.4L20 10.2l2.3-2.3 1.4 1.4-2.3 2.3 2.3 2.3-1.4 1.4-2.3-2.3-2.3 2.3-1.4-1.4 2.3-2.3z",
    text: "M5 4h14v2H5zM5 9h14v2H5zM5 14h10v2H5zM5 19h8v2H5z", ring: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12zm0 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"
  };
  function ico(name) {
    var ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "ico"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
    var p = document.createElementNS(ns, "path"); p.setAttribute("d", ICON[name]); p.setAttribute("fill", "currentColor"); s.appendChild(p);
    return s;
  }

  /* ------------------------------------------------------------------ */
  /* Modal: true modal, background inert, focus trapped                 */
  /* ------------------------------------------------------------------ */
  var openModals = [];
  function Modal(opts) {
    var back = el("div.modal-back"), box = el("div.modal" + (opts.cls ? "." + opts.cls : ""), { role: "dialog", "aria-modal": "true", "aria-labelledby": opts.labelledby, tabindex: "-1" });
    box.appendChild(opts.content);
    back.appendChild(box);
    var others = Array.prototype.slice.call(document.body.children).filter(function (n) { return n !== back && n.tagName !== "SCRIPT" && n.id !== "sr-polite" && n.id !== "sr-assert"; });
    var prevFocus = document.activeElement;
    others.forEach(function (n) { n.setAttribute("inert", ""); n.classList.add("is-under-modal"); });
    document.body.appendChild(back);
    document.body.classList.add("has-modal");
    function key(e) {
      if (e.key === "Escape") { e.preventDefault(); if (opts.dismissible) api.close(); return; }
      if (e.key !== "Tab") return;
      var f = $$("button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex='-1'])", box).filter(function (n) { return n.offsetParent !== null; });
      if (!f.length) { e.preventDefault(); return; }
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === box)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    document.addEventListener("keydown", key, true);
    var api = {
      box: box,
      close: function (silent) {
        if (openModals.indexOf(api) < 0) return;
        openModals.splice(openModals.indexOf(api), 1);
        document.removeEventListener("keydown", key, true);
        others.forEach(function (n) { n.removeAttribute("inert"); n.classList.remove("is-under-modal"); });
        back.remove(); document.body.classList.remove("has-modal");
        if (silent) return;
        if (opts.onClose) opts.onClose();
        else if (prevFocus && prevFocus.focus) prevFocus.focus();
      }
    };
    openModals.push(api);
    if (opts.dismissible) back.addEventListener("click", function (e) { if (e.target === back) api.close(); });
    setTimeout(function () { var t = opts.focus ? $(opts.focus, box) : box; (t || box).focus(); }, 30);
    return api;
  }

  /* ------------------------------------------------------------------ */
  /* Film player: paintings, motion, captions, real player bar          */
  /* ------------------------------------------------------------------ */
  var seenIntro = {};
  function introFor(who) { var c = C.cast[who]; return c; }

  function Film(host, shots, opts) {
    opts = opts || {};
    var self = this;
    var i = 0, playing = false, phase = "idle", timer = null, anim = null, introTimer = null, audio = null, destroyed = false, lineStart = 0, lineLen = 1, raf = null;
    var layerA = el("div.layer.is-on"), layerB = el("div.layer"), shownImg = null;
    var overlay = el("div.ov", { "aria-hidden": "false" }), intro = el("div.intro", { hidden: true });
    var pic = el("div.film-pic" + (opts.split ? ".is-split" : ""), layerA, layerB);
    var stageBox = el("div.film-stage", pic, overlay, intro);
    var who = el("span.cap-who"), txt = el("span.cap-text");
    var cap = el("p.cap", who, txt);
    var capBar = el("div.cap-bar", cap);
    var bPlay = el("button.pb.pb-play", { type: "button", "aria-label": L.player.pause }, ico("pause"));
    var bPrev = el("button.pb", { type: "button", "aria-label": L.player.prev }, ico("prev"));
    var bRep = el("button.pb", { type: "button", "aria-label": L.player.replay }, ico("replay"));
    var bNext = el("button.pb", { type: "button", "aria-label": L.player.next }, ico("next"));
    var ticks = el("div.seek-ticks"), fill = el("div.seek-fill"), sub = el("div.seek-sub");
    var seek = el("div.seek", { role: "slider", tabindex: "0", "aria-label": L.player.line, "aria-valuemin": "1", "aria-valuemax": String(shots.length) }, el("div.seek-track", fill, sub, ticks));
    var bCC = el("button.pb", { type: "button", "aria-pressed": S.prefs.captions ? "true" : "false", "aria-label": L.player.captions }, ico("cc"));
    var bMute = el("button.pb.pb-mute", { type: "button", "aria-pressed": S.prefs.muted ? "true" : "false", "aria-label": L.player.mute }, ico(S.prefs.muted ? "mute" : "vol"));
    var bTx = el("button.pb.pb-text", { type: "button" }, ico("text"), el("span", L.player.transcript));
    var next = el("button.btn.btn-quiet.film-next", { type: "button" }, opts.nextText || L.words.cont);
    var bar = el("div.player.on-dark", { role: "group", "aria-label": L.player.group }, el("div.pb-left", bPrev, bRep, bPlay, bNext), seek, el("div.pb-right", bCC, bMute, bTx), next);
    var film = el("div.film" + (opts.split ? ".split" : ""), { "data-shots": shots.length });
    var main = el("div.film-main", stageBox, capBar, bar);
    film.appendChild(main);
    if (opts.side) film.appendChild(el("div.film-side", opts.side));
    host.appendChild(film);
    this.el = film; this.next = next;

    function renderTicks() {
      U.clear(ticks);
      shots.forEach(function (s, k) { ticks.appendChild(el("span.tick" + (k <= i ? ".is-past" : ""), { style: "left:" + (shots.length === 1 ? 0 : (k / (shots.length - 1)) * 100) + "%" })); });
    }
    function textOf(s) { return s.line ? C.lines[s.line].text : s.text; }
    function whoOf(s) { return s.line ? C.lines[s.line].who : s.who; }
    function updateSeek() {
      var n = shots.length;
      seek.setAttribute("aria-valuemax", String(n));
      seek.setAttribute("aria-valuenow", String(i + 1));
      seek.setAttribute("aria-valuetext", "Line " + (i + 1) + " of " + n + ": " + C.cast[whoOf(shots[i])].first);
      fill.style.width = (n === 1 ? 100 : (i / (n - 1)) * 100) + "%";
      $$(".tick", ticks).forEach(function (t, k) { t.classList.toggle("is-past", k <= i); });
    }
    function setPlayBtn() {
      U.clear(bPlay); bPlay.appendChild(ico(playing ? "pause" : "play"));
      bPlay.setAttribute("aria-label", playing ? L.player.pause : L.player.play);
      film.classList.toggle("is-paused", !playing);
      if (opts.fadeTop !== false) topbar.classList.toggle("is-faded", playing);
    }
    function showPicture(name) {
      if (name === shownImg) return;
      var off = layerA.classList.contains("is-on") ? layerB : layerA, on = off === layerA ? layerB : layerA;
      U.clear(off); off.appendChild(U.pic(name, { cls: "pic", sizes: opts.split ? "(min-width: 960px) 62vw, 100vw" : "100vw" }));
      off.setAttribute("data-img", name);
      if (shownImg === null) { off.classList.add("no-fade"); }
      off.classList.add("is-on"); on.classList.remove("is-on");
      setTimeout(function () { off.classList.remove("no-fade"); }, 50);
      shownImg = name;
      pic.setAttribute("data-img", name);
    }
    function activeEl() { var l = layerA.classList.contains("is-on") ? layerA : layerB; return l.firstChild; }
    function tf(a) { return "scale(" + a[0] + ") translate(" + a[1] + "%, " + a[2] + "%)"; }
    function startMotion(s, dur) {
      if (anim) { try { anim.cancel(); } catch (e) {} anim = null; }
      var t = activeEl(); if (!t || !t.animate) return;
      if (U.reduced()) { t.style.transform = ""; return; }
      var from = s.from || [1, 0, 0], to = s.to || [1.05, 0, 0];
      anim = t.animate([{ transform: tf(from) }, { transform: tf(to) }], { duration: Math.max(8000, Math.min(14000, dur)), easing: "ease-in-out", fill: "forwards" });
      if (!playing) anim.pause();
    }
    function showOverlay(s) {
      U.clear(overlay);
      overlay.className = "ov" + (C.overlaySide && C.overlaySide[s.img] ? " ov-" + C.overlaySide[s.img] : "");
      var o = s.overlay; overlay.hidden = !o; if (!o) return;
      if (o.hours) {
        var parts = { shoot: C.numbers.leah.hours.shoot, driving: C.numbers.leah.hours.driving, editing: C.numbers.leah.hours.editing, admin: C.numbers.leah.hours.admin };
        var total = o.hours.reduce(function (t, k) { return t + parts[k]; }, 0);
        var segs = el("div.hbar");
        ["shoot", "driving", "editing", "admin"].forEach(function (k) {
          var on = o.hours.indexOf(k) >= 0;
          segs.appendChild(el("span.hseg.h-" + k + (on ? ".is-on" : ""), { style: "flex-grow:" + parts[k] }));
        });
        var newest = o.hours[o.hours.length - 1];
        var legend = el("ul.ov-legend");
        o.hours.forEach(function (k) { legend.appendChild(el("li" + (k === newest ? ".is-new" : ""), el("span.sw.h-" + k, { "aria-hidden": "true" }), L.watch.parts[k] + " " + parts[k])); });
        overlay.appendChild(el("div.ov-card.ov-hours", el("p.ov-k", L.watch.hoursLabel), el("p.ov-v", String(total)), segs, legend));
      }
      if (o.chips) {
        var list = el("ul.ov-chips");
        o.chips.forEach(function (c, k) { list.appendChild(el("li.ov-chip", { style: "animation-delay:" + (0.6 + k * 1.8) + "s" }, c)); });
        overlay.appendChild(el("div.ov-card.ov-chipcard", list));
      }
      if (o.big) overlay.appendChild(el("div.ov-card.ov-big", el("p", o.big)));
    }
    function showIntro(s) {
      intro.hidden = true; if (introTimer) { introTimer.cancel(); introTimer = null; }
      if (!s.intro || seenIntro[s.intro]) return;
      seenIntro[s.intro] = true;
      var c = C.cast[s.intro];
      U.clear(intro);
      intro.className = "intro intro-" + ((C.introSide && C.introSide[s.img]) || "right");
      intro.appendChild(U.pic(c.face, { cls: "intro-face", alt: "" }));
      intro.appendChild(el("div.intro-text", el("p.intro-name", c.name), el("p", c.intro)));
      intro.hidden = false;
    }
    function setCaption(s) {
      var w = whoOf(s);
      who.textContent = (s.whoLabel || C.cast[w].first) + ": ";
      txt.textContent = textOf(s);
      capBar.classList.toggle("is-off", !S.prefs.captions);
      capBar.setAttribute("data-who", w);
    }
    function clearTimers() {
      if (timer) { timer.cancel(); timer = null; }
      if (audio) { audio.pause(); audio = null; }
      if (raf) { cancelAnimationFrame(raf); raf = null; }
    }
    function progress() {
      if (destroyed) return;
      var p = 0;
      if (audio && audio.duration) p = audio.currentTime / audio.duration;
      else if (phase === "line") p = Math.min(1, (Date.now() - lineStart) / lineLen);
      else if (phase === "beat" || phase === "done") p = 1;
      var n = shots.length;
      if (n > 1) { var left = i / (n - 1) * 100; sub.style.left = left + "%"; sub.style.width = Math.max(0, Math.min(100 - left, p / (n - 1) * 100)) + "%"; }
      else { sub.style.left = "0%"; sub.style.width = (p * 100) + "%"; }
      raf = requestAnimationFrame(progress);
    }
    function speak(s) {
      var id = s.line, text = textOf(s);
      phase = "line"; lineStart = Date.now(); lineLen = id ? lineDur(id, text) : estimate(text);
      if (id && U.hasAudio(id)) {
        var a = new Audio("assets/audio/" + id + ".mp3"); audio = a; a.muted = !!S.prefs.muted;
        a.addEventListener("ended", function () { if (audio === a) { audio = null; afterLine(); } });
        var p = a.play();
        if (p && p.catch) p.catch(function (err) {
          if (audio !== a) return;
          if (err && err.name === "NotAllowedError") showBlocked(true);
          audio = null; timer = new PTimer(estimate(text), afterLine);
        });
      } else {
        timer = new PTimer(lineLen, afterLine);
      }
      if (!raf) progress();
    }
    function afterLine() {
      if (destroyed) return;
      if (opts.holdAfter && opts.holdAfter(i, self)) { phase = "held"; playing = false; setPlayBtn(); tone(false); if (anim) anim.pause(); return; }
      if (i + 1 >= shots.length) { phase = "done"; finish(); return; }
      phase = "beat";
      var beat = whoOf(shots[i + 1]) !== whoOf(shots[i]) ? 1000 : 750;
      timer = new PTimer(beat, function () { timer = null; startLine(i + 1); });
    }
    function startLine(k) {
      clearTimers();
      i = Math.max(0, Math.min(shots.length - 1, k));
      var s = shots[i];
      showPicture(s.img);
      var d = (s.line ? lineDur(s.line, textOf(s)) : estimate(textOf(s))) + 900;
      startMotion(s, d);
      showOverlay(s); if (opts.decorateOverlay) opts.decorateOverlay(s, overlay, self); showIntro(s); setCaption(s); updateSeek();
      if (playing) speak(s); else { phase = "ready"; }
      if (opts.onLine) opts.onLine(i, s);
    }
    function tone(on) {
      if (!U.hasAudio("roomtone")) return;
      if (!Film.tone) { Film.tone = new Audio("assets/audio/roomtone.mp3"); Film.tone.loop = true; Film.tone.volume = 0.1; }
      Film.tone.muted = !!S.prefs.muted;
      if (on) { var p = Film.tone.play(); if (p && p.catch) p.catch(function () {}); } else Film.tone.pause();
    }
    this.tone = tone;
    function finish() {
      playing = false; setPlayBtn(); topbar.classList.remove("is-faded"); tone(false);
      if (opts.onEnd) opts.onEnd(self);
    }
    this.promote = function () { next.classList.remove("btn-quiet"); next.classList.add("btn-primary"); ready(next); };
    this.demote = function () { next.classList.add("btn-quiet"); next.classList.remove("btn-primary", "is-ready"); };
    this.play = function () {
      if (destroyed) return;
      if (!audioPrimed) primeAudio();
      if (phase === "done") { playing = true; setPlayBtn(); tone(true); startLine(0); return; }
      if (phase === "held") { playing = true; setPlayBtn(); tone(true); startLine(Math.min(i + 1, shots.length - 1)); return; }
      playing = true; setPlayBtn(); tone(true);
      if (anim) anim.play();
      if (phase === "ready" || phase === "idle") speak(shots[i]);
      else { if (audio) { var p = audio.play(); if (p && p.catch) p.catch(function () {}); } if (timer) timer.resume(); }
      if (introTimer) introTimer.resume();
    };
    this.pause = function () {
      playing = false; setPlayBtn(); tone(false);
      if (audio) audio.pause(); if (timer) timer.pause(); if (anim) anim.pause(); if (introTimer) introTimer.pause();
    };
    this.toggle = function () { if (playing) self.pause(); else self.play(); };
    this.isPlaying = function () { return playing; };
    this.goto = function (k) { startLine(k); };
    this.index = function () { return i; };
    this.extend = function (more) { shots = shots.concat(more); renderTicks(); updateSeek(); };
    this.playFrom = function (k) { playing = true; setPlayBtn(); tone(true); startLine(k); };
    this.stopAll = function () { clearTimers(); playing = false; phase = "done"; if (anim) anim.pause(); setPlayBtn(); tone(false); topbar.classList.remove("is-faded"); };
    this.destroy = function () { destroyed = true; clearTimers(); tone(false); if (anim) try { anim.cancel(); } catch (e) {} topbar.classList.remove("is-faded"); };

    bPlay.addEventListener("click", self.toggle);
    bPrev.addEventListener("click", function () { startLine(i - 1); });
    bNext.addEventListener("click", function () { if (i + 1 < shots.length) startLine(i + 1); else { clearTimers(); phase = "done"; finish(); } });
    bRep.addEventListener("click", function () { startLine(i); });
    seek.addEventListener("keydown", function (e) {
      var k = e.key, to = null;
      if (k === "ArrowRight" || k === "ArrowUp") to = i + 1; else if (k === "ArrowLeft" || k === "ArrowDown") to = i - 1;
      else if (k === "Home") to = 0; else if (k === "End") to = shots.length - 1;
      else if (k === " " || k === "Spacebar") { e.preventDefault(); self.toggle(); return; }
      if (to !== null) { e.preventDefault(); if (to >= 0 && to < shots.length) startLine(to); }
    });
    seek.addEventListener("click", function (e) {
      var r = seek.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
      startLine(Math.round(x * (shots.length - 1)));
    });
    film.addEventListener("keydown", function (e) {
      if ((e.key === " " || e.key === "Spacebar") && !/^(BUTTON|INPUT|TEXTAREA|A|SELECT)$/.test(e.target.tagName) && e.target !== seek) { e.preventDefault(); self.toggle(); }
    });
    bCC.addEventListener("click", function () {
      S.prefs.captions = !S.prefs.captions; U.store.save();
      bCC.setAttribute("aria-pressed", S.prefs.captions ? "true" : "false");
      capBar.classList.toggle("is-off", !S.prefs.captions);
    });
    bMute.addEventListener("click", function () {
      S.prefs.muted = !S.prefs.muted; U.store.save();
      bMute.setAttribute("aria-pressed", S.prefs.muted ? "true" : "false"); U.clear(bMute); bMute.appendChild(ico(S.prefs.muted ? "mute" : "vol"));
      if (audio) audio.muted = S.prefs.muted; Speaker.mute(S.prefs.muted); if (Film.tone) Film.tone.muted = S.prefs.muted;
    });
    bTx.addEventListener("click", function () {
      var was = playing; self.pause();
      var list = el("ol.tx-list");
      shots.forEach(function (s) { list.appendChild(el("li", el("strong", C.cast[whoOf(s)].first + ": "), textOf(s))); });
      var m; var closeB = el("button.btn.btn-quiet", { type: "button", onclick: function () { m.close(); } }, L.words.close);
      m = Modal({ labelledby: "tx-h", dismissible: true, cls: "tx", content: el("div", el("h2#tx-h", "Transcript: " + (opts.title || "")), list, el("div.btn-row", closeB)),
        onClose: function () { bTx.focus(); if (was) self.play(); } });
    });
    next.addEventListener("click", function () { if (opts.onNext) opts.onNext(self); });

    renderTicks();
    startLine(0);
    if (opts.autoplay !== false && audioPrimed) self.play(); else { playing = false; setPlayBtn(); }
  }

  /* ------------------------------------------------------------------ */
  /* Coach / voice note: Dana's face + one line at a time               */
  /* ------------------------------------------------------------------ */
  function VoiceNote(lineId, opts) {
    opts = opts || {};
    var l = C.lines[lineId], c = C.cast[l.who];
    var replay = el("button.pb.pb-small", { type: "button", "aria-label": "Play " + c.first + "'s line again" }, ico("replay"));
    var box = el("div.voice-note", U.pic(c.face, { cls: "vn-face", alt: "" }), el("div.vn-body", el("p.vn-who", c.name), el("p.vn-text", l.text)), replay);
    replay.addEventListener("click", function () { Speaker.say(lineId, { onend: opts.onend }); });
    if (opts.autoplay !== false && audioPrimed) setTimeout(function () { if (box.isConnected) Speaker.say(lineId, { onend: opts.onend }); }, 350);
    return box;
  }

  /* ------------------------------------------------------------------ */
  /* Tracker + calendar                                                 */
  /* ------------------------------------------------------------------ */
  function mark(id) { var c = S.checks[id]; return c && c.status ? c.status : "empty"; }
  function markText(id) {
    var m = mark(id), D = L.do;
    if (m === "notreached" && CH[id].notReached) return CH[id].notReached;
    return D.marks[m];
  }
  function nowCheck() {
    if (practice && CH[practice]) return practice;
    if (current === "call") { var t = (S.call && S.call.turn) || "c3"; return CH[t] ? t : null; }
    return CH[current] ? current : null;
  }
  function renderTracker() {
    var t = $("#tracker"); U.clear(t);
    var D = L.do, done = 0, list = el("ol.pips"), now = nowCheck();
    for (var k = 1; k <= 7; k++) {
      var id = "c" + k, m = mark(id); if (m !== "empty") done++;
      list.appendChild(el("li.pip.pip-" + m + (now === id ? ".is-now" : ""), { title: D.trackerLabel + " " + k + ": " + markText(id) },
        el("span.pip-ico", { "aria-hidden": "true" }, D.icons[m] || String(k)), el("span.sr-only", "Check " + k + ": " + D.marks[m])));
    }
    var att = (S.attempt || 1) > 1 ? U.fmt(D.attempt, { n: S.attempt }) : null;
    t.appendChild(el("span.pips-label", { "aria-hidden": "true" }, D.trackerLabel + " " + done + "/7", att ? el("span.pips-att", att) : null));
    t.appendChild(list);
    t.setAttribute("aria-label", D.trackerLabel + ": " + done + " of 7 done" + (att ? ". " + att : ""));
  }
  function renderCalendar(state) {
    var c = $("#cal"); U.clear(c);
    var sch = C.numbers.college.schedule, n = 0;
    var row = el("div.cal-row");
    sch.forEach(function (m) {
      var dots = el("span.cal-dots");
      for (var j = 0; j < m[1]; j++) { n++; dots.appendChild(el("span.cal-dot" + (state === "full" ? ".is-on" : ""), { style: state === "fill" ? "animation-delay:" + (n * 0.22) + "s" : null })); }
      row.appendChild(el("span.cal-m", el("span.cal-name", m[0]), dots));
    });
    c.appendChild(el("span.cal-label", { "aria-hidden": "true" }, L.do.calendarLabel));
    c.appendChild(row);
    c.classList.toggle("is-filling", state === "fill");
    c.setAttribute("role", "img");
    c.setAttribute("aria-label", L.do.calendarLabel + ": " + (state === "empty" ? "0" : "10") + " of 10 events done");
  }

  /* ------------------------------------------------------------------ */
  /* Recording checks: each check is answered once (round 2)            */
  /* ------------------------------------------------------------------ */
  function isPractice(id) { return !!practice || (S.checks[id] && S.checks[id].status); }
  /* status: "first" | "missed" | "notreached" */
  function record(id, value, status, opts) {
    if (practice) return false;
    if (S.checks[id] && S.checks[id].status) return false;
    S.checks[id] = { status: status, value: value, attempt: S.attempt || 1 };
    if (status === "notreached") U.store.log("skipped", id, { reason: "not reached", attempt: S.attempt || 1 });
    else U.store.log("answered", id, { response: value, success: status === "first", attempt: S.attempt || 1 });
    U.store.save();
    if (!opts || !opts.quiet) renderTracker();
    return true;
  }
  function whatOf(id) { var c = CH[id]; if (c.what) return c.what; var o = C.objectives.list.filter(function (x) { return x.id === c.whatFrom; })[0]; return o ? o.text : ""; }

  /* Hold focus inside one region and make everything else inert (the reply cards in the call, like a dialog, but in place) */
  var heldFocus = null;
  function holdFocus(box) {
    var marked = [];
    var n = box;
    while (n && n !== document.body) {
      var p = n.parentNode;
      if (!p) break;
      Array.prototype.forEach.call(p.children, function (sib) {
        if (sib !== n && sib.tagName !== "SCRIPT" && sib.id !== "sr-polite" && sib.id !== "sr-assert" && !sib.hasAttribute("inert")) { sib.setAttribute("inert", ""); marked.push(sib); }
      });
      n = p;
    }
    function key(e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); return; }   /* the cards can't be dismissed */
      if (e.key !== "Tab") return;
      var f = $$("button:not([disabled]):not([aria-disabled='true']), [href], input:not([disabled])", box).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) { e.preventDefault(); return; }
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || !box.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !box.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    }
    document.addEventListener("keydown", key, true);
    document.body.classList.add("has-hold");
    var release = function () {
      document.removeEventListener("keydown", key, true);
      marked.forEach(function (m) { m.removeAttribute("inert"); });
      document.body.classList.remove("has-hold");
      if (heldFocus === release) heldFocus = null;
    };
    heldFocus = release;
    return release;
  }

  /* ------------------------------------------------------------------ */
  /* Screens                                                            */
  /* ------------------------------------------------------------------ */
  RENDER.start = function (opts) {
    var st = L.start, s = screen("scr-start");
    var target = opts.target;
    var btn = primary(st.button, function () {
      primeAudio();
      U.store.log("attempted", "module", null);
      go(target ? targetFor(target) : "hook");
    });
    s.appendChild(el("div.start-pic", U.pic(st.img, { cls: "pic", sizes: "(min-width: 900px) 55vw, 100vw" })));
    s.appendChild(el("div.start-text",
      el("h1", st.title),
      el("p.start-sub", st.subtitle),
      el("p.start-meta", st.meta),
      target ? el("p.start-target", U.fmt(st.startAt, { chapter: chapterTitle(target) })) : null,
      el("div.btn-row", btn),
      el("p.start-cc", st.captions),
      el("p.start-label", C.label),
      el("p.start-codev", st.coDev)));
  };
  function targetFor(h) { return FIRST[h] || "hook"; }
  function chapterTitle(h) {
    var t = null;
    L.chapters.forEach(function (c) { if (c.id === h) t = c.title; (c.stops || []).forEach(function (sp) { if (HASH[sp.screen] === h) t = sp.title; }); });
    return t || h;
  }

  function filmScreen(id, conf, nextId, extra) {
    var s = screen("scr-film", conf.title);
    s.appendChild(el("h1.sr-only", conf.title));
    activeFilm = new Film(s, conf.shots, Object.assign({ title: conf.title,
      onEnd: function (f) { f.promote(); },
      onNext: function () { practice ? go("results") : go(nextId); } }, extra || {}));
    if (practice) activeFilm.next.textContent = C.learn.results.backToResults;
  }
  RENDER.hook = function () { filmScreen("hook", L.hook, "goals"); };

  /* Watch: one prediction question after W2 (not scored, not sent anywhere) */
  RENDER.watch = function () {
    var G = L.watch.guess, asked = false;
    filmScreen("watch", L.watch, "try", {
      holdAfter: function (i, film) {
        var sh = L.watch.shots[i];
        if (!sh || sh.id !== G.after || asked) return false;
        asked = true; askGuess(film, i);
        return true;
      },
      decorateOverlay: function (sh, overlay, film) {
        if (sh.id !== G.chipAt || !S.guess) return;
        var card = $(".ov-hours", overlay); if (!card) return;
        var delay = Math.max(0, (lineDur(sh.line, C.lines[sh.line].text) - 2200) / 1000);
        card.appendChild(el("p.ov-guess", { style: "animation-delay:" + delay + "s" }, U.fmt(G.chip, { choice: S.guess })));
      }
    });
    function askGuess(film, i) {
      var list = el("div.guess-opts", { role: "group", "aria-labelledby": "gs-q" });
      var then = el("p.guess-then", { hidden: true, "aria-live": "polite" });
      var cont = primary(G.go, function () { m.close(); film.playFrom(i + 1); setTimeout(function () { var p = $(".pb-play", stage); if (p) p.focus(); }, 60); }, { hidden: true });
      G.options.forEach(function (o) {
        var b = el("button.btn.btn-outline.guess-opt", { type: "button", "aria-pressed": "false" }, o);
        b.addEventListener("click", function () {
          if (!then.hidden) return;
          $$(".guess-opt", list).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); x.setAttribute("aria-disabled", "true"); });
          U.store.update(function (st) { st.guess = o; });   /* stays in this browser; not logged, not sent */
          then.textContent = G.then; then.hidden = false; cont.hidden = false; ready(cont); cont.focus();
        });
        list.appendChild(b);
      });
      var m = Modal({ labelledby: "gs-h", dismissible: false, cls: "modal-guess", focus: ".guess-opt",
        content: el("div", el("p.eyebrow#gs-h", G.heading), el("h2#gs-q.guess-q", G.q), list, then, el("div.btn-row", cont)), onClose: function () {} });
    }
  };

  RENDER.goals = function () {
    var s = screen("scr-text");
    var b = primary(L.words.cont, function () { go("checkin"); });
    s.appendChild(el("div.text-card", el("h1", L.goals.heading), el("p.big", L.goals.text), el("div.btn-row", b)));
    s.appendChild(foot());
    setTimeout(function () { ready(b); }, 900);
  };

  function scaleGroup(name, q, idx, value, onChange) {
    var fs = el("fieldset.scale"), lg = el("legend", el("span.q-n", (idx + 1) + ". "), q);
    fs.appendChild(lg);
    var row = el("div.scale-row");
    L.checkin.scale.forEach(function (v, k) {
      var id = name + "-" + v;
      var inp = el("input", { type: "radio", name: name, id: id, value: v });
      if (String(value) === v) inp.checked = true;
      inp.addEventListener("change", function () { onChange(idx, +v); });
      row.appendChild(el("span.scale-opt", inp, el("label", { "for": id }, el("span.scale-num", v), k === 0 ? el("span.scale-end", L.checkin.low) : (k === 4 ? el("span.scale-end", L.checkin.high) : null))));
    });
    fs.appendChild(row);   /* the 1 and 5 buttons carry "Not yet" and "Very sure"; no separate legend line */
    return fs;
  }

  RENDER.checkin = function () {
    var s = screen("scr-text");
    var card = el("div.text-card.wide");
    card.appendChild(el("h1", L.checkin.heading));
    card.appendChild(el("p", L.checkin.intro));
    L.checkin.questions.forEach(function (q, k) {
      card.appendChild(scaleGroup("ci" + k, q, k, S.checkin.before[k], function (idx, v) {
        U.store.update(function (st) { st.checkin.before[idx] = v; });
        U.store.log("answered", "checkin-before-q" + (idx + 1), { response: v });
      }));
    });
    var ta = el("textarea#ci-now", { rows: "3" }); ta.value = S.checkin.now || "";
    ta.addEventListener("input", function () { U.store.update(function (st) { st.checkin.now = ta.value; }); });
    card.appendChild(el("div.field", el("label", { "for": "ci-now" }, L.checkin.openLabel, " ", el("span.muted", L.checkin.optional + " " + L.checkin.openNote)), ta));
    var b = primary(L.words.cont, function () { go("watch"); });
    card.appendChild(el("div.btn-row", b));
    s.appendChild(card); s.appendChild(foot());
  };

  /* ---------------- Price Builder (Try: one step at a time; Do: all rows open, no floor) ---------------- */
  var GROUPS_TRY = ["time", "pay", "costs", "margin", "price"], GROUPS_DO = ["time", "pay", "costs"];
  function Builder(host, mode, opt) {
    opt = opt || {};
    var self = this, B = C.builder, T = L.try;
    var isDo = mode === "do";
    var inputs = {}, rows = {}, marks = {}, oks = {}, groups = {}, bodies = {}, sums = {};
    var root = el("div.builder" + (isDo ? ".is-do" : ".is-steps"), { role: "group", "aria-labelledby": "b-h" });
    root.appendChild(el("div.b-head", el("h2#b-h", B.title), el("p.b-step", { "aria-live": "polite" })));
    var body = el("div.b-body");
    root.appendChild(body);
    (isDo ? GROUPS_DO : GROUPS_TRY).forEach(function (g) {
      sums[g] = el("span.b-sum");
      bodies[g] = el("div.b-gbody");
      groups[g] = el("div.b-group" + (isDo ? ".is-open" : ".is-future"), { "data-group": g },
        el("h3.b-gh", el("span.b-gt", B.groups[g]), sums[g], el("span.b-tick", { "aria-hidden": "true" }, "✓")), bodies[g]);
      body.appendChild(groups[g]);
    });
    function slot(id) { oks[id] = el("span.b-ok"); return el("span.b-slot", el("span.turn", { "aria-hidden": "true" }, T.yourTurn), oks[id]); }
    B.rows.forEach(function (r) {
      var label = isDo && r.doLabel ? r.doLabel : r.label;
      var inp = el("input.b-in", { id: "b-" + r.id, type: "text", inputmode: "decimal", autocomplete: "off", spellcheck: "false", "data-id": r.id });
      var mk = el("span.b-mark", { "aria-live": "polite" });
      var row = el("div.b-row", { "data-id": r.id }, el("label.b-label", { "for": "b-" + r.id }, label), el("span.b-pre", { "aria-hidden": "true" }, r.unit === "$" ? "$" : ""), inp, slot(r.id), mk);
      bodies[r.group].appendChild(row);
      inputs[r.id] = inp; rows[r.id] = row; marks[r.id] = mk;
      inp.addEventListener("input", function () { row.classList.remove("is-wrong"); mk.textContent = ""; inp.removeAttribute("aria-invalid"); recalc(); if (opt.onInput) opt.onInput(r.id); });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter" && opt.onEnter) { e.preventDefault(); opt.onEnter(r.id); } });
    });
    /* computed lines */
    function calcRow(key, label) { return el("div.b-calc", { "data-calc": key }, el("span.b-clabel", label), el("output.b-out", { id: "o-" + key }, "–")); }
    bodies.time.appendChild(calcRow("hours", B.totals.hours));
    bodies.pay.appendChild(calcRow("pay", B.totals.pay));
    bodies.costs.appendChild(calcRow("overhead", B.totals.overhead));
    bodies.costs.appendChild(calcRow("cost", B.totals.cost));
    var cFloor = calcRow("floor", B.totals.floor), priceIn = null, market = null, roundLine = null;
    if (!isDo) {
      var rg = el("div.b-radios", { role: "radiogroup", "aria-label": B.totals.margin, id: "b-margin" });
      B.margins.forEach(function (m) {
        var id = "m-" + m, inp = el("input", { type: "radio", name: "margin", id: id, value: String(m) });
        inp.addEventListener("change", function () { rows.margin.classList.remove("is-wrong"); marks.margin.textContent = ""; recalc(); if (opt.onInput) opt.onInput("margin"); });
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter" && opt.onEnter) { e.preventDefault(); opt.onEnter("margin"); } });
        rg.appendChild(el("span.b-radio", inp, el("label", { "for": id }, m + "%")));
      });
      rows.margin = el("div.b-row.b-row-radio", { "data-id": "margin" }, el("span.b-label", { "aria-hidden": "true" }, B.totals.margin), rg, slot("margin"), marks.margin = el("span.b-mark", { "aria-live": "polite" }));
      bodies.margin.appendChild(rows.margin);
      bodies.margin.appendChild(el("div.b-calc", el("span.b-clabel", B.totals.fee), el("output.b-out", B.feeText)));
      bodies.margin.appendChild(cFloor);
      bodies.margin.appendChild(calcRow("suggested", B.totals.suggested));
      roundLine = el("p.b-result", { hidden: true, "aria-live": "polite" });
      bodies.margin.appendChild(roundLine);
      priceIn = el("input.b-in", { id: "b-price", type: "text", inputmode: "decimal", autocomplete: "off", "data-id": "price" });
      rows.price = el("div.b-row", { "data-id": "price" }, el("label.b-label", { "for": "b-price" }, B.totals.priceLabel), el("span.b-pre", { "aria-hidden": "true" }, "$"), priceIn, slot("price"), marks.price = el("span.b-mark", { "aria-live": "polite" }));
      inputs.price = priceIn;
      priceIn.addEventListener("input", function () { drawMarket(); if (opt.onInput) opt.onInput("price"); });
      priceIn.addEventListener("keydown", function (e) { if (e.key === "Enter" && opt.onEnter) { e.preventDefault(); opt.onEnter("price"); } });
      bodies.price.appendChild(rows.price);
      market = el("div.market", { role: "img" });
      bodies.price.appendChild(el("p.market-label", B.totals.market + ": " + E.money(B.marketBand[0]) + " to " + E.money(B.marketBand[1])));
      bodies.price.appendChild(market);
    } else {
      cFloor.hidden = true;   /* the scored builder stops before the floor; revealed after the answer */
      bodies.costs.appendChild(cFloor);
    }

    function vals() { var v = {}; Object.keys(inputs).forEach(function (k) { v[k] = inputs[k].value; }); if (!isDo) { var r = $("input[name=margin]:checked", root); v.margin = r ? r.value : ""; } return v; }
    function recalc() {
      var v = vals(), f = {};
      ["editing", "driving", "admin", "rate", "gas", "gear", "software", "phone", "margin"].forEach(function (k) { f[k] = v[k]; });
      f.shoot = isDo ? C.numbers.college.hours.event : C.numbers.leah.hours.shoot;
      var r = E.compute(f);
      $("#o-hours", root).textContent = String(r.hours);
      $("#o-pay", root).textContent = isNaN(r.pay) ? "–" : E.money(r.pay, r.pay % 1 !== 0);
      var anyCost = ["gear", "software", "phone"].some(function (k) { return !isNaN(E.num(v[k])); });
      $("#o-overhead", root).textContent = anyCost ? E.money(r.overhead) : "–";
      var costReady = !isNaN(r.pay) && ["gas", "gear", "software", "phone"].every(function (k) { return !isNaN(E.num(v[k])); });
      $("#o-cost", root).textContent = costReady ? E.money(r.cost, r.cost % 1 !== 0) : "–";
      if (!isDo) {
        $("#o-floor", root).textContent = costReady ? E.money(r.floorExact, true) : "–";
        $("#o-suggested", root).textContent = (costReady && v.margin !== "") ? B.totals.about + " " + E.money(r.suggestedAbout) + " (" + E.money(r.suggestedExact, true) + ")" : "–";
      }
      self.result = r; self.costReady = costReady;
      drawMarket();
    }
    /* Market bar (step 5 only): its Floor and Suggested markers are the values the learner just produced */
    function drawMarket() {
      if (!market) return;
      U.clear(market);
      var r = self.result || {}, lo = 150, hi = 400, pct = function (x) { return Math.max(0, Math.min(100, (x - lo) / (hi - lo) * 100)); };
      var p = E.num(priceIn.value), band = B.marketBand, desc = [B.totals.market + " " + E.money(band[0]) + " to " + E.money(band[1]) + "."];
      market.appendChild(el("div.mk-track", el("div.mk-band", { style: "left:" + pct(band[0]) + "%;width:" + (pct(band[1]) - pct(band[0])) + "%" })));
      if (self.costReady && !isNaN(r.floorUp5)) { market.appendChild(el("div.mk-mark.mk-floor", { style: "left:" + pct(r.floorUp5) + "%" }, el("span", B.markers.floor + " " + E.money(r.floorUp5)))); desc.push(B.markers.floor + " " + E.money(r.floorUp5) + "."); }
      if (self.costReady && !isNaN(r.suggestedAbout)) { market.appendChild(el("div.mk-mark.mk-sug", { style: "left:" + pct(r.suggestedAbout) + "%" }, el("span", B.markers.suggested + " " + E.money(r.suggestedAbout)))); desc.push(B.markers.suggested + " " + E.money(r.suggestedAbout) + "."); }
      if (!isNaN(p)) { market.appendChild(el("div.mk-mark.mk-you", { style: "left:" + pct(p) + "%" }, el("span", B.totals.priceLabel.replace(" ($)", "") + " " + E.money(p)))); desc.push("Your price " + E.money(p) + "."); }
      market.setAttribute("aria-label", desc.join(" "));
    }
    this.inputs = inputs; this.rows = rows; this.marks = marks; this.root = root; this.vals = vals; this.recalc = recalc; this.groups = groups; this.bodies = bodies;
    this.enable = function (ids) {
      Object.keys(inputs).forEach(function (k) { var on = ids.indexOf(k) >= 0; inputs[k].disabled = !on; rows[k].classList.toggle("is-active", on); });
      if (!isDo) { $$("input[name=margin]", root).forEach(function (r) { r.disabled = ids.indexOf("margin") < 0; }); rows.margin.classList.toggle("is-active", ids.indexOf("margin") >= 0); }
    };
    /* Try: steps before k are collapsed to one line, step k is open, later steps show only their titles */
    this.showStep = function (k) {
      GROUPS_TRY.forEach(function (g, gi) {
        var n = groups[g]; if (!n) return;
        n.classList.toggle("is-done", gi < k); n.classList.toggle("is-current", gi === k); n.classList.toggle("is-future", gi > k);
      });
    };
    this.summarise = function (g, text) { sums[g].textContent = text; groups[g].setAttribute("aria-label", text); };
    this.setRound = function (t) { if (roundLine) { roundLine.textContent = t; roundLine.hidden = !t; } };
    this.revealFloor = function (text) { cFloor.hidden = false; $("#o-floor", root).textContent = text; };
    this.setStepText = function (t) { $(".b-step", root).textContent = t; };
    this.flag = function (id, msg) { var r = rows[id]; r.classList.add("is-wrong"); r.classList.remove("is-ok"); oks[id].textContent = ""; marks[id].textContent = msg; if (inputs[id]) inputs[id].setAttribute("aria-invalid", "true"); };
    this.ok = function (id, txt) { var r = rows[id]; r.classList.remove("is-wrong"); r.classList.add("is-ok"); marks[id].textContent = ""; oks[id].textContent = txt || "✓"; if (inputs[id]) inputs[id].removeAttribute("aria-invalid"); };
    this.setVal = function (id, v) { if (id === "margin") { var r = $("#m-" + v, root); if (r) r.checked = true; } else inputs[id].value = String(v); recalc(); };
    this.lock = function (ids) { ids.forEach(function (id) { if (id === "margin") $$("input[name=margin]", root).forEach(function (r) { r.disabled = true; }); else { inputs[id].disabled = true; inputs[id].setAttribute("aria-disabled", "true"); } rows[id].classList.add("is-done"); rows[id].classList.remove("is-active"); }); };
    host.appendChild(root);
    recalc();
  }

  /* Ring: exactly one control and, in Try, the matching note line. Cleared on the next step. */
  function clearRings() { $$(".is-ringed").forEach(function (n) { n.classList.remove("is-ringed"); }); }
  function ring(nodes) { clearRings(); nodes.forEach(function (n) { if (n) { n.classList.add("is-ringed"); } }); var f = nodes[0]; if (f && f.scrollIntoView) f.scrollIntoView({ block: "center", behavior: U.reduced() ? "auto" : "smooth" }); }

  function notesCard() {
    var N = L.notes, list = el("ul.notes-list");
    N.lines.forEach(function (l) { list.appendChild(el("li", { "data-note": l.id }, l.text)); });
    return el("section.notes", { "aria-labelledby": "notes-h" }, el("h2#notes-h", N.heading), list);
  }

  /* Phone: one field at a time (v1.1) */
  var narrowMQ = window.matchMedia("(max-width: 719.98px)");

  /* Dana's coach card (Try parts 1 and 2) */
  function CoachCard(opts) {
    var T = L.try;
    var coachText = el("p.coach-text", { "aria-live": "polite" }), coachWho = el("p.coach-who"), coachFace = el("div.coach-face");
    var voiceBtn = el("button.switch", { type: "button", role: "switch", "aria-checked": S.prefs.voice ? "true" : "false" }, el("span.switch-track", { "aria-hidden": "true" }, el("span.switch-knob")), el("span", T.voice));
    var replayBtn = el("button.pb.pb-small.pb-light", { type: "button", "aria-label": "Play Dana's line again" }, ico("replay"));
    var tools = el("div.coach-tools", (opts && opts.tools) || [], el("span.coach-gap"), (opts && opts.after) || [], voiceBtn);
    var node = el("section.coach", { "aria-label": "Dana, your coach" }, el("div.coach-top", coachFace, el("div.coach-body", coachWho, coachText), replayBtn), tools);
    voiceBtn.addEventListener("click", function () {
      S.prefs.voice = !S.prefs.voice; U.store.save();
      voiceBtn.setAttribute("aria-checked", S.prefs.voice ? "true" : "false");
      if (!S.prefs.voice) Speaker.stop();
    });
    function setFace(who) { U.clear(coachFace); coachFace.appendChild(U.pic(C.cast[who].face, { cls: "coach-img", alt: "" })); coachWho.textContent = C.cast[who].name; }
    return {
      node: node, text: coachText, setFace: setFace,
      say: function (id, extraText, onend) {
        var l = C.lines[id];
        setFace(l.who);
        coachText.textContent = l.text + (extraText ? " " + extraText : "");
        replayBtn.onclick = function () { Speaker.say(id, { silent: !S.prefs.voice }); };
        Speaker.say(id, { silent: !S.prefs.voice, onend: onend });
      },
      sayText: function (t) { setFace("dana"); coachText.textContent = t; Speaker.stop(); replayBtn.onclick = function () {}; }
    };
  }

  /* Try, part 1: the Price Builder, one step at a time, coached */
  RENDER["try"] = function (opts) {
    var T = L.try, B = C.builder, s = screen("scr-try");
    s.appendChild(el("h1.sr-only", T.title));
    var grid = el("div.try-grid");
    s.appendChild(grid);
    var notes = notesCard();
    var notesWrap = el("div.notes-wrap", notes);
    var helpInd = el("p.help-ind");
    var whereBtn = el("button.btn.btn-quiet", { type: "button" }, ico("ring"), T.showWhere);
    var answerBtn = el("button.btn.btn-quiet", { type: "button", hidden: true }, T.showAnswer);
    var coach = CoachCard({ tools: [whereBtn, answerBtn], after: [helpInd] });
    activeCoach = { destroy: function () {} };
    var bHost = el("div.b-host");
    var action = primary(T.check, onAction);
    var boxNav = el("div.box-nav", { hidden: true });
    var prevBox = el("button.btn.btn-quiet", { type: "button" }, T.prevBox), boxOf = el("span.box-of", { "aria-live": "polite" });
    boxNav.appendChild(prevBox); boxNav.appendChild(boxOf);
    var actions = el("div.b-actions", boxNav, action);
    var notesBtn = el("button.btn.btn-outline.notes-btn", { type: "button", "aria-expanded": "false", "aria-controls": "notes-sheet" }, T.notesButton);
    var sheetClose = el("button.btn.btn-quiet", { type: "button" }, T.notesClose);
    /* Phones: "Leah's notes" sits at the left edge right above the builder, so Dana's "on the left" still holds */
    grid.appendChild(notesWrap); grid.appendChild(el("div.b-col", el("div.notes-dock.above", notesBtn), bHost)); grid.appendChild(coach.node);
    var stepIdx = -1, tries = 0, idle = null, nudged = false, answered5 = false, endPhase = 0, boxI = 0;
    var b = new Builder(bHost, "try", {
      onInput: function () { idleReset(); if (stepIdx === 4 && answered5) { answered5 = false; setAction(T.check); } },
      onEnter: function () { onAction(); }
    });

    function say(id, extra, onend) { coach.say(id, extra, onend); }
    function sayText(t) { coach.sayText(t); }
    function setHelp(level) { helpInd.textContent = T.help + ": " + T.helpLevels[level]; helpInd.setAttribute("data-level", level); }
    function setAction(text, isNext) { action.textContent = text; action.classList.toggle("is-next", !!isNext); if (isNext) ready(action); }
    function step() { return T.steps[stepIdx]; }
    function startStep(k, quiet) {
      stepIdx = k; tries = 0; nudged = false; clearRings(); answerBtn.hidden = true; answered5 = false;
      var st = step();
      b.showStep(k);
      b.enable(st.fields);
      b.bodies[st.group].appendChild(actions);   /* Check sits directly under the active step */
      b.setStepText("Step " + st.n + " of 5");   // ADDED
      setHelp(st.help);
      if (!quiet) say(st.prompt);
      setAction(T.check);
      boxI = 0; layoutBoxes();
      idleReset();
      var first = st.fields[0] === "margin" ? $("#m-0", b.root) : b.inputs[st.fields[0]];
      if (k > 0 && first) setTimeout(function () { first.focus({ preventScroll: true }); keepInView(); }, 60);
      else setTimeout(keepInView, 60);
    }
    function keepInView() {
      var r = action.getBoundingClientRect();
      if (r.bottom > window.innerHeight - 16) window.scrollBy(0, r.bottom - window.innerHeight + 24);
      else if (r.top < 90) window.scrollBy(0, r.top - 110);
    }
    function idleReset() {
      if (idle) clearTimeout(idle);
      if (stepIdx < 0 || stepIdx > 4 || nudged) return;
      idle = setTimeout(function () {
        if (!document.body.contains(coach.node)) return;
        nudged = true;
        var st = step();
        if (st.nudge) say(st.nudge); else sayText(st.nudgeText);
      }, 12000);
    }
    cleanup.push(function () { if (idle) clearTimeout(idle); });

    function activeTarget() {
      var st = step();
      if (!st) return null;
      if (st.fields[0] === "margin") return { field: b.rows.margin, note: null };
      if (st.fields[0] === "price") return { field: b.rows.price, note: null };
      var id = st.fields.filter(function (f) { return E.num(b.inputs[f].value) !== st.answers[f]; })[0] || st.fields[0];
      if (narrowMQ.matches) id = st.fields[boxI] || id;
      return { field: b.rows[id], note: st.notesFor && st.notesFor[id] ? $("[data-note='" + st.notesFor[id] + "']", notes) : null };
    }
    function showWhere(e) {
      var t = activeTarget(); if (!t) return;
      if (t.note && narrowMQ.matches && e) openSheet(true);   /* phone: the notes sheet opens only when asked */
      ring([t.field, t.note]);
      var inp = $("input:not([disabled])", t.field); if (inp) inp.focus({ preventScroll: true });
      idleReset();
    }
    whereBtn.addEventListener("click", showWhere);
    answerBtn.addEventListener("click", function () {
      var st = step();
      Object.keys(st.answers || {}).forEach(function (f) { b.setVal(f, st.answers[f]); b.ok(f, T.shown); b.rows[f].classList.add("is-shown"); });
      answerBtn.hidden = true;
      pass();
    });

    function summaryOf(g) {
      var r = b.result || {};
      if (g === "time") return U.fmt(B.summary.time, { v: r.hours });
      if (g === "pay") return U.fmt(B.summary.pay, { v: E.money(r.pay, r.pay % 1 !== 0) });
      if (g === "costs") return U.fmt(B.summary.costs, { v: E.money(r.cost, r.cost % 1 !== 0) });
      if (g === "margin") return U.fmt(B.summary.margin, { v: E.num(b.vals().margin), f: E.money(r.floorUp5) });
      return "";
    }
    function pass() {
      var st = step();
      clearRings();
      b.lock(st.fields);
      st.fields.forEach(function (f) { if (!b.rows[f].classList.contains("is-shown")) b.ok(f); });
      say(st.ok);
      b.summarise(st.group, summaryOf(st.group));
      if (st.n === 4) { var r = b.result; b.setRound(U.fmt(B.roundLine, { exact: E.money(r.floorExact, true), up: E.money(r.floorUp5) })); }
      setAction(T.next, true);
      if (idle) clearTimeout(idle);
      layoutBoxes(true);
      setTimeout(keepInView, 40);
    }
    function fail(lineOrText, isLine, extra) {
      tries++;
      if (isLine) say(lineOrText, extra); else sayText(lineOrText + (extra ? " " + extra : ""));
      if (tries >= 2) answerBtn.hidden = false;
      var st = step();
      if (st.help === "full") showWhere();   /* full help: ring after a slip */
      idleReset();
    }
    function checkStep() {
      var st = step(), v = b.vals();
      if (st.n === 1) {
        var wrong = st.fields.filter(function (f) { return E.num(v[f]) !== st.answers[f]; });
        if (!wrong.length) return pass();
        st.fields.forEach(function (f) { if (wrong.indexOf(f) >= 0) b.flag(f, T.notYet); else b.ok(f); });
        if (sumOf(v, st.fields) === 0) return fail(st.onlyShoot, true);
        if (E.num(v.admin) === 30) return fail(st.other, false, T.adminMinutes);
        return fail(st.other, false);
      }
      if (st.n === 2) {
        var r = E.num(v.rate);
        if (r === 25) return pass();
        b.flag("rate", T.notYet);
        if (!isNaN(r) && r < 18) return fail(st.low, true);
        return fail(st.other, false);
      }
      if (st.n === 3) {
        var w3 = st.fields.filter(function (f) { return E.num(v[f]) !== st.answers[f]; });
        if (!w3.length) return pass();
        st.fields.forEach(function (f) { if (w3.indexOf(f) >= 0) b.flag(f, T.notYet); else b.ok(f); });
        if (w3.indexOf("gear") >= 0) return fail(st.gearWrong, true);
        if (w3.indexOf("software") >= 0) return fail(st.softwareWrong, false);
        return fail(st.other, false);
      }
      if (st.n === 4) {
        var m = E.num(v.margin);
        if (m === 15) return pass();
        b.flag("margin", T.notYet);
        if (m === 0) return fail(st.zero, true);
        return fail(st.other, false);
      }
      if (st.n === 5) {
        var p = E.num(b.inputs.price.value);
        if (isNaN(p)) { sayText(C.lines.t5.text); return; }
        var band = st.bands.filter(function (bd) { return p >= bd.min && p <= bd.max; })[0];
        clearRings();
        say(band.line);
        b.marks.price.textContent = "";
        b.rows.price.classList.add("is-answered");
        answered5 = true;
        if (idle) clearTimeout(idle);
        U.store.log("answered", "try-price", { response: p, band: E.priceBand(p) });
        setAction(L.words.cont, true);
      }
    }
    function sumOf(v, fs) { return fs.reduce(function (t, f) { var n = E.num(v[f]); return t + (isNaN(n) ? 0 : n); }, 0); }

    function onAction() {
      if (endPhase) { practice ? go("results") : go("try2"); return; }
      if (narrowMQ.matches && stepIdx >= 0 && stepIdx < 5 && !action.classList.contains("is-next") && !answered5) {
        var st = step();
        if (boxI < st.fields.length - 1) { boxI++; layoutBoxes(); var n = st.fields[boxI]; var t = n === "margin" ? $("#m-0", b.root) : b.inputs[n]; if (t) t.focus(); return; }
      }
      if (stepIdx === -1) return;
      if (answered5) { /* end of part 1: Leah, then Dana */
        b.enable([]); clearRings();
        b.summarise("price", U.fmt(B.summary.price, { v: E.money(E.num(b.inputs.price.value)) }));
        endPhase = 1; setAction(practice ? C.learn.results.backToResults : L.words.cont); action.classList.remove("is-next");
        coach.say("t6", null, function () { setTimeout(function () { if (!document.body.contains(coach.node)) return; coach.say("t7", null, function () { ready(action); action.classList.add("is-next"); }); }, 1000); });
        U.store.log("completed", "try", null);
        return;
      }
      if (action.classList.contains("is-next")) { action.classList.remove("is-next"); startStep(stepIdx + 1); return; }
      checkStep();
    }
    function layoutBoxes(done) {
      var narrow = narrowMQ.matches;
      grid.classList.toggle("one-field", narrow);
      var st = step();
      $$(".b-row", b.root).forEach(function (r) { r.classList.remove("is-box"); });
      if (!narrow || !st) { boxNav.hidden = true; return; }
      st.fields.forEach(function (f, k) { if (k === boxI) b.rows[f].classList.add("is-box"); });
      boxNav.hidden = st.fields.length < 2 || !!done;
      prevBox.disabled = boxI === 0;
      boxOf.textContent = U.fmt(T.boxOf, { n: boxI + 1, m: st.fields.length });
      if (!done && !answered5 && boxI < st.fields.length - 1) setAction(T.nextBox); else if (!done && !answered5) setAction(T.check);
    }
    prevBox.addEventListener("click", function () { if (boxI > 0) { boxI--; layoutBoxes(); var n = step().fields[boxI]; var t = n === "margin" ? $("#m-0", b.root) : b.inputs[n]; if (t) t.focus(); } });
    var mqh = function () { layoutBoxes(action.classList.contains("is-next")); if (!narrowMQ.matches) openSheet(false); };
    narrowMQ.addEventListener("change", mqh); cleanup.push(function () { narrowMQ.removeEventListener("change", mqh); });

    /* notes as a pull-up sheet on phones */
    notesWrap.id = "notes-sheet";
    notesWrap.appendChild(el("div.sheet-close", sheetClose));
    function openSheet(on) { notesWrap.classList.toggle("is-open", on); notesBtn.setAttribute("aria-expanded", on ? "true" : "false"); if (on) notesWrap.setAttribute("tabindex", "-1"); }
    notesBtn.addEventListener("click", function () { var on = !notesWrap.classList.contains("is-open"); openSheet(on); if (on) sheetClose.focus(); });
    sheetClose.addEventListener("click", function () { openSheet(false); notesBtn.focus(); });

    /* Fields are usable at once. Dana's t0 plays, then step 1's prompt, unless the learner has already moved on (D16). */
    b.inputs.shoot.value = "2"; b.inputs.shoot.disabled = true; b.rows.shoot.classList.add("is-given"); b.recalc();
    /* Review copy from the results: open at the step that taught the check, earlier steps filled in */
    var startAt = opts && opts.step ? opts.step - 1 : 0;
    for (var k = 0; k < startAt; k++) {
      var stp = T.steps[k];
      stepIdx = k;
      Object.keys(stp.answers || {}).forEach(function (f) { b.setVal(f, stp.answers[f]); });
      b.showStep(k); b.lock(stp.fields); b.summarise(stp.group, summaryOf(stp.group));
      if (stp.n === 4) { var rr = b.result; b.setRound(U.fmt(B.roundLine, { exact: E.money(rr.floorExact, true), up: E.money(rr.floorUp5) })); }
    }
    startStep(startAt, startAt === 0);
    if (startAt === 0) say("t0", null, function () { if (stepIdx === 0 && !tries) say(T.steps[0].prompt); });
  };

  /* Try, part 2: Leah's first test. A message thread with Sam, coached by Dana, not scored. */
  RENDER.try2 = function () {
    var F = L.firstTest, sam = C.cast.sam, s = screen("scr-try2");
    s.appendChild(el("h1.sr-only", F.title));
    var avatar = U.hasImg(sam.face) ? U.pic(sam.face, { cls: "th-face", alt: "" }) : el("span.th-face.th-initial", { "aria-hidden": "true" }, sam.initial);
    var thread = el("ol.thread", { "aria-label": U.fmt(F.threadLabel, { name: sam.name }), "aria-live": "polite" });
    var phone = el("section.phone", { "aria-labelledby": "th-name" },
      el("header.th-head", avatar, el("div", el("p#th-name.th-name", sam.name), el("p.th-sub", sam.intro))),
      thread);
    var pickH = el("h2.pick-h#pick-h", F.pick);
    var opts = el("div.replies", { role: "group", "aria-labelledby": "pick-h" });
    var pickBox = el("div.pick", { hidden: true }, pickH, opts);
    var cont = primary(practice ? C.learn.results.backToResults : L.words.cont, function () { practice ? go("results") : go("d0"); }, { hidden: true });
    var rule = el("p.rule-card", { hidden: true }, F.rule);
    var coach = CoachCard({ after: [] });
    coach.node.appendChild(rule);
    s.appendChild(el("div.try2-grid", phone, coach.node, pickBox, el("div.btn-row.try2-cont", cont)));   /* DOM order = reading order on every width */
    var mi = 0, busy = false, timers = [];
    function later(ms, fn) { var t = new PTimer(ms, fn); timers.push(t); return t; }
    cleanup.push(function () { timers.forEach(function (t) { t.cancel(); }); });
    function bubble(from, text, cls) {
      var li = el("li.msg.msg-" + from + (cls ? "." + cls : ""), el("span.sr-only", (from === "sam" ? sam.first : F.leahLabel) + ": "), el("span.msg-text", text));
      thread.appendChild(li);
      li.scrollIntoView({ block: "nearest", behavior: U.reduced() ? "auto" : "smooth" });
      return li;
    }
    function typing(then) {
      var dots = el("li.msg.msg-sam.msg-typing", el("span.sr-only", F.typing), el("span.dots", { "aria-hidden": "true" }, el("i"), el("i"), el("i")));
      thread.appendChild(dots);
      later(1000, function () { dots.remove(); then(); });
    }
    function showMessage(k) {
      typing(function () { bubble("sam", F.messages[k].sam); showOptions(k, []); });
    }
    function showOptions(k, tried) {
      U.clear(opts);
      F.messages[k].options.forEach(function (o, n) {
        var was = tried.indexOf(n) >= 0;
        var bt = el("button.reply", { type: "button", "aria-disabled": was ? "true" : null }, el("span.reply-text", o.text), was ? el("span.reply-tried", F.tried) : null);
        bt.addEventListener("click", function () { if (busy || was) return; pick(k, n, tried); });
        opts.appendChild(bt);
      });
      pickBox.hidden = false; busy = false;
      var first = $(".reply:not([aria-disabled='true'])", opts);
      if (first && mi > 0 || tried.length) setTimeout(function () { if (first) first.focus({ preventScroll: true }); }, 30);
    }
    function pick(k, n, tried) {
      busy = true;
      var o = F.messages[k].options[n];
      pickBox.hidden = true;
      U.store.log("answered", "first-test-" + (k + 1), { response: n + 1, success: !!o.ok });
      var mine = bubble("leah", o.text);
      typing(function () {
        var theirs = bubble("sam", o.sam);
        if (!o.ok) {
          mine.classList.add("is-tried"); theirs.classList.add("is-tried");
          coach.say(o.dana);
          showOptions(k, tried.concat([n]));
          return;
        }
        if (o.rule) rule.hidden = false;
        coach.say(o.dana, null, function () {
          if (k + 1 < F.messages.length) { mi = k + 1; later(600, function () { showMessage(k + 1); }); }
          else later(700, function () { coach.say(F.end, null, function () { ready(cont); }); cont.hidden = false; cont.focus({ preventScroll: true }); U.store.log("completed", "first-test", null); });
        });
      });
    }
    coach.say(F.intro);
    showMessage(0);
  };

  /* ---------------- Do ---------------- */
  RENDER.d0 = function () {
    var s = screen("scr-text");
    var b = primary(L.words.cont, function () { go("d1"); });
    var att = (S.attempt || 1) > 1 && !practice ? el("p.attempt-note", U.fmt(L.do.attempt, { n: S.attempt })) : null;
    s.appendChild(el("div.text-card", el("h1", L.do.title), att, VoiceNote(L.do.intro, { onend: function () { ready(b); } }), el("div.btn-row", b)));
    s.appendChild(foot());
  };

  function emailCard() {
    var e = L.do.email;
    return el("section.email-card", { "aria-labelledby": "em-h" }, el("h2#em-h", e.heading), el("ul", e.lines.map(function (l) { return el("li", l); })));
  }

  RENDER.d1 = function () {
    var s = screen("scr-film");
    s.appendChild(el("h1.sr-only", L.do.title));
    activeFilm = new Film(s, [{ id: "D1", img: "marc_office", line: "d1", from: [1, 0, 0], to: [1.06, 0, 0], intro: "marc", label: L.do.voicemail }], { title: L.do.voicemail, split: true, side: emailCard(), fadeTop: false, label: L.do.voicemail,
      onEnd: function (f) { f.promote(); }, onNext: function () { practice ? go("results") : go("c1"); } });
  };

  /* Decision screen: scene picture beside the question card, never over a face */
  function checkLabel(id) { var chk = CH[id]; return C.learn.results.checkWord + " " + chk.n + (chk.required ? " · " + C.learn.results.required : ""); }
  function decisionScreen(id, opts) {
    var chk = CH[id];
    var s = screen("scr-decide");
    var side = el("div.decide-side", el("div.decide-pic", U.pic(chk.scene || opts.scene, { cls: "pic", sizes: "(min-width: 900px) 38vw, 100vw" })), opts.aside || null);
    var card = el("div.decide-card");
    card.appendChild(el("p.eyebrow", checkLabel(id)));
    card.appendChild(el("h1.q", chk.q));
    s.appendChild(side); s.appendChild(card);
    return { s: s, card: card };
  }
  function feedbackBox() { return el("div.fb", { "aria-live": "polite" }); }
  function setFb(box, ok, text, extra) {
    U.clear(box);
    box.className = "fb " + (ok ? "fb-ok" : "fb-no");
    box.appendChild(el("p.fb-title", el("span.fb-ico", { "aria-hidden": "true" }, ok ? "✓" : "✗"), ok ? L.do.rightTitle : L.do.missedTitle));
    var title = ok ? L.do.rightTitle : L.do.missedTitle;
    if (text && text.indexOf(title) === 0) text = text.slice(title.length).trim();   /* "Right." is said once, in the title */
    if (text) box.appendChild(el("p", text));
    if (extra) box.appendChild(extra);
  }
  function contButton(nextId) {
    return primary(practice ? C.learn.results.backToResults : L.do.continueText, function () { practice ? go("results") : go(nextId); }, { hidden: true });
  }
  function showCont(cont) { cont.hidden = false; ready(cont); setTimeout(function () { cont.focus({ preventScroll: true }); cont.scrollIntoView({ block: "nearest" }); }, 50); }

  /* Check 1: select all that apply. One Check, no retry. */
  RENDER.c1 = function () {
    var chk = CH.c1;
    var d = decisionScreen("c1", { aside: emailCard() });
    var group = el("div.chips", { role: "group", "aria-labelledby": "c1-q" });
    $(".q", d.card).id = "c1-q";
    var fb = feedbackBox(), resolved = false;
    chk.items.forEach(function (it) {
      var b = el("button.chipbtn", { type: "button", "aria-pressed": "false", "data-item": it.id }, el("span.chip-box", { "aria-hidden": "true" }), el("span", it.text));
      b.addEventListener("click", function () { if (resolved) return; b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true"); });
      group.appendChild(b);
    });
    var checkB = primary(L.do.checkText, check);
    var cont = contButton("c2");
    function picked() { return $$(".chipbtn", group).filter(function (b) { return b.getAttribute("aria-pressed") === "true"; }).map(function (b) { return b.getAttribute("data-item"); }); }
    function check() {
      if (resolved) return;
      var p = picked();
      var missed = chk.items.filter(function (it) { return it.ok && p.indexOf(it.id) < 0; });
      var added = chk.items.filter(function (it) { return !it.ok && p.indexOf(it.id) >= 0; });
      var right = !missed.length && !added.length;
      record("c1", p.join(""), right ? "first" : "missed");
      resolved = true; checkB.hidden = true;
      $$(".chipbtn", group).forEach(function (b) {
        var it = chk.items.filter(function (x) { return x.id === b.getAttribute("data-item"); })[0];
        b.setAttribute("aria-disabled", "true");
        if (missed.indexOf(it) >= 0) b.classList.add("is-missed");
        if (added.indexOf(it) >= 0) b.classList.add("is-added");
      });
      if (right) setFb(fb, true, chk.right);
      else {
        var ex = el("div");
        if (missed.length) ex.appendChild(el("p", el("strong", chk.missed + " "), missed.map(function (m) { return m.text; }).join("; ") + "."));
        if (added.length) ex.appendChild(el("p", el("strong", chk.added + " "), added.map(function (m) { return m.text; }).join("; ") + "."));
        setFb(fb, false, null, ex);
      }
      showCont(cont);
    }
    d.card.appendChild(group); d.card.appendChild(fb);
    d.card.appendChild(el("div.btn-row", checkB, cont));
    d.s.appendChild(foot());
  };

  /* "What you know" for check 2: Marc's email and Leah's own numbers */
  function factsCard() {
    var D = L.do;
    return el("section.facts", { "aria-labelledby": "facts-h" }, el("h2#facts-h", D.factsHeading),
      el("h3", D.fromMarc), el("ul", D.email.lines.map(function (l) { return el("li", l); })),
      el("h3", D.ownNumbers), el("ul", D.ownLines.map(function (l) { return el("li", l); })));
  }

  /* Check 2: the floor for one college event. All rows open, no floor shown, one Check. */
  RENDER.c2 = function () {
    var chk = CH.c2, D = L.do, T = L.try, col = C.numbers.college;
    var s = screen("scr-do-builder");
    var factsWrap = el("div.notes-wrap.facts-wrap#facts-sheet", factsCard());
    var right = el("div.b-col");
    s.appendChild(factsWrap); s.appendChild(right);
    right.appendChild(el("p.eyebrow", checkLabel("c2")));
    right.appendChild(el("h1.q", chk.heading));
    var bHost = el("div.b-host"); right.appendChild(bHost);
    var fields = ["editing", "driving", "admin", "rate", "gas", "gear", "software", "phone"];
    var boxes = fields.concat(["answer"]), boxI = 0, resolved = false;
    var b = new Builder(bHost, "do", { onEnter: function () { onCheck(); } });
    b.inputs.shoot.value = String(col.hours.event); b.inputs.shoot.disabled = true; b.rows.shoot.classList.add("is-given"); b.recalc();
    b.enable(fields);
    $$(".turn", b.root).forEach(function (t) { t.remove(); });
    right.appendChild(el("p.do-note", C.builder.doNote));
    var ansIn = el("input.b-in#c2-answer", { type: "text", inputmode: "decimal", autocomplete: "off" });
    ansIn.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); onCheck(); } });
    var ansRow = el("div.ans-block.is-active", el("label.ans-q", { "for": "c2-answer" }, chk.q), el("div.ans-field", el("span.b-pre", { "aria-hidden": "true" }, "$"), ansIn));
    var fb = feedbackBox();
    var checkB = primary(D.checkText, onCheck);
    var cont = contButton("call0");
    var boxNav = el("div.box-nav", { hidden: true }), prevBox = el("button.btn.btn-quiet", { type: "button" }, T.prevBox), boxOf = el("span.box-of", { "aria-live": "polite" });
    boxNav.appendChild(prevBox); boxNav.appendChild(boxOf);
    right.appendChild(ansRow); right.appendChild(fb);
    var notesBtn = el("button.btn.btn-outline.notes-btn", { type: "button", "aria-expanded": "false", "aria-controls": "facts-sheet" }, D.factsHeading);
    var actions = el("div.b-actions", el("div.notes-dock.in-bar", notesBtn), boxNav, el("div.btn-row", checkB, cont));
    right.appendChild(actions);
    var sheetClose = el("button.btn.btn-quiet", { type: "button" }, T.notesClose);
    factsWrap.appendChild(el("div.sheet-close", sheetClose));
    function openSheet(on) { factsWrap.classList.toggle("is-open", on); notesBtn.setAttribute("aria-expanded", on ? "true" : "false"); }
    notesBtn.addEventListener("click", function () { var on = !factsWrap.classList.contains("is-open"); openSheet(on); if (on) sheetClose.focus(); });
    sheetClose.addEventListener("click", function () { openSheet(false); notesBtn.focus(); });

    var expect = { editing: col.hours.editing, driving: col.hours.driving, admin: col.hours.admin, rate: col.rate, gas: col.direct.gas, gear: col.overhead.gear, software: col.overhead.software, phone: col.overhead.phone };
    function offLines() { var v = b.vals(); return fields.filter(function (f) { return E.num(v[f]) !== expect[f]; }); }
    function labelOf(f) { return C.builder.rows.filter(function (r) { return r.id === f; })[0].label; }
    function onCheck() {
      if (resolved) return;
      if (narrowMQ.matches && boxI < boxes.length - 1) { boxI++; layout(); var id = boxes[boxI]; (id === "answer" ? ansIn : b.inputs[id]).focus(); return; }
      var a = E.num(ansIn.value);
      var ok = E.check2(a);
      record("c2", isNaN(a) ? ansIn.value : a, ok ? "first" : "missed");
      resolved = true; checkB.hidden = true;
      b.lock(fields); ansIn.disabled = true; boxNav.hidden = true; layout();
      b.revealFloor(chk.floorReveal);
      if (ok) setFb(fb, true, chk.right);
      else {
        var off = offLines();
        off.forEach(function (f) { b.flag(f, T.notYet); });
        if (!off.length) setFb(fb, false, chk.costRight);
        else setFb(fb, false, U.fmt(chk.lineOff, { row: off.map(labelOf).join("; ") }));
      }
      showCont(cont);
    }
    function layout() {
      var narrow = narrowMQ.matches && !resolved;
      s.classList.toggle("one-field", narrow);
      $$(".is-box", s).forEach(function (r) { r.classList.remove("is-box"); });
      boxNav.hidden = !narrow;
      if (!narrow) { checkB.textContent = D.checkText; return; }
      var id = boxes[boxI];
      (id === "answer" ? ansRow : b.rows[id]).classList.add("is-box");
      boxOf.textContent = U.fmt(T.boxOf, { n: boxI + 1, m: boxes.length });
      prevBox.disabled = boxI === 0;
      checkB.textContent = boxI < boxes.length - 1 ? T.nextBox : D.checkText;
    }
    prevBox.addEventListener("click", function () { if (boxI > 0) { boxI--; layout(); var id = boxes[boxI]; (id === "answer" ? ansIn : b.inputs[id]).focus(); } });
    var mqh = function () { layout(); if (!narrowMQ.matches) openSheet(false); };
    narrowMQ.addEventListener("change", mqh); cleanup.push(function () { narrowMQ.removeEventListener("change", mqh); });
    layout();
    s.appendChild(foot());
  };

  /* ---------------- The call with Marc (checks 3, 4 and 5) ---------------- */
  RENDER.call0 = function () {
    var D = L.do, s = screen("scr-text");
    var b = primary(D.callIntro.button, function () { primeAudio(); go("call"); });
    s.appendChild(el("div.text-card.call-intro", el("h1", D.callIntro.heading), el("div.btn-row", b)));
    s.appendChild(foot());
    setTimeout(function () { ready(b); }, 400);
  };

  function callFace(name) { return U.hasImg(name) ? name : "marc_office"; }   /* neutral stand-in until the call paintings land */

  RENDER.call = function () {
    var D = L.do, s = screen("scr-call");
    var practiceCall = !!practice;
    document.documentElement.style.setProperty("--tbh", topbar.offsetHeight + "px");
    /* practice copies run their own call and never touch the record */
    var st = practiceCall ? { c3: null, c4: null, c5: null } : (S.call = S.call || { c3: null, c4: null, c5: null, turn: "open", phase: "open", secs: 0 });
    s.appendChild(el("h1.sr-only", D.callHead));
    var clock = el("span.call-time", { role: "timer", "aria-label": D.callTimer }, "0:00");
    var head = el("div.call-head", el("span.call-dot", { "aria-hidden": "true" }), el("p.call-title", D.callHead), clock);
    var layerA = el("div.layer.is-on"), layerB = el("div.layer"), shown = null;
    var pic = el("div.call-pic", layerA, layerB);
    var who = el("span.cap-who"), txt = el("span.cap-text");
    var capBar = el("div.cap-bar.call-cap" + (S.prefs.captions ? "" : ".is-off"), el("p.cap", who, txt));
    var cards = el("div.call-cards", { hidden: true });
    var result = el("section.call-result", { hidden: true, "aria-live": "polite" });
    var bPlay = el("button.pb.pb-play", { type: "button", "aria-label": L.player.pause }, ico("pause"));
    var bCC = el("button.pb", { type: "button", "aria-pressed": S.prefs.captions ? "true" : "false", "aria-label": L.player.captions }, ico("cc"));
    var bMute = el("button.pb.pb-mute", { type: "button", "aria-pressed": S.prefs.muted ? "true" : "false", "aria-label": L.player.mute }, ico(S.prefs.muted ? "mute" : "vol"));
    var bar = el("div.player.on-dark.call-bar", { role: "group", "aria-label": L.player.group }, el("div.pb-left", bPlay), el("div.pb-right", bCC, bMute));
    var frame = el("div.call", el("div.call-main", head, pic, capBar, cards, bar), result);
    s.appendChild(frame);
    var paused = false, choosing = false, secs = st.secs || 0, timers = [], tick = null, dead = false;
    cleanup.push(function () { dead = true; timers.forEach(function (t) { t.cancel(); }); clearInterval(tick); if (!practiceCall) { S.call && (S.call.secs = secs); U.store.save(); } });
    function fmtT(n) { return Math.floor(n / 60) + ":" + ("0" + (n % 60)).slice(-2); }
    clock.textContent = fmtT(secs);
    tick = setInterval(function () { if (paused || choosing || dead) return; secs++; clock.textContent = fmtT(secs); }, 1000);
    function later(ms, fn) { var t = new PTimer(ms, function () { if (!dead) fn(); }); timers.push(t); if (paused) t.pause(); return t; }
    function show(name, instant) {
      name = callFace(name);
      if (name === shown) return;
      var off = layerA.classList.contains("is-on") ? layerB : layerA, on = off === layerA ? layerB : layerA;
      U.clear(off); off.appendChild(U.pic(name, { cls: "pic", sizes: "(min-width: 960px) 62vw, 100vw" })); fitFace();
      if (instant || shown === null) off.classList.add("no-fade");
      off.classList.add("is-on"); on.classList.remove("is-on");
      setTimeout(function () { off.classList.remove("no-fade"); }, 50);
      shown = name; pic.setAttribute("data-img", name);
    }
    /* Marc's whole head, hair included, stays inside the frame at every size, with air above it. The four paintings
       share one camera position: hair top about 5.5% down, chin about 47%, head centre about 41% across. On phones,
       while the cards are up, the short frame zooms to a face crop. */
    var HAIR = 0.055, CHIN = 0.47, HEADX = 0.41, NW = 1920, NH = 1078;
    function fitFace() {
      var w = pic.clientWidth, h = pic.clientHeight;
      if (!w || !h) return;
      var sc = Math.max(w / NW, h / NH);
      if (narrowMQ.matches) {   /* face crop: the head fills about 80% of a short frame, easing out as the frame grows */
        var band = (CHIN - HAIR) * NH, k = h <= 160 ? 1 : h >= 260 ? 0 : (260 - h) / 100;
        sc = Math.max(sc, k * 0.8 * h / band);
      }
      var W = NW * sc, R = NH * sc;
      var air = Math.max(12, (h - (CHIN - HAIR) * R) / 2);
      var y = Math.min(0, Math.max(h - R, air - HAIR * R));
      var x = Math.min(0, Math.max(w - W, w / 2 - HEADX * W));
      Array.prototype.forEach.call(pic.querySelectorAll(".pic, .ph"), function (im) {
        im.style.width = W + "px"; im.style.height = R + "px"; im.style.left = x + "px"; im.style.top = y + "px";
      });
    }
    if (window.ResizeObserver) { var ro = new ResizeObserver(fitFace); ro.observe(pic); cleanup.push(function () { ro.disconnect(); }); }
    function caption(lineId) {
      var l = C.lines[lineId];
      who.textContent = C.cast[l.who].first + ": "; txt.textContent = l.text;
      capBar.setAttribute("data-who", l.who);
    }
    function speak(lineId, then) { caption(lineId); Speaker.say(lineId, { onend: function () { if (!dead) then(); } }); if (paused) Speaker.pause(); }
    function setPlay() { U.clear(bPlay); bPlay.appendChild(ico(paused ? "play" : "pause")); bPlay.setAttribute("aria-label", paused ? L.player.play : L.player.pause); frame.classList.toggle("is-paused", paused); }
    bPlay.addEventListener("click", function () {
      paused = !paused; setPlay();
      if (paused) { Speaker.pause(); timers.forEach(function (t) { t.pause(); }); }
      else { primeAudio(); Speaker.resume(); timers.forEach(function (t) { t.resume(); }); }
    });
    bCC.addEventListener("click", function () { S.prefs.captions = !S.prefs.captions; U.store.save(); bCC.setAttribute("aria-pressed", S.prefs.captions ? "true" : "false"); capBar.classList.toggle("is-off", !S.prefs.captions); });
    bMute.addEventListener("click", function () { S.prefs.muted = !S.prefs.muted; U.store.save(); bMute.setAttribute("aria-pressed", S.prefs.muted ? "true" : "false"); U.clear(bMute); bMute.appendChild(ico(S.prefs.muted ? "mute" : "vol")); Speaker.mute(S.prefs.muted); });
    function save(phase, turn) { if (practiceCall) return; st.phase = phase; st.turn = turn; st.secs = secs; U.store.save(); }

    /* Cards: four replies in the caption area, under the picture. Inert page, focus held, no Escape. */
    var release = null;
    function ask(turn) {
      var chk = CH[turn];
      choosing = true; save("choose", turn);
      U.clear(cards);
      var list = el("div.cards-grid", { role: "group", "aria-labelledby": "cc-h" });
      chk.options.forEach(function (o) {
        var bt = el("button.call-card", { type: "button", "data-opt": o.id }, el("span.opt-id", { "aria-hidden": "true" }, o.id), el("span.card-text", "“" + o.text + "”"));
        bt.addEventListener("click", function () { choose(turn, o); });
        list.appendChild(bt);
      });
      cards.appendChild(el("div.cards-head", el("h2#cc-h", D.leahSays), el("p.cards-check", checkLabel(turn))));
      cards.appendChild(el("div.cards-scroll", list));
      cards.hidden = false; frame.classList.add("is-choosing");
      renderTracker();
      release = holdFocus(cards);
      setTimeout(function () { var f = $(".call-card", cards); if (f) f.focus({ preventScroll: true }); }, 60);
      setTimeout(function () {   /* once the picture has shrunk to a face crop: scroll only if card A is below the fold */
        var f = $(".call-card", cards); if (!f || document.activeElement !== f) return;
        var r = f.getBoundingClientRect(), tb = Math.max(0, topbar.getBoundingClientRect().bottom), room = pic.getBoundingClientRect().top - tb - 4;
        if (r.bottom > window.innerHeight - 8) window.scrollBy(0, Math.max(0, Math.min(r.bottom - window.innerHeight + 16, room)));   /* never slide Marc under the bar */
      }, 300);
    }
    function choose(turn, o) {
      if (!choosing) return;
      choosing = false;
      wake();
      if (release) { release(); release = null; }
      cards.hidden = true; frame.classList.remove("is-choosing");
      st[turn] = o.id;
      if (!practiceCall) {
        var out = E.callOutcome(st.c3, st.c4, st.c5);
        record(turn, o.id, out.marks[turn], { quiet: true });   /* on record now; the pip fills when the result shows */
        U.store.log("answered", turn + "-call", { response: o.id });
        save("playing", turn);
      }
      bPlay.focus({ preventScroll: true });
      later(250, function () {
        speak(o.line, function () {
          later(450, function () {
            show(o.face);
            later(500, function () { speak(o.reply, function () { later(300, function () { showResult(turn, o); }); }); });
          });
        });
      });
    }
    function showResult(turn, o) {
      var out = E.callOutcome(st.c3, st.c4, st.c5);
      var m = out.marks[turn];
      if (!practiceCall) {
        if (out.marks.c4 === "notreached") record("c4", null, "notreached", { quiet: true });
        if (out.marks.c5 === "notreached") record("c5", null, "notreached", { quiet: true });
        save("result", turn);
      }
      renderTracker();
      var g = E.ledger(out);
      var text = turn === "c5" ? U.fmt(o.result, { hours: out.small ? C.numbers.college.hoursSmall : C.numbers.college.hoursFull }) : o.result;
      U.clear(result);
      var go1 = primary(D.goOn, function () { next(turn); });
      result.appendChild(el("p.eyebrow", checkLabel(turn)));
      result.appendChild(el("p.res-mark.res-" + m, el("span.res-ico", { "aria-hidden": "true" }, D.icons[m]), D.marks[m]));
      result.appendChild(el("p.res-text", text));
      if (turn === "c3" && out.marks.c4 === "notreached") result.appendChild(el("p.res-more", CH.c4.notReached));
      if (turn === "c4" && out.marks.c5 === "notreached") result.appendChild(el("p.res-more", CH.c5.notReached));
      result.appendChild(el("div.btn-row", go1));
      result.hidden = false; frame.classList.add("has-result");
      ready(go1);
      setTimeout(function () { go1.focus({ preventScroll: true }); if (narrowMQ.matches) result.scrollIntoView({ block: "nearest" }); }, 60);
      void g;
    }
    function wake() {   /* a card or "Go on" press is a gesture: sound can start, and a call resumed after a reload plays on */
      if (!audioPrimed) primeAudio();
      if (paused) { paused = false; setPlay(); Speaker.resume(); timers.forEach(function (t) { t.resume(); }); }
    }
    function callInView() {   /* a new turn: if the page was scrolled down to the cards, bring Marc's picture back on screen */
      var tb = topbar.getBoundingClientRect().bottom, m = frame.getBoundingClientRect();
      if (pic.getBoundingClientRect().top < tb) window.scrollBy(0, m.top - Math.max(0, tb) - 6);
    }
    function next(turn) {
      wake();
      result.hidden = true; frame.classList.remove("has-result");
      callInView();
      var n = E.callNext(st.c3, st.c4, st.c5);
      if (n === "end") { if (!practiceCall) { st.ended = true; save("done", "end"); } practiceCall ? go("results") : go("d3"); return; }
      if (n === "c4") { ask("c4"); return; }
      /* terms */
      save("terms", "c5");
      later(300, function () { show("marc_call_neutral"); later(450, function () { speak("m_terms", function () { ask("c5"); }); }); });
    }

    /* Start, or pick up exactly where the call stopped */
    var lastFace = "marc_call_neutral";
    ["c3", "c4", "c5"].forEach(function (t) { if (st[t]) { var o = CH[t].options.filter(function (x) { return x.id === st[t]; })[0]; if (o) lastFace = o.face; } });
    if (!practiceCall && st.phase && st.phase !== "open") {
      var turn = st.turn;
      if (st.phase === "choose") {
        var prevT = turn === "c4" ? "c3" : (turn === "c5" ? (st.c4 ? "c4" : "c3") : null);
        if (turn === "c5") { show("marc_call_neutral", true); caption("m_terms"); }
        else if (prevT) { var po = CH[prevT].options.filter(function (x) { return x.id === st[prevT]; })[0]; show(po.face, true); caption(po.reply); }
        else { show("marc_call_neutral", true); caption("m_open"); }
        ask(turn);
      } else if (st.phase === "terms") { show("marc_call_neutral", true); caption("m_terms"); ask("c5"); }
      else {   /* "playing" or "result": the choice is on record; show its result */
        var t2 = st[turn] ? turn : "c3", o2 = CH[t2].options.filter(function (x) { return x.id === st[t2]; })[0];
        show(o2.face, true); caption(o2.reply); showResult(t2, o2);
      }
    } else {
      show("marc_call_neutral", true);
      who.textContent = ""; txt.textContent = "";
      later(900, function () { speak("m_open", function () { ask("c3"); }); });
    }
    void lastFace;
    if (!audioPrimed) { paused = true; setPlay(); Speaker.pause(); timers.forEach(function (t) { t.pause(); }); }
  };

  /* End of term: the ledger shows what actually happened in the call */
  function ledgerCard(out) {
    var g = E.ledger(out), Lg = L.do.ledger;
    var dl = el("dl.ledger");
    var rows;
    if (!g.deal) rows = [[Lg.events, "0"], [Lg.earned, E.money(0)]];
    else rows = [
      [Lg.events, String(g.events)],
      [Lg.hours, Lg.about + " " + g.hours, g.small ? Lg.small : null],
      [Lg.price, E.money(g.price)],
      [Lg.earned, E.money(g.earned)],
      [Lg.eff, E.money(g.eff, true) + " " + Lg.anHour],
      [Lg.cash, E.money(g.cash), null, g.deposit ? Lg.cashNote : Lg.cashNoteEnd]
    ];
    rows.forEach(function (r) { dl.appendChild(el("div.lg-row", el("dt", r[0], r[2] ? el("span.lg-sub", r[2]) : null, r[3] ? el("span.lg-note", r[3]) : null), el("dd", r[1]))); });
    var node = el("section.ledger-card", { "aria-labelledby": "lg-h" }, el("h2#lg-h", L.do.ledgerHeading), dl, !g.deal ? el("p.lg-line", Lg.noDeal) : null);
    return { g: g, node: node };
  }

  RENDER.d3 = function () {
    var s = screen("scr-film.scr-term");
    s.appendChild(el("h1.sr-only", L.do.ledgerHeading));
    var out = callOutcomeNow();
    var lc = ledgerCard(out);
    var tier = lc.g.tier;
    if (!practice) {
      U.store.update(function (st) { st.calendarFilled = lc.g.deal; st.tier = tier; });
      U.store.log("completed", "end-of-term", { tier: tier, price: lc.g.price, cash: lc.g.cash });
    }
    if (!lc.g.deal) renderCalendar("empty");
    var shot = tier === "none" ? { id: "D3", img: "term_mid", line: "d4none", from: [1, 0, 0], to: [1.06, 0, 0] } : { id: "D3", img: "term_" + tier, line: "d4" + tier, from: [1, 0, 0], to: [1.06, 0, 0] };
    var f3 = activeFilm = new Film(s, [shot], { title: L.do.ledgerHeading, split: true, side: lc.node, fadeTop: false,
      onEnd: function (f) { f.promote(); }, onNext: function () { practice ? go("results") : go("x"); }, autoplay: false });
    setTimeout(function () { if (activeFilm === f3 && audioPrimed) f3.play(); }, U.reduced() ? 300 : 2600);
  };

  /* ---------------- Transfer ---------------- */
  function tylerAside() { var X = L.transfer; return el("section.tyler-card", { "aria-label": X.cardHeading }, el("h2", X.cardHeading), el("ul", X.card.map(function (l) { return el("li", l); }))); }
  RENDER.x = function () {
    var s = screen("scr-film");
    s.appendChild(el("h1.sr-only", L.transfer.title));
    var X = L.transfer;
    var card = el("section.tyler-card", { "aria-labelledby": "ty-h" }, el("h2#ty-h", X.cardHeading), el("ul", X.card.map(function (l) { return el("li", l); })));
    activeFilm = new Film(s, X.shots, { title: X.title, split: true, side: card, fadeTop: false, onEnd: function (f) { f.promote(); }, onNext: function () { go("c6"); } });
  };

  /* Check 6: typed. A small worksheet with no totals, then one answer. */
  RENDER.c6 = function () {
    var chk = CH.c6, D = L.do;
    var d = decisionScreen("c6", { aside: tylerAside() });
    var sheet = el("fieldset.ws", el("legend", chk.sheet));
    var ins = chk.rows.map(function (r, k) {
      var id = "ws-" + k, inp = el("input.b-in", { id: id, type: "text", inputmode: "decimal", autocomplete: "off" });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); var n = ins[k + 1] || ans; n.focus(); } });
      sheet.appendChild(el("div.ws-row", el("label", { "for": id }, r), el("div.ans-field", el("span.b-pre", { "aria-hidden": "true" }, "$"), inp)));
      return inp;
    });
    var ans = el("input.b-in#c6-answer", { type: "text", inputmode: "decimal", autocomplete: "off", "aria-describedby": "c6-q" });
    $(".q", d.card).id = "c6-q";
    ans.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); check(); } });
    var fb = feedbackBox(), resolved = false;
    var checkB = primary(D.checkText, check);
    var cont = contButton("c7");
    function check() {
      if (resolved) return;
      var v = E.num(ans.value), r = E.check6(v);
      record("c6", isNaN(v) ? ans.value : v, r === "right" ? "first" : "missed", null);
      U.store.log("answered", "c6-worksheet", { rows: ins.map(function (i) { return i.value; }) });
      resolved = true; checkB.hidden = true; ins.concat([ans]).forEach(function (i) { i.disabled = true; });
      if (r === "right") setFb(fb, true, chk.right);
      else setFb(fb, false, chk.wrong[r] || chk.other);
      showCont(cont);
    }
    d.card.appendChild(sheet);
    d.card.appendChild(el("div.ans-block.c6-ans", el("label.ans-label", { "for": "c6-answer" }, chk.answerLabel), el("div.ans-field.big", el("span.b-pre", { "aria-hidden": "true" }, "$"), ans)));
    d.card.appendChild(fb);
    d.card.appendChild(el("div.btn-row", checkB, cont));
    d.s.appendChild(foot());
  };

  /* Check 7: options, answered once */
  RENDER.c7 = function () {
    var chk = CH.c7, D = L.do;
    var d = decisionScreen("c7", { aside: tylerAside() });
    var list = el("ul.opts", { role: "list" }), fb = feedbackBox(), resolved = false;
    var cont = contButton("results");
    chk.options.forEach(function (o) {
      var b = el("button.opt", { type: "button", "data-opt": o.id }, el("span.opt-id", { "aria-hidden": "true" }, o.id), el("span.opt-text", o.text), el("span.opt-mark"));
      b.addEventListener("click", function () {
        if (resolved) return;
        resolved = true;
        record("c7", o.id, o.ok ? "first" : "missed");
        $$(".opt", list).forEach(function (x) { x.setAttribute("aria-disabled", "true"); });
        b.classList.add(o.ok ? "is-right" : "is-wrong"); $(".opt-mark", b).textContent = o.ok ? "✓" : "✗";
        setFb(fb, !!o.ok, o.fb);
        showCont(cont);
      });
      list.appendChild(el("li", b));
    });
    d.card.appendChild(list); d.card.appendChild(fb);
    d.card.appendChild(el("div.btn-row", cont));
    d.s.appendChild(foot());
  };

  /* ---------------- Results ---------------- */
  function marksNow() { var m = {}; for (var k = 1; k <= 7; k++) m["c" + k] = mark("c" + k); return m; }
  RENDER.results = function () {
    var R = L.results, D = L.do;
    var s = screen("scr-text");
    var marks = marksNow();
    var pr = E.passRule(marks);
    var allDone = Object.keys(marks).every(function (k) { return marks[k] !== "empty"; });
    var n = S.attempt || 1;
    var card = el("div.text-card.wide");
    card.appendChild(el("h1", R.heading));
    if (n > 1) card.appendChild(el("p.attempt-note", U.fmt(D.attempt, { n: n })));
    card.appendChild(el("p.rule", R.rule));
    card.appendChild(el("p.result", { "class": pr.pass ? "is-pass" : "is-notyet", role: "status" }, pr.pass ? (n > 1 ? U.fmt(R.passOn, { n: n }) : R.pass) : R.fail));
    card.appendChild(el("p.muted", U.fmt(R.firstCount, { n: pr.first })));
    var tbl = el("table.results-table");
    tbl.appendChild(el("caption.sr-only", R.heading));
    tbl.appendChild(el("thead", el("tr", el("th", { scope: "col" }, R.cols[0]), el("th", { scope: "col" }, R.cols[1]), el("th", { scope: "col" }, R.cols[2]), el("th", { scope: "col" }, el("span.sr-only", R.replay)))));
    var tb = el("tbody");
    for (var k = 1; k <= 7; k++) {
      (function (id) {
        var m = marks[id], num = id.slice(1);
        var rp = el("button.btn.btn-quiet", { type: "button", "aria-label": R.replay + " check " + num }, R.replay);
        rp.addEventListener("click", function () { go(replayScreen(id), { practice: id }); });
        var acts = el("div.res-acts", rp);
        if (m === "missed" || m === "notreached") {
          var rv = R.review[id];
          var rb = el("button.btn.btn-quiet.review-link", { type: "button", "aria-label": R.reviewThis + ": " + rv.label + " (check " + num + ")" }, R.reviewThis);
          rb.addEventListener("click", function () { go(rv.screen, { practice: "review", step: rv.step }); });
          acts.appendChild(rb);
        }
        var markTxt = D.marks[m] || D.marks.empty;
        tb.appendChild(el("tr.res-" + m,
          el("th", { scope: "row" }, el("span.res-n", R.checkWord + " " + num), CH[id].required ? el("span.req", R.required) : null),
          el("td", whatOf(id), m === "notreached" ? el("span.res-why", CH[id].notReached) : null),
          el("td", el("span.res-mark", el("span.res-ico", { "aria-hidden": "true" }, D.icons[m] || ""), markTxt)),
          el("td", acts)));
      })("c" + k);
    }
    tbl.appendChild(tb);
    card.appendChild(el("div.table-wrap", tbl));
    var cont = el("button.btn" + (pr.pass || !allDone ? ".btn-primary" : ".btn-quiet"), { type: "button" }, L.words.cont);
    cont.addEventListener("click", function () { go("wrap1"); });
    var row = el("div.btn-row");
    if (allDone && !pr.pass) {
      var retake = primary(R.retake, function () {
        U.store.update(function (st) { E.newAttempt(st); });
        S = U.store.get();
        U.store.log("attempted", "scored-part", { attempt: S.attempt });
        go("d0");
      });
      row.appendChild(retake); setTimeout(function () { ready(retake); }, 800);
    } else setTimeout(function () { ready(cont); }, 800);
    row.appendChild(cont);
    card.appendChild(row);
    s.appendChild(card); s.appendChild(foot());
    if (allDone) {
      U.scorm.result(pr.pass, pr.score);
      if (!S.resultLogged) { U.store.update(function (st) { st.resultLogged = true; st.result = { pass: pr.pass, first: pr.first, attempt: n }; }); U.store.log("completed", "module", { success: pr.pass, score: pr.score, attempt: n }); }
    }
  };
  function replayScreen(id) { return (id === "c3" || id === "c4" || id === "c5") ? "call" : id; }

  /* ---------------- Wrap ---------------- */
  function mentorText() {
    var M = C.mentorCard, c = S.commit;
    return M.offer + " " + (c.offer || "___") + ". " + M.floor + " " + (c.floor ? (/^\$/.test(c.floor) ? c.floor : "$" + c.floor) : "___") + ".\n" + M.three + "\n" + M.items.map(function (t, k) { return (k + 1) + ". " + t; }).join("\n");
  }
  function mentorCard() {
    var M = C.mentorCard;
    var offer = el("span.fill"), floor = el("span.fill");
    function upd() { offer.textContent = S.commit.offer || "___"; floor.textContent = S.commit.floor ? (/^\$/.test(S.commit.floor) ? S.commit.floor : "$" + S.commit.floor) : "___"; }
    upd();
    var copied = el("span.small.muted", { "aria-live": "polite" });
    var copy = el("button.btn.btn-quiet", { type: "button" }, L.wrap.copy), print = el("button.btn.btn-quiet", { type: "button" }, L.wrap.print);
    copy.addEventListener("click", function () {
      var t = mentorText() + "\n" + M.note;
      function ok() { copied.textContent = L.wrap.copied; }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { fallback(t); ok(); }); else { fallback(t); ok(); }
    });
    function fallback(t) { var ta = el("textarea", { style: "position:fixed;left:-9999px" }); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); }
    print.addEventListener("click", function () { document.body.classList.add("print-mentor"); window.print(); setTimeout(function () { document.body.classList.remove("print-mentor"); }, 500); });
    var card = el("section.mentor-card#mentor-card", { "aria-labelledby": "mc-h" },
      el("h2#mc-h", L.wrap.mentorHeading),
      el("p", M.offer + " ", offer, "."), el("p", M.floor + " ", floor, "."),
      el("p", M.three), el("ol", M.items.map(function (t) { return el("li", t); })),
      el("p.small.muted", M.note),
      el("div.btn-row", copy, print, copied));
    card.update = upd;
    return card;
  }

  RENDER.wrap1 = function () {
    var W = L.wrap, s = screen("scr-text");
    var card = el("div.text-card.wide");
    card.appendChild(el("h1", W.heading));
    card.appendChild(VoiceNote(W.z1));
    var offer = el("input#w-offer", { type: "text", autocomplete: "off" }), floor = el("input#w-floor", { type: "text", inputmode: "decimal", autocomplete: "off" });
    offer.value = S.commit.offer || ""; floor.value = S.commit.floor || "";
    var mc = mentorCard();
    offer.addEventListener("input", function () { U.store.update(function (st) { st.commit.offer = offer.value; }); mc.update(); });
    floor.addEventListener("input", function () { U.store.update(function (st) { st.commit.floor = floor.value; }); mc.update(); });
    card.appendChild(el("div.commit",
      el("div.field", el("label", { "for": "w-offer" }, W.offerLabel), offer),
      el("div.field", el("label", { "for": "w-floor" }, W.floorLabel), floor),
      el("p.small.muted", W.storedNote)));
    card.appendChild(el("h2.h3", W.downloadsHeading));   /* "Open": they are pages, not downloads (D16) */
    card.appendChild(el("ul.downloads", W.downloads.map(function (d) {
      return el("li", el("a.dl", { href: d.href, target: "_blank", rel: "noopener" }, el("span.dl-title", d.title), d.text ? el("span.dl-text", d.text) : null, el("span.sr-only", " " + W.newTab)));
    })));
    card.appendChild(mc);
    var b = primary(L.words.cont, function () { U.store.log("answered", "commitment", { offer: !!S.commit.offer, floor: !!S.commit.floor }); go("wrap2"); });
    card.appendChild(el("div.btn-row", b));
    s.appendChild(card); s.appendChild(foot());
  };

  function beforeAfter() {
    var W = L.wrap, box = el("section.ba", { "aria-labelledby": "ba-h" });
    function draw() {
      U.clear(box);
      box.appendChild(el("h2#ba-h.h3", W.beforeAfter));
      L.checkin.questions.forEach(function (q, k) {
        var b = S.checkin.before[k], a = S.checkin.after[k];
        var track = el("div.ba-track", { "aria-hidden": "true" });
        for (var v = 1; v <= 5; v++) track.appendChild(el("span.ba-tick", { style: "left:" + ((v - 1) * 25) + "%" }, el("span", String(v))));
        if (b) track.appendChild(el("span.ba-dot.ba-before", { style: "left:" + ((b - 1) * 25) + "%" }));
        if (a) track.appendChild(el("span.ba-dot.ba-after", { style: "left:" + ((a - 1) * 25) + "%" }));
        if (a && b) track.appendChild(el("span.ba-line", { style: "left:" + ((Math.min(a, b) - 1) * 25) + "%;width:" + (Math.abs(a - b) * 25) + "%" }));
        box.appendChild(el("div.ba-row", el("p.ba-q", (k + 1) + ". " + q), track,
          el("p.ba-text", W.before + ": " + (b || "–") + " · " + W.after + ": " + (a || "–"))));
      });
      box.appendChild(el("p.ba-legend", { "aria-hidden": "true" }, el("span.ba-dot.ba-before.inline"), " " + W.before + "  ", el("span.ba-dot.ba-after.inline"), " " + W.after));
    }
    draw(); box.draw = draw;
    return box;
  }

  RENDER.wrap2 = function () {
    var W = L.wrap, s = screen("scr-text");
    var card = el("div.text-card.wide");
    card.appendChild(el("h1", W.againHeading));
    card.appendChild(el("p", L.checkin.intro));
    var ba = beforeAfter();
    L.checkin.questions.forEach(function (q, k) {
      card.appendChild(scaleGroup("ca" + k, q, k, S.checkin.after[k], function (idx, v) {
        U.store.update(function (st) { st.checkin.after[idx] = v; });
        U.store.log("answered", "checkin-after-q" + (idx + 1), { response: v });
        ba.draw();
      }));
    });
    card.appendChild(ba);
    var b = primary(L.words.cont, function () { go("wrap3"); });
    card.appendChild(el("div.btn-row", b));
    s.appendChild(card); s.appendChild(foot());
  };

  RENDER.wrap3 = function () {
    var W = L.wrap, s = screen("scr-text");
    var card = el("div.text-card.wide");
    card.appendChild(el("h1", W.heading3));
    card.appendChild(VoiceNote(W.z2));
    var ta = el("textarea#w-story", { rows: "4" }); ta.value = S.story || "";
    ta.addEventListener("input", function () { U.store.update(function (st) { st.story = ta.value; }); });
    card.appendChild(el("div.field", el("label", { "for": "w-story" }, W.storyLabel, " ", el("span.muted", L.checkin.optional)), el("p.small.muted#w-story-note", W.storyNote), ta));
    ta.setAttribute("aria-describedby", "w-story-note");
    var b = primary(L.words.cont, function () { U.store.log("completed", "wrap", null); go("end"); });
    card.appendChild(el("div.btn-row", b));
    s.appendChild(card); s.appendChild(foot());
  };

  RENDER.end = function () {
    var W = L.wrap, s = screen("scr-text");
    var card = el("div.text-card");
    card.appendChild(el("h1", W.endHeading));
    card.appendChild(el("h2.h3", W.replayAny));
    card.appendChild(el("ul.replay-links", W.replayLinks.map(function (r) {
      return el("li", el("a", { href: "#" + r[0], onclick: function (e) { e.preventDefault(); go(FIRST[r[0]]); } }, r[1]));
    })));
    var cleared = el("p.small.muted", { "aria-live": "polite" });
    var clear = el("button.btn.btn-quiet", { type: "button" }, W.clear);
    clear.addEventListener("click", function () { U.store.clear(); S = U.store.get(); seenIntro = {}; cleared.textContent = C.home.cleared; renderTracker(); });
    var kit = el("a.btn.btn-primary.kit-link", { href: "index.html" }, W.backToKit);
    card.appendChild(el("div.btn-row", kit, clear));
    card.appendChild(cleared);
    s.appendChild(card); s.appendChild(foot());
  };

  /* ------------------------------------------------------------------ */
  /* Menu (reviewers)                                                   */
  /* ------------------------------------------------------------------ */
  $("#menuBtn").textContent = L.words.menu;
  $("#menuBtn").addEventListener("click", function () {
    var wasPlaying = activeFilm && activeFilm.isPlaying();
    if (wasPlaying) activeFilm.pause();
    Speaker.pause();
    var list = el("ul.menu-list"), m;
    L.chapters.forEach(function (c) {
      var li = el("li", el("button.menu-item", { type: "button", "aria-current": CHAPTER[current] === c.id && !(c.stops || []).some(function (sp) { return sp.screen === current; }) ? "true" : null, onclick: function () {
        m.close(); go(FIRST[c.id]);
      } }, c.title));
      (c.stops || []).forEach(function (sp) {
        li.appendChild(el("button.menu-item.menu-stop", { type: "button", "aria-current": current === sp.screen ? "true" : null, onclick: function () { m.close(); go(sp.screen); } }, sp.title));
      });
      list.appendChild(li);
    });
    var close = el("button.btn.btn-quiet", { type: "button", onclick: function () { m.close(); } }, L.words.close);
    m = Modal({ labelledby: "menu-h", dismissible: true, cls: "modal-menu", content: el("nav", { "aria-labelledby": "menu-h" }, el("h2#menu-h", L.words.menu), list, el("div.btn-row", close), el("p.small.muted", C.label)),
      onClose: function () { $("#menuBtn").focus(); if (wasPlaying && activeFilm) activeFilm.play(); else if (!document.querySelector(".call.is-paused")) Speaker.resume(); } });
  });

  $("#sound-blocked").addEventListener("click", function () {
    primeAudio(); showBlocked(false);
    if (activeFilm) { activeFilm.pause(); activeFilm.goto(activeFilm.index()); activeFilm.play(); }
  });

  /* ------------------------------------------------------------------ */
  /* Boot                                                               */
  /* ------------------------------------------------------------------ */
  $("#sound-blocked").textContent = L.start.blocked;
  U.scorm.init();
  S = U.store.get();
  if (document.body.getAttribute("data-sco") === "1" || U.scorm.active) document.documentElement.classList.add("in-lms");
  /* Exact resume (round 2, E8): a returning learner goes straight back to the screen they left.
     An answered check resumes at the screen after it; a call resumes at the turn that was waiting.
     Sound starts on the first tap or key press. */
  function resumeScreen() {
    var id = S.screen;
    if (!id || !RENDER[id] || id === "start") return null;
    if (CH[id] && S.checks[id] && S.checks[id].status) return nextOf(id) === "call0" && S.call ? "call" : nextOf(id);
    if (id === "call0" && S.call && S.call.phase && S.call.phase !== "open") return "call";
    if (id === "call" && S.call && S.call.phase === "done") return "d3";
    return id;
  }
  function primeOnFirstGesture() {
    function once() { document.removeEventListener("pointerdown", once, true); document.removeEventListener("keydown", once, true); if (!audioPrimed) primeAudio(); }
    document.addEventListener("pointerdown", once, true); document.addEventListener("keydown", once, true);
  }
  function route() {
    var h = (location.hash || "").replace("#", "");
    if (audioPrimed) { if (FIRST[h]) go(FIRST[h]); return; }
    var back = resumeScreen();
    if (back && (!h || CHAPTER[back] === h || HASH[back] === h || CHAPTER[back] === CHAPTER[FIRST[h]])) { primeOnFirstGesture(); go(back); return; }
    go("start", { target: FIRST[h] ? h : null });
  }
  window.addEventListener("hashchange", function () {
    var h = (location.hash || "").replace("#", "");
    if (FIRST[h] && hashOf(current) !== h) { if (audioPrimed) go(FIRST[h]); else go("start", { target: h }); }
  });
  /* test hook (read-only view of state for QA scripts) */
  window.__wsic = { go: function (id, o) { if (!audioPrimed) primeAudio(); go(id, o); }, state: function () { return U.store.get(); }, current: function () { return current; }, film: function () { return activeFilm; }, primed: function () { return audioPrimed; } };
  route();
})();
