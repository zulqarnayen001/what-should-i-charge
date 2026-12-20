/* Storyboard: rendered in the browser from content.js, so it can never drift from the build. */
(function () {
  "use strict";
  var C = window.WSIC, U = window.U, el = U.el, $ = U.$, L = C.learn, SB = C.storyboard, CH = C.checks, N = C.numbers;
  U.header("storyboard.html");
  var main = $("#main"), wrap = el("div.sb-wide");
  main.appendChild(wrap);
  wrap.appendChild(el("section.page-hero", el("p.byline", C.byline), el("h1", SB.heading + ": " + C.title), el("p.lede", C.home.line),
    el("p.no-print", el("button.btn.btn-outline", { type: "button", onclick: function () { window.print(); } }, "Print the storyboard"))));   // ADDED

  /* ---------- Design summary ---------- */
  var sum = el("section.section", { "aria-labelledby": "ds-h" }, el("h2#ds-h", "Design summary"));   // ADDED
  sum.appendChild(el("h3", "Business goal")); sum.appendChild(el("p", SB.goal));
  sum.appendChild(el("h3", "Audiences"));
  sum.appendChild(el("ul", SB.audiences.map(function (a) { return el("li", el("strong", a[0] + ": "), a[1]); })));
  sum.appendChild(el("h3", "Performance gap")); sum.appendChild(el("p", SB.gap));
  sum.appendChild(el("h3", "Objectives"));
  sum.appendChild(el("p", el("strong", "Terminal: "), C.objectives.terminal));
  sum.appendChild(U.table(["#", "Enabling objective", "Practised in", "Assessed in"], C.objectives.list.map(function (o) { return [o.id, o.text, o.practised, o.assessed]; }), { stack: true, rowHeads: true }));
  sum.appendChild(el("p", { style: "margin-top:14px" }, C.objectives.pass));
  sum.appendChild(el("h3", "Curriculum map"));
  sum.appendChild(el("ol", C.home.modules.map(function (m, k) { var note = C.home.moduleNotes && C.home.moduleNotes[k + 1] ? " (" + C.home.moduleNotes[k + 1] + ")" : ""; return el("li", k + 1 === C.home.current ? el("strong", m.replace(/\.$/, "") + note + ", this module") : m.replace(/\.$/, "") + note); })));
  sum.appendChild(el("h3", "Instructional model"));
  sum.appendChild(U.table(SB.modelCols, SB.model, { stack: true, rowHeads: true }));
  wrap.appendChild(sum);

  /* ---------- Rows per chapter ---------- */
  function vo(ids) {
    if (!ids || !ids.length) return "–";
    return el("div", ids.map(function (id) { var l = C.lines[id]; return el("p.sb-vo", { style: "margin:0 0 6px" }, el("span.vo-id", "VO(" + C.cast[l.who].first + ", " + id + ")"), el("br"), l.text); }));
  }
  function list(items) { return el("ul", { style: "margin:0;padding-left:1.1em" }, items.map(function (t) { return el("li", t); })); }
  function optsList(chk) { return list(chk.options.map(function (o) { return o.id + ". " + o.text + (o.ok ? " ✓" : ""); })); }
  function optsFb(chk) { return list(chk.options.map(function (o) { return o.id + ": " + o.fb; })); }
  function callRows(id, extra) {
    var chk = CH[id];
    return chk.options.map(function (o) {
      return [id.toUpperCase() + o.id, o.face, list(["Card: " + o.text + (o.ok ? " ✓" : ""), "Marc's painting cross-fades to " + o.face + ".", "Result (" + (o.ok ? L.do.marks.first : L.do.marks.missed) + "): " + (id === "c5" ? U.fmt(o.result, { hours: "55 or 70" }) : o.result)].concat(o.skip ? ["Check " + o.skip.slice(1) + " is " + L.do.marks.notreached + ": " + CH[o.skip].notReached] : [])),
        [o.line, o.reply], "Leah's clip and caption, then Marc's face and clip, then the result panel with its mark and " + L.do.goOn + ".", o.next === "c4" ? "Next: check 4." : (o.next === "end" ? "The call ends." : "Next: terms."), "Application", extra];
    });
  }
  var PLAYER = "Watches. Player bar: play/pause, replay line, previous/next line, seek (one tick per line), captions, mute, transcript.";
  var chapters = [];

  chapters.push({ title: "Start", rows: [
    ["S0", L.start.img, list([L.start.title, L.start.subtitle + " " + L.start.meta, "Button: " + L.start.button, "If blocked: " + L.start.blocked, L.start.captions, C.label]), null,
      "Selects Start. Start primes the sound (AudioContext and a silent buffer).", "If sound can't start, the fallback button stays on screen.", "Problem", "1 Attention"]
  ] });
  chapters.push({ title: "Hook: " + L.hook.title, rows: L.hook.shots.map(function (s) {
    return [s.id, s.img, list(["Caption: " + C.lines[s.line].text, "Motion: " + s.motionName].concat(s.intro ? ["Intro card: " + C.cast[s.intro].intro] : [])), [s.line], PLAYER, "–", "Problem", "1 Attention"];
  }).concat([["H5", null, list([L.goals.heading, L.goals.text]), null, "Reads; one Continue.", "–", "Problem", "2 Objectives"]]) });
  chapters.push({ title: L.checkin.heading, rows: [
    ["C0", null, list([L.checkin.intro].concat(L.checkin.questions.map(function (q, k) { return (k + 1) + ". " + q + " (1 " + L.checkin.low + " to 5 " + L.checkin.high + ")"; })).concat([L.checkin.openLabel + " " + L.checkin.openNote])), null,
      "Chooses 1 to 5 for each question (radio groups); optional text.", "Not scored. Saved in this browser only; shown again at the end.", "Activation", "3 Recall"]
  ] });
  chapters.push({ title: "Watch: " + L.watch.title, rows: L.watch.shots.map(function (s, k) {
    var o = s.overlay, ov = [];
    if (o && o.hours) ov.push("Hour counter: " + o.hours.map(function (h) { return L.watch.parts[h] + " " + N.leah.hours[h]; }).join(" + "));
    if (o && o.chips) ov.push("Cost chips: " + o.chips.join(", "));
    if (o && o.big) ov.push("Overlay: " + o.big);
    if (s.intro) ov.push("Intro card: " + C.cast[s.intro].intro);
    return [s.id, s.img, list(["Caption: " + C.lines[s.line].text].concat(ov)), [s.line], PLAYER, "–", "Demonstration", k < 5 ? "4 Content" : "4 Content, 5 Guidance"];
  }).concat([["W2q", null, list([L.watch.guess.heading + " (true modal after W2): " + L.watch.guess.q, L.watch.guess.options.join(" · "), L.watch.guess.then, "Chip at W5: " + L.watch.guess.chip]), null,
    "Picks a guess, then Continue; the film resumes at W3. Skipping W2 skips the question.", "Not scored, not sent anywhere.", "Demonstration", "3 Recall (prediction)"]]) });
  var T = L.try;
  var tryRows = [["T0", "dana_face", list([L.notes.heading + ": " + L.notes.lines.map(function (l) { return l.text; }).join(" "), C.builder.title + " (white worksheet), Dana's coach panel (warm), " + T.voice + " toggle, " + T.showWhere]), ["t0"],
    "Reads Leah's notes (not a control). The fields are usable at once; t0 then step 1's prompt.", "Help: full. Nothing is ringed until asked. One step at a time: finished steps collapse to one line with a tick, later steps show only their titles; Check sits under the active step and Enter presses it.", "Application", "5 Guidance"]];
  T.steps.forEach(function (st) {
    var fields = st.fields.map(function (f) { var r = C.builder.rows.filter(function (x) { return x.id === f; })[0]; return r ? r.label : (f === "margin" ? "Margin 0 / 10 / 15 / 20%, fee 3% fixed. Result line: " + U.fmt(C.builder.roundLine, { exact: "$223.71", up: "$225" }) : C.builder.totals.priceLabel + ", market bar $200 to $350 with the learner's own floor and suggested price"); });
    var fb = [];
    if (st.ok) fb.push("Right: VO(" + st.ok + ") " + C.lines[st.ok].text);
    ["onlyShoot", "low", "gearWrong", "zero"].forEach(function (k) { if (st[k]) fb.push("VO(" + st[k] + ") " + C.lines[st[k]].text); });
    if (st.softwareWrong) fb.push("Software wrong: " + st.softwareWrong);
    if (st.other) fb.push("Other: " + st.other);
    if (st.bands) st.bands.forEach(function (b) { fb.push("VO(" + b.line + ") " + C.lines[b.line].text); });
    if (st.nudge) fb.push("12 s idle: VO(" + st.nudge + ") " + C.lines[st.nudge].text);
    else if (st.nudgeText) fb.push("12 s idle (text): " + st.nudgeText);
    fb.push("Help: " + st.help + ". " + (st.help === "full" ? "Ring appears after a slip and on request." : "Ring only on request.") + " Two wrong tries: " + T.showAnswer + ".");
    tryRows.push(["T" + st.n, null, list(fields.concat(["“" + T.yourTurn + "” chip beside the active field; only the active field is enabled. Phones: one field at a time; notes in a pull-up sheet."])), [st.prompt],
      st.n === 5 ? "Types a price, selects Check. Continue appears after an answer in any band." : "Fills the active field(s), selects Check, then Next step.", list(fb), "Application", "6 Practice, 7 Feedback"]);
  });
  tryRows.push(["T6", "leah_face", "Coach panel shows Leah, then Dana.", T.end, "Listens; Continue.", "–", "Application", "7 Feedback"]);
  chapters.push({ title: "Try: " + T.title, rows: tryRows });
  var F = L.firstTest, ftRows = [["P0", "sam_face", list(["Leah's phone: a message thread with " + C.cast.sam.name + " (" + C.cast.sam.intro + ")", "Dana's coach card beside it (below it on phones). No " + T.showWhere + "."]), [F.intro], "Reads the thread.", "–", "Application", "6 Practice"]];
  F.messages.forEach(function (m, k) {
    ftRows.push(["P" + (k + 1), "sam_face", list(["Sam: " + m.sam].concat(m.options.map(function (o, n) { return (n + 1) + ". " + o.text + (o.ok ? " ✓" : ""); }))), m.options.map(function (o) { return o.dana; }),
      "Picks Leah's reply. It is sent as her bubble; Sam types for about a second and answers; then Dana speaks. A wrong reply stays greyed and the options come back with it disabled.",
      list(m.options.map(function (o) { return "Sam: " + o.sam; }).concat(k === 0 ? ["After the right reply: rule card \u201C" + F.rule + "\u201D"] : [])), "Application", "6 Practice, 7 Feedback (E4, E5)"]);
  });
  ftRows.push(["P3", "dana_face", "Dana sums up; Continue to the Do.", [F.end], "Continue.", "–", "Application", "7 Feedback"]);
  chapters.push({ title: "Try, part 2: " + F.title, rows: ftRows });

  var D = L.do;
  chapters.push({ title: "Do: " + D.title, rows: [
    ["D0", "dana_face", list(["Live tracker of 7 checks (" + D.icons.first + " " + D.marks.first + ", " + D.icons.missed + " " + D.marks.missed + ", " + D.icons.notreached + " " + D.marks.notreached + ") with text equivalents; the attempt number shows from attempt 2", "Term calendar Jan to Apr", "Deeper frame colour, no coach, no help, no retries"]), [D.intro], "Continue.", "–", "Application", "2 Objectives (the rules), 8 Assess"],
    ["D1", "marc_office", list([D.voicemail, "Intro card: " + C.cast.marc.intro, D.email.heading + ": " + D.email.lines.join(" · ")]), ["d1"], PLAYER, "–", "Application", "4 Content"],
    ["C1", "marc_office", list([CH.c1.q].concat(CH.c1.items.map(function (i) { return i.text + (i.ok ? " ✓" : " ✗"); }))), null, "Selects chips (toggle buttons), then Check. Answered once.", list(["Right: " + CH.c1.right, "Missed: names what was left out or wrongly added, then moves on."]), "Application", "6, 7, 8 Assess (E1)"],
    ["C2", null, list([CH.c2.heading, D.factsHeading + ": " + D.fromMarc + " (the email lines) and " + D.ownNumbers + ": " + D.ownLines.join(" · "), "Builder in Do mode: all rows open, event hours 2 given; adds up hours, pay, overhead and cost, never the floor.", C.builder.doNote, CH.c2.q]), null,
      "Types every row and the lowest price; one Check.", list(["Right (" + CH.c2.accept.join(" to ") + "): " + CH.c2.right, "Missed, cost right: " + CH.c2.costRight, "Missed, a row off: " + CH.c2.lineOff, "After the answer the Floor line shows " + CH.c2.floorReveal + "."]), "Application", "6, 7, 8 Assess (E2, required)"],
    ["K0", null, list([D.callIntro.heading, "Button: " + D.callIntro.button]), null, "Calls Marc.", "–", "Application", "4 Content"],
    ["K1", "marc_call_neutral", list([D.callHead + " with a call timer (pauses with the player and while the learner chooses).", "Marc's four call paintings share one camera position and cross-fade (about 400 ms) in one frame; no pan or zoom.", "Reply cards rise in the caption area under the picture, headed " + D.leahSays + " with the check label; the page is inert, focus is held, Escape does nothing."]), ["m_open"], "Listens.", "–", "Application", "4 Content"]
  ].concat(callRows("c3", "6, 7, 8 Assess (E3)")).concat(callRows("c4", "6, 7, 8 Assess (E4, required)")).concat([
    ["K2", "marc_call_neutral", "Terms.", ["m_terms"], "Listens.", "–", "Application", "4 Content"]
  ]).concat(callRows("c5", "6, 7, 8 Assess (E5)")).concat([
    ["D3", "term_good", list(["Term calendar fills from the call's outcome.", D.ledgerHeading + " ledger, from what actually happened in the call: " + [D.ledger.events, D.ledger.hours, D.ledger.price, D.ledger.earned, D.ledger.eff, D.ledger.cash].join(" · ") + ". " + D.ledger.cashNote,
      "Good (term_good): $200 smaller package, deposit and monthly payments.", "Mid (term_mid): $200 smaller package, paid at the end of term.", "Poor (term_poor): any price under the floor ($120, $150, $180).", "No deal (term_mid painting): Events 0, Earned $0. " + D.ledger.noDeal, "Phones: the ledger sits above the picture."]),
      ["d4good", "d4mid", "d4poor", "d4none"], PLAYER, "Consequence of the learner's own choices.", "Application", "7 Feedback"]
  ]) });
  var X = L.transfer;
  chapters.push({ title: "Transfer: " + X.title, rows: [
    ["X0", X.shots[0].img, list(["Intro card: " + C.cast.tyler.intro, X.cardHeading + ": " + X.card.join(" · ")]), ["x0", "x1"], PLAYER, "–", "Integration", "4 Content, 9 Transfer"],
    ["C6", "tyler_workshop", list([CH.c6.q, CH.c6.sheet + " (typed, no totals): " + CH.c6.rows.join(" · "), "Answer field"]), null, "Types the three rows and the cost of one box; one Check. No help.",
      list(["Right (" + CH.c6.accept.join(" to ") + "): " + CH.c6.right, "34: " + CH.c6.wrong[34], "68: " + CH.c6.wrong[68], "28: " + CH.c6.wrong[28], "Other: " + CH.c6.other]), "Integration", "8 Assess, 9 Transfer (E6)"],
    ["C7", "tyler_workshop", el("div", el("p", { style: "margin:0 0 4px" }, CH.c7.q), optsList(CH.c7)), null, "Chooses one. Answered once. No help.", optsFb(CH.c7), "Integration", "8 Assess, 9 Transfer (E6)"]
  ] });
  var R = L.results, W = L.wrap;
  chapters.push({ title: R.heading, rows: [
    ["R0", null, list([R.rule, R.pass + " / " + R.fail + " / " + U.fmt(R.passOn, { n: 2 }), "Rows per check: what it checks, the mark (" + [L.do.marks.first, L.do.marks.missed, L.do.marks.notreached].join(", ") + "), " + R.replay + ", and " + R.reviewThis + " beside each missed or not-reached check", R.practiceBanner, "Not passed: one filled button, " + R.retake + "; the retake is attempt 2 and earlier attempts stay in the log."]), null,
      "Reviews results; Replay or " + R.reviewThis + " opens a practice copy; Continue or " + R.retake + ".", "No objective codes on screen. SCORM: passed or failed, score = first-try checks out of 7, from the latest attempt.", "Integration", "7 Feedback, 8 Assess"]
  ] });
  chapters.push({ title: "Wrap: " + W.heading, rows: [
    ["Z1", "dana_face", list([W.offerLabel, W.floorLabel, W.downloads.map(function (d) { return d.title; }).join(" · "), W.mentorHeading + ": " + C.mentorCard.three + " " + C.mentorCard.items.join(" "), C.mentorCard.note]), [W.z1], "Types an offer and a floor; opens the worksheet and talk card (" + W.downloadsHeading + "); copies or prints the mentor card.", "The mentor card fills itself from the two fields.", "Integration", "9 Retention and transfer"],
    ["Z2", null, list([W.againHeading + " (same three questions)", W.beforeAfter + ": paired dots with text"]), null, "Answers the check-in again.", "Before and after shown side by side.", "Integration", "9 Retention and transfer"],
    ["Z3", "dana_face", list([W.heading3, W.storyLabel, W.storyNote]), [W.z2], "Optional story; Continue.", "–", "Integration", "9 Retention and transfer"],
    ["Z4", null, list([W.replayAny + ": " + W.replayLinks.map(function (r) { return r[1]; }).join(", "), W.backToKit, W.clear]), null, "Replays any part or goes back to the kit.", "–", "Integration", "9 Retention and transfer"]
  ] });

  chapters.forEach(function (ch, k) {
    var sec = el("section.sb-chapter", { "aria-labelledby": "ch-" + k }, el("h2#ch-" + k, ch.title));
    var rows = ch.rows.map(function (r) {
      return [el("span.sb-id", r[0]), r[1] ? el("div.sb-thumb", U.pic(r[1], { cls: "pic", lazy: true, alt: "", sizes: "110px" }), el("span.sr-only", r[1])) : "–", r[2], vo(r[3]), r[4], r[5], r[6], r[7]];
    });
    sec.appendChild(U.table(SB.cols, rows, { cls: "sb-table", stack: true, rowHeads: true }));
    wrap.appendChild(sec);
  });
  U.footer();
})();
