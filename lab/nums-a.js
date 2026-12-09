/* CAO Lab — numerical generators, Units 1–3.
   gen() returns { q, fields:[{label, ans, type, unit, show, check, ...}], steps, checkAll? }
   types: num (tol), int, bin, hex, text (alt), expr (vars, ones, dcs, lits), set */
(function(){
"use strict";
const { u: U } = LAB;
const R = U.rnd, P = U.pick, B = U.bin, H = U.hex;
const add = o => LAB.nums.push(o);
const g = s => `<span class="given">${s}</span>`;
const f = s => `<span class="f">${s}</span>`;
const ol = items => `<ol>${items.map(i => `<li>${i}</li>`).join("")}</ol>`;

/* ============================================================ UNIT 1 */
add({ id: "n-conv", unit: 1, sheet: "1.1", title: "Number base conversion", gen(){
  const v = R(0, 3);
  if (v === 0) { const n = R(40, 999); return { q: `Convert ${g(n + "₁₀")} to binary, octal and hexadecimal.`,
    fields: [{ label: "Binary", ans: B(n), type: "bin" }, { label: "Octal", ans: n.toString(8), type: "text" }, { label: "Hex", ans: H(n), type: "hex" }],
    steps: ol([`Divide by 2 repeatedly, read remainders bottom-up: ${f(B(n))}`, `Group binary in 3s from the right: ${f(U.group(B(n).padStart(Math.ceil(B(n).length / 3) * 3, "0"), 3))} → ${f(n.toString(8))}`, `Group in 4s: ${f(U.group(B(n).padStart(Math.ceil(B(n).length / 4) * 4, "0"), 4))} → ${f(H(n))}`]) }; }
  if (v === 1) { const ip = R(5, 120), fk = R(1, 4), fn = R(1, 2 ** fk - 1) | 1, val = ip + fn / 2 ** fk; const bs = B(ip) + "." + B(fn, fk);
    const fx = fn / 2 ** fk, hexF = Math.round(fx * 16 ** Math.ceil(fk / 4)).toString(16).toUpperCase().padStart(Math.ceil(fk / 4), "0");
    return { q: `Convert ${g(bs + "₂")} to decimal and to hexadecimal.`, fields: [{ label: "Decimal", ans: val, type: "num", tol: 1e-9 }, { label: "Hex", ans: H(ip) + "." + hexF, type: "text" }],
      steps: ol([`Weights: integer part ${f(B(ip))} = ${ip}; fraction .${B(fn, fk)} = ${fn}/2<sup>${fk}</sup> = ${U.fmt(fx, 6)}`, `Decimal = ${f(U.fmt(val, 6))}`, `Hex: group from the point outward in 4s → ${f(H(ip) + "." + hexF)}`]) }; }
  if (v === 2) { const n = R(0x1A, 0xFFF); return { q: `Convert ${g(H(n) + "₁₆")} to decimal and binary.`,
    fields: [{ label: "Decimal", ans: n, type: "int" }, { label: "Binary", ans: B(n), type: "bin" }],
    steps: ol([`${[...H(n)].map((c, i, a) => `${parseInt(c, 16)}×16<sup>${a.length - 1 - i}</sup>`).join(" + ")} = ${f(n)}`, `Each hex digit → 4 bits: ${f(U.group(B(n, H(n).length * 4)))}`]) }; }
  const ip = R(3, 99), fr = P([0.5, 0.25, 0.75, 0.125, 0.375, 0.625, 0.0625, 0.3125, 0.8125]), val = ip + fr;
  let fb = "", x = fr; while (x > 0) { x *= 2; fb += x >= 1 ? "1" : "0"; if (x >= 1) x -= 1; }
  return { q: `Convert ${g(val + "₁₀")} to binary.`, fields: [{ label: "Binary", ans: B(ip) + "." + fb, type: "text", check: s => s.replace(/\s/g, "").replace(/0+$/, "") === (B(ip) + "." + fb).replace(/0+$/, "") }],
    steps: ol([`Integer ${ip}: repeated ÷2 → ${f(B(ip))}`, `Fraction ${fr}: repeated ×2 → ${(() => { let s = [], y = fr; while (y > 0) { const z = y * 2; s.push(`${U.fmt(y, 4)}×2 = ${U.fmt(z, 4)} → ${z >= 1 ? 1 : 0}`); y = z >= 1 ? z - 1 : z; } return s.join("; "); })()}`, `Answer: ${f(B(ip) + "." + fb)}`]) };
}});

add({ id: "n-twos", unit: 1, sheet: "1.2", title: "Signed representations (8-bit)", gen(){
  if (Math.random() < .6) { const x = R(1, 127); return { q: `Represent ${g("−" + x)} in 8 bits as sign-magnitude, 1's complement and 2's complement.`,
    fields: [{ label: "Sign-magnitude", ans: "1" + B(x, 7), type: "bin" }, { label: "1's complement", ans: B(255 - x, 8), type: "bin" }, { label: "2's complement", ans: B(256 - x, 8), type: "bin" }],
    steps: ol([`+${x} = ${f(B(x, 8))}`, `Sign-magnitude: set the MSB → ${f("1" + B(x, 7))}`, `1's complement: invert every bit → ${f(B(255 - x, 8))}`, `2's complement: 1's complement + 1 → ${f(B(256 - x, 8))}`]) }; }
  const p = R(128, 255); return { q: `The 8-bit pattern ${g(U.group(B(p, 8)))} is stored. What value does it represent in each system?`,
    fields: [{ label: "Unsigned", ans: p, type: "int" }, { label: "Sign-magnitude", ans: -(p - 128), type: "int" }, { label: "1's complement", ans: -(255 - p), type: "int" }, { label: "2's complement", ans: p - 256, type: "int" }],
    steps: ol([`Unsigned: ${f(p)}`, `Sign-magnitude: MSB = 1 → −(${B(p - 128, 7)}) = ${f(-(p - 128))}`, `1's: invert → ${B(255 - p, 8)} = ${255 - p} → ${f(-(255 - p))}`, `2's: invert and add 1 → ${B(256 - p, 8)} = ${256 - p} → ${f(p - 256)}`]) };
}});

add({ id: "n-ovf", unit: 1, sheet: "1.2", title: "2's complement add/subtract with overflow", gen(){
  const n = P([4, 8]), lo = -(2 ** (n - 1)), hi = 2 ** (n - 1) - 1, a = R(lo, hi), b = R(lo, hi), sub = Math.random() < .4;
  const A = U.mask(a, n), Bv = U.mask(sub ? -b : b, n);
  let c = 0, cs = [0], s = 0; for (let i = 0; i < n; i++) { const t = ((A >> i) & 1) + ((Bv >> i) & 1) + c; s |= (t & 1) << i; c = t >> 1; cs.push(c); }
  const V = cs[n - 1] ^ cs[n];
  return { q: `Using ${n}-bit 2's complement, compute ${g(`${a} ${sub ? "−" : "+"} ${b < 0 && sub ? "(" + b + ")" : b}`)}. Give the ${n}-bit result, the carry out of the MSB, and whether overflow occurs.`,
    fields: [{ label: `Result (${n} bits)`, ans: B(s, n), type: "bin" }, { label: "Carry out", ans: cs[n], type: "int" }, { label: "Overflow? (yes/no)", ans: V ? "yes" : "no", type: "yesno" }],
    steps: ol([`${a} = ${f(B(A, n))}`, sub ? `−(${b}) → 2's complement of ${B(U.mask(b, n), n)} = ${f(B(Bv, n))}` : `${b} = ${f(B(Bv, n))}`, `Add: ${f(B(A, n))} + ${f(B(Bv, n))} = ${f(B(s, n))}, carry into MSB = ${cs[n - 1]}, carry out = ${cs[n]}`, `V = C<sub>in</sub> ⊕ C<sub>out</sub> = ${cs[n - 1]} ⊕ ${cs[n]} = ${V} → ${V ? "overflow (true answer " + (sub ? a - b : a + b) + " is out of range)" : "no overflow; result = " + U.toSigned(s, n)}`]) };
}});

const ieeeVal = () => { const s = Math.random() < .4 ? -1 : 1, ip = P([0, 1, 2, 3, 5, 6, 9, 10, 12, 17, 25, 37, 85, 100, 150]), fr = P([0, .5, .25, .75, .125, .375, .625, .15625, .0625, .5625]); const v = s * (ip + fr); return v === 0 ? 0.75 : v; };
const f32hex = v => { const a = new Float32Array([v]); return new Uint32Array(a.buffer)[0] >>> 0; };
add({ id: "n-ieee", unit: 1, sheet: "1.3", title: "IEEE 754 single precision: encode", gen(){
  const v = ieeeVal(), w = f32hex(v), S = w >>> 31, E = (w >>> 23) & 255, M = U.bin(w & 0x7fffff, 23), mt = M.replace(/0+$/, "") || "0";
  return { q: `Represent ${g(v)} in IEEE 754 single precision. Give the sign bit, the biased exponent (decimal) and the 32-bit pattern in hex.`,
    fields: [{ label: "Sign bit", ans: S, type: "int" }, { label: "Biased exponent", ans: E, type: "int" }, { label: "Hex (8 digits)", ans: H(w, 8), type: "hex" }],
    steps: ol([`|x| in binary, normalised: ${f(`1.${mt} × 2<sup>${E - 127}</sup>`)}`, `S = ${S}; E = ${E - 127} + 127 = ${f(E)} = ${B(E, 8)}`, `Mantissa (23 bits, hidden 1 dropped): ${f(M)}`, `${S} ${B(E, 8)} ${M} = ${f(U.group(H(w, 8)))}`]) };
}});

add({ id: "n-ieee-d", unit: 1, sheet: "1.3", title: "IEEE 754 single precision: decode", gen(){
  const v = ieeeVal(), w = f32hex(v), S = w >>> 31, E = (w >>> 23) & 255, M = U.bin(w & 0x7fffff, 23), mt = M.replace(/0+$/, "") || "0";
  return { q: `The 32-bit word ${g(H(w, 8) + "₁₆")} is an IEEE 754 single-precision number. What decimal value is it?`, fields: [{ label: "Decimal value", ans: v, type: "num", tol: 1e-6 }],
    steps: ol([`Binary: ${f(S + " " + B(E, 8) + " " + M)}`, `S = ${S}, E = ${E} → exponent ${E} − 127 = ${E - 127}`, `Value = ${S ? "−" : "+"}1.${mt}₂ × 2<sup>${E - 127}</sup> = ${f(v)}`]) };
}});

const exprField = (label, n, ones, dcs) => { const vars = "ABCDE".slice(0, n).split(""); const imps = U.minimize(n, ones, dcs); const txt = ones.length ? imps.map(p => U.impText(p, vars)).join(" + ") : "0";
  return { field: { label, ans: txt, type: "expr", vars, ones, dcs, lits: ones.length ? imps.reduce((s, p) => s + U.impText(p, vars).replace(/'/g, "").length, 0) : 0 }, imps, vars, txt }; };
add({ id: "n-kmap", unit: 1, sheet: "1.5", title: "K-map simplification (minimal SOP)", gen(){
  const n = P([3, 4, 4, 4]), N = 2 ** n, k = n === 3 ? R(3, 5) : R(5, 9);
  const ones = U.shuffle([...Array(N).keys()]).slice(0, k).sort((a, b) => a - b);
  const rest = [...Array(N).keys()].filter(m => !ones.includes(m));
  const dcs = n === 4 && Math.random() < .4 ? U.shuffle(rest).slice(0, R(1, 3)).sort((a, b) => a - b) : [];
  const { field, imps, vars, txt } = exprField("Minimal SOP  F =", n, ones, dcs);
  return { q: `Simplify ${g(`F(${vars.join(",")}) = Σm(${ones.join(", ")})${dcs.length ? ` + d(${dcs.join(", ")})` : ""}`)} using a K-map. Write the minimal sum of products (use ' for complement, e.g. AB' + C).`,
    fields: [field],
    steps: ol([`Plot the 1s${dcs.length ? " and the x's" : ""} on a ${n}-variable map (Gray-code order 00, 01, 11, 10).`, `Prime implicant groups used: ${imps.map(p => f(U.impText(p, vars))).join(", ")}`, `F = ${f(txt)} (other covers with the same size may exist)`, `Try it in the K-map simulation to see the groups.`]) };
}});

add({ id: "n-design", unit: 1, sheet: "1.6", title: "Design a combinational circuit (3 inputs)", gen(){
  const opts = [
    () => { const k = R(2, 6); return [`the binary value of the inputs is less than ${k}`, [...Array(k).keys()]]; },
    () => { const k = R(1, 5); return [`the binary value of the inputs is greater than ${k}`, [...Array(8).keys()].filter(m => m > k)]; },
    () => [`the inputs have more 1s than 0s (majority function)`, [3, 5, 6, 7]],
    () => [`the binary value is a prime number`, [2, 3, 5, 7]],
    () => [`exactly two of the inputs are 1`, [3, 5, 6]],
    () => [`the binary value is divisible by 3 (0 counts)`, [0, 3, 6]],
    () => [`the binary value is even`, [0, 2, 4, 6]]
  ];
  const [cond, ones] = P(opts)();
  const { field, imps, vars, txt } = exprField("F(A,B,C) =", 3, ones, []);
  return { q: `Design a circuit with three inputs A, B, C (A = MSB) and one output F that is 1 when ${cond}. Give F as a minimal sum of products.`, fields: [field],
    steps: ol([`Truth table: F = 1 for minterms ${f("Σm(" + ones.join(", ") + ")")}`, `K-map groups: ${imps.map(p => f(U.impText(p, vars))).join(", ")}`, `F = ${f(txt)}`]) };
}});

add({ id: "n-mux", unit: 1, sheet: "1.8", title: "Building a big multiplexer from small ones", gen(){
  const [N, k] = P([[16, 4], [64, 4], [8, 2], [16, 2], [32, 2], [64, 8], [256, 4], [256, 16], [4, 2]]);
  const levels = Math.round(Math.log(N) / Math.log(k)), count = (N - 1) / (k - 1);
  return { q: `How many ${g(k + "×1")} multiplexers are needed to build a ${g(N + "×1")} multiplexer as a tree? How many select lines does the big MUX have, and how many levels does the tree have?`,
    fields: [{ label: `Number of ${k}×1 MUXes`, ans: count, type: "int" }, { label: "Select lines", ans: Math.log2(N), type: "int" }, { label: "Levels", ans: levels, type: "int" }],
    steps: ol([`Level 1 needs ${N}/${k} = ${N / k} MUXes; each level divides by ${k}: ${[...Array(levels)].map((_, i) => N / k ** (i + 1)).join(" + ")} = ${f(count)}`, `Shortcut: (N − 1)/(k − 1) = ${N - 1}/${k - 1} = ${count}`, `Select lines = log₂${N} = ${f(Math.log2(N))}; levels = log<sub>${k}</sub>${N} = ${f(levels)}`]) };
}});

/* ============================================================ UNIT 2 */
add({ id: "n-busmux", unit: 2, sheet: "2.2", title: "Common bus sizing (MUX / three-state)", gen(){
  const N = P([4, 8, 16, 32]), K = P([8, 12, 16, 32]);
  if (Math.random() < .6) return { q: `A digital computer has a common bus system for ${g(N)} registers of ${g(K)} bits each. The bus is built with multiplexers. What size MUX is needed, how many select inputs does each have, and how many MUXes are there?`,
    fields: [{ label: "MUX size: N in N×1", ans: N, type: "int" }, { label: "Select inputs per MUX", ans: Math.log2(N), type: "int" }, { label: "Number of MUXes", ans: K, type: "int" }],
    steps: ol([`One MUX per bit of the bus → ${f(K)} MUXes`, `Each MUX picks one of ${N} registers → ${f(N + "×1")}`, `Select lines = log₂${N} = ${f(Math.log2(N))}`]) };
  return { q: `The same kind of bus (${g(N)} registers × ${g(K)} bits) is built with three-state buffers and a decoder instead. How many bus lines, how many three-state buffers, and what decoder size (n in n-to-2ⁿ)?`,
    fields: [{ label: "Bus lines", ans: K, type: "int" }, { label: "Three-state buffers", ans: N * K, type: "int" }, { label: "Decoder inputs n", ans: Math.log2(N), type: "int" }],
    steps: ol([`${K} bus lines, one per bit`, `Each register drives every line through its own buffer: ${N} × ${K} = ${f(N * K)}`, `A ${Math.log2(N)}-to-${N} decoder enables one register's buffers at a time`]) };
}});

const SH = { shl: r => (r << 1) & 255, shr: r => r >>> 1, cil: r => ((r << 1) | (r >>> 7)) & 255, cir: r => (r >>> 1) | ((r & 1) << 7), ashr: r => (r >>> 1) | (r & 128), ashl: r => (r << 1) & 255 };
add({ id: "n-shift", unit: 2, sheet: "2.5", title: "Shift microoperation sequence", gen(){
  let r = R(1, 254); const r0 = r, ops = [...Array(4)].map(() => P(["shl", "shr", "cil", "cir", "ashr"]));
  const tr = ops.map(o => { r = SH[o](r); return [o, r]; });
  return { q: `An 8-bit register R holds ${g(U.group(B(r0, 8)))}. Find R after the sequence: ${g(ops.join(" → "))}.`,
    fields: [{ label: "Final R (8 bits)", ans: B(r, 8), type: "bin" }, { label: "R after the 2nd shift", ans: B(tr[1][1], 8), type: "bin" }],
    steps: ol(tr.map(([o, v]) => `${o}: ${f(U.group(B(v, 8)))}`)) };
}});

add({ id: "n-logicop", unit: 2, sheet: "2.4", title: "Find the logic microoperation and B", gen(){
  const A = R(1, 254); const op = P(["OR", "AND", "XOR"]); let Bv, T;
  do { Bv = R(1, 254); T = op === "OR" ? A | Bv : op === "AND" ? A & Bv : A ^ Bv; } while (T === A);
  const sup = (A & ~T & 255) === 0, sub = (T & ~A & 255) === 0;
  const best = sup ? "OR" : sub ? "AND" : "XOR";
  const exB = best === "OR" ? T : best === "AND" ? T : A ^ T;
  const norm = s => { s = s.toLowerCase().replace(/[^a-z]/g, ""); return /^(or|selectiveset|set)$/.test(s) ? "OR" : /^(and|mask|selectiveclear)$/.test(s) ? "AND" : /^(xor|exor|selectivecomplement|complement)$/.test(s) ? "XOR" : s.toUpperCase(); };
  return { q: `Register A holds ${g(U.group(B(A, 8)))}. Which logic microoperation, and what value in register B, change A to ${g(U.group(B(T, 8)))}?`,
    fields: [{ label: "Operation (OR / AND / XOR)", ans: best, type: "text" }, { label: "B (8 bits)", ans: B(exB, 8), type: "bin" }],
    checkAll: vals => { const o = norm(vals[0]), b = parseInt(vals[1].replace(/\s/g, ""), 2); const okOp = o === "XOR" || (o === "OR" && sup) || (o === "AND" && sub);
      const okB = !isNaN(b) && /^[01\s]+$/.test(vals[1]) && okOp && ((o === "OR" ? A | b : o === "AND" ? A & b : A ^ b) & 255) === T; return [okOp, okB]; },
    steps: ol([`Compare A and the target bit by bit: ${sup ? "only 0 → 1 changes" : sub ? "only 1 → 0 changes" : "bits change both ways"}`, best === "OR" ? `Only setting bits → selective set: A ← A ∨ B with B = ${f(B(T, 8))} (any B that has 1s where needed works)` : best === "AND" ? `Only clearing bits → mask: A ← A ∧ B with B = ${f(B(T, 8))} (0s where bits must clear)` : `Mixed → selective complement: A ← A ⊕ B, B = A ⊕ target = ${f(B(exB, 8))}`, `XOR always works too: B = A ⊕ target = ${B(A ^ T, 8)}`]) };
}});

add({ id: "n-microseq", unit: 2, sheet: "2.6", title: "Register values after a microoperation sequence", gen(){
  let AR = R(100, 255), BR = R(100, 255), CR = R(50, 255), DR = R(50, 255); const i = { AR, BR, CR, DR };
  const s1 = (AR + BR) & 255; AR = s1; const cr = CR & DR, br = (BR + 1) & 255; CR = cr; BR = br; const ar = (AR - CR + 256) & 255; AR = ar;
  return { q: `8-bit registers start as AR = ${g(B(i.AR, 8))}, BR = ${g(B(i.BR, 8))}, CR = ${g(B(i.CR, 8))}, DR = ${g(B(i.DR, 8))}. Execute:<br>${g("AR ← AR + BR")} then ${g("CR ← CR ∧ DR, BR ← BR + 1")} then ${g("AR ← AR − CR")}. Give the final AR, BR and CR.`,
    fields: [{ label: "AR", ans: B(AR, 8), type: "bin" }, { label: "BR", ans: B(BR, 8), type: "bin" }, { label: "CR", ans: B(CR, 8), type: "bin" }],
    steps: ol([`AR + BR = ${B(i.AR, 8)} + ${B(i.BR, 8)} = ${f(B(s1, 8))} (carry dropped)`, `CR ∧ DR = ${f(B(cr, 8))}; BR + 1 = ${f(B(br, 8))}`, `AR − CR = ${B(s1, 8)} + 2's(${B(cr, 8)}) = ${f(B(ar, 8))}`]) };
}});

add({ id: "n-addsub", unit: 2, sheet: "2.3", title: "Adder-subtractor outputs", gen(){
  const M = R(0, 1), A = R(0, 15), Bv = R(0, 15), y = M ? (~Bv) & 15 : Bv, t = A + y + M;
  return { q: `In the 4-bit adder-subtractor, mode ${g("M = " + M)}, ${g("A = " + B(A, 4))}, ${g("B = " + B(Bv, 4))}. Find S3S2S1S0 and C4.`,
    fields: [{ label: "S (4 bits)", ans: B(t & 15, 4), type: "bin" }, { label: "C4", ans: t >> 4, type: "int" }],
    steps: ol([M ? `M = 1: B goes through XOR → B' = ${B(y, 4)}, C0 = 1 (A − B)` : `M = 0: adder, B unchanged, C0 = 0`, `${B(A, 4)} + ${B(y, 4)} + ${M} = ${f(B(t, 5))} → S = ${f(B(t & 15, 4))}, C4 = ${f(t >> 4)}`]) };
}});

/* ============================================================ UNIT 3 */
add({ id: "n-instfmt", unit: 3, sheet: "3.1", title: "Instruction format field widths", gen(){
  if (Math.random() < .6) {
    let a, Bw, Rn, rb, op;
    do { a = R(11, 20); Bw = P([16, 24, 32, 36, 40]); Rn = P([8, 16, 30, 32, 60, 64, 100, 128]); rb = Math.ceil(Math.log2(Rn)); op = Bw - 1 - rb - a; } while (op < 3 || op > 12);
    const W = a >= 20 ? 2 ** (a - 20) + "M" : 2 ** (a - 10) + "K";
    return { q: `A computer has a memory of ${g(W + " words × " + Bw + " bits")}. An instruction fits in one word and has four parts: an indirect bit, an operation code, a register code for one of ${g(Rn)} registers, and an address part. How many bits are in each field, and how many data and address inputs does the memory have?`,
      fields: [{ label: "Address bits", ans: a, type: "int" }, { label: "Register code bits", ans: rb, type: "int" }, { label: "Opcode bits", ans: op, type: "int" }, { label: "Memory data inputs", ans: Bw, type: "int" }, { label: "Memory address inputs", ans: a, type: "int" }],
      steps: ol([`${W} = 2<sup>${a}</sup> words → ${f(a + " address bits")}`, `${Rn} registers → ⌈log₂${Rn}⌉ = ${f(rb)}`, `Opcode = ${Bw} − (1 + ${rb} + ${a}) = ${f(op)}`, `Data inputs = word size ${f(Bw)}; address inputs = ${f(a)}`]) };
  }
  let a, Bw, Rn, rb, N, ob, imm;
  do { a = R(10, 14); Bw = P([24, 32]); Rn = P([16, 32, 60, 64]); rb = Math.ceil(Math.log2(Rn)); N = P([20, 50, 64, 100, 120]); ob = Math.ceil(Math.log2(N)); imm = Bw - 1 - ob - rb; } while (imm < 5);
  return { q: `A ${g(2 ** (a - 10) + "K × " + Bw)} memory stores one instruction per word: a mode bit, an opcode for ${g(N)} operations, a register code for ${g(Rn)} registers, and a signed (2's complement) immediate operand that uses the rest. Find the field widths and the immediate range.`,
    fields: [{ label: "Opcode bits", ans: ob, type: "int" }, { label: "Register bits", ans: rb, type: "int" }, { label: "Immediate bits", ans: imm, type: "int" }, { label: "Max immediate", ans: 2 ** (imm - 1) - 1, type: "int" }, { label: "Min immediate", ans: -(2 ** (imm - 1)), type: "int" }],
    steps: ol([`Opcode ⌈log₂${N}⌉ = ${f(ob)}, register ⌈log₂${Rn}⌉ = ${f(rb)}`, `Immediate = ${Bw} − 1 − ${ob} − ${rb} = ${f(imm)}`, `Signed range: −2<sup>${imm - 1}</sup> … 2<sup>${imm - 1}</sup> − 1 = ${f(-(2 ** (imm - 1)) + " … " + (2 ** (imm - 1) - 1))}`]) };
}});

const MRI = ["AND", "ADD", "LDA", "STA", "BUN", "BSA", "ISZ"];
const RRI = [[0x7800,"CLA"],[0x7400,"CLE"],[0x7200,"CMA"],[0x7100,"CME"],[0x7080,"CIR"],[0x7040,"CIL"],[0x7020,"INC"],[0x7010,"SPA"],[0x7008,"SNA"],[0x7004,"SZA"],[0x7002,"SZE"],[0x7001,"HLT"]];
const IOI = [[0xF800,"INP"],[0xF400,"OUT"],[0xF200,"SKI"],[0xF100,"SKO"],[0xF080,"ION"],[0xF040,"IOF"]];
const typeCheck = want => s => { s = s.toLowerCase().replace(/[^a-z]/g, ""); return { mri: /^(mri|memoryreference|memory|memref)$/, rri: /^(rri|registerreference|register|regref)$/, io: /^(io|inputoutput|input|ioinstruction)$/ }[want].test(s); };
add({ id: "n-decode", unit: 3, sheet: "3.3", title: "Decode a basic-computer instruction", gen(){
  const k = R(0, 9);
  if (k < 6) { const op = R(0, 6), I = R(0, 1), adr = R(0x010, 0xFFF), w = (I << 15) | (op << 12) | adr;
    return { q: `Decode the basic-computer instruction ${g(H(w, 4))}. Give its type (MRI / RRI / IO), mnemonic, I bit and address.`,
      fields: [{ label: "Type", ans: "MRI", type: "text", check: typeCheck("mri") }, { label: "Mnemonic", ans: MRI[op], type: "text" }, { label: "I bit", ans: I, type: "int" }, { label: "Address (hex)", ans: H(adr, 3), type: "hex" }],
      steps: ol([`${H(w, 4)} = ${f(U.group(B(w, 16)))}`, `Bit 15 = I = ${I}; bits 14–12 = ${B(op, 3)} = ${op} ≠ 7 → memory-reference`, `Opcode ${op} → ${f(MRI[op])}${I ? " (indirect)" : ""}; address = ${f(H(adr, 3))}`]) }; }
  const io = k >= 8, [w, nm] = P(io ? IOI : RRI);
  return { q: `Decode the basic-computer instruction ${g(H(w, 4))}. Give its type (MRI / RRI / IO) and mnemonic.`,
    fields: [{ label: "Type", ans: io ? "IO" : "RRI", type: "text", check: typeCheck(io ? "io" : "rri") }, { label: "Mnemonic", ans: nm, type: "text" }],
    steps: ol([`${H(w, 4)} = ${f(U.group(B(w, 16)))}`, `Bits 14–12 = 111 and bit 15 = ${io ? 1 : 0} → ${io ? "input-output" : "register-reference"}`, `The single 1 in bits 0–11 is bit ${Math.log2(w & 0xfff)} → ${f(nm)}`]) };
}});

add({ id: "n-fetch", unit: 3, sheet: "3.5", title: "Fetch, indirect and execute (basic computer)", gen(){
  const PC = R(0x100, 0xEFF), op = R(0, 2), adr = R(0x010, 0xFFF), EA = R(0x010, 0xFFF), ptr = (R(0, 15) << 12) | EA, opd = R(0, 0xFFFF), AC = R(0, 0xFFFF);
  const IR = 0x8000 | (op << 12) | adr; let ac = AC, E = 0;
  if (op === 0) ac = AC & opd; else if (op === 1) { const s = AC + opd; ac = s & 0xFFFF; E = s >> 16; } else ac = opd;
  return { q: `In the basic computer PC = ${g(H(PC, 3))}, AC = ${g(H(AC, 4))}, E = 0. Memory: M[${H(PC, 3)}] = ${g(H(IR, 4))}, M[${H(adr, 3)}] = ${g(H(ptr, 4))}, M[${H(EA, 3)}] = ${g(H(opd, 4))}. After the instruction completes, give IR, AR, DR, AC, E and PC.`,
    fields: [{ label: "IR", ans: H(IR, 4), type: "hex" }, { label: "AR", ans: H(EA, 3), type: "hex" }, { label: "DR", ans: H(opd, 4), type: "hex" }, { label: "AC", ans: H(ac, 4), type: "hex" }, { label: "E", ans: E, type: "int" }, { label: "PC", ans: H(PC + 1, 3), type: "hex" }],
    steps: ol([`T0: AR ← ${H(PC, 3)}; T1: IR ← M[AR] = ${f(H(IR, 4))}, PC ← ${f(H(PC + 1, 3))}`, `T2: I = 1, opcode = ${B(op, 3)} = ${f(MRI[op])}, AR ← ${H(adr, 3)}`, `T3 (indirect): AR ← M[${H(adr, 3)}](0–11) = ${f(H(EA, 3))}`, `T4: DR ← M[${H(EA, 3)}] = ${f(H(opd, 4))}`, `T5: ${op === 0 ? `AC ← AC ∧ DR = ${f(H(ac, 4))}` : op === 1 ? `AC ← AC + DR = ${H(AC, 4)} + ${H(opd, 4)} = ${f(H(ac, 4))}, E = ${f(E)}` : `AC ← DR = ${f(H(ac, 4))}`}`]) };
}});

add({ id: "n-mri", unit: 3, sheet: "3.6", title: "Memory-reference instruction results", gen(){
  const op = R(0, 6), AC = R(0, 0xFFFF), mv = op === 6 && Math.random() < .4 ? 0xFFFF : R(0, 0xFFFF), PC = 0x022, adr = 0x083;
  const fl = [], st = [`Instruction at 021 is ${MRI[op]} 083 (I = 0), so PC = 022 during execution.`];
  if (op === 0) { const r = AC & mv; fl.push({ label: "AC", ans: H(r, 4), type: "hex" }); st.push(`AC ← AC ∧ M[083] = ${H(AC, 4)} ∧ ${H(mv, 4)} = ${f(H(r, 4))}`); }
  if (op === 1) { const s = AC + mv; fl.push({ label: "AC", ans: H(s & 0xFFFF, 4), type: "hex" }, { label: "E", ans: s >> 16, type: "int" }); st.push(`AC ← ${H(AC, 4)} + ${H(mv, 4)} = ${f(H(s & 0xFFFF, 4))}, E = ${f(s >> 16)}`); }
  if (op === 2) { fl.push({ label: "AC", ans: H(mv, 4), type: "hex" }); st.push(`AC ← M[083] = ${f(H(mv, 4))}`); }
  if (op === 3) { fl.push({ label: "M[083]", ans: H(AC, 4), type: "hex" }); st.push(`M[083] ← AC = ${f(H(AC, 4))}`); }
  if (op === 4) { fl.push({ label: "PC", ans: "083", type: "hex" }); st.push(`PC ← AR = ${f("083")}`); }
  if (op === 5) { fl.push({ label: "M[083]", ans: "022", type: "hex" }, { label: "PC", ans: "084", type: "hex" }); st.push(`M[083] ← PC = ${f("022")} (return address)`, `PC ← AR + 1 = ${f("084")}`); }
  if (op === 6) { const r = (mv + 1) & 0xFFFF; fl.push({ label: "M[083]", ans: H(r, 4), type: "hex" }, { label: "PC", ans: r === 0 ? "023" : "022", type: "hex" }); st.push(`M[083] ← ${H(mv, 4)} + 1 = ${f(H(r, 4))}`, r === 0 ? `Result is 0 → skip: PC ← ${f("023")}` : `Not zero → PC stays ${f("022")}`); }
  return { q: `The basic-computer instruction at address 021 is ${g(MRI[op] + " 083")} (direct). Before it executes: AC = ${g(H(AC, 4))}, M[083] = ${g(H(mv, 4))}, E = 0. Give the results.`, fields: fl, steps: ol(st) };
}});

add({ id: "n-rri", unit: 3, sheet: "3.7", title: "Register-reference instruction results", gen(){
  const AC = R(1, 0xFFFF), E = R(0, 1), op = P(["CMA", "CIR", "CIL", "INC", "CME", "SPA", "SNA", "SZE"]);
  let ac = AC, e = E, skip = null, st = [`AC = ${H(AC, 4)} = ${U.group(B(AC, 16))}, E = ${E}`];
  if (op === "CMA") { ac = (~AC) & 0xFFFF; st.push(`Complement every bit → ${f(H(ac, 4))}`); }
  if (op === "CIR") { ac = (AC >> 1) | (E << 15); e = AC & 1; st.push(`Shift right; old E (${E}) enters bit 15; old bit 0 (${AC & 1}) goes to E → AC = ${f(H(ac, 4))}, E = ${f(e)}`); }
  if (op === "CIL") { ac = ((AC << 1) & 0xFFFF) | E; e = AC >> 15; st.push(`Shift left; old E (${E}) enters bit 0; old bit 15 (${AC >> 15}) goes to E → AC = ${f(H(ac, 4))}, E = ${f(e)}`); }
  if (op === "INC") { ac = (AC + 1) & 0xFFFF; st.push(`AC + 1 = ${f(H(ac, 4))} (E not affected)`); }
  if (op === "CME") { e = 1 - E; st.push(`E ← E' = ${f(e)}; AC unchanged`); }
  if (op === "SPA") { skip = !(AC >> 15); st.push(`AC(15) = ${AC >> 15} → ${skip ? "positive: skip" : "negative: no skip"}`); }
  if (op === "SNA") { skip = !!(AC >> 15); st.push(`AC(15) = ${AC >> 15} → ${skip ? "negative: skip" : "no skip"}`); }
  if (op === "SZE") { skip = E === 0; st.push(`E = ${E} → ${skip ? "skip" : "no skip"}`); }
  const fl = skip != null ? [{ label: "Next instruction skipped? (yes/no)", ans: skip ? "yes" : "no", type: "yesno" }] : [{ label: "AC (hex)", ans: H(ac, 4), type: "hex" }, { label: "E", ans: e, type: "int" }];
  return { q: `AC = ${g(H(AC, 4))} and E = ${g(E)}. What happens after the register-reference instruction ${g(op)}?`, fields: fl, steps: ol(st) };
}});
})();
