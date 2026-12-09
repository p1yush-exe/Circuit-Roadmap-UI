/* CAO Lab — Unit 4 & 5 simulations */
(function(){
"use strict";
const { u: U, svg: S } = LAB;
const add = o => LAB.sims.push(o);

/* ============================================================ control word */
const OPR = [["00000","TSFA","Transfer A",(a)=>a],["00001","INCA","Increment A",(a)=>a+1],["00010","ADD","A + B",(a,b)=>a+b],["00101","SUB","A − B",(a,b)=>a-b],["00110","DECA","Decrement A",(a)=>a-1],["01000","AND","A AND B",(a,b)=>a&b],["01010","OR","A OR B",(a,b)=>a|b],["01100","XOR","A XOR B",(a,b)=>a^b],["01110","COMA","Complement A",(a)=>~a],["10000","SHRA","Shift right A",(a)=>a>>1],["11000","SHLA","Shift left A",(a)=>a<<1]];
LAB.OPR = OPR;
add({ id: "ctrlword", unit: 4, sheet: "4.1", title: "General register organization: control word",
desc: "Choose a micro-operation and get its 14-bit control word (SELA | SELB | SELD | OPR), with the data path lit up. Execute it on the register values, or type a control word to decode it.",
render(el){
  const R = [null, 0x12, 0x34, 0x0F, 0x55, 0x20, 0x07, 0xA0]; let inp = 0x3C;
  let a = 2, b = 3, d = 1, op = 3;
  const RN = i => i ? "R" + i : "Input";
  el.innerHTML = `<div class="card"><div class="row">
      <label class="ctl"><span>Destination (SELD)</span><select class="in" id="d">${[0,1,2,3,4,5,6,7].map(i => `<option value="${i}">${i ? "R" + i : "None (Output)"}</option>`).join("")}</select></label> ←
      <label class="ctl"><span>A (SELA)</span><select class="in" id="a">${[0,1,2,3,4,5,6,7].map(i => `<option value="${i}">${RN(i)}</option>`).join("")}</select></label>
      <label class="ctl"><span>OPR</span><select class="in" id="op">${OPR.map((o, i) => `<option value="${i}">${o[1]}: ${o[2]}</option>`).join("")}</select></label>
      <label class="ctl"><span>B (SELB)</span><select class="in" id="b">${[0,1,2,3,4,5,6,7].map(i => `<option value="${i}">${RN(i)}</option>`).join("")}</select></label></div>
      <div class="row" style="margin-top:10px;gap:6px"><span class="muted" style="font-size:12.5px">Slide examples:</span>${[["R1 ← R2 − R3",2,3,1,3],["R4 ← R4 ∨ R5",4,5,4,6],["R6 ← R6 + 1",6,0,6,1],["R7 ← R1",1,0,7,0],["Output ← R2",2,0,0,0],["R4 ← shl R3",3,0,4,10],["R5 ← 0",5,5,5,7]].map(x => `<button class="btn sm" data-x="${x.slice(1).join(",")}">${x[0]}</button>`).join("")}</div></div>
    <div id="cw"></div><div class="dg-wrap" id="dg" style="max-width:720px"></div>
    <div class="grid2"><div class="card"><h3>Registers (hex, click to edit)</h3><div class="reglist" id="regs"></div><button class="btn primary" id="exec" style="margin-top:10px">Execute micro-operation</button><p class="muted" id="res" style="margin:8px 0 0"></p></div>
      <div class="card"><h3>Decode a control word</h3><input class="in mono wfull" id="dec" placeholder="e.g. 01001100100101"><div id="decout" style="margin-top:8px"></div></div></div>`;
  const $ = s => el.querySelector(s);
  const rtl = () => { const o = OPR[op], A = RN(a), B = RN(b), D = d ? "R" + d : "Output";
    const ex = { TSFA: A, INCA: A + " + 1", ADD: A + " + " + B, SUB: A + " − " + B, DECA: A + " − 1", AND: A + " ∧ " + B, OR: A + " ∨ " + B, XOR: A + " ⊕ " + B, COMA: A + "'", SHRA: "shr " + A, SHLA: "shl " + A }[o[1]];
    return `${D} ← ${ex}`; };
  function draw(){
    $("#a").value = a; $("#b").value = b; $("#d").value = d; $("#op").value = op;
    const f = [U.bin(a, 3), U.bin(b, 3), U.bin(d, 3), OPR[op][0]], usesB = /ADD|SUB|AND|OR|XOR/.test(OPR[op][1]);
    $("#cw").innerHTML = `<div class="card"><h3>Control word for ${rtl()}</h3><div class="row" style="gap:6px">${["SELA","SELB","SELD","OPR"].map((n, i) => `<div style="text-align:center"><div class="bits">${[...f[i]].map(c => `<span class="bit ro ${c === "1" ? "on" : ""}" style="${i === 1 && !usesB ? "opacity:.45" : ""}">${c}</span>`).join("")}</div><small class="muted">${n} (${f[i].length})</small></div>`).join("")}</div>
      <p class="mono" style="margin:10px 0 0">${f.join(" ")}${!usesB ? `<span class="muted"> · SELB is unused by ${OPR[op][1]} (000 by convention)</span>` : ""}</p></div>`;
    /* datapath svg */
    const W = 720, H = 300; let s = "";
    for (let i = 1; i <= 7; i++) { const y = 18 + (i - 1) * 34, hiA = i === a, hiB = i === b && usesB, hiD = i === d;
      s += S.box(20, y, 90, 26, hiD ? "good" : hiA || hiB ? "hi" : "") + S.text(45, y + 13, "R" + i, "b") + S.text(85, y + 13, U.hex(R[i], 2), "mono"); }
    s += S.box(20, 260, 90, 26, a === 0 || (b === 0 && usesB) ? "hi" : "soft") + S.text(65, 273, "Input " + U.hex(inp, 2), "mono");
    s += S.mux(180, 30, 70, 120, "") + S.text(215, 90, "MUX A", "sm") + S.mux(180, 160, 70, 120, "") + S.text(215, 220, "MUX B", "sm");
    s += S.wire([[110, a ? 18 + (a - 1) * 34 + 13 : 273], [180, 90]], 1) + (usesB ? S.wire([[110, b ? 18 + (b - 1) * 34 + 13 : 273], [180, 220]], 1) : "");
    s += S.text(215, 20, "SELA " + U.bin(a, 3), "mono sm") + S.text(215, 294, "SELB " + U.bin(b, 3), "mono sm");
    s += `<path class="blk hi" d="M330 60 L410 100 L410 200 L330 240 L330 170 L350 150 L330 130 Z"/>` + S.text(380, 150, "ALU", "b") + S.text(380, 252, "OPR " + OPR[op][0], "mono sm");
    s += S.arrow([[250, 90], [290, 90], [290, 100], [330, 100]], 1) + S.arrow([[250, 220], [290, 220], [290, 200], [330, 200]], usesB);
    s += S.arrow([[410, 150], [470, 150]], 1) + S.box(470, 125, 110, 50, "soft") + S.text(525, 141, "3×8 decoder", "sm") + S.text(525, 160, "SELD " + U.bin(d, 3), "mono sm");
    s += S.arrow([[580, 150], [640, 150]], 1) + S.text(650, 150, d ? "Load R" + d : "Output", "b hi", "start");
    $("#dg").innerHTML = S.wrap(W, H, s);
    $("#regs").innerHTML = [1,2,3,4,5,6,7].map(i => `<div class="reg" data-r="${i}" style="cursor:text"><small>R${i}</small><b>${U.hex(R[i], 2)}</b></div>`).join("") + `<div class="reg" data-r="0" style="cursor:text"><small>Input</small><b>${U.hex(inp, 2)}</b></div>`;
  }
  ["a","b","d","op"].forEach(k => $("#" + k).onchange = () => { ({ a: () => a = +$("#a").value, b: () => b = +$("#b").value, d: () => d = +$("#d").value, op: () => op = +$("#op").value })[k](); draw(); });
  el.querySelectorAll("[data-x]").forEach(btn => btn.onclick = () => { [a, b, d, op] = btn.dataset.x.split(",").map(Number); draw(); });
  $("#exec").onclick = () => { const A = a ? R[a] : inp, B = b ? R[b] : inp; const v = OPR[op][3](A, B) & 0xff; if (d) R[d] = v; $("#res").innerHTML = `${rtl()} → ${d ? "R" + d : "Output"} = <b class="mono">${U.hex(v, 2)}</b>`; draw(); };
  $("#regs").addEventListener("click", e => { const r = e.target.closest("[data-r]"); if (!r) return; const i = +r.dataset.r; const v = prompt(`Hex value for ${i ? "R" + i : "Input"}:`, U.hex(i ? R[i] : inp, 2)); if (v != null && /^[0-9a-f]{1,2}$/i.test(v.trim())) { if (i) R[i] = parseInt(v, 16); else inp = parseInt(v, 16); draw(); } });
  $("#dec").oninput = () => { const v = $("#dec").value.replace(/\s/g, ""); if (!/^[01]{14}$/.test(v)) { $("#decout").innerHTML = `<span class="muted">Enter exactly 14 bits.</span>`; return; }
    const A = parseInt(v.slice(0, 3), 2), B = parseInt(v.slice(3, 6), 2), D = parseInt(v.slice(6, 9), 2), O = OPR.findIndex(o => o[0] === v.slice(9));
    if (O < 0) { $("#decout").innerHTML = `<span class="nomsg">OPR ${v.slice(9)} is not in the table.</span>`; return; }
    a = A; b = B; d = D; op = O; draw(); $("#decout").innerHTML = `SELA ${v.slice(0,3)} = ${RN(A)}, SELB ${v.slice(3,6)} = ${RN(B)}, SELD ${v.slice(6,9)} = ${D ? "R" + D : "None"}, OPR = ${OPR[O][1]} → <b>${rtl()}</b>`; };
  draw();
}});

/* ============================================================ stack */
add({ id: "stack", unit: 4, sheet: "4.2", title: "Register stack & memory stack",
desc: "PUSH and POP with the exact micro-operations. The register stack (8 words here, 64 in Mano) uses SP, FULL and EMTY. The memory stack grows downward from high addresses.",
render(el){
  let mode = "reg", size = 8, SP = 0, FULL = 0, EMTY = 1, M = Array(8).fill(null), DR = 0, log = [];
  let mSP = 4001, mem = {};
  el.innerHTML = `<div class="row"><span class="seg" id="md"><button data-m="reg">Register stack</button><button data-m="mem">Memory stack</button></span>
    <label class="ctl"><span>DR</span><input class="in mono w80" id="dr" value="25"></label><button class="btn primary" id="push">PUSH</button><button class="btn" id="pop">POP</button><button class="btn ghost" id="rst">Reset</button></div>
    <div class="grid2" style="margin-top:12px"><div class="card"><h3 id="vt"></h3><div id="vis"></div></div><div class="card"><h3>Micro-operations</h3><div class="log" id="log" style="max-height:330px"></div></div></div>`;
  const $ = s => el.querySelector(s);
  function draw(){
    el.querySelectorAll("#md button").forEach(b => b.classList.toggle("on", b.dataset.m === mode));
    if (mode === "reg") {
      $("#vt").textContent = `Register stack · SP = ${SP} (${U.bin(SP, 3)})`;
      $("#vis").innerHTML = `<div class="row" style="gap:16px;margin-bottom:8px"><span class="ctl"><span class="led ${FULL ? "on" : ""}"></span>FULL = ${FULL}</span><span class="ctl"><span class="led ${EMTY ? "on" : ""}"></span>EMTY = ${EMTY}</span><span class="ctl">DR = <b class="mono">${DR}</b></span></div>
        <table class="tbl" style="width:auto">${[...Array(size)].map((_, k) => { const i = size - 1 - k; return `<tr class="${i === SP && !EMTY ? "hi" : ""}"><td class="mono">${i}</td><td class="mono" style="min-width:80px">${M[i] == null ? "" : M[i]}</td><td>${i === SP ? "← SP" : ""}</td></tr>`; }).join("")}</table>
        <p class="hint">Item 1 goes to address 1; address 0 is written last (when SP wraps to 0 the stack is FULL).</p>`;
    } else {
      $("#vt").textContent = `Memory stack · SP = ${mSP}`;
      const addrs = [4001, 4000, 3999, 3998, 3997, 3996, 3995];
      $("#vis").innerHTML = `<table class="tbl" style="width:auto"><tr><th>Address</th><th>Content</th><th></th></tr>${addrs.map(a => `<tr class="${a === mSP ? "hi" : ""}"><td class="mono">${a}</td><td class="mono" style="min-width:80px">${mem[a] ?? ""}</td><td>${a === mSP ? "← SP" : ""}${a === 4001 ? " (empty)" : ""}</td></tr>`).join("")}</table>
        <p class="hint">Program at 1000+, data at 2000+, stack from 4000 downward to 3000. Limit checks: SP compared against upper/lower limit registers.</p>`;
    }
    $("#log").innerHTML = log.length ? log.map((l, i) => `<div class="${i === log.length - 1 ? "cur" : ""}">${l}</div>`).join("") : `<div class="dim">PUSH something.</div>`;
    $("#log").scrollTop = 1e6;
  }
  $("#md").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { mode = b.dataset.m; log = []; draw(); } });
  $("#push").onclick = () => {
    DR = $("#dr").value.trim() || "0";
    if (mode === "reg") {
      if (FULL) { log.push("PUSH refused: FULL = 1 (stack overflow)"); return draw(); }
      SP = (SP + 1) % size; M[SP] = DR; log.push(`SP ← SP + 1 = ${SP}`); log.push(`M[SP] ← DR: M[${SP}] = ${DR}`);
      if (SP === 0) { FULL = 1; log.push("SP = 0 → FULL ← 1"); } EMTY = 0; log.push("EMTY ← 0");
    } else { mSP -= 1; mem[mSP] = DR; log.push(`SP ← SP − 1 = ${mSP}`); log.push(`M[SP] ← DR: M[${mSP}] = ${DR}`); }
    $("#dr").value = String((parseInt(DR, 10) || 0) + 5); draw();
  };
  $("#pop").onclick = () => {
    if (mode === "reg") {
      if (EMTY) { log.push("POP refused: EMTY = 1 (stack underflow)"); return draw(); }
      DR = M[SP]; log.push(`DR ← M[SP] = ${DR}`); M[SP] = null; SP = (SP - 1 + size) % size; log.push(`SP ← SP − 1 = ${SP}`);
      if (SP === 0) { EMTY = 1; log.push("SP = 0 → EMTY ← 1"); } FULL = 0; log.push("FULL ← 0");
    } else { if (mSP >= 4001) { log.push("POP refused: stack empty"); return draw(); } DR = mem[mSP]; delete mem[mSP]; log.push(`DR ← M[SP] = ${DR}`); mSP += 1; log.push(`SP ← SP + 1 = ${mSP}`); }
    draw();
  };
  $("#rst").onclick = () => { SP = 0; FULL = 0; EMTY = 1; M = Array(size).fill(null); mSP = 4001; mem = {}; log = []; draw(); };
  draw();
}});

