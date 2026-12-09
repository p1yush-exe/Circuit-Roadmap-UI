/* CAO Lab — Unit 2 & 3 simulations */
(function(){
"use strict";
const { u: U, svg: S } = LAB;
const add = o => LAB.sims.push(o);

/* ============================================================ shifts */
add({ id: "shift", unit: 2, sheet: "2.5", title: "Shift microoperations",
desc: "Click bits to set R, then apply shifts. The log keeps every step, so you can replay exam sequences like 'shl, cir, shr, cil'. Arithmetic shift-left flags overflow when the sign bit changes.",
render(el){
  let R = 0b11011101, w = 8, hist = [];
  const OPS = {
    shl: { name: "Logical shift left", f: r => (r << 1) & (2 ** w - 1) },
    shr: { name: "Logical shift right", f: r => r >>> 1 },
    cil: { name: "Circular shift left", f: r => ((r << 1) | (r >>> (w - 1))) & (2 ** w - 1) },
    cir: { name: "Circular shift right", f: r => (r >>> 1) | ((r & 1) << (w - 1)) },
    ashl: { name: "Arithmetic shift left", f: r => (r << 1) & (2 ** w - 1) },
    ashr: { name: "Arithmetic shift right", f: r => (r >>> 1) | (r & (1 << (w - 1))) }
  };
  el.innerHTML = `<div class="card"><h3>Register R</h3><div class="row"><span id="bits"></span><span class="mono muted" id="dec"></span></div>
    <div class="row" style="margin-top:12px;gap:6px">${Object.keys(OPS).map(k => `<button class="btn" data-op="${k}" title="${OPS[k].name}">R ← ${k} R</button>`).join("")}</div>
    <div class="row" style="margin-top:10px;gap:6px"><input class="in mono w110" id="set" placeholder="set: 10011100"><button class="btn sm" id="setb">Set</button><button class="btn sm ghost" id="clr">Clear log</button></div></div>
    <div class="card"><h3>Log</h3><div class="log" id="log"></div></div>`;
  const $ = s => el.querySelector(s);
  function draw(flash){
    $("#bits").innerHTML = U.bitsHTML(R, w, { cls: i => (flash ? "flash " : "") + (i === w - 1 ? "s" : "") });
    $("#dec").textContent = `unsigned ${R} · signed ${U.toSigned(R, w)} · hex ${U.hex(R, 2)}`;
    $("#log").innerHTML = hist.length ? hist.map((h, i) => `<div class="${i === hist.length - 1 ? "cur" : ""}">${h}</div>`).join("") : `<div class="dim">Apply a shift to start.</div>`;
    $("#log").scrollTop = 1e6;
  }
  U.bindBits($("#bits"), () => R, v => { R = v; draw(); });
  el.querySelectorAll("[data-op]").forEach(b => b.onclick = () => {
    const k = b.dataset.op, before = R; R = OPS[k].f(R);
    let note = "";
    if (k === "shl" || k === "shr") note = k === "shl" ? `MSB ${before >> (w - 1)} lost, 0 in at right` : `LSB ${before & 1} lost, 0 in at left`;
    if (k === "cil") note = `MSB ${before >> (w - 1)} wraps to LSB`;
    if (k === "cir") note = `LSB ${before & 1} wraps to MSB`;
    if (k === "ashr") note = `sign ${before >> (w - 1)} copied; value ${U.toSigned(before, w)} → ${U.toSigned(R, w)}`;
    if (k === "ashl") { const ov = ((before >> (w - 1)) ^ (before >> (w - 2))) & 1; note = ov ? `OVERFLOW: sign changed (${U.toSigned(before, w)} → ${U.toSigned(R, w)})` : `×2: ${U.toSigned(before, w)} → ${U.toSigned(R, w)}, no overflow`; }
    hist.push(`${U.bin(before, w)} --${k.padEnd(4)}→ ${U.bin(R, w)}   ${note}`);
    draw(true);
  });
  $("#setb").onclick = () => { const v = $("#set").value.replace(/\s/g, ""); if (/^[01]{1,8}$/.test(v)) { R = parseInt(v, 2); hist.push(`set R = ${U.bin(R, w)}`); draw(); } };
  $("#clr").onclick = () => { hist = []; draw(); };
  draw();
}});

/* ============================================================ logic microoperations */
add({ id: "logicop", unit: 2, sheet: "2.4", title: "Logic microoperations & applications",
desc: "Set registers A and B, pick one of the 16 logic functions or a named application (selective set, mask, insert…). The bit columns show exactly which bits change.",
render(el){
  let A = 0b10101010 >> 0, B = 0b11001100, op = "selset";
  A = 0b1010; B = 0b1100;
  let w = 4;
  const F16 = [["0000","F ← 0","Clear",()=>0],["0001","F ← A ∧ B","AND",(a,b)=>a&b],["0010","F ← A ∧ B'","",(a,b)=>a&~b],["0011","F ← A","Transfer A",a=>a],["0100","F ← A' ∧ B","",(a,b)=>~a&b],["0101","F ← B","Transfer B",(a,b)=>b],["0110","F ← A ⊕ B","XOR",(a,b)=>a^b],["0111","F ← A ∨ B","OR",(a,b)=>a|b],["1000","F ← (A ∨ B)'","NOR",(a,b)=>~(a|b)],["1001","F ← (A ⊕ B)'","XNOR",(a,b)=>~(a^b)],["1010","F ← B'","Complement B",(a,b)=>~b],["1011","F ← A ∨ B'","",(a,b)=>a|~b],["1100","F ← A'","Complement A",a=>~a],["1101","F ← A' ∨ B","",(a,b)=>~a|b],["1110","F ← (A ∧ B)'","NAND",(a,b)=>~(a&b)],["1111","F ← all 1s","Set",()=>-1]];
  const APPS = { selset: ["Selective set","A ← A ∨ B","Sets bits of A where B = 1",(a,b)=>a|b], selcomp: ["Selective complement","A ← A ⊕ B","Complements bits of A where B = 1",(a,b)=>a^b], selclr: ["Selective clear","A ← A ∧ B'","Clears bits of A where B = 1",(a,b)=>a&~b], mask: ["Mask","A ← A ∧ B","Clears bits of A where B = 0",(a,b)=>a&b], clear: ["Clear (compare)","A ← A ⊕ B","All 0 if and only if A = B",(a,b)=>a^b] };
  el.innerHTML = `<div class="row"><span class="seg" id="w"><button data-w="4">4-bit</button><button data-w="8">8-bit</button></span></div>
    <div class="card"><div class="grid2"><div><div class="ctl" style="margin-bottom:6px"><span>A</span><span id="ab"></span></div><div class="ctl"><span>B</span><span id="bb"></span></div></div>
      <div><label class="ctl"><span>Operation</span><select class="in" id="op" style="max-width:280px"><optgroup label="Applications">${Object.entries(APPS).map(([k, v]) => `<option value="${k}">${v[0]}: ${v[1]}</option>`).join("")}</optgroup><optgroup label="All 16 functions">${F16.map((f, i) => `<option value="f${i}">F${i} ${f[0]}: ${f[1]}${f[2] ? " (" + f[2] + ")" : ""}</option>`).join("")}</optgroup></select></label></div></div></div>
    <div id="out"></div>
    <div class="card"><h3>Insert operation (two steps)</h3><p class="muted" style="margin:0 0 8px">Replace the left 4 bits of an 8-bit A with a new value: mask, then OR.</p>
      <div class="row"><label class="ctl"><span>A</span><input class="in mono w110" id="ia" value="01101010"></label><label class="ctl"><span>New left nibble</span><input class="in mono w80" id="in" value="1001"></label></div><div id="ins" class="mono" style="margin-top:8px"></div></div>`;
  const $ = s => el.querySelector(s);
  function draw(){
    el.querySelectorAll("#w button").forEach(b => b.classList.toggle("on", +b.dataset.w === w));
    $("#ab").innerHTML = U.bitsHTML(A, w); $("#bb").innerHTML = U.bitsHTML(B, w);
    let f, label, note = "";
    if (op[0] === "f") { const r = F16[+op.slice(1)]; f = r[3]; label = r[1]; note = `x = A, y = B; output column ${r[0]} for (x,y) = 00, 01, 10, 11 read bottom-up in Mano's table`; }
    else { const r = APPS[op]; f = r[3]; label = r[1]; note = r[2]; }
    const F = U.mask(f(A, B), w);
    const cell = (v, i, cls = "") => `<td class="mono c ${cls}">${(v >> i) & 1}</td>`;
    const idx = [...Array(w)].map((_, k) => w - 1 - k);
    $("#out").innerHTML = `<div class="card"><h3>${U.esc(label)}</h3><div class="tbl-wrap"><table class="tbl" style="width:auto"><tr><td>A</td>${idx.map(i => cell(A, i)).join("")}</tr><tr><td>B</td>${idx.map(i => cell(B, i)).join("")}</tr>
      <tr><td><b>Result</b></td>${idx.map(i => cell(F, i, ((F >> i) & 1) !== ((A >> i) & 1) ? "" : "muted")).join("")}</tr>
      <tr><td class="muted">changed?</td>${idx.map(i => `<td class="c">${((F >> i) & 1) !== ((A >> i) & 1) ? "●" : ""}</td>`).join("")}</tr></table></div>
      <p style="margin:8px 0 0">${U.esc(note)}${op === "clear" ? (F === 0 ? ` → <span class="okmsg">A = B</span>` : ` → <span class="nomsg">A ≠ B</span>`) : ""}</p></div>`;
    const ia = $("#ia").value.replace(/\s/g, ""), nn = $("#in").value.replace(/\s/g, "");
    if (/^[01]{8}$/.test(ia) && /^[01]{4}$/.test(nn)) {
      const a = parseInt(ia, 2), m = a & 0x0f, r = m | (parseInt(nn, 2) << 4);
      $("#ins").innerHTML = `${U.group(ia)} ∧ 0000 1111 = ${U.group(U.bin(m, 8))}<br>${U.group(U.bin(m, 8))} ∨ ${U.group(nn + "0000")} = <b>${U.group(U.bin(r, 8))}</b>`;
    } else $("#ins").innerHTML = `<span class="muted">Enter 8 bits for A and 4 bits for the new value.</span>`;
  }
  U.bindBits($("#ab"), () => A, v => { A = v; draw(); }); U.bindBits($("#bb"), () => B, v => { B = v; draw(); });
  $("#w").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; w = +b.dataset.w; A = w === 8 ? 0b11011001 : 0b1010; B = w === 8 ? 0b10110100 : 0b1100; draw(); });
  $("#op").onchange = () => { op = $("#op").value; draw(); };
  $("#ia").oninput = draw; $("#in").oninput = draw;
  draw();
}});

