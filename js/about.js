/* Notes for reviewers */
(function () {
  "use strict";
  var C = window.WSIC, U = window.U, el = U.el, $ = U.$, A = C.about;
  U.header("about.html");
  var main = $("#main"), wrap = el("div.narrow.prose");
  main.appendChild(wrap);
  wrap.appendChild(el("section.page-hero", el("p.eyebrow", C.title), el("h1", A.title)));
  A.sections.forEach(function (s, k) {
    var sec = el("section", { "aria-labelledby": "ab-" + k }, el("h2#ab-" + k, s.h));
    s.p.forEach(function (p) { sec.appendChild(el("p", p)); });
    if (s.review) {
      var R = C.home.review;
      sec.appendChild(el("h3", R.heading));
      sec.appendChild(el("ol", R.steps.map(function (st) {
        var li = el("li", el("a", { href: st.href }, st.text));
        if (st.links) li.appendChild(el("span.chapter-links", st.links.map(function (l) { return el("a", { href: l[0] }, l[1]); })));
        return li;
      })));
    }
    if (k === 2) sec.appendChild(U.coDevBox());
    wrap.appendChild(sec);
  });
  var a = el("section#accessibility", { "aria-labelledby": "a11y-h" }, el("h2#a11y-h", A.a11yHeading));
  (A.a11y || []).forEach(function (b) {
    if (b.h) a.appendChild(el("h3", b.h));
    if (b.p) a.appendChild(el("p", b.p));
    if (b.list) a.appendChild(el("ul", b.list.map(function (t) { return el("li", t); })));
  });
  wrap.appendChild(a);
  U.footer();
})();
