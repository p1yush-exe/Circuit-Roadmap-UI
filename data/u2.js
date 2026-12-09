// Unit 2 — Register Transfer & Microoperations (cheat sheets only; no MCQs)
window.CAO = window.CAO || { units: [] };
CAO.units.push({
  id: "u2", num: 2, title: "Register Transfer & Microoperations",
  blurb: "RTL notation, bus & memory transfer, arithmetic / logic / shift microoperations, the arithmetic logic shift unit.",
  topics: [
/* ------------------------------------------------------------------ 2.1 */
{
id: "2.1", title: "Microoperations & Register Transfer Language",
sheet: `
<ul>
<li>A digital system is defined by its <b>registers</b>, the <b>microoperations</b> on their data, and the <b>control</b> that sequences them.</li>
<li><b>Microoperation</b>: elementary operation on data in one or more registers, done in one clock pulse (shift, load, clear, count, add…).</li>
<li><b>Register Transfer Language (RTL)</b>: symbolic notation for microoperation transfers between registers.</li>
<li>Registers are named by capitals that say their job: <b>MAR</b>, <b>PC</b>, <b>IR</b>, R1… Bits numbered 0 (right) to n−1. R2(0–7) = low byte (L), R2(8–15) = high byte (H).</li>
</ul>
<h4>Notation</h4>
<table>
<tr><th>Symbol</th><th>Meaning</th><th>Example</th></tr>
<tr><td>Capital letters (+ digits)</td><td>Register</td><td>MAR, R2</td></tr>
<tr><td>Parentheses</td><td>Part of a register</td><td>R2(0–7), R2(L)</td></tr>
<tr><td>Arrow ←</td><td>Transfer (replacement)</td><td>R2 ← R1</td></tr>
<tr><td>Comma ,</td><td>Separates simultaneous microoperations</td><td>R2 ← R1, R1 ← R2</td></tr>
<tr><td>Colon :</td><td>Ends a control function</td><td>P: R2 ← R1</td></tr>
<tr><td>Square brackets</td><td>Memory word at address</td><td>DR ← M[AR]</td></tr>
</table>
<div class="formula">If (P = 1) then (R2 ← R1)   ≡   P: R2 ← R1</div>
<ul>
<li>The transfer happens on the clock edge <b>while P = 1</b>: P drives the register's <b>load</b> input.</li>
<li><code>T: R2 ← R1, R1 ← R2</code> is a legal <b>swap</b> in one clock pulse (edge-triggered registers).</li>
<li>Conditional: "if P then R1 ← R2 else if Q then R1 ← R3" = <code>P: R1 ← R2</code> and <code>P'Q: R1 ← R3</code>.</li>
</ul>
<div class="tip">A <b>+</b> in a control function means <b>OR</b>; in a microoperation it means <b>arithmetic add</b>. ∨ is the OR microoperation. <code>P + Q: R1 ← R2 + R3, R4 ← R5 ∨ R6</code></div>
<h4>Illegal statements (slide Q23)</h4>
<ul>
<li><code>xT: AR ← AR', AR ← 0</code>: complement and clear the same register at once.</li>
<li><code>yT: R1 ← R2, R1 ← R3</code>: two values into one register at once.</li>
<li><code>zT: PC ← AR, PC ← PC + 1</code>: load and increment PC at once.</li>
</ul>
`,
q: []
},
/* ------------------------------------------------------------------ 2.2 */
{
id: "2.2", title: "Bus & Memory Transfer",
sheet: `
<p>Wiring every register to every other uses too many wires, so a <b>common bus</b> is used: one line per bit, and control signals pick which register drives the bus.</p>
<h4>Bus built from multiplexers</h4>
<div class="formula">N registers of K bits each → <b>K multiplexers</b>, each <b>N × 1</b>, with <b>log₂N</b> select lines (shared)</div>
<ul>
<li>4 registers × 4 bits: four 4×1 MUXes, S1S0 = 00 A, 01 B, 10 C, 11 D.</li>
<li>16 registers × 32 bits: <b>32</b> MUXes of <b>16×1</b>, <b>4</b> select inputs each.</li>
<li>To move C → A: S1S0 = 10 (C on bus), enable <b>load</b> of A, apply a clock pulse.</li>
</ul>
<div class="formula">T: BUS ← C, R1 ← BUS   (written simply R1 ← C)</div>
<h4>Three-state bus buffers</h4>
<ul>
<li>Outputs: <b>0</b>, <b>1</b>, or <b>high impedance</b> (open circuit, no logical meaning).</li>
<li>Control input C = 1 → acts as a normal buffer; C = 0 → high-Z.</li>
<li>Only <b>one</b> buffer per bus line may be enabled at a time → drive the controls from a <b>decoder</b>. Decoder E = 0 → all buffers off.</li>
<li>N registers × K bits: K bus lines, <b>N×K</b> three-state buffers, one log₂N-to-N decoder.</li>
<li>Ordinary gates can't be wired together on a bus: two outputs driving one line would conflict.</li>
</ul>
<h4>Memory transfer</h4>
<table>
<tr><th>Op</th><th>RTL</th><th>Meaning</th></tr>
<tr><td>Read</td><td>DR ← M[AR]</td><td>Word at the address in AR goes to DR</td></tr>
<tr><td>Write</td><td>M[AR] ← R1</td><td>R1 goes into the word at address AR</td></tr>
<tr><td>Self-indirect</td><td>R5 ← M[R5]</td><td>Read the word addressed by R5 back into R5 (old value lost)</td></tr>
</table>
<h4>Timing-signal MUX design (slide Q2)</h4>
<p>T0…T3 select R0…R3 into R5 through a 4×1 MUX: <b>S1 = T2 + T3</b>, <b>S0 = T1 + T3</b>, <b>Load(R5) = T0 + T1 + T2 + T3</b> (an encoder + OR gate).</p>
`,
q: []
},
/* ------------------------------------------------------------------ 2.3 */
{
id: "2.3", title: "Arithmetic Microoperations & Circuits",
sheet: `
<table>
<tr><th>RTL</th><th>Meaning</th></tr>
<tr><td>R3 ← R1 + R2</td><td>Add</td></tr>
<tr><td>R3 ← R1 − R2</td><td>Subtract</td></tr>
<tr><td>R2 ← R2'</td><td>1's complement</td></tr>
<tr><td>R2 ← R2' + 1</td><td>2's complement (negate)</td></tr>
<tr><td>R3 ← R1 + R2' + 1</td><td>R1 − R2 (subtraction by 2's complement)</td></tr>
<tr><td>R1 ← R1 + 1 / R1 − 1</td><td>Increment / decrement</td></tr>
</table>
<p>Multiply and divide are not basic microoperations (done by sequences of add and shift).</p>
<h4>4-bit binary adder</h4>
<p>4 full adders in cascade (ripple carry): C<sub>i+1</sub> of one stage goes into the next. Inputs A0–A3, B0–B3, C0; outputs S0–S3, C4.</p>
<h4>Binary adder-subtractor</h4>
<ul>
<li>Each B<sub>i</sub> goes through an <b>XOR</b> with mode <b>M</b>; M also feeds C0.</li>
<li><b>M = 0</b>: B ⊕ 0 = B, C0 = 0 → <b>A + B</b>.</li>
<li><b>M = 1</b>: B ⊕ 1 = B', C0 = 1 → <b>A + B' + 1 = A − B</b>.</li>
</ul>
<table>
<tr><th>M</th><th>A</th><th>B</th><th>S</th><th>C4</th></tr>
<tr><td>0</td><td>0111</td><td>0110</td><td>1101</td><td>0</td></tr>
<tr><td>0</td><td>1000</td><td>1001</td><td>0001</td><td>1</td></tr>
<tr><td>1</td><td>1100</td><td>1000</td><td>0100</td><td>1</td></tr>
<tr><td>1</td><td>0101</td><td>1010</td><td>1011</td><td>0</td></tr>
<tr><td>1</td><td>0000</td><td>0001</td><td>1111</td><td>0</td></tr>
</table>
<p>For subtraction, C4 = 1 means A ≥ B (no borrow).</p>
<h4>Incrementer & decrementer</h4>
<ul>
<li>4-bit incrementer = <b>4 half adders</b> in cascade; one input of the first is fixed at 1.</li>
<li>Decrementer with 4 full adders: A − 1 = A + 1111 (add 2's complement of 1).</li>
</ul>
<h4>Arithmetic circuit (4 × 1 MUX in front of each full adder's Y input)</h4>
<div class="formula">D = A + Y + C<sub>in</sub>, Y chosen by S1 S0: 00 → B, 01 → B', 10 → 0, 11 → 1 (all 1s)</div>
<table>
<tr><th>S1 S0 C<sub>in</sub></th><th>Y</th><th>D</th><th>Microoperation</th></tr>
<tr><td>0 0 0</td><td>B</td><td>A + B</td><td>Add</td></tr>
<tr><td>0 0 1</td><td>B</td><td>A + B + 1</td><td>Add with carry</td></tr>
<tr><td>0 1 0</td><td>B'</td><td>A + B'</td><td>Subtract with borrow</td></tr>
<tr><td>0 1 1</td><td>B'</td><td>A + B' + 1</td><td>Subtract</td></tr>
<tr><td>1 0 0</td><td>0</td><td>A</td><td>Transfer A</td></tr>
<tr><td>1 0 1</td><td>0</td><td>A + 1</td><td>Increment</td></tr>
<tr><td>1 1 0</td><td>1</td><td>A − 1</td><td>Decrement</td></tr>
<tr><td>1 1 1</td><td>1</td><td>A</td><td>Transfer A</td></tr>
</table>
<div class="tip">Cascading two 4-bit arithmetic ICs into 8 bits: share S1, S0; C<sub>out</sub> of the low chip goes to C<sub>in</sub> of the high chip.</div>
`,
q: []
},
/* ------------------------------------------------------------------ 2.4 */
{
id: "2.4", title: "Logic Microoperations & Applications",
sheet: `
<p>Bit-wise operations: each bit of the register treated as a separate Boolean variable. Symbols: ∧ AND, ∨ OR, ⊕ XOR, ' complement.</p>
<div class="formula">P: R1 ← R1 ⊕ R2   1010 ⊕ 1100 = 0110</div>
<h4>The 16 functions of two variables (x = 0011, y = 0101)</h4>
<table>
<tr><th>F</th><th>Boolean</th><th>Microop</th><th>Name</th><th>F</th><th>Boolean</th><th>Microop</th><th>Name</th></tr>
<tr><td>0000</td><td>0</td><td>F ← 0</td><td>Clear</td><td>1000</td><td>(x+y)'</td><td>F ← (A∨B)'</td><td>NOR</td></tr>
<tr><td>0001</td><td>xy</td><td>F ← A∧B</td><td>AND</td><td>1001</td><td>(x⊕y)'</td><td>F ← (A⊕B)'</td><td>XNOR</td></tr>
<tr><td>0010</td><td>xy'</td><td>F ← A∧B'</td><td></td><td>1010</td><td>y'</td><td>F ← B'</td><td>Comp. B</td></tr>
<tr><td>0011</td><td>x</td><td>F ← A</td><td>Transfer A</td><td>1011</td><td>x+y'</td><td>F ← A∨B'</td><td></td></tr>
<tr><td>0100</td><td>x'y</td><td>F ← A'∧B</td><td></td><td>1100</td><td>x'</td><td>F ← A'</td><td>Comp. A</td></tr>
<tr><td>0101</td><td>y</td><td>F ← B</td><td>Transfer B</td><td>1101</td><td>x'+y</td><td>F ← A'∨B</td><td></td></tr>
<tr><td>0110</td><td>x⊕y</td><td>F ← A⊕B</td><td>XOR</td><td>1110</td><td>(xy)'</td><td>F ← (A∧B)'</td><td>NAND</td></tr>
<tr><td>0111</td><td>x+y</td><td>F ← A∨B</td><td>OR</td><td>1111</td><td>1</td><td>F ← all 1s</td><td>Set</td></tr>
</table>
<p>Hardware uses only <b>AND, OR, XOR, complement</b> (4×1 MUX per bit, S1S0 = 00 AND, 01 OR, 10 XOR, 11 complement); the rest are derived.</p>
<h4>Applications (A = 1010, B = 1100)</h4>
<table>
<tr><th>Operation</th><th>Microop</th><th>Result</th><th>Effect</th></tr>
<tr><td><b>Selective set</b></td><td>A ← A ∨ B</td><td>1110</td><td>Set bits of A where B = 1</td></tr>
<tr><td><b>Selective complement</b></td><td>A ← A ⊕ B</td><td>0110</td><td>Flip bits of A where B = 1</td></tr>
<tr><td><b>Selective clear</b></td><td>A ← A ∧ B'</td><td>0010</td><td>Clear bits of A where B = 1</td></tr>
<tr><td><b>Mask</b></td><td>A ← A ∧ B</td><td>1000</td><td>Clear bits of A where B = 0</td></tr>
<tr><td><b>Insert</b></td><td>mask, then OR</td><td>–</td><td>Replace a group of bits with a new value</td></tr>
<tr><td><b>Clear (compare)</b></td><td>A ← A ⊕ B</td><td>0 if A = B</td><td>All-zero result means equal</td></tr>
</table>
<div class="formula">Insert 1001 into the left half of A = 0110 1010:<br>A ∧ 0000 1111 = 0000 1010 → ∨ 1001 0000 = 1001 1010</div>
<div class="tip">"Find B and the operation" questions: if only 1s are added → OR; bits flipped → XOR (B = A ⊕ target); only 1s removed → AND. A = 11011001 → 01101101 needs XOR with B = 10110100.</div>
`,
q: []
},
/* ------------------------------------------------------------------ 2.5 */
{
id: "2.5", title: "Shift Microoperations",
sheet: `
<p>Used for serial transfer. Three types: <b>logical</b>, <b>circular</b>, <b>arithmetic</b>.</p>
<table>
<tr><th>RTL</th><th>Name</th><th>10011001 →</th><th>Rule</th></tr>
<tr><td>R ← shl R</td><td>Logical shift left</td><td>00110010</td><td>MSB lost, 0 enters at right</td></tr>
<tr><td>R ← shr R</td><td>Logical shift right</td><td>01001100</td><td>LSB lost, 0 enters at left</td></tr>
<tr><td>R ← cil R</td><td>Circular left (rotate)</td><td>00110011</td><td>MSB moves to LSB, nothing lost</td></tr>
<tr><td>R ← cir R</td><td>Circular right</td><td>11001100</td><td>LSB moves to MSB</td></tr>
<tr><td>R ← ashl R</td><td>Arithmetic left (×2)</td><td>00110010</td><td>0 enters at right; sign may change → overflow</td></tr>
<tr><td>R ← ashr R</td><td>Arithmetic right (÷2)</td><td>11001100</td><td>Sign bit kept (copied), LSB lost</td></tr>
</table>
<h4>Arithmetic shift overflow</h4>
<div class="formula">V<sub>s</sub> = R<sub>n−1</sub> ⊕ R<sub>n−2</sub>  (before ashl: if the top two bits differ, the sign flips → overflow)</div>
<p>10011100: ashr → 11001110; ashl → 00111000, <b>overflow</b> (negative became positive).</p>
<h4>Worked sequence (slide Q21) R = 11011101</h4>
<div class="formula">shl → 10111010<br>cir → 01011101<br>shr → 00101110<br>cil → 01011100</div>
<h4>4-bit combinational shifter</h4>
<ul>
<li>4 MUXes of 2×1. <b>S = 0</b> → shift right (H0 = I<sub>R</sub>, H1 = A0, H2 = A1, H3 = A2). <b>S = 1</b> → shift left (H0 = A1, H1 = A2, H2 = A3, H3 = I<sub>L</sub>).</li>
<li>A = 1001, S = 1, I<sub>L</sub> = 0 → H = A1 A2 A3 I<sub>L</sub> read as H0…H3 = 0, 0, 1, 0.</li>
</ul>
<div class="tip">Register-transfer microoperations don't change the information content (just copy it); shifts and arithmetic do.</div>
`,
q: []
},
/* ------------------------------------------------------------------ 2.6 */
{
id: "2.6", title: "Arithmetic Logic Shift Unit & Solved Exercises",
sheet: `
<p>One combined circuit with common select inputs: each stage has an arithmetic circuit, a logic circuit and shift inputs feeding a <b>4×1 MUX</b> picked by S3 S2.</p>
<table>
<tr><th>S3 S2 S1 S0 C<sub>in</sub></th><th>Operation</th><th>Function</th></tr>
<tr><td>0 0 0 0 0</td><td>F = A</td><td>Transfer A</td></tr>
<tr><td>0 0 0 0 1</td><td>F = A + 1</td><td>Increment A</td></tr>
<tr><td>0 0 0 1 0</td><td>F = A + B</td><td>Addition</td></tr>
<tr><td>0 0 0 1 1</td><td>F = A + B + 1</td><td>Add with carry</td></tr>
<tr><td>0 0 1 0 0</td><td>F = A + B'</td><td>Subtract with borrow</td></tr>
<tr><td>0 0 1 0 1</td><td>F = A + B' + 1</td><td>Subtraction</td></tr>
<tr><td>0 0 1 1 0</td><td>F = A − 1</td><td>Decrement A</td></tr>
<tr><td>0 0 1 1 1</td><td>F = A</td><td>Transfer A</td></tr>
<tr><td>0 1 0 0 x</td><td>F = A ∧ B</td><td>AND</td></tr>
<tr><td>0 1 0 1 x</td><td>F = A ∨ B</td><td>OR</td></tr>
<tr><td>0 1 1 0 x</td><td>F = A ⊕ B</td><td>XOR</td></tr>
<tr><td>0 1 1 1 x</td><td>F = A'</td><td>Complement A</td></tr>
<tr><td>1 0 x x x</td><td>F = shr A</td><td>Shift right into F</td></tr>
<tr><td>1 1 x x x</td><td>F = shl A</td><td>Shift left into F</td></tr>
</table>
<div class="tip">This ALSU arithmetic table orders S1S0 as 00 → A(+C<sub>in</sub>), 01 → A + B, 10 → A + B', 11 → A − 1. Mano's standalone arithmetic circuit (topic 2.3) uses 00 B, 01 B', 10 0, 11 1. Check which table the question uses.</div>
<h4>Microoperation sequence (slide Q19)</h4>
<div class="formula">AR=11110010 BR=11111111 CR=10111001 DR=11101010<br>AR ← AR + BR            → AR = 11110001<br>CR ← CR ∧ DR, BR ← BR + 1 → CR = 10101000, BR = 00000000<br>AR ← AR − CR            → AR = 01001001</div>
<h4>Hardware design questions</h4>
<ul>
<li><code>x + yz: AR ← AR + BR</code>: control = OR(x, AND(y, z)) → load input of AR; parallel adder between AR and BR.</li>
<li><code>xyT0 + T1 + y'T2: AR ← AR + 1</code>: control function drives the <b>count enable</b> (INR) of a binary counter AR.</li>
<li><code>xT: R1 ← R1 + R2</code>, <code>x'T: R1 ← R2</code>: 4-bit adder and quad 2×1 MUX (select = x) into R1, load = T.</li>
<li>4 logic ops (XOR, XNOR, NOR, NAND) with S1 S0: one 4×1 MUX per bit, inputs from the four gates.</li>
</ul>
`,
q: []
}
]});
