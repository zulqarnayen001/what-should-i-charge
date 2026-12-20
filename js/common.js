/* Shared helpers for every page: DOM, pictures, saved answers, SCORM, footer. */
(function (root) {
  "use strict";
  var C = root.WSIC, MEDIA = root.WSIC_MEDIA || { img: {}, audio: {}, fonts: [] };
  var U = {};

  /* ---------- DOM ---------- */
  U.$ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  U.$$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  /* el('div.card#id', {attrs}, children...) */
  U.el = function (spec, attrs) {
    var m = spec.match(/^([a-z0-9]+)?((?:[.#][\w-]+)*)$/i) || [];
    var node = document.createElement(m[1] || "div");
    (m[2] || "").replace(/([.#])([\w-]+)/g, function (_, t, v) { if (t === ".") node.classList.add(v); else node.id = v; });
    var kids = Array.prototype.slice.call(arguments, 2);
    if (attrs && (typeof attrs === "string" || attrs.nodeType || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "text") node.textContent = v;
      else if (k === "html") node.innerHTML = v;
      else if (k.slice(0, 2) === "on" && typeof v === "function") node.addEventListener(k.slice(2), v);
      else if (k === "class") v.split(/\s+/).forEach(function (c) { if (c) node.classList.add(c); });
      else node.setAttribute(k, v === true ? "" : v);
    });
    (function add(list) {
      list.forEach(function (k) {
        if (k === null || k === undefined || k === false) return;
        if (Array.isArray(k)) add(k);
        else node.appendChild(k.nodeType ? k : document.createTextNode(String(k)));
      });
    })(kids);
    return node;
  };
  U.clear = function (n) { while (n.firstChild) n.removeChild(n.firstChild); return n; };
  U.fmt = function (s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); };
  U.reduced = function () { return root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches; };
  U.announce = function (msg, assertive) {
    var id = assertive ? "sr-assert" : "sr-polite", n = document.getElementById(id);
    if (!n) { n = U.el("div.sr-only#" + id, { "aria-live": assertive ? "assertive" : "polite", "aria-atomic": "true" }); document.body.appendChild(n); }
    n.textContent = ""; setTimeout(function () { n.textContent = msg; }, 60);
  };

  /* ---------- Pictures ---------- */
  U.hasImg = function (name) { return !!(MEDIA.img && MEDIA.img[name]); };
  U.imgSrc = function (name, small) {
    var f = MEDIA.img && MEDIA.img[name]; if (!f) return null;
    if (small && f.indexOf(name + "-960.webp") >= 0) return "assets/img/" + name + "-960.webp";
    return "assets/img/" + (f.indexOf(name + ".webp") >= 0 ? name + ".webp" : f[0]);
  };
  /* Returns an <img> (with srcset) or a calm placeholder block with the asset name. */
  U.pic = function (name, opts) {
    opts = opts || {};
    var alt = opts.alt != null ? opts.alt : ((C.alt && C.alt[name]) || "");
    var f = MEDIA.img && MEDIA.img[name];
    if (!f) {
      var ph = U.el("div.ph" + (opts.cls ? "." + opts.cls.split(" ").join(".") : ""), { "data-asset": name });
      if (alt) { ph.setAttribute("role", "img"); ph.setAttribute("aria-label", alt); }
      else ph.setAttribute("aria-hidden", "true");
      ph.appendChild(U.el("span.ph-name", { "aria-hidden": "true" }, name));
      return ph;
    }
    var big = f.indexOf(name + ".webp") >= 0, small = f.indexOf(name + "-960.webp") >= 0;
    var a = { alt: alt, decoding: "async", "data-asset": name };
    if (opts.lazy) a.loading = "lazy";
    if (big && small) { a.src = "assets/img/" + name + "-960.webp"; a.srcset = "assets/img/" + name + "-960.webp 960w, assets/img/" + name + ".webp 1920w"; a.sizes = opts.sizes || "100vw"; }
    else a.src = "assets/img/" + (big ? name + ".webp" : (small ? name + "-960.webp" : f[0]));
    if (opts.cls) a["class"] = opts.cls;
    var img = U.el("img", a);
    if (C.focal && C.focal[name]) img.style.objectPosition = C.focal[name];
    return img;
  };
  U.audioDur = function (id) { var a = MEDIA.audio && MEDIA.audio[id]; return a ? a : null; };
  U.hasAudio = function (id) { return !!(MEDIA.audio && MEDIA.audio[id]); };

  /* ---------- Saved answers (one key) + xAPI-style log ---------- */
  var KEY = "wsic.v1";
  function fresh() { return { v: 1, checkin: { before: [null, null, null], after: [null, null, null], now: "" }, checks: {}, commit: { offer: "", floor: "" }, story: "", chapter: "", screen: "", attempt: 1, history: [], call: null, guess: "", log: [], prefs: { captions: true, muted: false, voice: true } }; }
  var memory = null;
  U.store = {
    get: function () {
      if (memory) return memory;
      try { memory = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch (e) { memory = fresh(); }
      var f = fresh(); Object.keys(f).forEach(function (k) { if (memory[k] === undefined) memory[k] = f[k]; });
      return memory;
    },
    save: function () {
      try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch (e) { /* private mode: keep in memory */ }
      if (U.scorm && U.scorm.active) U.scorm.suspend(memory);
    },
    update: function (fn) { var s = U.store.get(); fn(s); U.store.save(); return s; },
    clear: function () { memory = fresh(); try { localStorage.removeItem(KEY); } catch (e) {} },
    log: function (verb, object, result) {
      var s = U.store.get();
      s.log.push({ actor: "you", verb: verb, object: object, result: result || null, timestamp: new Date().toISOString() });
      if (s.log.length > 200) s.log = s.log.slice(-200);
      U.store.save();
    }
  };

  /* ---------- SCORM 1.2 (quiet no-op when there is no LMS) ---------- */
  U.scorm = {
    api: null, active: false,
    find: function () {
      function scan(w) { var n = 0; try { while (w && !w.API && w.parent && w.parent !== w && n < 8) { w = w.parent; n++; } return w && w.API ? w.API : null; } catch (e) { return null; } }
      var a = scan(root); if (!a && root.opener) a = scan(root.opener); return a;
    },
    init: function () {
      this.api = this.find();
      if (!this.api) return false;
      try {
        this.active = String(this.api.LMSInitialize("")) === "true";
        if (this.active) {
          var st = this.get("cmi.core.lesson_status");
          if (!st || st === "not attempted") this.set("cmi.core.lesson_status", "incomplete");
          var sd = this.get("cmi.suspend_data");
          if (sd) { try { var o = JSON.parse(sd); if (o && o.v === 1) { memory = o; if (!memory.log) memory.log = []; } } catch (e) {} }
          var self = this;
          root.addEventListener("pagehide", function () { self.finish(); });
        }
      } catch (e) { this.active = false; }
      return this.active;
    },
    get: function (k) { try { return this.api.LMSGetValue(k); } catch (e) { return ""; } },
    set: function (k, v) { if (!this.active) return; try { this.api.LMSSetValue(k, String(v)); } catch (e) {} },
    commit: function () { if (this.active) try { this.api.LMSCommit(""); } catch (e) {} },
    suspend: function (state) {
      var s = JSON.parse(JSON.stringify(state)); var txt = JSON.stringify(s);
      while (txt.length > 4096 && s.log.length) { s.log.shift(); txt = JSON.stringify(s); }
      if (txt.length > 4096) { s.story = ""; s.checkin.now = ""; txt = JSON.stringify(s); }
      if (txt.length > 4096) { s.log = []; txt = JSON.stringify(s).slice(0, 4096); }
      this.set("cmi.suspend_data", txt); this.commit();
    },
    location: function (ch) { this.set("cmi.core.lesson_location", ch); this.commit(); },
    result: function (pass, score) {
      this.set("cmi.core.score.min", 0); this.set("cmi.core.score.max", 100);
      this.set("cmi.core.score.raw", score); this.set("cmi.core.lesson_status", pass ? "passed" : "failed"); this.commit();
    },
    finished: false,
    finish: function () { if (this.active && !this.finished) { this.finished = true; this.commit(); try { this.api.LMSFinish(""); } catch (e) {} } }
  };

  /* ---------- Page chrome ---------- */
  U.coDevBox = function (extraClass) {
    return U.el("aside.codev" + (extraClass ? "." + extraClass : ""), { "aria-label": "Co-development note" },
      U.el("p", C.coDev));
  };
  U.footer = function () {
    var f = U.el("footer.site-footer", U.el("p", C.label));
    document.body.appendChild(f);
  };
  /* Reviewer pages: one header built from content.js */
  U.header = function (current) {
    var items = [["index.html", "Kit home"], ["learn.html", C.home.doors[0].title], ["facilitator.html", C.home.doors[1].title], ["program.html", C.home.doors[2].title]]
      .concat(C.home.smallLinks);   // "Kit home" ADDED
    var ul = U.el("ul");
    items.forEach(function (it) { ul.appendChild(U.el("li", U.el("a", { href: it[0], "aria-current": it[0] === current ? "page" : null }, it[1]))); });
    var h = U.el("header.site-head", U.el("div.wrap", U.el("a.brand", { href: "index.html" }, C.title), U.el("nav", { "aria-label": "Kit" }, ul)));
    document.body.insertBefore(h, document.body.firstChild);
    var skip = U.el("a.skip", { href: "#main" }, "Skip to content");
    document.body.insertBefore(skip, h);
  };
  U.table = function (cols, rows, opts) {
    opts = opts || {};
    var t = U.el("table" + (opts.stack ? ".stack" : "") + (opts.cls ? "." + opts.cls : ""));
    if (opts.caption) t.appendChild(U.el("caption", opts.caption));
    t.appendChild(U.el("thead", U.el("tr", cols.map(function (c) { return U.el("th", { scope: "col" }, c); }))));
    var tb = U.el("tbody");
    rows.forEach(function (r) {
      var tr = U.el("tr", opts.rowAttrs ? opts.rowAttrs(r) : null);
      r.forEach(function (cell, k) {
        var tag = k === 0 && opts.rowHeads ? "th" : "td";
        var a = { "data-label": cols[k] }; if (tag === "th") a.scope = "row";
        tr.appendChild(U.el(tag, a, cell));
      });
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    return U.el("div.table-wrap", t);
  };
  U.markMissing = function () {
    /* Lets QA list every placeholder that is still on a page. */
    return U.$$("[data-asset].ph").map(function (n) { return n.getAttribute("data-asset"); });
  };

  /* A table that scrolls sideways must be reachable by keyboard: make its wrapper a focusable, named region only while it scrolls. */
  U.scrollables = function () {
    U.$$(".table-wrap").forEach(function (w) {
      if (w.scrollWidth > w.clientWidth + 1) {
        var cap = w.querySelector("caption"), sec = w.closest("section"), h = sec && sec.querySelector("h2, h3");
        w.setAttribute("tabindex", "0"); w.setAttribute("role", "region");
        w.setAttribute("aria-label", (cap && cap.textContent) || (h && h.textContent) || "Table");
      } else if (w.getAttribute("role") === "region") {
        w.removeAttribute("tabindex"); w.removeAttribute("role"); w.removeAttribute("aria-label");
      }
    });
  };
  if (typeof MutationObserver !== "undefined" && root.document) {
    var sT = null, sched = function () { clearTimeout(sT); sT = setTimeout(U.scrollables, 120); };
    root.addEventListener("resize", sched);
    root.addEventListener("load", sched);
    new MutationObserver(sched).observe(root.document.documentElement, { childList: true, subtree: true });
  }

  root.U = U;
})(window);