/* ============================================================ RPN */
add({ id: "rpn", unit: 4, sheet: "4.2", title: "Infix → RPN and stack evaluation",
desc: "Type an expression. See the shunting-yard conversion to reverse Polish notation, then step through the stack evaluation. Numbers evaluate to values; letters build up symbolic results. Zero- and three-address programs are generated too.",
render(el){
  let k = 0, data = null;
  el.innerHTML = `<div class="row"><input class="in mono" style="flex:1;min-width:240px" id="ex" value="(3*4)+(5*6)"><span class="row" style="gap:6px">${["(3*4)+(5*6)","(A+B)*(C*(D+E)+F)","(A+B)*(C+D)","A*B+C*D","(2+3)*4-6/2"].map(x => `<button class="btn sm" data-x="${x}">${x}</button>`).join("")}</span></div>
    <div id="out"></div>`;
  const $ = s => el.querySelector(s);
  function build(){
    try {
      const { rpn, steps } = U.toRPN($("#ex").value);
      const ev = []; const st = [];
      for (const t of rpn) {
        if (/^[A-Za-z\d]/.test(t)) st.push({ v: /^\d/.test(t) ? +t : null, s: t });
        else { const b = st.pop(), a = st.pop(); if (!a || !b) throw new Error("Malformed expression"); const v = a.v != null && b.v != null ? ({ "+": a.v + b.v, "-": a.v - b.v, "*": a.v * b.v, "/": a.v / b.v, "^": a.v ** b.v })[t] : null;
          st.push({ v, s: `(${a.s}${t}${b.s})` }); }
        ev.push({ tok: t, stack: st.map(x => x.v != null ? U.fmt(x.v, 4) : x.s) });
      }
      if (st.length !== 1) throw new Error("Malformed expression");
      /* 0-address & 3-address code */
      const z = [], three = []; const ts = []; let tn = 0;
      for (const t of rpn) {
        if (/^[A-Za-z\d]/.test(t)) { z.push(`PUSH ${t}`); ts.push(t); }
        else { z.push({ "+": "ADD", "-": "SUB", "*": "MUL", "/": "DIV", "^": "POW" }[t]); const b = ts.pop(), a = ts.pop(); const r = "R" + (++tn); three.push(`${({ "+": "ADD", "-": "SUB", "*": "MUL", "/": "DIV", "^": "POW" })[t]} ${r}, ${a}, ${b}`.padEnd(20) + `${r} ← ${/^R/.test(a) ? a : "M[" + a + "]"} ${t} ${/^R/.test(b) ? b : "M[" + b + "]"}`); ts.push(r); }
      }
      z.push("POP X");
      three.push(`MOV X, ${ts[0]}`.padEnd(20) + `M[X] ← ${ts[0]}`);
      data = { rpn, steps, ev, z, three, result: st[0] };
      k = 0;
    } catch (e) { data = { err: e.message }; }
    draw();
  }
  function draw(){
    if (data.err) { $("#out").innerHTML = `<p class="nomsg">${U.esc(data.err)}</p>`; return; }
    const cur = data.ev[k];
    $("#out").innerHTML = `<div class="card"><h3>Reverse Polish notation</h3><div class="big-out">${data.rpn.join(" ")}</div></div>
      <div class="grid2"><div class="card"><h3>Evaluate on a stack · token ${k + 1} / ${data.ev.length}</h3>
        <div class="row" style="gap:4px;margin-bottom:10px">${data.rpn.map((t, i) => `<span class="pill ${i === k ? "acc" : i < k ? "" : ""}" style="${i > k ? "opacity:.45" : ""}">${t}</span>`).join("")}</div>
        <div style="display:flex;flex-direction:column-reverse;gap:4px;min-height:120px;justify-content:flex-start;align-items:flex-start">${cur.stack.map((s, i) => `<div class="reg" style="min-width:140px;${i === cur.stack.length - 1 ? "border-color:var(--accent)" : ""}"><small>${i === cur.stack.length - 1 ? "TOS" : "stack[" + i + "]"}</small><b>${U.esc(s)}</b></div>`).join("")}</div>
        <p class="muted" style="margin:8px 0 0">${/^[A-Za-z\d]/.test(cur.tok) ? `Operand ${cur.tok}: push it.` : `Operator ${cur.tok}: pop two, apply, push result.`}</p>
        <div class="row" style="margin-top:8px"><button class="btn sm" id="pv">← Back</button><button class="btn sm primary" id="nx">Next →</button><span class="muted">Result: <b class="mono">${data.result.v != null ? U.fmt(data.result.v, 4) : U.esc(data.result.s)}</b></span></div></div>
        <div class="card"><h3>Conversion (shunting-yard)</h3><div class="tbl-wrap" style="max-height:300px;overflow-y:auto"><table class="tbl"><tr><th>Token</th><th>Output</th><th>Operator stack</th></tr>${data.steps.map(s => `<tr><td class="mono">${s.tok}</td><td class="mono">${s.out}</td><td class="mono">${s.stack}</td></tr>`).join("")}</table></div></div></div>
      <div class="grid2"><div class="card"><h3>Zero-address program (stack machine)</h3><pre class="log" style="margin:0">${data.z.join("\n")}</pre></div><div class="card"><h3>Three-address program</h3><pre class="log" style="margin:0">${U.esc(data.three.join("\n"))}</pre></div></div>`;
    $("#pv").onclick = () => { k = Math.max(0, k - 1); draw(); };
    $("#nx").onclick = () => { k = Math.min(data.ev.length - 1, k + 1); draw(); };
  }
  $("#ex").addEventListener("input", build);
  el.querySelectorAll("[data-x]").forEach(b => b.onclick = () => { $("#ex").value = b.dataset.x; build(); });
  build();
}});

