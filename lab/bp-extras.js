/* CAO Lab: extra blueprint drawings for topics that have no labelling diagram.
   LAB.bpExtra[topicId] = [{ title, svg, cap, span }]. Drawn straight in blueprint colours.
   Facts follow Mano (Computer System Architecture, 3rd ed.) and the course slides. */
(function(){
"use strict";
const esc = LAB.u.esc;
const C = { line: "#6fb2ff", txt: "#dbeeff", dim: "#a8d4ff", blue: "#7fe3ff", gold: "#ffcf5a", yel: "#ffe84a", fill: "#0a2654", fill2: "#0d3170" };
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || "middle"}" dominant-baseline="central" style="fill:${o.c || C.txt};font:${o.w || 500} ${o.s || 12}px ${o.f || "'JetBrains Mono', monospace"}">${esc(s)}</text>`;
const R = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r || 0}" fill="${o.f || C.fill}" stroke="${o.c || C.line}" stroke-width="${o.sw || 1.5}"${o.dash ? ' stroke-dasharray="5 4"' : ""}${o.glow ? ` style="filter:drop-shadow(0 0 5px ${o.c})"` : ""}/>`;
const A = (pts, o = {}) => `<polyline points="${pts.map(p => p.join(",")).join(" ")}" fill="none" stroke="${o.c || C.dim}" stroke-width="${o.sw || 1.6}"${o.dash ? ' stroke-dasharray="4 4"' : ""}${o.end === false ? "" : ' marker-end="url(#bpa)"'}/>`;
const svg = (w, h, inner, label) => `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="${esc(label || "")}" style="display:block"><defs><marker id="bpa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${C.dim}"/></marker></defs>${inner}</svg>`;
const glow = (c, inner) => `<g style="filter:drop-shadow(0 0 4px ${c})">${inner}</g>`;

/* bit-field rows: rows = [{ y?, label, parts: [[text, units, colour?, sub?]] }] */
function fields(rows, W = 360, opts = {}){
  let s = "", y = 6;
  rows.forEach(row => {
    if (row.label) { s += T(0, y + 7, row.label, { a: "start", c: C.dim, s: 11 }); y += 18; }
    const tot = row.parts.reduce((a, p) => a + p[1], 0), unit = W / tot;
    let x = 0;
    row.parts.forEach(([t, u, col, sub]) => {
      const w = u * unit, c = col === "g" ? C.gold : col === "b" ? C.blue : col === "y" ? C.yel : C.line;
      s += R(x, y, w, 30, { c, f: col ? "rgba(127,227,255,.06)" : C.fill, glow: !!col });
      s += T(x + w / 2, y + 15, t, { w: 700, c: col ? c : "#fff", s: w < 40 ? 10 : 12 });
      if (sub) s += T(x + w / 2, y + 42, sub, { s: 10, c: C.dim });
      x += w;
    });
    y += row.parts.some(p => p[3]) ? 56 : 40;
  });
  (opts.notes || []).forEach(n => { s += T(0, y + 6, n, { a: "start", f: "'Architects Daughter', cursive", s: 13, c: "#cfe6ff", w: 400 }); y += 20; });
  return { s, h: y + 4 };
}
/* chain of boxes left→right or top→bottom */
function chain(items, o = {}){
  const vert = !!o.vert, bw = o.bw || 96, bh = o.bh || 40, gap = o.gap || 22;
  let s = "";
  items.forEach((it, i) => {
    const [t, col] = Array.isArray(it) ? it : [it];
    const x = vert ? (o.x || 0) : i * (bw + gap), y = vert ? i * (bh + gap) : (o.y || 0);
    const c = col === "g" ? C.gold : col === "b" ? C.blue : C.line;
    s += R(x, y, bw, bh, { c, glow: !!col, r: 4 });
    String(t).split("\n").forEach((ln, k, arr) => { s += T(x + bw / 2, y + bh / 2 + (k - (arr.length - 1) / 2) * 13, ln, { s: 11, w: 600, c: col ? c : "#fff" }); });
    if (i < items.length - 1) s += vert ? A([[x + bw / 2, y + bh], [x + bw / 2, y + bh + gap - 2]]) : A([[x + bw, y + bh / 2], [x + bw + gap - 2, y + bh / 2]]);
  });
  return s;
}
/* timing waveform: sig = [{ n, lv: [0/1 …], c? }] */
function wave(sigs, steps, o = {}){
  const x0 = 70, dx = (o.w || 290) / steps, rh = 34;
  let s = "";
  sigs.forEach((g, r) => {
    const y = 10 + r * rh, hi = y, lo = y + 18;
    s += T(0, y + 9, g.n, { a: "start", s: 11, c: C.dim, w: 700 });
    let d = `M${x0} ${g.lv[0] ? hi : lo}`;
    g.lv.forEach((v, i) => { const yy = v ? hi : lo; if (i && g.lv[i - 1] !== v) d += ` V${yy}`; d += ` H${x0 + (i + 1) * dx}`; });
    s += glow(g.c || C.blue, `<path d="${d}" fill="none" stroke="${g.c || C.blue}" stroke-width="2.2"/>`);
  });
  (o.marks || []).forEach(([i, t]) => { const x = x0 + i * dx; s += `<line x1="${x}" y1="4" x2="${x}" y2="${10 + sigs.length * rh}" stroke="${C.line}" stroke-dasharray="3 4"/>` + T(x, 14 + sigs.length * rh, t, { s: 10, c: C.gold }); });
  return { s, h: 30 + sigs.length * rh };
}
/* space-time grid: rows = segment names, cells = [[row, col, text, colour?]] */
function grid(rows, cols, cells, o = {}){
  const x0 = o.x0 || 46, cw = Math.min(30, (o.w || 310) / cols), rh = 26;
  let s = "";
  for (let c = 0; c < cols; c++) s += T(x0 + c * cw + cw / 2, 8, c + 1, { s: 10, c: C.dim });
  rows.forEach((r, i) => { s += T(0, 28 + i * rh, r, { a: "start", s: 11, w: 700, c: C.dim }); for (let c = 0; c < cols; c++) s += R(x0 + c * cw, 16 + i * rh, cw, rh, { f: "transparent", c: "rgba(111,178,255,.35)", sw: 1 }); });
  cells.forEach(([r, c, t, col]) => { const k = col === "g" ? C.gold : col === "y" ? C.yel : C.blue; s += R(x0 + c * cw + 1.5, 17.5 + r * rh, cw - 3, rh - 3, { c: k, f: "rgba(127,227,255,.1)", glow: true }); s += T(x0 + c * cw + cw / 2, 29 + r * rh, t, { s: cw < 26 ? 9 : 10.5, w: 700, c: k }); });
  return { s, h: 24 + rows.length * rh + (o.foot ? 22 : 4), w: x0 + cols * cw };
}
/* memory column: cells = [[addr, content, colour?]] */
function mem(cells, x = 0, o = {}){
  const aw = o.aw || 46, cw = o.cw || 150, h = 26;
  let s = "";
  cells.forEach(([a, t, col], i) => {
    const y = i * h, c = col === "g" ? C.gold : col === "b" ? C.blue : C.line;
    if (a === "…") { s += T(x + aw + cw / 2, y + 13, "⋮", { c: C.dim }); return; }
    s += T(x + aw - 6, y + 13, a, { a: "end", s: 11, c: C.dim });
    s += R(x + aw, y, cw, h, { c, glow: !!col, f: col ? "rgba(127,227,255,.07)" : C.fill });
    s += T(x + aw + cw / 2, y + 13, t, { s: 11.5, w: 700, c: col ? c : "#fff" });
  });
  return s;
}
const note = (x, y, t, a = "start") => T(x, y, t, { a, f: "'Architects Daughter', cursive", s: 13.5, c: "#cfe6ff", w: 400 });
const F = (rows, opts, label, W = 360) => { const f = fields(rows, W, opts); return svg(W, f.h, f.s, label); };

