/* CAO Lab — numerical generators, Units 4–7 */
(function(){
"use strict";
const { u: U } = LAB;
const R = U.rnd, P = U.pick, B = U.bin, H = U.hex, fm = U.fmt;
const add = o => LAB.nums.push(o);
const g = s => `<span class="given">${s}</span>`;
const f = s => `<span class="f">${s}</span>`;
const ol = items => `<ol>${items.map(i => `<li>${i}</li>`).join("")}</ol>`;
const pow2 = n => n >= 2 ** 20 ? n / 2 ** 20 + "M" : n >= 1024 ? n / 1024 + "K" : String(n);

/* ============================================================ UNIT 4 */
add({ id: "n-cw", unit: 4, sheet: "4.1", title: "14-bit control word", gen(){
  const OPR = LAB.OPR; const o = R(0, OPR.length - 1), nm = OPR[o][1], usesB = /ADD|SUB|AND|OR|XOR/.test(nm);
  const d = R(1, 7), a = R(1, 7), b = usesB ? R(1, 7) : 0;
  const ex = { TSFA: `R${a}`, INCA: `R${a} + 1`, ADD: `R${a} + R${b}`, SUB: `R${a} − R${b}`, DECA: `R${a} − 1`, AND: `R${a} ∧ R${b}`, OR: `R${a} ∨ R${b}`, XOR: `R${a} ⊕ R${b}`, COMA: `R${a}'`, SHRA: `shr R${a}`, SHLA: `shl R${a}` }[nm];
  const cw = B(a, 3) + B(b, 3) + B(d, 3) + OPR[o][0];
  return { q: `Give the 14-bit control word (SELA SELB SELD OPR) for the micro-operation ${g(`R${d} ← ${ex}`)}. OPR codes: ${OPR.map(x => x[1] + " " + x[0]).join(", ")}. Unused SELB = 000.`,
    fields: [{ label: "Control word (14 bits)", ans: cw, type: "bin", width: 14 }],
    steps: ol([`SELA = R${a} = ${f(B(a, 3))}`, `SELB = ${usesB ? "R" + b + " = " : "unused = "}${f(B(b, 3))}`, `SELD = R${d} = ${f(B(d, 3))}`, `OPR = ${nm} = ${f(OPR[o][0])}`, `Control word: ${f(cw.slice(0, 3) + " " + cw.slice(3, 6) + " " + cw.slice(6, 9) + " " + cw.slice(9))}`]) };
}});

add({ id: "n-rpn", unit: 4, sheet: "4.2", title: "Reverse Polish notation and stack evaluation", gen(){
  const n = () => R(2, 9), ops = ["+", "−", "×"];
  const forms = [
    () => `(${n()} ${P(ops)} ${n()}) ${P(ops)} (${n()} ${P(ops)} ${n()})`,
    () => `${n()} ${P(ops)} ${n()} × ${n()}`,
    () => `(${n()} + ${n()}) × ${n()} − ${n()}`,
    () => `${n()} × (${n()} + ${n()} × ${n()})`,
    () => `(${n()} × ${n()} + ${n()}) × (${n()} − ${n()})`
  ];
  const ex = P(forms)(), src = ex.replace(/×/g, "*").replace(/−/g, "-");
  const { rpn } = U.toRPN(src);
  const st = [], tr = []; rpn.forEach(t => { if (/\d/.test(t)) st.push(+t); else { const b = st.pop(), a = st.pop(); st.push(t === "+" ? a + b : t === "-" ? a - b : a * b); } tr.push(`${t}: [${st.join(", ")}]`); });
  const ans = rpn.join(" ").replace(/\*/g, "×").replace(/-/g, "−");
  const norm = s => s.replace(/\s+/g, "").replace(/[x×*]/g, "*").replace(/[−–]/g, "-");
  return { q: `Convert ${g(ex)} to reverse Polish (postfix) notation, then evaluate it on a stack. (Separate tokens with spaces; × or * both fine.)`,
    fields: [{ label: "RPN", ans, type: "text", check: s => norm(s) === norm(ans) }, { label: "Value", ans: st[0], type: "int" }, { label: "Max stack depth", ans: (() => { let d = 0, m = 0; rpn.forEach(t => { d += /\d/.test(t) ? 1 : -1; m = Math.max(m, d); }); return m; })(), type: "int" }],
    steps: ol([`Operators wait on a stack; higher precedence (× before + −) leaves first; brackets flush at ')'.`, `RPN: ${f(ans)}`, `Stack trace: ${tr.map(f).join(" ")}`, `Result = ${f(st[0])}`]) };
}});

add({ id: "n-ea", unit: 4, sheet: "4.4", title: "Effective address & operand for an addressing mode", gen(){
  const pc = R(20, 80) * 10, af = R(30, 90) * 10, r1 = R(30, 90) * 10, xr = R(5, 30) * 10;
  const mem = {}; const put = a => { if (!(a in mem)) mem[a] = R(10, 99) * 10 + R(0, 9) * 0; };
  const modes = [
    ["Direct", () => af, "EA = address field"], ["Indirect", () => mem[af], "EA = M[address field]"], ["Relative", () => pc + 2 + af, "EA = PC + address (PC after fetching both words)"],
    ["Indexed", () => xr + af, "EA = XR + address field"], ["Register indirect", () => r1, "EA = R1"], ["Autodecrement", () => r1 - 1, "R1 ← R1 − 1, then EA = R1"]
  ];
  const [name, fn, rule] = P(modes);
  put(af); mem[af] = mem[af] || R(10, 99) * 10;
  if (name === "Indirect") { mem[af] = R(30, 99) * 10; }
  const ea = fn(); put(ea); if (name === "Indirect") put(mem[af]);
  const opd = mem[ea];
  [399, 702, 450].forEach(a => put(a));
  const list = Object.keys(mem).map(Number).sort((a, b) => a - b).map(a => `${a}: ${mem[a]}`).join(", ");
  return { q: `A two-word instruction "Load to AC" is at address ${g(pc)} (opcode/mode at ${pc}, address field at ${pc + 1} = ${g(af)}). R1 = ${g(r1)}, XR = ${g(xr)}. Memory: ${g(list)}. For ${g(name)} addressing, find the effective address and the value loaded into AC.`,
    fields: [{ label: "Effective address", ans: ea, type: "int" }, { label: "AC gets", ans: opd, type: "int" }],
    steps: ol([`${name}: ${rule}`, `EA = ${f(ea)}`, `AC ← M[${ea}] = ${f(opd)}`]) };
}});

add({ id: "n-pcrel", unit: 4, sheet: "4.4", title: "PC-relative branch target", gen(){
  const at = R(1000, 60000), words = P([1, 2, 2, 3]), off = P([-1, 1]) * R(4, 40);
  return { q: `A ${g(words + "-word")} JMP instruction starts at address ${g(at)}. Its address field holds ${g(off)} and uses PC-relative addressing. What is the effective address of the jump?`,
    fields: [{ label: "Effective address", ans: at + words + off, type: "int" }],
    steps: ol([`After fetching ${words} word${words > 1 ? "s" : ""}, PC = ${at} + ${words} = ${f(at + words)}`, `EA = PC + offset = ${at + words} + (${off}) = ${f(at + words + off)}`]) };
}});

add({ id: "n-flags", unit: 4, sheet: "4.6", title: "Status bits after an 8-bit operation", gen(){
  const op = P(["ADD", "SUB", "XOR", "AND", "OR", "ADD", "SUB"]);
  let A = R(0, 255), Bv = op === "XOR" && Math.random() < .35 ? A : R(0, 255);
  let x = A, y = Bv, cin = 0, F, C = 0, V = 0, c7 = 0, logic = /XOR|AND|OR/.test(op);
  if (op === "SUB") { y = (~Bv) & 255; cin = 1; }
  if (logic) F = op === "XOR" ? A ^ Bv : op === "AND" ? A & Bv : A | Bv;
  else { c7 = ((x & 127) + (y & 127) + cin) >> 7; const s = x + y + cin; F = s & 255; C = s >> 8; V = c7 ^ C; }
  const S = F >> 7, Z = F === 0 ? 1 : 0;
  return { q: `An 8-bit ALU computes ${g(`${H(A, 2)} ${op === "ADD" ? "+" : op === "SUB" ? "−" : op} ${H(Bv, 2)}`)} (hex)${op === "SUB" ? " as A + B' + 1" : ""}. Give the result and the status bits C, S, Z, V.`,
    fields: [{ label: "Result (hex)", ans: H(F, 2), type: "hex" }, { label: "C", ans: C, type: "int" }, { label: "S", ans: S, type: "int" }, { label: "Z", ans: Z, type: "int" }, { label: "V", ans: V, type: "int" }],
    steps: ol([`A = ${B(A, 8)}, ${op === "SUB" ? "B' = " + B(y, 8) + ", Cin = 1" : "B = " + B(Bv, 8)}`, `F = ${f(B(F, 8))} = ${H(F, 2)}`, logic ? `Logic op: C = 0, V = 0` : `Carry into bit 7 = ${c7}, carry out C = ${f(C)}, V = ${c7} ⊕ ${C} = ${f(V)}`, `S = F<sub>7</sub> = ${f(S)}, Z = ${f(Z)}`]) };
}});

/* ============================================================ UNIT 5 */
add({ id: "n-pipe", unit: 5, sheet: "5.1", title: "Pipeline cycles, time and speedup", gen(){
  const k = R(3, 8), n = P([8, 10, 20, 50, 100, 200]), tp = P([5, 10, 15, 20, 25]), tn = P([k * tp, k * tp + R(1, 5) * 5]);
  const cyc = k + n - 1, Tp = cyc * tp, S = n * tn / Tp;
  return { q: `A ${g(k + "-segment")} pipeline has a clock of ${g(tp + " ns")}. A non-pipelined unit takes ${g(tn + " ns")} per task. For ${g(n)} tasks, find the clock cycles, pipelined time, speedup, and maximum speedup.`,
    fields: [{ label: "Clock cycles", ans: cyc, type: "int" }, { label: "Pipelined time", ans: Tp, type: "num", unit: "ns" }, { label: "Speedup", ans: S, type: "num", tol: .01 }, { label: "Max speedup", ans: tn / tp, type: "num", tol: .01 }],
    steps: ol([`Cycles = k + n − 1 = ${k} + ${n} − 1 = ${f(cyc)}`, `Time = ${cyc} × ${tp} = ${f(Tp + " ns")}`, `S = n·t<sub>n</sub> / ((k+n−1)·t<sub>p</sub>) = ${n * tn} / ${Tp} = ${f(fm(S, 3))}`, `S<sub>max</sub> = t<sub>n</sub>/t<sub>p</sub> = ${f(fm(tn / tp, 3))}`]) };
}});

add({ id: "n-pipe-st", unit: 5, sheet: "5.1", title: "Unequal stage delays with latch delay", gen(){
  const k = R(3, 5), d = [...Array(k)].map(() => R(4, 40) * 5), L = P([0, 5, 10, 20]), n = P([50, 100, 200, 1000]);
  const tp = Math.max(...d) + L, tn = d.reduce((a, b) => a + b, 0), T = (k + n - 1) * tp;
  return { q: `A ${k}-stage pipeline has stage delays ${g(d.join(", ") + " ns")} and a latch (interface register) delay of ${g(L + " ns")}. Find the clock period, the time to run ${g(n)} instructions, and the speedup over a non-pipelined unit (no latch) for a very large number of instructions.`,
    fields: [{ label: "Clock period", ans: tp, type: "num", unit: "ns" }, { label: `Time for ${n}`, ans: T, type: "num", unit: "ns" }, { label: "Speedup (n → ∞)", ans: tn / tp, type: "num", tol: .01 }],
    steps: ol([`t<sub>p</sub> = slowest stage + latch = ${Math.max(...d)} + ${L} = ${f(tp)}`, `Time = (k + n − 1)·t<sub>p</sub> = ${k + n - 1} × ${tp} = ${f(T)}`, `Non-pipelined per task = Σ delays = ${tn}; speedup → ${tn}/${tp} = ${f(fm(tn / tp, 3))}`]) };
}});

add({ id: "n-pipe-m", unit: 5, sheet: "5.3", title: "Multiply-add pipeline (Mano 9-5 style)", gen(){
  const rd = R(6, 10) * 5, mul = R(7, 12) * 5, tr = P([5, 10]), ad = R(2, 5) * 5;
  const tp = Math.max(rd, mul, ad) + tr, tn = rd + mul + ad;
  const s10 = 10 * tn / ((3 + 10 - 1) * tp), s100 = 100 * tn / ((3 + 100 - 1) * tp);
  return { q: `A 3-segment pipeline (R1,R2 → multiplier → R3,R4 → adder → R5) has: ${g(rd + " ns")} to read operands into R1 and R2, ${g(mul + " ns")} through the multiplier, ${g(tr + " ns")} to transfer into a register, ${g(ad + " ns")} through the adder. Find the minimum clock, the non-pipelined time per task, and the speedups.`,
    fields: [{ label: "Min clock cycle", ans: tp, type: "num", unit: "ns" }, { label: "Non-pipelined time", ans: tn, type: "num", unit: "ns" }, { label: "Speedup, 10 tasks", ans: s10, type: "num", tol: .01 }, { label: "Speedup, 100 tasks", ans: s100, type: "num", tol: .01 }, { label: "Max speedup", ans: tn / tp, type: "num", tol: .01 }],
    steps: ol([`Clock = longest segment + transfer = max(${rd}, ${mul}, ${ad}) + ${tr} = ${f(tp)}`, `Non-pipelined (no R3/R4): ${rd} + ${mul} + ${ad} = ${f(tn)}`, `S(10) = 10·${tn} / (12·${tp}) = ${f(fm(s10, 3))}; S(100) = 100·${tn} / (102·${tp}) = ${f(fm(s100, 3))}`, `S<sub>max</sub> = ${tn}/${tp} = ${f(fm(tn / tp, 3))}`]) };
}});

add({ id: "n-hazard", unit: 5, sheet: "5.5", title: "Identify data hazards", gen(){
  const r = U.shuffle(["R0","R1","R2","R3","R4","R5","R6","R7"]);
  const kind = () => P(["RAW", "WAR", "WAW", "none"]);
  const k1 = kind(), k2 = kind();
  const I1 = [r[0], r[1], r[2]];
  let I2; if (k1 === "RAW") I2 = [r[3], r[4], r[0]]; else if (k1 === "WAR") I2 = [r[1], r[4], r[5]]; else if (k1 === "WAW") I2 = [r[0], r[4], r[5]]; else I2 = [r[3], r[4], r[5]];
  let I3; const used = new Set([...I1, ...I2]); const free = r.filter(x => !used.has(x)); const fr = () => free.length ? free.shift() : "R9";
  if (k2 === "RAW") I3 = [fr(), I2[0], fr()]; else if (k2 === "WAR") I3 = [I2[1], fr(), fr()]; else if (k2 === "WAW") I3 = [I2[0], fr(), fr()]; else I3 = [fr(), fr(), fr()];
  const ops = ["ADD", "SUB", "MUL"]; const lines = [I1, I2, I3].map((x, i) => `I${i + 1}: ${ops[i]} ${x.join(", ")}`);
  const detect = (A, Bq) => { const t = []; if (Bq.slice(1).includes(A[0])) t.push("RAW"); if (A.slice(1).includes(Bq[0])) t.push("WAR"); if (A[0] === Bq[0]) t.push("WAW"); return t; };
  const a1 = detect(I1, I2), a2 = detect(I2, I3);
  const chk = want => s => { const got = (s.toUpperCase().match(/RAW|WAR|WAW/g) || []); if (!want.length) return /none|no|nil|-/i.test(s) || s.trim() === ""; return got.length === want.length && want.every(w => got.includes(w)); };
  return { q: `Destination is the first operand. Identify the data dependency between I1 & I2 and between I2 & I3 (RAW, WAR, WAW or none):<br>${g(lines.join("<br>"))}`,
    fields: [{ label: "I1 & I2", ans: a1.join(" + ") || "none", type: "text", check: chk(a1) }, { label: "I2 & I3", ans: a2.join(" + ") || "none", type: "text", check: chk(a2) }],
    steps: ol([`I1 writes ${I1[0]}, reads ${I1.slice(1).join(", ")}; I2 writes ${I2[0]}, reads ${I2.slice(1).join(", ")}; I3 writes ${I3[0]}, reads ${I3.slice(1).join(", ")}`, `RAW: later reads what earlier writes. WAR: later writes what earlier reads. WAW: both write the same register.`, `I1 & I2: ${f(a1.join(" + ") || "none")}; I2 & I3: ${f(a2.join(" + ") || "none")}`]) };
}});

add({ id: "n-booth-c", unit: 5, sheet: "5.7", title: "Booth: count additions and subtractions", gen(){
  const m = R(1, 0xFFFF), bits = B(m, 16);
  let adds = 0, subs = 0, prev = 0; const pairs = [];
  for (let i = 0; i < 16; i++) { const q = (m >> i) & 1; if (q === 1 && prev === 0) subs++; if (q === 0 && prev === 1) adds++; pairs.push(`${q}${prev}`); prev = q; }
  return { q: `A 16-bit multiplier ${g(U.group(bits))} is used in Booth's algorithm (Q<sub>n+1</sub> starts at 0). How many subtractions, additions, and total arithmetic operations happen?`,
    fields: [{ label: "Subtractions", ans: subs, type: "int" }, { label: "Additions", ans: adds, type: "int" }, { label: "Total add/sub", ans: adds + subs, type: "int" }],
    steps: ol([`Scan from the LSB with a 0 appended on the right. Q<sub>n</sub>Q<sub>n+1</sub> = 10 → subtract, 01 → add.`, `Pairs (LSB first): ${f(pairs.join(" "))}`, `10 appears ${subs}×, 01 appears ${adds}× → total ${f(adds + subs)} (= number of bit changes in the multiplier with a 0 appended)`]) };
}});

add({ id: "n-booth-p", unit: 5, sheet: "5.7", title: "Booth multiplication result", gen(){
  const n = 5, M = R(-15, 15) || 7, Q = R(-15, 15) || -6;
  const BR = U.mask(M, n), BRc = U.mask(-M, n); let AC = 0, QR = U.mask(Q, n), q1 = 0, rows = [];
  for (let sc = n; sc > 0; sc--) { const qn = QR & 1; let opn = "shift";
    if (qn === 1 && q1 === 0) { AC = U.mask(AC + BRc, n); opn = "subtract BR"; } else if (qn === 0 && q1 === 1) { AC = U.mask(AC + BR, n); opn = "add BR"; }
    q1 = QR & 1; QR = (QR >> 1) | ((AC & 1) << (n - 1)); AC = (AC >> 1) | (AC & (1 << (n - 1))); rows.push(`${opn}, ashr → AC ${B(AC, n)} QR ${B(QR, n)} Q<sub>n+1</sub> ${q1}`); }
  return { q: `Multiply ${g(M)} (multiplicand, BR) by ${g(Q)} (multiplier, QR) with Booth's algorithm using ${n}-bit registers. Give the final AC and QR, and the product in decimal.`,
    fields: [{ label: "AC (5 bits)", ans: B(AC, n), type: "bin" }, { label: "QR (5 bits)", ans: B(QR, n), type: "bin" }, { label: "Product", ans: M * Q, type: "int" }],
    steps: ol([`BR = ${B(BR, n)}, BR' + 1 = ${B(BRc, n)}, QR = ${B(U.mask(Q, n), n)}, AC = 00000, Q<sub>n+1</sub> = 0`, ...rows, `AC QR = ${f(B(AC, n) + " " + B(QR, n))} = ${f(M * Q)}`]) };
}});

/* ============================================================ UNIT 6 */
add({ id: "n-amat", unit: 6, sheet: "6.3", title: "Average memory access time", gen(){
  const tc = P([10, 20, 40, 50, 100]), tm = tc * P([5, 8, 10, 12, 20]), h = P([.8, .85, .9, .92, .95, .98]);
  const te = h * tc + (1 - h) * (tc + tm), te2 = h * tc + (1 - h) * tm;
  return { q: `Cache access time = ${g(tc + " ns")}, main memory = ${g(tm + " ns")}, hit ratio = ${g(h)}. Find the average access time if a miss first checks the cache and then goes to memory (hierarchical), and if cache and memory are searched in parallel.`,
    fields: [{ label: "Hierarchical (miss = Tc + Tm)", ans: te, type: "num", unit: "ns", tol: .05 }, { label: "Parallel (miss = Tm)", ans: te2, type: "num", unit: "ns", tol: .05 }],
    steps: ol([`T = h·T<sub>c</sub> + (1 − h)(T<sub>c</sub> + T<sub>m</sub>) = ${h}×${tc} + ${fm(1 - h)}×${tc + tm} = ${f(fm(te, 3))} ns`, `Parallel: T = h·T<sub>c</sub> + (1 − h)·T<sub>m</sub> = ${f(fm(te2, 3))} ns`, `The slide example (Tc 0.4, Tm 1.2, h 0.85) uses the first form: 0.58.`]) };
}});

add({ id: "n-rw", unit: 6, sheet: "6.3", title: "Read/write access time with write-through", gen(){
  const tc = P([50, 100, 200]), tm = tc * P([5, 10]), rd = P([.7, .75, .8, .85]), h = P([.8, .9, .95]);
  const tr = h * tc + (1 - h) * (tc + tm), tall = rd * tr + (1 - rd) * tm, hall = rd * h;
  return { q: `Cache ${g(tc + " ns")}, main memory ${g(tm + " ns")}. ${g(rd * 100 + "%")} of requests are reads, the rest writes. Read hit ratio = ${g(h)}. Write-through is used (every write goes to memory). Find (a) the average read access time, (b) the average time over reads and writes, (c) the hit ratio counting writes.`,
    fields: [{ label: "(a) Read only", ans: tr, type: "num", unit: "ns", tol: .1 }, { label: "(b) Reads + writes", ans: tall, type: "num", unit: "ns", tol: .1 }, { label: "(c) Overall hit ratio", ans: hall, type: "num", tol: .001 }],
    steps: ol([`(a) ${h}×${tc} + ${fm(1 - h)}×(${tc} + ${tm}) = ${f(fm(tr, 3))} ns`, `(b) writes take T<sub>m</sub> = ${tm}: ${rd}×${fm(tr, 3)} + ${fm(1 - rd)}×${tm} = ${f(fm(tall, 3))} ns`, `(c) only read hits count: ${rd} × ${h} = ${f(fm(hall, 4))}`]) };
}});

add({ id: "n-direct", unit: 6, sheet: "6.4", title: "Direct-mapped cache address fields", gen(){
  const ab = R(14, 20), wb = P([8, 12, 16, 32]), cw = 2 ** R(8, 12), bs = P([1, 2, 4, 8, 16]);
  const idx = Math.log2(cw), word = Math.log2(bs), blk = idx - word, tag = ab - idx;
  return { q: `Main memory is ${g(pow2(2 ** ab) + " × " + wb)} and the cache holds ${g(pow2(cw) + " words")}, direct mapped with blocks of ${g(bs + " word" + (bs > 1 ? "s" : ""))}. Find the tag, index, block and word field sizes (Mano format), the bits in each cache word including a valid bit, and the number of blocks in the cache.`,
    fields: [{ label: "Tag bits", ans: tag, type: "int" }, { label: "Index bits", ans: idx, type: "int" }, { label: "Block bits", ans: blk, type: "int" }, { label: "Word bits", ans: word, type: "int" }, { label: "Bits per cache word (with valid)", ans: 1 + tag + wb, type: "int" }, { label: "Blocks in cache", ans: cw / bs, type: "int" }],
    steps: ol([`Address = log₂(${pow2(2 ** ab)}) = ${ab} bits`, `Index = log₂(${cw}) = ${f(idx)} (= block ${blk} + word ${word})`, `Tag = ${ab} − ${idx} = ${f(tag)}`, `Cache word = valid 1 + tag ${tag} + data ${wb} = ${f(1 + tag + wb)}`, `Blocks = ${cw}/${bs} = ${f(cw / bs)}`]) };
}});

add({ id: "n-setassoc", unit: 6, sheet: "6.5", title: "Set-associative cache fields and size", gen(){
  const ab = R(15, 20), wb = P([16, 32]), k = P([2, 4]), cw = 2 ** R(10, 13), bs = P([2, 4, 8]);
  const idx = Math.log2(cw / k), word = Math.log2(bs), blk = idx - word, tag = ab - idx, ent = k * (tag + wb);
  return { q: `A ${g(k + "-way")} set-associative cache holds ${g(cw + " words")} in blocks of ${g(bs + " words")}. Main memory is ${g(pow2(2 ** ab) + " × " + wb)}. Using Mano's method, find the tag, index, block and word fields, bits per indexed cache entry, and the cache size in bits.`,
    fields: [{ label: "Tag bits", ans: tag, type: "int" }, { label: "Index bits", ans: idx, type: "int" }, { label: "Block (set) bits", ans: blk, type: "int" }, { label: "Word bits", ans: word, type: "int" }, { label: "Bits per entry", ans: ent, type: "int" }, { label: "Cache size (bits)", ans: (cw / k) * ent, type: "int" }],
    steps: ol([`Address bits = ${ab}`, `Words per way = ${cw}/${k} = ${cw / k} → index = ${f(idx)} bits (block ${blk} + word ${word})`, `Tag = ${ab} − ${idx} = ${f(tag)}`, `Each index holds ${k} × (tag + data) = ${k} × (${tag} + ${wb}) = ${f(ent)} bits`, `Size = ${cw / k} × ${ent} = ${f((cw / k) * ent)} bits`]) };
}});

add({ id: "n-chips", unit: 6, sheet: "6.2", title: "Memory chips, address lines and decoder", gen(){
  const [cw, cb] = P([[128, 8], [256, 8], [512, 8], [1024, 8], [1024, 1], [256, 4], [2048, 8]]);
  const cap = P([2048, 4096, 8192, 16384]), wide = 8;
  const perRow = wide / cb, rows = cap / cw, chips = rows * perRow, lines = Math.log2(cap), common = Math.log2(cw), dec = lines - common;
  return { q: `How many ${g(cw + " × " + cb)} RAM chips are needed for ${g(pow2(cap) + " bytes")} of memory? How many address lines are needed, how many go to every chip, and how many must be decoded for chip select?`,
    fields: [{ label: "Number of chips", ans: chips, type: "int" }, { label: "Address lines", ans: lines, type: "int" }, { label: "Common to all chips", ans: common, type: "int" }, { label: "Decoded for chip select", ans: dec, type: "int" }],
    steps: ol([`Chips = (${cap} × 8) / (${cw} × ${cb}) = ${f(chips)}${perRow > 1 ? ` (${perRow} chips side by side make one byte-wide row, ${rows} rows)` : ""}`, `${pow2(cap)} locations → log₂${cap} = ${f(lines)} lines`, `Each chip has ${cw} words → ${f(common)} common lines`, `Remaining ${f(dec)} lines go to a ${dec}-to-${2 ** dec} decoder (one output per row)`]) };
}});

add({ id: "n-map", unit: 6, sheet: "6.2", title: "Memory address map (RAM + ROM)", gen(){
  const rc = P([128, 256, 512]), oc = P([512, 1024]), ram = P([1024, 2048]), rom = P([2048, 4096]);
  const rb = Math.log2(ram), ob = Math.log2(rom);
  const romStart = 0x4000, romEnd = romStart + rom - 1, ramEnd = ram - 1;
  return { q: `A computer uses RAM chips of ${g(rc + " × 8")} and ROM chips of ${g(oc + " × 8")}. It needs ${g(pow2(ram) + " bytes")} of RAM and ${g(pow2(rom) + " bytes")} of ROM. The address bus is 16 bits; the two highest bits are ${g("00")} for RAM and ${g("01")} for ROM, and RAM/ROM sit at the bottom of their regions. Find the chip counts and address ranges (hex).`,
    fields: [{ label: "RAM chips", ans: ram / rc, type: "int" }, { label: "ROM chips", ans: rom / oc, type: "int" }, { label: "RAM last address", ans: H(ramEnd, 4), type: "hex" }, { label: "ROM first address", ans: H(romStart, 4), type: "hex" }, { label: "ROM last address", ans: H(romEnd, 4), type: "hex" }],
    steps: ol([`RAM chips = ${ram}/${rc} = ${f(ram / rc)}; ROM chips = ${rom}/${oc} = ${f(rom / oc)}`, `RAM: 00 in bits 15–14, ${rb} address bits → 0000 to ${f(H(ramEnd, 4))}`, `ROM: 01 in bits 15–14 → starts at ${f("4000")}; ${ob} bits → ${f(H(romStart, 4) + " – " + H(romEnd, 4))}`]) };
}});

add({ id: "n-rompin", unit: 6, sheet: "6.2", title: "ROM chip pin count", gen(){
  const w = P([256, 512, 1024, 2048, 4096]), b = P([4, 8, 16]), cs = R(1, 4);
  const a = Math.log2(w), pins = a + b + cs + 2;
  return { q: `A ROM chip of ${g(w + " × " + b)} has ${g(cs)} chip-select input${cs > 1 ? "s" : ""} and runs from a single 5 V supply. How many pins does the IC package need?`,
    fields: [{ label: "Pins", ans: pins, type: "int" }],
    steps: ol([`Address inputs = log₂${w} = ${a}`, `Data outputs = ${b}`, `Chip selects = ${cs}, power = 2 (Vcc, ground)`, `Total = ${a} + ${b} + ${cs} + 2 = ${f(pins)}`]) };
}});

add({ id: "n-vmaddr", unit: 6, sheet: "6.8", title: "Logical and physical address formats", gen(){
  const seg = 2 ** R(5, 8), pg = 2 ** R(4, 6), wpp = 2 ** R(10, 12), blocks = 2 ** R(10, 12);
  const sb = Math.log2(seg), pb = Math.log2(pg), wb = Math.log2(wpp), bb = Math.log2(blocks);
  return { q: `The logical address space has ${g(seg)} segments; each segment has up to ${g(pg)} pages of ${g(pow2(wpp))} words. Physical memory has ${g(pow2(blocks))} blocks of ${g(pow2(wpp))} words. Give the logical and physical address formats.`,
    fields: [{ label: "Segment bits", ans: sb, type: "int" }, { label: "Page bits", ans: pb, type: "int" }, { label: "Word bits", ans: wb, type: "int" }, { label: "Logical address bits", ans: sb + pb + wb, type: "int" }, { label: "Block bits", ans: bb, type: "int" }, { label: "Physical address bits", ans: bb + wb, type: "int" }],
    steps: ol([`Logical = segment ${sb} + page ${pb} + word ${wb} = ${f(sb + pb + wb)} bits`, `Physical = block ${bb} + word ${wb} = ${f(bb + wb)} bits`]) };
}});

add({ id: "n-paging", unit: 6, sheet: "6.9", title: "Page faults for a reference string", gen(){
  const len = R(10, 14), pages = R(4, 6), ref = [...Array(len)].map(() => R(0, pages)), F = R(3, 4), alg = P(["FIFO", "LRU", "Optimal"]);
  let fr = [], q = [], last = {}, faults = 0;
  ref.forEach((p, t) => { last[p] = t; if (fr.includes(p)) return; faults++;
    if (fr.length < F) fr.push(p);
    else { let v; if (alg === "FIFO") v = q.shift(); else if (alg === "LRU") v = fr.reduce((m, x) => last[x] < last[m] ? x : m, fr[0]); else { let far = -1; fr.forEach(x => { const nx = ref.indexOf(x, t + 1), d = nx < 0 ? Infinity : nx; if (d > far) { far = d; v = x; } }); } fr[fr.indexOf(v)] = p; }
    if (alg === "FIFO") q.push(p); });
  return { q: `With ${g(F)} frames (initially empty) and ${g(alg)} replacement, how many page faults occur for the reference string ${g(ref.join(" "))}?`,
    fields: [{ label: "Page faults", ans: faults, type: "int" }, { label: "Hit ratio", ans: (len - faults) / len, type: "num", tol: .01 }],
    steps: ol([`Fill the ${F} frames; on a fault with full frames, ${alg === "FIFO" ? "evict the page loaded earliest" : alg === "LRU" ? "evict the page used least recently" : "evict the page whose next use is farthest away"}.`, `Faults = ${f(faults)}, hits = ${len - faults}, hit ratio = ${f(fm((len - faults) / len, 3))}`, `Check the table in the page-replacement simulation.`]) };
}});

add({ id: "n-vmfault", unit: 6, sheet: "6.8", title: "Page table: faults and physical addresses", gen(){
  const P2 = 1024, pages = 8, blocks = 4;
  const present = U.shuffle([...Array(pages).keys()]).slice(0, blocks).sort((a, b) => a - b), map = {}; const bl = U.shuffle([0, 1, 2, 3]); present.forEach((p, i) => map[p] = bl[i]);
  const faulting = [...Array(pages).keys()].filter(p => !present.includes(p));
  const vp = P(present), off = R(0, 1023), va = vp * P2 + off;
  return { q: `A virtual memory has pages of ${g("1K words")}, ${g("8 pages")} and ${g("4 blocks")}. The page table holds: ${g(present.map(p => `page ${p} → block ${map[p]}`).join(", "))}; other pages are not in memory. (a) Which page numbers cause a page fault? (b) What physical address does virtual address ${g(va)} map to?`,
    fields: [{ label: "(a) Faulting pages (comma list)", ans: faulting.join(", "), type: "set" }, { label: "(b) Physical address", ans: map[vp] * P2 + off, type: "int" }],
    steps: ol([`Faulting pages: ${f(faulting.join(", "))} → virtual addresses ${faulting.map(p => `${p * 1024}–${p * 1024 + 1023}`).join(", ")}`, `${va} = page ${Math.floor(va / 1024)} × 1024 + offset ${off}`, `Page ${vp} → block ${map[vp]}: physical = ${map[vp]} × 1024 + ${off} = ${f(map[vp] * P2 + off)}`]) };
}});

/* ============================================================ UNIT 7 */
add({ id: "n-dmadisk", unit: 7, sheet: "7.5", title: "DMA cycle stealing: % CPU blocked", gen(){
  const rpm = P([3000, 3600, 6000, 7200]), spt = P([256, 512]), sec = P([1, 2]), wd = P([2, 4, 8]), cyc = P([20, 40, 50, 80]);
  const rps = rpm / 60, Bk = spt * sec;
  const p1 = cyc / (wd / (Bk * 1000 * rps) * 1e9) * 100, p2 = cyc / (wd / (Bk * 1024 * rps) * 1e9) * 100;
  return { q: `A disk rotates at ${g(rpm + " rpm")} with ${g(spt + " sectors/track")} and ${g(sec + " KB/sector")}. In cycle-stealing mode the interface sends one ${g(wd + "-byte")} word to memory as soon as it is ready. Memory cycle time = ${g(cyc + " ns")}. What percentage of time is the CPU blocked during the transfer?`,
    fields: [{ label: "% CPU blocked", ans: p1, type: "num", unit: "%", check: s => { const v = parseFloat(s); return !isNaN(v) && (Math.abs(v - p1) <= 1 || Math.abs(v - p2) <= 1); }, show: `${fm(p1, 2)} (KB = 1000) or ${fm(p2, 2)} (KB = 1024)` }],
    steps: ol([`${rpm} rpm = ${rps} rev/s; one track = ${spt} × ${sec} KB = ${Bk} KB per revolution`, `Data rate = ${Bk} KB × ${rps} = ${Bk * rps} KB/s`, `Time per ${wd}-byte word = ${wd} / (${Bk * rps} × 1000) s = ${fm(wd / (Bk * 1000 * rps) * 1e9, 2)} ns`, `Blocked = ${cyc} / ${fm(wd / (Bk * 1000 * rps) * 1e9, 2)} = ${f(fm(p1, 2) + "%")} (slide answer ≈ 25% for 3000 rpm, 512 × 1 KB, 4 B, 40 ns)`]) };
}});

add({ id: "n-dmarate", unit: 7, sheet: "7.5", title: "DMA bandwidth used by a device", gen(){
  const rate = P([100, 200, 500, 1000, 2000]), wd = P([1, 2, 4]), cyc = P([50, 100, 200]);
  const wps = rate * 1000 / wd, frac = wps * cyc * 1e-9 * 100;
  return { q: `A device transfers ${g(rate + " KB/s")} to memory by DMA cycle stealing, one ${g(wd + "-byte")} word per stolen cycle. Memory cycle = ${g(cyc + " ns")} (take 1 KB = 1000 bytes). How many cycles per second are stolen, and what percentage of memory cycles is that?`,
    fields: [{ label: "Cycles stolen per second", ans: wps, type: "num", tol: 1 }, { label: "% of memory cycles", ans: frac, type: "num", unit: "%", tol: .01 }],
    steps: ol([`Words per second = ${rate * 1000} / ${wd} = ${f(wps)}`, `Busy time per second = ${wps} × ${cyc} ns = ${fm(wps * cyc * 1e-9, 4)} s → ${f(fm(frac, 3) + "%")}`]) };
}});

add({ id: "n-serial", unit: 7, sheet: "7.2", title: "Asynchronous serial transfer rate", gen(){
  const data = P([7, 8]), par = R(0, 1), stop = P([1, 2]), bits = 1 + data + par + stop, cps = P([10, 30, 120, 240, 960]);
  if (Math.random() < .5) return { q: `A terminal sends ${g(cps + " characters/s")}. Each character has 1 start bit, ${g(data)} data bits, ${par ? g("1 parity bit") + "," : "no parity,"} and ${g(stop + " stop bit" + (stop > 1 ? "s" : ""))}. What is the transfer rate in baud (bits/s), and the bit time?`,
    fields: [{ label: "Bits per character", ans: bits, type: "int" }, { label: "Baud rate", ans: bits * cps, type: "int" }, { label: "Bit time", ans: 1000 / (bits * cps), type: "num", unit: "ms", tol: .01 }],
    steps: ol([`Bits per character = 1 + ${data} + ${par} + ${stop} = ${f(bits)}`, `Baud = ${bits} × ${cps} = ${f(bits * cps)}`, `Bit time = 1/${bits * cps} s = ${f(fm(1000 / (bits * cps), 4) + " ms")}`]) };
  const baud = P([300, 1200, 2400, 9600]);
  return { q: `A serial line runs at ${g(baud + " baud")} with 1 start bit, ${g(data)} data bits, ${par ? "1 parity bit" : "no parity"}, ${stop} stop bit${stop > 1 ? "s" : ""}. How many characters per second can it carry?`,
    fields: [{ label: "Characters per second", ans: baud / bits, type: "num", tol: .05 }],
    steps: ol([`Bits per character = ${bits}`, `${baud} / ${bits} = ${f(fm(baud / bits, 2))} characters/s`]) };
}});
})();