/* ============================================================ bus transfer */
add({ id: "bus", unit: 2, sheet: "2.2", title: "Common bus: MUX vs three-state buffers",
desc: "Four 4-bit registers share one bus. Choose the source with S1 S0, tick the destination's LOAD, then send a clock pulse. Switch to the three-state version to see a decoder enabling one buffer group at a time.",
render(el){
  const R = { A: 0b1010, B: 0b0110, C: 0b1111, D: 0b0001 }, names = ["A", "B", "C", "D"];
  let sel = 2, load = { A: 1, B: 0, C: 0, D: 0 }, tri = false, log = [], en = 1;
  el.innerHTML = `<div class="row"><span class="seg" id="mode"><button data-t="0">Multiplexers</button><button data-t="1">Three-state + decoder</button></span>
    <span class="ctl"><span>Source S1 S0</span><span class="seg" id="sel">${names.map((n, i) => `<button data-s="${i}">${U.bin(i, 2)} → ${n}</button>`).join("")}</span></span></div>
    <div class="row" style="margin-top:10px"><span class="muted">LOAD:</span>${names.map(n => `<label class="ctl"><input type="checkbox" data-l="${n}"> ${n}</label>`).join("")}<span id="enw"></span><button class="btn primary" id="clk">Clock pulse</button></div>
    <div class="dg-wrap" id="dg"></div><div class="grid2"><div class="card"><h3>RTL</h3><div id="rtl" class="mono"></div></div><div class="card"><h3>Hardware count</h3><div id="hw"></div></div></div><div class="card"><h3>Log</h3><div class="log" id="log"></div></div>`;
  const $ = s => el.querySelector(s);
  function draw(){
    el.querySelectorAll("#mode button").forEach(b => b.classList.toggle("on", +b.dataset.t === +tri));
    el.querySelectorAll("#sel button").forEach(b => b.classList.toggle("on", +b.dataset.s === sel));
    el.querySelectorAll("[data-l]").forEach(c => c.checked = !!load[c.dataset.l]);
    $("#enw").innerHTML = tri ? `<label class="ctl"><input type="checkbox" id="en" ${en ? "checked" : ""}> Decoder E</label>` : "";
    const src = names[sel], busOn = !tri || en, bus = busOn ? R[src] : null;
    const W = 760, H = 330;
    let s = "";
    names.forEach((n, i) => {
      const x = 30 + i * 180, y = 20, on = n === src && busOn;
      s += S.box(x, y, 130, 44, on ? "hi" : "") + S.text(x + 22, y + 22, n, "b") + S.text(x + 80, y + 22, U.bin(R[n], 4), "mono");
      s += load[n] ? S.text(x + 65, y - 8, "LOAD", "sm hi") : "";
      if (tri) { s += S.wire([[x + 65, y + 44], [x + 65, 120]], on) + `<path class="gate ${on ? "hi" : ""}" d="M${x + 52} 120 L${x + 78} 120 L${x + 65} 144 Z"/>` + S.wire([[x + 65, 144], [x + 65, 230]], on) + S.wire([[x + 80, 132], [x + 112, 132], [x + 112, 175]], on, "thin") + S.text(x + 125, 186, "C=" + (on ? 1 : 0), "sm"); }
      else s += S.wire([[x + 65, y + 44], [x + 65, 96], [300 + i * 30, 96], [300 + i * 30, 120]], on);
      s += S.arrow([[x + 30, 252], [x + 30, y + 46]], load[n] && busOn, "thin");
    });
    if (!tri) {
      s += S.mux(280, 120, 120, 80, "") + S.text(340, 160, "4 × 4×1 MUX", "b");
      s += S.wire([[340, 200], [340, 230]], 1) + S.text(420, 136, `S1 S0 = ${U.bin(sel, 2)}`, "mono hi", "start");
    } else {
      s += S.box(250, 172, 120, 36, "soft") + S.text(310, 190, "2×4 decoder", "b");
      s += S.text(380, 190, `E=${en} S=${U.bin(sel, 2)}`, "mono hi", "start");
    }
    s += `<rect x="20" y="230" width="${W - 40}" height="22" rx="5" fill="${busOn ? "var(--accent-soft)" : "var(--surface-2)"}" stroke="${busOn ? "var(--accent)" : "var(--line)"}"/>` + S.text(W / 2, 241, busOn ? `BUS = ${U.bin(bus, 4)} (from ${src})` : "BUS floating (high impedance)", busOn ? "mono hi" : "mono");
    $("#dg").innerHTML = S.wrap(W, H - 60, s);
    const dests = names.filter(n => load[n]);
    $("#rtl").innerHTML = dests.length && busOn ? `BUS ← ${src}, ${dests.map(d => d + " ← BUS").join(", ")}<br><span class="muted">written as: ${dests.map(d => d + " ← " + src).join(", ")}</span>` : `<span class="muted">${busOn ? "Tick a LOAD box." : "E = 0: every buffer is off."}</span>`;
    $("#hw").innerHTML = tri ? `For N registers of K bits: <b>K</b> bus lines, <b>N×K</b> three-state buffers, one <b>log₂N-to-N decoder</b>. Here: 4 lines, 16 buffers, one 2×4 decoder.` : `For N registers of K bits: <b>K</b> multiplexers of size <b>N×1</b>, each with <b>log₂N</b> select lines. Here: four 4×1 MUXes, 2 select lines.`;
    $("#log").innerHTML = log.length ? log.map(l => `<div>${l}</div>`).join("") : `<div class="dim">No clock pulses yet.</div>`;
  }
  $("#mode").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { tri = b.dataset.t === "1"; draw(); } });
  $("#sel").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { sel = +b.dataset.s; draw(); } });
  el.addEventListener("change", e => { if (e.target.dataset.l) { load[e.target.dataset.l] = e.target.checked ? 1 : 0; draw(); } if (e.target.id === "en") { en = e.target.checked ? 1 : 0; draw(); } });
  $("#clk").onclick = () => { const busOn = !tri || en; const src = names[sel]; const dests = names.filter(n => load[n] && n !== src);
    if (!busOn) log.push("clock: bus floating, nothing loads");
    else { dests.forEach(d => R[d] = R[src]); log.push(`clock: ${dests.length ? dests.map(d => d + " ← " + src).join(", ") + " = " + U.bin(R[src], 4) : "no destination loaded"}`); }
    draw(); };
  draw();
}});

