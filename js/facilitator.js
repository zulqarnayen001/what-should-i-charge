/* Facilitator guide: Read the guide / Run the session console */
(function () {
  "use strict";
  var C = window.WSIC, U = window.U, el = U.el, $ = U.$, F = C.facilitator, R = F.run;
  U.header("facilitator.html");
  var main = $("#main");
  var wrap = el("div.wrap");
  main.appendChild(wrap);

  var bRead = el("button", { type: "button", "aria-pressed": "true" }, F.modes[0]);
  var bRun = el("button", { type: "button", "aria-pressed": "false" }, F.modes[1]);
  var printB = el("button.btn.btn-quiet.no-print", { type: "button", onclick: function () { window.print(); } }, "Print the guide");   // ADDED
  wrap.appendChild(el("section.page-hero",
    el("p.eyebrow", C.home.doors[1].title),
    el("h1", F.title + ": " + C.title),
    el("ul.facts-row", F.header.slice(0, 3).concat([F.length]).map(function (t) { return el("li", t); })),
    el("p.lede", F.header[3]),
    el("div.fac-head", el("div.seg-ctl", { role: "group", "aria-label": "Mode" }, bRead, bRun), printB)));

  var read = el("div#read"), run = el("div#run", { hidden: true });
  wrap.appendChild(read); wrap.appendChild(run);

  /* ---------------- Read the guide ---------------- */
  read.appendChild(el("div.fac-banner", U.pic("facilitator_desk", { cls: "pic", sizes: "(min-width: 1160px) 1120px, 100vw" })));
  read.appendChild(el("section.section", { "aria-labelledby": "g-h" }, el("h2#g-h", F.goalsHeading),
    el("ol", F.goals.map(function (g) { return el("li", g); }))));
  var glanceRows = F.segments.map(function (s) { return [String(s.n), s.title, String(s.min), s.purpose]; });
  glanceRows.push(["", "Total", "90", ""]);   // ADDED
  read.appendChild(el("section.section", { "aria-labelledby": "gl-h" }, el("h2#gl-h", F.glance),
    U.table([F.cols.n, F.cols.seg, F.cols.min, F.cols.purpose], glanceRows, { stack: true })));

  var segWrap = el("section.section", { "aria-labelledby": "sg-h" }, el("h2#sg-h", "The session, segment by segment"));   // ADDED
  F.segments.forEach(function (s) {
    var card = el("article.seg-card" + (s.slot ? ".is-slot" : ""), { id: "seg-" + s.n, "aria-labelledby": "seg-h-" + s.n });
    card.appendChild(el("h3#seg-h-" + s.n, s.n + ". " + s.title, el("span.seg-min", s.min + " " + R.minutes)));
    if (s.slot) {
      card.appendChild(el("p.slot-title", F.slot.title));
      card.appendChild(el("p", F.slot.text));
      card.appendChild(el("h4", F.slot.notesHeading));
      card.appendChild(el("ul", F.slot.notes.map(function (n) { return el("li", n); })));
      card.appendChild(U.coDevBox());
    } else {
      card.appendChild(el("dl",
        el("dt", F.cols.purpose), el("dd", s.purpose),
        el("dt", F.cols.say), el("dd", s.say),
        el("dt", F.cols.ask), el("dd", s.ask),
        el("dt", F.cols.look), el("dd", s.look),
        el("dt", F.cols.quiet), el("dd", s.quiet)));
    }
    segWrap.appendChild(card);
  });
  read.appendChild(segWrap);

  read.appendChild(el("section.section.print-break", { "aria-labelledby": "ad-h" }, el("h2#ad-h", F.adaptHeading),
    el("div.cards-2", F.adapt.map(function (a) { return el("div.mini-card", el("h3", a.title), el("p", a.text)); }))));
  read.appendChild(el("section.section", { "aria-labelledby": "ax-h" }, el("h2#ax-h", F.a11yHeading),
    el("ul", F.a11y.map(function (a) { return el("li", a); }))));

  var S = U.store.get(); if (!S.fac) S.fac = { materials: [] };
  var mat = el("ul.checklist");
  F.materials.forEach(function (m, k) {
    var id = "mat-" + k, cb = el("input", { type: "checkbox", id: id });
    cb.checked = !!S.fac.materials[k];
    cb.addEventListener("change", function () { U.store.update(function (st) { if (!st.fac) st.fac = { materials: [] }; st.fac.materials[k] = cb.checked; }); });
    mat.appendChild(el("li", el("label", { "for": id }, cb, m)));
  });
  read.appendChild(el("section.section", { "aria-labelledby": "mt-h" }, el("h2#mt-h", F.materialsHeading), mat));

  var quietPrompts = F.segments.filter(function (s) { return !s.slot; }).map(function (s) { return { k: s.n + ". " + s.title, t: s.quiet }; })
    .concat(F.quietExtra.map(function (t) { return { k: "Any segment", t: t }; }));   // "Any segment" ADDED
  read.appendChild(el("section.section.print-break", { "aria-labelledby": "qc-h" }, el("h2#qc-h", F.quietHeading),
    el("div.cards-2", quietPrompts.map(function (q) { return el("div.quiet-card", el("p.qc-k", q.k), el("p", { style: "margin:0" }, q.t)); }))));
  read.appendChild(el("section.section", { "aria-labelledby": "bc-h" }, el("h2#bc-h", F.buyerHeading),
    el("div.cards-3", F.buyers.map(function (b) { return el("div.buyer-card", b); }))));
  read.appendChild(el("section.section", { "aria-labelledby": "ob-h" }, el("h2#ob-h", F.observerHeading),
    el("ul.tick-list", F.observer.map(function (o) { return el("li", o); }))));

  /* ---------------- Run the session ---------------- */
  var segs = F.segments, cur = 0, elapsed = segs.map(function () { return 0; }), running = false, last = 0, tick = null, warned = {};
  var round = { left: 360000, running: false, card: 0, n: 1 };
  var live = el("p.sr-only", { "aria-live": "polite", role: "status" });
  var con = el("section.console", { "aria-label": F.modes[1] });
  run.appendChild(con); run.appendChild(live);

  function mmss(ms) { var s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  var nodes = {};
  function build() {
    U.clear(con);
    var s = segs[cur], planned = s.min * 60000;
    var startB = el("button.btn.btn-primary", { type: "button" }, running ? R.pause : R.start);
    startB.addEventListener("click", toggle);
    var resetB = el("button.btn.btn-outline", { type: "button", onclick: function () { elapsed[cur] = 0; warned[cur] = false; render(); } }, R.reset);
    nodes.v = el("p.timer-v", { "aria-label": "Time left" }, mmss(planned - elapsed[cur]));
    nodes.over = el("p.timer-over", { hidden: true }, el("span", { "aria-hidden": "true" }, "⚠"), el("span.ov-t"));
    nodes.timer = el("div.timer", nodes.v, nodes.over, el("div.timer-btns", startB, resetB));
    nodes.start = startB;
    con.appendChild(el("div.con-top",
      el("div", el("p.con-seg", R.segment + " " + s.n + " " + R.of + " " + segs.length), el("h2.con-title#con-h", { tabindex: "-1" }, s.title), el("p.con-min", s.min + " " + R.minutes + " · " + s.purpose)),
      nodes.timer));
    var body = el("div.con-body");
    var say = el("div.con-say");
    var flipB = el("button.btn.btn-outline", { type: "button", "aria-expanded": "false" }, R.quietBtn);
    if (s.slot) {
      say.appendChild(el("p.k", F.slot.title));
      say.appendChild(el("p", F.slot.text));
      say.appendChild(el("p.k", F.slot.notesHeading));
      say.appendChild(el("ul", F.slot.notes.map(function (n) { return el("li", n); })));
    } else {
      say.appendChild(el("p.k", F.cols.say)); say.appendChild(el("p.say", s.say));
      say.appendChild(el("p.k", F.cols.ask)); say.appendChild(el("p.ask", s.ask));
    }
    body.appendChild(say);
    var side = el("div.con-side");
    if (!s.slot) {
      side.appendChild(el("details", el("summary", R.lookFor), el("p", s.look)));
      var flip = el("div.flip", { hidden: true, id: "flip" }, el("p.qc-k", R.card), el("p", s.quiet), el("button.btn.btn-quiet", { type: "button", onclick: function () { flip.hidden = true; flipB.hidden = false; flipB.setAttribute("aria-expanded", "false"); flipB.focus(); } }, R.back));
      flipB.setAttribute("aria-controls", "flip");
      flipB.addEventListener("click", function () { flip.hidden = false; flipB.hidden = true; flipB.setAttribute("aria-expanded", "true"); flip.querySelector("button").focus(); });
      side.appendChild(flipB); side.appendChild(flip);
    }
    if (s.rounds) {
      nodes.rv = el("p.round-v", mmss(round.left));
      nodes.rcard = el("p.round-card", F.buyers[round.card]);
      nodes.rof = el("p.round-of", R.buyerCard + " " + (round.card + 1) + " " + R.of + " " + F.buyers.length + " · Round " + round.n);   // "Round" ADDED
      nodes.rstart = el("button.btn.btn-outline", { type: "button", onclick: function () { round.running = !round.running; last = Date.now(); render(); } }, round.running ? R.pause : R.start);
      var nextR = el("button.btn.btn-quiet", { type: "button", onclick: function () { round.left = 360000; round.card = (round.card + 1) % F.buyers.length; round.n++; round.running = false; render(); live.textContent = R.buyerCard + " " + (round.card + 1); } }, R.nextRound);
      side.appendChild(el("section.rounds", { "aria-label": R.round }, el("h3", R.round + " (6:00)"), nodes.rv, nodes.rcard, nodes.rof, el("div.btn-row", nodes.rstart, nextR)));
    }
    body.appendChild(side);
    con.appendChild(body);
    var prev = el("button.btn.btn-outline", { type: "button", disabled: cur === 0 ? true : null, onclick: function () { move(-1); } }, "← " + R.prev);
    var next = el("button.btn.btn-outline", { type: "button", disabled: cur === segs.length - 1 ? true : null, onclick: function () { move(1); } }, R.next + " →");
    con.appendChild(el("div.con-nav", prev, next));
    var strip = el("div.strip90", { role: "group", "aria-label": "90 minutes" });
    segs.forEach(function (sg, k) {
      strip.appendChild(el("button" + (k < cur ? ".is-done" : ""), { type: "button", style: "flex:" + sg.min, "aria-current": k === cur ? "step" : null, "aria-label": R.segment + " " + sg.n + ": " + sg.title + ", " + sg.min + " " + R.minutes, title: sg.title, onclick: function () { go(k); } }, sg.n + " " + sg.title));
    });
    con.appendChild(strip);
    nodes.total = el("span");
    con.appendChild(el("div.strip-meta", nodes.total, el("span", "90:00 " + R.planned)));
    con.appendChild(el("p.keys", R.keys));
    render();
  }
  function render() {
    var s = segs[cur], planned = s.min * 60000, left = planned - elapsed[cur];
    nodes.v.textContent = mmss(left);
    nodes.timer.classList.toggle("is-amber", elapsed[cur] >= planned * 0.8);
    nodes.over.hidden = left >= 0;
    if (left < 0) nodes.over.querySelector(".ov-t").textContent = R.over + " " + mmss(-left);
    nodes.start.textContent = running ? R.pause : R.start;
    var tot = elapsed.reduce(function (a, b) { return a + b; }, 0);
    nodes.total.textContent = R.elapsed + " " + mmss(tot);
    if (nodes.rv && s.rounds) { nodes.rv.textContent = mmss(round.left); nodes.rstart.textContent = round.running ? R.pause : R.start; nodes.rcard.textContent = F.buyers[round.card]; nodes.rof.textContent = R.buyerCard + " " + (round.card + 1) + " " + R.of + " " + F.buyers.length + " · Round " + round.n; }
  }
  function loop() {
    var now = Date.now(), d = now - last; last = now;
    if (running) {
      var s = segs[cur], planned = s.min * 60000, before = planned - elapsed[cur];
      elapsed[cur] += d;
      var after = planned - elapsed[cur];
      if (before > 60000 && after <= 60000 && !warned[cur]) { warned[cur] = true; live.textContent = R.oneLeft; }
    }
    if (round.running && segs[cur].rounds) { round.left = Math.max(0, round.left - d); if (!round.left) round.running = false; }
    render();
  }
  function toggle() { running = !running; last = Date.now(); render(); }
  function go(k) { cur = Math.max(0, Math.min(segs.length - 1, k)); round.running = false; build(); var h = $("#con-h"); if (h) h.focus(); try { history.replaceState(null, "", "#run-" + segs[cur].n); } catch (e) {} }
  function move(d) { go(cur + d); }
  /* expose for QA */
  window.__fac = { set: function (ms) { elapsed[cur] = ms; render(); }, tick: loop, state: function () { return { cur: cur, running: running, elapsed: elapsed.slice() }; } };

  document.addEventListener("keydown", function (e) {
    if (run.hidden) return;
    var t = e.target.tagName;
    if (/^(INPUT|TEXTAREA|SELECT|SUMMARY)$/.test(t)) return;
    if ((e.key === " " || e.key === "Spacebar") && t !== "BUTTON" && t !== "A") { e.preventDefault(); toggle(); }
    else if (e.key === "ArrowRight" && t !== "BUTTON") { e.preventDefault(); move(1); }
    else if (e.key === "ArrowLeft" && t !== "BUTTON") { e.preventDefault(); move(-1); }
    else if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && t === "BUTTON" && !e.target.closest(".strip90")) { e.preventDefault(); move(e.key === "ArrowRight" ? 1 : -1); }
  });

  function mode(m, seg) {
    var isRun = m === "run";
    bRead.setAttribute("aria-pressed", isRun ? "false" : "true"); bRun.setAttribute("aria-pressed", isRun ? "true" : "false");
    read.hidden = isRun; run.hidden = !isRun;
    if (isRun) {
      if (seg) cur = Math.max(0, Math.min(segs.length - 1, seg - 1));
      build();
      if (!tick) { last = Date.now(); tick = setInterval(loop, 250); }
      try { history.replaceState(null, "", "#run-" + segs[cur].n); } catch (e) {}
    } else if (/^#run/.test(location.hash)) {
      try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}   /* the guide has no hash of its own, so it opens at the top (D8) */
    }
  }
  bRead.addEventListener("click", function () { mode("read"); });
  bRun.addEventListener("click", function () { mode("run"); var h = $("#con-h"); if (h) h.focus({ preventScroll: true }); var c = $(".console"); if (c) c.scrollIntoView({ block: "start" }); });   /* the console comes to the top of the view (D8) */
  function fromHash() {
    var h = location.hash.replace("#", ""), m = h.match(/^run(?:-(\d))?$/);
    if (m) mode("run", m[1] ? +m[1] : 1); else mode("read");
    if (/^seg-\d$/.test(h)) { var t = document.getElementById(h); if (t) t.scrollIntoView(); }
  }
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  fromHash();
  if (!location.hash) window.scrollTo(0, 0);
  window.addEventListener("hashchange", fromHash);   /* a bookmarked or typed #run-5 works on the open page too */
  U.footer();
})();