/* ============================================================ addressing modes */
add({ id: "addr", unit: 4, sheet: "4.4", title: "Addressing modes calculator",
desc: "Mano's two-word instruction 'Load to AC' at address 200 with address field 500. Change PC, the address field, R1, XR or memory and every mode's effective address and loaded operand recompute.",
render(el){
  el.innerHTML = `<div class="card"><div class="row">
      <label class="ctl"><span>Instruction at</span><input class="in mono w80" id="pc" value="200"></label>
      <label class="ctl"><span>Address field</span><input class="in mono w80" id="af" value="500"></label>
      <label class="ctl"><span>R1</span><input class="in mono w80" id="r1" value="400"></label>
      <label class="ctl"><span>XR</span><input class="in mono w80" id="xr" value="100"></label></div>
      <label class="ctl" style="margin-top:10px;align-items:flex-start"><span>Memory<br><small class="muted">addr: value</small></span><textarea class="in wfull" id="mem" rows="3">399: 450, 400: 700, 500: 800, 600: 900, 702: 325, 800: 300</textarea></label></div>
    <div id="out"></div>`;
  const $ = s => el.querySelector(s);
  function draw(){
    const g = id => parseInt($("#" + id).value, 10);
    const pc = g("pc"), af = g("af"), r1 = g("r1"), xr = g("xr");
    const mem = {}; ($("#mem").value.match(/\d+\s*:\s*-?\d+/g) || []).forEach(p => { const [a, v] = p.split(":").map(x => parseInt(x, 10)); mem[a] = v; });
    const M = a => a in mem ? mem[a] : "?";
    const next = pc + 2;
    const rows = [
      ["Direct", af, M(af), `EA = address field = ${af}`],
      ["Immediate", pc + 1, af, `operand is the address field itself (stored at ${pc + 1})`],
      ["Indirect", M(af), M(M(af)), `EA = M[${af}] = ${M(af)}`],
      ["Relative (PC-relative)", next + af, M(next + af), `EA = PC + address = ${next} + ${af} (PC already points past both words)`],
      ["Indexed", xr + af, M(xr + af), `EA = XR + address = ${xr} + ${af}`],
      ["Register", "–", r1, `operand is in R1`],
      ["Register indirect", r1, M(r1), `EA = R1 = ${r1}`],
      ["Autoincrement", r1, M(r1), `EA = R1 = ${r1}, then R1 ← ${r1 + 1}`],
      ["Autodecrement", r1 - 1, M(r1 - 1), `R1 ← ${r1 - 1} first, EA = ${r1 - 1}`]
    ];
    $("#out").innerHTML = `<div class="card"><h3>Load to AC: results</h3><div class="tbl-wrap"><table class="tbl"><tr><th>Mode</th><th>Effective address</th><th>AC gets</th><th>Why</th></tr>
      ${rows.map(r => `<tr><td>${r[0]}</td><td class="mono">${r[1]}</td><td class="mono"><b>${r[2]}</b></td><td>${r[3]}</td></tr>`).join("")}</table></div>
      <p class="hint">Memory layout: ${pc}: opcode + mode · ${pc + 1}: address field ${af} · ${next}: next instruction. "?" = address not in the memory list (add it above).</p></div>
      <div class="callout"><b>PC-relative jump (quiz style):</b> a 2-byte JMP at ${pc} with offset −12 → EA = ${next} + (−12) = <b>${next - 12}</b>.</div>`;
  }
  el.querySelectorAll("input,textarea").forEach(i => i.addEventListener("input", draw));
  draw();
}});

