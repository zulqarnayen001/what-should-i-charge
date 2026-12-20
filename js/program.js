/* Program team page: evaluation plan, illustrative pilot (with "You"), revision log, review record, platform fit, module record */
(function () {
  "use strict";
  var C = window.WSIC, E = window.WSICEngine, U = window.U, el = U.el, $ = U.$, $$ = U.$$, P = C.program;
  U.header("program.html");
  var S = U.store.get();
  var main = $("#main"), wrap = el("div.wrap");
  main.appendChild(wrap);
  var showAll = el("button.btn.btn-quiet.show-all", { type: "button" }, P.showAll);
  wrap.appendChild(el("section.page-hero", showAll, el("p.eyebrow", C.home.doors[2].title), el("h1", P.title), el("p.lede", C.home.doors[2].text)));

  var ids = ["evaluation", "pilot", "changes", "review", "platform", "record"];
  var secs = [];
  function section(k, content) {
    var s = el("section.prog-sec", { id: ids[k], "aria-labelledby": ids[k] + "-h", hidden: k > 0 ? true : null });
    s.appendChild(el("h2#" + ids[k] + "-h", { tabindex: "-1" }, (k + 1) + ". " + P.sections[k]));
    content.forEach(function (c) { s.appendChild(c); });
    if (k < ids.length - 1) {
      var b = el("button.btn.btn-primary", { type: "button" }, P.continueText);
      b.addEventListener("click", function () { reveal(k + 1, true); b.parentNode.hidden = true; });
      s.appendChild(el("div.next-row.no-print", b));
    }
    wrap.appendChild(s); secs.push(s);
    return s;
  }
  function reveal(k, focus) {
    for (var i = 0; i <= k; i++) { secs[i].hidden = false; if (i < k) { var nr = secs[i].querySelector(".next-row"); if (nr) nr.hidden = true; } }
    if (focus) { var h = $("#" + ids[k] + "-h"); h.focus({ preventScroll: true }); h.scrollIntoView({ behavior: U.reduced() ? "auto" : "smooth", block: "start" }); }
  }
  showAll.addEventListener("click", function () { reveal(ids.length - 1, false); showAll.hidden = true; });

  /* 3.1 Evaluation plan */
  section(0, [
    U.table(P.evalCols, P.evalRows, { stack: true, rowHeads: true }),
    el("p", { style: "margin-top:18px" }, P.designRule),
    el("p.codev", el("span", P.dataNote))
  ]);

  /* 3.2 Illustrative pilot, with "You" */
  /* "You" marks use attempt 1, even after a retake (round 2 brief E7) */
  var first = window.WSICEngine.firstAttemptMarks(S);
  var has = Object.keys(first).some(function (k) { return first[k]; });
  var bars = el("div.bars", { role: "list", "aria-label": P.firstTryHeading });
  P.firstTry.forEach(function (v, k) {
    var id = "c" + (k + 1), st = first[id];
    var you = null;
    if (has) {
      var t = !st ? P.youOpen : (st === "first" ? P.youFirst : (st === "notreached" ? P.youNotReached : P.youNot));
      you = el("span.bar-you", el("span.you-tag", { "aria-hidden": "true" }, st === "first" ? "✓" : (st === "notreached" ? "–" : (st ? "✗" : "–")), " " + P.you), el("span", t));
    }
    bars.appendChild(el("div.bar-row", { role: "listitem" },
      el("span.bar-k", "Check " + (k + 1) + ": " + P.checkNames[k]),
      el("div.bar-track", { "aria-hidden": "true" }, el("div.bar-fill", { style: "width:" + v + "%" }, v + "%")),
      el("span.sr-only", v + "% right on the first try."),
      you || el("span")));
  });
  var conf = el("div", { role: "list", "aria-label": P.confHeading });
  P.conf.forEach(function (pair, k) {
    var b = pair[0], a = pair[1], pos = function (x) { return ((x - 1) / 4 * 100) + "%"; };
    var yb = S.checkin && S.checkin.before[k], ya = S.checkin && S.checkin.after[k];
    var track = el("div.conf-track", { "aria-hidden": "true" },
      el("span.conf-line", { style: "left:" + pos(b) + ";width:" + ((a - b) / 4 * 100) + "%" }),
      el("span.conf-dot.conf-b", { style: "left:" + pos(b) }), el("span.conf-dot.conf-a", { style: "left:" + pos(a) }));
    if (ya) track.appendChild(el("span.conf-you", { style: "left:" + pos(ya) }));
    var youTxt = (yb || ya) ? el("span.bar-you", el("span.you-tag", P.you), el("span", (yb || "–") + " to " + (ya || "–"))) : el("span");
    conf.appendChild(el("div.conf-row", { role: "listitem" },
      el("span.bar-k", "Q" + (k + 1) + ": " + b + " to " + a),
      el("div", track, el("div.conf-scale", { "aria-hidden": "true" }, ["1", "2", "3", "4", "5"].map(function (n) { return el("span", n); }))),
      el("span.sr-only", "Question " + (k + 1) + ": " + C.learn.checkin.questions[k] + " Average before " + b + ", after " + a + "."),
      youTxt));
  });
  var youLine = has || (S.checkin && S.checkin.before.some(Boolean)) ? el("p.small.muted", "Your marks come only from this browser.") : el("p", el("a", { href: "learn.html" }, P.youEmpty));   // first sentence ADDED
  section(1, [
    el("p.banner", { role: "note" }, P.pilotBanner),
    youLine,
    el("h3", P.firstTryHeading), bars,
    el("h3", P.confHeading), el("p.small.muted", "Grey circle: before. Green dot: after." + (S.checkin && S.checkin.after.some(Boolean) ? " Dashed line: your answer after." : "")),   // ADDED legend
    conf,
    el("h3", P.themesHeading), el("ul", P.themes.map(function (t) { return el("li", t); }))
  ]);

  /* 3.3 What changed after the pilot */
  var changes = el("div.changes");
  P.changes.forEach(function (c, k) {
    var row = el("article.change" + (c.slider ? ".has-slider" : ""), { "aria-label": "Change " + (k + 1) },
      el("div", el("p.k", el("span.n", (k + 1) + " "), P.changeCols[0]), el("p", c.evidence)),
      el("div", el("p.k", P.changeCols[1]), el("p", c.change)),
      el("div", el("p.k", P.changeCols[2]), el("p", el("a", { href: c.href }, c.where))));
    if (c.slider) row.appendChild(el("div.slider-cell#slider", sliderBlock()));
    changes.appendChild(row);
  });
  section(2, [changes]);

  function sliderBlock() {
    var B = C.builder;
    var tbl = el("table.mock-table");
    B.rows.forEach(function (r) { tbl.appendChild(el("tr", el("td", r.label), el("td", el("input", { tabindex: "-1", "aria-hidden": "true", value: "" })))); });
    ["hours", "pay", "overhead", "cost", "floor"].forEach(function (k) { tbl.appendChild(el("tr", el("td", B.totals[k]), el("td", "–"))); });
    var before = el("div.phone.phone-before", { "aria-hidden": "true" }, el("div.ph-bar"), el("div.ph-head", B.title), el("span.ph-tag", "v1.0"), el("div", { style: "padding:6px" }, tbl));
    var after = el("div.phone.phone-after", { "aria-hidden": "true" }, el("div.ph-bar"), el("div.ph-head", B.title), el("span.ph-tag", "v1.1"),
      el("div.mock-one", el("p.mo-k", "Step 1 of 5 · " + U.fmt(C.learn.try.boxOf, { n: 2, m: 3 })), el("p.mo-q", B.rows[2].label), el("div.mo-in", "1"), el("div.mo-btn", C.learn.try.nextBox),
        el("div.mo-sum", B.totals.hours + ": 3")));
    var line = el("div.cut-line", { "aria-hidden": "true" });
    var phones = el("div.phones", before, after, line);
    var range = el("input#cmp", { type: "range", min: "0", max: "100", value: "50", "aria-valuetext": "Half v1.0, half v1.1" });
    range.addEventListener("input", function () {
      phones.style.setProperty("--cut", range.value + "%");
      range.setAttribute("aria-valuetext", range.value + "% v1.0 table, " + (100 - range.value) + "% v1.1 one field at a time");
    });
    return el("div.ba-slider",
      el("p.sr-only", "Two phone screens. v1.0 shows the whole worksheet as a small table, with tiny boxes. v1.1 shows one box at a time with a large field and a Next box button."),   // ADDED
      phones,
      el("div.slider-ctl", el("label", { "for": "cmp" }, P.sliderLabel), range, el("div.slider-ends", { "aria-hidden": "true" }, el("span", "v1.0: table"), el("span", "v1.1: one field"))));   // ADDED end labels
  }

  /* 3.4 Review and co-development record */
  var gateRows = P.gates.map(function (g) {
    var icon = g.s === "self" ? "◐" : "○";
    return [g.id + " " + g.name, g.who, el("span.chip.chip-" + g.s, el("span", { "aria-hidden": "true" }, icon), g.status)];
  });
  section(3, [
    U.table(P.gateCols, gateRows, { stack: true, rowHeads: true, cls: "gates", rowAttrs: function (r) { return { id: "gate-" + String(r[0]).split(" ")[0] }; } }),
    el("p.small.muted", { style: "margin-top:10px" }, "○ not started or not reviewed · ◐ self-checked, still needs an outside review"),   // ADDED legend
    el("div", { style: "margin-top:18px" }, U.coDevBox())
  ]);

  /* 3.5 Platform fit */
  section(4, [el("p", P.platformIntro), U.table(P.platformCols, P.platform, { stack: true, rowHeads: true }), el("p", { style: "margin-top:14px" }, el("em", P.platformNote))]);

  /* 3.6 Module record */
  var dl = el("dl.record");
  P.record.forEach(function (r) { dl.appendChild(el("dt", r[0])); dl.appendChild(el("dd", r[1].charAt(0).toUpperCase() + r[1].slice(1))); });
  section(5, [dl]);

  /* Deep links */
  function route() {
    var h = location.hash.replace("#", "");
    var map = { evaluation: 0, pilot: 1, changes: 2, slider: 2, review: 3, "gate-2": 3, platform: 4, record: 5 };
    if (h in map) {
      reveal(map[h], false);
      var t = document.getElementById(h);
      if (t) { setTimeout(function () { t.scrollIntoView({ block: "start" }); t.classList.add("is-flash"); var f = h === "slider" ? $("#cmp") : $("#" + ids[map[h]] + "-h"); if (f) f.focus({ preventScroll: true }); }, 60); }
    }
  }
  window.addEventListener("hashchange", route);
  route();
  U.footer();
})();
