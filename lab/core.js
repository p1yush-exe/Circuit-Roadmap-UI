/* CAO Lab — shared registry and helpers */
(function(){
"use strict";
const LAB = window.LAB = { sims: [], diagrams: [], nums: [] };
LAB.UCOLOR = { 1:"var(--c1)", 2:"var(--c2)", 3:"var(--c3)", 4:"var(--c4)", 5:"var(--c5)", 6:"var(--c6)", 7:"var(--c7)" };
LAB.UNAMES = { 1:"Digital Logic", 2:"Register Transfer", 3:"Basic Computer", 4:"CPU", 5:"Pipelining & Arithmetic", 6:"Memory", 7:"I/O & Multiprocessors" };

const U = LAB.u = {};
U.esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
U.bin = (v, w) => { v = Number(v); if (w) v = ((v % 2 ** w) + 2 ** w) % 2 ** w; let s = v.toString(2); return w ? s.padStart(w, "0") : s; };
U.hex = (v, w) => { let s = (Number(v) >>> 0).toString(16).toUpperCase(); return w ? s.padStart(w, "0").slice(-w) : s; };
U.group = (s, n = 4) => { s = String(s); let out = ""; for (let i = 0; i < s.length; i++) { if (i && (s.length - i) % n === 0) out += " "; out += s[i]; } return out; };
U.rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
U.pick = a => a[Math.floor(Math.random() * a.length)];
U.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
U.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
U.log2 = n => Math.log2(n);
U.round = (x, d = 2) => { const f = 10 ** d; return Math.round(x * f) / f; };
U.fmt = (x, d = 2) => { const r = U.round(x, d); return Number.isInteger(r) ? String(r) : r.toFixed(d).replace(/0+$/, "").replace(/\.$/, ""); };
U.toSigned = (v, w) => { v = ((v % 2 ** w) + 2 ** w) % 2 ** w; return v >= 2 ** (w - 1) ? v - 2 ** w : v; };
U.mask = (v, w) => ((v % 2 ** w) + 2 ** w) % 2 ** w;
U.css = (id, text) => { if (document.getElementById("css-" + id)) return; const s = document.createElement("style"); s.id = "css-" + id; s.textContent = text; document.head.appendChild(s); };
U.store = {
  get(k, d){ try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
};

/* bit toggles: renders <button class="bit"> for value v, width w (MSB first) */
U.bitsHTML = (v, w, opt = {}) => {
  let h = `<span class="bits" ${opt.id ? `id="${opt.id}"` : ""}>`;
  for (let i = w - 1; i >= 0; i--) {
    const b = (Math.floor(v / 2 ** i)) % 2;
    const cls = (opt.cls ? opt.cls(i) : "") + (opt.gapEvery && i !== w - 1 && (i + 1) % opt.gapEvery === 0 ? " gap" : "") + (opt.sm ? " sm" : "") + (opt.ro ? " ro" : "");
    h += `<button type="button" class="bit ${b ? "on" : ""} ${cls}" data-bit="${i}" ${opt.ro ? "tabindex=-1" : ""} title="bit ${i}">${b}</button>`;
  }
  return h + "</span>";
};
/* attach toggling to a container of .bit buttons; cb(newValue) */
U.bindBits = (el, get, set) => {
  el.addEventListener("click", e => {
    const b = e.target.closest(".bit"); if (!b || b.classList.contains("ro")) return;
    const i = +b.dataset.bit, v = get();
    set((Math.floor(v / 2 ** i) % 2) ? v - 2 ** i : v + 2 ** i);
  });
};

/* ---------- SVG helpers ---------- */
const S = LAB.svg = {};
S.wire = (pts, on, cls = "") => `<path class="wire ${on ? "hi" : ""} ${cls}" d="M${pts.map(p => p.join(" ")).join(" L")}"/>`;
S.dot = (x, y, on) => `<circle class="dot ${on ? "hi" : ""}" cx="${x}" cy="${y}" r="3.4"/>`;
S.text = (x, y, t, cls = "", anchor = "middle") => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}" dominant-baseline="middle">${t}</text>`;
S.box = (x, y, w, h, cls = "", rx = 6) => `<rect class="blk ${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
S.arrowHead = (x, y, dir = "r", on) => {
  const d = { r:[[0,0],[-9,-5],[-9,5]], l:[[0,0],[9,-5],[9,5]], d:[[0,0],[-5,-9],[5,-9]], u:[[0,0],[-5,9],[5,9]] }[dir];
  return `<path class="arrow ${on ? "hi" : ""}" d="M${d.map(p => (x + p[0]) + " " + (y + p[1])).join(" L")} Z"/>`;
};
S.arrow = (pts, on, cls = "") => {
  const a = pts[pts.length - 2], b = pts[pts.length - 1];
  const dir = b[0] > a[0] ? "r" : b[0] < a[0] ? "l" : b[1] > a[1] ? "d" : "u";
  return S.wire(pts, on, cls) + S.arrowHead(b[0], b[1], dir, on);
};
/* logic gate symbol. returns {s, a, b, o} (svg, input pin A, input pin B, output pin) */
S.gate = (type, x, y, w = 56, h = 40, on = false, label = "") => {
  type = type.toUpperCase();
  const bubble = /^(NOT|NAND|NOR|XNOR)$/.test(type);
  const bw = bubble ? w - 9 : w;
  const cls = `gate ${on ? "hi" : ""}`;
  let p = "", extra = "";
  if (type === "AND" || type === "NAND") p = `M${x} ${y} H${x + bw / 2} A${h / 2} ${h / 2} 0 0 1 ${x + bw / 2} ${y + h} H${x} Z`;
  else if (type === "OR" || type === "NOR" || type === "XOR" || type === "XNOR") {
    const xo = /X/.test(type) ? 7 : 0, x0 = x + xo;
    p = `M${x0} ${y} Q${x0 + bw * .32} ${y + h / 2} ${x0} ${y + h} Q${x0 + (bw - xo) * .62} ${y + h} ${x + bw} ${y + h / 2} Q${x0 + (bw - xo) * .62} ${y} ${x0} ${y} Z`;
    if (xo) extra = `<path class="gate" style="fill:none" d="M${x} ${y} Q${x + bw * .32} ${y + h / 2} ${x} ${y + h}"/>`;
  } else if (type === "NOT" || type === "BUF") p = `M${x} ${y + 2} L${x + bw} ${y + h / 2} L${x} ${y + h - 2} Z`;
  let s = `<path class="${cls}" d="${p}"/>` + extra;
  if (bubble) s += `<circle class="${cls}" cx="${x + bw + 4.5}" cy="${y + h / 2}" r="4.5"/>`;
  if (label) s += S.text(x + bw * .42, y + h / 2, label, "sm");
  const inset = /OR/.test(type) ? 6 : 0;
  const single = type === "NOT" || type === "BUF";
  return { s, a: [x + inset, single ? y + h / 2 : y + h * .28], b: [x + inset, y + h * .72], o: [x + w, y + h / 2] };
};
S.wrap = (w, h, inner, extra = "") => `<svg class="dg" viewBox="0 0 ${w} ${h}" ${extra} xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
/* a MUX/trapezoid block pointing right */
S.mux = (x, y, w, h, cls = "") => `<path class="blk ${cls}" d="M${x} ${y} L${x + w} ${y + h * .18} L${x + w} ${y + h * .82} L${x} ${y + h} Z"/>`;

/* ---------- boolean expression parser (for numericals & K-map) ---------- */
/* supports: A B' (A+B) A·B A*B A&B A|B !A ~A A^B (xor), juxtaposition = AND, ' = NOT */
U.parseBool = (src, vars) => {
  const s = src.replace(/\s+/g, "").replace(/[’`´]/g, "'").replace(/[·∙*&∧]/g, ".").replace(/[|∨]/g, "+").replace(/⊕/g, "^");
  let i = 0;
  const peek = () => s[i];
  function expr(){ let v = xorT(); while (peek() === "+") { i++; const r = xorT(); const l = v; v = env => l(env) || r(env); } return v; }
  function xorT(){ let v = term(); while (peek() === "^") { i++; const r = term(); const l = v; v = env => l(env) !== r(env); } return v; }
  function term(){
    let v = factor();
    while (i < s.length && peek() !== "+" && peek() !== ")" && peek() !== "^") {
      if (peek() === ".") i++;
      const r = factor(); const l = v; v = env => l(env) && r(env);
    }
    return v;
  }
  function factor(){
    let v;
    const c = peek();
    if (c === "!" || c === "~") { i++; const f = factor(); v = env => !f(env); }
    else if (c === "(") { i++; v = expr(); if (peek() !== ")") throw new Error("missing )"); i++; }
    else if (c === "0" || c === "1") { i++; const k = c === "1"; v = () => k; }
    else if (c && /[A-Za-z]/.test(c)) {
      i++; const name = c.toUpperCase();
      if (!vars.includes(name)) throw new Error("unknown variable " + c);
      v = env => !!env[name];
    } else throw new Error("unexpected '" + (c || "end") + "'");
    while (peek() === "'") { i++; const f = v; v = env => !f(env); }
    return v;
  }
  if (!s) throw new Error("empty");
  const f = expr();
  if (i !== s.length) throw new Error("unexpected '" + s[i] + "'");
  return f;
};
U.truth = (f, vars) => { const out = []; const n = vars.length; for (let m = 0; m < 2 ** n; m++) { const env = {}; vars.forEach((v, k) => env[v] = !!((m >> (n - 1 - k)) & 1)); out.push(f(env) ? 1 : 0); } return out; };
U.literalCount = src => (src.match(/[A-Za-z]/g) || []).length;

/* ---------- Quine–McCluskey minimiser (n ≤ 6) ---------- */
/* returns array of implicants {mask, val} where mask bit 1 = variable present */
U.minimize = (n, ones, dcs = []) => {
  const all = new Set([...ones, ...dcs]);
  if (!ones.length) return [];
  if (ones.length + dcs.length === 2 ** n && ones.length) return [{ mask: 0, val: 0 }];
  let cur = new Map();
  all.forEach(m => cur.set(((2 ** n - 1) << 8 | m) + "", { mask: 2 ** n - 1, val: m }));
  const primes = [];
  while (cur.size) {
    const next = new Map(), used = new Set();
    const arr = [...cur.values()];
    for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) {
      const a = arr[i], b = arr[j];
      if (a.mask !== b.mask) continue;
      const diff = a.val ^ b.val;
      if (diff && !(diff & (diff - 1))) {
        const imp = { mask: a.mask & ~diff, val: a.val & ~diff };
        next.set((imp.mask << 8 | imp.val) + "", imp);
        used.add(i); used.add(j);
      }
    }
    arr.forEach((a, i) => { if (!used.has(i)) primes.push(a); });
    cur = next;
  }
  const covers = (p, m) => (m & p.mask) === p.val;
  const P = primes.filter(p => ones.some(m => covers(p, m)));
  const lits = p => { let c = 0, x = p.mask; while (x) { c += x & 1; x >>= 1; } return c; };
  let best = null;
  const search = (chosen, uncovered) => {
    if (best && chosen.length > best.length) return;
    if (!uncovered.length) {
      const cost = chosen.length * 100 + chosen.reduce((s, p) => s + lits(p), 0);
      const bcost = best ? best.length * 100 + best.reduce((s, p) => s + lits(p), 0) : Infinity;
      if (cost < bcost) best = chosen.slice();
      return;
    }
    if (best && chosen.length + 1 > best.length && best.length === chosen.length) return;
    let pivot = uncovered[0], opts = null;
    for (const m of uncovered) { const o = P.filter(p => covers(p, m)); if (!opts || o.length < opts.length) { opts = o; pivot = m; } }
    opts.sort((a, b) => lits(a) - lits(b));
    for (const p of opts) { chosen.push(p); search(chosen, uncovered.filter(m => !covers(p, m))); chosen.pop(); }
  };
  search([], ones.slice());
  return best || [];
};
U.impText = (imp, vars) => {
  const n = vars.length; let t = "";
  if (!imp.mask) return "1";
  for (let k = 0; k < n; k++) { const bit = 1 << (n - 1 - k); if (imp.mask & bit) t += vars[k] + ((imp.val & bit) ? "" : "'"); }
  return t;
};
U.impSumText = (imp, vars) => { /* for POS: complement literals, OR them */
  const n = vars.length; const parts = [];
  for (let k = 0; k < n; k++) { const bit = 1 << (n - 1 - k); if (imp.mask & bit) parts.push(vars[k] + ((imp.val & bit) ? "'" : "")); }
  return parts.length > 1 ? "(" + parts.join(" + ") + ")" : parts[0] || "0";
};
U.impCovers = (imp, m) => (m & imp.mask) === imp.val;

/* ---------- RPN (shunting-yard) ---------- */
U.toRPN = src => {
  const toks = src.replace(/\s+/g, "").match(/[A-Za-z]\w*|\d+(\.\d+)?|[-+*/^()]/g) || [];
  const prec = { "+":1, "-":1, "*":2, "/":2, "^":3 }, out = [], st = [], steps = [];
  for (const t of toks) {
    if (/^[A-Za-z\d]/.test(t)) out.push(t);
    else if (t === "(") st.push(t);
    else if (t === ")") { while (st.length && st[st.length - 1] !== "(") out.push(st.pop()); if (!st.length) throw new Error("unbalanced )"); st.pop(); }
    else { while (st.length && st[st.length - 1] !== "(" && (prec[st[st.length - 1]] > prec[t] || (prec[st[st.length - 1]] === prec[t] && t !== "^"))) out.push(st.pop()); st.push(t); }
    steps.push({ tok: t, out: out.join(" "), stack: st.join(" ") });
  }
  while (st.length) { const t = st.pop(); if (t === "(") throw new Error("unbalanced ("); out.push(t); }
  steps.push({ tok: "end", out: out.join(" "), stack: "" });
  return { rpn: out, steps };
};
})();