/* ============================================================ status flags */
add({ id: "flags", unit: 4, sheet: "4.6", title: "Status bits C, S, Z, V",
desc: "8-bit ALU with Mano's status register. C = carry out of bit 7, S = bit 7 of the result, Z = result is zero, V = carry into bit 7 XOR carry out of bit 7.",
render(el){
  el.innerHTML = `<div class="card"><div class="row"><label class="ctl"><span>A (hex)</span><input class="in mono w60" id="a" value="A2"></label>
    <label class="ctl"><span>Operation</span><select class="in" id="op"><option value="add">A + B</option><option value="sub">A − B (A + B' + 1)</option><option value="and">A AND B</option><option value="or">A OR B</option><option value="xor" selected>A XOR B</option><option value="inc">A + 1</option><option value="dec">A − 1</option></select></label>
    <label class="ctl"><span>B (hex)</span><input class="in mono w60" id="b" value="A2"></label></div></div><div id="out"></div>`;
  const $ = s => el.querySelector(s);
  function draw(){
    const A = parseInt($("#a").value, 16) & 255, B = parseInt($("#b").value, 16) & 255, op = $("#op").value;
    if (isNaN(A) || isNaN(B)) return;
    let x = A, y = B, cin = 0, logic = false, F;
    if (op === "sub") { y = (~B) & 255; cin = 1; } else if (op === "inc") { y = 0; cin = 1; } else if (op === "dec") { y = 255; }
    if (["and","or","xor"].includes(op)) { logic = true; F = op === "and" ? A & B : op === "or" ? A | B : A ^ B; }
    let C = 0, V = 0, c7 = 0;
    if (!logic) { const lo = (x & 127) + (y & 127) + cin; c7 = lo >> 7; const s = x + y + cin; F = s & 255; C = s >> 8; V = c7 ^ C; }
    const Sb = F >> 7, Z = F === 0 ? 1 : 0;
    const row = (lab, v) => `<tr><td>${lab}</td>${[...Array(8)].map((_, k) => `<td class="mono c">${(v >> (7 - k)) & 1}</td>`).join("")}<td class="mono">${U.hex(v, 2)}</td></tr>`;
    $("#out").innerHTML = `<div class="grid2"><div class="card"><h3>Computation</h3><div class="tbl-wrap"><table class="tbl" style="width:auto">${row("A", A)}${logic ? row("B", B) : row(op === "sub" ? "B' (+1)" : op === "inc" ? "0 (+1)" : op === "dec" ? "FF" : "B", y)}<tr><td><b>F</b></td>${[...Array(8)].map((_, k) => `<td class="mono c"><b>${(F >> (7 - k)) & 1}</b></td>`).join("")}<td class="mono"><b>${U.hex(F, 2)}</b></td></tr></table></div></div>
      <div class="card"><h3>Status bits</h3><table class="tbl"><tr><th>Bit</th><th>Value</th><th>Reason</th></tr>
        <tr><td>C</td><td class="mono big-out">${C}</td><td>${logic ? "logic ops produce no carry" : `carry out of bit 7 = ${C}`}</td></tr>
        <tr><td>S</td><td class="mono big-out">${Sb}</td><td>F<sub>7</sub> = ${Sb}</td></tr>
        <tr><td>Z</td><td class="mono big-out">${Z}</td><td>${Z ? "F = 00" : "F ≠ 0"}</td></tr>
        <tr><td>V</td><td class="mono big-out">${V}</td><td>${logic ? "no carries → 0" : `C<sub>7</sub> ⊕ C<sub>8</sub> = ${c7} ⊕ ${C}`}</td></tr></table></div></div>`;
  }
  el.querySelectorAll("input,select").forEach(i => i.addEventListener("input", draw));
  draw();
}});

