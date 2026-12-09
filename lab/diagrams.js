/* CAO Lab — drag-and-drop labelling diagrams.
   Each diagram: { id, unit, sheet, title, desc, w, h, extra:[distractors], build(d) }
   d.slot(x,y,w,h,answer) marks a blank; everything else is drawn as SVG. */
(function(){
"use strict";
const { u: U, svg: S } = LAB;
const add = o => LAB.diagrams.push(o);

LAB.mkDiagram = (W, H) => {
  const d = { s: "", slots: [], w: W, h: H };
  d.t = (x, y, t, cls = "", a = "middle") => { d.s += S.text(x, y, t, cls, a); return d; };
  d.b = (x, y, w, h, t = "", cls = "", tcls = "b") => { d.s += S.box(x, y, w, h, cls); if (t) d.s += S.text(x + w / 2, y + h / 2, t, tcls); return d; };
  d.w = (pts, cls = "") => { d.s += S.wire(pts, 0, cls); return d; };
  d.a = (pts, cls = "") => { d.s += S.arrow(pts, 0, cls); return d; };
  d.dot = (x, y) => { d.s += S.dot(x, y); return d; };
  d.g = (type, x, y, w, h) => { const g = S.gate(type, x, y, w, h); d.s += g.s; return g; };
  d.mux = (x, y, w, h) => { d.s += S.mux(x, y, w, h); return d; };
  d.raw = s => { d.s += s; return d; };
  d.slot = (x, y, w, h, ans) => { d.slots.push({ x, y, w, h, ans }); return d; };
  /* a box whose label is a blank */
  d.bs = (x, y, w, h, ans, cls = "", sh = 26) => { d.b(x, y, w, h, "", cls); d.slot(x + 6, y + (h - sh) / 2, w - 12, sh, ans); return d; };
  d.diamond = (cx, cy, w, h, t) => { d.s += `<path class="blk soft" d="M${cx} ${cy - h / 2} L${cx + w / 2} ${cy} L${cx} ${cy + h / 2} L${cx - w / 2} ${cy} Z"/>`; if (t) d.t(cx, cy, t, "b"); return d; };
  return d;
};

/* ============================================================ UNIT 1 */
add({ id: "d-gates", unit: 1, sheet: "1.4", title: "Name the logic gate symbols", w: 720, h: 290,
desc: "Drop each gate's name under its symbol. Positions shuffle every time you reset.",
build(d){
  U.shuffle(["AND","OR","NOT","NAND","NOR","XOR","XNOR","BUF"]).forEach((t, i) => {
    const c = i % 4, r = Math.floor(i / 4), cx = 95 + c * 175, y = 30 + r * 140;
    const g = d.g(t, cx - 35, y, 70, 46), single = t === "NOT" || t === "BUF";
    d.w([[cx - 62, g.a[1]], g.a]); if (!single) d.w([[cx - 62, g.b[1]], g.b]); d.w([g.o, [cx + 62, g.o[1]]]);
    d.slot(cx - 62, y + 64, 124, 28, t === "BUF" ? "Buffer" : t);
  });
}});

add({ id: "d-ha", unit: 1, sheet: "1.6", title: "Half adder logic diagram", w: 640, h: 236, extra: ["S = AB", "C = A + B", "OR"],
desc: "Label the two gates and the two outputs.",
build(d){
  const X = d.g("XOR", 260, 40, 70, 48), N = d.g("AND", 260, 140, 70, 48);
  d.w([[70, X.a[1]], X.a]).w([[150, X.a[1]], [150, N.a[1]], N.a]).dot(150, X.a[1]);
  d.w([[70, X.b[1]], X.b]).w([[200, X.b[1]], [200, N.b[1]], N.b]).dot(200, X.b[1]);
  d.t(55, X.a[1], "A", "b").t(55, X.b[1], "B", "b");
  d.w([X.o, [450, X.o[1]]]).w([N.o, [450, N.o[1]]]);
  d.slot(458, X.o[1] - 14, 160, 28, "S = A ⊕ B").slot(458, N.o[1] - 14, 160, 28, "C = AB");
  d.slot(245, 94, 100, 26, "XOR").slot(245, 196, 100, 26, "AND");
}});

add({ id: "d-fa", unit: 1, sheet: "1.6", title: "Full adder from two half adders", w: 770, h: 270, extra: ["AND", "Full adder", "S = xy"],
desc: "A full adder = 2 half adders + 1 OR gate. Label the blocks, the carry input and both outputs.",
build(d){
  d.bs(160, 40, 120, 90, "Half adder").bs(360, 30, 120, 90, "Half adder");
  d.t(292, 55, "S", "sm", "start").t(292, 115, "C", "sm", "start").t(492, 45, "S", "sm", "start").t(492, 105, "C", "sm", "start");
  d.a([[60, 65], [160, 65]]).a([[60, 105], [160, 105]]).t(48, 65, "x", "b").t(48, 105, "y", "b");
  d.a([[280, 55], [360, 55]]);
  d.slot(4, 216, 100, 28, "z (carry in)").a([[106, 230], [340, 230], [340, 95], [360, 95]]);
  const O = d.g("OR", 540, 120, 64, 44);
  d.w([[480, 95], [515, 95], [515, O.a[1]], O.a]).w([[280, 115], [300, 115], [300, 190], [522, 190], [522, O.b[1]], O.b]);
  d.w([[480, 45], [600, 45]]).slot(606, 31, 158, 28, "S = x ⊕ y ⊕ z");
  d.w([O.o, [612, O.o[1]]]).slot(616, O.o[1] - 14, 150, 28, "C = xy + z(x ⊕ y)");
  d.slot(522, 172, 100, 26, "OR");
}});

add({ id: "d-mux4", unit: 1, sheet: "1.8", title: "4 × 1 multiplexer (gate level)", w: 760, h: 330, extra: ["S1S0'I1", "S1'S0I2", "AND"],
desc: "Each AND gate passes one data input when its select combination is active. Label each product term, the OR gate and the output.",
build(d){
  const rails = [["S1", 200], ["S1'", 230], ["S0", 260], ["S0'", 290]];
  rails.forEach(([n, x]) => d.t(x, 16, n, "mono b").w([[x, 28], [x, 310]]));
  const sel = [[230, 290], [230, 260], [200, 290], [200, 260]];
  for (let i = 0; i < 4; i++) {
    const gy = 34 + i * 72, g = d.g("AND", 380, gy, 60, 44);
    d.w([[sel[i][0], gy + 8], [380, gy + 8]]).dot(sel[i][0], gy + 8).w([[sel[i][1], gy + 22], [380, gy + 22]]).dot(sel[i][1], gy + 22);
    d.w([[50, gy + 36], [380, gy + 36]]).t(36, gy + 36, "I" + i, "mono b");
    void g;
  }
  const O = S.gate("OR", 560, 110, 70, 110); d.raw(O.s);
  for (let i = 0; i < 4; i++) { const gy = 34 + i * 72, xt = 470 + i * 14, oy = 128 + i * 25; d.w([[440, gy + 22], [xt, gy + 22], [xt, oy], [568, oy]]); }
  ["S1'S0'I0", "S1'S0I1", "S1S0'I2", "S1S0I3"].forEach((t, i) => d.slot(442, 34 + i * 72 - 6, 100, 22, t));
  d.w([O.o, [672, O.o[1]]]).slot(678, O.o[1] - 14, 70, 28, "Y").slot(552, 232, 90, 26, "OR");
}});

add({ id: "d-dec24", unit: 1, sheet: "1.9", title: "2-to-4 line decoder with enable", w: 720, h: 320, extra: ["D0 = A1A0", "D3 = A1'A0'"],
desc: "Each AND gate decodes one minterm of A1 A0, gated by the enable input. Label the outputs and the enable line.",
build(d){
  const rails = [["A1", 120], ["A1'", 150], ["A0", 180], ["A0'", 210]];
  rails.forEach(([n, x]) => d.t(x, 16, n, "mono b").w([[x, 28], [x, 300]]));
  d.w([[262, 32], [262, 300]]).slot(248, 2, 96, 26, "E (enable)");
  const sel = [[150, 210], [150, 180], [120, 210], [120, 180]];
  const outs = ["D0 = A1'A0'", "D1 = A1'A0", "D2 = A1A0'", "D3 = A1A0"];
  for (let i = 0; i < 4; i++) {
    const gy = 46 + i * 66; d.g("AND", 330, gy, 60, 44);
    d.w([[sel[i][0], gy + 8], [330, gy + 8]]).dot(sel[i][0], gy + 8).w([[sel[i][1], gy + 22], [330, gy + 22]]).dot(sel[i][1], gy + 22).w([[262, gy + 36], [330, gy + 36]]).dot(262, gy + 36);
    d.w([[390, gy + 22], [440, gy + 22]]).slot(446, gy + 8, 170, 28, outs[i]);
  }
}});

add({ id: "d-sr", unit: 1, sheet: "1.7", title: "SR latch with NOR gates", w: 600, h: 262, extra: ["NAND", "D", "Clock"],
desc: "Two cross-coupled NOR gates. R goes to the gate that produces Q.",
build(d){
  const A = d.g("NOR", 250, 40, 70, 50), B = d.g("NOR", 250, 160, 70, 50);
  d.w([[110, A.a[1]], A.a]).slot(40, A.a[1] - 14, 64, 28, "R");
  d.w([[110, B.b[1]], B.b]).slot(40, B.b[1] - 14, 64, 28, "S");
  d.w([A.o, [460, A.o[1]]]).slot(468, A.o[1] - 14, 64, 28, "Q");
  d.w([B.o, [460, B.o[1]]]).slot(468, B.o[1] - 14, 64, 28, "Q'");
  d.w([[380, A.o[1]], [380, 105], [216, 142], [216, B.a[1]], B.a]).dot(380, A.o[1]);
  d.w([[404, B.o[1]], [404, 148], [236, 112], [236, A.b[1]], A.b]).dot(404, B.o[1]);
  d.slot(250, 10, 70, 24, "NOR").slot(250, 222, 70, 24, "NOR");
}});

add({ id: "d-ff", unit: 1, sheet: "1.7", title: "Flip-flop facts table", w: 720, h: 250, extra: ["J + K'Q", "T'Q'", "JK = 11 invalid"],
desc: "Fill in each flip-flop's characteristic equation and what its special input does.",
build(d){
  const cx = [20, 160, 420], cw = [140, 260, 280];
  ["Flip-flop", "Q(t+1) =", "Special input"].forEach((h, i) => d.b(cx[i], 14, cw[i], 34, h, "soft"));
  const rows = [["SR", "S + R'Q", "SR = 11 invalid"], ["JK", "JQ' + K'Q", "JK = 11 toggles"], ["D", "D", "Output follows D"], ["T", "T ⊕ Q", "T = 1 toggles"]];
  rows.forEach((r, j) => { const y = 48 + j * 46; d.b(cx[0], y, cw[0], 46, r[0]); d.b(cx[1], y, cw[1], 46); d.b(cx[2], y, cw[2], 46); d.slot(cx[1] + 8, y + 9, cw[1] - 16, 28, r[1]).slot(cx[2] + 8, y + 9, cw[2] - 16, 28, r[2]); });
}});

/* ============================================================ UNIT 2 */
add({ id: "d-busmux", unit: 2, sheet: "2.2", title: "Bus system for four registers (multiplexers)", w: 760, h: 400, extra: ["3-state buffer", "2 × 4 decoder"],
desc: "Bit i of every register goes to MUX i. The select lines pick which register drives all four bus lines. Fill in the function table too.",
build(d){
  const R = ["D", "C", "B", "A"];
  R.forEach((r, j) => { const x = 30 + j * 180; d.b(x, 20, 150, 40, "Register " + r); [3, 2, 1, 0].forEach((b, k) => d.t(x + 22 + k * 36, 72, b, "sm")); });
  for (let m = 0; m < 4; m++) { const x = 30 + m * 180; d.b(x, 150, 150, 46, m === 3 ? "" : "MUX " + (3 - m), "soft"); }
  d.slot(36, 160, 138, 26, "4 × 1 MUX");
  for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) { const sx = 30 + j * 180 + 22 + k * 36, tx = 30 + k * 180 + 22 + j * 36; d.w([[sx, 80], [sx, 100 + j * 8], [tx, 100 + j * 8], [tx, 150]], "thin"); }
  d.w([[60, 216], [700, 216]]).w([[60, 230], [700, 230]]);
  for (let m = 0; m < 4; m++) { const x = 30 + m * 180; d.w([[x + 40, 196], [x + 40, 216]], "thin").w([[x + 60, 196], [x + 60, 230]], "thin").a([[x + 120, 196], [x + 120, 262]]); }
  d.slot(4, 203, 52, 24, "S1").slot(4, 228, 52, 24, "S0");
  d.raw(`<rect x="30" y="262" width="690" height="18" rx="4" fill="var(--surface-2)" stroke="var(--ink-3)"/>`).slot(250, 284, 240, 26, "4-line common bus");
  d.b(160, 318, 120, 24, "S1 S0", "soft", "sm").b(280, 318, 180, 24, "Register selected", "soft", "sm");
  ["00", "01", "10", "11"].forEach((s, i) => { const x = 160 + (i % 2) * 300, y = 342 + Math.floor(i / 2) * 28; void x; void y; });
  [["0 0", "A"], ["0 1", "B"], ["1 0", "C"], ["1 1", "D"]].forEach(([s, r], i) => { const col = i % 2, row = Math.floor(i / 2), x = 30 + col * 360, y = 346 + row * 26; d.t(x + 160, y + 12, s, "mono"); d.slot(x + 200, y, 90, 24, r); });
}});

add({ id: "d-addsub", unit: 2, sheet: "2.3", title: "4-bit adder-subtractor", w: 770, h: 290, extra: ["AND", "C3", "B3"],
desc: "XOR gates pass B (M = 0) or B' (M = 1), and M also feeds the first carry. Label the mode line, carries, one input pair and outputs.",
build(d){
  for (let j = 0; j < 4; j++) {
    const i = 3 - j, x = 60 + j * 170;
    d.b(x, 150, 110, 56, "FA");
    const g = d.g("XOR", x + 58, 66, 46, 34);
    d.w([[x + 40, 20], [x + 40, g.a[1]], g.a]).w([[x + 52, 122], [x + 52, g.b[1]], g.b]).dot(x + 52, 122);
    d.a([[g.o[0], g.o[1]], [x + 112, g.o[1]], [x + 112, 132], [x + 88, 132], [x + 88, 150]]);
    d.a([[x + 22, 42], [x + 22, 150]]);
    d.a([[x + 55, 206], [x + 55, 246]]);
    if (i !== 0 && i !== 3) d.t(x + 22, 30, "A" + i, "mono b");
    if (i !== 0) d.t(x + 40, 10, "B" + i, "mono b");
    if (i !== 0 && i !== 3) d.t(x + 55, 260, "S" + i, "mono b");
    if (j > 0) { d.a([[x, 178], [x - 60, 178]]); d.t(x - 30, 170, "C" + (i + 1), "sm"); }
  }
  d.slot(58, 22, 44, 20, "A3").slot(608, 0, 44, 20, "B0").slot(568, 22, 44, 20, "A0");
  d.slot(84, 250, 60, 26, "S3").slot(594, 250, 60, 26, "S0");
  d.w([[70, 122], [726, 122], [726, 178]]).a([[726, 178], [680, 178]]).slot(10, 109, 54, 26, "M");
  d.slot(690, 184, 60, 26, "C0");
  d.a([[60, 178], [20, 178]]).slot(4, 186, 54, 26, "C4");
  d.slot(160, 40, 60, 22, "XOR");
}});

add({ id: "d-tristate", unit: 2, sheet: "2.2", title: "Bus line with three-state buffers", w: 720, h: 300, extra: ["4 × 1 MUX", "Load"],
desc: "Only one buffer may be enabled at a time, so a decoder drives the control inputs. Label the parts.",
build(d){
  ["A0", "B0", "C0", "D0"].forEach((n, i) => {
    const x = 120 + i * 150;
    d.t(x, 22, n, "mono b").w([[x, 34], [x, 80]]);
    d.raw(`<path class="gate" d="M${x - 20} 80 L${x + 20} 80 L${x} 122 Z"/>`);
    d.w([[x, 122], [x, 170]]).dot(x, 170);
    d.w([[x - 40, 230], [x - 40, 100], [x - 10, 100]]).t(x - 46, 222, i, "sm", "end");
  });
  d.slot(150, 82, 98, 26, "Control input C").slot(6, 70, 90, 26, "Three-state buffer");
  d.w([[60, 170], [640, 170]]).a([[640, 170], [680, 170]]).slot(470, 176, 180, 26, "Bus line for bit 0");
  d.b(40, 230, 520, 44, "", "soft").slot(220, 239, 160, 26, "2 × 4 decoder");
  d.w([[560, 240], [600, 240]]).slot(604, 228, 50, 24, "S1").w([[560, 256], [600, 256]]).slot(604, 250, 50, 24, "S0").w([[560, 268], [592, 268], [592, 290]]).slot(600, 274, 110, 24, "E (enable)");
}});

/* ============================================================ UNIT 3 */
add({ id: "d-bus", unit: 3, sheet: "3.2", title: "Basic computer registers connected to the common bus", w: 760, h: 590, extra: ["MAR", "SP", "Control unit"],
desc: "Mano Fig 5-4. Numbers next to the bus are the S2 S1 S0 select codes. Fill in each register / unit.",
build(d){
  d.raw(`<rect x="640" y="30" width="30" height="540" rx="4" fill="var(--surface-2)" stroke="var(--ink-3)"/>`);
  d.slot(560, 4, 190, 24, "16-bit common bus");
  const rows = [[40, 46, "Memory unit 4096 × 16", 7, ""], [110, 34, "AR", 1, "LD INR CLR"], [160, 34, "PC", 2, "LD INR CLR"], [210, 34, "DR", 3, "LD INR CLR"], [320, 34, "AC", 4, "LD INR CLR"], [375, 34, "INPR", null, ""], [425, 34, "IR", 5, "LD"], [475, 34, "TR", 6, "LD INR CLR"], [525, 34, "OUTR", null, "LD"]];
  rows.forEach(([y, h, ans, num, ctl]) => {
    d.b(170, y, 300, h); d.slot(178, y + (h - 26) / 2, 200, 26, ans);
    if (ctl) d.t(462, y + h / 2, ctl, "sm", "end");
    if (num != null) { d.w([[470, y + h / 2], [640, y + h / 2]]); d.t(625, y + h / 2 - 9, num, "mono b"); }
    else if (ans === "OUTR") d.a([[640, y + h / 2], [472, y + h / 2]]);
  });
  d.b(170, 265, 160, 36); d.slot(176, 270, 148, 26, "Adder & logic");
  d.b(360, 265, 48, 36); d.slot(364, 270, 40, 26, "E");
  d.a([[250, 301], [250, 320]]);
  d.w([[170, 127], [140, 127], [140, 63]]).a([[140, 63], [170, 63]]).t(120, 95, "Address", "sm", "end");
  d.w([[170, 227], [150, 227]]).w([[150, 227], [150, 275]]).a([[150, 275], [170, 275]]);
  d.w([[170, 337], [130, 337], [130, 287]]).a([[130, 287], [170, 287]]);
  d.w([[170, 392], [110, 392], [110, 295]]).a([[110, 295], [170, 295]]);
  d.t(480, 580, "Clock →", "sm", "start");
}});

add({ id: "d-cu", unit: 3, sheet: "3.4", title: "Control unit of the basic computer", w: 760, h: 470, extra: ["Program counter", "8 × 3 encoder"],
desc: "Mano Fig 5-6. The opcode is decoded into D0–D7, the sequence counter into T0–T15, and control gates combine them.",
build(d){
  d.b(160, 20, 480, 40); d.w([[200, 20], [200, 60]]).w([[320, 20], [320, 60]]);
  d.t(180, 40, "15", "mono").t(260, 40, "14 13 12", "mono").t(480, 40, "11 – 0", "mono");
  d.slot(6, 27, 148, 26, "Instruction register (IR)");
  d.a([[260, 60], [260, 100]]).bs(190, 100, 150, 46, "3 × 8 decoder");
  d.a([[180, 60], [180, 80], [125, 80], [125, 104]]).bs(100, 104, 50, 40, "I");
  d.a([[265, 146], [265, 200]]).slot(275, 158, 110, 24, "D0 … D7");
  d.a([[125, 144], [125, 200]]);
  d.a([[480, 60], [480, 200]]);
  d.bs(90, 200, 580, 70, "Control logic gates");
  d.a([[670, 235], [740, 235]]).t(705, 222, "Control", "sm").t(705, 252, "outputs", "sm");
  d.bs(300, 330, 200, 46, "4 × 16 decoder").a([[400, 330], [400, 270]]).slot(410, 286, 120, 24, "T0 … T15");
  d.bs(300, 410, 200, 46, "4-bit sequence counter (SC)", "", 26).a([[400, 410], [400, 376]]);
  d.a([[150, 420], [300, 420]]).slot(20, 408, 126, 24, "Increment (INR)");
  d.a([[150, 440], [300, 440]]).slot(20, 432, 126, 24, "Clear (CLR)");
  d.a([[560, 433], [500, 433]]).slot(566, 421, 90, 24, "Clock");
}});

add({ id: "d-fmt", unit: 3, sheet: "3.3", title: "Basic computer instruction formats", w: 760, h: 330, extra: ["Effective address", "0 0 0"],
desc: "Three 16-bit formats. Name each format and fill in its fields.",
build(d){
  const fx = [200, 240, 330], fw = [40, 90, 410];
  const rows = [["Memory-reference", ["I", "Opcode", "Address"], "opcode 000 – 110"], ["Register-reference", ["0", "1 1 1", "Register operation"], "7xxx"], ["Input-output", ["1", "1 1 1", "I/O operation"], "Fxxx"]];
  rows.forEach(([name, f, hint], r) => {
    const y = 50 + r * 100;
    d.t(220, y - 12, "15", "mono sm").t(285, y - 12, "14 – 12", "mono sm").t(535, y - 12, "11 – 0", "mono sm");
    f.forEach((ans, k) => { d.b(fx[k], y, fw[k], 40); d.slot(fx[k] + 3, y + 7, fw[k] - 6, 26, ans); });
    d.slot(10, y + 6, 180, 28, name);
    d.t(535, y + 56, "(" + hint + ")", "sm");
  });
}});

add({ id: "d-cycle", unit: 3, sheet: "3.5", title: "Instruction cycle flowchart", w: 760, h: 560, extra: ["PC ← AR", "AR ← AR + 1", "DR ← M[AR]"],
desc: "Mano Fig 5-9. Fill in the fetch, decode, indirect and execute boxes.",
build(d){
  d.b(300, 8, 160, 30, "Start: SC ← 0", "soft");
  d.a([[380, 38], [380, 58]]);
  d.b(250, 58, 260, 32).slot(256, 61, 248, 26, "AR ← PC").t(240, 74, "T0", "mono b", "end");
  d.a([[380, 90], [380, 108]]);
  d.b(200, 108, 360, 32).slot(206, 111, 348, 26, "IR ← M[AR], PC ← PC + 1").t(190, 124, "T1", "mono b", "end");
  d.a([[380, 140], [380, 158]]);
  d.b(150, 158, 460, 32).slot(156, 161, 448, 26, "Decode IR(12–14), AR ← IR(0–11), I ← IR(15)").t(140, 174, "T2", "mono b", "end");
  d.a([[380, 190], [380, 210]]);
  d.diamond(380, 236, 130, 52, "D7");
  d.w([[315, 236], [190, 236]]).a([[190, 236], [190, 290]]).t(250, 226, "= 0 (memory-ref)", "sm");
  d.w([[445, 236], [570, 236]]).a([[570, 236], [570, 290]]).t(510, 226, "= 1 (reg. or I/O)", "sm");
  d.diamond(190, 316, 100, 50, "I").diamond(570, 316, 100, 50, "I");
  d.w([[140, 316], [115, 316]]).a([[115, 316], [115, 370]]).t(125, 304, "1", "sm");
  d.w([[240, 316], [285, 316]]).a([[285, 316], [285, 370]]).t(262, 304, "0", "sm");
  d.w([[520, 316], [495, 316]]).a([[495, 316], [495, 370]]).t(505, 304, "1", "sm");
  d.w([[620, 316], [665, 316]]).a([[665, 316], [665, 370]]).t(642, 304, "0", "sm");
  d.b(40, 370, 150, 34).slot(44, 374, 142, 26, "AR ← M[AR]").t(115, 414, "T3 · indirect", "sm");
  d.b(210, 370, 150, 34).slot(214, 374, 142, 26, "Nothing").t(285, 414, "T3 · direct", "sm");
  d.b(420, 370, 150, 34).slot(424, 374, 142, 26, "Execute I/O instruction").t(495, 414, "T3", "sm");
  d.b(590, 370, 150, 34).slot(594, 374, 142, 26, "Execute register-reference").t(665, 414, "T3", "sm");
  d.w([[115, 424], [115, 440], [285, 440], [285, 424]]).a([[200, 440], [200, 462]]);
  d.b(80, 462, 240, 34).slot(84, 466, 232, 26, "Execute memory-reference instruction").t(200, 506, "T4 onward", "sm");
  d.w([[495, 424], [495, 520]]).w([[665, 424], [665, 520]]).w([[200, 496], [200, 520]]).w([[200, 520], [740, 520], [740, 22]]).a([[740, 22], [460, 22]]);
  d.t(560, 534, "SC ← 0, back to fetch", "sm");
}});

/* ============================================================ UNIT 4 */
add({ id: "d-genreg", unit: 4, sheet: "4.1", title: "Register set with common ALU", w: 760, h: 440, extra: ["Accumulator", "SP", "4 × 16 decoder"],
desc: "Mano Fig 8-2. Seven registers feed two multiplexers; a decoder picks which register loads the ALU result.",
build(d){
  for (let i = 1; i <= 7; i++) d.b(30, 22 + (i - 1) * 36, 90, 28, "R" + i);
  d.b(30, 286, 90, 28).slot(34, 287, 82, 26, "Input");
  d.w([[150, 36], [150, 300]]);
  for (let i = 0; i < 7; i++) d.w([[120, 36 + i * 36], [150, 36 + i * 36]], "thin");
  d.w([[120, 300], [150, 300]], "thin");
  d.mux(200, 40, 76, 150).slot(203, 103, 70, 24, "MUX A").a([[150, 115], [200, 115]]);
  d.mux(200, 230, 76, 150).slot(203, 293, 70, 24, "MUX B").a([[150, 305], [200, 305]]);
  d.a([[238, 24], [238, 46]]).slot(244, 22, 70, 20, "SELA");
  d.a([[238, 406], [238, 372]]).slot(198, 410, 80, 22, "SELB");
  d.raw(`<path class="blk" d="M370 130 L460 170 L460 290 L370 330 L370 250 L392 230 L370 210 Z"/>`).slot(376, 218, 80, 24, "ALU");
  d.a([[276, 115], [320, 115], [320, 160], [370, 160]]).t(320, 104, "A bus", "sm").a([[276, 305], [320, 305], [320, 300], [370, 300]]).t(320, 318, "B bus", "sm");
  d.a([[415, 372], [415, 312]]).slot(375, 376, 80, 22, "OPR");
  d.a([[460, 230], [652, 230]]).slot(656, 216, 96, 28, "Output");
  d.w([[600, 230], [600, 400], [12, 400], [12, 30]]).a([[12, 30], [30, 30]]).t(300, 392, "to register inputs", "sm");
  d.bs(520, 50, 140, 46, "3 × 8 decoder").a([[590, 18], [590, 50]]).slot(612, 4, 70, 22, "SELD");
  d.w([[520, 73], [480, 73], [480, 12], [130, 12]]).a([[130, 12], [130, 22]]).slot(330, 16, 120, 22, "Load (7 lines)");
}});

add({ id: "d-regstack", unit: 4, sheet: "4.2", title: "64-word register stack", w: 640, h: 380, extra: ["PC", "AC"],
desc: "Mano Fig 8-3. SP points at the top item; FULL and EMTY are one-bit flags; DR holds the word being pushed or popped.",
build(d){
  const rows = [["63", ""], ["…", ""], ["4", ""], ["3", "C"], ["2", "B"], ["1", "A"], ["0", ""]];
  d.t(230, 22, "Address", "sm", "end");
  rows.forEach(([a, c], i) => { const y = 36 + i * 38; d.b(260, y, 160, 38, c); d.t(240, y + 19, a, "mono", "end"); });
  d.bs(40, 30, 76, 32, "FULL").bs(130, 30, 76, 32, "EMTY");
  d.bs(60, 150, 80, 34, "SP").a([[140, 167], [258, 167]]);
  d.slot(430, 155, 150, 26, "Top of stack");
  d.bs(470, 310, 100, 36, "DR").w([[470, 328], [340, 328], [340, 302]]).a([[340, 302], [340, 304]]);
  d.slot(440, 44, 120, 22, "64 words");
}});

add({ id: "d-memstack", unit: 4, sheet: "4.2", title: "Computer memory with program, data and stack", w: 640, h: 430, extra: ["IR", "Heap", "TR"],
desc: "Mano Fig 8-4. The stack grows downward from 4001 toward 3000.",
build(d){
  d.b(240, 30, 200, 90).slot(250, 62, 180, 26, "Program (instructions)").t(225, 34, "1000", "mono sm", "end");
  d.b(240, 140, 200, 90).slot(250, 172, 180, 26, "Data (operands)").t(225, 144, "2000", "mono sm", "end");
  d.b(240, 250, 200, 150).slot(250, 260, 180, 26, "Stack").t(225, 252, "3000", "mono sm", "end");
  [["3997", 300], ["3998", 322], ["3999", 344], ["4000", 366], ["4001", 392]].forEach(([a, y]) => { d.t(225, y, a, "mono sm", "end"); d.w([[240, y + 10], [440, y + 10]], "thin"); });
  d.bs(60, 52, 80, 34, "PC").a([[140, 69], [238, 69]]);
  d.bs(60, 162, 80, 34, "AR").a([[140, 179], [238, 179]]);
  d.bs(60, 283, 80, 34, "SP").a([[140, 300], [238, 300]]);
  d.bs(500, 340, 90, 34, "DR").a([[500, 357], [442, 357]]);
  d.t(560, 280, "grows ↑", "sm");
}});

/* ============================================================ UNIT 5 */
add({ id: "d-arpipe", unit: 5, sheet: "5.3", title: "Pipeline for Ai × Bi + Ci", w: 640, h: 450, extra: ["Divider", "R6"],
desc: "Mano Fig 9-2: three segments separated by registers.",
build(d){
  d.slot(100, 6, 50, 24, "Ai").slot(250, 6, 50, 24, "Bi").slot(405, 6, 50, 24, "Ci");
  d.a([[125, 30], [125, 70]]).a([[275, 30], [275, 70]]).a([[430, 30], [430, 230]]);
  d.bs(80, 70, 90, 36, "R1").bs(230, 70, 90, 36, "R2");
  d.a([[125, 106], [125, 130], [170, 130], [170, 150]]).a([[275, 106], [275, 130], [240, 130], [240, 150]]);
  d.bs(120, 150, 170, 44, "Multiplier");
  d.a([[205, 194], [205, 230]]);
  d.bs(160, 230, 90, 36, "R3").bs(385, 230, 90, 36, "R4");
  d.a([[205, 266], [205, 290], [290, 290], [290, 310]]).a([[430, 266], [430, 290], [370, 290], [370, 310]]);
  d.bs(240, 310, 180, 44, "Adder");
  d.a([[330, 354], [330, 390]]).bs(285, 390, 90, 36, "R5");
  d.t(560, 88, "Segment 1", "sm").t(560, 210, "Segment 2", "sm").t(560, 340, "Segment 3", "sm");
  d.raw(`<line x1="20" y1="128" x2="620" y2="128" stroke="var(--line)" stroke-dasharray="4 4"/><line x1="20" y1="286" x2="620" y2="286" stroke="var(--line)" stroke-dasharray="4 4"/>`);
}});

add({ id: "d-fppipe", unit: 5, sheet: "5.3", title: "Floating-point adder pipeline", w: 720, h: 470, extra: ["Fetch operands", "Multiply mantissas"],
desc: "Mano Fig 9-6: four segments for X = A × 2^a plus Y = B × 2^b.",
build(d){
  d.t(190, 18, "Exponents a, b", "sm b").t(510, 18, "Mantissas A, B", "sm b");
  d.a([[190, 28], [190, 70]]).a([[510, 28], [510, 190]]);
  d.bs(60, 70, 260, 44, "Compare exponents by subtraction");
  d.a([[190, 114], [190, 190]]).w([[320, 92], [430, 92]]).a([[430, 92], [430, 190]]).t(375, 82, "difference", "sm");
  d.bs(60, 190, 260, 44, "Choose exponent").bs(380, 190, 260, 44, "Align mantissas");
  d.a([[190, 234], [190, 370]]).a([[510, 234], [510, 290]]);
  d.bs(380, 290, 260, 44, "Add or subtract mantissas");
  d.a([[510, 334], [510, 370]]).w([[380, 312], [350, 312], [350, 392]]).a([[350, 392], [320, 392]]);
  d.bs(60, 370, 260, 44, "Adjust exponent").bs(380, 370, 260, 44, "Normalize result");
  d.a([[190, 414], [190, 450]]).a([[510, 414], [510, 450]]);
  ["Segment 1", "Segment 2", "Segment 3", "Segment 4"].forEach((s, i) => d.t(680, [92, 212, 312, 392][i], s, "sm"));
}});

add({ id: "d-ipipe", unit: 5, sheet: "5.2", title: "Four-segment instruction pipeline", w: 760, h: 520, extra: ["Write back result", "Increment SC"],
desc: "Mano Fig 9-7. Branches and interrupts empty the pipe.",
build(d){
  ["Segment 1", "Segment 2", "", "Segment 3", "Segment 4"].forEach((s, i) => s && d.t(80, [38, 108, 0, 248, 318][i], s, "sm b"));
  d.bs(180, 20, 360, 36, "Fetch instruction from memory");
  d.a([[360, 56], [360, 90]]).bs(180, 90, 360, 36, "Decode instruction and calculate effective address");
  d.a([[360, 126], [360, 150]]).diamond(360, 176, 140, 50, "Branch?");
  d.w([[430, 176], [600, 176]]).a([[600, 176], [600, 200]]).t(470, 166, "yes", "sm");
  d.a([[360, 201], [360, 230]]).t(372, 214, "no", "sm", "start");
  d.bs(180, 230, 360, 36, "Fetch operand from memory");
  d.a([[360, 266], [360, 300]]).bs(180, 300, 360, 36, "Execute instruction");
  d.a([[360, 336], [360, 362]]).diamond(360, 388, 150, 50, "Interrupt?");
  d.w([[435, 388], [560, 388]]).a([[560, 388], [560, 410]]).t(470, 378, "yes", "sm");
  d.bs(470, 410, 200, 36, "Interrupt handling");
  d.a([[360, 413], [360, 450]]).t(372, 430, "no", "sm", "start");
  d.bs(180, 450, 360, 36, "Update PC");
  d.bs(560, 200, 180, 36, "Empty pipe");
  d.w([[650, 236], [650, 252], [740, 252], [740, 38]]).a([[740, 38], [540, 38]]);
  d.w([[570, 446], [570, 500], [740, 500], [740, 252]]);
  d.w([[180, 468], [140, 468], [140, 38]]).a([[140, 38], [180, 38]]);
}});

add({ id: "d-booth", unit: 5, sheet: "5.7", title: "Hardware for Booth's algorithm", w: 720, h: 320, extra: ["E", "DR register"],
desc: "Mano Fig 10-7. Qn and Qn+1 are inspected together; AC, QR and Qn+1 shift right arithmetically.",
build(d){
  d.bs(20, 30, 140, 40, "Sequence counter (SC)", "", 26);
  d.bs(220, 30, 240, 40, "BR register");
  d.a([[340, 70], [340, 110]]).bs(200, 110, 280, 46, "Complementer and parallel adder");
  d.w([[300, 156], [300, 200]]).a([[300, 200], [300, 201]]);
  d.w([[380, 200], [380, 176], [460, 176], [460, 156]]);
  d.bs(140, 200, 220, 42, "AC register");
  d.b(380, 200, 220, 42); d.w([[550, 200], [550, 242]]); d.slot(386, 208, 158, 26, "QR register"); d.slot(553, 208, 44, 26, "Qn");
  d.bs(620, 200, 76, 42, "Qn+1", "", 26);
  d.a([[250, 262], [480, 262]]).a([[600, 262], [650, 262]]).t(420, 282, "arithmetic shift right (AC → QR → Qn+1)", "sm");
}});

/* ============================================================ UNIT 6 */
add({ id: "d-hier", unit: 6, sheet: "6.1", title: "Memory hierarchy", w: 760, h: 420, extra: ["DMA controller", "ROM"],
desc: "Top: Mano Fig 12-1 (how the parts connect). Bottom: the pyramid, faster and costlier per bit toward the top.",
build(d){
  d.raw(`<rect class="blk dash" x="12" y="20" width="164" height="110" rx="8"/>`);
  d.bs(22, 30, 144, 36, "Magnetic tapes").bs(22, 80, 144, 36, "Magnetic disks");
  d.t(94, 142, "Auxiliary memory", "sm");
  d.a([[166, 73], [206, 73]]).bs(206, 55, 130, 36, "I/O processor");
  d.a([[336, 73], [366, 73]]).bs(366, 55, 130, 36, "Main memory");
  d.a([[496, 73], [526, 73]]).bs(526, 55, 120, 36, "Cache memory");
  d.a([[646, 73], [676, 73]]).bs(676, 55, 70, 36, "CPU");
  d.w([[431, 91], [431, 120], [711, 120], [711, 91]]).t(570, 132, "CPU can also reach main memory directly", "sm");
  const levels = ["Registers", "Cache", "Main memory", "Magnetic disk", "Magnetic tape"];
  levels.forEach((t, i) => { const y = 170 + i * 46, half = 60 + i * 52, cx = 380, half2 = 60 + (i + 1) * 52;
    d.raw(`<path class="blk ${i % 2 ? "soft" : ""}" d="M${cx - half} ${y} L${cx + half} ${y} L${cx + half2} ${y + 46} L${cx - half2} ${y + 46} Z"/>`);
    d.slot(cx - 75, y + 10, 150, 26, t); });
  d.a([[60, 400], [60, 175]]).t(70, 290, "faster, costlier / bit", "sm", "start");
  d.a([[700, 175], [700, 400]]).t(690, 290, "bigger capacity", "sm", "end");
}});

add({ id: "d-cam", unit: 6, sheet: "6.6", title: "Associative memory (content addressable)", w: 720, h: 360, extra: ["Address decoder", "MAR"],
desc: "Mano Fig 12-6. Words are found by content, not address.",
build(d){
  d.bs(180, 20, 340, 38, "Argument register (A)");
  d.bs(180, 80, 340, 38, "Key register (K)");
  d.b(180, 150, 340, 120); d.slot(200, 172, 300, 26, "Associative memory array and logic"); d.slot(240, 220, 220, 24, "m words, n bits per word");
  d.bs(560, 150, 140, 120, "Match register (M)");
  d.a([[350, 58], [350, 80]]).a([[350, 118], [350, 150]]).a([[520, 210], [560, 210]]);
  d.a([[100, 170], [180, 170]]).slot(10, 158, 86, 24, "Input");
  d.a([[100, 210], [180, 210]]).slot(10, 198, 86, 24, "Read");
  d.a([[100, 250], [180, 250]]).slot(10, 238, 86, 24, "Write");
  d.a([[350, 270], [350, 320]]).slot(360, 310, 90, 26, "Output");
}});

add({ id: "d-direct", unit: 6, sheet: "6.4", title: "Direct mapping cache organization", w: 760, h: 410, extra: ["Set (9 bits)", "Valid"],
desc: "Mano Figs 12-12 / 12-13: 32K × 12 main memory, 512 × 12 cache. Octal addresses.",
build(d){
  d.t(150, 36, "Address (15 bits)", "sm b", "end");
  d.b(170, 20, 180, 34); d.slot(176, 24, 168, 26, "Tag (6 bits)");
  d.b(350, 20, 300, 34); d.slot(356, 24, 288, 26, "Index (9 bits)");
  d.slot(30, 70, 220, 26, "Main memory 32K × 12");
  d.b(40, 100, 90, 24, "Address", "soft", "sm").b(130, 100, 90, 24, "Data", "soft", "sm");
  [["00000", "1220"], ["00777", "2340"], ["01000", "3450"], ["01777", "4560"], ["02000", "5670"], ["02777", "6710"]].forEach(([a, v], i) => d.b(40, 124 + i * 24, 90, 24, a, "", "mono").b(130, 124 + i * 24, 90, 24, v, "", "mono"));
  d.slot(330, 70, 220, 26, "Cache memory 512 × 12");
  d.b(340, 100, 90, 24, "Index", "soft", "sm"); d.b(430, 100, 80, 24); d.slot(432, 100, 76, 24, "Tag"); d.b(510, 100, 90, 24); d.slot(512, 100, 86, 24, "Data");
  [["000", "00", "1220"], ["777", "02", "6710"]].forEach(([a, t, v], i) => d.b(340, 124 + i * 24, 90, 24, a, "", "mono").b(430, 124 + i * 24, 80, 24, t, "", "mono").b(510, 124 + i * 24, 90, 24, v, "", "mono"));
  d.t(380, 290, "With blocks of 8 words:", "sm b", "start");
  d.b(170, 310, 180, 34); d.slot(176, 314, 168, 26, "Tag (6 bits)");
  d.b(350, 310, 180, 34); d.slot(356, 314, 168, 26, "Block (6 bits)");
  d.b(530, 310, 120, 34); d.slot(536, 314, 108, 26, "Word (3 bits)");
  d.w([[350, 360], [350, 372], [650, 372], [650, 360]]).t(500, 388, "index = block + word = 9 bits", "sm");
}});

add({ id: "d-vm", unit: 6, sheet: "6.8", title: "Virtual address mapping with a page table", w: 760, h: 430, extra: ["Offset register", "Valid bit"],
desc: "Mano Fig 12-18: 8 pages of 1K words, 4 blocks in main memory.",
build(d){
  d.t(60, 22, "Virtual address", "sm b", "start");
  d.b(60, 36, 110, 38); d.slot(64, 42, 102, 26, "Page number"); d.b(170, 36, 240, 38); d.slot(176, 42, 228, 26, "Line number");
  d.t(115, 88, "101", "mono").t(290, 88, "0101010011", "mono");
  d.a([[115, 96], [115, 130]]).slot(124, 102, 120, 22, "Table address");
  d.b(60, 130, 80, 24, "Page", "soft", "sm").b(140, 130, 80, 24, "Block", "soft", "sm"); d.b(220, 130, 90, 24); d.slot(222, 130, 86, 24, "Presence bit");
  [["000", "", "0"], ["001", "11", "1"], ["010", "00", "1"], ["011", "", "0"], ["100", "", "0"], ["101", "01", "1"], ["110", "10", "1"], ["111", "", "0"]].forEach(([p, b, v], i) => { const y = 154 + i * 26; d.b(60, y, 80, 26, p, i === 5 ? "hi" : "", "mono").b(140, y, 80, 26, b, i === 5 ? "hi" : "", "mono").b(220, y, 90, 26, v, i === 5 ? "hi" : "", "mono"); });
  d.slot(80, 370, 210, 26, "Memory page table");
  d.a([[220, 297], [480, 297], [480, 240]]);
  d.slot(450, 150, 280, 26, "Main memory address register");
  d.b(430, 200, 110, 40); d.slot(434, 207, 102, 26, "Block number"); d.b(540, 200, 190, 40, "0101010011", "", "mono");
  d.w([[410, 55], [630, 55]]).a([[630, 55], [630, 200]]).t(640, 120, "line number copied", "sm", "start");
}});

/* ============================================================ UNIT 7 */
add({ id: "d-daisy", unit: 7, sheet: "7.4", title: "Daisy-chain priority interrupt", w: 760, h: 330, extra: ["Bus grant (BG)", "IEN"],
desc: "Mano Fig 11-12. The acknowledge ripples through PI → PO from the highest-priority device.",
build(d){
  d.raw(`<rect x="40" y="18" width="700" height="14" rx="4" fill="var(--surface-2)" stroke="var(--ink-3)"/>`).slot(250, 0, 240, 18, "Processor data bus");
  ["Device 1", "Device 2", "Device 3"].forEach((n, i) => { const x = 70 + i * 230; d.b(x, 70, 150, 80, n); d.a([[x + 75, 70], [x + 75, 34]]); if (i) { d.t(x + 16, 136, "PI", "sm").t(x + 134, 136, "PO", "sm"); } });
  d.slot(73, 124, 36, 22, "PI").slot(181, 124, 36, 22, "PO");
  d.slot(150, 42, 70, 22, "VAD 1");
  d.slot(40, 44, 100, 22, "Highest priority").slot(560, 44, 110, 22, "Lowest priority");
  d.a([[220, 110], [300, 110]]).a([[450, 110], [530, 110]]).w([[680, 110], [730, 110]]);
  d.w([[145, 150], [145, 190]]).w([[375, 150], [375, 190]]).w([[605, 150], [605, 190]]).w([[60, 190], [700, 190]]).a([[700, 190], [700, 240]]);
  d.slot(210, 196, 200, 24, "Interrupt request (INT)");
  d.b(560, 240, 180, 70, "CPU", "soft");
  d.w([[560, 285], [30, 285], [30, 110]]).a([[30, 110], [70, 110]]);
  d.slot(160, 290, 250, 24, "Interrupt acknowledge (INTACK)");
}});

add({ id: "d-dma", unit: 7, sheet: "7.5", title: "DMA controller block diagram", w: 760, h: 450, extra: ["Program counter", "Status register"],
desc: "Mano Fig 11-17. The CPU loads the registers through the data bus; then the DMA requests the bus and runs the transfer itself.",
build(d){
  d.b(220, 14, 340, 420, "", "soft");
  d.bs(240, 30, 300, 38, "Data bus buffers").bs(240, 88, 300, 38, "Address bus buffers");
  d.bs(320, 160, 210, 34, "Address register").bs(320, 206, 210, 34, "Word count register").bs(320, 252, 210, 34, "Control register");
  d.w([[290, 68], [290, 270]]); [177, 223, 269].forEach(y => d.a([[290, y], [320, y]]));
  d.w([[300, 126], [300, 177]], "thin");
  d.bs(240, 320, 300, 96, "Control logic");
  d.a([[120, 49], [240, 49]]).t(110, 49, "Data bus", "sm", "end").a([[240, 107], [120, 107]]).t(110, 107, "Address bus", "sm", "end");
  const L = [["DS", 330], ["RS", 350], ["RD", 370], ["WR", 390]];
  L.forEach(([n, y]) => { d.a([[120, y], [240, y]]); if (n === "RD" || n === "WR") d.t(112, y, n, "sm", "end"); });
  d.slot(20, 318, 96, 22, "DS").slot(20, 340, 96, 20, "RS");
  d.a([[240, 412], [120, 412]]).slot(20, 401, 96, 22, "BR");
  d.a([[120, 430], [220, 430], [220, 416]]).slot(20, 422, 96, 22, "BG");
  d.a([[540, 340], [680, 340]]).slot(580, 316, 150, 22, "Interrupt");
  d.a([[680, 380], [540, 380]]).slot(560, 356, 180, 22, "DMA request");
  d.a([[540, 410], [680, 410]]).slot(560, 386, 180, 22, "DMA acknowledge");
  d.t(700, 395, "to I/O", "sm", "start");
}});

add({ id: "d-ioif", unit: 7, sheet: "7.1", title: "I/O interface unit", w: 760, h: 400, extra: ["Accumulator", "Data register"],
desc: "Mano Fig 11-2. Chip select CS and register selects RS1 RS0 choose one of four registers. Fill the blocks and the selection table.",
build(d){
  d.b(220, 14, 350, 372, "", "soft");
  d.bs(240, 36, 120, 44, "Bus buffers");
  d.bs(410, 36, 140, 40, "Port A register").bs(410, 100, 140, 40, "Port B register").bs(410, 164, 140, 40, "Control register").bs(410, 228, 140, 40, "Status register");
  d.w([[380, 58], [380, 248]]); [56, 120, 184, 248].forEach(y => d.a([[380, y], [410, y]])); d.w([[360, 58], [380, 58]]);
  d.bs(240, 290, 150, 80, "Timing and control");
  d.a([[180, 58], [240, 58]]).t(175, 50, "Bidirectional", "sm", "end").t(175, 66, "data bus", "sm", "end");
  ["CS", "RS1", "RS0", "RD", "WR"].forEach((n, i) => { const y = 300 + i * 14; d.a([[180, y], [240, y]]); d.t(174, y, n, "mono sm", "end"); });
  [["I/O data", 56], ["I/O data", 120], ["Control", 184], ["Status", 248]].forEach(([n, y]) => { d.w([[550, y], [640, y]]); d.t(595, y - 9, n, "sm"); });
  d.b(640, 36, 100, 232, "I/O device", "", "b");
  d.b(10, 92, 90, 24, "CS RS1 RS0", "soft", "sm").b(100, 92, 110, 24, "Selects", "soft", "sm");
  [["0 x x", "None (high-Z)"], ["1 0 0", "Port A register"], ["1 0 1", "Port B register"], ["1 1 0", "Control register"], ["1 1 1", "Status register"]].forEach(([s, r], i) => { const y = 116 + i * 28; d.b(10, y, 90, 28, s, "", "mono"); d.b(100, y, 110, 28); if (i) d.slot(102, y + 2, 106, 24, r); else d.t(155, y + 14, r, "sm"); });
}});
})();
