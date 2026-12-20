/* Kit home */
(function () {
  "use strict";
  var C = window.WSIC, U = window.U, el = U.el, H = C.home;
  U.header("index.html");
  var main = U.$("#main");
  var wrap = el("div.wrap");
  main.appendChild(wrap);

  wrap.appendChild(el("section.page-hero",
    el("p.eyebrow", "Sample curriculum kit · Module 4 of 8"),   // ADDED
    el("h1", C.title),
    el("p.lede", H.line)));

  var doors = el("div.doors");
  H.doors.forEach(function (d, k) {
    var isMain = k === 0;
    doors.appendChild(el("article.door" + (isMain ? ".is-main" : ""), { "aria-labelledby": "door-" + d.id },
      el("div.door-pic", U.pic(d.img, { cls: "pic", sizes: "(min-width: 960px) 33vw, 100vw", alt: "" })),
      el("div.door-body",
        el("h2#door-" + d.id, d.title),
        el("p.door-time", d.time),
        el("p", d.text),
        el("a.btn." + (isMain ? "btn-primary" : "btn-outline"), { href: d.href, "aria-describedby": "door-" + d.id }, d.cta))));
  });
  wrap.appendChild(el("section.section", { "aria-label": "Three parts of the kit" }, doors,   // ADDED label
    el("ul.small-links", H.smallLinks.map(function (l) { return el("li", el("a", { href: l[0] }, l[1])); }))));

  var grid = el("div.home-grid");
  var steps = el("ol");
  H.review.steps.forEach(function (s) {
    var li = el("li", el("a", { href: s.href }, s.text));
    if (s.links) li.appendChild(el("span.chapter-links", s.links.map(function (l) { return el("a", { href: l[0] }, l[1]); })));
    steps.appendChild(li);
  });
  grid.appendChild(el("section.review", { "aria-labelledby": "rv-h" }, el("h2#rv-h", H.review.heading), steps));
  var cd = U.coDevBox(); cd.appendChild(el("p", C.coDevHome));   /* round 2: second sentence of the statement */
  grid.appendChild(el("div", cd));
  wrap.appendChild(el("section.section", grid));

  var strip = el("ol.strip");
  H.modules.forEach(function (m, k) {
    var cur = k + 1 === H.current;
    strip.appendChild(el("li" + (cur ? ".is-current" : ""), cur ? { "aria-current": "true" } : null, el("span.m-n", String(k + 1)), m.replace(/\.$/, ""), H.moduleNotes && H.moduleNotes[k + 1] ? el("span.m-note", H.moduleNotes[k + 1]) : null, cur ? el("span.m-tag", "This kit") : null));   // "This kit" ADDED
  });
  wrap.appendChild(el("section.section", { "aria-labelledby": "cm-h" },
    el("h2#cm-h", "Where this module sits"),   // ADDED
    strip,
    el("p.strip-note", "A fictional 8-module youth business pathway. Each module = learner module + facilitator session + job aid + check-in. A 60-day follow-up check-in closes the loop.")));   // from DESIGN.md section 5

  var msg = el("span.muted", { "aria-live": "polite" });
  var clear = el("button.btn.btn-quiet", { type: "button" }, H.clear);
  clear.addEventListener("click", function () { U.store.clear(); msg.textContent = H.cleared; });
  wrap.appendChild(el("p.clear-row", clear, " ", msg));
  U.footer();
})();