/* ============================================================ pipeline space-time */
add({ id: "pipe", unit: 5, sheet: "5.1", title: "Pipeline space-time diagram",
desc: "Set the number of segments k and tasks n. Use equal clock periods or per-stage delays with a latch delay. Add a branch to see the pipeline wait. Speedup, efficiency and throughput update live.",
render(el){
  let cur = 0, timer = null;
  el.innerHTML = `<div class="card"><div class="row">
      <label class="ctl"><span>Segments k</span><input class="in mono w60" type="number" id="k" value="4" min="1" max="10"></label>
      <label class="ctl"><span>Tasks n</span><input class="in mono w60" type="number" id="n" value="6" min="1" max="24"></label>
      <span class="seg" id="md"><button data-m="eq">Equal stages</button><button data-m="var">Stage delays</button></span></div>
    <div class="row" style="margin-top:10px" id="pp"></div>
    <div class="row" style="margin-top:10px"><label class="ctl"><input type="checkbox" id="br"> Branch at task</label><input class="in mono w60" type="number" id="bt" value="3" min="1">
      <button class="btn sm" id="play">▶ Animate</button><button class="btn sm" id="all">Show all</button></div></div>
    <div class="card" style="overflow-x:auto"><div id="grid"></div></div><div id="stats"></div>`;
  const $ = s => el.querySelector(s);
  let mode = "eq";
  function params(){
    const k = U.clamp(parseInt($("#k").value, 10) || 1, 1, 10), n = U.clamp(parseInt($("#n").value, 10) || 1, 1, 24);
    let tp, tn, note;
    if (mode === "eq") { tp = parseFloat($("#tp")?.value) || 10; tn = parseFloat($("#tn")?.value) || k * tp; note = `t<sub>p</sub> = ${tp}, t<sub>n</sub> = ${tn}`; }
    else { const d = ($("#dl")?.value || "").split(/[ ,]+/).map(Number).filter(x => x > 0); const L = parseFloat($("#lt")?.value) || 0; const ds = d.length ? d : [10];
      tp = Math.max(...ds) + L; tn = ds.reduce((a, b) => a + b, 0); note = `t<sub>p</sub> = max(${ds.join(", ")}) + ${L} = ${tp}, t<sub>n</sub> = Σ delays = ${tn}`; }
    const br = $("#br").checked ? U.clamp(parseInt($("#bt").value, 10) || 1, 1, n) : 0;
    return { k, n, tp, tn, note, br };
  }
  function drawPP(){
    el.querySelectorAll("#md button").forEach(b => b.classList.toggle("on", b.dataset.m === mode));
    const k = parseInt($("#k").value, 10) || 4;
    $("#pp").innerHTML = mode === "eq" ? `<label class="ctl"><span>Clock t<sub>p</sub> (ns)</span><input class="in mono w80" id="tp" value="10"></label><label class="ctl"><span>Non-pipelined t<sub>n</sub> (ns)</span><input class="in mono w80" id="tn" value="${k * 10}"></label>`
      : `<label class="ctl"><span>Stage delays (ns)</span><input class="in mono w160" id="dl" value="${[20,30,40,35].slice(0, k).join(", ")}${k > 4 ? ", 25".repeat(k - 4) : ""}"></label><label class="ctl"><span>Latch delay</span><input class="in mono w60" id="lt" value="10"></label>`;
    $("#pp").querySelectorAll("input").forEach(i => i.addEventListener("input", draw));
  }
  function schedule(p){
    const start = []; let t = 1;
    for (let i = 1; i <= p.n; i++) { start[i] = t; t = (p.br && i === p.br) ? t + p.k : t + 1; }
    return { start, total: start[p.n] + p.k - 1 };
  }
  function draw(){
    const p = params(), { start, total } = schedule(p);
    if (cur > total) cur = total;
    const show = cur || total;
    const names = p.k === 4 ? ["FI", "DA", "FO", "EX"] : [...Array(p.k)].map((_, i) => "S" + (i + 1));
    let h = `<table class="tbl" style="width:auto;text-align:center"><tr><th>Segment</th>${[...Array(total)].map((_, c) => `<th class="c ${c + 1 === cur ? "" : ""}" style="${c + 1 === cur ? "background:var(--accent-soft)" : ""}">${c + 1}</th>`).join("")}</tr>`;
    for (let s = 0; s < p.k; s++) {
      h += `<tr><td><b>${names[s]}</b></td>`;
      for (let c = 1; c <= total; c++) {
        let task = 0; for (let i = 1; i <= p.n; i++) if (start[i] + s === c) task = i;
        const vis = c <= show, isBr = task && task === p.br;
        h += `<td class="mono c" style="min-width:30px;${task && vis ? `background:color-mix(in srgb,${isBr ? "var(--c1)" : "var(--c" + ((task - 1) % 7 + 1) + ")"} 22%,transparent);font-weight:700` : ""}">${task && vis ? task : ""}</td>`;
      }
      h += `</tr>`;
    }
    h += `</table>`;
    $("#grid").innerHTML = h + (p.br ? `<p class="hint">Task ${p.br} is a branch: the next fetch waits until it finishes the last segment (${p.k - 1} extra cycle${p.k > 2 ? "s" : ""}).</p>` : "");
    const ideal = p.k + p.n - 1, Tp = total * p.tp, Tn = p.n * p.tn, Sp = Tn / Tp;
    $("#stats").innerHTML = `<div class="card"><h3>Performance</h3><p class="muted" style="margin:0 0 8px">${p.note}</p><div class="tbl-wrap"><table class="tbl">
      <tr><th>Quantity</th><th>Formula</th><th>Value</th></tr>
      <tr><td>Clock cycles</td><td class="mono">k + n − 1${p.br ? " + branch penalty " + (p.k - 1) : ""}</td><td class="mono"><b>${total}</b>${p.br ? ` (ideal ${ideal})` : ""}</td></tr>
      <tr><td>Pipelined time</td><td class="mono">cycles × t<sub>p</sub></td><td class="mono"><b>${U.fmt(Tp)}</b> ns</td></tr>
      <tr><td>Non-pipelined time</td><td class="mono">n × t<sub>n</sub></td><td class="mono">${U.fmt(Tn)} ns</td></tr>
      <tr><td>Speedup S</td><td class="mono">n·t<sub>n</sub> / ((k + n − 1)·t<sub>p</sub>)</td><td class="mono"><b>${U.fmt(Sp, 3)}</b></td></tr>
      <tr><td>Max speedup (n → ∞)</td><td class="mono">t<sub>n</sub> / t<sub>p</sub></td><td class="mono">${U.fmt(p.tn / p.tp, 3)}${mode === "eq" && p.tn === p.k * p.tp ? " = k" : ""}</td></tr>
      <tr><td>Efficiency</td><td class="mono">n / (k + n − 1)</td><td class="mono">${U.fmt(p.n / total * 100, 1)}%</td></tr>
      <tr><td>Throughput</td><td class="mono">n / pipelined time</td><td class="mono">${U.fmt(p.n / Tp * 1000, 3)} tasks/µs</td></tr></table></div></div>`;
  }
  $("#md").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { mode = b.dataset.m; drawPP(); draw(); } });
  ["k","n","bt"].forEach(id => $("#" + id).addEventListener("input", () => { if (id === "k") drawPP(); draw(); }));
  $("#br").onchange = draw;
  $("#play").onclick = () => { clearInterval(timer); cur = 0; const go = () => { const p = params(), t = schedule(p).total; cur++; draw(); if (cur >= t) clearInterval(timer); }; go(); timer = setInterval(go, 550); };
  $("#all").onclick = () => { clearInterval(timer); cur = 0; draw(); };
  drawPP(); draw();
}});

