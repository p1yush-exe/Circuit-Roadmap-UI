// Unit 1 — Digital Logic & Data Representation (cheat sheets only; no MCQs)
window.CAO = window.CAO || { units: [] };
CAO.units.push({
  id: "u1", num: 1, title: "Digital Logic & Data Representation",
  blurb: "Number systems, signed numbers, IEEE 754, gates, Boolean algebra, K-maps, adders, flip-flops, MUX/DEMUX, decoders/encoders.",
  topics: [
/* ------------------------------------------------------------------ 1.1 */
{
id: "1.1", title: "Architecture vs Organization & Number Systems",
sheet: `
<table>
<tr><th>Term</th><th>Meaning</th></tr>
<tr><td><b>Computer Architecture</b></td><td>Structure & behaviour as seen by the programmer: instruction set, data formats, addressing techniques. (External view.)</td></tr>
<tr><td><b>Computer Organization</b></td><td>How hardware parts operate and are connected to implement the architecture. (Internal view.)</td></tr>
<tr><td><b>Computer Design</b></td><td>Deciding which hardware to use and how to connect it.</td></tr>
</table>
<h4>Positional number systems</h4>
<div class="formula">Value = Σ d<sub>i</sub> × r<sup>i</sup>  (i = −m … n−1)<br>250.67₁₀ = 2·10² + 5·10¹ + 0·10⁰ + 6·10⁻¹ + 7·10⁻²<br>101.11₂ = 4 + 0 + 1 + 0.5 + 0.25 = 5.75</div>
<table>
<tr><th>System</th><th>Radix</th><th>Digits</th><th>Group size vs binary</th></tr>
<tr><td>Binary</td><td>2</td><td>0–1</td><td>1</td></tr>
<tr><td>Octal</td><td>8</td><td>0–7</td><td>3 bits</td></tr>
<tr><td>Decimal</td><td>10</td><td>0–9</td><td>–</td></tr>
<tr><td>Hex</td><td>16</td><td>0–9, A–F</td><td>4 bits</td></tr>
</table>
<h4>Conversions</h4>
<ul>
<li><b>Decimal → base r (integer)</b>: divide by r repeatedly; remainders read <b>bottom-up</b> (first remainder = LSD). 239 → 11101111₂, 359 → 547₈, 650 → 28A₁₆.</li>
<li><b>Decimal → base r (fraction)</b>: multiply by r repeatedly; integer parts read <b>top-down</b>. .634 → .10100…₂, .0625 → .0001₂.</li>
<li><b>Binary → octal/hex</b>: group 3/4 bits <b>from the point outwards</b> (integer: right→left, pad leading 0s; fraction: left→right, pad trailing 0s). 1011 0100 0011 = B43₁₆; 101.0101 111 = 5.5E₁₆.</li>
<li><b>Hex ↔ octal</b>: go through binary.</li>
<li>Multiply by 2 = shift left & append 0; divide by 2 = shift right.</li>
</ul>
<div class="formula">n unsigned bits: 0 … 2ⁿ − 1   (8 → 255, 16 → 65535)</div>
<h4>Codes & code conversion</h4>
<table>
<tr><th>Code</th><th>Rule</th><th>Example</th></tr>
<tr><td><b>BCD (8421)</b></td><td>each decimal digit → its own 4-bit binary; 1010–1111 unused</td><td>59 → 0101 1001</td></tr>
<tr><td><b>Excess-3</b></td><td>BCD + 0011 per digit (self-complementing)</td><td>59 → 1000 1100</td></tr>
<tr><td><b>Gray</b></td><td>consecutive values differ in one bit</td><td>binary 1011 → Gray 1110</td></tr>
<tr><td><b>ASCII</b></td><td>7-bit character code</td><td>'A' = 41₁₆ = 65, '0' = 30₁₆</td></tr>
</table>
<div class="formula">Binary → Gray: g(n−1) = b(n−1),  g(i) = b(i+1) ⊕ b(i)<br>Gray → Binary: b(n−1) = g(n−1),  b(i) = b(i+1) ⊕ g(i)</div>
<h4>Binary addition</h4>
<p>0+0=0, 0+1=1, 1+1=10 (sum 0, carry 1), 1+1+1 = 11.</p>
<div class="tip">Octal digits never contain 8 or 9; after 7 comes 10₈. Hex weights: 16⁰=1, 16¹=16, 16²=256, 16³=4096.</div>
`,
q: []
},
/* ------------------------------------------------------------------ 1.2 */
{
id: "1.2", title: "Signed Numbers, Complements & Overflow",
sheet: `
<h4>Three signed representations (n bits)</h4>
<table>
<tr><th>Form</th><th>Negative of X</th><th>Range</th><th>Zeros</th></tr>
<tr><td><b>Sign-magnitude</b></td><td>flip the MSB only</td><td>−(2ⁿ⁻¹−1) … +(2ⁿ⁻¹−1)</td><td>two (+0, −0)</td></tr>
<tr><td><b>1's complement</b></td><td>invert every bit</td><td>−(2ⁿ⁻¹−1) … +(2ⁿ⁻¹−1)</td><td>two (0000, 1111)</td></tr>
<tr><td><b>2's complement</b></td><td>invert every bit, add 1</td><td><b>−2ⁿ⁻¹ … +(2ⁿ⁻¹−1)</b></td><td>one</td></tr>
</table>
<p>4-bit examples: +4 = 0100. −4 → sign-mag <code>1100</code>, 1's <code>1011</code>, 2's <code>1100</code>. In 2's, 1000 = −8 (one more negative than positive).</p>
<div class="formula">(r−1)'s complement of N (n digits) = (rⁿ − 1) − N<br>r's complement = rⁿ − N = (r−1)'s + 1<br>Binary 1's/2's · Decimal 9's/10's · Octal 7's/8's · Hex 15's/16's</div>
<div class="tip">Shortcut for 2's complement: copy bits from the right up to and including the first 1, then invert the rest.</div>
<h4>2's-complement add / subtract</h4>
<ul>
<li><b>Add</b>: add n-bit patterns, <b>ignore the carry out</b> of the MSB.</li>
<li><b>Subtract X − Y</b>: X + (2's complement of Y).</li>
<li>Result is correct if it lies in −2ⁿ⁻¹ … 2ⁿ⁻¹−1.</li>
</ul>
<h4>Overflow</h4>
<ul>
<li>Unsigned: carry-out = overflow.</li>
<li>Signed: overflow only when both operands have the <b>same sign</b> and the result's sign differs.</li>
</ul>
<div class="formula">V = C<sub>in</sub>(MSB) ⊕ C<sub>out</sub>(MSB)<br>0111 (+7) + 0101 (+5) = 1100 → overflow<br>1000 (−8) + 1001 (−7) = 1 0001 → overflow (+1 wrong)<br>1101 (−3) + 1011 (−5) = 1 1000 = −8 → no overflow</div>
<h4>Sign extension</h4>
<p>To widen a w-bit signed number to w+k bits, copy the sign bit k times: 1011 (−5) → 1111 1011.</p>
<h4>Memory addressing basics</h4>
<ul>
<li>k-bit address → <b>2ᵏ</b> locations. 24-bit → 16M, 32-bit → 4G. K = 2¹⁰, M = 2²⁰, G = 2³⁰, T = 2⁴⁰.</li>
<li><b>Byte-addressable</b>: successive addresses = successive bytes; 32-bit words at 0, 4, 8…</li>
<li><b>Big-endian</b>: lowest byte address holds the <b>most</b> significant byte. <b>Little-endian</b>: lowest address holds the least significant byte.</li>
<li><b>Aligned</b> word: starts at an address that is a multiple of the word size in bytes.</li>
</ul>
`,
q: []
},
/* ------------------------------------------------------------------ 1.3 */
{
id: "1.3", title: "IEEE 754 Floating Point",
sheet: `
<p>Three fields: <b>Sign</b> (0 = +, 1 = −), <b>Biased exponent</b>, <b>Normalised mantissa</b> (significand) with an <b>implied leading 1</b> (1.xxx…, the 1 isn't stored).</p>
<table>
<tr><th>Format</th><th>Sign</th><th>Exponent</th><th>Mantissa</th><th>Bias</th></tr>
<tr><td>Single (32-bit)</td><td>1</td><td>8</td><td>23</td><td><b>127</b></td></tr>
<tr><td>Double (64-bit)</td><td>1</td><td>11</td><td>52</td><td><b>1023</b></td></tr>
</table>
<div class="formula">Value = (−1)<sup>S</sup> × 1.M × 2<sup>(E − bias)</sup><br>Stored E = actual exponent + bias</div>
<h4>Steps to encode</h4>
<ol>
<li>Convert the number to binary.</li>
<li>Normalise to 1.xxx × 2<sup>e</sup>.</li>
<li>Biased exponent = e + 127 (or + 1023).</li>
<li>Write exponent in binary (8 / 11 bits).</li>
<li>Pack: S | E | mantissa bits after the point, padded with 0s.</li>
</ol>
<h4>Worked: −10.01₂ in single precision</h4>
<div class="formula">−10.01 = −1.001 × 2¹ → S = 1, E = 1 + 127 = 128 = 1000 0000<br>M = 001 000…0<br>1 10000000 00100000000000000000000 = C010 0000₁₆</div>
<h4>Worked: 4.5</h4>
<div class="formula">4.5 = 100.1 = 1.001 × 2² → S=0, E=129=10000001, M=001<br>0 10000001 00100… = 4090 0000₁₆</div>
<h4>Special exponent patterns (single)</h4>
<table>
<tr><th>E</th><th>M</th><th>Meaning</th></tr>
<tr><td>0</td><td>0</td><td>±0</td></tr>
<tr><td>0</td><td>≠0</td><td>Denormalised (0.M × 2⁻¹²⁶)</td></tr>
<tr><td>1 … 254</td><td>any</td><td>Normalised</td></tr>
<tr><td>255</td><td>0</td><td>±∞</td></tr>
<tr><td>255</td><td>≠0</td><td>NaN</td></tr>
</table>
<div class="tip">Normalised single range ≈ ±1.18×10⁻³⁸ … ±3.4×10³⁸. Double ≈ ±2.2×10⁻³⁰⁸ … ±1.8×10³⁰⁸.</div>
`,
q: []
},
/* ------------------------------------------------------------------ 1.4 */
{
id: "1.4", title: "Logic Gates & Boolean Algebra",
sheet: `
<table>
<tr><th>Gate</th><th>Expression</th><th>Output 1 when</th><th>00 01 10 11</th></tr>
<tr><td>AND</td><td>x = AB</td><td>all inputs 1</td><td>0 0 0 1</td></tr>
<tr><td>OR</td><td>x = A + B</td><td>any input 1</td><td>0 1 1 1</td></tr>
<tr><td>NOT</td><td>x = A'</td><td>input 0</td><td>–</td></tr>
<tr><td>Buffer</td><td>x = A</td><td>input 1</td><td>–</td></tr>
<tr><td>NAND</td><td>x = (AB)'</td><td>any input 0</td><td>1 1 1 0</td></tr>
<tr><td>NOR</td><td>x = (A + B)'</td><td>all inputs 0</td><td>1 0 0 0</td></tr>
<tr><td>XOR</td><td>x = A ⊕ B = A'B + AB'</td><td>inputs differ (odd 1s)</td><td>0 1 1 0</td></tr>
<tr><td>XNOR</td><td>x = (A ⊕ B)'</td><td>inputs equal</td><td>1 0 0 1</td></tr>
</table>
<p><b>NAND and NOR are universal gates</b>: any function can be built from only one of them.</p>
<h4>Identities</h4>
<table>
<tr><th>Law</th><th>OR form</th><th>AND form</th></tr>
<tr><td>Identity</td><td>A + 0 = A</td><td>A·1 = A</td></tr>
<tr><td>Null</td><td>A + 1 = 1</td><td>A·0 = 0</td></tr>
<tr><td>Complement</td><td>A + A' = 1</td><td>A·A' = 0</td></tr>
<tr><td>Idempotent</td><td>A + A = A</td><td>A·A = A</td></tr>
<tr><td>Involution</td><td colspan="2">(A')' = A</td></tr>
<tr><td>Distributive</td><td>A + BC = (A+B)(A+C)</td><td>A(B + C) = AB + AC</td></tr>
<tr><td>Absorption</td><td>A + AB = A</td><td>A(A + B) = A</td></tr>
<tr><td>Redundancy</td><td>A + A'B = A + B</td><td>A' + AB = A' + B</td></tr>
<tr><td><b>De Morgan</b></td><td>(A + B)' = A'B'</td><td>(AB)' = A' + B'</td></tr>
</table>
<div class="formula">F = ABC + ABC' + A'C = AB(C + C') + A'C = AB + A'C</div>
<div class="tip">De Morgan is why NAND has two symbols (AND-then-bubble, or bubbled-inputs OR) and NOR likewise.</div>
<h4>Representations of a function</h4>
<p>Algebraic expression, truth table, logic diagram. F = x + y'z is 1 for rows 001, 100, 101, 110, 111.</p>
`,
q: []
},
/* ------------------------------------------------------------------ 1.5 */
{
id: "1.5", title: "K-Maps (2–5 Variables, Don't Cares, POS)",
sheet: `
<ul>
<li>Karnaugh, 1953. n variables → <b>2ⁿ cells</b>, labelled in <b>Gray code</b> (00, 01, 11, 10) so neighbours differ in one bit.</li>
<li><b>Minterm</b> m<sub>i</sub>: product term that is 1 in exactly one row. <b>Maxterm</b> M<sub>i</sub>: sum term that is 0 in exactly one row.</li>
<li>SOP: F = Σm(1,4,5,6,7). POS: same function = ΠM(0,2,3) (the 0 rows).</li>
</ul>
<h4>Cell numbering</h4>
<div class="formula">3-var (A | BC):   0 1 3 2 / 4 5 7 6<br>4-var (AB | CD): 0 1 3 2 / 4 5 7 6 / 12 13 15 14 / 8 9 11 10</div>
<h4>Grouping rules</h4>
<ul>
<li>Groups of <b>1, 2, 4, 8, 16</b> (powers of 2), rectangular only, no diagonals.</li>
<li>Groups wrap around edges; the 4 corners of a 4-var map are adjacent.</li>
<li>Make groups as <b>large</b> as possible and use as <b>few</b> as possible. Overlap is allowed.</li>
<li>Group of 2ᵏ cells removes k variables.</li>
<li>Pick all <b>essential prime implicants</b> first (a 1 covered by only one prime).</li>
</ul>
<h4>Worked examples</h4>
<div class="formula">Σ(3,4,6,7) → F = BC + AC'<br>Σ(0,2,5,7,8,10,13,15) → F = BD + B'D'<br>Σ(1,3,4,5,6,9,11,12,13,14) → F = BC' + B'D + BD'<br>Σ(0,2,7) + d(1,3,5) → F = A' + C</div>
<h4>POS simplification</h4>
<p>Group the <b>0s</b>, write each group as a sum term with variables complemented (0 → A, 1 → A'). ΠM(3,6,7,11,12,13,14,15) → F = (C'+D')(A'+B')(B'+C').</p>
<h4>Don't cares (x)</h4>
<p>Use an x as 1 if it makes a group bigger, otherwise ignore it.</p>
<h4>5-variable maps</h4>
<ul>
<li>Two 4-var maps for A = 0 (cells 0–15) and A = 1 (16–31). Cell i is adjacent to cell i+16 (stacked on top).</li>
<li><b>Reflection map</b>: CDE = 000 001 011 010 | 110 111 101 100. Mirror line in the middle.</li>
<li><b>Overlay map</b>: CDE = 000 001 011 010 | 100 101 111 110. Lay the halves on top of each other.</li>
</ul>
<div class="formula">Primes (5-bit): Σ(1,2,3,5,7,11,13,17,19,23,29,31)<br>Slides: F = A'B'E + B'C'E + A'B'C'D + AB'DE + A'CD'E + ABCE + A'C'DE (7 terms)<br>A 6-term cover also works: A'B'E + B'C'E + A'B'C'D + A'C'DE + BCD'E + ACDE</div>
`,
q: []
},
/* ------------------------------------------------------------------ 1.6 */
{
id: "1.6", title: "Combinational Circuits: Half & Full Adder",
sheet: `
<p>A <b>combinational circuit</b>: gates only, output depends only on present inputs (no memory).</p>
<h4>Half adder (adds 2 bits)</h4>
<table><tr><th>A</th><th>B</th><th>C</th><th>S</th></tr>
<tr><td>0</td><td>0</td><td>0</td><td>0</td></tr><tr><td>0</td><td>1</td><td>0</td><td>1</td></tr>
<tr><td>1</td><td>0</td><td>0</td><td>1</td></tr><tr><td>1</td><td>1</td><td>1</td><td>0</td></tr></table>
<div class="formula">S = A'B + AB' = A ⊕ B<br>C = AB</div>
<h4>Full adder (adds 3 bits: x, y, carry-in z)</h4>
<table><tr><th>x y z</th><th>C</th><th>S</th></tr>
<tr><td>000</td><td>0</td><td>0</td></tr><tr><td>001</td><td>0</td><td>1</td></tr><tr><td>010</td><td>0</td><td>1</td></tr><tr><td>011</td><td>1</td><td>0</td></tr>
<tr><td>100</td><td>0</td><td>1</td></tr><tr><td>101</td><td>1</td><td>0</td></tr><tr><td>110</td><td>1</td><td>0</td></tr><tr><td>111</td><td>1</td><td>1</td></tr></table>
<div class="formula">S = x ⊕ y ⊕ z = Σm(1,2,4,7)<br>C = xy + xz + yz = xy + z(x ⊕ y) = Σm(3,5,6,7)</div>
<p>A full adder = <b>2 half adders + 1 OR gate</b>.</p>
<h4>Design recipe (slide numericals)</h4>
<ol><li>Make a truth table from the word statement.</li><li>Fill a K-map per output.</li><li>Simplify, then draw gates.</li></ol>
<table>
<tr><th>Problem</th><th>Result</th></tr>
<tr><td>3 inputs, output 1 when value &lt; 3</td><td>F = Σ(0,1,2) = x'y' + x'z'</td></tr>
<tr><td>3-input majority</td><td>F = Σ(3,5,6,7) = xy + xz + yz</td></tr>
<tr><td>Input 0–3 → output +1; 4–7 → output −1</td><td>A = Σ(3,5,6,7) = xy + xz + yz, B = x'y'z + x'yz' + xy'z' + xyz (= x ⊕ y ⊕ z), C = z'</td></tr>
</table>
`,
q: []
},
/* ------------------------------------------------------------------ 1.7 */
{
id: "1.7", title: "Flip-Flops (SR, JK, D, T)",
sheet: `
<ul>
<li>Flip-flop = binary cell that <b>stores 1 bit</b>. It is <b>sequential</b>: output = f(present input, past output).</li>
<li>Two outputs: Q and Q'.</li>
<li><b>Latch</b>: level-triggered (transparent while enabled). <b>Flip-flop</b>: edge-triggered (changes only on a clock edge).</li>
<li>SR latch from 2 cross-coupled <b>NOR</b> (active-high S, R) or 2 <b>NAND</b> (active-low).</li>
</ul>
<table>
<tr><th>FF</th><th>Inputs → Q(t+1)</th><th>Characteristic equation</th></tr>
<tr><td><b>SR</b></td><td>00 hold · 01 reset (0) · 10 set (1) · 11 <b>invalid</b></td><td>Q(t+1) = S + R'Q, with SR = 0</td></tr>
<tr><td><b>JK</b></td><td>00 hold · 01 reset · 10 set · 11 <b>toggle</b></td><td>Q(t+1) = JQ' + K'Q</td></tr>
<tr><td><b>D</b></td><td>0 → 0, 1 → 1</td><td>Q(t+1) = D</td></tr>
<tr><td><b>T</b></td><td>0 hold · 1 toggle</td><td>Q(t+1) = T'Q + TQ' = T ⊕ Q</td></tr>
</table>
<ul>
<li><b>JK</b> refines SR: removes the invalid state (11 toggles).</li>
<li><b>D</b> = SR with an inverter between S and R (so S ≠ R always). Called a "transparent latch"/delay.</li>
<li><b>T</b> = JK with J = K = T.</li>
</ul>
<h4>Excitation tables (Q → Q⁺ needs)</h4>
<table>
<tr><th>Q Q⁺</th><th>S R</th><th>J K</th><th>D</th><th>T</th></tr>
<tr><td>0 0</td><td>0 x</td><td>0 x</td><td>0</td><td>0</td></tr>
<tr><td>0 1</td><td>1 0</td><td>1 x</td><td>1</td><td>1</td></tr>
<tr><td>1 0</td><td>0 1</td><td>x 1</td><td>0</td><td>1</td></tr>
<tr><td>1 1</td><td>x 0</td><td>x 0</td><td>1</td><td>0</td></tr>
</table>
`,
q: []
},
/* ------------------------------------------------------------------ 1.8 */
{
id: "1.8", title: "Multiplexer & Demultiplexer",
sheet: `
<p><b>MUX</b>: 2ⁿ data inputs, <b>n select lines</b>, 1 output. Select lines route one input to the output ("data selector").</p>
<div class="formula">2×1: Y = S0'A0 + S0A1<br>4×1: Y = S1'S0'A0 + S1'S0A1 + S1S0'A2 + S1S0A3<br>8×1: one AND term per input with the 3-bit select minterm</div>
<ul>
<li>8×1 = two 4×1 + one 2×1 (S0, S1 to both 4×1s, S2 to the 2×1).</li>
<li>16×1 = two 8×1 + one 2×1. Or five 4×1 (four in the first level + one).</li>
<li>Number of k×1 MUXes to build N×1 = (N−1)/(k−1) when it divides evenly (e.g. 16×1 from 4×1 = 15/3 = 5).</li>
</ul>
<h4>Implementing a function with a MUX</h4>
<p>n-variable function with a 2ⁿ⁻¹×1 MUX: put n−1 variables on select lines, and feed each data input with 0, 1, x or x' (the remaining variable).</p>
<p><b>DEMUX</b>: 1 input, n select lines, 2ⁿ outputs. Routes the input to the selected output.</p>
<div class="formula">1×2: Y0 = S0'A, Y1 = S0A<br>1×4: Y0 = S1'S0'A, Y1 = S1'S0A, Y2 = S1S0'A, Y3 = S1S0A</div>
<ul>
<li>1×8 = one 1×2 driving two 1×4. 1×16 = one 1×2 driving two 1×8.</li>
<li>A decoder with an enable input works as a DEMUX (enable = data input).</li>
</ul>
`,
q: []
},
/* ------------------------------------------------------------------ 1.9 */
{
id: "1.9", title: "Decoder & Encoder",
sheet: `
<p><b>Decoder</b>: n inputs → 2ⁿ outputs; exactly one output is 1 (the minterm of the input) when enabled. Reverse of an encoder.</p>
<div class="formula">2-to-4 (enable E): Y0 = E·A1'A0', Y1 = E·A1'A0, Y2 = E·A1A0', Y3 = E·A1A0<br>3-to-8 = "binary to octal" decoder</div>
<ul>
<li>Larger from smaller: number of lower-order decoders = m₂/m₁ (outputs). 4-to-16 from 3-to-8 → 16/8 = <b>2</b> (MSB drives the enables).</li>
<li>4-to-16 from 2-to-4: 4 decoders + 1 extra 2-to-4 to drive enables = 5.</li>
<li>Any function = OR of the decoder outputs for its minterms (decoder + OR gate).</li>
</ul>
<p><b>Encoder</b>: 2ⁿ inputs (only one active) → n-bit code.</p>
<div class="formula">4-to-2: A1 = Y2 + Y3, A0 = Y1 + Y3<br>8-to-3 (octal → binary): A2 = Y4+Y5+Y6+Y7, A1 = Y2+Y3+Y6+Y7, A0 = Y1+Y3+Y5+Y7</div>
<div class="tip">A <b>priority encoder</b> resolves several active inputs by taking the highest-priority one and gives a valid bit V. Used in the parallel priority interrupt of Unit 7.</div>
`,
q: []
}
]});