/* ============================================================ arithmetic circuit / ALSU */
add({ id: "alsu", unit: 2, sheet: "2.6", title: "Arithmetic logic shift unit",
desc: "Set A, B and the select inputs S3 S2 S1 S0 and Cin. The function table row lights up and F is computed. Arithmetic rows show which value the multiplexer feeds into the adder's Y input.",
render(el){
  let A = 0b0110, B = 0b0011, S = 0b0010, cin = 0;
  const ROWS = [["0000","0","F = A","Transfer A"],["0000","1","F = A + 1","Increment A"],["0001","0","F = A + B","Addition"],["0001","1","F = A + B + 1","Add with carry"],["0010","0","F = A + B'","Subtract with borrow"],["0010","1","F = A + B' + 1","Subtraction"],["0011","0","F = A − 1","Decrement A"],["0011","1","F = A","Transfer A"],["0100","x","F = A ∧ B","AND"],["0101","x","F = A ∨ B","OR"],["0110","x","F = A ⊕ B","XOR"],["0111","x","F = A'","Complement A"],["10xx","x","F = shr A","Shift right A into F"],["11xx","x","F = shl A","Shift left A into F"]];
  el.innerHTML = `<div class="card"><div class="row"><span class="ctl"><span>A</span><span id="ab"></span></span><span class="ctl"><span>B</span><span id="bb"></span></span></div>
    <div class="row" style="margin-top:10px"><span class="ctl"><span>S3 S2 S1 S0</span><span id="sb"></span></span><button class="btn sm" id="cin"></button></div></div>
    <div class="grid2"><div class="card"><h3>Output</h3><div id="out"></div></div><div class="card"><h3>Function table (Mano Table 4-8)</h3><div id="tb"></div></div></div>`;
  const $ = s => el.querySelector(s);
  function compute(){
    const s32 = S >> 2, s10 = S & 3;
    if (s32 === 2) return { F: A >> 1, row: 12, how: "shr A: 0 into MSB" };
    if (s32 === 3) return { F: (A << 1) & 15, row: 13, how: "shl A: 0 into LSB" };
    if (s32 === 1) return { F: [A & B, A | B, A ^ B, ~A & 15][s10], row: 8 + s10, how: "logic circuit output selected" };
    const Y = [0, B, ~B & 15, 15][s10];
    const sum = A + Y + cin;
    return { F: sum & 15, cout: sum >> 4, row: s10 * 2 + cin, how: `adder: A + Y + Cin = ${U.bin(A, 4)} + ${U.bin(Y, 4)} + ${cin}, Y = ${["0","B","B'","1111"][s10]}` };
  }
  function draw(){
    $("#ab").innerHTML = U.bitsHTML(A, 4); $("#bb").innerHTML = U.bitsHTML(B, 4); $("#sb").innerHTML = U.bitsHTML(S, 4);
    $("#cin").innerHTML = `C<sub>in</sub> = <b class="mono">${cin}</b>`;
    const r = compute();
    $("#out").innerHTML = `<div class="big-out">F = ${U.bin(r.F, 4)}</div><p class="muted" style="margin:6px 0 0">${r.how}${r.cout != null ? `, C<sub>out</sub> = ${r.cout}` : ""}</p><p style="margin:6px 0 0"><span class="pill acc">${ROWS[r.row][3]}</span></p>`;
    $("#tb").innerHTML = `<table class="tbl"><tr><th>S3–S0</th><th>Cin</th><th>Operation</th><th>Function</th></tr>${ROWS.map((x, i) => `<tr class="${i === r.row ? "hi" : ""}"><td class="mono">${x[0]}</td><td class="mono">${x[1]}</td><td>${x[2]}</td><td>${x[3]}</td></tr>`).join("")}</table>`;
  }
  U.bindBits($("#ab"), () => A, v => { A = v; draw(); }); U.bindBits($("#bb"), () => B, v => { B = v; draw(); }); U.bindBits($("#sb"), () => S, v => { S = v; draw(); });
  $("#cin").onclick = () => { cin ^= 1; draw(); };
  draw();
}});