/* ============================================================ hazards */
add({ id: "hazard", unit: 5, sheet: "5.5", title: "Data dependency detector (RAW, WAR, WAW)",
desc: "Write instructions with the destination first (ADD R0, R2, R1 means R0 ← R2 + R1). Every pair is checked for read-after-write, write-after-read and write-after-write.",
render(el){
  el.innerHTML = `<textarea class="in wfull" id="code" rows="5">I1: ADD R0, R2, R1
I2: SUB R4, R3, R0
I3: MUL R4, R5, R6</textarea>
    <div class="row" style="margin-top:8px;gap:6px">${[["Quiz Q5","ADD R0, R2, R1\nSUB R4, R3, R0\nMUL R4, R5, R6"],["WAR example","ADD X2, X1, X0\nSUB X0, X3, X4"],["WAW example","ADD X0, X1, X2\nSUB X0, X4, X5"],["Load-use","LOAD R1, 0(R2)\nADD R3, R1, R4\nSTORE R3, 0(R5)"]].map(([n, c]) => `<button class="btn sm" data-c="${U.esc(c)}">${n}</button>`).join("")}</div><div id="out"></div>`;
  const $ = s => el.querySelector(s);
  function draw(){
    const lines = $("#code").value.split("\n").map(l => l.replace(/^\s*I?\d+\s*:/i, "").trim()).filter(Boolean);
    const ins = lines.map((l, i) => { const m = l.match(/^(\w+)\s*(.*)$/); const op = m ? m[1].toUpperCase() : "?"; const regs = (m ? m[2] : "").match(/[A-Za-z]+\d+/g) || [];
      const isStore = /^(ST|STORE|SW|STA|SD)$/.test(op);
      return { i: i + 1, txt: l, op, dst: isStore ? null : regs[0] || null, src: isStore ? regs : regs.slice(1) }; });
    const rows = [];
    for (let a = 0; a < ins.length; a++) for (let b = a + 1; b < ins.length; b++) {
      const A = ins[a], B = ins[b], found = [];
      if (A.dst && B.src.includes(A.dst)) found.push(["RAW", `I${B.i} reads ${A.dst} after I${A.i} writes it (true dependency)`]);
      if (B.dst && A.src.includes(B.dst)) found.push(["WAR", `I${B.i} writes ${B.dst} that I${A.i} reads (anti-dependency)`]);
      if (A.dst && A.dst === B.dst) found.push(["WAW", `both write ${A.dst} (output dependency)`]);
      rows.push({ a: A.i, b: B.i, found });
    }
    $("#out").innerHTML = `<div class="card"><h3>Parsed</h3><table class="tbl"><tr><th>#</th><th>Instruction</th><th>Writes</th><th>Reads</th></tr>${ins.map(x => `<tr><td>I${x.i}</td><td class="mono">${U.esc(x.txt)}</td><td class="mono">${x.dst || "memory"}</td><td class="mono">${x.src.join(", ") || "–"}</td></tr>`).join("")}</table></div>
      <div class="card"><h3>Pairs</h3><table class="tbl"><tr><th>Pair</th><th>Dependency</th><th>Explanation</th></tr>${rows.map(r => `<tr class="${r.found.length ? "" : ""}"><td>I${r.a} → I${r.b}</td><td>${r.found.length ? r.found.map(f => `<span class="pill ${f[0] === "RAW" ? "bad" : "star"}">${f[0]}</span>`).join(" ") : `<span class="muted">none</span>`}</td><td>${r.found.map(f => f[1]).join("; ") || ""}</td></tr>`).join("")}</table>
      <p class="hint">In a simple in-order pipeline only RAW causes stalls; fix with operand forwarding (bypassing) or by stalling. WAR and WAW matter when instructions can finish out of order.</p></div>`;
  }
  $("#code").addEventListener("input", draw);
  el.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { $("#code").value = b.dataset.c; draw(); });
  draw();
}});

