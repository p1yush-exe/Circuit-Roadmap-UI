/* CAO Lab — Unit 1 simulations */
(function(){
"use strict";
const { u: U, svg: S } = LAB;
const add = o => LAB.sims.push(o);
const DIG = "0123456789ABCDEF";

/* ============================================================ base converter */
add({ id: "base", unit: 1, sheet: "1.1", title: "Number base converter",
desc: "Type a number in any base. See it in all four bases, with the exact working: weighted sum, repeated division for the integer part, repeated multiplication for the fraction, and 3/4-bit grouping.",
render(el){
  let base = 10, target = 2;
  el.innerHTML = `
    <div class="row">
      <label class="ctl"><span>Number</span><input class="in mono w160" id="v" value="37.0625" spellcheck="false"></label>
      <span class="ctl"><span>Input base</span><span class="seg" id="b">${[2,8,10,16].map(b => `<button data-b="${b}">${b}</button>`).join("")}</span></span>
      <span class="ctl"><span>Show steps to</span><span class="seg" id="t">${[2,8,10,16].map(b => `<button data-b="${b}">${b}</button>`).join("")}</span></span>
    </div>
    <div id="out"></div>`;
  const $ = s => el.querySelector(s);
  const parse = (str, b) => {
    str = str.trim().toUpperCase();
    if (!/^[0-9A-F]*(\.[0-9A-F]*)?$/.test(str) || !str || str === ".") throw new Error("Only digits and one point, please.");
    const [ip, fp = ""] = str.split(".");
    let int = 0, frac = 0;
    for (const c of ip) { const d = DIG.indexOf(c); if (d >= b) throw new Error(`Digit ${c} is not allowed in base ${b}.`); int = int * b + d; }
    for (let k = 0; k < fp.length; k++) { const d = DIG.indexOf(fp[k]); if (d >= b) throw new Error(`Digit ${fp[k]} is not allowed in base ${b}.`); frac += d * b ** -(k + 1); }
    if (int > Number.MAX_SAFE_INTEGER) throw new Error("Too large.");
    return { int, frac, ip: ip || "0", fp };
  };
  const conv = (int, frac, b, maxF = 10) => {
    let s = int.toString(b).toUpperCase(), f = "", x = frac, k = 0;
    while (x > 1e-12 && k < maxF) { x *= b; const d = Math.floor(x + 1e-12); f += DIG[d]; x -= d; k++; }
    return { s: f ? s + "." + f : s, exact: x <= 1e-12 };
  };
  function draw(){
    el.querySelectorAll("#b button").forEach(x => x.classList.toggle("on", +x.dataset.b === base));
    el.querySelectorAll("#t button").forEach(x => x.classList.toggle("on", +x.dataset.b === target));
    let p;
    try { p = parse($("#v").value, base); } catch (e) { $("#out").innerHTML = `<p class="nomsg">${U.esc(e.message)}</p>`; return; }
    const res = {}; [2, 8, 10, 16].forEach(b => res[b] = b === 10 ? { s: U.fmt(p.int + p.frac, 10), exact: true } : conv(p.int, p.frac, b));
    let h = `<div class="card"><h3>Value in every base</h3><table class="tbl"><tr><th>Base</th><th>Value</th></tr>
      ${[2, 8, 10, 16].map(b => `<tr class="${b === base ? "hi" : ""}"><td>${b}</td><td class="mono">${res[b].s}${res[b].exact ? "" : " …"}</td></tr>`).join("")}</table></div>`;
    /* weighted sum to decimal */
    if (base !== 10) {
      const terms = [];
      [...p.ip].forEach((c, i) => { const pw = p.ip.length - 1 - i; const d = DIG.indexOf(c); if (d) terms.push(`${d}×${base}<sup>${pw}</sup>`); });
      [...p.fp].forEach((c, i) => { const d = DIG.indexOf(c); if (d) terms.push(`${d}×${base}<sup>−${i + 1}</sup>`); });
      h += `<div class="card"><h3>Base ${base} → decimal (weighted sum)</h3><div class="mono">${terms.join(" + ") || "0"} = <b>${res[10].s}</b></div></div>`;
    }
    if (target !== 10) {
      let rows = "", q = p.int;
      if (q === 0) rows = `<tr><td class="mono">0</td><td class="mono">0</td><td class="mono">0</td></tr>`;
      while (q > 0) { rows += `<tr><td class="mono">${q} ÷ ${target}</td><td class="mono">${Math.floor(q / target)}</td><td class="mono"><b>${DIG[q % target]}</b></td></tr>`; q = Math.floor(q / target); }
      let frows = "", x = p.frac, k = 0;
      while (x > 1e-12 && k < 8) { const y = x * target, d = Math.floor(y + 1e-12); frows += `<tr><td class="mono">${U.fmt(x, 8)} × ${target}</td><td class="mono">${U.fmt(y, 8)}</td><td class="mono"><b>${DIG[d]}</b></td></tr>`; x = y - d; k++; }
      h += `<div class="grid2"><div class="card"><h3>Integer part: divide by ${target}</h3><table class="tbl"><tr><th>Divide</th><th>Quotient</th><th>Remainder</th></tr>${rows}</table><p class="hint" style="margin-top:6px">Read remainders <b>bottom → top</b>: ${conv(p.int, 0, target).s}</p></div>
        <div class="card"><h3>Fraction: multiply by ${target}</h3>${frows ? `<table class="tbl"><tr><th>Multiply</th><th>Result</th><th>Digit</th></tr>${frows}</table><p class="hint" style="margin-top:6px">Read integer digits <b>top → bottom</b>: .${conv(0, p.frac, target, 8).s.split(".")[1] || "0"}${x > 1e-12 ? " (continues…)" : ""}</p>` : `<p class="muted">No fractional part.</p>`}</div></div>`;
    }
    const b2 = res[2].s, [bi, bf = ""] = b2.split(".");
    const grp = (n) => { const ii = bi.padStart(Math.ceil(bi.length / n) * n, "0"), ff = bf ? bf.padEnd(Math.ceil(bf.length / n) * n, "0") : "";
      const gi = ii.match(new RegExp(`.{${n}}`, "g")), gf = ff ? ff.match(new RegExp(`.{${n}}`, "g")) : [];
      return `<span class="mono">${gi.join(" ")}${gf.length ? " . " + gf.join(" ") : ""}</span> → <b class="mono">${gi.map(g => DIG[parseInt(g, 2)]).join("")}${gf.length ? "." + gf.map(g => DIG[parseInt(g, 2)]).join("") : ""}</b>`; };
    h += `<div class="card"><h3>Binary grouping (pad outward from the point)</h3><div>Octal (3s): ${grp(3)}</div><div style="margin-top:6px">Hex (4s): ${grp(4)}</div></div>`;
    $("#out").innerHTML = h;
  }
  $("#v").addEventListener("input", draw);
  $("#b").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
    try { const p = parse($("#v").value, base); const nb = +b.dataset.b; $("#v").value = nb === 10 ? U.fmt(p.int + p.frac, 10) : conv(p.int, p.frac, nb).s; base = nb; } catch (_) { base = +b.dataset.b; }
    draw(); });
  $("#t").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { target = +b.dataset.b; draw(); } });
  draw();
}});