/* ============================================================ Basic computer simulator */
const MRI = ["AND", "ADD", "LDA", "STA", "BUN", "BSA", "ISZ"];
const RRI = [[0x800,"CLA"],[0x400,"CLE"],[0x200,"CMA"],[0x100,"CME"],[0x080,"CIR"],[0x040,"CIL"],[0x020,"INC"],[0x010,"SPA"],[0x008,"SNA"],[0x004,"SZA"],[0x002,"SZE"],[0x001,"HLT"]];
const IOI = [[0x800,"INP"],[0x400,"OUT"],[0x200,"SKI"],[0x100,"SKO"],[0x080,"ION"],[0x040,"IOF"]];
LAB.disasm = w => {
  const op = (w >> 12) & 7, I = w >> 15, adr = w & 0xfff;
  if (op !== 7) return `${MRI[op]} ${U.hex(adr, 3)}${I ? " I" : ""}`;
  const list = I ? IOI : RRI, names = list.filter(([b]) => w & b).map(x => x[1]);
  return names.length ? names.join(" ") : (I ? "I/O ?" : "NOP");
};
const MEAN_MRI = [["AND", "AND memory word to AC", "AC ← AC ∧ M[EA]"], ["ADD", "Add memory word to AC", "AC ← AC + M[EA], E ← carry"], ["LDA", "Load memory word into AC", "AC ← M[EA]"],
  ["STA", "Store AC into memory", "M[EA] ← AC"], ["BUN", "Branch unconditionally", "PC ← EA"], ["BSA", "Branch and save return address", "M[EA] ← PC, PC ← EA + 1"], ["ISZ", "Increment and skip if zero", "M[EA] ← M[EA] + 1; if it becomes 0, PC ← PC + 1"]];
const MEAN_BIT = { CLA: ["Clear AC", "AC ← 0"], CLE: ["Clear E", "E ← 0"], CMA: ["Complement AC", "AC ← AC'"], CME: ["Complement E", "E ← E'"],
  CIR: ["Circulate right AC and E", "AC ← shr AC, AC(15) ← E, E ← AC(0)"], CIL: ["Circulate left AC and E", "AC ← shl AC, AC(0) ← E, E ← AC(15)"], INC: ["Increment AC", "AC ← AC + 1"],
  SPA: ["Skip next instruction if AC positive", "if AC(15) = 0 then PC ← PC + 1"], SNA: ["Skip next instruction if AC negative", "if AC(15) = 1 then PC ← PC + 1"], SZA: ["Skip next instruction if AC is zero", "if AC = 0 then PC ← PC + 1"],
  SZE: ["Skip next instruction if E is zero", "if E = 0 then PC ← PC + 1"], HLT: ["Halt computer", "S ← 0"],
  INP: ["Input character to AC", "AC(0–7) ← INPR, FGI ← 0"], OUT: ["Output character from AC", "OUTR ← AC(0–7), FGO ← 0"], SKI: ["Skip on input flag", "if FGI = 1 then PC ← PC + 1"],
  SKO: ["Skip on output flag", "if FGO = 1 then PC ← PC + 1"], ION: ["Interrupt enable on", "IEN ← 1"], IOF: ["Interrupt enable off", "IEN ← 0"] };
