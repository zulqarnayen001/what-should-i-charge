/* Job aid: pricing worksheet (same engine as the Price Builder), Leah's worked example, price talk card, mentor card */
(function () {
  "use strict";
  var C = window.WSIC, E = window.WSICEngine, U = window.U, el = U.el, $ = U.$, $$ = U.$$, N = C.numbers.leah;
  U.header("jobaid.html");
  var S = U.store.get();
  var main = $("#main"), wrap = el("div.narrow");
  main.appendChild(wrap);
  wrap.appendChild(el("section.page-hero.no-print", el("p.eyebrow", "Job aid"), el("h1", "Take it with you"),
    el("p.lede", "The pricing worksheet, the price talk card and the mentor conversation card. Fill them in here or print them."),   // ADDED
    el("div.ja-tools", el("button.btn.btn-outline", { type: "button", onclick: function () { printOnly(null); } }, "Print all"),   // ADDED
      el("a.btn.btn-quiet", { href: "#worksheet" }, "Pricing worksheet"), el("a.btn.btn-quiet", { href: "#talk" }, C.talkCard.heading), el("a.btn.btn-quiet", { href: "#mentor" }, C.learn.wrap.mentorHeading))));

  function printOnly(id) {
    document.body.classList.toggle("print-one", !!id);
    $$("[data-print]").forEach(function (n) { n.classList.toggle("is-print-target", n.getAttribute("data-print") === id); });
    window.print();
    setTimeout(function () { document.body.classList.remove("print-one"); }, 600);
  }
  function printBtn(id, label) { return el("button.btn.btn-quiet.no-print", { type: "button", onclick: function () { printOnly(id); } }, label || "Print this page"); }   // ADDED

  /* Worksheet rows (generic wording for the learner's own offer; ADDED, mirrors the Price Builder) */
  var rows = [
    { g: "1. Time" },
    { id: "shoot", label: "Time at the job (hours)", ex: N.hours.shoot },
    { id: "editing", label: "Editing or preparing (hours)", ex: N.hours.editing },
    { id: "driving", label: "Travel there and back (hours)", ex: N.hours.driving },
    { id: "admin", label: "Messages, invoice, admin (hours)", ex: N.hours.admin },
    { out: "hours", label: C.builder.totals.hours },
    { g: "2. Pay" },
    { id: "rate", label: "Pay rate ($ an hour)", ex: N.rate },
    { out: "pay", label: C.builder.totals.pay },
    { g: "3. Costs of the job" },
    { id: "gas", label: "Direct costs: gas, parking, materials ($)", ex: N.direct.gas },
    { id: "gear", label: "Gear share: what it cost ÷ jobs it should last ($)", ex: N.overhead.gear },
    { id: "software", label: "Software and storage share ($ a job)", ex: N.overhead.software },
    { id: "phone", label: "Phone and insurance share ($ a job)", ex: N.overhead.phone },
    { out: "overhead", label: C.builder.totals.overhead },
    { out: "cost", label: C.builder.totals.cost, key: true },
    { g: "4. Margin and fee" },
    { id: "margin", label: "Margin (%)", ex: 15, select: [0, 10, 15, 20] },
    { id: "fee", label: "Payment fee (%)", ex: 3, def: 3 },
    { out: "floor", label: "Floor: cost ÷ (1 − fee), rounded up", key: true },
    { out: "suggested", label: "Suggested price: cost + margin, then ÷ (1 − fee)", key: true },
    { g: "5. Price" },
    { id: "mlow", label: "What others charge: from ($)", ex: 200 },
    { id: "mhigh", label: "What others charge: to ($)", ex: 350 },
    { id: "price", label: "My price ($)", ex: 260, key: true }
  ];

  function sheet(prefix, example) {
    var t = el("table.ws"), tb = el("tbody"); t.appendChild(tb);
    var ins = {}, outs = {};
    rows.forEach(function (r) {
      if (r.g) { tb.appendChild(el("tr.ws-group", el("th", { colspan: "2", scope: "colgroup" }, r.g))); return; }
      var id = prefix + "-" + (r.id || r.out);
      var cell;
      if (r.out) { cell = outs[r.out] = el("output.ws-out", { id: id }, example ? "" : "–"); }
      else if (r.select) { cell = ins[r.id] = el("select", { id: id }, el("option", { value: "" }, "–"), r.select.map(function (m) { return el("option", { value: String(m) }, m + "%"); })); }
      else { cell = ins[r.id] = el("input", { id: id, type: "text", inputmode: "decimal", autocomplete: "off" }); if (r.def != null) ins[r.id].value = String(r.def); }
      if (example && ins[r.id]) { ins[r.id].value = String(r.ex); ins[r.id].readOnly = true; if (ins[r.id].tagName === "SELECT") ins[r.id].disabled = true; }
      var th = r.out ? el("th", { scope: "row" }, r.label) : el("th", { scope: "row" }, el("label", { "for": id }, r.label));
      tb.appendChild(el("tr" + (r.key ? ".ws-key" : ""), th, el("td", cell)));
    });
    function calc() {
      var f = {}; Object.keys(ins).forEach(function (k) { f[k] = ins[k].value; });
      var fee = E.num(f.fee); fee = isNaN(fee) ? 0.03 : fee / 100;
      var r = E.compute(f, { fee: fee });
      var anyH = ["shoot", "editing", "driving", "admin"].some(function (k) { return !isNaN(E.num(f[k])); });
      outs.hours.textContent = anyH ? String(r.hours) : "–";
      outs.pay.textContent = isNaN(r.pay) ? "–" : E.money(r.pay, r.pay % 1 !== 0);
      var anyO = ["gear", "software", "phone"].some(function (k) { return !isNaN(E.num(f[k])); });
      outs.overhead.textContent = anyO ? E.money(r.overhead) : "–";
      outs.cost.textContent = isNaN(r.cost) ? "–" : E.money(r.cost, r.cost % 1 !== 0);
      outs.floor.textContent = isNaN(r.floorExact) ? "–" : E.money(r.floorExact, true) + " → " + E.money(Math.ceil(r.floorExact / 5) * 5);
      outs.suggested.textContent = isNaN(r.suggestedExact) ? "–" : E.money(r.suggestedExact, true) + " → about " + E.money(r.suggestedAbout);
    }
    Object.keys(ins).forEach(function (k) { ins[k].addEventListener("input", calc); ins[k].addEventListener("change", calc); });
    calc();
    return { table: t, ins: ins, calc: calc };
  }

  var blank = sheet("ws", false);
  var offer = el("input#ws-offer", { type: "text", autocomplete: "off" });
  offer.value = S.commit.offer || "";
  wrap.appendChild(el("section.ja-page#worksheet", { "data-print": "worksheet", "aria-labelledby": "ws-h" },
    el("h2#ws-h", "Pricing worksheet"),
    el("div.field", { style: "margin-top:0" }, el("label", { "for": "ws-offer" }, "The offer I'm pricing"), offer),   // ADDED
    blank.table,
    el("p.ja-note", "The floor is the lowest price you'll accept. Below it, the job pays you less than your own rate."),   // ADDED
    el("p.ja-note", C.label), printBtn("worksheet")));

  var ex = sheet("ex", true);
  wrap.appendChild(el("section.ja-page#example", { "data-print": "worksheet", "aria-labelledby": "ex-h" },
    el("h2#ex-h", "Worked example: Leah, one 2-hour graduation shoot"),   // ADDED
    ex.table,
    el("p.ja-note", "Leah's floor: $217 ÷ 0.97 = $223.71, rounded up to $225. With a 15% margin: $217 × 1.15 = $249.55; ÷ 0.97 = $257.27, about $260. Illustrative numbers."),   // ADDED (numbers from SCRIPT.md)
    el("p.ja-note", C.label)));

  var floorTxt = S.commit.floor ? String(S.commit.floor).replace(/^\$/, "") : "";
  var talk = el("ol", C.talkCard.lines.map(function (l, k) {
    if (k === 1 && floorTxt) return el("li", l.replace("$___", "$" + floorTxt));
    return el("li", l);
  }));
  wrap.appendChild(el("section.card-half.first-card#talk", { "data-print": "talk", "aria-labelledby": "tk-h" },
    el("h2#tk-h", C.talkCard.heading), talk, el("p.ja-note", C.label), printBtn("talk", "Print this card")));

  var M = C.mentorCard;
  var o = S.commit.offer || "___", fl = S.commit.floor ? (/^\$/.test(S.commit.floor) ? S.commit.floor : "$" + S.commit.floor) : "___";
  wrap.appendChild(el("section.card-half#mentor", { "data-print": "mentor", "aria-labelledby": "mn-h" },
    el("h2#mn-h", C.learn.wrap.mentorHeading),
    el("p", M.offer + " ", el("strong", o), "."), el("p", M.floor + " ", el("strong", fl), "."),
    el("p", M.three), el("ol", M.items.map(function (t) { return el("li", t); })),
    el("p.ja-note", M.note), el("p.ja-note", C.label), printBtn("mentor", "Print this card")));

  var st = el("style", "@media print { body.print-one [data-print]:not(.is-print-target) { display: none !important; } body.print-one .card-half.first-card { break-before: auto; page-break-before: auto; } }");
  document.head.appendChild(st);
  if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(function () { t.scrollIntoView(); }, 30); }
  U.footer();
  var sf = document.querySelector(".site-footer"); if (sf) sf.classList.add("no-print");   /* each printed card carries the disclaimer already */
})();
