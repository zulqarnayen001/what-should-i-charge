/* Pricing engine: the arithmetic behind the Price Builder, the job aid and the end-of-term ledger.
   Pure functions, no DOM. Unit-tested in prototype/tools/test_engine.mjs against SCRIPT.md "Worked numbers". */
(function (root) {
  "use strict";
  var FEE = 0.03;

  function num(v) {
    if (v === null || v === undefined) return NaN;
    if (typeof v === "number") return v;
    var s = String(v).trim().replace(/[$,\s]/g, "");
    if (s === "") return NaN;
    if (/^\.\d+$/.test(s)) s = "0" + s;
    return /^-?\d*\.?\d+$/.test(s) ? parseFloat(s) : NaN;
  }
  function r2(x) { return Math.round(x * 100) / 100; }
  function sum(arr) { var t = 0; for (var i = 0; i < arr.length; i++) { var n = num(arr[i]); if (!isNaN(n)) t += n; } return t; }

  /* f: {shoot|event, editing, driving, admin, rate, gas, gear, software, phone, margin (percent)} */
  function compute(f, opts) {
    opts = opts || {};
    var fee = opts.fee == null ? FEE : opts.fee;
    var hours = sum([f.shoot != null ? f.shoot : f.event, f.editing, f.driving, f.admin]);
    var rate = num(f.rate);
    var pay = isNaN(rate) ? NaN : r2(hours * rate);
    var overhead = sum([f.gear, f.software, f.phone]);
    var direct = sum([f.gas]);
    var cost = isNaN(pay) ? NaN : r2(pay + direct + overhead);
    var floorExact = isNaN(cost) ? NaN : r2(cost / (1 - fee));
    var m = num(f.margin);
    var withMargin = (isNaN(cost) || isNaN(m)) ? NaN : r2(cost * (1 + m / 100));
    var suggestedExact = isNaN(withMargin) ? NaN : r2(withMargin / (1 - fee));
    return {
      hours: hours, pay: pay, overhead: overhead, direct: direct, cost: cost,
      floorExact: floorExact,
      floorUp5: isNaN(floorExact) ? NaN : Math.ceil(floorExact / 5) * 5,         /* Leah: 223.71 -> 225 */
      floorAbout: isNaN(floorExact) ? NaN : Math.round(floorExact),              /* College: 227.84 -> about 228 */
      withMargin: withMargin, suggestedExact: suggestedExact,
      suggestedAbout: isNaN(suggestedExact) ? NaN : Math.round(suggestedExact / 10) * 10   /* 257.27 -> about 260 */
    };
  }

  /* Effective pay an hour: (price after fee - non-pay costs) / hours */
  function hourly(price, nonPay, hours, fee) {
    fee = fee == null ? FEE : fee;
    return r2((price * (1 - fee) - nonPay) / hours);
  }

  /* Band feedback for Try step 5 */
  function priceBand(p) {
    p = num(p);
    if (isNaN(p)) return null;
    if (p < 225) return "under";
    if (p < 250) return "thin";
    if (p <= 300) return "ok";
    return "high";
  }

  /* ---------- The call with Marc (checks 3, 4, 5) ----------
     c3: quote option A $120 | B $180 | C $240 (right) | D $300.
     A or B: Marc books at once, so check 4 is never reached. C or D: Marc asks for $150 (check 4).
     c4: A $150 | B $200 smaller package (right) | C walk away: no deal, check 5 never reached | D $150 (first one, then the rest).
     c5: A, B, C paid at the end of term | D 25% deposit, then each month's events within 30 days (right). */
  var QUOTES = { A: 120, B: 180, C: 240, D: 300 };
  function callOutcome(c3, c4, c5) {
    var o = { price: null, small: false, deal: true, terms: null, reached: { c3: true, c4: false, c5: false }, marks: {}, ended: false };
    if (!c3) return o;
    o.marks.c3 = c3 === "C" ? "first" : "missed";
    if (c3 === "A" || c3 === "B") { o.price = QUOTES[c3]; o.marks.c4 = "notreached"; }
    else {
      o.reached.c4 = true;
      if (!c4) return o;
      o.marks.c4 = c4 === "B" ? "first" : "missed";
      if (c4 === "C") { o.deal = false; o.price = null; o.marks.c5 = "notreached"; o.ended = true; return o; }
      o.price = c4 === "B" ? 200 : 150; o.small = c4 === "B";
    }
    o.reached.c5 = true;
    if (!c5) return o;
    o.marks.c5 = c5 === "D" ? "first" : "missed";
    o.terms = c5 === "D" ? "deposit" : "end";
    o.ended = true;
    return o;
  }
  /* The next call turn after the learner's last choice: "c3" | "c4" | "c5" | "end" */
  function callNext(c3, c4, c5) {
    if (!c3) return "c3";
    var o = callOutcome(c3, c4, c5);
    if (o.reached.c4 && !c4) return "c4";
    if (!o.deal) return "end";
    if (!c5) return "c5";
    return "end";
  }

  /* Money received by March 1: the 25% deposit on the whole term, plus January's invoices
     (75% of each January event, paid within 30 days), after the 3% fee. Paid at the end of term: $0. */
  var SCHEDULE = [3, 3, 2, 2];   /* Jan, Feb, Mar, Apr */
  function byMarch(price, events, deposit) {
    if (!deposit || !price) return 0;
    return r2((0.25 * events * price + 0.75 * SCHEDULE[0] * price) * (1 - FEE));
  }

  /* End-of-term ledger from what actually happened in the call */
  function ledger(o) {
    if (!o || !o.deal || !o.price) return { deal: false, events: 0, hours: 0, price: 0, earned: 0, eff: 0, cash: 0, tier: "none", small: false };
    var events = 10, nonPay = 46;
    var hours = o.small ? 55 : 70;
    var floorExact = o.small ? 189.18 : 227.84;
    var earned = r2(events * (o.price * (1 - FEE) - nonPay));
    var eff = r2(earned / hours);
    var deposit = o.terms === "deposit";
    var cash = byMarch(o.price, events, deposit);
    var under = o.price < floorExact;
    var tier = under ? "poor" : (deposit ? "good" : "mid");
    return { deal: true, price: o.price, small: o.small, events: events, hours: hours, earned: earned, eff: eff, cash: cash, tier: tier, floor: floorExact, deposit: deposit };
  }

  /* Check 2: the lowest price per event (227 to 235 is right) */
  function check2(v) { v = num(v); return !isNaN(v) && v >= 227 && v <= 235; }
  /* Check 6: one box's full cost (73 to 75 is right). Returns "right" | "34" | "68" | "28" | "other" */
  function check6(v) {
    v = num(v);
    if (!isNaN(v) && v >= 73 && v <= 75) return "right";
    if (v === 34 || v === 68 || v === 28) return String(v);
    return "other";
  }

  /* Pass rule: 6 of 7 right on the first try, checks 2 and 4 required. "Not reached" counts as not right.
     marks: {c1: 'first' | 'missed' | 'notreached' | undefined, ...} */
  function passRule(marks) {
    var n = 0;
    for (var i = 1; i <= 7; i++) if (marks["c" + i] === "first") n++;
    var pass = n >= 6 && marks.c2 === "first" && marks.c4 === "first";
    return { first: n, pass: pass, score: Math.round(n / 7 * 100) };
  }

  /* Retake: the finished attempt goes into the history (compact), checks 1 to 7 and the call clear, the attempt number goes up.
     Earlier attempts stay on record. Works on the saved-state object; returns it. */
  function newAttempt(st) {
    var n = st.attempt || 1, marks = "";
    for (var i = 1; i <= 7; i++) { var c = st.checks && st.checks["c" + i]; marks += c && c.status === "first" ? "F" : (c && c.status === "notreached" ? "N" : (c && c.status ? "M" : "-")); }
    st.history = st.history || [];
    st.history.push({ n: n, marks: marks, pass: !!(st.result && st.result.pass), tier: st.tier || null });
    st.attempt = n + 1;
    st.checks = {}; st.call = null; st.tier = null; st.calendarFilled = false; st.resultLogged = false; st.result = null;
    return st;
  }
  /* Marks for attempt 1 (the program page's "You"): from the history if a retake happened */
  function firstAttemptMarks(st) {
    var out = {}, h = st.history && st.history[0];
    for (var i = 1; i <= 7; i++) {
      if (h) { var ch = h.marks.charAt(i - 1); out["c" + i] = ch === "F" ? "first" : ch === "N" ? "notreached" : ch === "M" ? "missed" : null; }
      else { var c = st.checks && st.checks["c" + i]; out["c" + i] = c && c.status ? c.status : null; }
    }
    return out;
  }

  function money(x, cents) {
    if (isNaN(x)) return "–";
    var neg = x < 0; x = Math.abs(x);
    var s = cents ? x.toFixed(2) : String(Math.round(x));
    var parts = s.split("."); parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (neg ? "-$" : "$") + parts.join(".");
  }

  var E = { FEE: FEE, num: num, r2: r2, compute: compute, hourly: hourly, priceBand: priceBand, callOutcome: callOutcome, callNext: callNext, byMarch: byMarch, ledger: ledger, check2: check2, check6: check6, passRule: passRule, newAttempt: newAttempt, firstAttemptMarks: firstAttemptMarks, money: money };
  root.WSICEngine = E;
  if (typeof module !== "undefined" && module.exports) { module.exports = E; }
})(typeof window !== "undefined" ? window : globalThis);