/* ============================================================ signed numbers */
add({ id: "signed", unit: 1, sheet: "1.2", title: "Signed numbers & 2's complement overflow",
desc: "Flip bits to see one pattern read four ways. Then add or subtract in 2's complement and watch the carries into and out of the sign bit decide overflow.",
render(el){
  let n = 4, v = 0b1100, A = 7, B = 5, op = "+";
  el.innerHTML = `
    <div class="card"><h3>One bit pattern, four meanings</h3>
      <div class="row"><span class="seg" id="n"><button data-n="4">4-bit</button><button data-n="8">8-bit</button></span><span id="bits"></span></div>
      <div id="interp" style="margin-top:12px"></div></div>
    <div class="card"><h3>2's complement add / subtract</h3>
      <div class="row">
        <label class="ctl"><span>A</span><input class="in mono w80" id="a" type="number" value="7"></label>
        <span class="seg" id="op"><button data-op="+">+</button><button data-op="-">−</button></span>
        <label class="ctl"><span>B</span><input class="in mono w80" id="bb" type="number" value="5"></label>
        <span class="muted" id="rng"></span>
      </div>
      <div id="sum" style="margin-top:12px"></div></div>`;
  const $ = s => el.querySelector(s);
  const interp = (x) => {
    const msb = Math.floor(x / 2 ** (n - 1)), mag = x % 2 ** (n - 1);
    const sm = msb ? (mag ? "−" + mag : "−0") : "+" + mag;
    const oc = msb ? (x === 2 ** n - 1 ? "−0" : "−" + (2 ** n - 1 - x)) : "+" + x;
    const tc = U.toSigned(x, n);
    return { un: x, sm, oc, tc: (tc >= 0 ? "+" : "") + tc };
  };
  function drawTop(){
    el.querySelectorAll("#n button").forEach(b => b.classList.toggle("on", +b.dataset.n === n));
    $("#bits").innerHTML = U.bitsHTML(v, n, { cls: i => i === n - 1 ? "s" : "", gapEvery: n === 8 ? 4 : 0 });
    const r = interp(v);
    let h = `<table class="tbl"><tr><th>Unsigned</th><th>Sign-magnitude</th><th>1's complement</th><th>2's complement</th></tr>
      <tr><td class="mono big-out">${r.un}</td><td class="mono big-out">${r.sm}</td><td class="mono big-out">${r.oc}</td><td class="mono big-out">${r.tc}</td></tr></table>
      <p class="hint" style="margin-top:4px">Ranges for ${n} bits: sign-mag & 1's: −${2 ** (n - 1) - 1} … +${2 ** (n - 1) - 1} (two zeros) · 2's: −${2 ** (n - 1)} … +${2 ** (n - 1) - 1} (one zero)</p>`;
    if (n === 4) {
      h += `<div class="tbl-wrap"><table class="tbl" style="margin-top:8px"><tr><th>Pattern</th>${[...Array(16)].map((_, i) => `<th class="mono" style="${i === v ? "background:var(--accent-soft)" : ""}">${U.bin(i, 4)}</th>`).join("")}</tr>
        ${[["S-M","sm"],["1's","oc"],["2's","tc"]].map(([lab, k]) => `<tr><td>${lab}</td>${[...Array(16)].map((_, i) => `<td class="mono c" style="${i === v ? "background:var(--accent-soft);font-weight:700" : ""}">${interp(i)[k]}</td>`).join("")}</tr>`).join("")}</table></div>`;
    }
    $("#interp").innerHTML = h;
  }
  function drawSum(){
    el.querySelectorAll("#op button").forEach(b => b.classList.toggle("on", b.dataset.op === op));
    const lo = -(2 ** (n - 1)), hi = 2 ** (n - 1) - 1;
    $("#rng").textContent = `(each must fit in ${lo} … ${hi})`;
    A = parseInt($("#a").value, 10); B = parseInt($("#bb").value, 10);
    if (isNaN(A) || isNaN(B) || A < lo || A > hi || B < lo || B > hi) { $("#sum").innerHTML = `<p class="nomsg">A and B must be integers in ${lo} … ${hi} for ${n} bits.</p>`; return; }
    const a = U.mask(A, n), b0 = U.mask(B, n), b = op === "+" ? b0 : U.mask(-B, n);
    let c = 0, carries = [0], sum = 0;
    for (let i = 0; i < n; i++) { const s = ((a >> i) & 1) + ((b >> i) & 1) + c; sum |= (s & 1) << i; c = s >> 1; carries.push(c); }
    const cin = carries[n - 1], cout = carries[n], V = cin ^ cout;
    const res = U.toSigned(sum, n), truth = op === "+" ? A + B : A - B;
    const row = (lab, val, cls = "") => `<tr><td>${lab}</td>${[...Array(n)].map((_, k) => `<td class="mono c ${cls}">${(val >> (n - 1 - k)) & 1}</td>`).join("")}</tr>`;
    let h = `<div class="tbl-wrap"><table class="tbl" style="width:auto"><tr><td class="muted">carry in</td>${[...Array(n)].map((_, k) => `<td class="mono c muted" style="${n - 1 - k === n - 1 ? "outline:2px solid var(--star);outline-offset:-2px" : ""}">${carries[n - 1 - k]}</td>`).join("")}<td class="mono c muted" style="outline:2px solid var(--star);outline-offset:-2px">C<sub>out</sub>=${cout}</td></tr>
      ${row("A = " + A, a)}
      ${op === "+" ? row("B = " + B, b) : row(`−B = 2's(${U.bin(b0, n)})`, b)}
      <tr><td><b>Sum</b></td>${[...Array(n)].map((_, k) => `<td class="mono c" style="font-weight:700">${(sum >> (n - 1 - k)) & 1}</td>`).join("")}</tr></table></div>
      <div class="result-line"><span>Carry into sign bit = <b>${cin}</b>, carry out = <b>${cout}</b></span>
      ${V ? `<span class="pill bad">Overflow (V = ${cin} ⊕ ${cout} = 1)</span>` : `<span class="pill good">No overflow (V = 0)</span>`}</div>
      <p style="margin:8px 0 0">Result bits read as <b>${res}</b>${V ? `, but the true answer ${truth} doesn't fit in ${n} bits.` : ` = ${A} ${op === "+" ? "+" : "−"} ${B}. Carry out is ignored.`}</p>`;
    $("#sum").innerHTML = h;
  }
  U.bindBits($("#bits"), () => v, x => { v = x; drawTop(); });
  $("#n").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; n = +b.dataset.n; v = U.mask(v, n); drawTop(); drawSum(); });
  $("#op").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { op = b.dataset.op; drawSum(); } });
  $("#a").addEventListener("input", drawSum); $("#bb").addEventListener("input", drawSum);
  drawTop(); drawSum();
}});

/* ============================================================ IEEE 754 */
add({ id: "ieee", unit: 1, sheet: "1.3", title: "IEEE 754 single precision",
desc: "Type a decimal number, or click any of the 32 bits. Red = sign, blue = 8-bit biased exponent (bias 127), teal = 23-bit mantissa with the hidden leading 1.",
render(el){
  const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
  el.innerHTML = `<div class="row"><label class="ctl"><span>Decimal</span><input class="in mono w160" id="d" value="-10.25"></label>
    <span class="row" style="gap:6px">${["4.5","-10.25","0.15625","1","-0.75","85.125"].map(x => `<button class="btn sm" data-x="${x}">${x}</button>`).join("")}</span></div>
    <div class="card"><h3>32 bits</h3><div id="bits"></div><div class="row" style="margin-top:8px;font-size:12.5px;gap:16px"><span><b style="color:var(--c1)">S</b> 1 bit</span><span><b style="color:var(--c4)">E</b> 8 bits</span><span><b style="color:var(--c6)">M</b> 23 bits</span><span class="muted" id="hex"></span></div></div>
    <div id="out"></div>`;
  const $ = s => el.querySelector(s);
  function draw(fromBits){
    const w = u32[0] >>> 0;
    $("#bits").innerHTML = U.bitsHTML(w, 32, { sm: true, cls: i => (i === 31 ? "s" : i >= 23 ? "e" : "m") + (i === 30 || i === 22 ? " gap" : "") });
    $("#hex").textContent = "Hex: " + U.hex(w, 8).replace(/(.{4})/, "$1 ");
    const s = w >>> 31, E = (w >>> 23) & 255, M = w & 0x7fffff;
    const mb = U.bin(M, 23), mt = mb.replace(/0+$/, "");
    let form = "", kind = "Normalised";
    if (E === 0 && M === 0) { kind = "Zero"; form = (s ? "−" : "+") + "0"; }
    else if (E === 255) { kind = M ? "NaN" : "Infinity"; form = M ? "NaN" : (s ? "−∞" : "+∞"); }
    else if (E === 0) { kind = "Denormalised"; form = `(−1)<sup>${s}</sup> × 0.${mt || "0"} × 2<sup>−126</sup>`; }
    else form = `(−1)<sup>${s}</sup> × 1.${mt || "0"}₂ × 2<sup>${E} − 127</sup> = ${s ? "−" : ""}1.${mt || "0"}₂ × 2<sup>${E - 127}</sup>`;
    const val = f32[0];
    if (fromBits) $("#d").value = Number.isFinite(val) ? String(+val.toPrecision(9)) : String(val);
    let steps = "";
    if (kind === "Normalised") {
      const e = E - 127;
      steps = `<ol style="margin:0;padding-left:20px">
        <li>Sign: number is ${s ? "negative → <b>S = 1</b>" : "positive → <b>S = 0</b>"}</li>
        <li>Normalise: |x| = <span class="mono">1.${mt || "0"} × 2<sup>${e}</sup></span>${e > 0 ? ` (point moved ${e} place${e > 1 ? "s" : ""} left)` : e < 0 ? ` (point moved ${-e} place${e < -1 ? "s" : ""} right)` : ""}</li>
        <li>Biased exponent: ${e} + 127 = <b>${E}</b> = <span class="mono">${U.bin(E, 8)}</span></li>
        <li>Mantissa: bits after the point, padded to 23: <span class="mono">${mb}</span></li>
        <li>Pack S | E | M → <span class="mono">${s} ${U.bin(E, 8)} ${mb}</span> = <b class="mono">${U.hex(w, 8)}</b>₁₆</li></ol>`;
    }
    $("#out").innerHTML = `<div class="grid2"><div class="card"><h3>Fields</h3>
      <table class="tbl"><tr><th>Field</th><th>Bits</th><th>Value</th></tr>
      <tr><td>Sign</td><td class="mono">${s}</td><td>${s ? "negative" : "positive"}</td></tr>
      <tr><td>Exponent</td><td class="mono">${U.bin(E, 8)}</td><td>${E}${kind === "Normalised" ? ` → actual ${E - 127}` : ""}</td></tr>
      <tr><td>Mantissa</td><td class="mono" style="font-size:11px">${mb}</td><td>${kind === "Normalised" ? "1." : "0."}${mt || "0"}</td></tr></table>
      <p style="margin:8px 0 0"><span class="pill acc">${kind}</span></p></div>
      <div class="card"><h3>Value</h3><div class="big-out" style="font-size:18px">${form}</div><div class="big-out" style="margin-top:8px">= ${Number.isFinite(val) ? +val.toPrecision(9) : val}</div>
      <p class="hint">Stored value is the nearest float32, so 0.1 shows as 0.100000001.</p></div></div>
      ${steps ? `<div class="card"><h3>Encoding steps</h3>${steps}</div>` : ""}`;
  }
  const fromDec = () => { const x = parseFloat($("#d").value); if (!isNaN(x)) { f32[0] = x; draw(false); } };
  $("#d").addEventListener("input", fromDec);
  el.querySelectorAll("[data-x]").forEach(b => b.onclick = () => { $("#d").value = b.dataset.x; fromDec(); });
  U.bindBits($("#bits"), () => u32[0] >>> 0, x => { u32[0] = x >>> 0; draw(true); });
  fromDec();
}});

/* ============================================================ logic gates */
add({ id: "gates", unit: 1, sheet: "1.4", title: "Logic gates playground",
desc: "Toggle A and B. Every gate updates at once, with its symbol, expression and truth table row. Good for memorising the shapes and which row gives 1.",
render(el){
  let A = 0, B = 1;
  const G = [["AND","AB",(a,b)=>a&b],["OR","A + B",(a,b)=>a|b],["NOT","A'",a=>1-a],["BUF","A",a=>a],["NAND","(AB)'",(a,b)=>1-(a&b)],["NOR","(A + B)'",(a,b)=>1-(a|b)],["XOR","A ⊕ B",(a,b)=>a^b],["XNOR","(A ⊕ B)'",(a,b)=>1-(a^b)]];
  U.css("gates", `.gcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}.gcard{background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:10px 12px}.gcard h4{margin:0;font-size:14px;display:flex;justify-content:space-between;align-items:center}.gcard .ex{font:13px var(--mono);color:var(--ink-2)}.tt{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;margin-top:6px;font:11.5px var(--mono);text-align:center}.tt span{background:var(--surface);border:1px solid var(--line);border-radius:5px;padding:1px 0}.tt span.cur{border-color:var(--accent);background:var(--accent-soft);font-weight:700}`);
  el.innerHTML = `<div class="row"><button class="btn" id="a"></button><button class="btn" id="b"></button><span class="muted">Click to toggle inputs</span></div><div class="gcards" id="g" style="margin-top:14px"></div>`;
  const $ = s => el.querySelector(s);
  function draw(){
    $("#a").innerHTML = `A = <b class="mono">${A}</b> <span class="led ${A ? "on" : ""}"></span>`;
    $("#b").innerHTML = `B = <b class="mono">${B}</b> <span class="led ${B ? "on" : ""}"></span>`;
    $("#g").innerHTML = G.map(([name, ex, f]) => {
      const single = name === "NOT" || name === "BUF", y = f(A, B), g = S.gate(name, 50, 14, 62, 42, y === 1);
      const wires = single ? S.wire([[10, g.a[1]], g.a], A) : S.wire([[10, g.a[1]], g.a], A) + S.wire([[10, g.b[1]], g.b], B);
      const svg = S.wrap(170, 70, wires + g.s + S.wire([g.o, [160, g.o[1]]], y) + S.text(6, g.a[1], "A", "sm", "start") + (single ? "" : S.text(6, g.b[1], "B", "sm", "start")));
      const rows = single ? [0, 1].map(a => `<span class="${a === A ? "cur" : ""}">${a}→${f(a)}</span>`).join("") : [[0,0],[0,1],[1,0],[1,1]].map(([a, b]) => `<span class="${a === A && b === B ? "cur" : ""}">${a}${b}→${f(a, b)}</span>`).join("");
      return `<div class="gcard"><h4>${name}<span class="led ${y ? "on" : ""}"></span></h4><div class="ex">x = ${ex}</div>${svg}<div class="tt">${rows}</div></div>`;
    }).join("");
  }
  $("#a").onclick = () => { A ^= 1; draw(); }; $("#b").onclick = () => { B ^= 1; draw(); };
  draw();
}});

/* ============================================================ K-map */
add({ id: "kmap", unit: 1, sheet: "1.5", title: "K-map solver (2–5 variables)",
desc: "Click cells to cycle 0 → 1 → x (don't care), or type Σm(…) + d(…). The minimal SOP and POS update live. Hover a term to see its group on the map.",
render(el){
  let n = 4, cells = Array(16).fill(0);
  const COLORS = ["var(--c4)","var(--c1)","var(--c6)","var(--c5)","var(--c2)","var(--c7)","var(--c3)","#d0469a"];
  const GRAY = [0, 1, 3, 2];
  U.css("kmap", `.km{border-collapse:separate;border-spacing:3px;margin:4px 0}.km th{font:12px var(--mono);color:var(--ink-3);font-weight:600;padding:2px 6px}.km td{padding:0}.kc{width:58px;height:50px;border:1.5px solid var(--line);background:var(--surface);border-radius:8px;position:relative;font:700 17px var(--mono);display:grid;place-items:center;padding:0}.kc.v1{background:var(--accent-soft);border-color:var(--accent);color:var(--accent)}.kc.vx{background:var(--star-soft);border-color:var(--star);color:var(--star)}.kc .mi{position:absolute;left:4px;top:2px;font:500 9.5px var(--mono);color:var(--ink-3)}.kc .gd{position:absolute;right:3px;bottom:3px;display:flex;gap:2px;flex-wrap:wrap;max-width:44px;justify-content:flex-end}.kc .gd i{width:7px;height:7px;border-radius:50%}.kc.hl{outline:3px solid var(--hc);outline-offset:1px}.kmaps{display:flex;gap:22px;flex-wrap:wrap;align-items:flex-start}.kmaps .cap{font-size:12px;color:var(--ink-3);margin-bottom:2px}.term{display:inline-flex;align-items:center;gap:6px;border:1.5px solid var(--tc);border-radius:8px;padding:3px 10px;font:600 15px var(--mono);margin:3px 4px 3px 0;cursor:default;background:var(--surface)}.term i{width:9px;height:9px;border-radius:50%;background:var(--tc)}`);
  el.innerHTML = `
    <div class="row"><span class="seg" id="n">${[2,3,4,5].map(k => `<button data-n="${k}">${k} vars</button>`).join("")}</span>
      <button class="btn sm" id="clr">Clear</button><button class="btn sm" id="inv">Invert</button></div>
    <div class="row" style="margin-top:10px"><input class="in mono" style="flex:1;min-width:240px" id="expr" placeholder="e.g. Σm(1,3,4,5,6,9,11,12,13,14) + d(0)"><button class="btn sm primary" id="load">Load</button></div>
    <div class="row" style="margin-top:8px;gap:6px" id="pre"></div>
    <div class="kmaps" id="maps" style="margin-top:12px"></div>
    <div id="res"></div>`;
  const $ = s => el.querySelector(s);
  const PRE = { 3: ["Σm(3,4,6,7)", "Σm(1,4,5,6,7)", "Σm(0,2,7)+d(1,3,5)", "Σm(3,5,6,7)"], 4: ["Σm(0,2,5,7,8,10,13,15)", "Σm(1,3,4,5,6,9,11,12,13,14)", "Σm(1,3,7,8,9,12,13,14,15)", "Σm(0,1,2,4,5,6,8,9,12,13,14)"], 5: ["Σm(1,2,3,5,7,11,13,17,19,23,29,31)", "Σm(1,2,3,8,9,10,12,15,16,17,18,22,26,27)+d(0,4,11,19,28,30,31)", "Σm(0,1,2,3,8,12,15,16,17,18,19,22,28,31)"], 2: ["Σm(1,2)", "Σm(0,1,3)"] };
  const vars = () => "ABCDE".slice(0, n).split("");
  let sop = [], pos = [];
  const mapIdx = (r, c, half) => {
    if (n === 2) return r * 2 + c;
    if (n === 3) return r * 4 + GRAY[c];
    if (n === 4) return GRAY[r] * 4 + GRAY[c];
    return half * 16 + GRAY[r] * 4 + GRAY[c];
  };
  function solve(){
    const ones = [], zeros = [], dcs = [];
    cells.forEach((v, i) => (v === 1 ? ones : v === 2 ? dcs : zeros).push(i));
    sop = U.minimize(n, ones, dcs);
    pos = U.minimize(n, zeros, dcs);
    return { ones, zeros, dcs };
  }
  function drawMaps(){
    const V = vars();
    const rowL = n === 2 ? ["0", "1"] : n === 3 ? ["0", "1"] : ["00", "01", "11", "10"];
    const colL = n === 2 ? ["0", "1"] : ["00", "01", "11", "10"];
    const rv = n === 2 ? "A" : n === 3 ? "A" : n === 4 ? "AB" : "BC", cv = n === 2 ? "B" : n === 3 ? "BC" : n === 4 ? "CD" : "DE";
    const one = half => `<div>${n === 5 ? `<div class="cap">A = ${half}</div>` : ""}<table class="km"><tr><th>${rv}\\${cv}</th>${colL.map(c => `<th>${c}</th>`).join("")}</tr>
      ${rowL.map((rl, r) => `<tr><th>${rl}</th>${colL.map((_, c) => { const m = mapIdx(r, c, half), v = cells[m];
        const dots = sop.map((p, k) => U.impCovers(p, m) && v !== 0 ? `<i style="background:${COLORS[k % 8]}"></i>` : "").join("");
        return `<td><button class="kc ${v === 1 ? "v1" : v === 2 ? "vx" : ""}" data-m="${m}"><span class="mi">${m}</span>${v === 2 ? "x" : v}<span class="gd">${dots}</span></button></td>`; }).join("")}</tr>`).join("")}</table></div>`;
    $("#maps").innerHTML = n === 5 ? one(0) + one(1) : one(0);
    void V;
  }
  function draw(){
    el.querySelectorAll("#n button").forEach(b => b.classList.toggle("on", +b.dataset.n === n));
    $("#pre").innerHTML = `<span class="muted" style="font-size:12.5px">Slide examples:</span>` + (PRE[n] || []).map(p => `<button class="btn sm" data-p="${p}">${p}</button>`).join("");
    const { ones, zeros, dcs } = solve();
    drawMaps();
    const V = vars();
    const sopTxt = !ones.length ? "0" : sop.map(p => U.impText(p, V)).join(" + ");
    const posTxt = !zeros.length ? "1" : !ones.length && !dcs.length ? "0" : pos.map(p => U.impSumText(p, V)).join(" ");
    $("#expr").placeholder = `Σm(${ones.join(",")})${dcs.length ? ` + d(${dcs.join(",")})` : ""}`;
    $("#res").innerHTML = `<div class="card"><h3>Minimal sum of products</h3>
      <div>F(${V.join(",")}) = Σm(${ones.join(", ") || "–"})${dcs.length ? ` + d(${dcs.join(", ")})` : ""}</div>
      <div style="margin-top:8px">${ones.length ? sop.map((p, k) => `<span class="term" data-k="${k}" style="--tc:${COLORS[k % 8]}"><i></i>${U.impText(p, V)}</span>`).join(" + ") : `<span class="term" style="--tc:var(--ink-3)">0</span>`}</div>
      <p class="mono" style="margin:8px 0 0">F = ${sopTxt}</p>
      <p class="hint" style="margin-top:6px">${sop.length} term${sop.length === 1 ? "" : "s"}, ${sop.reduce((s, p) => s + U.impText(p, V).replace(/'/g, "").length, 0)} literals. Other equally small answers may exist.</p></div>
      <div class="card"><h3>Minimal product of sums (group the 0s)</h3><div>F = ΠM(${zeros.join(", ") || "–"})${dcs.length ? ` · D(${dcs.join(", ")})` : ""}</div><p class="mono" style="margin:8px 0 0">F = ${posTxt}</p></div>`;
  }
  $("#maps").addEventListener("click", e => { const b = e.target.closest(".kc"); if (!b) return; const m = +b.dataset.m; cells[m] = (cells[m] + 1) % 3; draw(); });
  $("#res").addEventListener("mouseover", e => { const t = e.target.closest(".term[data-k]"); el.querySelectorAll(".kc.hl").forEach(c => c.classList.remove("hl")); if (!t) return; const p = sop[+t.dataset.k];
    el.querySelectorAll(".kc").forEach(c => { if (U.impCovers(p, +c.dataset.m)) { c.classList.add("hl"); c.style.setProperty("--hc", COLORS[+t.dataset.k % 8]); } }); });
  $("#res").addEventListener("mouseleave", () => el.querySelectorAll(".kc.hl").forEach(c => c.classList.remove("hl")));
  $("#n").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; n = +b.dataset.n; cells = Array(2 ** n).fill(0); draw(); });
  $("#clr").onclick = () => { cells = Array(2 ** n).fill(0); draw(); };
  $("#inv").onclick = () => { cells = cells.map(v => v === 2 ? 2 : 1 - v); draw(); };
  const load = (txt) => {
    const t = txt.replace(/\s/g, "");
    const dIdx = t.search(/d\(/i);
    const nums = s => (s.match(/\d+/g) || []).map(Number);
    const ones = nums(dIdx >= 0 ? t.slice(0, dIdx) : t), dcs = dIdx >= 0 ? nums(t.slice(dIdx)) : [];
    const mx = Math.max(-1, ...ones, ...dcs);
    if (mx >= 2 ** n) n = mx < 4 ? 2 : mx < 8 ? 3 : mx < 16 ? 4 : 5;
    cells = Array(2 ** n).fill(0); ones.forEach(m => { if (m < 2 ** n) cells[m] = 1; }); dcs.forEach(m => { if (m < 2 ** n) cells[m] = 2; });
    draw();
  };
  $("#load").onclick = () => load($("#expr").value);
  $("#expr").addEventListener("keydown", e => { if (e.key === "Enter") load($("#expr").value); });
  $("#pre").addEventListener("click", e => { const b = e.target.closest("[data-p]"); if (b) { $("#expr").value = b.dataset.p; load(b.dataset.p); } });
  load("Σm(1,3,4,5,6,9,11,12,13,14)");
}});

/* ============================================================ flip-flops */
add({ id: "ff", unit: 1, sheet: "1.7", title: "Flip-flops with timing diagram",
desc: "Set the inputs, then press Clock. Q changes only on the clock edge, following the characteristic equation. The waveform keeps the last 14 clocks.",
render(el){
  let type = "JK", inp = { S:0, R:0, J:1, K:1, D:1, T:1 }, Q = 0, hist = [];
  const DEF = {
    SR: { ins: ["S","R"], eq: "Q(t+1) = S + R'Q   (SR = 0)", next: (i, q) => i.S && i.R ? null : i.S ? 1 : i.R ? 0 : q, rows: [["0 0","Q (hold)"],["0 1","0 (reset)"],["1 0","1 (set)"],["1 1","? (invalid)"]], key: i => i.S * 2 + i.R },
    JK: { ins: ["J","K"], eq: "Q(t+1) = JQ' + K'Q", next: (i, q) => i.J && i.K ? (q == null ? null : 1 - q) : i.J ? 1 : i.K ? 0 : q, rows: [["0 0","Q (hold)"],["0 1","0 (reset)"],["1 0","1 (set)"],["1 1","Q' (toggle)"]], key: i => i.J * 2 + i.K },
    D: { ins: ["D"], eq: "Q(t+1) = D", next: i => i.D, rows: [["0","0"],["1","1"]], key: i => i.D },
    T: { ins: ["T"], eq: "Q(t+1) = T ⊕ Q = T'Q + TQ'", next: (i, q) => i.T ? (q == null ? null : 1 - q) : q, rows: [["0","Q (hold)"],["1","Q' (toggle)"]], key: i => i.T }
  };
  el.innerHTML = `<div class="row"><span class="seg" id="ty">${Object.keys(DEF).map(k => `<button data-t="${k}">${k}</button>`).join("")}</span>
    <span id="ins" class="row" style="gap:6px"></span>
    <button class="btn primary" id="clk">Clock ↑</button><button class="btn sm" id="rst">Reset Q = 0</button></div>
    <div class="grid2" style="margin-top:12px"><div class="card"><h3>State</h3><div id="st"></div></div><div class="card"><h3>Characteristic table</h3><div id="tb"></div></div></div>
    <div class="card"><h3>Timing diagram</h3><div id="wave"></div></div>`;
  const $ = s => el.querySelector(s);
  function draw(){
    const d = DEF[type];
    el.querySelectorAll("#ty button").forEach(b => b.classList.toggle("on", b.dataset.t === type));
    $("#ins").innerHTML = d.ins.map(k => `<button class="btn" data-i="${k}">${k} = <b class="mono">${inp[k]}</b> <span class="led ${inp[k] ? "on" : ""}"></span></button>`).join("");
    const nq = d.next(inp, Q);
    $("#st").innerHTML = `<div class="row" style="gap:24px"><div><small class="muted">Q</small><div class="big-out">${Q == null ? "?" : Q}</div></div><div><small class="muted">Q'</small><div class="big-out">${Q == null ? "?" : 1 - Q}</div></div><div><small class="muted">Q after next clock</small><div class="big-out" style="color:${nq == null ? "var(--bad)" : "var(--accent)"}">${nq == null ? "?" : nq}</div></div></div>
      <p class="mono" style="margin:10px 0 0">${d.eq}</p>${type === "SR" && inp.S && inp.R ? `<p class="nomsg" style="margin:6px 0 0">S = R = 1 is not allowed for an SR flip-flop. The JK fixes this by toggling.</p>` : ""}`;
    $("#tb").innerHTML = `<table class="tbl"><tr><th>${d.ins.join(" ")}</th><th>Q(t+1)</th></tr>${d.rows.map((r, i) => `<tr class="${i === d.key(inp) ? "hi" : ""}"><td class="mono">${r[0]}</td><td>${r[1]}</td></tr>`).join("")}</table>`;
    /* waveform */
    const sig = [...d.ins, "Q"], W = 44, H = 26, top = 20, N = Math.max(hist.length, 1);
    const w = 70 + 14 * W, h = top + sig.length * (H + 16) + 8;
    let s = "";
    for (let k = 0; k <= 14; k++) { const x = 70 + k * W; s += `<line x1="${x}" y1="10" x2="${x}" y2="${h}" stroke="var(--line)" stroke-dasharray="3 4"/>`; if (k < 14) s += S.text(x + W / 2, 8, k < hist.length ? "t" + (hist.length > 14 ? hist.length - 14 + k : k) : "", "sm"); }
    sig.forEach((name, r) => {
      const y0 = top + r * (H + 16) + H; s += S.text(10, y0 - H / 2, name, "b", "start");
      let path = "", prev = null;
      hist.slice(-14).forEach((st, k) => {
        const v = name === "Q" ? st.Q : st[name], x = 70 + k * W;
        if (v == null) { s += `<rect x="${x}" y="${y0 - H}" width="${W}" height="${H}" fill="var(--bad-soft)" stroke="var(--bad)" stroke-dasharray="3 3"/>`; prev = null; return; }
        const y = v ? y0 - H : y0;
        path += (prev == null ? `M${x} ${y}` : `L${x} ${y}`) + ` L${x + W} ${y}`;
        prev = v;
      });
      if (path) s += `<path d="${path}" fill="none" stroke="${name === "Q" ? "var(--accent)" : "var(--ink-2)"}" stroke-width="2.2"/>`;
    });
    $("#wave").innerHTML = hist.length ? S.wrap(w, h, s) : `<p class="muted">Press Clock to start recording.</p>`;
    void N;
  }
  $("#ty").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { type = b.dataset.t; hist = []; Q = 0; draw(); } });
  $("#ins").addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) { inp[b.dataset.i] ^= 1; draw(); } });
  $("#clk").onclick = () => { const d = DEF[type]; const snap = {}; d.ins.forEach(k => snap[k] = inp[k]); Q = d.next(inp, Q); snap.Q = Q; hist.push(snap); draw(); };
  $("#rst").onclick = () => { Q = 0; hist = []; draw(); };
  draw();
}});

/* ============================================================ MUX / DEMUX / decoder / encoder */
add({ id: "mux", unit: 1, sheet: "1.8", title: "MUX, DEMUX, decoder & encoder",
desc: "Pick a block, toggle its inputs and select lines, and follow the lit path. Equations update with the current values.",
render(el){
  let kind = "mux4", data = [0, 1, 1, 0, 1, 0, 0, 1], sel = 0, en = 1, din = 1;
  const KINDS = { mux4: "4×1 MUX", mux8: "8×1 MUX", demux4: "1×4 DEMUX", dec24: "2-to-4 decoder", dec38: "3-to-8 decoder", enc42: "4-to-2 priority encoder" };
  el.innerHTML = `<div class="seg" id="k">${Object.entries(KINDS).map(([k, v]) => `<button data-k="${k}">${v}</button>`).join("")}</div>
    <div class="row" id="ctl" style="margin-top:12px"></div><div class="dg-wrap" id="dg" style="max-width:640px"></div><div id="eq"></div>`;
  const $ = s => el.querySelector(s);
  const tog = (lab, v, attr) => `<button class="btn sm" ${attr}>${lab} = <b class="mono">${v}</b> <span class="led ${v ? "on" : ""}"></span></button>`;
  function draw(){
    el.querySelectorAll("#k button").forEach(b => b.classList.toggle("on", b.dataset.k === kind));
    const nIn = { mux4: 4, mux8: 8, demux4: 1, dec24: 2, dec38: 3, enc42: 4 }[kind];
    const nSel = { mux4: 2, mux8: 3, demux4: 2 }[kind] || 0;
    let c = "";
    if (kind.startsWith("mux")) c += data.slice(0, nIn).map((v, i) => tog("I" + i, v, `data-d="${i}"`)).join("");
    if (kind === "demux4") c += tog("D", din, `data-din`);
    if (nSel) c += `<span class="muted" style="margin-left:6px">Select</span>` + [...Array(nSel)].map((_, k) => { const j = nSel - 1 - k; return tog("S" + j, (sel >> j) & 1, `data-s="${j}"`); }).join("");
    if (kind.startsWith("dec")) { c += [...Array(nIn)].map((_, k) => { const j = nIn - 1 - k; return tog("A" + j, (sel >> j) & 1, `data-s="${j}"`); }).join("") + tog("E", en, "data-en"); }
    if (kind === "enc42") c += data.slice(0, 4).map((v, i) => tog("D" + i, v, `data-d="${i}"`)).join("");
    $("#ctl").innerHTML = c;
    /* compute */
    let outs = [], eq = "";
    if (kind.startsWith("mux")) { const y = data[sel]; outs = [y];
      eq = kind === "mux4" ? `Y = S1'S0'I0 + S1'S0 I1 + S1S0'I2 + S1S0 I3 → S1S0 = ${U.bin(sel, 2)} selects <b>I${sel}</b> = ${y}` : `Y = Σ (minterm of S2S1S0) · Ii → S2S1S0 = ${U.bin(sel, 3)} selects <b>I${sel}</b> = ${y}`; }
    if (kind === "demux4") { outs = [0, 1, 2, 3].map(i => i === sel ? din : 0); eq = `Y${sel} = ${["S1'S0'","S1'S0","S1S0'","S1S0"][sel]}·D = ${din}; all other outputs 0`; }
    if (kind.startsWith("dec")) { const m = 2 ** nIn; outs = [...Array(m)].map((_, i) => en && i === sel ? 1 : 0); eq = en ? `Input ${U.bin(sel, nIn)} = ${sel} → only <b>D${sel}</b> = 1 (D${sel} = E·minterm m${sel})` : `E = 0 → every output is 0`; }
    if (kind === "enc42") { const hi = [3, 2, 1, 0].find(i => data[i]); const v = hi != null ? 1 : 0, code = hi != null ? hi : 0; outs = [(code >> 1) & 1, code & 1, v];
      eq = v ? `Highest active input is <b>D${hi}</b> → x y = ${U.bin(code, 2)}, V = 1 (lower inputs ignored)` : `No input active → V = 0 (x y don't care)`; }
    /* svg */
    const nL = kind.startsWith("mux") ? nIn : kind === "demux4" ? 1 : kind === "enc42" ? 4 : nIn;
    const nR = kind.startsWith("mux") ? 1 : kind === "enc42" ? 3 : outs.length;
    const rows = Math.max(nL, nR), H = Math.max(160, rows * 30 + 40), W = 560, bx = 210, bw = 140, by = 20, bh = H - 60;
    let s = kind.startsWith("mux") ? S.mux(bx, by, bw, bh) : kind === "demux4" ? `<path class="blk" d="M${bx} ${by + bh * .18} L${bx + bw} ${by} L${bx + bw} ${by + bh} L${bx} ${by + bh * .82} Z"/>` : S.box(bx, by, bw, bh);
    s += S.text(bx + bw / 2, by + bh / 2, KINDS[kind].replace(" priority", ""), "b");
    const lY = i => by + (bh / (nL + 1)) * (i + 1), rY = i => by + (bh / (nR + 1)) * (i + 1);
    const lVal = i => kind.startsWith("mux") || kind === "enc42" ? data[i] : kind === "demux4" ? din : (sel >> (nIn - 1 - i)) & 1;
    const lLab = i => kind.startsWith("mux") ? "I" + i : kind === "demux4" ? "D" : kind === "enc42" ? "D" + i : "A" + (nIn - 1 - i);
    for (let i = 0; i < nL; i++) { s += S.wire([[60, lY(i)], [bx, lY(i)]], lVal(i)) + S.text(48, lY(i), lLab(i), "mono", "end"); }
    const rLab = i => kind.startsWith("mux") ? "Y" : kind === "enc42" ? ["x", "y", "V"][i] : (kind === "demux4" ? "Y" : "D") + i;
    for (let i = 0; i < nR; i++) { s += S.wire([[bx + bw, rY(i)], [W - 70, rY(i)]], outs[i]) + S.text(W - 60, rY(i), rLab(i) + " = " + outs[i], outs[i] ? "mono hi" : "mono", "start"); }
    if (kind.startsWith("mux")) s += `<path class="wire hi" style="stroke-dasharray:4 4" d="M${bx} ${lY(sel)} C${bx + 60} ${lY(sel)} ${bx + 80} ${rY(0)} ${bx + bw} ${rY(0)}"/>`;
    if (kind === "demux4") s += `<path class="wire hi" style="stroke-dasharray:4 4" d="M${bx} ${lY(0)} C${bx + 60} ${lY(0)} ${bx + 80} ${rY(sel)} ${bx + bw} ${rY(sel)}"/>`;
    if (nSel) for (let j = 0; j < nSel; j++) { const x = bx + bw / 2 + (j - (nSel - 1) / 2) * 30, v = (sel >> (nSel - 1 - j)) & 1; s += S.wire([[x, by + bh - (kind === "demux4" ? 4 : 10)], [x, H - 14]], v) + S.text(x, H - 5, "S" + (nSel - 1 - j), "sm"); }
    if (kind.startsWith("dec")) s += S.wire([[bx + bw / 2, by + bh], [bx + bw / 2, H - 14]], en) + S.text(bx + bw / 2, H - 5, "E", "sm");
    $("#dg").innerHTML = S.wrap(W, H, s);
    $("#eq").innerHTML = `<div class="card"><h3>What's happening</h3><p style="margin:0">${eq}</p></div>`;
  }
  $("#k").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { kind = b.dataset.k; sel = 0; draw(); } });
  $("#ctl").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.d != null) data[+b.dataset.d] ^= 1;
    else if (b.dataset.s != null) sel ^= 1 << +b.dataset.s;
    else if (b.hasAttribute("data-en")) en ^= 1;
    else if (b.hasAttribute("data-din")) din ^= 1;
    draw(); });
  draw();
}});