const X = {};
X["1.1"] = [
  { title: "Positional weights", cap: "Each digit times its weight; binary point between 2⁰ and 2⁻¹.", svg: F([
    { label: "1011.101₂ = 8 + 2 + 1 + 0.5 + 0.125 = 11.625", parts: [["1", 1, "b", "8"], ["0", 1, 0, "4"], ["1", 1, "b", "2"], ["1", 1, "b", "1"], [".", .5], ["1", 1, "b", "½"], ["0", 1, 0, "¼"], ["1", 1, "b", "⅛"]] },
    { label: "Group 4 bits from the point → hex", parts: [["1011", 1, "g", "B"], ["0100", 1, 0, "4"], ["0011", 1, "g", "3"]] }
  ], {}, "Positional weights and grouping bits into hex digits") }
];
X["1.2"] = [
  { title: "8-bit 2's complement", cap: "The sign bit carries weight −2ⁿ⁻¹.", svg: F([
    { label: "−128 + 64 + … + 1", parts: [["S", 1, "g", "−128"], ["", 1, 0, "64"], ["", 1, 0, "32"], ["", 1, 0, "16"], ["", 1, 0, "8"], ["", 1, 0, "4"], ["", 1, 0, "2"], ["", 1, 0, "1"]] },
    { label: "−4 in 4 bits", parts: [["sign-mag 1100", 1], ["1's 1011", 1], ["2's 1100", 1, "b"]] }
  ], { notes: ["range −128 … +127 · overflow when C(into MSB) ≠ C(out)"] }, "8-bit two's complement weights") }
];
X["1.3"] = [
  { title: "IEEE 754 formats", cap: "Value = (−1)ˢ × 1.F × 2^(E − bias).", svg: F([
    { label: "single · 32 bits · bias 127", parts: [["S", 1.4, "g", "31"], ["exponent E", 8, "b", "30–23"], ["fraction F", 22.6, 0, "22–0"]] },
    { label: "double · 64 bits · bias 1023", parts: [["S", 2, "g", "63"], ["exp E", 11, "b", "62–52"], ["fraction F", 51, 0, "51–0"]] }
  ], { notes: ["E all 1s: ∞ (F = 0) or NaN · E all 0s: zero / denormal"] }, "IEEE 754 single and double precision fields") }
];
X["1.5"] = [
  { title: "4-variable K-map cell numbers", cap: "Rows AB, columns CD, both in Gray order 00 01 11 10. Edges wrap.", svg: (() => {
    const g = ["00", "01", "11", "10"], m = [[0, 1, 3, 2], [4, 5, 7, 6], [12, 13, 15, 14], [8, 9, 11, 10]];
    let s = T(18, 14, "AB\\CD", { s: 10, c: C.dim });
    g.forEach((v, i) => { s += T(80 + i * 62, 14, v, { c: C.gold, w: 700 }); s += T(28, 46 + i * 38, v, { c: C.gold, w: 700 }); });
    m.forEach((r, i) => r.forEach((v, j) => { s += R(50 + j * 62, 28 + i * 38, 62, 38, { f: "transparent" }); s += T(81 + j * 62, 47 + i * 38, "m" + v, { s: 12, c: C.blue, w: 700 }); }));
    s += `<rect x="50" y="28" width="248" height="152" fill="none" stroke="${C.blue}" stroke-width="2" style="filter:drop-shadow(0 0 5px ${C.blue})"/>`;
    return svg(310, 190, s, "Four variable Karnaugh map with minterm numbers in Gray code order");
  })() }
];
X["2.1"] = [
  { title: "P: R2 ← R1 (transfer with control)", cap: "R2 loads on the clock edge only when P = 1.", svg: svg(360, 150,
    R(10, 50, 110, 40, { r: 4 }) + T(65, 70, "R1  (n bits)", { w: 700, c: "#fff" }) +
    R(230, 50, 110, 40, { r: 4, c: C.blue, glow: true }) + T(285, 70, "R2", { w: 700, c: C.blue }) +
    A([[120, 70], [228, 70]]) + T(174, 60, "n", { s: 11, c: C.dim }) +
    A([[285, 130], [285, 92]], { c: C.gold }) + T(300, 128, "load = P", { a: "start", s: 11, c: C.gold }) +
    A([[200, 130], [262, 92]], { c: C.dim }) + T(150, 136, "clock", { s: 11, c: C.dim }) +
    note(10, 22, "P: R2 ← R1   (comma = same clock)"), "Register transfer R1 to R2 under control P") }
];
X["2.4"] = [
  { title: "Logic micro-op applications (A = 1010, B = 1100)", cap: "B is the mask that picks which bits of A change.", svg: F([
    { label: "selective set · A ← A ∨ B", parts: [["1110", 1, "b"]] },
    { label: "selective complement · A ← A ⊕ B", parts: [["0110", 1, "b"]] },
    { label: "selective clear · A ← A ∧ B′", parts: [["0010", 1, "b"]] },
    { label: "mask · A ← A ∧ B", parts: [["1000", 1, "g"]] }
  ], {}, "Selective set, complement, clear and mask results") }
];
X["2.5"] = [
  { title: "Shift micro-ops on R = 1011", cap: "ashr keeps the sign bit; cil / cir wrap around.", svg: F([
    { label: "shl → 0110 (0 enters right)", parts: [["0", 1], ["1", 1], ["1", 1], ["0", 1, "b"]] },
    { label: "shr → 0101 (0 enters left)", parts: [["0", 1, "b"], ["1", 1], ["0", 1], ["1", 1]] },
    { label: "cil → 0111 · cir → 1101", parts: [["0111", 1, "g"], ["1101", 1, "g"]] },
    { label: "ashr → 1101 (sign copied) · ashl overflow if Rn−1 ⊕ Rn−2", parts: [["1", 1, "y"], ["1", 1], ["0", 1], ["1", 1]] }
  ], {}, "Logical, circular and arithmetic shifts") }
];
X["2.6"] = [
  { title: "One stage of the ALSU (Mano Fig 4-13)", cap: "S3S2: 00 arithmetic · 01 logic · 10 shr · 11 shl. S1S0 + Cin pick the operation inside.", span: 2, svg: svg(560, 190,
    R(10, 10, 150, 44, { r: 4 }) + T(85, 32, "Arithmetic circuit", { s: 11.5, w: 700, c: "#fff" }) +
    R(10, 70, 150, 44, { r: 4 }) + T(85, 92, "Logic circuit", { s: 11.5, w: 700, c: "#fff" }) +
    T(85, 136, "Ai+1 (shr) · Ai−1 (shl)", { s: 11, c: C.dim }) +
    `<path d="M300 10 L370 34 L370 150 L300 174 Z" fill="${C.fill}" stroke="${C.blue}" stroke-width="2" style="filter:drop-shadow(0 0 5px ${C.blue})"/>` + T(335, 92, "4×1 MUX", { s: 11.5, w: 700, c: C.blue }) +
    A([[160, 32], [298, 40]]) + A([[160, 92], [298, 80]]) + A([[200, 136], [298, 120]]) + A([[200, 146], [298, 160]]) +
    T(250, 30, "0", { s: 10, c: C.gold }) + T(250, 74, "1", { s: 10, c: C.gold }) + T(250, 116, "2", { s: 10, c: C.gold }) + T(250, 162, "3", { s: 10, c: C.gold }) +
    A([[370, 92], [450, 92]], { c: C.gold }) + T(500, 92, "Fi", { w: 700, c: C.gold, s: 14 }) +
    A([[335, 186], [335, 170]], { c: C.gold }) + T(390, 182, "S3 S2", { s: 11, c: C.gold }) +
    T(10, 172, "inputs: Ai, Bi, S1, S0, Cin", { s: 11, c: C.dim, a: "start" }), "Arithmetic logic shift unit stage") }
];
X["3.1"] = [
  { title: "Basic computer instruction word", cap: "Opcode 111 is not a memory reference: I = 0 register-reference, I = 1 I/O.", svg: F([
    { parts: [["I", 1, "g", "15"], ["opcode", 3, "b", "14–12"], ["address", 12, 0, "11–0"]] }
  ], { notes: ["I = 0 direct: EA = address", "I = 1 indirect: EA = M[address]", "memory 4096 × 16 → 12-bit address"] }, "Instruction word fields") }
];
X["3.6"] = [
  { title: "Memory-reference opcodes (hex, I = 0 / I = 1)", cap: "Each executes from T4; the last step clears SC.", svg: F([
    { parts: [["AND 0/8", 1], ["ADD 1/9", 1, "b"], ["LDA 2/A", 1], ["STA 3/B", 1]] },
    { parts: [["BUN 4/C", 1, "g"], ["BSA 5/D", 1, "g"], ["ISZ 6/E", 1]] }
  ], { notes: ["BSA 135 at address 20: M[135] ← 21, PC ← 136", "return with BUN 135 I"] }, "Memory reference instruction codes") },
  { title: "BSA: memory before and after", cap: "The return address is stored in the first word of the subroutine.", svg: svg(360, 150,
    mem([["20", "BSA 135"], ["21", "next instr."], ["…"], ["135", "21  (saved)", "g"], ["136", "subroutine", "b"]], 0, { cw: 130 }) +
    note(196, 30, "D5T4: M[AR] ← PC,") + note(196, 50, "        AR ← AR + 1") + note(196, 76, "D5T5: PC ← AR, SC ← 0"), "BSA memory layout") }
];
X["3.7"] = [
  { title: "Register-reference bits (7xxx)", cap: "Exactly one of B11…B0 is set; r = D7 I′ T3.", span: 2, svg: F([
    { parts: [["CLA", 1, "b", "7800"], ["CLE", 1, 0, "7400"], ["CMA", 1, "b", "7200"], ["CME", 1, 0, "7100"], ["CIR", 1, "g", "7080"], ["CIL", 1, "g", "7040"], ["INC", 1, 0, "7020"], ["SPA", 1, 0, "7010"], ["SNA", 1, 0, "7008"], ["SZA", 1, 0, "7004"], ["SZE", 1, 0, "7002"], ["HLT", 1, "y", "7001"]] },
    { label: "I/O (Fxxx), p = D7 I T3", parts: [["INP", 1, "b", "F800"], ["OUT", 1, "b", "F400"], ["SKI", 1, 0, "F200"], ["SKO", 1, 0, "F100"], ["ION", 1, "g", "F080"], ["IOF", 1, "g", "F040"]] }
  ], {}, "Register reference and input output instruction bits", 560) }
];
X["3.8"] = [
  { title: "Interrupt cycle in memory (Mano Fig 5-13)", cap: "PC = 256 when the interrupt arrives; the return address goes to word 0.", svg: svg(410, 210,
    mem([["0", "256  (saved PC)", "g"], ["1", "BUN 1120", "b"], ["…"], ["255", "current instr."], ["256", "next instr."], ["…"], ["1120", "I/O service program", "b"], ["", "BUN 0 I  (return)", "g"]], 0, { cw: 150 }) +
    note(212, 30, "RT0: AR ← 0, TR ← PC") + note(212, 52, "RT1: M[AR] ← TR, PC ← 0") + note(212, 74, "RT2: PC ← PC + 1,") + note(212, 94, "IEN ← 0, R ← 0, SC ← 0"), "Interrupt cycle memory map") }
];
X["3.9"] = [
  { title: "Control unit in, control signals out", cap: "Every register, memory and flip-flop control is a gate expression of these inputs.", span: 2, svg: svg(560, 170,
    chain([["IR(12–14)\n3×8 → D0–D7", "b"], ["SC 4×16\nT0–T15", "b"], ["I, E, flags\nIEN FGI FGO R"]], { vert: true, bw: 150, bh: 38, gap: 14, x: 0 }).replace(/marker-end="url\(#bpa\)"/g, "") +
    `<rect x="220" y="30" width="130" height="110" rx="6" fill="${C.fill}" stroke="${C.gold}" stroke-width="2" style="filter:drop-shadow(0 0 6px ${C.gold})"/>` + T(285, 78, "control", { w: 700, c: C.gold }) + T(285, 96, "logic gates", { w: 700, c: C.gold }) +
    A([[150, 19], [218, 60]]) + A([[150, 71], [218, 85]]) + A([[150, 123], [218, 110]]) +
    A([[350, 50], [400, 30]]) + A([[350, 75], [400, 65]]) + A([[350, 100], [400, 100]]) + A([[350, 125], [400, 135]]) +
    T(405, 30, "LD / INR / CLR regs", { a: "start", s: 11 }) + T(405, 65, "memory read / write", { a: "start", s: 11 }) + T(405, 100, "set / clear flip-flops", { a: "start", s: 11 }) + T(405, 135, "bus select S2 S1 S0", { a: "start", s: 11, c: C.gold }), "Control unit inputs and outputs") }
];
X["4.3"] = [
  { title: "Address count per instruction", cap: "X = (A + B) × (C + D) needs 2 / 3 / 6 / 8 instructions with 3 / 2 / 1 / 0 addresses.", svg: F([
    { label: "three-address · ADD R1, A, B", parts: [["op", 1, "g"], ["R1", 1, "b"], ["A", 1], ["B", 1]] },
    { label: "two-address · ADD R1, A", parts: [["op", 1, "g"], ["R1", 1, "b"], ["A", 1]] },
    { label: "one-address (AC) · ADD A", parts: [["op", 1, "g"], ["A", 2]] },
    { label: "zero-address (stack) · ADD", parts: [["op", 1, "g"]] }
  ], {}, "Three two one and zero address formats") }
];
X["4.4"] = [
  { title: "Mano Fig 8-7 memory", cap: "Two-word instruction at 200–201, address field 500, R1 = 400, XR = 100.", svg: svg(360, 370,
    mem([["200", "Load to AC · mode", "b"], ["201", "address = 500", "b"], ["202", "next instruction"], ["…"], ["399", "450"], ["400", "700"], ["…"], ["500", "800", "g"], ["…"], ["600", "900"], ["…"], ["702", "325"], ["…"], ["800", "300"]], 0, { cw: 150 }).replace(/<text[^>]*>⋮<\/text>/g, m => m) +
    note(214, 20, "direct → 800") + note(214, 40, "immediate → 500") + note(214, 60, "indirect → 300") + note(214, 80, "relative → 325") + note(214, 100, "indexed → 900") + note(214, 120, "register → 400") + note(214, 140, "reg. indirect → 700") + note(214, 160, "autoinc → 700") + note(214, 180, "autodec → 450"), "Addressing mode example memory map") }
];
X["4.5"] = [
  { title: "Data manipulation groups (Mano Tables 8-7 to 8-9)", cap: "Data transfer (LD ST MOV XCH PUSH POP IN OUT) moves bits without changing them.", span: 2, svg: svg(560, 140,
    R(0, 0, 180, 130, { c: C.blue, glow: true, r: 4 }) + T(90, 18, "ARITHMETIC", { w: 700, c: C.blue }) + T(90, 46, "INC  DEC  ADD  SUB", { s: 11 }) + T(90, 66, "MUL  DIV  ADDC", { s: 11 }) + T(90, 86, "SUBB  NEG", { s: 11 }) +
    R(190, 0, 180, 130, { c: C.gold, glow: true, r: 4 }) + T(280, 18, "LOGICAL & BIT", { w: 700, c: C.gold }) + T(280, 46, "CLR  COM  AND  OR", { s: 11 }) + T(280, 66, "XOR  CLRC  SETC", { s: 11 }) + T(280, 86, "COMC  EI  DI", { s: 11 }) +
    R(380, 0, 180, 130, { r: 4 }) + T(470, 18, "SHIFT", { w: 700, c: "#fff" }) + T(470, 46, "SHR  SHL  SHRA", { s: 11 }) + T(470, 66, "SHLA  ROR  ROL", { s: 11 }) + T(470, 86, "RORC  ROLC", { s: 11 }), "Arithmetic logical and shift instruction groups") }
];
X["4.6"] = [
  { title: "Status bits from an 8-bit ALU (Mano Fig 8-8)", cap: "V = 1 when two same-sign operands give an opposite-sign result.", svg: F([
    { parts: [["C = C8", 1, "g"], ["S = F7", 1, "b"], ["Z = (F = 0)", 1.3, "b"], ["V = C7 ⊕ C8", 1.5, "g"]] }
  ], { notes: ["CALL: SP ← SP − 1, M[SP] ← PC, PC ← EA", "RET: PC ← M[SP], SP ← SP + 1"] }, "Carry sign zero overflow status bits") }
];
X["4.7"] = [
  { title: "Interrupt procedure", cap: "External (I/O, timer), internal (traps: overflow, divide by 0), software (an instruction).", svg: svg(360, 300, chain([["interrupt request"], ["finish current\ninstruction"], ["push PC + PSW", "g"], ["load ISR address\ninto PC", "b"], ["run the ISR"], ["pop PSW + PC,\nresume", "g"]], { vert: true, bw: 200, bh: 34, gap: 16, x: 80 }), "Interrupt procedure steps") }
];
X["4.8"] = [
  { title: "Overlapped register windows (Berkeley RISC)", cap: "10 global + 4 windows × (10 local + 6 common) = 74 registers; each procedure sees 32.", span: 2, svg: svg(560, 170,
    R(0, 10, 90, 126, { c: C.gold, glow: true }) + T(45, 62, "R0–R9", { w: 700, c: C.gold }) + T(45, 82, "global", { s: 11, c: C.gold }) +
    [["Proc A", 105], ["Proc B", 255], ["Proc C", 405]].map(([n, x], i) =>
      T(x + 70, 4, n, { s: 11, w: 700, c: C.dim }) +
      R(x, 14, 140, 34, { c: C.blue, f: "rgba(127,227,255,.08)" }) + T(x + 70, 31, "R26–R31 out", { s: 11, c: C.blue }) +
      R(x, 58, 140, 34) + T(x + 70, 75, "local R16–R25", { s: 11 }) +
      R(x, 102, 140, 34, { c: C.blue, f: "rgba(127,227,255,.08)" }) + T(x + 70, 119, "R10–R15 in", { s: 11, c: C.blue }) +
      (i < 2 ? A([[x + 140, 31], [x + 150, 31], [x + 150, 119], [x + 158, 119]], { c: C.gold, dash: true }) : "")).join("") +
    note(105, 158, "A's out registers are B's in registers: no copying"), "Overlapped register windows") }
];
X["5.1"] = [
  { title: "Space-time: k = 4 segments, n = 6 tasks", cap: "k + n − 1 = 9 clock cycles instead of n·k = 24. Speedup = nk / (k + n − 1).", svg: (() => {
    const cells = []; for (let t = 0; t < 6; t++) for (let s = 0; s < 4; s++) cells.push([s, t + s, "T" + (t + 1), t === 0 ? "g" : 0]);
    const g = grid(["S1", "S2", "S3", "S4"], 9, cells);
    return svg(g.w + 6, g.h, g.s, "Space time diagram for a four segment pipeline");
  })() }
];
X["5.4"] = [
  { title: "3-segment RISC pipeline: delayed load (Mano Fig 9-9)", cap: "I fetch · A ALU · E execute. A NOP after LOAD R2 lets the ADD use R2.", svg: (() => {
    const rows = ["LOAD R1", "LOAD R2", "NOP", "ADD R3", "STORE"], st = ["I", "A", "E"], cells = [];
    rows.forEach((r, i) => st.forEach((s, j) => cells.push([i, i + j, s, r === "NOP" ? "y" : (r === "LOAD R2" && s === "E") || (r === "ADD R3" && s === "A") ? "g" : 0])));
    const g = grid(rows, 7, cells, { w: 230, x0: 76 });
    return svg(Math.max(g.w + 30, 300), g.h, g.s.replace(/x="0" y="(\d+)"/g, 'x="0" y="$1"'), "RISC pipeline with delayed load");
  })() }
];
X["5.5"] = [
  { title: "Data dependency (RAW) and forwarding", cap: "Fixes: hardware interlocks (stall), operand forwarding, delayed load by the compiler.", svg: svg(360, 150,
    R(0, 10, 230, 32, { r: 4 }) + T(115, 26, "ADD R1, R2, R3", { w: 700, c: "#fff" }) +
    R(0, 90, 230, 32, { r: 4 }) + T(115, 106, "SUB R4, R1, R5", { w: 700, c: "#fff" }) +
    glow(C.gold, A([[200, 42], [200, 88]], { c: C.gold, sw: 2.4 })) + note(240, 66, "R1 needed before") + note(240, 86, "it is written back") +
    note(0, 140, "RAW true · WAR anti · WAW output"), "Read after write dependency") }
];
X["5.6"] = [
  { title: "Branch in a 4-segment pipeline", cap: "FI DA FO EX. Instruction 3 is a branch: 3 bubbles until the target is known.", svg: (() => {
    const cells = [], seg = ["FI", "DA", "FO", "EX"];
    [[0, 0], [1, 1], [2, 2]].forEach(([i, s0]) => seg.forEach((s, j) => cells.push([j, s0 + j, String(i + 1), i === 2 ? "g" : 0])));
    seg.forEach((s, j) => cells.push([j, 6 + j, "4", "b"]));
    [3, 4, 5].forEach(c => cells.push([0, c, "–", "y"]));
    const g = grid(seg, 10, cells);
    return svg(g.w + 6, g.h, g.s, "Branch penalty in a four segment pipeline");
  })() }
];
X["6.2"] = [
  { title: "Memory address map (Mano Table 7-1)", cap: "Four 128 × 8 RAM chips + one 512 × 8 ROM; line 10 picks RAM (0) or ROM (1).", svg: svg(360, 190,
    [["RAM 1", "0000–007F"], ["RAM 2", "0080–00FF"], ["RAM 3", "0100–017F"], ["RAM 4", "0180–01FF"], ["ROM", "0200–03FF"]].map(([n, r], i) =>
      R(0, i * 34, 90, 28, { c: i === 4 ? C.gold : C.blue, glow: true, r: 3 }) + T(45, i * 34 + 14, n, { w: 700, c: i === 4 ? C.gold : C.blue }) + T(100, i * 34 + 14, r, { a: "start", s: 12 }) +
      T(230, i * 34 + 14, i === 4 ? "1 x x x x x x x x x" : "0 " + ["0 0", "0 1", "1 0", "1 1"][i] + " x x x x x x x", { a: "start", s: 10.5, c: C.dim })).join(""), "Memory address map") }
];
X["6.3"] = [
  { title: "Cache in the hierarchy", cap: "Tavg = h·Tc + (1 − h)(Tc + Tm). Locality of reference makes h high.", svg: svg(360, 120,
    chain([["CPU"], ["cache\n(fast, small)", "b"], ["main\nmemory"]], { bw: 90, bh: 44, gap: 40, y: 20 }) +
    T(112, 12, "hit → word", { s: 11, c: C.blue }) + T(244, 12, "miss → block", { s: 11, c: C.gold }) +
    note(0, 100, "write-through: every write · write-back: on eviction"), "Cache between CPU and main memory") }
];
X["6.5"] = [
  { title: "2-way set-associative (Mano Fig 7-15)", cap: "One index, two tag-data pairs. Octal values, 9-bit index, 6-bit tag.", svg: svg(360, 140,
    T(30, 12, "index", { s: 11, c: C.dim }) + T(110, 12, "tag  data", { s: 11, c: C.blue }) + T(250, 12, "tag  data", { s: 11, c: C.gold }) +
    [["000", "01 3450", "02 5670"], ["…", "", ""], ["777", "02 6710", "00 2340"]].map(([a, b, c], i) =>
      T(30, 38 + i * 30, a, { c: C.dim }) + R(60, 24 + i * 30, 120, 28, { c: C.blue, f: "rgba(127,227,255,.06)" }) + T(120, 38 + i * 30, b, { w: 700, c: C.blue }) + R(200, 24 + i * 30, 120, 28, { c: C.gold, f: "rgba(255,207,90,.06)" }) + T(260, 38 + i * 30, c, { w: 700, c: C.gold })).join("") +
    note(0, 128, "compare both tags in parallel; LRU picks the victim"), "Two way set associative cache") }
];
X["6.7"] = [
  { title: "4-way interleaved memory", cap: "Low 2 address bits pick the module, so consecutive words sit in different modules and overlap.", svg: svg(360, 150,
    fields([{ parts: [["word in module", 3, "b"], ["module", 1, "g"]] }]).s +
    [0, 1, 2, 3].map(i => R(i * 90, 60, 80, 70, { r: 4 }) + T(i * 90 + 40, 78, "M" + i, { w: 700, c: C.gold }) + T(i * 90 + 40, 98, "AR · DR", { s: 10.5, c: C.dim }) + T(i * 90 + 40, 116, "words " + i + ", " + (i + 4) + "…", { s: 10 })).join(""), "Four module interleaved memory") }
];
X["6.9"] = [
  { title: "Segmented-page mapping (Mano Fig 12-23)", cap: "Logical address = segment | page | word. Two table look-ups give the physical block.", span: 2, svg: svg(560, 150,
    fields([{ parts: [["segment", 1, "g"], ["page", 1, "b"], ["word", 1]] }], 240).s +
    R(0, 70, 110, 40, { r: 4, c: C.gold }) + T(55, 90, "segment table", { s: 11, w: 700, c: C.gold }) +
    R(160, 70, 110, 40, { r: 4, c: C.blue }) + T(215, 90, "page table", { s: 11, w: 700, c: C.blue }) +
    A([[40, 40], [40, 68]]) + A([[110, 90], [158, 90]]) + A([[120, 40], [200, 68]]) +
    R(330, 70, 220, 40, { r: 4, c: C.yel, glow: true }) + T(440, 90, "physical: block | word", { w: 700, c: C.yel }) +
    A([[270, 90], [328, 90]]) + A([[200, 40], [200, 34], [520, 34], [520, 68]], { dash: true }) +
    note(0, 140, "replacement when no free frame: FIFO · LRU · optimal"), "Segment and page table mapping") }
];
X["7.2"] = [
  { title: "Strobe vs handshake (source-initiated)", cap: "Strobe: one line, no acknowledgement. Handshake: valid ↑ → accepted ↑ → valid ↓ → accepted ↓.", svg: (() => {
    const w = wave([{ n: "data", lv: [0, 1, 1, 1, 1, 1, 0, 0], c: C.dim }, { n: "strobe", lv: [0, 0, 1, 1, 0, 0, 0, 0], c: C.blue }, { n: "valid", lv: [0, 0, 1, 1, 1, 0, 0, 0], c: C.gold }, { n: "accepted", lv: [0, 0, 0, 1, 1, 1, 0, 0], c: C.blue }], 8, { marks: [[2, "1"], [3, "2"], [5, "3"], [6, "4"]] });
    return svg(370, w.h, w.s, "Strobe and handshake timing");
  })() }
];
X["7.3"] = [
  { title: "Programmed I/O loop (Mano Fig 11-10)", cap: "The CPU keeps polling the flag: simple, but it wastes CPU time.", svg: svg(360, 250,
    chain([["read interface\nstatus register"], ["flag = 1 ?", "g"], ["read data register", "b"], ["store in memory"], ["more data?"]], { vert: true, bw: 170, bh: 32, gap: 16, x: 60 }) +
    A([[60, 64], [30, 64], [30, 16], [58, 16]]) + T(20, 44, "no", { s: 10, c: C.gold }) +
    A([[230, 208], [290, 208], [290, 16], [232, 16]]) + T(306, 112, "yes", { s: 10, c: C.dim }), "Programmed input output flowchart") }
];
X["7.6"] = [
  { title: "CPU–IOP communication (Mano Fig 11-21)", cap: "The CPU only starts and checks; the IOP runs its own program from memory.", span: 2, svg: svg(560, 230,
    T(110, 10, "CPU", { w: 700, c: C.gold }) + T(430, 10, "IOP", { w: 700, c: C.blue }) +
    chain([["send instruction\nto test IOP path", "g"], ["if OK: send\nstart I/O", "g"], ["CPU continues\nother work"], ["request IOP\nstatus", "g"], ["check status\nword"]], { vert: true, bw: 200, bh: 32, gap: 10, x: 10 }).replace(/<g/g, "<g").replace(/^/, '<g transform="translate(0,22)">') + "</g>" +
    '<g transform="translate(0,22)">' + chain([["transfer status\nword to memory", "b"], ["access memory\nfor IOP program", "b"], ["conduct I/O\ntransfers"], ["request CPU\ninterrupt", "b"], ["transfer status\nword"]], { vert: true, bw: 200, bh: 32, gap: 10, x: 330 }) + "</g>", "CPU and IOP communication sequence") }
];
X["7.7"] = [
  { title: "Serial (daisy-chain) bus arbitration (Mano Fig 13-10)", cap: "PI → PO passes priority down the chain; the bus-busy line stops anyone else.", span: 2, svg: svg(560, 120,
    [0, 1, 2, 3].map(i => R(30 + i * 130, 30, 90, 44, { r: 4, c: i === 0 ? C.gold : C.line, glow: i === 0 }) + T(75 + i * 130, 46, "arbiter " + (i + 1), { s: 11, w: 700, c: i === 0 ? C.gold : "#fff" }) + T(75 + i * 130, 62, "PI   PO", { s: 10, c: C.dim }) + (i < 3 ? A([[120 + i * 130, 52], [158 + i * 130, 52]], { c: C.blue }) : "")).join("") +
    A([[0, 52], [28, 52]], { c: C.blue }) + T(4, 40, "1", { s: 10, c: C.blue, a: "start" }) +
    `<line x1="20" y1="100" x2="540" y2="100" stroke="${C.gold}" stroke-width="2.4" style="filter:drop-shadow(0 0 4px ${C.gold})"/>` + T(280, 112, "bus busy line", { s: 11, c: C.gold }) +
    [0, 1, 2, 3].map(i => `<line x1="${75 + i * 130}" y1="74" x2="${75 + i * 130}" y2="100" stroke="${C.dim}" stroke-width="1.5"/>`).join(""), "Daisy chain bus arbitration") }
];
X["7.8"] = [
  { title: "Shared memory with a semaphore", cap: "Test-and-set (TSL) reads and sets the semaphore in one indivisible cycle.", svg: svg(360, 170,
    [0, 1, 2].map(i => R(i * 120, 0, 100, 36, { r: 4 }) + T(i * 120 + 50, 18, "P" + (i + 1), { w: 700, c: "#fff" }) + `<line x1="${i * 120 + 50}" y1="36" x2="${i * 120 + 50}" y2="70" stroke="${C.dim}" stroke-width="1.5"/>`).join("") +
    `<line x1="10" y1="70" x2="350" y2="70" stroke="${C.blue}" stroke-width="3" style="filter:drop-shadow(0 0 4px ${C.blue})"/>` + T(180, 60, "system bus", { s: 10, c: C.blue }) +
    `<line x1="180" y1="70" x2="180" y2="100" stroke="${C.dim}" stroke-width="1.5"/>` + R(80, 100, 200, 36, { r: 4, c: C.gold, glow: true }) + T(180, 118, "shared memory · semaphore S", { s: 11, w: 700, c: C.gold }) +
    note(0, 160, "S = 1: section busy · S = 0: free"), "Processors sharing memory guarded by a semaphore") }
];

LAB.bpExtra = X;
})();