/* ============================================================ Booth / add-shift */
add({ id: "booth", unit: 5, sheet: "5.7", title: "Booth's algorithm & shift-add multiplication",
desc: "Step through the hardware algorithm one row at a time. Booth works on signed 2's complement numbers with AC, QR and the extra flip-flop Qn+1. The signed-magnitude version uses E, A, Q and multiplies magnitudes.",
render(el){
  let mode = "booth", rows = [], k = 0;
  el.innerHTML = `<div class="card"><div class="row"><span class="seg" id="md"><button data-m="booth">Booth (2's complement)</button><button data-m="sm">Shift-add (sign-magnitude)</button></span>
    <label class="ctl"><span>Bits n</span><input class="in mono w60" type="number" id="n" value="5" min="3" max="8"></label>
    <label class="ctl"><span>Multiplicand</span><input class="in mono w60" id="br" value="-9"></label>
    <label class="ctl"><span>Multiplier</span><input class="in mono w60" id="qr" value="-13"></label></div>
    <div class="row" style="margin-top:10px"><button class="btn sm" id="pv">← Back</button><button class="btn sm primary" id="nx">Next step →</button><button class="btn sm" id="all">Show all</button><span class="muted" id="info"></span></div></div>
    <div class="card" style="overflow-x:auto"><div id="tbl"></div></div><div id="sum"></div>`;
  const $ = s => el.querySelector(s);
  function build(){
    el.querySelectorAll("#md button").forEach(b => b.classList.toggle("on", b.dataset.m === mode));
    const n = U.clamp(parseInt($("#n").value, 10) || 5, 3, 8), M = parseInt($("#br").value, 10), Q = parseInt($("#qr").value, 10);
    const lim = mode === "booth" ? [-(2 ** (n - 1)), 2 ** (n - 1) - 1] : [-(2 ** n - 1), 2 ** n - 1];
    if (isNaN(M) || isNaN(Q) || M < lim[0] || M > lim[1] || Q < lim[0] || Q > lim[1]) { rows = null; $("#tbl").innerHTML = `<p class="nomsg">For ${n} bits, values must be in ${lim[0]} … ${lim[1]}${mode === "booth" ? "" : " (magnitude ≤ " + lim[1] + ")"}.</p>`; $("#sum").innerHTML = ""; return; }
    rows = []; const B = n => U.bin(n, 0);
    if (mode === "booth") {
      const BR = U.mask(M, n), BRc = U.mask(-M, n);
      let AC = 0, QR = U.mask(Q, n), q1 = 0, adds = 0, subs = 0;
      rows.push({ c: "Initial", AC, QR, q1, sc: n, note: `BR = ${U.bin(BR, n)}, BR' + 1 = ${U.bin(BRc, n)}` });
      for (let sc = n; sc > 0; sc--) {
        const qn = QR & 1;
        if (qn === 1 && q1 === 0) { AC = U.mask(AC + BRc, n); subs++; rows.push({ c: `Qn Qn+1 = 10: Subtract BR`, AC, QR, q1, sc, op: 1 }); }
        else if (qn === 0 && q1 === 1) { AC = U.mask(AC + BR, n); adds++; rows.push({ c: `Qn Qn+1 = 01: Add BR`, AC, QR, q1, sc, op: 1 }); }
        else rows.push({ c: `Qn Qn+1 = ${qn}${q1}: no arithmetic`, AC, QR, q1, sc, skip: 1 });
        q1 = QR & 1; QR = (QR >> 1) | ((AC & 1) << (n - 1)); AC = (AC >> 1) | (AC & (1 << (n - 1)));
        rows.push({ c: "ashr (AC, QR, Qn+1)", AC, QR, q1, sc: sc - 1 });
      }
      const prod = U.toSigned(AC * 2 ** n + QR, 2 * n);
      rows.result = `Product = AC QR = ${U.bin(AC, n)} ${U.bin(QR, n)} = <b>${prod}</b> (check: ${M} × ${Q} = ${M * Q})`;
      rows.count = `${adds} addition${adds === 1 ? "" : "s"} + ${subs} subtraction${subs === 1 ? "" : "s"} = ${adds + subs} arithmetic operations`;
      rows.cols = ["AC", "QR", "Qn+1", "SC"];
    } else {
      const Bm = Math.abs(M); let A = 0, E = 0, Qm = Math.abs(Q), adds = 0;
      rows.push({ c: "Initial", E, A, Q: Qm, sc: n, note: `B = ${U.bin(Bm, n)}, sign = ${M < 0 ? 1 : 0} ⊕ ${Q < 0 ? 1 : 0} = ${(M < 0) !== (Q < 0) ? 1 : 0}` });
      for (let sc = n; sc > 0; sc--) {
        if (Qm & 1) { const s = A + Bm; E = s >> n; A = s & (2 ** n - 1); adds++; rows.push({ c: "Qn = 1: EA ← A + B", E, A, Q: Qm, sc, op: 1 }); }
        else rows.push({ c: "Qn = 0: no addition", E, A, Q: Qm, sc, skip: 1 });
        Qm = (Qm >> 1) | ((A & 1) << (n - 1)); A = (A >> 1) | (E << (n - 1)); E = 0;
        rows.push({ c: "shr EAQ", E, A, Q: Qm, sc: sc - 1 });
      }
      const mag = A * 2 ** n + Qm, sg = (M < 0) !== (Q < 0) && mag ? -1 : 1;
      rows.result = `Product magnitude = A Q = ${U.bin(A, n)} ${U.bin(Qm, n)} = ${mag}, sign ${sg < 0 ? "−" : "+"} → <b>${sg * mag}</b> (check: ${M} × ${Q} = ${M * Q})`;
      rows.count = `${adds} addition${adds === 1 ? "" : "s"}`;
      rows.cols = ["E", "A", "Q", "SC"];
    }
    k = rows.length - 1; draw();
  }
  function draw(){
    if (!rows) return;
    const n = U.clamp(parseInt($("#n").value, 10) || 5, 3, 8);
    const val = (r, c) => c === "AC" ? U.bin(r.AC, n) : c === "QR" ? U.bin(r.QR, n) : c === "Qn+1" ? r.q1 : c === "E" ? r.E : c === "A" ? U.bin(r.A, n) : c === "Q" ? U.bin(r.Q, n) : r.sc;
    $("#tbl").innerHTML = `<table class="tbl"><tr><th>Step</th>${rows.cols.map(c => `<th class="mono">${c}</th>`).join("")}</tr>${rows.slice(0, k + 1).map((r, i) => `<tr class="${i === k ? "hi" : ""}"><td style="${r.skip ? "color:var(--ink-3)" : r.op ? "font-weight:600" : ""}">${r.c}${r.note ? `<br><small class="muted">${r.note}</small>` : ""}</td>${rows.cols.map(c => `<td class="mono">${val(r, c)}</td>`).join("")}</tr>`).join("")}</table>`;
    $("#info").textContent = `row ${k + 1} / ${rows.length}`;
    $("#sum").innerHTML = k === rows.length - 1 ? `<div class="card"><h3>Result</h3><p style="margin:0">${rows.result}</p><p class="muted" style="margin:6px 0 0">${rows.count}</p></div>` : "";
  }
  $("#md").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { mode = b.dataset.m; if (mode === "sm") { $("#br").value = "23"; $("#qr").value = "19"; } else { $("#br").value = "-9"; $("#qr").value = "-13"; } build(); } });
  ["n","br","qr"].forEach(id => $("#" + id).addEventListener("input", build));
  $("#pv").onclick = () => { k = Math.max(0, k - 1); draw(); };
  $("#nx").onclick = () => { if (rows) { k = Math.min(rows.length - 1, k + 1); draw(); } };
  $("#all").onclick = () => { if (rows) { k = rows.length - 1; draw(); } };
  build(); k = 0; draw();
}});
})();