/* ============================================================ adders */
add({ id: "adder", unit: 1, sheet: "1.6", title: "Half adder, full adder & 4-bit adder-subtractor",
desc: "Gate-level full adder with live wires (blue = 1). Below it, four full adders make a 4-bit adder-subtractor: M = 1 inverts B through XOR gates and sets C0 = 1, so the circuit computes A − B.",
render(el){
  let x = 1, y = 1, z = 0, half = false, A = 0b0111, B = 0b0110, M = 0;
  el.innerHTML = `<div class="row"><span class="seg" id="md"><button data-h="0">Full adder</button><button data-h="1">Half adder</button></span><span id="tg" class="row" style="gap:6px"></span></div>
    <div class="dg-wrap" id="fa" style="max-width:660px"></div><div id="fat"></div>
    <div class="card"><h3>4-bit binary adder-subtractor</h3>
      <div class="row"><span class="ctl"><span>A</span><span id="ab"></span></span><span class="ctl"><span>B</span><span id="bb"></span></span><button class="btn sm" id="m"></button></div>
      <div id="as" style="margin-top:10px"></div></div>`;
  const $ = s => el.querySelector(s);
  function drawFA(){
    el.querySelectorAll("#md button").forEach(b => b.classList.toggle("on", +b.dataset.h === +half));
    const t = (l, v, k) => `<button class="btn sm" data-t="${k}">${l} = <b class="mono">${v}</b> <span class="led ${v ? "on" : ""}"></span></button>`;
    $("#tg").innerHTML = t(half ? "A" : "x", x, "x") + t(half ? "B" : "y", y, "y") + (half ? "" : t("z (Cin)", z, "z"));
    let s = "";
    const p = x ^ y, g = x & y;
    if (half) {
      const X = S.gate("XOR", 230, 40, 62, 44, p), N = S.gate("AND", 230, 130, 62, 44, g);
      s += S.wire([[40, 62 - 10], [150, 52], [150, X.a[1]], X.a], x) + S.wire([[150, 52], [150, N.a[1]], N.a], x) + S.dot(150, 52, x);
      s += S.wire([[40, 92], [120, 92], [120, X.b[1]], X.b], y) + S.wire([[120, 92], [120, N.b[1]], N.b], y) + S.dot(120, 92, y);
      s += X.s + N.s + S.wire([X.o, [460, X.o[1]]], p) + S.wire([N.o, [460, N.o[1]]], g);
      s += S.text(30, 52, "A", "b", "end") + S.text(30, 92, "B", "b", "end") + S.text(470, X.o[1], `S = A⊕B = ${p}`, p ? "hi" : "", "start") + S.text(470, N.o[1], `C = AB = ${g}`, g ? "hi" : "", "start");
      $("#fa").innerHTML = S.wrap(660, 200, s);
      $("#fat").innerHTML = `<p class="mono" style="margin:4px 0 0">S = A'B + AB' = A ⊕ B &nbsp;·&nbsp; C = AB</p>`;
      return;
    }
    const sum = p ^ z, tt = p & z, c = g | tt;
    const X1 = S.gate("XOR", 170, 30, 58, 42, p), X2 = S.gate("XOR", 340, 40, 58, 42, sum);
    const A1 = S.gate("AND", 170, 190, 58, 42, g), A2 = S.gate("AND", 340, 130, 58, 42, tt), O = S.gate("OR", 480, 160, 58, 42, c);
    s += S.wire([[40, 40], [120, 40], [120, X1.a[1]], X1.a], x) + S.wire([[120, 40], [120, A1.a[1]], A1.a], x) + S.dot(120, X1.a[1], x);
    s += S.wire([[40, 82], [100, 82], [100, X1.b[1]], X1.b], y) + S.wire([[100, 82], [100, A1.b[1]], A1.b], y) + S.dot(100, X1.b[1], y);
    s += S.wire([X1.o, [290, X1.o[1]], [290, X2.a[1]], X2.a], p) + S.wire([[290, X2.a[1]], [290, A2.a[1]], A2.a], p) + S.dot(290, X2.a[1], p);
    s += S.wire([[40, 120], [310, 120], [310, X2.b[1]], X2.b], z) + S.wire([[310, 120], [310, A2.b[1]], A2.b], z) + S.dot(310, 120, z);
    s += S.wire([X2.o, [600, X2.o[1]]], sum) + S.wire([A2.o, [450, A2.o[1]], [450, O.a[1]], O.a], tt) + S.wire([A1.o, [450, A1.o[1]], [450, O.b[1]], O.b], g) + S.wire([O.o, [600, O.o[1]]], c);
    s += X1.s + X2.s + A1.s + A2.s + O.s;
    s += S.text(30, 40, "x", "b", "end") + S.text(30, 82, "y", "b", "end") + S.text(30, 120, "z", "b", "end");
    s += S.text(607, X2.o[1], `S = ${sum}`, sum ? "hi" : "b", "start") + S.text(607, O.o[1], `C = ${c}`, c ? "hi" : "b", "start");
    s += S.text(256, 22, `x⊕y = ${p}`, "sm") + S.text(420, 122, `(x⊕y)z = ${tt}`, "sm") + S.text(256, 248, `xy = ${g}`, "sm");
    $("#fa").innerHTML = S.wrap(660, 260, s);
    $("#fat").innerHTML = `<p class="mono" style="margin:4px 0 0">S = x ⊕ y ⊕ z &nbsp;·&nbsp; C = xy + z(x ⊕ y) &nbsp;·&nbsp; built from 2 half adders + 1 OR</p>`;
  }
  function drawAS(){
    $("#ab").innerHTML = U.bitsHTML(A, 4); $("#bb").innerHTML = U.bitsHTML(B, 4);
    $("#m").innerHTML = `M = <b class="mono">${M}</b> (${M ? "subtract" : "add"})`;
    const bx = M ? (~B) & 15 : B; let c = M, carries = [c], s = 0;
    for (let i = 0; i < 4; i++) { const t = ((A >> i) & 1) + ((bx >> i) & 1) + c; s |= (t & 1) << i; c = t >> 1; carries.push(c); }
    const V = carries[3] ^ carries[4];
    const col = i => `<td class="mono c">${i}</td>`;
    $("#as").innerHTML = `<div class="tbl-wrap"><table class="tbl" style="width:auto"><tr><th>Stage</th>${[3,2,1,0].map(i => `<th class="c">FA${i}</th>`).join("")}</tr>
      <tr><td>A<sub>i</sub></td>${[3,2,1,0].map(i => col((A >> i) & 1)).join("")}</tr>
      <tr><td>B<sub>i</sub></td>${[3,2,1,0].map(i => col((B >> i) & 1)).join("")}</tr>
      <tr><td>B<sub>i</sub> ⊕ M</td>${[3,2,1,0].map(i => col((bx >> i) & 1)).join("")}</tr>
      <tr><td>C<sub>i</sub> (carry in)</td>${[3,2,1,0].map(i => col(carries[i])).join("")}</tr>
      <tr><td><b>S<sub>i</sub></b></td>${[3,2,1,0].map(i => `<td class="mono c"><b>${(s >> i) & 1}</b></td>`).join("")}</tr></table></div>
      <div class="result-line"><span class="mono">${U.bin(A, 4)} ${M ? "−" : "+"} ${U.bin(B, 4)} = <b>${U.bin(s, 4)}</b></span><span>C4 = <b>${carries[4]}</b></span><span>V = C3 ⊕ C4 = <b>${V}</b></span>
      <span class="muted">Unsigned: ${A} ${M ? "−" : "+"} ${B} → ${s}${M ? (carries[4] ? " (C4 = 1: no borrow, A ≥ B)" : " (C4 = 0: borrow, A < B)") : (carries[4] ? " (carry out)" : "")}</span></div>`;
  }
  $("#md").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { half = b.dataset.h === "1"; drawFA(); } });
  $("#tg").addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (!b) return; ({ x: () => x ^= 1, y: () => y ^= 1, z: () => z ^= 1 })[b.dataset.t](); drawFA(); });
  U.bindBits($("#ab"), () => A, v => { A = v; drawAS(); }); U.bindBits($("#bb"), () => B, v => { B = v; drawAS(); });
  $("#m").onclick = () => { M ^= 1; drawAS(); };
  drawFA(); drawAS();
}});
})();