/* symbolic microoperation plan for one instruction: [[timing, RTL, phase], …] */
LAB.plan = w => {
  const op = (w >> 12) & 7, I = w >> 15, P = [["R'T0", "AR ← PC", "Fetch"], ["R'T1", "IR ← M[AR], PC ← PC + 1", "Fetch"], ["R'T2", "D0…D7 ← Decode IR(12–14), AR ← IR(0–11), I ← IR(15)", "Decode"]];
  if (op === 7) {
    const list = I ? IOI : RRI, on = list.filter(([b]) => w & b);
    P.push([I ? "D7IT3" : "D7I'T3", (on.length ? on.map(([b, n]) => `${I ? "p" : "r"}B${Math.log2(b)}: ${MEAN_BIT[n][1]}`).join("; ") : "no bit set → no operation") + ", SC ← 0", "Execute"]);
    return P;
  }
  P.push(I ? ["D7'IT3", "AR ← M[AR]  (fetch effective address)", "Indirect"] : ["D7'I'T3", "nothing — address is direct", "Indirect?"]);
  const d = "D" + op;
  const ex = [[[d + "T4", "DR ← M[AR]"], [d + "T5", "AC ← AC ∧ DR, SC ← 0"]], [[d + "T4", "DR ← M[AR]"], [d + "T5", "AC ← AC + DR, E ← Cout, SC ← 0"]], [[d + "T4", "DR ← M[AR]"], [d + "T5", "AC ← DR, SC ← 0"]],
    [[d + "T4", "M[AR] ← AC, SC ← 0"]], [[d + "T4", "PC ← AR, SC ← 0"]], [[d + "T4", "M[AR] ← PC, AR ← AR + 1"], [d + "T5", "PC ← AR, SC ← 0"]],
    [[d + "T4", "DR ← M[AR]"], [d + "T5", "DR ← DR + 1"], [d + "T6", "M[AR] ← DR, if DR = 0 then PC ← PC + 1, SC ← 0"]]][op];
  return P.concat(ex.map(x => [...x, "Execute"]));
};
/* parse "932E", "1001 0011 0010 1110", "ADD 32E I", "CLA CLE" → 16-bit word, or { err } */
LAB.asm = src => {
  const raw = String(src).trim(); if (!raw) return { err: "Type an instruction." };
  const tok = raw.toUpperCase().split(/[\s,]+/).filter(Boolean);
  const isName = t => MRI.includes(t) || RRI.some(x => x[1] === t) || IOI.some(x => x[1] === t);
  if (isName(tok[0])) {
    const op = MRI.indexOf(tok[0]);
    if (op >= 0) {
      const rest = tok.slice(1), I = rest.includes("I") ? 1 : 0, adr = rest.filter(t => t !== "I");
      if (adr.length !== 1 || !/^[0-9A-F]{1,3}$/.test(adr[0])) return { err: `${tok[0]} needs a 3-digit hex address, e.g. ${tok[0]} 32E I` };
      return { w: (I << 15) | (op << 12) | parseInt(adr[0], 16) };
    }
    const grp = RRI.some(x => x[1] === tok[0]) ? RRI : IOI;
    let b = 0;
    for (const t of tok) { const f = grp.find(x => x[1] === t); if (!f) return { err: `${t} can't be combined with ${tok[0]} (${grp === RRI ? "register-reference" : "I/O"} group only)` }; b |= f[0]; }
    return { w: (grp === RRI ? 0x7000 : 0xF000) | b };
  }
  const t = raw.replace(/[\s_]/g, "");
  if (/^[01]{16}$/.test(t)) return { w: parseInt(t, 2) };
  const h = t.replace(/^0x/i, "");
  if (/^[0-9a-f]{1,4}$/i.test(h)) return { w: parseInt(h, 16) };
  if (/^[01]+$/.test(t)) return { err: `Binary needs 16 bits (you have ${t.length}).` };
  return { err: "Use 4 hex digits (932E), 16 bits (1001 0011 0010 1110) or a mnemonic (ADD 32E I)." };
};
add({ id: "basic", unit: 3, sheet: "3.5", title: "Basic Computer simulator (Mano)",
desc: "Step one timing signal at a time and watch the register transfers happen: fetch (T0–T2), indirect (T3), then execution. Type your own 16-bit instruction (hex, binary or mnemonic), set PC / AC / the operand words, and step through it — or load a preset program, edit memory in hex, or type a key to trigger the interrupt cycle.",
render(el){
  const PRESETS = {
    "Add two numbers": { start: 0x10, mem: { 0x10: 0x2016, 0x11: 0x1017, 0x12: 0x3018, 0x13: 0x7001, 0x16: 0x0053, 0x17: 0xFFE9 } },
    "Slide Q12: ADD indirect": { start: 0x3AF, ac: 0x7EC3, mem: { 0x3AF: 0x932E, 0x32E: 0x09AC, 0x9AC: 0x8B9F, 0x3B0: 0x7001 } },
    "Q: PC=F2C, B78F": { start: 0xF2C, mem: { 0xF2C: 0xB78F, 0x78F: 0x895C, 0x95C: 0xFAF0, 0xF2D: 0x7001 } },
    "BSA subroutine": { start: 0x20, mem: { 0x20: 0x2030, 0x21: 0x5040, 0x22: 0x3031, 0x23: 0x7001, 0x30: 0x0005, 0x40: 0x0000, 0x41: 0x7020, 0x42: 0x7020, 0x43: 0xC040 } },
    "ISZ loop (3 times)": { start: 0x10, mem: { 0x10: 0x7800, 0x11: 0x1020, 0x12: 0x6021, 0x13: 0x4011, 0x14: 0x3022, 0x15: 0x7001, 0x20: 0x0004, 0x21: 0xFFFD } },
    "CIR / CIL / CMA on A937": { start: 0x10, ac: 0xA937, e: 1, mem: { 0x10: 0x7080, 0x11: 0x7040, 0x12: 0x7200, 0x13: 0x7020, 0x14: 0x7001 } },
    "Interrupt (ION, then type a key)": { start: 0x100, fgo: 0, mem: { 0x001: 0x4200, 0x100: 0xF080, 0x101: 0x7020, 0x102: 0x4101, 0x200: 0xF800, 0x201: 0x3210, 0x202: 0xF080, 0x203: 0xC000 } }
  };
  let st;
  const reset = (name) => {
    const p = PRESETS[name];
    st = { mem: new Uint16Array(4096), PC: p.start, AR: 0, IR: 0, DR: 0, AC: p.ac || 0, TR: 0, E: p.e || 0, I: 0, S: 1, SC: 0, R: 0, IEN: 0, FGI: 0, FGO: p.fgo ?? 1, INPR: 0, OUTR: 0, D: 0, log: [], out: "", changed: new Set(), name, view: p.start, instrDone: 0, mine: p.w != null ? { w: p.w, done: [] } : null };
    Object.entries(p.mem).forEach(([a, v]) => st.mem[a] = v);
  };
  let preset = "Slide Q12: ADD indirect"; reset(preset);
  el.innerHTML = `<div class="row"><select class="in" id="pre">${Object.keys(PRESETS).map(k => `<option>${k}</option>`).join("")}</select>
      <button class="btn primary" id="stepT">Step T</button><button class="btn" id="stepI">Step instruction</button><button class="btn" id="run">Run to HLT</button><button class="btn ghost" id="rst">Reset</button></div>
    <div class="card" id="mine"><h3>1 · Write your 16-bit instruction in binary</h3>
      <div class="row" style="gap:8px"><input class="in mono" id="ins" style="flex:1;min-width:260px;font-size:17px;letter-spacing:.06em" value="1001 0011 0010 1110" placeholder="e.g. 0111 1000 0000 0000" spellcheck="false" autocomplete="off"></div>
      <div class="muted" style="font-size:12px;margin-top:4px">Spaces optional. Hex (932E) or a mnemonic (ADD 32E I) also accepted.</div>
      <div id="bits" style="margin-top:12px"></div>
      <h3 style="margin-top:16px">2 · What it means</h3><div id="mean"></div>
      <h3 style="margin-top:16px">3 · Starting values</h3>
      <div class="row" id="cx" style="gap:12px"></div>
      <div class="muted" id="cxn" style="font-size:12.5px;margin-top:8px"></div>
      <div class="row" style="gap:8px;margin-top:12px"><button class="btn primary" id="ld">Load into memory</button><button class="btn" id="stepT2">Step T</button><button class="btn ghost" id="all2">Run whole instruction</button></div>
      <h3 style="margin-top:16px">4 · Steps (one per clock pulse)</h3><div id="steps"></div></div>
    <div class="card"><h3>Registers</h3><div class="reglist" id="regs"></div><div class="row" style="margin-top:10px;gap:14px;font-size:13px" id="ffs"></div></div>
    <div class="grid2"><div class="card"><h3>Now</h3><div id="now"></div><h3 style="margin-top:14px">Microoperation log</h3><div class="log" id="log" style="max-height:280px"></div></div>
      <div class="card"><h3>Memory (click a value to edit)</h3><div class="row" style="gap:6px;margin-bottom:8px"><label class="ctl"><span>Go to</span><input class="in mono w80" id="go" placeholder="hex"></label>
        <label class="ctl"><span>Key</span><input class="in mono w60" id="key" maxlength="1" placeholder="a"></label><span class="muted" id="outr"></span></div><div id="mem"></div></div></div>`;
  const $ = s => el.querySelector(s);
  const H = (v, w) => U.hex(v, w);
  const set = (k, v) => { st[k] = v; st.changed.add(k); };
  const log = (t, txt) => st.log.push(`${t.padEnd(9)} ${txt}`);
  function step(){
    if (!st.S) return false;
    st.changed = new Set();
    const T = st.SC; let clr = false;
    if (T === 0) st.cyc = st.R;   /* interrupt cycle starts only at T0, after the current instruction ends */
    const tl = (st.cyc ? "R" : "") + "T" + T;
    if (st.cyc) {
      if (T === 0) { set("AR", 0); set("TR", st.PC); log("RT0:", `AR ← 0, TR ← PC (${H(st.PC, 3)})`); }
      else if (T === 1) { st.mem[st.AR] = st.TR; st.changed.add("M" + st.AR); set("PC", 0); log("RT1:", `M[0] ← TR (return address ${H(st.TR, 3)}), PC ← 0`); }
      else { set("PC", 1); set("IEN", 0); set("R", 0); clr = true; log("RT2:", "PC ← PC + 1 = 001, IEN ← 0, R ← 0, SC ← 0"); }
    } else if (T === 0) { set("AR", st.PC); log("R'T0:", `AR ← PC = ${H(st.PC, 3)}`); }
    else if (T === 1) { set("IR", st.mem[st.AR]); set("PC", (st.PC + 1) & 0xfff); log("R'T1:", `IR ← M[AR] = ${H(st.IR, 4)}, PC ← PC + 1 = ${H(st.PC, 3)}`); }
    else if (T === 2) { st.D = (st.IR >> 12) & 7; set("AR", st.IR & 0xfff); set("I", st.IR >> 15); log("R'T2:", `D${st.D} ← decode IR(12–14) = ${U.bin(st.D, 3)}, AR ← IR(0–11) = ${H(st.AR, 3)}, I ← ${st.I}   [${LAB.disasm(st.IR)}]`); }
    else if (T === 3) {
      if (st.D !== 7) { if (st.I) { set("AR", st.mem[st.AR] & 0xfff); log("D7'IT3:", `AR ← M[AR] = ${H(st.AR, 3)} (indirect)`); } else log("D7'I'T3:", "nothing (direct address)"); }
      else if (!st.I) { /* register reference */
        const b = st.IR & 0xfff, done = [];
        if (b & 0x800) { set("AC", 0); done.push("AC ← 0"); }
        if (b & 0x400) { set("E", 0); done.push("E ← 0"); }
        if (b & 0x200) { set("AC", (~st.AC) & 0xffff); done.push(`AC ← AC' = ${H(st.AC, 4)}`); }
        if (b & 0x100) { set("E", st.E ^ 1); done.push(`E ← E' = ${st.E}`); }
        if (b & 0x080) { const lsb = st.AC & 1; set("AC", (st.AC >> 1) | (st.E << 15)); set("E", lsb); done.push(`AC ← shr AC, AC(15) ← E, E ← AC(0): AC = ${H(st.AC, 4)}, E = ${st.E}`); }
        if (b & 0x040) { const msb = st.AC >> 15; set("AC", ((st.AC << 1) & 0xffff) | st.E); set("E", msb); done.push(`AC ← shl AC, AC(0) ← E, E ← AC(15): AC = ${H(st.AC, 4)}, E = ${st.E}`); }
        if (b & 0x020) { set("AC", (st.AC + 1) & 0xffff); done.push(`AC ← AC + 1 = ${H(st.AC, 4)}`); }
        if (b & 0x010) { const k = !(st.AC >> 15); if (k) set("PC", (st.PC + 1) & 0xfff); done.push(`if AC(15) = 0 then PC ← PC + 1 → ${k ? "skip" : "no skip"}`); }
        if (b & 0x008) { const k = !!(st.AC >> 15); if (k) set("PC", (st.PC + 1) & 0xfff); done.push(`if AC(15) = 1 then PC ← PC + 1 → ${k ? "skip" : "no skip"}`); }
        if (b & 0x004) { const k = st.AC === 0; if (k) set("PC", (st.PC + 1) & 0xfff); done.push(`if AC = 0 then PC ← PC + 1 → ${k ? "skip" : "no skip"}`); }
        if (b & 0x002) { const k = st.E === 0; if (k) set("PC", (st.PC + 1) & 0xfff); done.push(`if E = 0 then PC ← PC + 1 → ${k ? "skip" : "no skip"}`); }
        if (b & 0x001) { set("S", 0); done.push("S ← 0 (halt)"); }
        log("D7I'T3:", (done.join("; ") || "no operation") + ", SC ← 0"); clr = true;
      } else { /* I/O */
        const b = st.IR & 0xfff, done = [];
        if (b & 0x800) { set("AC", (st.AC & 0xff00) | st.INPR); set("FGI", 0); done.push(`AC(0–7) ← INPR (${H(st.INPR, 2)}), FGI ← 0`); }
        if (b & 0x400) { set("OUTR", st.AC & 0xff); set("FGO", 0); st.out += String.fromCharCode(st.OUTR); st.printer = 2; done.push(`OUTR ← AC(0–7) = ${H(st.OUTR, 2)}, FGO ← 0`); }
        if (b & 0x200) { if (st.FGI) set("PC", (st.PC + 1) & 0xfff); done.push(`if FGI = 1 then skip → ${st.FGI ? "skip" : "no skip"}`); }
        if (b & 0x100) { if (st.FGO) set("PC", (st.PC + 1) & 0xfff); done.push(`if FGO = 1 then skip → ${st.FGO ? "skip" : "no skip"}`); }
        if (b & 0x080) { set("IEN", 1); done.push("IEN ← 1"); }
        if (b & 0x040) { set("IEN", 0); done.push("IEN ← 0"); }
        log("D7IT3:", (done.join("; ") || "no operation") + ", SC ← 0"); clr = true;
      }
    } else {
      const D = st.D, M = a => st.mem[a];
      const tag = `D${D}T${T}:`;
      if (D <= 2 && T === 4) { set("DR", M(st.AR)); log(tag, `DR ← M[AR] = M[${H(st.AR, 3)}] = ${H(st.DR, 4)}`); }
      else if (D === 0 && T === 5) { set("AC", st.AC & st.DR); log(tag, `AC ← AC ∧ DR = ${H(st.AC, 4)}, SC ← 0`); clr = true; }
      else if (D === 1 && T === 5) { const s = st.AC + st.DR; set("AC", s & 0xffff); set("E", s >> 16); log(tag, `AC ← AC + DR = ${H(st.AC, 4)}, E ← Cout = ${st.E}, SC ← 0`); clr = true; }
      else if (D === 2 && T === 5) { set("AC", st.DR); log(tag, `AC ← DR = ${H(st.AC, 4)}, SC ← 0`); clr = true; }
      else if (D === 3 && T === 4) { st.mem[st.AR] = st.AC; st.changed.add("M" + st.AR); log(tag, `M[AR] ← AC: M[${H(st.AR, 3)}] = ${H(st.AC, 4)}, SC ← 0`); clr = true; }
      else if (D === 4 && T === 4) { set("PC", st.AR); log(tag, `PC ← AR = ${H(st.PC, 3)}, SC ← 0`); clr = true; }
      else if (D === 5 && T === 4) { st.mem[st.AR] = st.PC; st.changed.add("M" + st.AR); set("AR", (st.AR + 1) & 0xfff); log(tag, `M[AR] ← PC (${H(st.PC, 3)}), AR ← AR + 1 = ${H(st.AR, 3)}`); }
      else if (D === 5 && T === 5) { set("PC", st.AR); log(tag, `PC ← AR = ${H(st.PC, 3)}, SC ← 0`); clr = true; }
      else if (D === 6 && T === 4) { set("DR", M(st.AR)); log(tag, `DR ← M[AR] = ${H(st.DR, 4)}`); }
      else if (D === 6 && T === 5) { set("DR", (st.DR + 1) & 0xffff); log(tag, `DR ← DR + 1 = ${H(st.DR, 4)}`); }
      else if (D === 6 && T === 6) { st.mem[st.AR] = st.DR; st.changed.add("M" + st.AR); const z = st.DR === 0; if (z) set("PC", (st.PC + 1) & 0xfff); log(tag, `M[AR] ← DR, if DR = 0 then PC ← PC + 1 → ${z ? "skip" : "no skip"}, SC ← 0`); clr = true; }
    }
    if (st.printer) { st.printer--; if (!st.printer) set("FGO", 1); }
    if (!st.R && T > 2 && st.IEN && (st.FGI || st.FGO) && !clr) { set("R", 1); log("", "T0'T1'T2'(IEN)(FGI + FGO): R ← 1"); }
    if (clr) { set("SC", 0); st.instrDone++; if (!st.R && st.IEN && (st.FGI || st.FGO)) { set("R", 1); log("", "IEN·(FGI + FGO) = 1 → R ← 1: next cycle is an interrupt cycle"); } }
    else set("SC", T + 1);
    st.lastT = tl;
    return true;
  }
  const regs = [["PC",3],["AR",3],["IR",4],["DR",4],["AC",4],["TR",4],["INPR",2],["OUTR",2],["SC",1]];
  function draw(){
    $("#regs").innerHTML = regs.map(([k, w]) => `<div class="reg ${st.changed.has(k) ? "flash" : ""}"><small>${k}</small><b>${k === "SC" ? st.SC : H(st[k], w)}</b></div>`).join("");
    $("#ffs").innerHTML = ["E","I","S","R","IEN","FGI","FGO"].map(k => `<span class="ctl"><span class="led ${st[k] ? "on" : ""}"></span>${k} = <b class="mono">${st[k]}</b></span>`).join("");
    const inI = st.SC === 0 ? st.R : st.cyc;
    const nextT = (inI ? "RT" : "T") + st.SC;
    const kind = !st.S ? "Halted" : inI ? "Interrupt cycle" : st.SC <= 2 ? "Fetch / decode" : st.SC === 3 ? "Decode type / indirect" : "Execute";
    $("#now").innerHTML = `<div class="row"><span class="pill acc">Next: ${nextT}</span><span class="pill">${kind}</span>${st.SC >= 3 && !inI ? `<span class="pill star">D${st.D} · ${LAB.disasm(st.IR)}</span>` : ""}</div>`;
    $("#log").innerHTML = st.log.length ? st.log.slice(-60).map((l, i, a) => `<div class="${i === a.length - 1 ? "cur" : ""}">${U.esc(l)}</div>`).join("") : `<div class="dim">Press Step T.</div>`;
    $("#log").scrollTop = 1e6;
    drawSteps();
    $("#outr").textContent = st.out ? "Printed: " + st.out : "";
    const base = Math.max(0, Math.min(4096 - 12, st.view - 2));
    const addrs = new Set([...Array(12)].map((_, i) => base + i));
    [st.PC, st.AR].forEach(a => addrs.add(a));
    Object.keys(PRESETS[st.name].mem).map(Number).forEach(a => addrs.add(a));
    [...st.changed].filter(k => k[0] === "M").forEach(k => addrs.add(+k.slice(1)));
    const list = [...addrs].sort((a, b) => a - b).slice(0, 26);
    $("#mem").innerHTML = `<div class="tbl-wrap"><table class="tbl"><tr><th>Addr</th><th>Word</th><th>As instruction</th><th></th></tr>${list.map(a => `<tr class="${a === st.PC ? "hi" : ""}"><td class="mono">${H(a, 3)}</td><td class="mono"><span class="${st.changed.has("M" + a) ? "pill star" : ""}" data-ed="${a}" style="cursor:text">${H(st.mem[a], 4)}</span></td><td class="mono" style="font-size:12px">${LAB.disasm(st.mem[a])}</td><td style="font-size:11.5px">${a === st.PC ? "<b>PC</b> " : ""}${a === st.AR ? "<b>AR</b>" : ""}</td></tr>`).join("")}</table></div>`;
  }
  /* ---------- your own instruction ---------- */
  const MINE = "✎ Your instruction";
  const cv = { PC: "010", AC: "7EC3", E: "0", P: "09AC", OP: "8B9F", INPR: "41", FGI: "1", FGO: "1" };
  const hx = (k, w) => { const v = parseInt(cv[k], 16); return isNaN(v) ? 0 : v & (2 ** (w * 4) - 1); };
  function drawMine(){
    const r = LAB.asm($("#ins").value), bitsEl = $("#bits"), cx = $("#cx"), note = $("#cxn");
    $("#ld").disabled = r.err != null;
    if (r.err) { bitsEl.innerHTML = `<span class="pill bad">${U.esc(r.err)}</span>`; cx.innerHTML = ""; note.textContent = ""; $("#mean").innerHTML = ""; $("#steps").innerHTML = ""; return; }
    const w = r.w, I = w >> 15, op = (w >> 12) & 7, adr = w & 0xfff, b = U.bin(w, 16);
    const cell = (c, i) => `<span style="margin-right:${i === 0 || i === 3 ? 8 : 0}px;display:inline-flex;flex-direction:column;align-items:center;min-width:22px;padding:3px 0;border-radius:6px;font:600 14px var(--mono);background:${i === 0 ? "var(--star-soft)" : i < 4 ? "var(--accent-soft)" : "var(--surface-2)"};color:${i === 0 ? "var(--star)" : i < 4 ? "var(--accent)" : "var(--ink)"}">${c}<small style="font-size:9.5px;font-weight:500;color:var(--ink-3)">${15 - i}</small></span>`;
    const kind = op !== 7 ? `Memory-reference · ${I ? "indirect" : "direct"}` : I ? "Input-output (opcode 111, I = 1)" : "Register-reference (opcode 111, I = 0)";
    bitsEl.innerHTML = `<div style="display:flex;gap:3px;flex-wrap:wrap">${[...b].map(cell).join("")}</div>
      <div class="row" style="gap:8px;margin-top:8px;font-size:13px"><span class="pill star">I = ${I}</span><span class="pill acc">opcode = ${U.bin(op, 3)} → D${op}</span><span class="pill">${op === 7 ? "bits 11–0" : "address"} = ${U.hex(adr, 3)}</span>
      <span class="pill">${H(w, 4)}</span><b class="mono">${LAB.disasm(w)}</b><span class="muted">${kind}</span></div>`;
    const f = (k, label, wd) => `<label class="ctl"><span>${label}</span><input class="in mono ${wd > 1 ? "w80" : "w60"}" data-cv="${k}" maxlength="${wd}" value="${U.esc(cv[k])}"></label>`;
    let html = f("PC", "PC", 3), txt = "";
    if (op !== 7) {
      const ea = I ? hx("P", 3) : adr;
      if (op <= 3 || op === 6) html += f("AC", "AC", 4) + f("E", "E", 1);
      if (I) html += f("P", `M[${H(adr, 3)}] (pointer → EA)`, 4);
      if (op <= 2 || op === 6) html += f("OP", `M[${H(ea, 3)}] (operand)`, 4);
      txt = `Effective address = ${H(ea, 3)}. ` + (op === 4 ? `BUN jumps to ${H(ea, 3)} — a HLT is placed there.` : op === 5 ? `BSA stores the return address at ${H(ea, 3)} and continues at ${H((ea + 1) & 0xfff, 3)} — a HLT is placed there.` : op === 3 ? `STA writes AC into M[${H(ea, 3)}].` : "");
    } else if (!I) { html += f("AC", "AC", 4) + f("E", "E", 1); txt = "Register-reference executes entirely in T3 (D7·I'·T3)."; }
    else { html += f("AC", "AC", 4) + f("INPR", "INPR", 2) + f("FGI", "FGI", 1) + f("FGO", "FGO", 1); txt = "I/O executes in T3 (D7·I·T3)."; }
    cx.innerHTML = html;
    const fld = (bits, val, txt) => `<div style="display:grid;grid-template-columns:150px 1fr;gap:10px;padding:7px 0;border-top:1px solid var(--line);font-size:13.5px"><span class="mono" style="color:var(--ink-3)">${bits}<br><b style="color:var(--ink)">${val}</b></span><span>${txt}</span></div>`;
    let m = fld("bit 15 · I", I, op === 7 ? (I ? "I = 1 with opcode 111 → this is an <b>input-output</b> instruction." : "I = 0 with opcode 111 → this is a <b>register-reference</b> instruction.") : I ? "I = 1 → <b>indirect</b> addressing: the address field points to a word that holds the effective address." : "I = 0 → <b>direct</b> addressing: the address field is the effective address.");
    m += fld("bits 14–12 · opcode", U.bin(op, 3), op === 7 ? "111 → not a memory-reference instruction; bits 11–0 select the operation." : `${U.bin(op, 3)} → decoder output <b>D${op}</b> → <b>${MEAN_MRI[op][0]}</b>: ${MEAN_MRI[op][1]}.`);
    if (op !== 7) m += fld("bits 11–0 · address", `${U.bin(adr, 12).replace(/(....)(?=.)/g, "$1 ")} = ${U.hex(adr, 3)}`, I ? `Address of the pointer word. EA = M[${U.hex(adr, 3)}].` : `Effective address EA = ${U.hex(adr, 3)}.`);
    else { const on = (I ? IOI : RRI).filter(([bb]) => w & bb); m += fld("bits 11–0", U.bin(adr, 12).replace(/(....)(?=.)/g, "$1 "), on.length ? on.map(([bb, n]) => `bit ${Math.log2(bb)} = 1 → <b>${n}</b>: ${MEAN_BIT[n][0]}`).join("<br>") + (on.length > 1 ? "<br><span class='muted'>(several bits set → all of them happen in the same T3)</span>" : "") : "No bit set → does nothing (NOP)."); }
    m += `<div style="padding:10px 12px;margin-top:6px;border-radius:9px;background:var(--accent-soft);font-size:14px"><b class="mono">${LAB.disasm(w)}</b> &nbsp;⇒&nbsp; <span class="mono">${op !== 7 ? MEAN_MRI[op][2] : (I ? IOI : RRI).filter(([bb]) => w & bb).map(([, n]) => MEAN_BIT[n][1]).join("; ") || "no operation"}</span></div>`;
    $("#mean").innerHTML = m;
    drawSteps();
    note.textContent = (txt + ` A HLT (7001) is placed after the instruction at ${H((hx("PC", 3) + 1) & 0xfff, 3)}. Then press Step T.`).trim();
  }
  function drawSteps(){
    const box = $("#steps"); if (!box) return;
    const r = LAB.asm($("#ins").value); if (r.err) { box.innerHTML = ""; return; }
    const live = st.mine && st.mine.w === r.w, done = live ? st.mine.done : [], plan = LAB.plan(r.w);
    const rows = plan.map(([t, rtl, ph], i) => {
      const d = i < done.length, cur = live && st.S && i === done.length;
      return `<tr style="${cur ? "outline:2px solid var(--accent);outline-offset:-2px;" : ""}${!d && !cur ? "opacity:.55" : ""}"><td style="font-size:12px;color:var(--ink-3)">${i + 1}</td><td class="mono"><b>${t}</b></td><td style="font-size:12px">${ph}</td>
        <td class="mono" style="font-size:12.5px">${U.esc(rtl)}${d ? `<div style="color:var(--star);margin-top:3px">✓ ${U.esc(done[i])}</div>` : cur ? `<div style="color:var(--accent);margin-top:3px">◀ next — press Step T</div>` : ""}</td></tr>`;
    }).join("");
    const fin = live && done.length >= plan.length;
    box.innerHTML = `${live ? "" : `<div class="muted" style="font-size:12.5px;margin-bottom:6px">Preview — press <b>Load into memory</b>, then <b>Step T</b> to execute each row and see real values.</div>`}
      <div class="tbl-wrap"><table class="tbl"><tr><th>#</th><th>Timing</th><th>Phase</th><th>Microoperation</th></tr>${rows}</table></div>
      ${fin ? `<div class="pill good" style="margin-top:8px">✓ Instruction complete in ${plan.length} clock pulses — AC = ${H(st.AC, 4)}, E = ${st.E}, PC = ${H(st.PC, 3)}</div>` : ""}`;
  }
  /* step() that records the value lines produced while the custom instruction runs */
  const stepX = () => { const n = st.log.length, rec = st.mine && st.instrDone === 0 && !st.cyc && !(st.SC === 0 && st.R); const ok = step(); if (ok && rec) st.mine.done.push(st.log.slice(n).map(l => l.replace(/^\S*:\s+/, "").trim()).filter(Boolean).join("; ")); return ok; };
  function loadMine(){
    const r = LAB.asm($("#ins").value); if (r.err) return;
    const w = r.w, I = w >> 15, op = (w >> 12) & 7, adr = w & 0xfff, pc = hx("PC", 3), mem = {};
    mem[(pc + 1) & 0xfff] = 0x7001;
    if (op !== 7) {
      const ea = I ? hx("P", 3) : adr;
      if (op === 4) mem[ea] = 0x7001;
      if (op === 5) mem[(ea + 1) & 0xfff] = 0x7001;
      if (op <= 2 || op === 6) mem[ea] = hx("OP", 4);
      if (I) mem[adr] = hx("P", 4);
    }
    mem[pc] = w;
    PRESETS[MINE] = { w, start: pc, ac: hx("AC", 4), e: hx("E", 1) & 1, fgo: op === 7 && I ? hx("FGO", 1) & 1 : 1, mem };
    if (![...$("#pre").options].some(o => o.value === MINE)) $("#pre").insertAdjacentHTML("beforeend", `<option>${MINE}</option>`);
    preset = MINE; $("#pre").value = MINE; reset(MINE);
    if (op === 7 && I) { st.INPR = hx("INPR", 2); st.FGI = hx("FGI", 1) & 1; }
    st.log.push(`loaded ${U.bin(w, 16).replace(/(....)(?=.)/g, "$1 ")} = ${LAB.disasm(w)} at ${H(pc, 3)} — press Step T`);
    draw();
  }
  $("#ins").addEventListener("input", drawMine);
  $("#ins").addEventListener("keydown", e => { if (e.key === "Enter") loadMine(); });
  $("#cx").addEventListener("input", e => { const k = e.target.dataset.cv; if (!k) return; cv[k] = e.target.value.trim(); clearTimeout(drawMine.t); drawMine.t = setTimeout(() => { const a = document.activeElement, kk = a && a.dataset.cv, pos = a && a.selectionStart; drawMine(); if (kk) { const n = $(`[data-cv="${kk}"]`); if (n) { n.focus(); n.setSelectionRange(pos, pos); } } }, 250); });
  $("#cx").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.dataset.cv) { cv[e.target.dataset.cv] = e.target.value.trim(); loadMine(); } });
  $("#ld").onclick = loadMine;
  drawMine();
  $("#stepT").onclick = () => { stepX(); draw(); };
  $("#stepI").onclick = () => { let g = 0; do { if (!stepX()) break; g++; } while (st.SC !== 0 && g < 20); draw(); };
  $("#run").onclick = () => { let g = 0; while (st.S && g < 4000) { stepX(); g++; } draw(); };
  $("#stepT2").onclick = () => { const r = LAB.asm($("#ins").value); if (!st.mine || r.w !== st.mine.w) loadMine(); stepX(); draw(); };
  $("#all2").onclick = () => { const r = LAB.asm($("#ins").value); if (!st.mine || r.w !== st.mine.w) loadMine(); $("#stepI").onclick(); };
  $("#rst").onclick = () => { reset(preset); draw(); };
  $("#pre").value = preset;
  $("#pre").onchange = () => { preset = $("#pre").value; reset(preset); draw(); };
  $("#go").addEventListener("change", () => { const v = parseInt($("#go").value, 16); if (!isNaN(v)) { st.view = v & 0xfff; draw(); } });
  $("#key").addEventListener("input", () => { const c = $("#key").value; if (c) { st.INPR = c.charCodeAt(0) & 0xff; st.FGI = 1; st.changed = new Set(["INPR", "FGI"]); st.log.push(`key '${c}' → INPR = ${H(st.INPR, 2)}, FGI ← 1`); $("#key").value = ""; draw(); } });
  $("#mem").addEventListener("click", e => { const s = e.target.closest("[data-ed]"); if (!s) return; const a = +s.dataset.ed;
    const v = prompt(`New hex word for address ${H(a, 3)}:`, H(st.mem[a], 4)); if (v != null && /^[0-9a-f]{1,4}$/i.test(v.trim())) { st.mem[a] = parseInt(v, 16); draw(); } });
  draw();
}});
})();
