/* CAO Lab: numericals bank taken from the course slides (DONE/Unit 1–7) and past papers (PYQs/ + DONE quiz papers).
   Every question is either an MCQ (type "mcq": a = right answer, w = wrong options) or a drag-and-drop with one slot
   per sub-part (type "dnd": parts = [[slot label, answer]], dec = decoy chips).
   src: "pyq" (EST papers, quiz papers) or "slides". ref names the paper and question, or the deck and slide.
   Solutions: the slide's own working where the slides have one; written here where they do not (PYQs have none). */
window.NUMQ = (function(){
"use strict";
const B = [];
const M = o => B.push(Object.assign({ type: "mcq" }, o));
const D = o => B.push(Object.assign({ type: "dnd" }, o));
const ol = (...xs) => `<ol>${xs.map(x => `<li>${x}</li>`).join("")}</ol>`;
const f = s => `<span class="f">${s}</span>`;
const tbl = (head, rows) => `<div class="nq-tw"><table class="nq-t"><thead><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const mem = rows => tbl(["Address", "Contents"], rows);
// a figure from the slides (cropped from the deck) or drawn here; shown under the question, click to enlarge
const img = (file, alt) => `<img src="data/numq-fig/${file}" alt="${alt}">`;
// a figure inside a solution (from the official solution sheet or the slides), click to enlarge
const sfig = (file, alt, cap) => `<figure class="nq-fig pic sol" data-a="zoom" tabindex="0" role="button" aria-label="Figure. Click to enlarge.">${img(file, alt)}${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
// a theory / draw / explain PYQ, kept as written in the paper: read, answer on paper, check the solution, mark it done
const O = o => B.push(Object.assign({ type: "open", src: "pyq" }, o));
const OFF = "Official solution (EST solution sheet)", MINE = "Written from your slides: no official solution was released for this paper";
const ptbl = (head, rows) => tbl(head, rows).replace('class="nq-t"', 'class="nq-t prose"');

/* ================================================================ UNIT 1 */
M({ id: "s1-239", u: 1, t: "1.1", src: "slides", ref: "Number System deck · Example 1",
  q: "Convert (239)<sub>10</sub> to binary.", a: "11101111", w: ["11110111", "11101011", "11011111"],
  sol: ol("Divide by 2 repeatedly and keep the remainders: 239 → 119 r1 → 59 r1 → 29 r1 → 14 r1 → 7 r0 → 3 r1 → 1 r1 → 0 r1.", `Read the remainders bottom-up: ${f("(239)₁₀ = (11101111)₂")}`, "Check: 128 + 64 + 32 + 8 + 4 + 2 + 1 = 239.") });
M({ id: "s1-37", u: 1, t: "1.1", src: "slides", ref: "Number System deck · Example 4",
  q: "Convert (37.0625)<sub>10</sub> to binary.", a: "100101.0001", w: ["100101.001", "100110.0001", "100101.0011"],
  sol: ol("Integer part 37 by repeated ÷2 → 100101.", "Fraction 0.0625 by repeated ×2: 0.125 → 0, 0.25 → 0, 0.5 → 0, 1.0 → 1.", `${f("(37.0625)₁₀ = (100101.0001)₂")}`) });
M({ id: "s1-634", u: 1, t: "1.1", src: "slides", ref: "Number System deck · Example 3",
  q: "Convert (.634)<sub>10</sub> to binary, keeping the first five fraction bits.", a: ".10100", w: [".10110", ".10010", ".11010"],
  sol: ol(".634 × 2 = 1.268 → 1", ".268 × 2 = 0.536 → 0", ".536 × 2 = 1.072 → 1", ".072 × 2 = 0.144 → 0", ".144 × 2 = 0.288 → 0", `Read top-down: ${f("(.634)₁₀ ≈ (.10100…)₂")} (it does not terminate).`) });
D({ id: "s1-b2d", u: 1, t: "1.1", src: "slides", ref: "Number System deck · Examples slide",
  q: "Drag the decimal value onto each binary number.",
  parts: [["(101011)₂", "43"], ["(.0101)₂", ".3125"], ["(101.11)₂", "5.75"]], dec: ["45", ".625", "5.5"],
  sol: ol(`101011 = 32 + 8 + 2 + 1 = ${f("43")}`, `.0101 = 0×2⁻¹ + 1×2⁻² + 0×2⁻³ + 1×2⁻⁴ = .25 + .0625 = ${f(".3125")}`, `101.11 = 4 + 1 + .5 + .25 = ${f("5.75")}`) });
D({ id: "s1-b2h", u: 1, t: "1.1", src: "slides", ref: "Number System deck · Binary to hex example",
  q: "Group the bits in fours (outward from the binary point) and drag the matching hexadecimal value onto each number.",
  parts: [["(1011 0100 0011)₂", "B43"], ["(10 1010 0001)₂", "2A1"], ["(.1000 010)₂", ".84"], ["(101.0101 111)₂", "5.5E"]], dec: ["B34", "2A8", ".42", "5.57"],
  sol: ol("Integer part: group from the point leftward; fraction part: group from the point rightward, padding with 0s.", `1011 0100 0011 → B 4 3 = ${f("B43")}`, `0010 1010 0001 → ${f("2A1")}`, `.1000 0100 → ${f(".84")}`, `0101 . 0101 1110 → ${f("5.5E")}`) });
M({ id: "s1-1c", u: 1, t: "1.1", src: "slides", ref: "Number System deck · Hex to decimal",
  q: "What is (1C)<sub>16</sub> in decimal?", a: "28", w: ["18", "30", "12"],
  sol: ol("(1C)₁₆ = (0001 1100)₂", `= 2⁴ + 2³ + 2² = 16 + 8 + 4 = ${f("28")}`) });
M({ id: "s1-3a5", u: 1, t: "1.1", src: "slides", ref: "Number System deck · Hex to binary",
  q: "Convert (3A5)<sub>16</sub> to binary.", a: "0011 1010 0101", w: ["0011 1010 1010", "0011 0101 0101", "1100 1010 0101"],
  sol: ol("Replace every hex digit with its 4-bit code.", `3 → 0011, A → 1010, 5 → 0101 → ${f("0011 1010 0101")}`) });

D({ id: "p1-signed16", u: 1, t: "1.2", src: "pyq", ref: "EST July 2025 · Q2.A",
  q: "Represent the decimal numbers in 16-bit sign-magnitude and 16-bit 2's complement. Drag a pattern onto each slot.",
  parts: [["+512, sign-magnitude", "0000 0010 0000 0000"], ["+512, 2's complement", "0000 0010 0000 0000"], ["−29, sign-magnitude", "1000 0000 0001 1101"], ["−29, 2's complement", "1111 1111 1110 0011"]],
  dec: ["1111 1111 1110 0010", "1000 0010 0000 0000"],
  sol: ol(`+512 = 2⁹ → ${f("0000 0010 0000 0000")}. A positive number looks the same in both systems.`, `29 = 0000 0000 0001 1101. Sign-magnitude sets the MSB: ${f("1000 0000 0001 1101")}`, `2's complement: invert (1111 1111 1110 0010, that is the 1's complement) and add 1 → ${f("1111 1111 1110 0011")}`) });
D({ id: "p1-add8", u: 1, t: "1.2", src: "pyq", ref: "EST July 2025 · Q2.B",
  q: "Using 8-bit 2's complement, drag the 8-bit result of each calculation onto it.",
  parts: [["6 + 13", "00010011"], ["−6 + 13", "00000111"], ["6 − 13", "11111001"], ["−6 − 13", "11101101"]], dec: ["11111000", "11101100"],
  sol: ol("6 = 00000110, 13 = 00001101, −6 = 11111010, −13 = 11110011.", `6 + 13: 00000110 + 00001101 = ${f("00010011")} = 19`, `−6 + 13: 11111010 + 00001101 = 1 00000111 → drop the carry → ${f("00000111")} = 7`, `6 − 13 = 6 + (−13): 00000110 + 11110011 = ${f("11111001")} = −7`, `−6 − 13: 11111010 + 11110011 = 1 11101101 → ${f("11101101")} = −19`, "No overflow in any case: every result fits in −128 … +127.") });
M({ id: "s1-neg4", u: 1, t: "1.2", src: "slides", ref: "Number System deck · 2's complement, n = 4",
  q: "In 4-bit 2's complement, what is the pattern for −4?", a: "1100", w: ["1011", "0100", "1101"],
  sol: ol("+4 = 0100.", "1's complement: 1011 (this is −4 in 1's complement).", `Add 1: ${f("1100")} = −4 in 2's complement.`) });

M({ id: "s1-ieee45", u: 1, t: "1.3", src: "slides", ref: "Floating Point deck · IEEE-754 representation",
  q: "4.5 is stored in IEEE 754 single precision. What is the 32-bit pattern in hex?", a: "4090 0000", w: ["4110 0000", "4048 0000", "3F90 0000"],
  sol: ol("4.5 = 100.1₂ = 1.001 × 2² (the leading 1 is implied, so only 001 is stored).", "Sign 0; biased exponent 2 + 127 = 129 = 1000 0001.", "Mantissa: 001 followed by twenty 0s.", `0 10000001 00100000000000000000000 = 0100 0000 1001 0000 … = ${f("4090 0000₁₆")}`) });

D({ id: "p1-bool", u: 1, t: "1.4", src: "pyq", ref: "EST July 2026 · Q01.A",
  q: "Simplify each expression to the fewest literals using Boolean algebra. Drag the result onto each one.",
  parts: [["F1 = AB + A'C + BC", "AB + A'C"], ["F2 = (A + B)(A + B')(A' + C)", "AC"], ["F3 = [(A + B)(A' + C)]' + A'C'", "C' + A'B'"]], dec: ["A + C", "A'C'", "BC + A'C"],
  sol: ol(`F1: BC is the consensus term of AB and A'C, so it is redundant (consensus theorem): ${f("F1 = AB + A'C")}`, `F2: (A + B)(A + B') = A + BB' = A (distributive, complement). Then A(A' + C) = AA' + AC = ${f("AC")}`, `F3: (A + B)(A' + C) = AC + A'B (consensus drops BC). Its complement by De Morgan: (A' + C')(A + B') = A'B' + AC'. Add A'C': A'B' + AC' + A'C' = A'B' + C'(A + A') = ${f("C' + A'B'")}`) });

M({ id: "s1-5var", u: 1, t: "1.5", src: "slides", ref: "5-variable K-map notes · Self test Q2",
  q: "In the 5-variable reflection map (ABCDE, Gray-coded across CDE), which cell is the reflection of 11011 about the centre line?", a: "11111", w: ["11001", "01011", "11010"],
  sol: ol("The reflection map mirrors the CDE Gray code about the vertical centre: 000 ↔ 100, 001 ↔ 101, 011 ↔ 111, 010 ↔ 110.", `AB stays 11, CDE = 011 reflects to 111, so the partner is ${f("11111")}. Cells that are mirror images are adjacent and can be grouped.`) });

M({ id: "s1-lt3", u: 1, t: "1.6", src: "slides", ref: "Numericals of Half & Full Adder · Q1",
  q: "A circuit has three inputs x, y, z and one output that is 1 when the binary value of the inputs is less than 3. What is the simplified output?", a: "F = x'y' + x'z'", w: ["F = x'y' + y'z'", "F = x'(y + z)", "F = x'y'z' + x'yz'"],
  sol: ol("Inputs less than 3 are 000, 001, 010 → F = Σm(0, 1, 2).", "K-map: m0 + m1 → x'y'; m0 + m2 → x'z'.", `${f("F = x'y' + x'z'")}`) });
M({ id: "s1-maj", u: 1, t: "1.6", src: "slides", ref: "Numericals of Half & Full Adder · Q2",
  q: "Design a three-input majority function (output 1 when more inputs are 1 than 0).", a: "F = xy + yz + xz", w: ["F = xyz", "F = x ⊕ y ⊕ z", "F = xy + z"],
  sol: ol("F = 1 for 011, 101, 110, 111 → Σm(3, 5, 6, 7).", "Each pair of adjacent 1s on the K-map gives one term: m3+m7 → yz, m5+m7 → xz, m6+m7 → xy.", `${f("F = xy + yz + xz")} (also the carry of a full adder).`) });
D({ id: "s1-pm1", u: 1, t: "1.6", src: "slides", ref: "Numericals of Half & Full Adder · Q3",
  q: "Inputs x, y, z; outputs A, B, C. For inputs 0–3 the output is one more than the input; for 4–7 it is one less. Drag the simplified expression onto each output.",
  parts: [["A", "xy + xz + yz"], ["B", "x ⊕ y ⊕ z"], ["C", "z'"]], dec: ["x'z", "xyz", "y'"],
  sol: ol("Truth table, input → output: 0→1, 1→2, 2→3, 3→4, 4→3, 5→4, 6→5, 7→6.", `A = 1 for inputs 3, 5, 6, 7 → ${f("A = xy + xz + yz")}`, `B = 1 for inputs 1, 2, 4, 7 → odd number of 1s → ${f("B = x ⊕ y ⊕ z")}`, `C = 1 for inputs 0, 2, 4, 6 → ${f("C = z'")}`) });

M({ id: "s1-mux2", u: 1, t: "1.8", src: "slides", ref: "Multiplexer deck · Questions on Multiplexer",
  q: "Consider the two cascaded 2-to-1 multiplexers shown in the figure. What is the minimal sum of products form of the output X?",
  fig: img("mux2.png", "Two cascaded 2-to-1 MUXes: MUX 1 has inputs 0 and R with select P; MUX 2 has inputs R′ and the MUX 1 output with select Q"),
  a: "Q'R' + PQR", w: ["P'Q' + PQR", "P'Q + QR", "PQ + P'Q'R"],
  sol: ol("MUX 1: inputs 0 (line 0) and R (line 1), select P → output = P'·0 + P·R = PR.", "MUX 2: inputs R' (line 0) and the MUX 1 output (line 1), select Q → X = Q'·R' + Q·(PR).", `${f("X = Q'R' + PQR")} (option d on the slide).`) });
M({ id: "s1-mux3", u: 1, t: "1.8", src: "slides", ref: "Multiplexer deck · Question 3",
  q: "The output of the circuit shown below is:",
  fig: img("mux3.png", "Three 2:1 MUXes in a chain with selects 1, 0, 1; the second MUX's line 0 input is X and the third MUX's line 0 input is A"),
  a: "X", w: ["0", "1", "A"],
  sol: ol("MUX 1 (select 1) passes its line-1 input: 1. That goes to line 1 of MUX 2.", "MUX 2 has select 0, so it passes its line-0 input, X.", "MUX 3 has select 1, so it passes its line-1 input, which is MUX 2's output X.", `Output = ${f("X")} (option c on the slide).`) });
M({ id: "s1-dec416", u: 1, t: "1.9", src: "slides", ref: "Decoder deck · 4 to 16 line decoder",
  q: "How many 3-to-8 line decoders are needed to build a 4-to-16 line decoder?", a: "2", w: ["4", "3", "1"],
  sol: ol("Required number of lower-order decoders = m₂ / m₁ (outputs needed ÷ outputs per decoder).", `16 / 8 = ${f("2")}; the fourth input A3 enables one decoder or the other.`) });

/* ================================================================ UNIT 2 */
D({ id: "p2-mux6", u: 2, t: "2.1", src: "pyq", ref: "EST Dec 2025 · Q4.(a)",
  q: "Five mutually exclusive timing variables T0–T4 drive a 6-to-1 MUX into R5 (input 5 is used when none is active). Drag the select code M2 M1 M0 onto each case.",
  parts: [["T0: R5 ← R0", "000"], ["T1: R5 ← R1", "001"], ["T2: R5 ← R2 + R3", "010"], ["T3: R5 ← R4 ∧ R1", "011"], ["T4: R5 ← MUX-A output", "100"], ["None active", "101"]], dec: ["110", "111"],
  off: true,
  sol: tbl(["T0", "T1", "T2", "T3", "T4", "Active transfer", "MUX input", "M2 M1 M0"], [["1", "0", "0", "0", "0", "R5 ← R0", "I0", "000"], ["0", "1", "0", "0", "0", "R5 ← R1", "I1", "001"], ["0", "0", "1", "0", "0", "R5 ← R2 + R3", "I2", "010"], ["0", "0", "0", "1", "0", "R5 ← R4 ∧ R1", "I3", "011"], ["0", "0", "0", "0", "1", "R5 ← MUX-A(R0…R3)", "I4", "100"], ["0", "0", "0", "0", "0", "none (inactive)", "I5", "101"]])
    + ol("The timing variables are mutually exclusive, so each gets its own input of the final 6-to-1 MUX; the sixth input I5 is used when no transfer is active.", `Equations (official): ${f("M2 = T4 + T0′T1′T2′T3′T4′")}, ${f("M1 = T2 + T3")}, ${f("M0 = T1 + T3")}, ${f("LD5 = T0 + T1 + T2 + T3 + T4")}.`, "Strictly the 101 row also needs M0 = 1 when no T is active, but R5 does not load then (LD5 = 0), so the official sheet drops that term.") });
D({ id: "p2-mux6eq", u: 2, t: "2.1", src: "pyq", ref: "EST Dec 2025 · Q4.(a) B",
  q: "Same datapath: T0: R5 ← R0, T1: R5 ← R1, T2: R5 ← R2 + R3, T3: R5 ← R4 ∧ R1, T4: R5 ← MUX-A(R0…R3), mutually exclusive, into a 6-to-1 MUX (I5 used when none is active) with load enable LD5. Drag the logic equation onto each signal (official answers, from minterms).",
  parts: [["M2", "T4 + T0′T1′T2′T3′T4′"], ["M1", "T2 + T3"], ["M0", "T1 + T3"], ["LD5", "T0 + T1 + T2 + T3 + T4"]], dec: ["T3 + T4", "T0 + T2", "T1 + T2 + T4"],
  off: true,
  sol: ol("From the truth table: T0 → 000, T1 → 001, T2 → 010, T3 → 011, T4 → 100, none → 101.", "M2 is 1 for T4 and for the “none” row → M2 = T4 + T0′T1′T2′T3′T4′.", "M1 is 1 for T2 and T3 → M1 = T2 + T3. M0 is 1 for T1 and T3 → M0 = T1 + T3 (the official sheet leaves out the “none” term, since R5 does not load then).", "R5 loads only when a transfer is commanded → LD5 = T0 + T1 + T2 + T3 + T4.") });
D({ id: "s2-t0t3", u: 2, t: "2.1", src: "slides", ref: "Unit 2 deck · Exercise Q2",
  q: "The outputs of four 8-bit registers R0–R3 go through a 4-to-1 MUX into R5. Timing variables T0–T3 (mutually exclusive) select the transfers T0: R5 ← R0, T1: R5 ← R1, T2: R5 ← R2, T3: R5 ← R3. Drag the logic onto the MUX select inputs and R5's load input.",
  fig: `<svg viewBox="0 0 420 205" width="420" role="img" aria-label="R0 to R3 feed inputs 0 to 3 of a 4 by 1 MUX whose output goes to R5; S1, S0 and the Load of R5 are unknown"><g fill="none" stroke="currentColor" stroke-width="2">${["R0","R1","R2","R3"].map((r,i)=>`<rect x="12" y="${16+i*44}" width="52" height="30" rx="3"/><path d="M64 ${31+i*44}H150V${50+i*22}H176"/>`).join("")}<rect x="176" y="30" width="96" height="106" rx="4"/><path d="M272 83H318"/><path d="M318 77l8 6-8 6" fill="currentColor"/><rect x="326" y="56" width="70" height="54" rx="3"/><path d="M206 136V166M244 136V166M361 110V166"/></g><g fill="currentColor" style="font:600 15px Inter,sans-serif">${["R0","R1","R2","R3"].map((r,i)=>`<text x="38" y="${37+i*44}" text-anchor="middle">${r}</text>`).join("")}<text x="226" y="70" text-anchor="middle">4 × 1</text><text x="226" y="90" text-anchor="middle">MUX</text>${[0,1,2,3].map(i=>`<text x="182" y="${54+i*22}" style="font-size:12px">${i}</text>`).join("")}<text x="198" y="130" style="font-size:12px">S1</text><text x="236" y="130" style="font-size:12px">S0</text><text x="361" y="88" text-anchor="middle">R5</text><text x="200" y="188" text-anchor="middle" fill="#e0504a">S1 = ?</text><text x="262" y="188" text-anchor="middle" fill="#e0504a">S0 = ?</text><text x="361" y="188" text-anchor="middle" fill="#e0504a">Load = ?</text></g></svg>`,
  parts: [["Select S1", "T2 + T3"], ["Select S0", "T1 + T3"], ["Load of R5", "T0 + T1 + T2 + T3"]], dec: ["T0 + T2", "T1 + T2", "T0 · T3"],
  sol: tbl(["T0", "T1", "T2", "T3", "S1", "S0", "Load"], [["0", "0", "0", "0", "x", "x", "0"], ["1", "0", "0", "0", "0", "0", "1"], ["0", "1", "0", "0", "0", "1", "1"], ["0", "0", "1", "0", "1", "0", "1"], ["0", "0", "0", "1", "1", "1", "1"]])
    + ol(`Sum of products from the table: ${f("S1 = T2 + T3")}, ${f("S0 = T1 + T3")}.`, `R5 must load whichever T is active → ${f("Load = T0 + T1 + T2 + T3")} (an OR gate).`)
    + `<figure class="nq-fig sol">${img("u2q2sol.png", "Slide solution: R0 to R3 into a 4 by 1 MUX, OR gates make S1 = T2 + T3 and S0 = T1 + T3, and a four-input OR drives the Load of R5")}<figcaption>The slide's final diagram</figcaption></figure>` });
M({ id: "s2-cond", u: 2, t: "2.1", src: "slides", ref: "Unit 2 deck · Exercise Q3",
  q: "Write “If (P = 1) then (R1 ← R2) else if (Q = 1) then (R1 ← R3)” as register transfers with control functions.", a: "P: R1 ← R2,  P'Q: R1 ← R3", w: ["P: R1 ← R2,  Q: R1 ← R3", "PQ: R1 ← R2,  P'Q': R1 ← R3", "P + Q: R1 ← R2 + R3"],
  sol: ol("The first transfer happens whenever P = 1.", "The second may only happen when P = 0 and Q = 1, so its control function is P'Q.", `${f("P: R1 ← R2,  P'Q: R1 ← R3")}`) });

D({ id: "s2-bus16", u: 2, t: "2.2", src: "slides", ref: "Unit 2 deck · Exercise Q6",
  q: "A common bus for 16 registers of 32 bits each is built with multiplexers. Drag the answer onto each question.",
  parts: [["Size of each MUX", "16 × 1"], ["Selection inputs per MUX", "4"], ["Number of MUXes", "32"]], dec: ["32 × 1", "5", "16"],
  sol: ol("Rule: N registers of K bits need K multiplexers, each N × 1.", `One MUX per bit position → ${f("32")} MUXes, each ${f("16 × 1")}.`, `16 inputs need log₂16 = ${f("4")} selection lines.`) });
M({ id: "s2-ctoa", u: 2, t: "2.2", src: "slides", ref: "Unit 2 deck · Exercise Q4",
  fig: img("u2q4.png", "Bus system for four registers A, B, C, D built from four 4 by 1 MUXes with selects S1 S0"),
  q: "What has to be done to the bus system in the figure to transfer information from register C to register A? (The MUXes select A = 00, B = 01, C = 10, D = 11.)", a: "S1S0 = 10, enable LOAD of A, clock", w: ["S1S0 = 00, enable LOAD of C", "S1S0 = 01, enable LOAD of A", "S1S0 = 11, enable LOAD of A"],
  sol: ol("Connect the 4-line bus to the inputs of every register and give each register a load control.", `Put C on the bus with ${f("S1S0 = 10")}, enable A's load input and apply a clock pulse.`) });

D({ id: "s2-addsub", u: 2, t: "2.3", src: "slides", ref: "Unit 2 deck · Exercise Q12",
  fig: img("u2q12.png", "4-bit adder-subtractor: four full adders, each B input XORed with M, M also feeds C0"),
  q: "The adder-subtractor circuit shown has the following values for mode M and inputs A and B. In each case, drag the outputs S3 S2 S1 S0 and C4 onto it. (M = 0 adds; M = 1 computes A + B′ + 1.)",
  parts: [["M = 0, A = 0111, B = 0110", "1101 · C4 = 0"], ["M = 0, A = 1000, B = 1001", "0001 · C4 = 1"], ["M = 1, A = 1100, B = 1000", "0100 · C4 = 1"], ["M = 1, A = 0101, B = 1010", "1011 · C4 = 0"], ["M = 1, A = 0000, B = 0001", "1111 · C4 = 0"]],
  dec: ["1101 · C4 = 1", "0100 · C4 = 0"],
  sol: ol("M = 0: plain addition. 0111 + 0110 = 1101, no carry. 1000 + 1001 = 1 0001.", "M = 1: B is complemented and C0 = 1. 1100 − 1000: 1100 + 0111 + 1 = 1 0100 (C4 = 1 means no borrow).", "0101 − 1010: 0101 + 0101 + 1 = 0 1011 (C4 = 0, a borrow).", "0000 − 0001: 0000 + 1110 + 1 = 0 1111.") });
M({ id: "s2-dec", u: 2, t: "2.3", src: "slides", ref: "Unit 2 deck · Exercise Q13",
  q: "A 4-bit decrementer is built from four full adders. What constant is added to A?", a: "1111", w: ["0001", "1110", "1000"],
  sol: ol("A − 1 = A + (2's complement of 0001).", `2's complement of 0001 = ${f("1111")}, so each full adder gets Bi = 1 and C0 = 0.`) });
D({ id: "s2-arith", u: 2, t: "2.3", src: "slides", ref: "Unit 2 deck · Exercise Q15",
  q: "An arithmetic circuit with selection S and input carry Cin gives D = A + B, A + 1, A − 1, A + B' + 1. Each stage is a full adder with X = A. Drag the Y input onto each case.",
  parts: [["S = 0, Cin = 0 (A + B)", "B"], ["S = 0, Cin = 1 (A + 1)", "0"], ["S = 1, Cin = 0 (A − 1)", "1 (all 1s)"], ["S = 1, Cin = 1 (A + B' + 1)", "B'"]], dec: ["A", "B + 1"],
  sol: ol("D = X + Y + Cin with X = A.", "A + B → Y = B with Cin = 0.", "A + 1 → Y = 0 with Cin = 1.", "A − 1 = A + 1111 → Y = all 1s with Cin = 0.", "A + B' + 1 → Y = B' with Cin = 1. A 4-to-1 MUX on (S, Cin) produces Y.") });

M({ id: "s2-xor", u: 2, t: "2.4", src: "slides", ref: "Unit 2 deck · Logic microoperations example",
  q: "R1 = 1010 and R2 = 1100. After P: R1 ← R1 ? R2, R1 = 0110. Which logic microoperation was it?", a: "XOR (R1 ← R1 ⊕ R2)", w: ["OR", "AND", "NAND"],
  sol: ol("Compare bit by bit: 1⊕1 = 0, 0⊕1 = 1, 1⊕0 = 1, 0⊕0 = 0 → 0110.", `${f("Exclusive-OR")}: the result has a 1 exactly where the bits differ.`) });
D({ id: "s2-findB", u: 2, t: "2.4", src: "slides", ref: "Unit 2 deck · Exercise Q18",
  q: "Register A = 11011001. Drag the logic microoperation and the value of B that change A to each target.",
  parts: [["(a) target 01101101: operation", "XOR"], ["(a) value of B", "10110100"], ["(b) target 11111101: operation", "OR"], ["(b) value of B", "11111101"]], dec: ["AND", "01001011"],
  sol: ol(`(a) The bits that must flip are where A and the target differ: 11011001 ⊕ 01101101 = ${f("10110100")}; use ${f("XOR")} (selective complement).`, `(b) The target only turns bits on, so ${f("OR")} (selective set) with B = ${f("11111101")} works.`) });
D({ id: "p2-r1r2", u: 2, t: "2.4", src: "pyq", ref: "EST July 2026 · Q01.B",
  q: "R1 = 1101 0110, R2 = 0110 1011. Each operation is applied to the original R1. Drag the new R1 onto each.",
  parts: [["Selective-set with R2", "1111 1111"], ["Selective-complement with R2", "1011 1101"], ["Mask (clear) with R2", "0100 0010"], ["Circular shift left, then circular shift right", "1101 0110"]], dec: ["1001 0100", "1010 1101"],
  sol: ol(`Selective set = OR: 1101 0110 ∨ 0110 1011 = ${f("1111 1111")}`, `Selective complement = XOR: ${f("1011 1101")}`, `Mask = AND (clears bits where R2 has 0s): ${f("0100 0010")}`, `cil then cir undo each other: R1 is back to ${f("1101 0110")}`) });

D({ id: "s2-shifts", u: 2, t: "2.5", src: "slides", ref: "Unit 2 deck · Shift examples",
  q: "R1 = 1001 1001. Drag the result of each single shift onto it.",
  parts: [["Logical shift left", "0011 0010"], ["Logical shift right", "0100 1100"], ["Circular shift left", "0011 0011"], ["Arithmetic shift right", "1100 1100"]], dec: ["1100 1101", "0001 1001"],
  sol: ol("shl: drop the MSB, a 0 enters on the right → 0011 0010.", "shr: drop the LSB, a 0 enters on the left → 0100 1100.", "cil: the MSB (1) comes round to the right → 0011 0011.", "ashr: the sign bit is copied in on the left → 1100 1100.") });
D({ id: "s2-ash", u: 2, t: "2.5", src: "slides", ref: "Unit 2 deck · Exercise Q20",
  q: "An 8-bit register holds 1001 1100. Drag the answers.",
  parts: [["After arithmetic shift right", "1100 1110"], ["After arithmetic shift left", "0011 1000"], ["Overflow on the left shift?", "Yes, the sign changes"]], dec: ["0100 1110", "No overflow", "1011 1000"],
  sol: ol(`ashr keeps the sign bit and copies it: ${f("1100 1110")} (−100 → −50).`, `ashl shifts in a 0: ${f("0011 1000")}.`, "The number was negative and is now positive: the bit shifted into the sign position differs from the old sign, so overflow occurs (V = R7 ⊕ R6 before the shift = 1 ⊕ 0).") });
D({ id: "s2-seq", u: 2, t: "2.5", src: "slides", ref: "Unit 2 deck · Exercise Q21",
  q: "Starting from R = 1101 1101, apply the shifts in order. Drag the value of R after each step.",
  parts: [["1. Logical shift left", "1011 1010"], ["2. Circular shift right", "0101 1101"], ["3. Logical shift right", "0010 1110"], ["4. Circular shift left", "0101 1100"]], dec: ["1011 1011", "0010 1111"],
  sol: ol("shl: 1101 1101 → 1011 1010", "cir: the LSB 0 goes to the left → 0101 1101", "shr: → 0010 1110", "cil: the MSB 0 goes to the right → 0101 1100") });
M({ id: "s2-shifter", u: 2, t: "2.5", src: "slides", ref: "Unit 2 deck · Exercise Q22",
  q: "What is the value of output H in the figure if input A is 1001, S = 1, I<sub>R</sub> = 1 and I<sub>L</sub> = 0? Give H as H0 H1 H2 H3.",
  fig: img("u2q22.png", "4-bit combinational shifter of four MUXes with its function table: S = 0 gives H0 to H3 = IR, A0, A1, A2; S = 1 gives A1, A2, A3, IL"),
  a: "H0 H1 H2 H3 = 0 0 1 0", w: ["H0 H1 H2 H3 = 1 0 0 1", "H0 H1 H2 H3 = 1 1 0 0", "H0 H1 H2 H3 = 0 1 0 0"],
  sol: ol("A = 1001 means A0 = 1, A1 = 0, A2 = 0, A3 = 1.", "S = 1 selects the second row of the function table: H0 = A1, H1 = A2, H2 = A3, H3 = I<sub>L</sub>.", `H0 = 0, H1 = 0, H2 = 1, H3 = 0 → ${f("H0 H1 H2 H3 = 0 0 1 0")}. I<sub>R</sub> is only used when S = 0.`) });

D({ id: "s2-q19", u: 2, t: "2.6", src: "slides", ref: "Unit 2 deck · Exercise Q19",
  q: "AR = 11110010, BR = 11111111, CR = 10111001, DR = 11101010. Execute: AR ← AR + BR; CR ← CR ∧ DR, BR ← BR + 1; AR ← AR − CR. Drag the final value onto each register.",
  parts: [["AR", "01001001"], ["BR", "00000000"], ["CR", "10101000"], ["DR", "11101010"]], dec: ["11110001", "11111111"],
  sol: ol("AR + BR = 11110010 + 11111111 = 1 11110001 → AR = 11110001.", "CR ∧ DR = 10101000; BR + 1 = 00000000 (wraps round).", "AR − CR = 11110001 − 10101000 = 01001001.", `Final: ${f("AR = 01001001, BR = 00000000, CR = 10101000, DR = 11101010")}`) });

/* ================================================================ UNIT 3 */
D({ id: "s3-256k", u: 3, t: "3.1", src: "slides", ref: "Unit 3 deck · Exercise (Mano 5-1)",
  q: "Memory: 256K words of 32 bits. An instruction in one word has an indirect bit, an opcode, a register code for one of 64 registers, and an address. Drag the field widths.",
  parts: [["Address part", "18 bits"], ["Register code", "6 bits"], ["Indirect bit", "1 bit"], ["Opcode", "7 bits"], ["Data inputs of the memory", "32 bits"]], dec: ["8 bits", "16 bits"],
  sol: ol("256K = 2⁸ × 2¹⁰ = 2¹⁸ → address 18 bits; 64 = 2⁶ → register code 6 bits.", "Opcode = 32 − (18 + 6 + 1) = 7 bits.", "Data inputs = word size = 32 bits; address inputs = 18 bits.") });
D({ id: "s3-2k24", u: 3, t: "3.1", src: "slides", ref: "Unit 3 · Question.pptx",
  q: "Memory: 2K words of 24 bits. An instruction has a mode bit, an opcode, a register code for one of 60 registers, and a signed immediate operand as wide as an address. Drag the answers.",
  parts: [["Opcode bits", "6"], ["Register code bits", "6 "], ["Immediate operand range", "−1024 … +1023"], ["Memory data / address inputs", "24 / 11"]], dec: ["5", "−2048 … +2047", "24 / 12"],
  sol: ol("2K = 2¹¹ → 11 address bits, so the immediate operand is 11 bits.", "60 registers need 6 bits (2⁶ = 64).", "Opcode = 24 − 1 − 6 − 11 = 6 bits.", "An 11-bit signed operand spans −2¹⁰ … 2¹⁰ − 1 = −1024 … +1023.", "Data inputs 24 bits, address inputs 11 bits.") });
M({ id: "s3-refs", u: 3, t: "3.1", src: "slides", ref: "Unit 3 deck · Exercise",
  q: "How many memory references does the basic computer need to fetch and execute a direct and an indirect memory-reference instruction (operand read)?", a: "Direct 2, indirect 3", w: ["Direct 1, indirect 2", "Direct 2, indirect 2", "Direct 3, indirect 4"],
  sol: ol("Direct: one read for the instruction, one for the operand → 2.", "Indirect: instruction, then the effective address, then the operand → 3.") });

D({ id: "p3-regs", u: 3, t: "3.2", src: "pyq", ref: "EST Dec 2024 · Q2.B",
  q: "A basic computer has a memory of 8192 words, each 32 bits. Drag the size of each register.",
  parts: [["PC", "13 bits"], ["AR", "13 bits "], ["DR", "32 bits"], ["IR", "32 bits "], ["AC", "32 bits  "], ["INPR / OUTR", "8 bits"]], dec: ["12 bits", "16 bits"],
  off: true,
  sol: ol("8192 words = 2¹³ → every memory address needs 13 bits.",
    "PC (address of the next instruction): 13 bits. AR (address for a memory read/write): 13 bits.",
    "DR (data read from / written to memory): 32 bits. TR (temporary storage): 32 bits. IR (the current instruction): 32 bits. AC (the accumulator, intermediate results): 32 bits.",
    "INPR (input character from the input device): 8 bits. OUTR (output character for the output device): 8 bits.") });
M({ id: "s3-swap", u: 3, t: "3.2", src: "slides", ref: "Unit 3 deck · Exercise 4(d) (Fig. 5-4)",
  q: "In the bus system of Fig. 5-4, AC ← DR and DR ← AC are to be done simultaneously. What bus select S2 S1 S0 is applied, and what else happens?",
  fig: img("u3fig54.png", "Fig. 5-4: basic computer registers on a 16-bit common bus; bus select codes 1 AR, 2 PC, 3 DR, 4 AC, 5 IR, 6 TR, 7 memory"),
  a: "100 (AC on the bus); load DR and AC; the adder transfers DR to AC", w: ["011 (DR on the bus); load AC only", "111 (memory on the bus); load DR and AC", "100 (AC on the bus); load DR now, AC on the next clock"],
  sol: ol("Bus selects: 1 AR, 2 PC, 3 DR, 4 AC, 5 IR, 6 TR, 7 memory.", `AC goes on the bus (${f("S2S1S0 = 100")}) and LD of DR is enabled, so DR ← AC.`, "In the same clock, DR's old value passes through the adder-logic circuit (transfer DR to AC) and LD of AC is enabled, so AC ← DR.", "Both happen on the same clock edge, which is why the swap needs only one cycle.") });
D({ id: "s3-busctl", u: 3, t: "3.2", src: "slides", ref: "Unit 3 deck · Exercise 3 (Fig. 5-4)",
  q: "The following control inputs are active in the bus system of Fig. 5-4. For each case, drag the register transfer executed at the next clock transition.<br>(a) S2S1S0 = 111, LD of IR, memory Read · (b) 110, LD of PC · (c) 100, LD of DR, memory Write · (d) 000, LD of AC, adder Add",
  fig: img("u3fig54.png", "Fig. 5-4: basic computer registers on a 16-bit common bus; bus select codes 1 AR, 2 PC, 3 DR, 4 AC, 5 IR, 6 TR, 7 memory"),
  parts: [["(a) 111 · LD IR · Read", "IR ← M[AR]"], ["(b) 110 · LD PC", "PC ← TR"], ["(c) 100 · LD DR · Write", "DR ← AC, M[AR] ← AC"], ["(d) 000 · LD AC · Add", "AC ← AC + DR"]],
  dec: ["PC ← IR", "AC ← DR", "M[AR] ← DR"],
  sol: tbl(["", "S2 S1 S0", "LD", "Memory", "Adder", "Transfer"], [["a", "111 (memory)", "IR", "Read", "—", "IR ← M[AR]"], ["b", "110 (TR)", "PC", "—", "—", "PC ← TR"], ["c", "100 (AC)", "DR", "Write", "—", "DR ← AC, M[AR] ← AC"], ["d", "000", "AC", "—", "Add", "AC ← AC + DR"]])
    + ol("The bus carries whatever the select code picks; every register whose LD is on takes it at the clock edge.", "In (c) the AC value on the bus goes into DR and, through the Write, into memory at the address in AR.", "In (d) the adder adds DR to AC and AC loads the sum.") });
D({ id: "s3-hex", u: 3, t: "3.3", src: "slides", ref: "Unit 3 deck · Exercise 6 (Fig. 5-5)",
  q: "Using the instruction formats of Fig. 5-5, drag the hexadecimal code and the meaning onto each 16-bit instruction.<br>(a) 0001 0000 0010 0100 · (b) 1011 0001 0010 0100 · (c) 0111 0000 0010 0000",
  fig: img("u3fig55.png", "Fig. 5-5: memory-reference format I, opcode, 12-bit address; register-reference 0111 plus operation bits; I/O 1111 plus operation bits"),
  parts: [["(a) hex code", "1024"], ["(a) meaning", "ADD 024: AC ← AC + M[024]"], ["(b) hex code", "B124"], ["(b) meaning", "STA I 124: M[M[124]] ← AC"], ["(c) hex code", "7020"], ["(c) meaning", "INC: AC ← AC + 1"]],
  dec: ["3124", "LDA 024: AC ← M[024]", "7200"],
  sol: ol("(a) I = 0, opcode 001 = ADD, address 024 → hex 1024: add the word at address 024 to AC.", "(b) I = 1, opcode 011 = STA, address 124 → hex B124: indirect, so the effective address is M[124]; AC is stored there.", "(c) 0111 with I = 0 is register-reference; bit 5 (hex 020) is INC → 7020: increment AC.") });

D({ id: "s3-rrihex", u: 3, t: "3.3", src: "slides", ref: "Unit 3 deck · Register-reference solution",
  q: "Drag the hexadecimal instruction code onto each register-reference instruction.",
  parts: [["CMA", "7200"], ["CIR", "7080"], ["CIL", "7040"], ["INC", "7020"], ["SZA", "7004"], ["HLT", "7001"]], dec: ["7400", "7010"],
  sol: ol("Register-reference: I = 0, opcode 111 → the first hex digit is 7; one bit of B0–B11 picks the operation.", "CLA 7800, CLE 7400, CMA 7200, CME 7100, CIR 7080, CIL 7040, INC 7020, SPA 7010, SNA 7008, SZA 7004, SZE 7002, HLT 7001.") });
M({ id: "s3-932e", u: 3, t: "3.3", src: "slides", ref: "Unit 3 deck · Exercise (PC = 3AF)",
  q: "PC = 3AF and M[3AF] = 932E. Which instruction is fetched next?", a: "ADD, indirect, address 32E", w: ["ADD, direct, address 32E", "LDA, indirect, address 32E", "BUN, indirect, address 932"],
  sol: ol("932E = 1001 0011 0010 1110.", "Bit 15 = 1 → indirect. Bits 14–12 = 001 → ADD. Bits 11–0 = 32E.", `${f("I = 1, ADD 32E")}`) });

D({ id: "s3-cycle", u: 3, t: "3.5", src: "slides", ref: "Unit 3 deck · Exercise (PC = 3AF)",
  q: "PC = 3AF, AC = 7EC3, E = 0. M[3AF] = 932E, M[32E] = 09AC, M[9AC] = 8B9F. Drag each register's value after the instruction is executed.",
  parts: [["PC", "3B0"], ["AR", "9AC"], ["DR", "8B9F"], ["AC", "0A62"], ["IR", "932E"], ["E", "1"]], dec: ["3AF", "32E", "0A61"],
  sol: ol("Fetch: IR ← 932E, PC ← 3B0. Decode: ADD, I = 1, AR ← 32E.", "Indirect: AR ← M[32E] = 9AC.", "Execute: DR ← M[9AC] = 8B9F; AC ← 7EC3 + 8B9F = 1 0A62 → AC = 0A62, E = 1.", "SC is cleared to 0.") });
D({ id: "s3-f2c", u: 3, t: "3.5", src: "slides", ref: "Unit 3 deck · Question (PC = F2C)",
  q: "The initial content of PC is F2C. Memory F2C holds B78F, memory 78F holds 895C and memory 95C holds FAF0. Drag the answers.",
  parts: [["IR after the fetch", "B78F"], ["The instruction", "STA, indirect"], ["Effective address (AR)", "95C"]], dec: ["895C", "LDA, indirect", "78F"],
  sol: ol("Fetch: IR ← M[F2C] = B78F, PC → F2D.", "B78F = 1011 0111 1000 1111: I = 1, opcode 011 = STA, address 78F.", "Indirect cycle: AR ← M[78F] = 895C; AR holds only 12 bits → 95C.", `So ${f("IR = B78F")} and the ${f("EA = 95C")}; STA then writes AC into M[95C].`, "DR: STA never reads memory into DR, so DR keeps whatever it held before (it does not become FAF0).") });

D({ id: "s3-mri", u: 3, t: "3.6", src: "slides", ref: "Unit 3 deck · Exercise (address 021)",
  q: "An instruction at 021 has I = 0 and address 083. M[083] = B8F2, AC = A937. Drag the result of each memory-reference instruction.",
  parts: [["AND", "AC = A832"], ["ADD", "AC = 6229, E = 1"], ["LDA", "AC = B8F2"], ["BUN", "PC = 083"], ["BSA", "M[083] = 022, PC = 084"], ["ISZ", "M[083] = B8F3, PC = 022"]], dec: ["AC = 1A69", "M[083] = 021, PC = 083"],
  sol: tbl(["", "PC", "AR", "DR", "AC", "IR"], [["Initial", "021", "—", "—", "A937", "—"], ["AND", "022", "083", "B8F2", "A832", "0083"], ["ADD", "022", "083", "B8F2", "6229", "1083"], ["LDA", "022", "083", "B8F2", "B8F2", "2083"], ["STA", "022", "083", "—", "A937", "3083"], ["BUN", "083", "083", "—", "A937", "4083"], ["BSA", "084", "084", "—", "A937", "5083"], ["ISZ", "022", "083", "B8F3", "A937", "6083"]]) + "<p>BSA stores the return address (022) at 083 and continues at 084. ISZ makes M[083] = B8F3; it is not 0, so there is no skip.</p>" });
M({ id: "s3-isz", u: 3, t: "3.6", src: "slides", ref: "Unit 3 deck · Exercise (PC = 7FF)",
  q: "PC = 7FF, M[7FF] = EA9F, M[A9F] = 0C35, M[C35] = FFFF. After the instruction runs, what are M[C35] and PC?", a: "M[C35] = 0000, PC = 801", w: ["M[C35] = 0000, PC = 800", "M[A9F] = 0C36, PC = 800", "M[C35] = FFFE, PC = 801"],
  sol: ol("EA9F: I = 1, opcode 110 = ISZ, address A9F. Fetch makes PC = 800.", "Indirect: AR ← M[A9F] = C35.", "DR ← FFFF, DR + 1 = 0000, written back to M[C35].", `The result is 0, so PC is incremented: ${f("PC = 801")}`) });

D({ id: "s3-rri", u: 3, t: "3.7", src: "slides", ref: "Unit 3 deck · Register-reference solution (AC = A937, E = 1)",
  q: "AC = A937 and E = 1. Drag the result of each register-reference instruction (each starts from these values).",
  parts: [["CLA", "AC = 0000"], ["CMA", "AC = 56C8"], ["CME", "E = 0"], ["CIR", "AC = D49B, E = 1"], ["CIL", "AC = 526F, E = 1"], ["INC", "AC = A938"]], dec: ["AC = D49A, E = 1", "AC = 526E, E = 0"],
  sol: ol("A937 = 1010 1001 0011 0111.", "CMA: invert → 0101 0110 1100 1000 = 56C8.", "CIR: E enters AC(15), AC(0) goes to E → 1101 0100 1001 1011 = D49B, E = 1.", "CIL: E enters AC(0), AC(15) goes to E → 0101 0010 0110 1111 = 526F, E = 1.", "INC: A937 + 1 = A938.") });

M({ id: "s3-write", u: 3, t: "3.9", src: "slides", ref: "Unit 3 deck · Exercise 21",
  q: "Which control function drives the memory WRITE input of the basic computer?", a: "D3T4 + D5T4 + D6T6 + RT1", w: ["D3T4 + D5T5 + D6T6", "D0T4 + D1T4 + D2T4", "RT0 + RT1 + RT2"],
  sol: ol("Write whenever a microoperation has the form M[AR] ← …", "STA: D3T4; BSA: D5T4; ISZ: D6T6; interrupt cycle stores the return address at RT1.", `${f("Write = D3T4 + D5T4 + D6T6 + RT1")}`) });

/* ================================================================ UNIT 4 */
M({ id: "q4-shl", u: 4, t: "4.1", src: "pyq", ref: "Quiz-2 2023 (Set A Q8 · Set B Q2)",
  q: "With the 14-bit control word SELA | SELB | SELD | OPR (3, 3, 3, 5 bits), what word gives R4 ← shl R3? (R3 = 011, R4 = 100, shl = 11000)", a: "011 000 100 11000", w: ["100 011 000 11000", "011 100 000 11000", "000 011 100 11000"],
  sol: ol("SELA = source R3 = 011.", "SELB is not used → 000.", "SELD = destination R4 = 100.", "OPR = shl = 11000.", `${f("011 000 100 11000")}`) });
M({ id: "s4-cw", u: 4, t: "4.1", src: "slides", ref: "CPU deck · Bus organization example",
  fig: img("u4cw.png", "Control word SELA, SELB, SELD of 3 bits each and OPR of 5 bits; register encodings 001 R1 to 111 R7; OPR codes such as 00010 ADD, 00101 SUB"),
  q: "Using the control word format and encodings shown, what is the 14-bit control word for R1 ← R2 + R3?", a: "010 011 001 00010", w: ["001 010 011 00010", "010 011 001 00101", "011 010 001 00010"],
  sol: ol("SELA: BUS A ← R2 = 010.", "SELB: BUS B ← R3 = 011.", "SELD: R1 = 001.", "OPR: ADD = 00010.", `${f("010 011 001 00010")}`) });

M({ id: "s4-rpn", u: 4, t: "4.2", src: "slides", ref: "CPU deck · Reverse Polish Notation",
  q: "What is (A + B) * (C * (D + E) + F) in reverse Polish notation?", a: "AB+CDE+*F+*", w: ["AB+CD*E+F+*", "AB+*CDE+F*+", "ABCDE++**F+"],
  sol: ol("Convert the innermost brackets first: D + E → DE+.", "C * (DE+) → CDE+*; then + F → CDE+*F+.", `(AB+) * (…) → ${f("AB+CDE+*F+*")}`) });
M({ id: "s4-42", u: 4, t: "4.2", src: "slides", ref: "CPU deck · Evaluation of arithmetic expression",
  q: "Evaluate 3 4 * 5 6 * + on a stack. What is on top at the end?", a: "42", w: ["30", "47", "12"],
  sol: ol("Push 3, push 4; * → 12.", "Push 5, push 6; * → 30.", `+ → 12 + 30 = ${f("42")}`) });

M({ id: "p4-expand", u: 4, t: "4.3", src: "pyq", ref: "EST July 2025 · Q1.B",
  q: "A computer has 32-bit instructions and 12-bit addresses. There are 250 two-address instructions. How many one-address instructions can be formulated?", a: "24 576", w: ["6", "1 536", "4 096"],
  sol: ol("Two-address format: opcode = 32 − 2 × 12 = 8 bits → 2⁸ = 256 opcodes.", "250 are used, so 6 opcode patterns are left over.", "Each spare pattern expands with the second 12-bit address field as extra opcode bits: 6 × 2¹².", `${f("= 24 576")} one-address instructions.`) });
M({ id: "p4-prog", u: 4, t: "4.3", src: "pyq", ref: "EST July 2025 · Q6",
  q: "X = (A − B + C × (D × E − F)) / (G + H × K). Which reverse Polish form does the zero-address (stack) program follow?", a: "AB−CDE×F−×+GHK×+/", w: ["AB−CDE×F−+×GHK×+/", "ABC−DE×F−×+GHK+×/", "AB−C×DE×F−+GHK×+/"],
  sol: ol(`Numerator: (A − B) + C × ((D × E) − F) → AB− CDE×F−× +. Denominator: G + H × K → GHK×+. Then divide: ${f("AB−CDE×F−×+GHK×+/")}`,
    "Zero-address: PUSH A, PUSH B, SUB, PUSH C, PUSH D, PUSH E, MUL, PUSH F, SUB, MUL, ADD, PUSH G, PUSH H, PUSH K, MUL, ADD, DIV, POP X.",
    "Three-address: MUL R1, D, E · SUB R1, R1, F · MUL R1, R1, C · SUB R2, A, B · ADD R1, R1, R2 · MUL R2, H, K · ADD R2, R2, G · DIV X, R1, R2.",
    "Two-address: MOV R1, D · MUL R1, E · SUB R1, F · MUL R1, C · ADD R1, A · SUB R1, B · MOV R2, H · MUL R2, K · ADD R2, G · DIV R1, R2 · MOV X, R1.",
    "One-address: LOAD H · MUL K · ADD G · STORE T · LOAD D · MUL E · SUB F · MUL C · ADD A · SUB B · DIV T · STORE X.") });

D({ id: "s4-modes", u: 4, t: "4.4", src: "slides", ref: "CPU deck · Addressing modes example (Mano fig.)",
  fig: img("u4modes.png", "PC 200, R1 400, XR 100; memory 200 load to AC and mode, 201 address 500, 202 next instruction, 399 holds 450, 400 holds 700, 500 holds 800, 600 holds 900, 702 holds 325, 800 holds 300"),
  q: "The two-word instruction at 200–201 is a “load to AC” with address field 500 (figure). PC = 200, R1 = 400, XR = 100. Drag the effective address and the AC contents for each mode.",
  parts: [["Immediate", "EA 201 · AC 500"], ["Register (R1)", "EA — · AC 400"], ["Register indirect", "EA 400 · AC 700"], ["Autodecrement", "EA 399 · AC 450"], ["Direct", "EA 500 · AC 800"], ["Indirect", "EA 800 · AC 300"], ["Relative", "EA 702 · AC 325"], ["Indexed", "EA 600 · AC 900"]], dec: ["EA 700 · AC 325", "EA 401 · AC 700"],
  sol: tbl(["Mode", "Effective address", "AC"], [["Immediate", "201", "500"], ["Register", "—", "400"], ["Register indirect", "400", "700"], ["Autoincrement", "400", "700"], ["Autodecrement", "399", "450"], ["Direct", "500", "800"], ["Indirect", "800", "300"], ["Relative (PC = 202)", "702", "325"], ["Indexed / base", "600", "900"]]) });
D({ id: "p4-dec24", u: 4, t: "4.4", src: "pyq", ref: "EST Dec 2024 · Q1.A",
  fig: mem([["345", "Load AC · Mode"], ["346", "350"], ["347", "Next instruction"], ["…", "…"], ["1097 / 1098 / 1099", "1498 / 1499 / 1500"]]),
  q: "A two-word load-to-AC instruction is at 345–346; location 346 holds 350. R1 = 538, base register = 250. Every location X holds X + 401 (1099 → 1500). Drag the effective address and operand for each mode.",
  parts: [["Immediate", "EA 346 · 350"], ["Register indirect", "EA 538 · 939"], ["Auto-decrement", "EA 537 · 938"], ["Indirect", "EA 751 · 1152"], ["Relative", "EA 697 · 1098"], ["Base register", "EA 600 · 1001"]], dec: ["EA 538 · 938", "EA 350 · 751"],
  off: true,
  sol: tbl(["Addressing mode", "Instruction", "Effective address", "Content of AC"], [["Immediate", "MOV A, 350", "346", "350"], ["Register indirect", "MOV A, [R1]", "538", "538 + 401 = 939"], ["Auto-decrement", "DCR A, [R1 − 1]", "537", "537 + 401 = 938"], ["Indirect", "MOV A, [[350]]", "[350] = 350 + 401 = 751", "751 + 401 = 1152"], ["Relative (EA = PC + address field)", "MOV A, [PC + 350]", "347 + 350 = 697", "697 + 401 = 1098"], ["Base register (EA = BR + address field)", "MOV A, [BR + 350]", "250 + 350 = 600", "600 + 401 = 1001"]])
    + "<p>Every location X holds X + 401 (1099 → 1500). After fetching both words PC = 347.</p>" });
D({ id: "p4-jul25", u: 4, t: "4.4", src: "pyq", ref: "EST July 2025 · Q1.A",
  fig: mem([["200", "Load to AC · Mode"], ["201", "500"], ["202", "Next instruction"], ["…", "…"], ["399 / 400", "999 / 1000"]]),
  q: "Load to AC at 200, address field 500 at 201, next instruction at 202. R1 = 400, base register = 100, and location X holds X + 600 (399 → 999, 400 → 1000). Drag the effective address and operand for each mode.",
  parts: [["Direct", "EA 500 · 1100"], ["Immediate", "EA 201 · 500"], ["Indirect", "EA 1100 · 1700"], ["PC relative", "EA 702 · 1302"], ["Register (R1)", "EA — · 400"], ["Register indirect", "EA 400 · 1000"], ["Autoincrement", "EA 400 · 1000 "]], dec: ["EA 401 · 1001", "EA 700 · 1300"],
  sol: ol("M[X] = X + 600; PC = 202 after the fetch.", "Direct: EA 500 → 1100. Immediate: EA 201 → 500.", "Indirect: EA = M[500] = 1100 → M[1100] = 1700.", "PC relative: 202 + 500 = 702 → 1302.", "Register: the operand is R1 itself = 400 (no memory address).", "Register indirect and autoincrement: EA = R1 = 400 → 1000; autoincrement then makes R1 = 401.") });
D({ id: "p4-jul26", u: 4, t: "4.4", src: "pyq", ref: "EST July 2026 · Q02.A",
  fig: mem([["420", "Mode"], ["421", "500 (Load AC)"], ["422", "Next instruction"], ["…", "…"], ["1098 / 1099 / 1100", "1698 / 1699 / 1700"]]),
  q: "A two-word load-to-AC instruction is at 420; 421 holds 500; the next instruction is at 422. R1 = 800, BR = 250, and every location X holds X + 600. Drag the effective address and operand for each mode.",
  parts: [["Immediate", "EA 421 · 500"], ["Register indirect (R1)", "EA 800 · 1400"], ["Auto-decrement (R1)", "EA 799 · 1399"], ["Indirect", "EA 1100 · 1700"], ["Relative", "EA 922 · 1522"], ["Base register (BR)", "EA 750 · 1350"]], dec: ["EA 801 · 1401", "EA 500 · 1100"],
  sol: ol("Immediate: operand in the instruction (location 421) = 500.", "Register indirect: EA = R1 = 800 → 1400.", "Auto-decrement: R1 → 799 first → 1399.", "Indirect: EA = M[500] = 1100 → 1700.", "Relative: EA = PC + 500 = 422 + 500 = 922 → 1522.", "Base: EA = 250 + 500 = 750 → 1350.") });
D({ id: "p4-dec25", u: 4, t: "4.4", src: "pyq", ref: "EST Dec 2025 · Q1.(a) B",
  q: "A two-word instruction is at W = 500; word 501 holds Y = 200. Index register X = 40; location 200 holds 900. Drag the effective address Z for each mode.",
  parts: [["Direct", "200"], ["Indirect", "900"], ["Relative", "702"]], dec: ["240", "701", "500"],
  off: true,
  sol: ol("Given W = 500, W + 1 = 501 holds Y = 200, X = 40, M[200] = 900.", "(i) Direct: the address field is the effective address → Z = Y = 200.", "(ii) Indirect: the address field points to the effective address → Z = M[Y] = M[200] = 900.", "(iii) Relative: after fetching the two-word instruction PC = W + 2 = 502 → Z = PC + Y = 502 + 200 = 702.") });
M({ id: "q4-jmp", u: 4, t: "4.4", src: "pyq", ref: "Quiz-2 2023 (Set A Q11 · Set B Q12)",
  fig: mem([["38246", "JMP · Mode"], ["38247", "−12"], ["38248", "Next instruction"]]),
  q: "A two-word JMP is at 38246; 38247 holds −12; the next instruction is at 38248. With PC-relative mode, where does control go?", a: "38236", w: ["38234", "38235", "38248"],
  sol: ol("After fetching both words, PC = 38248.", `EA = PC + address field = 38248 + (−12) = ${f("38236")}`) });

D({ id: "p4-alu", u: 4, t: "4.6", src: "pyq", ref: "EST July 2026 · Q03.A",
  q: "A = 1001 0101 and B = 0110 1100 (signed 2's complement, 8 bits). Drag the answers.",
  parts: [["A − B (8-bit result)", "0010 1001"], ["C S Z V after A − B", "1 0 0 1"], ["Branches taken after A − B", "BC and BV"], ["A + B and its C S Z V", "0000 0001 · 1 0 0 0"]], dec: ["1101 0111", "0 0 0 1", "BZ and BNC", "0000 0001 · 0 0 0 0"],
  sol: ol("A = −107, B = +108. A − B = A + B' + 1 = 1001 0101 + 1001 0011 + 1 = 1 0010 1001.", "Result 0010 1001 (+41); C = 1 (carry out), S = 0, Z = 0.", "Carry into bit 7 = 0, carry out = 1 → V = 0 ⊕ 1 = 1: −215 does not fit in 8 bits.", "BC taken (C = 1), BZ not taken, BNC not taken, BV taken.", "A + B = 1001 0101 + 0110 1100 = 1 0000 0001 → result 0000 0001 (+1), C = 1, S = 0, Z = 0, V = 1 ⊕ 1 = 0.") });
M({ id: "q4-xor", u: 4, t: "4.6", src: "pyq", ref: "Quiz-2 2023 (Set A Q15 · Set B Q14)",
  q: "An 8-bit register R = A2 (hex). After R ← R ⊕ R, what are the status bits?", a: "C = 0, S = 0, Z = 1, V = 0", w: ["C = 1, S = 1, Z = 0, V = 0", "C = 0, S = 1, Z = 0, V = 1", "C = 0, S = 0, Z = 0, V = 0"],
  sol: ol("Any value XORed with itself is 0 → the result is 0000 0000.", `Z = 1, S = 0; a logic operation leaves no carry or overflow → ${f("C = 0, S = 0, Z = 1, V = 0")}`) });

/* ================================================================ UNIT 5 */
M({ id: "s5-200", u: 5, t: "5.1", src: "slides", ref: "Pipelining deck · Question 2",
  q: "How many clock cycles does a six-segment pipeline take to process 200 tasks?", a: "205", w: ["200", "1200", "206"],
  sol: ol("Pipelined cycles = k + n − 1.", `6 + 200 − 1 = ${f("205")}`) });
M({ id: "s5-8", u: 5, t: "5.1", src: "slides", ref: "Pipelining deck · Question 3",
  q: "A six-segment pipeline processes eight tasks. How many clock cycles does the space-time diagram span?", a: "13", w: ["14", "48", "8"],
  sol: ol("The first task leaves after 6 cycles; each later task leaves one cycle after the previous.", `k + n − 1 = 6 + 8 − 1 = ${f("13")}`) });
D({ id: "s5-q4", u: 5, t: "5.1", src: "slides", ref: "Pipelining deck · Question 4",
  q: "A non-pipelined system takes 50 ns per task. A six-segment pipeline has a 10 ns clock. Drag the answers.",
  parts: [["Speedup for 100 tasks", "4.76"], ["Maximum speedup", "5"]], dec: ["6", "4.17"],
  sol: ol("S = n·tₙ / ((k + n − 1)·tₚ) = 100 × 50 / (105 × 10) = 5000 / 1050 = 4.76.", "As n → ∞, S → tₙ / tₚ = 50 / 10 = 5.") });
D({ id: "p5-dec24", u: 5, t: "5.1", src: "pyq", ref: "EST Dec 2024 · Q2.A",
  q: "Five stages of 150, 100, 160, 180, 80 ps with latch delays 5, 10, 9, 3, 8 ps after them. 500 data items. Drag the answers.",
  parts: [["Pipeline clock", "183 ps"], ["Speedup ratio tₙ / tₚ", "3.66"], ["Pipelined time, 500 items", "92 232 ps"], ["Non-pipelined time, 500 items", "335 000 ps"], ["Throughput", "≈ 5.42 × 10⁹ items/s"], ["Speedup after splitting 180 into 110 + 70", "≈ 3.92"]], dec: ["190 ps", "95 760 ps"],
  off: true,
  sol: ol("Clock cycle tₚ = max(150 + 5, 100 + 10, 160 + 9, 180 + 3, 80 + 8) = 183 ps. Non-pipeline time per item tₙ = 150 + 100 + 160 + 180 + 80 = 670 ps.",
    "(i) Speedup = tₙ / tₚ = 670 / 183 = 3.66 (or, using n: n·tₙ / ((k + n − 1)·tₚ) = 3.63).",
    "(ii) Non-pipelined: n × tₙ = 500 × 670 = 3 35 000 ps. Pipelined (k = 5): (n + k − 1) × tₚ = 504 × 183 = 92 232 ps.",
    "(iii) Throughput = n / ((k + n − 1)·tₚ) = 500 / 92 232 ps ≈ 5.42 × 10⁹ items/s (or 1 / tₚ = 1/183 ps ≈ 5.46 G per second).",
    "(iv) New tₚ = max(155, 110, 169, 113, 73, 88) = 169 ps, k = 6 → speedup = (500 × 670) / ((500 + 6 − 1) × 169) = 3 35 000 / 85 345 ≈ 3.92.")
    + sfig("d24-q2a.png", "Handwritten official working for EST Dec 2024 Q2A", "The official handwritten working") });
D({ id: "p5-dec25", u: 5, t: "5.1", src: "pyq", ref: "EST Dec 2025 · Q1.(a) A",
  q: "IF 10, ID 10, OF 12, EX 30, WB 8 ns, no buffer delay. Pipeline 2 splits EX into EX1 and EX2 of 15 ns each. 100 independent instructions. Drag the answers.",
  parts: [["Cycle time, pipeline 1", "30 ns"], ["Cycle time, pipeline 2", "15 ns"], ["Speedup, pipeline 1", "2.24"], ["Speedup, pipeline 2", "4.44"]], dec: ["70 ns", "5", "12 ns"],
  off: true,
  sol: ol("(a) No buffering delay, so cycle time = the slowest stage. Pipeline 1: max(10, 10, 12, 30, 8) = 30 ns. Pipeline 2: max(10, 10, 12, 15, 15, 8) = 15 ns.",
    "(b) Non-pipelined: one instruction = 10 + 10 + 12 + 30 + 8 = 70 ns → 100 × 70 = 7000 ns.",
    "Pipeline 1: (k + n − 1) × T = (5 + 100 − 1) × 30 = 3120 ns → S₁ = 7000 / 3120 ≈ 2.24.",
    "Pipeline 2: (6 + 100 − 1) × 15 = 1575 ns → S₂ = 7000 / 1575 ≈ 4.44.") });
D({ id: "p5-jul25", u: 5, t: "5.1", src: "pyq", ref: "EST July 2025 · Q4.A",
  q: "Four phases of 60, 50, 90, 80 ns with a 10 ns latch delay. Drag the answers.",
  parts: [["Pipeline cycle time", "100 ns"], ["Non-pipeline execution time", "280 ns"], ["Speedup ratio", "2.8"], ["Pipeline time, 1000 tasks", "100 300 ns"], ["Sequential time, 1000 tasks", "280 000 ns"], ["Throughput", "≈ 9.97 MIPS"]], dec: ["90 ns", "3.11"],
  sol: ol("tₚ = max stage + latch = 90 + 10 = 100 ns.", "tₙ = 60 + 50 + 90 + 80 = 280 ns (latches are not needed without a pipeline).", "Speedup = 280 / 100 = 2.8.", "Pipeline: (4 + 1000 − 1) × 100 = 100 300 ns. Sequential: 1000 × 280 = 280 000 ns.", "Throughput = 1000 / 100 300 ns ≈ 9.97 × 10⁶ tasks/s.") });
M({ id: "q5-3stage", u: 5, t: "5.1", src: "pyq", ref: "Quiz-2 2023 (Set A Q1 · Set B Q7)",
  q: "A 3-stage pipeline has stage delays 5, 10 and 4 ns, no other delay and no hazards. Total time for 100 instructions?", a: "1020 ns", w: ["1000 ns", "2040 ns", "1030 ns"],
  sol: ol("Clock = slowest stage = 10 ns.", `(k + n − 1) × tₚ = (3 + 99) × 10 = ${f("1020 ns")}`) });
M({ id: "q5-410", u: 5, t: "5.1", src: "pyq", ref: "Quiz-2 2023 (Set A Q3 · Set B Q5)",
  q: "Stage latencies 350, 300, 380, 390, 340 ps; each stage adds 20 ps of pipeline register. Cycle time?", a: "410 ps", w: ["390 ps", "400 ps", "360 ps"],
  sol: ol(`Cycle = slowest stage + register delay = 390 + 20 = ${f("410 ps")}`) });
M({ id: "q5-25", u: 5, t: "5.1", src: "pyq", ref: "Quiz-2 2023 (Set A Q4 · Set B Q6)",
  q: "Four phases of 20, 30, 40, 35 ns with a 10 ns latch delay. Speedup ratio?", a: "2.5", w: ["2.7", "2.8", "2.9"],
  sol: ol("tₚ = 40 + 10 = 50 ns; tₙ = 20 + 30 + 40 + 35 = 125 ns.", `Speedup = 125 / 50 = ${f("2.5")}`) });

D({ id: "s5-fpadd", u: 5, t: "5.3", src: "slides", ref: "Pipelining deck · Floating-point adder example",
  q: "Floating-point adder segments take t1 = 60, t2 = 70, t3 = 100, t4 = 80 ns; interface registers 10 ns. Drag the answers.",
  parts: [["Clock cycle tₚ", "110 ns"], ["Non-pipeline delay tₙ", "310 ns"], ["Speedup", "2.81"]], dec: ["100 ns", "320 ns", "3.1"],
  sol: ol("tₚ = t3 + tr = 100 + 10 = 110 ns.", "tₙ = 60 + 70 + 100 + 80 = 310 ns.", "Speedup = 310 / 110 = 2.81.") });
D({ id: "s5-q5", u: 5, t: "5.3", src: "slides", ref: "Pipelining deck · Question 5 (Mano 9-5)",
  fig: img("u5q5.png", "Three-segment pipeline: memory Ai Bi Ci into R1 R2; multiplier into R3 and Ci into R4; adder into R5"),
  q: "The pipeline of the figure has these propagation times: 40 ns to read the operands from memory into R1 and R2, 45 ns through the multiplier, 5 ns for the transfer into R3, and 15 ns to add the two numbers into R5. Drag the answers (the non-pipeline version removes R3 and R4).",
  parts: [["Minimum clock cycle", "50 ns"], ["Non-pipeline time", "100 ns"], ["Speedup, 10 tasks", "1.67"], ["Speedup, 100 tasks", "1.96"], ["Maximum speedup", "2"]], dec: ["45 ns", "105 ns", "2.5"],
  sol: ol("tₚ = 45 + 5 = 50 ns (k = 3).", "tₙ = 40 + 45 + 15 = 100 ns.", "n = 10: 10 × 100 / ((3 + 9) × 50) = 1.67.", "n = 100: 100 × 100 / ((3 + 99) × 50) = 1.96.", "Sₘₐₓ = tₙ / tₚ = 2.") });

M({ id: "q5-raw", u: 5, t: "5.5", src: "pyq", ref: "Quiz-2 2023 (Set A Q5 · Set B Q8)",
  q: "I1: ADD R0, R2, R1 · I2: SUB R4, R3, R0 · I3: MUL R4, R5, R6. Which hazards are between I1 & I2 and between I2 & I3?", a: "RAW, then WAW", w: ["WAR, then RAW", "RAW, then WAR", "WAW, then RAW"],
  sol: ol("I2 reads R0, which I1 writes → read after write (RAW).", "I2 and I3 both write R4 → write after write (WAW).") });
M({ id: "p5-muldiv", u: 5, t: "5.5", src: "pyq", ref: "EST Dec 2024 · Q3.A",
  q: "MUL R5, R0, R1 · DIV R6, R2, R3 · ADD R7, R5, R6 · SUB R8, R7, R4 run on a 4-stage pipeline: IF, OF, PO, WB. IF, OF and WB take 1 cycle; PO takes 1 cycle for ADD/SUB, 3 for MUL and 5 for DIV. Operands are forwarded from the PO stage to the OF stage. How many clock cycles does the sequence take?", a: "15", w: ["13", "11", "17"],
  off: true,
  sol: sfig("d24-q3a.png", "Official space-time diagrams: 15 cycles with forwarding PO to OF, 13 cycles if PO and OF share a clock", "The official space-time diagrams")
    + ol("Forwarding goes from PO to OF, not PO to PO: an instruction can only start its OF after the producer's last PO cycle.", "MUL's PO runs in cycles 3–5, DIV's in 6–10. ADD needs R5 and R6: its OF is in cycle 11, PO in 12, WB in 13. SUB needs R7: OF in 13, PO in 14, WB in 15.", `So the official answer is ${f("15 clock cycles")}.`, "The sheet also notes: if PO produces its result on the rising edge and OF reads it on the falling edge, the last PO and the OF share a cycle, giving 13 cycles (the second diagram).") });
D({ id: "p5-jul26", u: 5, t: "5.5", src: "pyq", ref: "EST July 2026 · Q03.B",
  q: "I1 LOAD R1, 0(R2) · I2 ADD R3, R1, R4 · I3 SUB R5, R3, R1 · I4 AND R6, R5, R3 · I5 STORE R6, 4(R2), on IF ID EX MEM WB; operands read in ID, written in WB, no split-cycle register file. Drag the answers.",
  parts: [["Number of RAW dependencies", "6"], ["Cycles without forwarding", "21"], ["Cycles with full forwarding", "10"], ["Stall that forwarding cannot remove", "I1 → I2 (load-use on R1)"]], dec: ["5", "17", "9", "I3 → I4 (R5)"],
  sol: ol("RAW: I1→I2 (R1), I1→I3 (R1), I2→I3 (R3), I2→I4 (R3), I3→I4 (R5), I4→I5 (R6): 6.",
    "No forwarding: a register written in WB in cycle c can only be read in ID in cycle c + 1. I1 WB 5 → I2 ID 6, WB 9 → I3 ID 10, WB 13 → I4 ID 14, WB 17 → I5 ID 18, WB 21. Total 21 cycles.",
    "Full forwarding: ALU results go EX/MEM → EX for I2→I3, I3→I4, I4→I5; MEM/WB → EX for I2→I4. A load's data only exists after MEM, so I2 waits one bubble for R1 (MEM/WB → EX).",
    "5 + (5 − 1) + 1 stall = 10 cycles.") });

M({ id: "s5-437", u: 5, t: "5.7", src: "slides", ref: "Multiplication Algorithm deck · Shift-and-add example",
  q: "Signed-magnitude shift-and-add multiplication of 23 × 19 (5-bit magnitudes). What product ends up in AQ?", a: "01101 10101 (437)", w: ["01101 10011 (435)", "10110 10101 (725)", "00110 11011 (219)"],
  sol: ol("B = 10111 (23), Q = 10011 (19), SC = 5.", "For each multiplier bit (LSB first): if Qₙ = 1 add B to A, then shift EAQ right.", `After five steps AQ = ${f("01101 10101")} = 437, and the sign is + (both operands positive).`) });
M({ id: "s5-booth117", u: 5, t: "5.7", src: "slides", ref: "Multiplication Algorithm deck · Booth example",
  q: "Booth's algorithm multiplies (−9) × (−13) with 5-bit registers. What is the final AC QR?", a: "00011 10101 (+117)", w: ["11100 01011 (−117)", "00011 10110 (+118)", "00111 01010 (+234)"],
  sol: ol("BR = −9 = 10111 (BR' + 1 = 01001); QR = −13 = 10011; Qₙ₊₁ = 0.", "Qₙ Qₙ₊₁ = 10 → subtract BR (add 01001); 11 → only shift; 01 → add BR; 00 → only shift. After each step: ashr AC QR Qₙ₊₁.", `After 5 steps AC QR = ${f("00011 10101")} = +117.`) });
M({ id: "q5-booth", u: 5, t: "5.7", src: "pyq", ref: "Quiz-2 2023 (Set A Q10 · Set B Q4)",
  q: "Booth's algorithm multiplies 0101 1010 1110 1110 by the multiplier 0111 0111 1011 1101. How many additions and subtractions?", a: "8", w: ["6", "10", "12"],
  sol: ol("Only the multiplier matters: count every pair (Qᵢ, Qᵢ₋₁) that is 10 (subtract) or 01 (add), with Q₋₁ = 0.", "Reading from the LSB: 0111 0111 1011 1101 | 0 → the bit changes at 8 boundaries.", `${f("8")} operations (4 subtractions, 4 additions).`) });

/* ================================================================ UNIT 6 */
D({ id: "p6-chips", u: 6, t: "6.2", src: "pyq", ref: "EST July 2025 · Q5.B (also Memory deck Q1)",
  q: "Memory of 2048 bytes is built from 128 × 8 RAM chips. Drag the answers.",
  parts: [["Chips needed", "16"], ["Address lines for 2048 bytes", "11"], ["Lines common to all chips", "7"], ["Lines decoded for chip select", "4"], ["Decoder size", "4 × 16"]], dec: ["8", "3 × 8"],
  sol: ol("Each chip holds 128 bytes → 2048 / 128 = 16 chips.", "2048 = 2¹¹ → 11 address lines.", "128 = 2⁷ → 7 lines go to every chip.", "The remaining 11 − 7 = 4 lines are decoded by a 4 × 16 decoder into 16 chip selects.") });
D({ id: "s6-1024x1", u: 6, t: "6.2", src: "slides", ref: "Memory deck · Q2",
  q: "RAM chips are 1024 × 1. Drag the answers.",
  parts: [["Chips for 1024 bytes", "8"], ["Chips for 16K bytes", "128"], ["Address lines for 16K bytes", "14"], ["Lines decoded into chip selects", "4 "]], dec: ["16", "64", "10"],
  sol: ol("1024 × 8 / (1024 × 1) = 8 chips, all sharing the same 10 address lines (one chip per data bit).", "16K × 8 / (1024 × 1) = 128 chips = 16 rows of 8.", "16K = 2¹⁴ → 14 address lines: 10 go to every chip, 4 are decoded into 16 row selects.") });
M({ id: "s6-pins", u: 6, t: "6.2", src: "slides", ref: "Memory deck · Q3",
  q: "A 1024 × 8 ROM chip has four chip-select inputs and runs from a 5 V supply. How many pins does the package need?", a: "24", w: ["22", "20", "26"],
  sol: ol("Address: 10 (2¹⁰ = 1024). Data out: 8. Chip selects: 4. Power and ground: 2.", `10 + 8 + 4 + 2 = ${f("24")}`) });
D({ id: "q6-map", u: 6, t: "6.2", src: "pyq", ref: "Quiz-2 2023 Q9 · Memory deck Q5",
  q: "RAM chips 256 × 8, ROM chips 1024 × 8. The system needs 2K bytes of RAM, 4K bytes of ROM, and four interfaces of four registers each (memory-mapped). The two high address bits are 00 RAM, 01 ROM, 10 interfaces (16-bit address). Drag the answers.",
  parts: [["RAM chips", "8"], ["ROM chips", "4"], ["RAM address range", "0000–07FF"], ["ROM address range", "4000–4FFF"], ["Interface address range", "8000–800F"]], dec: ["4000–47FF", "16", "0000–0FFF"],
  sol: ol("RAM: 2048 / 256 = 8 chips. ROM: 4096 / 1024 = 4 chips.", "RAM: 00 then 11 address bits → 0000–07FF.", "ROM: 01 then 12 address bits → 0100 0000 0000 0000 … 0100 1111 1111 1111 = 4000–4FFF.", "Interfaces: 16 registers → 4 low bits under the prefix 10 → 8000–800F.") });

M({ id: "s6-058", u: 6, t: "6.3", src: "slides", ref: "Memory deck · Performance of cache example",
  q: "Tc = 0.4 µs, Tm = 1.2 µs, hit ratio h = 0.85. What is the effective access time Te = Tc·h + (1 − h)(Tm + Tc)?", a: "0.58 µs", w: ["0.52 µs", "0.64 µs", "0.40 µs"],
  sol: ol(`Te = 0.4 × 0.85 + (1 − 0.85) × (1.2 + 0.4) = 0.34 + 0.24 = ${f("0.58 µs")}`) });
D({ id: "s6-rw", u: 6, t: "6.3", src: "slides", ref: "Memory deck · Read/write cache question",
  q: "Cache 100 ns, main memory 1000 ns, 80% reads, 20% writes, read hit ratio 0.9, write-through. Drag the answers.",
  parts: [["Average access time, reads only", "200 ns"], ["Average access time, reads and writes", "360 ns"], ["Hit ratio counting writes", "0.72"]], dec: ["190 ns", "0.9", "280 ns"],
  sol: ol("Read: 0.9 × 100 + 0.1 × (100 + 1000) = 90 + 110 = 200 ns.", "Write-through: every write goes to memory = 1000 ns. Overall: 0.8 × 200 + 0.2 × 1000 = 360 ns.", "Writes never count as hits: 0.8 × 0.9 = 0.72.") });
M({ id: "s6-60a", u: 6, t: "6.3", src: "slides", ref: "Numericals on Memory Organization · Q1",
  q: "Cache access 30 ns, main memory 150 ns, hit ratio 0.8. Average CPU access time?", a: "60 ns", w: ["54 ns", "36 ns", "48 ns"],
  sol: ol(`0.8 × 30 + 0.2 × (30 + 150) = 24 + 36 = ${f("60 ns")}`) });
M({ id: "s6-60b", u: 6, t: "6.3", src: "slides", ref: "Numericals on Memory Organization · Q2",
  q: "A 40 ns cache with an 80% hit ratio; main memory 100 ns. Effective access time?", a: "60 ns", w: ["52 ns", "48 ns", "72 ns"],
  sol: ol(`0.8 × 40 + 0.2 × (40 + 100) = 32 + 28 = ${f("60 ns")}`) });
D({ id: "p6-dec24b", u: 6, t: "6.3", src: "pyq", ref: "EST Dec 2024 · Q4.B",
  q: "(i) Direct-mapped 2 MB cache, 512-byte blocks, 3 ns access, 96% hits; a miss costs 20 ns for the first word and 5 ns for each later word; words are 64 bits. (ii) Two levels: L1 2 ns, L2 20 ns, memory 600 ns, hit rates 70% and 80%, search time ignored. Drag the answers.",
  parts: [["(i) Miss penalty", "335 ns"], ["(i) Average access time", "16.4 ns"], ["(ii) Average access time", "42.2 ns"]], dec: ["44 ns", "16.28 ns", "2560 ns"],
  off: true,
  sol: ol("(i) Word = 64 bits = 8 bytes → 512 / 8 = 64 words per block. The first word takes 20 ns, each of the other 63 takes 5 ns.",
    "T = 0.96 × 3 + (1 − 0.96) × [3 + (20 + 63 × 5)] = 2.88 + 0.04 × 338 = 16.4 ns. (Miss penalty for the block = 20 + 63 × 5 = 335 ns.)",
    "(ii) T = h₁C₁ + (1 − h₁)(h₂C₂ + (1 − h₂)M) = 0.7 × 2 + 0.3 × (0.8 × 20 + 0.2 × 600) = 1.4 + 0.3 × 136 = 42.2 ns.") });
D({ id: "p6-dec25a", u: 6, t: "6.3", src: "pyq", ref: "EST Dec 2025 · Q2.(a)",
  q: "Cache hit 1 cycle, cache miss 105 cycles, memory with cache disabled 100 cycles. Drag the answers.",
  parts: [["AMAT with a 5% miss rate", "6.25 cycles"], ["AMAT for random accesses over 256 MB with a 64 KB cache", "≈ 104.97 cycles"]], dec: ["6.2 cycles", "100 cycles", "5.25 cycles"],
  off: true,
  sol: ol("A. AMAT = hit time + miss rate × miss penalty = 1 + 0.05 × 105 = 1 + 5.25 = 6.25 cycles.",
    "B. The 256 MB array is accessed at random with no locality, so the chance a block is already in the 64 KB cache is 64 KB / 256 MB = 1 / 4096 ≈ 0.00025.",
    "AMAT = 0.00025 × 1 + (1 − 0.00025) × 105 ≈ 104.97 cycles: worse than running with the cache disabled (100 cycles), because without locality the cache only adds miss overhead.") });
M({ id: "p6-jul25b", u: 6, t: "6.3", src: "pyq", ref: "EST July 2025 · Q4.B",
  q: "Read hit ratio 60%, cache 30 ns, main memory 100 ns, 50% of operations are reads. Average access time for read operations?", a: "70 ns", w: ["58 ns", "35 ns", "88 ns"],
  sol: ol("Only reads are asked about, so the 50% figure does not enter.", `Using the slides' formula: 0.6 × 30 + 0.4 × (30 + 100) = 18 + 52 = ${f("70 ns")}`, "(If cache and memory are searched in parallel: 0.6 × 30 + 0.4 × 100 = 58 ns.)") });

D({ id: "p6-64k", u: 6, t: "6.4", src: "pyq", ref: "EST July 2025 · Q5.A (also Memory deck)",
  q: "Main memory 64K × 16, cache 1K words, direct mapping, blocks of four words. Drag the answers.",
  parts: [["Tag bits", "6"], ["Index bits", "10"], ["Block bits", "8"], ["Word bits", "2"], ["Bits per cache word (with a valid bit)", "23"], ["Blocks in the cache", "256"]], dec: ["22", "16", "128"],
  sol: ol("64K = 2¹⁶ → 16-bit address. 1K cache words → index = 10 bits, tag = 16 − 10 = 6.", "Index = block 8 bits (256 blocks) + word 2 bits (4 words per block).", "Cache word = valid 1 + tag 6 + data 16 = 23 bits (22 without the valid bit).", "1K / 4 = 256 blocks.") });
D({ id: "s6-2k", u: 6, t: "6.4", src: "slides", ref: "Numericals on Memory Organization · Q3",
  q: "16-bit byte addresses, 2 KB direct-mapped cache, 64-byte blocks. Drag the field widths.",
  parts: [["Tag", "5 bits"], ["Block", "5 bits "], ["Word", "6 bits"]], dec: ["4 bits", "7 bits"],
  sol: ol("Block = 64 bytes = 2⁶ → word field 6.", "2 KB / 64 = 32 = 2⁵ blocks → block field 5.", "Tag = 16 − 6 − 5 = 5.") });
M({ id: "q6-256", u: 6, t: "6.4", src: "pyq", ref: "Quiz-2 2023 (Set A Q6 · Set B Q1)",
  q: "A 1K-word cache uses direct mapping with four-word blocks. How many blocks can it hold?", a: "256", w: ["128", "512", "1024"],
  sol: ol(`1024 / 4 = ${f("256")} blocks.`) });
D({ id: "p6-dec25b", u: 6, t: "6.4", src: "pyq", ref: "EST Dec 2025 · Q2.(b) A",
  q: "32-bit byte addresses, 64-byte blocks, direct-mapped cache with a 20-bit tag. Drag the answers.",
  parts: [["Blocks in main memory", "2²⁶"], ["Cache blocks", "64"], ["Extra memory for tags", "1280 bits"]], dec: ["2²⁰", "4096", "20 bits"],
  off: true,
  sol: ol("Block = 64 bytes = 2⁶ → offset 6 bits. Index = 32 − 20 − 6 = 6 bits. Format: TAG 20 | INDEX 6 | OFFSET 6.", "a) Main memory blocks = 2³² / 2⁶ = 2²⁶.", "b) Cache blocks = 2⁶ = 64.", "c) Tag memory = 64 × 20 = 1280 bits.") });
D({ id: "p6-jul26a", u: 6, t: "6.4", src: "pyq", ref: "EST July 2026 · Q04 (a), (b)",
  q: "32-bit byte addresses, a 512 KB cache, 64-byte lines, one valid bit per line. Direct-mapped. Drag the answers.",
  parts: [["Lines in the cache", "8192"], ["Block offset bits", "6"], ["Index bits", "13"], ["Tag bits", "13 "], ["Tag comparators", "1"], ["Tag directory size", "114 688 bits"]], dec: ["106 496 bits", "19", "8"],
  sol: ol("Lines = 512 KB / 64 B = 2¹⁹ / 2⁶ = 2¹³ = 8192; offset = 6.", "Index = 13; tag = 32 − 13 − 6 = 13.", "Direct mapping compares one tag: 1 comparator.", "Directory = 8192 × (13 tag + 1 valid) = 114 688 bits.") });

D({ id: "p6-dec24a", u: 6, t: "6.5", src: "pyq", ref: "EST Dec 2024 · Q4.A",
  q: "A block-set-associative cache has 256 blocks in sets of four. Main memory has 32 768 blocks of 256 eight-bit words. Drag the answers.",
  parts: [["Main-memory address bits", "23"], ["TAG", "9"], ["SET", "6"], ["WORD", "8"], ["Tag directory size", "2304 bits"]], dec: ["7", "15", "1024 bits"],
  off: true,
  sol: ol("Main memory: 32 768 blocks (2¹⁵) of 2⁸ eight-bit words → 2¹⁵ × 2⁸ = 8 MB → 23 bits address main memory.",
    "WORD: 2⁸ words per block → 8 bits. 4 blocks per set → 256 / 4 = 64 sets → SET = 6 bits.",
    "TAG = 23 − (8 + 6) = 9 bits. Format: TAG 9 | SET 6 | WORD 8.",
    "Tag directory = number of lines × tag bits = 256 × 9 = 2304 bits = 288 bytes.") });
D({ id: "s6-2way", u: 6, t: "6.5", src: "slides", ref: "Memory deck · 2-way set-associative question",
  q: "A 2-way set-associative cache holds 2048 words in blocks of four; main memory is 128K × 32. Drag the answers (Mano's method).",
  parts: [["Address bits", "17"], ["Tag", "7"], ["Index", "10"], ["Bits per cache word (2 ways)", "78"], ["Cache size", "1K × 78 bits"]], dec: ["8", "1K × 39 bits", "39"],
  sol: ol("128K = 2¹⁷ → 17-bit address.", "Words per way = 2048 / 2 = 1024 → index 10 bits (block 8 + word 2).", "Tag = 17 − 10 = 7.", "Each index holds two (tag + data) pairs: 2 × (7 + 32) = 78 bits.", "Size = 1K × 78 = 79 872 bits.") });
D({ id: "p6-dec25c", u: 6, t: "6.5", src: "pyq", ref: "EST Dec 2025 · Q2.(b) B",
  q: "32-bit byte addresses, 64-byte blocks, 4-way set-associative cache with a 9-bit tag. Drag the answers.",
  parts: [["Sets in the cache", "2¹⁷"], ["Blocks per set", "4"], ["Total cache blocks", "2¹⁹"], ["Extra memory for tags", "4 718 592 bits"]], dec: ["2¹⁵", "2 359 296 bits", "8"],
  off: true,
  sol: ol("Set index = 32 − 9 − 6 = 17 bits. Format: TAG 9 | SET 17 | OFFSET 6.", "a) Sets = 2¹⁷.", "b) 4 blocks per set.", "c) Total blocks = 2¹⁷ × 4 = 2¹⁹.", "d) Tag memory = 2¹⁹ × 9 = 4 718 592 bits.") });
D({ id: "p6-jul26b", u: 6, t: "6.5", src: "pyq", ref: "EST July 2026 · Q04 (c), (d)",
  q: "Same cache: 32-bit byte addresses, 512 KB, 64-byte lines. Drag the answers for 8-way set-associative and fully associative.",
  parts: [["8-way: sets", "1024"], ["8-way: tag bits", "16"], ["8-way: comparators", "8"], ["Fully associative: tag bits", "26"], ["Fully associative: comparators", "8192"]], dec: ["10", "13", "1"],
  sol: ol("8-way: 8192 / 8 = 1024 sets → SET 10 bits; tag = 32 − 10 − 6 = 16; one comparator per way = 8.", "Fully associative: no index, tag = 32 − 6 = 26; every line is compared → 8192 comparators.") });

D({ id: "s6-interleave", u: 6, t: "6.7", src: "slides", ref: "Numericals on Memory Organization · Q4",
  q: "On a miss: 4 cycles to send the address, 24 cycles access per word, 4 cycles to send a word. The cache block is 4 words. Drag the miss penalties.",
  parts: [["Ordinary memory", "116 cycles"], ["4-way interleaved memory", "44 cycles"]], dec: ["112 cycles", "32 cycles"],
  sol: ol("Ordinary: each word needs address + access = 28 cycles; four words plus sending: 4 × 28 + 4 = 116 cycles (the slides' working).", "Interleaved: the four banks are accessed together: 4 + 24 + 4 × 4 = 44 cycles.") });

M({ id: "s6-vmfault", u: 6, t: "6.8", src: "slides", ref: "Memory deck · Q20",
  fig: tbl(["Page", "Block"], [["0", "3"], ["1", "1"], ["4", "2"], ["6", "0"]]),
  q: "A virtual memory has a page size of 1K words. There are eight pages and four blocks. The associative memory page table contains the entries shown. Which virtual addresses (in decimal) cause a page fault?", a: "2048–4095, 5120–6143, 7168–8191", w: ["0–2047, 4096–5119", "1024–2047, 3072–4095, 5120–6143, 7168–8191", "4096–8191"],
  sol: ol("Pages not in memory: 2, 3, 5, 7.", "Page p covers addresses p × 1024 … p × 1024 + 1023.", `Pages 2–3 → 2048–4095; page 5 → 5120–6143; page 7 → 7168–8191.`) });
D({ id: "s6-seg", u: 6, t: "6.8", src: "slides", ref: "Memory deck · Q23",
  q: "128 segments, each up to 32 pages of 4K words; physical memory is 4K blocks of 4K words. Drag the field widths.",
  parts: [["Segment field", "7 bits"], ["Page field", "5 bits"], ["Word field", "12 bits"], ["Physical block field", "12 bits "], ["Logical / physical address", "24 / 24 bits"]], dec: ["10 bits", "20 / 24 bits"],
  sol: ol("128 = 2⁷ segments, 32 = 2⁵ pages, 4K = 2¹² words → logical address 7 + 5 + 12 = 24 bits.", "4K = 2¹² blocks of 2¹² words → physical address 12 + 12 = 24 bits.") });

/* ================================================================ UNIT 7 */
M({ id: "s7-p1", u: 7, t: "7.5", src: "slides", ref: "I/O & DMA deck · DMA Problem 1",
  q: "A disk transfers 20 MB/s to memory by DMA. The processor runs at 300 MHz and spends 300 + 900 cycles to start and finish a DMA transfer of 20 KB. What percentage of processor time does the transfer use?", a: "0.4%", w: ["0.1%", "4%", "0.04%"],
  sol: ol("Transfer time = 20 × 2¹⁰ / (20 × 2²⁰) = 2⁻¹⁰ s ≈ 1 ms.", "Processor time = 1200 / (300 × 10⁶) = 4 µs = 0.004 ms.", `0.004 / 1 × 100 = ${f("0.4%")}`) });
M({ id: "s7-p2", u: 7, t: "7.5", src: "slides", ref: "I/O & DMA deck · DMA Problem 2",
  q: "Same set-up, but the disk runs at 10 MB/s and the processor at 600 MHz (still 300 + 900 cycles, 20 KB). Percentage of processor time?", a: "0.1%", w: ["0.4%", "0.2%", "1%"],
  sol: ol("Transfer time = 20 KB / 10 MB/s ≈ 2 ms.", "Processor time = 1200 / (600 × 10⁶) = 2 µs = 0.002 ms.", `0.002 / 2 × 100 = ${f("0.1%")}`) });
M({ id: "s7-456", u: 7, t: "7.5", src: "slides", ref: "DMA Numericals · Q1",
  q: "The DMA data-count register is 16 bits. A 29 154 KB file moves from disk to byte-addressable memory. At least how many times must the DMA controller take the bus?", a: "456", w: ["455", "228", "29 154"],
  sol: ol("A 16-bit count allows 2¹⁶ bytes = 64 KB per grant.", `⌈29 154 KB / 64 KB⌉ = ⌈455.53⌉ = ${f("456")}`) });
M({ id: "s7-25", u: 7, t: "7.5", src: "slides", ref: "DMA Numericals · Q4 (also I/O deck)",
  q: "A disk with 512 sectors of 1 KB per track turns at 3000 rpm. In cycle stealing, every 4-byte word takes one 40 ns memory cycle. Maximum percentage of time the CPU is blocked?", a: "≈ 25%", w: ["≈ 10%", "≈ 40%", "≈ 2.5%"],
  sol: ol("3000 rpm = 50 rev/s; one track = 512 KB per revolution → 512 KB × 50 per second.", "One byte every 1 / (512 × 1024 × 50) s ≈ 39 ns → one 4-byte word every ≈ 156 ns.", `Blocked = 40 / 156 ≈ ${f("25%")}`) });
M({ id: "p7-dec24", u: 7, t: "7.5", src: "pyq", ref: "EST Dec 2024 · Q5.B",
  q: "DMA moves one 8-bit character per CPU cycle by cycle stealing. The processor is 2 MHz and 0.5% of its cycles go to DMA. What is the device's data rate?", a: "80 000 bits/s", w: ["10 000 bits/s", "8 000 bits/s", "16 000 bits/s"],
  off: true,
  sol: ol("One clock at 2 MHz takes 1 / (2 × 10⁶) s, so there are 2 × 10⁶ CPU cycles per second.", "0.5% of them go to DMA: (0.5 / 100) × 2 × 10⁶ = 10 000 cycles per second, 8 bits each.", `Data transfer rate = 8 × 10 000 = ${f("80 000 bits/s")}.`) });
M({ id: "p7-dec25", u: 7, t: "7.5", src: "pyq", ref: "EST Dec 2025 · Q3.(b) B",
  q: "DMA cycle stealing moves characters to memory from a 9600 bit/s device. The processor fetches instructions at 1 MIPS. By how much is the processor slowed down?", a: "0.12%", w: ["0.96%", "1.2%", "0.012%"],
  off: true,
  sol: ol("9600 bits/s ÷ 8 = 1200 characters per second.", "Cycle stealing takes one memory cycle per character → 1200 cycles per second are stolen from instruction fetches.", `Slow-down = 1200 / 1 000 000 × 100 = ${f("0.12%")}.`) });
M({ id: "p7-jul26", u: 7, t: "7.5", src: "pyq", ref: "EST July 2026 · Q05.B (b)",
  q: "DMA cycle stealing moves 16-bit words assembled from a device sending 9600 eight-bit characters per second. The CPU runs 2 MIPS with one memory access per instruction. By what percentage is the CPU slowed down?", a: "0.24%", w: ["0.48%", "0.12%", "2.4%"],
  sol: ol("Two characters make one 16-bit word: 9600 / 2 = 4800 DMA cycles per second.", "CPU memory cycles: 2 × 10⁶ per second.", `4800 / (2 × 10⁶) = ${f("0.24%")}`) });

/* ================================================================ THEORY PYQs (read, answer on paper, mark as done) */
O({ id: "t-d24-q1b", u: 4, t: "4.8", ref: "EST Dec 2024 · Q1.B", marks: "2 + 2",
  q: "Explain any four logical key difference between the followings:<br>(i) RISC vs CISC processors<br>(ii) Memory Mapped vs I/O Mapped.",
  off: true,
  sol: `<p><b>(i) RISC vs CISC</b> (any four)</p>` + sfig("d24-riscvcisc.png", "Official RISC vs CISC table, 12 differences", "")
    + `<p><b>(ii) Isolated (I/O-mapped) vs memory-mapped I/O</b></p>` + sfig("d24-iomap-table.png", "Official isolated I/O vs memory-mapped I/O table", "") + sfig("d24-iomap-diag.png", "Isolated I/O has separate memory and I/O control lines; memory-mapped I/O shares the address, data and control bus", "") });
O({ id: "t-d24-q3b", u: 5, t: "5.6", ref: "EST Dec 2024 · Q3.B", marks: "5",
  q: "What are different types of pipeline hazards. Explain each of them with a suitable example. How these hazards can be resolved/ prevented? Provide different solutions for each type of hazard.",
  off: true,
  sol: `<p>A hazard is any condition that stops the next instruction from executing in its designated clock cycle (a stall). Three types:</p>`
    + ol(`<b>Data hazard</b>: a source or destination operand is not available when the pipeline expects it. Types by the order of READ/WRITE: <b>RAW</b> (true dependency), e.g. ADD X0, X1, X2 · SUB X4, X3, X0; <b>WAR</b> (anti-dependency), e.g. ADD X2, X1, X0 · SUB X0, X3, X4; <b>WAW</b> (output dependency), e.g. ADD X0, X1, X2 · SUB X0, X4, X5. Solutions: insert bubbles (stall the dependent instruction, e.g. three bubbles before SUB's ID) or <b>data forwarding</b> (send the result straight from one unit's output to the unit that needs it).`,
      `<b>Structural hazard</b>: hardware resource conflict: two instructions need the same resource (memory, a register port, the ALU) in the same clock cycle. Solutions: stall one of them, or duplicate the resource (separate instruction and data memories/caches, more ports).`,
      `<b>Control (branch) hazard</b>: caused by branch/jump instructions: the next PC is not known until the condition is evaluated. Solutions: (1) <b>stall</b> after decoding a branch; (2) <b>prediction</b>: keep fetching as if the branch is not taken and flush if it is; (3) <b>dynamic branch prediction</b> with a Branch Target Buffer holding each branch's address and its target; (4) <b>reordering / delayed branch</b>: the compiler moves useful independent instructions (or NOPs) into the slots after the branch.`) });
O({ id: "t-d24-q5a", u: 7, t: "7.5", ref: "EST Dec 2024 · Q5.A", marks: "6",
  q: "Explain the step by step working of DMA when memory needs to transfer files of size 50MB to I/O. Explain each involved signal, register and pins. What are the different mode of transfer used by DMA? Explain each of them.",
  off: true,
  sol: `<p>A DMA controller lets an I/O device access memory directly with little CPU involvement. It talks to the CPU over the data bus and control lines; the CPU selects its registers through the address bus with DS (DMA select) and RS (register select); RD and WR are two-way.</p>`
    + ol("When BG (bus grant) = 0 the CPU can read/write the DMA registers like I/O interface registers; the CPU loads the starting address, the word count (50 MB) and the control word.", "The device raises DMA request; the controller raises BR (bus request). The CPU finishes its bus cycle, floats its buses and answers BG = 1.", "With BG = 1 the DMA owns the buses: it puts the address on the address bus, raises RD/WR, sends DMA acknowledge to the device, and the word moves between memory and the device. Address register increments, word count decrements.", "When the word count reaches zero the DMA drops BR, returns the buses and interrupts the CPU.")
    + `<p><b>Registers</b>: Address register (location in memory), Word count register (number of words to move), Control register (transfer mode).</p>`
    + sfig("d24-dma-block.png", "Official DMA controller block diagram: DS, RS, RD, WR, BR, BG, interrupt, address, word count and control registers", "Block diagram (official)")
    + sfig("d24-dma-modes.png", "Four DMA transfer modes: block/burst, single byte/cycle stealing, demand, hidden/transparent", "The four modes of transfer (official)") });
O({ id: "t-d25-q1ba", u: 5, t: "5.6", ref: "EST Dec 2025 · Q1.(b) A", marks: "5",
  q: "Consider the following instruction sequence executed on a 5-stage RISC pipeline (IF → ID → EX → MEM → WB) with forwarding support but no branch prediction:<br>I1: LW R1, 0(R2)<br>I2: ADD R3, R1, R4<br>I3: SUB R5, R3, R6<br>I4: BEQ R5, R0, LABEL<br>I5: AND R7, R1, R8<br>a. Identify all the pipeline hazards present in the given instruction sequence.<br>b. Suggest an appropriate solution for each identified hazard.",
  off: true,
  sol: `<p><b>(a) Hazards</b></p>` + ol("I1 → I2 on R1: RAW, load-use hazard (I1 loads R1, I2 uses it).", "I2 → I3 on R3: RAW hazard.", "I3 → I4 on R5: RAW hazard (BEQ compares R5).", "I1 → I5 on R1: RAW hazard.", "I4 is a branch with no prediction: control hazard; I5 may be a wrong-path instruction.")
    + `<p><b>(b) Solutions</b></p>` + ol("Load-use I1 → I2: the loaded value exists only after MEM, so even with forwarding insert 1 stall (or schedule an independent instruction in between).", "I2 → I3: forward the ADD result EX/MEM → EX: no stall.", "I3 → I4: stall until R5 is ready for the comparison, or resolve BEQ in EX using forwarding.", "I1 → I5: enough instructions in between; forwarding / normal WB timing, no extra stall.", "Control hazard at I4: stall fetch after the branch until it is resolved, or flush the wrongly fetched instruction(s).") });
O({ id: "t-d25-q1bb", u: 4, t: "4.8", ref: "EST Dec 2025 · Q1.(b) B", marks: "2",
  q: "State four logical differences between RISC and CISC. Support your answer with suitable example.",
  off: true,
  sol: ol("Instruction set size: RISC small and simple; CISC large and complex.", "Instruction format: RISC fixed-length; CISC often variable-length.", "Memory access: RISC is load/store (only LOAD/STORE touch memory); CISC lets many instructions work directly on memory.", "Execution and pipelining: RISC uniform simple stages, easy to pipeline; CISC instructions take varying cycles, harder to pipeline.")
    + `<p>Example. RISC (MIPS-like): <span class="f">LW R1, 0(R2); ADD R3, R1, R4</span>. CISC (x86-like): <span class="f">ADD EAX, [RBX]</span> uses memory as an operand directly.</p>` });
O({ id: "t-d25-q3a", u: 7, t: "7.5", ref: "EST Dec 2025 · Q3.(a)", marks: "5 + 3",
  q: "Transferring data between input/output (I/O) devices and memory can slow performance if the CPU manages every step. To overcome this, a Direct Memory Access (DMA) Controller is used.<br>A. Explain the step by step working of DMA when memory needs to transfer files of size 70MB to I/O. Explain each involved signal, registers and pins by giving suitable diagram.<br>B. Compare different modes of transfer in DMA with respect to: CPU starvation, memory latency, suitability for real-time applications (discuss at least 2 modes).",
  off: true,
  sol: sfig("d25-dma-block.png", "Official block diagram of the DMA controller with CPU bus request and bus grant", "DMA block diagram (official)")
    + `<p>With programmed or interrupt-driven I/O the CPU handles every byte, which wastes it on large transfers. DMA lets the device move data to/from memory directly; the CPU only sets it up and is interrupted at the end.</p>`
    + `<p><b>Registers</b>: Address Register (start address of the 70 MB block), Word Count Register (amount to move), Control Register (read/write, burst or cycle stealing).</p>`
    + ptbl(["Signal", "Direction", "Function"], [["DRQ (DMA request)", "I/O → DMA", "device ready"], ["DACK (DMA acknowledge)", "DMA → I/O", "transfer granted"], ["BR / HOLD", "DMA → CPU", "asks for the bus"], ["BG / HLDA", "CPU → DMA", "CPU releases the bus"], ["MEMR / MEMW", "DMA → memory", "memory read / write"], ["IOR / IOW", "DMA → I/O", "I/O read / write"], ["INT", "DMA → CPU", "transfer complete"]])
    + ol("CPU loads the start address, the size (70 MB) and the direction (memory → I/O), enables the DMA and carries on.", "The device asserts DRQ.", "DMA asserts BR/HOLD; the CPU finishes its current cycle and answers BG/HLDA.", "DMA becomes bus master (CPU buses tri-stated).", "Each cycle: address on the bus, MEMR reads memory, IOW writes the device; address register +1, word count −1, until all 70 MB has moved.", "Word count = 0: DMA releases the bus and interrupts the CPU.")
    + ptbl(["Mode", "CPU starvation", "Memory latency", "Real-time suitability"], [["Burst", "very high", "high", "poor"], ["Cycle stealing", "low", "moderate", "good"], ["Demand", "medium–high", "medium–high", "moderate"], ["Transparent", "none", "very low", "excellent"]]) });
O({ id: "t-d25-q3ba", u: 7, t: "7.3", ref: "EST Dec 2025 · Q3.(b) A", marks: "3",
  q: "Differentiate between Interrupt Driven (I/O) and Programmed I/O. (Give any 6 differences)",
  off: true,
  sol: ptbl(["", "Interrupt-driven I/O", "Programmed I/O"], [["1", "the device interrupts the CPU when it needs service", "the CPU keeps polling the device status"], ["2", "CPU is free to do other work", "CPU stays busy checking the device"], ["3", "needs extra interrupt hardware", "no extra hardware"], ["4", "more complex and costly", "simpler and cheaper"], ["5", "interrupt priority must be managed", "no priority handling"], ["6", "uses an interrupt vector table (IVT)", "no IVT"]]) });
O({ id: "t-d25-q4b", u: 2, t: "2.1", ref: "EST Dec 2025 · Q4.(b)", marks: "5",
  q: "Consider the question given in 4a, Draw the complete Datapath block diagram that implements all five transfers into R5, the final 6-to-1 mux feeding R5, proper lines from timing variables T0–T4, and load-enable logic for R5.",
  off: true,
  sol: sfig("d25-datapath.png", "Official datapath: R0 to R4, a 4 to 1 MUX-A, 16-bit adder and AND unit feeding a 6 to 1 MUX into R5, with OR gates from T0 to T4 for M0, M1, M2 and LD5", "The official datapath diagram")
    + ol("Functional units: a 16-bit adder for R2 + R3 and a 16-bit AND unit for R4 ∧ R1.", "MUX-A: 4-to-1 selecting R0…R3 with S1 S0.", "Final 6-to-1 MUX inputs: I0 = R0 (000), I1 = R1 (001), I2 = adder (010), I3 = AND (011), I4 = MUX-A (100), I5 = inactive (101).", "Control logic from T0–T4: M2 = T4 + T0′T1′T2′T3′T4′, M1 = T2 + T3, M0 = T1 + T3, LD5 = T0 + T1 + T2 + T3 + T4; R5 is clocked.") });

O({ id: "t-j25-q2c", u: 7, t: "7.3", ref: "EST July 2025 · Q2.C", marks: "2",
  q: "Differentiate between Interrupted I/O and Programmed I/O. (Give 4 differences only)",
  sol: ptbl(["", "Interrupt-initiated I/O", "Programmed I/O"], [["1", "the device raises an interrupt when it is ready", "the CPU keeps testing the device's flag (busy-wait / polling)"], ["2", "CPU does useful work between transfers", "CPU time is wasted in the waiting loop"], ["3", "needs interrupt hardware (IEN, interrupt request lines, priority logic) and a service routine", "no extra hardware: a simple program loop"], ["4", "suited to slow devices and many devices", "suited only to fast or simple devices"]]) });
O({ id: "t-j25-q3a", u: 5, t: "5.6", ref: "EST July 2025 · Q3.A", marks: "4",
  q: "What are different pipeline hazards? Discuss briefly with example.",
  sol: ol(`<b>Structural</b>: two instructions need the same hardware in one cycle, e.g. an instruction fetch and a data load both need a single memory port. Fix: stall, or separate instruction/data memories.`, `<b>Data</b>: an instruction needs a result that is not ready yet, e.g. ADD R0, R2, R1 then SUB R4, R3, R0 (RAW). Also WAR and WAW. Fix: forwarding, stalls (bubbles), or reordering.`, `<b>Control (branch)</b>: the next instruction depends on a branch outcome, e.g. BEQ R5, R0, L: instructions fetched after it may be wrong. Fix: stall, branch prediction (static or with a branch target buffer), delayed branch.`) });
O({ id: "t-j25-q3b", u: 7, t: "7.5", ref: "EST July 2025 · Q3.B", marks: "4",
  q: "Explain the detailed working of DMA Controller with a neat diagram.",
  sol: sfig("d25-dma-block.png", "Block diagram of the DMA controller connected to the CPU with BR and BG", "DMA controller block diagram")
    + ol("Registers: address register (memory address), word count register (words left), control register (direction and mode). The CPU reads/writes them through DS and RS like I/O registers while BG = 0.", "Initialisation: the CPU loads the start address, the word count and the mode, then goes back to its program.", "The device raises DMA request; the controller raises BR. The CPU finishes its bus cycle, puts its buses in high impedance and sets BG = 1.", "The DMA places the address on the address bus, activates RD or WR and sends DMA acknowledge to the device; the word moves directly between memory and the device. Address register +1, word count −1.", "Burst mode repeats until the count is zero; cycle stealing gives the bus back after each word and asks again.", "At word count 0 the DMA removes BR and interrupts the CPU to say the block is done.") });
O({ id: "t-j25-q6", u: 4, t: "4.3", ref: "EST July 2025 · Q6", marks: "8",
  q: "Write a program to evaluate the arithmetic statement: X = (A − B + C × (D × E − F)) / (G + H × K)<br>a) Using a general register computer with three address instructions.<br>b) Using a general register computer with two address instructions.<br>c) Using an accumulator type computer with one address instructions.<br>d) Using a stack organized computer with zero-address instructions.",
  sol: ptbl(["(a) Three-address", "(b) Two-address", "(c) One-address", "(d) Zero-address"], [
      ["SUB R1, A, B", "MOV R1, A", "LOAD D", "PUSH A"], ["MUL R2, D, E", "SUB R1, B", "MUL E", "PUSH B"], ["SUB R2, R2, F", "MOV R2, D", "SUB F", "SUB"], ["MUL R2, R2, C", "MUL R2, E", "MUL C", "PUSH C"], ["ADD R1, R1, R2", "SUB R2, F", "ADD A", "PUSH D"], ["MUL R3, H, K", "MUL R2, C", "SUB B", "PUSH E"], ["ADD R3, R3, G", "ADD R1, R2", "STORE T", "MUL"], ["DIV X, R1, R3", "MOV R3, H", "LOAD H", "PUSH F"], ["", "MUL R3, K", "MUL K", "SUB"], ["", "ADD R3, G", "ADD G", "MUL"], ["", "DIV R1, R3", "STORE T2", "ADD"], ["", "MOV X, R1", "LOAD T", "PUSH G"], ["", "", "DIV T2", "PUSH H"], ["", "", "STORE X", "PUSH K"], ["", "", "", "MUL"], ["", "", "", "ADD"], ["", "", "", "DIV"], ["", "", "", "POP X"]])
    + `<p>Reverse Polish: <span class="f">A B − C D E × F − × + G H K × + /</span>. In (c) T and T2 are temporary memory words.</p>` });

O({ id: "t-j26-q01c", u: 2, t: "2.3", ref: "EST July 2026 · Q01.C", marks: "4",
  q: "Design a 4-bit arithmetic circuit that implements eight arithmetic microoperations (add, add with carry, subtract with borrow, subtract, transfer, increment, decrement and transfer with carry) using binary adders and 4 × 1 multiplexers. Draw the circuit for one typical stage and give the complete function table showing the values of the selection inputs S1, S0, the input carry Cin, the value of Y applied to the adder, and the resulting microoperation.",
  sol: `<p>One stage i: a full adder with X = Aᵢ and Y = output of a 4 × 1 MUX whose data inputs are Bᵢ (0), Bᵢ′ (1), 0 (2) and 1 (3), selected by S1 S0. Cin goes into the first stage; carries ripple from stage to stage; Cout of the last stage is the carry out. Output D = A + Y + Cin.</p>`
    + ptbl(["S1", "S0", "Cin", "Y", "D = A + Y + Cin", "Microoperation"], [["0", "0", "0", "B", "A + B", "add"], ["0", "0", "1", "B", "A + B + 1", "add with carry"], ["0", "1", "0", "B′", "A + B′", "subtract with borrow"], ["0", "1", "1", "B′", "A + B′ + 1", "subtract"], ["1", "0", "0", "0", "A", "transfer A"], ["1", "0", "1", "0", "A + 1", "increment A"], ["1", "1", "0", "1 (all 1s)", "A − 1", "decrement A"], ["1", "1", "1", "1 (all 1s)", "A", "transfer A"]]) });
O({ id: "t-j26-q02b", u: 6, t: "6.3", ref: "EST July 2026 · Q02.B", marks: "3",
  q: "Answer the following with reference to cache memory:<br>(a) What is meant by the principle of locality of reference? Distinguish between temporal and spatial locality with one example each, and explain how a cache memory exploits both to reduce the average memory access time.<br>(b) Differentiate between the write-through and write-back cache write policies, stating one advantage and one disadvantage of each. Also explain what is meant by a dirty bit and in which of the two policies it is required.",
  sol: ol(`<b>Locality of reference</b>: in any short interval, a program's memory references cluster in a few small areas.`, `<b>Temporal</b>: a word used now is likely to be used again soon (loop counters, the instructions of a loop body). <b>Spatial</b>: words near a referenced word are likely to be used soon (array elements in order, sequential instructions).`, `The cache keeps recently used words (temporal) and brings in a whole block around a miss (spatial), so most references hit the fast cache: Tavg = h·Tc + (1 − h)(Tc + Tm) falls as h rises.`)
    + ptbl(["", "Write-through", "Write-back"], [["How", "every write updates cache and main memory", "write only the cache; memory is updated when the block is replaced"], ["Advantage", "main memory always current (good for DMA / multiprocessors)", "fewer memory writes, faster"], ["Disadvantage", "a memory write on every store, more traffic", "memory can be stale; replacement takes longer"]])
    + `<p><b>Dirty bit</b>: one bit per cache block, set when the block is written. On replacement only dirty blocks are written back. It is needed in <b>write-back</b>.</p>` });
O({ id: "t-j26-q02c", u: 3, t: "3.8", ref: "EST July 2026 · Q02.C", marks: "4",
  q: "Explain the interrupt cycle of the basic computer with the help of a neat flowchart. Clearly bring out the role of the flip-flops IEN, FGI, FGO and R, write the register-transfer (micro-operation) statements executed during the interrupt cycle, and explain how control returns to the interrupted program.",
  sol: ol("IEN (interrupt enable) is set by ION and cleared by IOF. FGI = 1 when the input register has a new character; FGO = 1 when the output register is ready for one. R is the interrupt flip-flop.", "Flowchart: at the end of each instruction cycle, if R = 0 do a normal fetch. During execute, if IEN = 1 and (FGI = 1 or FGO = 1), set R ← 1: T0′T1′T2′(IEN)(FGI + FGO): R ← 1.", "If R = 1 the next cycle is the interrupt cycle instead of a fetch:", `${f("RT0: AR ← 0, TR ← PC")}`, `${f("RT1: M[AR] ← TR, PC ← 0")}  (the return address is saved in location 0)`, `${f("RT2: PC ← PC + 1, IEN ← 0, R ← 0, SC ← 0")}`, "PC = 1 holds a BUN to the service routine. The routine checks FGI/FGO, does the transfer, then executes ION and BUN 0 I (indirect through location 0), which puts the saved return address back in PC: the interrupted program resumes.") });
O({ id: "t-j26-q04ba", u: 6, t: "6.6", ref: "EST July 2026 · Q04.B (a)", marks: "2.5",
  q: "What is an associative (content-addressable) memory? Draw its block diagram, explain the function of the argument register, key register and match register, and state one typical application in a memory system.",
  sol: ol("An associative memory (CAM) is accessed by content, not by address: a word is found by comparing a search pattern with every stored word in parallel.", "Block diagram: argument register A and key register K feed an array of m words × n bits; every word has its own match logic; the match register M has one bit per word; read/write inputs and the input/output lines connect to the array.", "Argument register A holds the word (pattern) to search for. Key register K masks it: only bit positions where K = 1 are compared. Match register M: bit Mᵢ is set when word i matches A in all unmasked positions.", "Applications: the page table of a virtual memory (associative page table / TLB) and the tag store of a fully associative cache.") });
O({ id: "t-j26-q04bb", u: 6, t: "6.7", ref: "EST July 2026 · Q04.B (b)", marks: "2.5",
  q: "Explain memory interleaving. Distinguish between low-order and high-order interleaving with the help of diagrams, and state which of the two is better suited for improving the effective memory bandwidth and why.",
  sol: ol("Interleaving divides main memory into several independent modules (banks), each with its own address and data registers, so several accesses can overlap.", "High-order interleaving: the high-order address bits select the module, the low-order bits the word inside it. Consecutive addresses lie in the same module, so sequential accesses cannot overlap; good for expansion and isolation.", "Low-order interleaving: the low-order bits select the module (e.g. 2 bits for 4 modules) and the rest select the word. Consecutive addresses go to consecutive modules, so a block of words is fetched in parallel or overlapped.", "Low-order interleaving improves bandwidth: e.g. a 4-word block with 4 cycles to send the address, 24 per access and 4 per word costs 4 + 4 × (24 + 4) = 116 cycles normally but 4 + 24 + 4 × 4 = 44 cycles 4-way interleaved.") });
O({ id: "t-j26-q05a", u: 7, t: "7.5", ref: "EST July 2026 · Q05.A (a)", marks: "5",
  q: "What is Direct Memory Access (DMA)? Draw a neat block diagram of a DMA controller showing the address register, word count register, control register, data register and the DMA request (BR) / DMA acknowledge (BG) lines. Explain how a complete DMA transfer is initiated by the CPU, carried out by the controller and terminated, clearly bringing out how the CPU releases the address, data and control buses to the DMA controller. Also differentiate between the burst (block) transfer mode and the cycle-stealing mode of DMA operation.",
  sol: sfig("d25-dma-block.png", "Block diagram of the DMA controller connected to the CPU with BR and BG", "DMA controller block diagram")
    + ol("DMA transfers data between a device and memory without the CPU moving each word.", "Initiation: the CPU writes the start address, word count and control (direction, mode) into the controller's registers through the data bus while BG = 0.", "Transfer: the device requests service; the controller raises BR. The CPU completes its bus cycle, puts its address, data and control buses in high impedance and raises BG. The controller now drives the address bus, RD/WR and the device acknowledge; each word moves through the data bus (data register), the address register increments, the word count decrements.", "Termination: at word count zero the controller drops BR, the CPU takes the buses back when BG falls, and the controller interrupts the CPU.")
    + ptbl(["", "Burst (block) mode", "Cycle stealing"], [["Bus use", "keeps the bus for the whole block", "takes the bus for one word, then returns it"], ["CPU", "halted for the whole transfer", "delayed one memory cycle per word"], ["Speed", "fastest transfer", "slower transfer, CPU keeps running"], ["Suits", "fast devices (disk) with large blocks", "slower devices; real-time systems"]]) });
O({ id: "t-j26-q05ba", u: 7, t: "7.3", ref: "EST July 2026 · Q05.B (a)", marks: "3",
  q: "Explain the three modes of I/O data transfer — programmed I/O, interrupt-initiated I/O and DMA. For each mode, state how far the CPU is involved in the transfer and give one situation in which that mode is preferred.",
  sol: ptbl(["Mode", "CPU involvement", "Preferred when"], [["Programmed I/O", "the CPU tests the device flag in a loop and moves every word itself", "a simple, fast device or a dedicated controller with nothing else to do"], ["Interrupt-initiated I/O", "the CPU runs other work; the device interrupts, then the CPU's service routine moves the word", "slow devices such as a keyboard or printer, many devices"], ["DMA", "the CPU only sets up the transfer and handles the final interrupt; the DMA controller moves the block", "large, fast block transfers such as disk to memory"]]) });

return B;
})();
