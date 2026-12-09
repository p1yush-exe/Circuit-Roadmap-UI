// Unit 3 — Basic Computer Organization (cheat sheets only; no MCQs)
window.CAO = window.CAO || { units: [] };
CAO.units.push({
  id: "u3", num: 3, title: "Basic Computer Organization",
  blurb: "Instruction codes, registers & common bus, instruction set, timing & control, instruction cycle, MRI/RRI/IO, interrupt cycle, design.",
  topics: [
/* ------------------------------------------------------------------ 3.1 */
{
id: "3.1", title: "Instruction Codes, Stored Program & Addressing",
sheet: `
<ul>
<li><b>Computer instruction</b>: binary code that specifies a sequence of microoperations.</li>
<li><b>Instruction code</b>: group of bits split into parts; the most basic part is the <b>opcode</b> (which operation).</li>
<li><b>Stored program organization</b>: one processor register (<b>AC</b>) and a 2-part instruction: opcode + address of the operand. The operand is read from memory and combined with AC.</li>
</ul>
<div class="formula">Memory = 4096 × 16 → 12 address bits (2¹² = 4096)<br>Instruction = 16 bits → I (1) | opcode (3) | address (12)<br>4-bit opcode field → 2⁴ = 16 possible operations</div>
<h4>Addressing modes of the basic computer</h4>
<table>
<tr><th>Mode</th><th>Address part holds</th><th>Memory refs (incl. fetch)</th></tr>
<tr><td><b>Immediate</b></td><td>the operand itself</td><td>1</td></tr>
<tr><td><b>Direct</b> (I = 0)</td><td>address of the operand = EA</td><td>2</td></tr>
<tr><td><b>Indirect</b> (I = 1)</td><td>address of a word that holds the EA</td><td>3</td></tr>
</table>
<p><b>Effective address (EA)</b>: the address of the operand actually used.</p>
<h4>Instruction-format numericals</h4>
<div class="formula">Address bits = log₂(words)   Register field = ⌈log₂(#registers)⌉<br>Opcode bits = word size − (I + register + address)<br>Memory: data inputs = word size, address inputs = address bits</div>
<table>
<tr><th>Given</th><th>Answer</th></tr>
<tr><td>256K × 32 memory, 64 registers, I bit + opcode + register + address</td><td>address 18, register 6, I 1, <b>opcode 7</b>; data 32, address inputs 18</td></tr>
<tr><td>Signed immediate field of k bits</td><td>range −2ᵏ⁻¹ … +(2ᵏ⁻¹ − 1)</td></tr>
</table>
`,
q: []
},
/* ------------------------------------------------------------------ 3.2 */
{
id: "3.2", title: "Computer Registers & Common Bus",
sheet: `
<table>
<tr><th>Symbol</th><th>Bits</th><th>Name</th><th>Function</th></tr>
<tr><td>DR</td><td>16</td><td>Data register</td><td>Holds memory operand</td></tr>
<tr><td>AR</td><td>12</td><td>Address register</td><td>Holds address for memory</td></tr>
<tr><td>AC</td><td>16</td><td>Accumulator</td><td>Processor register</td></tr>
<tr><td>IR</td><td>16</td><td>Instruction register</td><td>Holds instruction code</td></tr>
<tr><td>PC</td><td>12</td><td>Program counter</td><td>Holds address of next instruction</td></tr>
<tr><td>TR</td><td>16</td><td>Temporary register</td><td>Holds temporary data</td></tr>
<tr><td>INPR</td><td>8</td><td>Input register</td><td>Holds input character</td></tr>
<tr><td>OUTR</td><td>8</td><td>Output register</td><td>Holds output character</td></tr>
</table>
<p>Also: 4-bit <b>SC</b> (sequence counter). Flip-flops: <b>I, S, E, R, IEN, FGI, FGO</b>.</p>
<h4>16-bit common bus (S2 S1 S0 selects the source)</h4>
<table>
<tr><th>S2S1S0</th><th>000</th><th>001</th><th>010</th><th>011</th><th>100</th><th>101</th><th>110</th><th>111</th></tr>
<tr><td>On bus</td><td>none</td><td><b>AR</b></td><td><b>PC</b></td><td><b>DR</b></td><td><b>AC</b></td><td><b>IR</b></td><td><b>TR</b></td><td><b>Memory</b></td></tr>
</table>
<ul>
<li>Register control inputs: <b>LD</b> (load), <b>INR</b> (increment), <b>CLR</b> (clear).</li>
<li>AR and PC are 12-bit: on load they take bits 0–11 of the bus; on output, bits 12–15 of the bus are 0.</li>
<li>INPR and OUTR talk to I/O devices. INPR feeds the adder; OUTR loads from the bus.</li>
<li>Memory address always comes from <b>AR</b> (no address bus select needed).</li>
<li>AC's input comes from the <b>adder & logic circuit</b> (inputs: AC, DR, INPR), not directly from the bus. E is the adder's carry.</li>
<li>Two transfers can happen in one clock: e.g. <code>DR ← AC, AC ← DR</code> (AC on bus, DR loads; DR passes through the adder into AC).</li>
</ul>
<div class="tip">Remember the order "A-P-D-A-I-T-M" for 1–7: AR, PC, DR, AC, IR, TR, Memory.</div>
`,
q: []
},
/* ------------------------------------------------------------------ 3.3 */
{
id: "3.3", title: "Instruction Formats & Instruction Set",
sheet: `
<h4>Three formats (16-bit)</h4>
<table>
<tr><th>Type</th><th>Bit 15</th><th>Bits 14–12</th><th>Bits 11–0</th></tr>
<tr><td><b>Memory-reference</b></td><td>I (0 direct / 1 indirect)</td><td>opcode 000–110</td><td>address</td></tr>
<tr><td><b>Register-reference</b></td><td>0</td><td>111</td><td>register operation (one bit set)</td></tr>
<tr><td><b>Input-output</b></td><td>1</td><td>111</td><td>I/O operation (one bit set)</td></tr>
</table>
<h4>Memory-reference (hex: I = 0 / I = 1)</h4>
<table>
<tr><th>Symbol</th><th>I=0</th><th>I=1</th><th>Description</th></tr>
<tr><td>AND</td><td>0xxx</td><td>8xxx</td><td>AND memory word to AC</td></tr>
<tr><td>ADD</td><td>1xxx</td><td>9xxx</td><td>Add memory word to AC (carry → E)</td></tr>
<tr><td>LDA</td><td>2xxx</td><td>Axxx</td><td>Load memory word to AC</td></tr>
<tr><td>STA</td><td>3xxx</td><td>Bxxx</td><td>Store AC in memory</td></tr>
<tr><td>BUN</td><td>4xxx</td><td>Cxxx</td><td>Branch unconditionally</td></tr>
<tr><td>BSA</td><td>5xxx</td><td>Dxxx</td><td>Branch and save return address</td></tr>
<tr><td>ISZ</td><td>6xxx</td><td>Exxx</td><td>Increment and skip if zero</td></tr>
</table>
<h4>Register-reference (7xxx) & I/O (Fxxx)</h4>
<table>
<tr><th>Sym</th><th>Hex</th><th>Description</th><th>Sym</th><th>Hex</th><th>Description</th></tr>
<tr><td>CLA</td><td>7800</td><td>Clear AC</td><td>SPA</td><td>7010</td><td>Skip if AC positive</td></tr>
<tr><td>CLE</td><td>7400</td><td>Clear E</td><td>SNA</td><td>7008</td><td>Skip if AC negative</td></tr>
<tr><td>CMA</td><td>7200</td><td>Complement AC</td><td>SZA</td><td>7004</td><td>Skip if AC zero</td></tr>
<tr><td>CME</td><td>7100</td><td>Complement E</td><td>SZE</td><td>7002</td><td>Skip if E zero</td></tr>
<tr><td>CIR</td><td>7080</td><td>Circulate right AC & E</td><td>HLT</td><td>7001</td><td>Halt computer</td></tr>
<tr><td>CIL</td><td>7040</td><td>Circulate left AC & E</td><td></td><td></td><td></td></tr>
<tr><td>INC</td><td>7020</td><td>Increment AC</td><td></td><td></td><td></td></tr>
<tr><td>INP</td><td>F800</td><td>Input char to AC</td><td>SKO</td><td>F100</td><td>Skip on output flag</td></tr>
<tr><td>OUT</td><td>F400</td><td>Output char from AC</td><td>ION</td><td>F080</td><td>Interrupt on</td></tr>
<tr><td>SKI</td><td>F200</td><td>Skip on input flag</td><td>IOF</td><td>F040</td><td>Interrupt off</td></tr>
</table>
<h4>Instruction set completeness</h4>
<p>Enough instructions in each category: (1) arithmetic, logic & shift, (2) moving data between memory and registers, (3) program control & status checking, (4) input & output.</p>
<div class="tip">Decode hex fast: first hex digit 0–6 → MRI direct, 8–E → MRI indirect (opcode = digit − 8), 7 → register-ref, F → I/O.</div>
`,
q: []
},
/* ------------------------------------------------------------------ 3.4 */
{
id: "3.4", title: "Timing & Control",
sheet: `
<ul>
<li>A <b>master clock generator</b> drives every flip-flop and register. A pulse changes a register only if the control unit has enabled it.</li>
</ul>
<table>
<tr><th>Hardwired control</th><th>Microprogrammed control</th></tr>
<tr><td>Control logic built from gates, flip-flops, decoders</td><td>Control information stored in a <b>control memory</b></td></tr>
<tr><td>Fast, optimised</td><td>Easy to change (reprogram)</td></tr>
<tr><td>Changing it means rewiring</td><td>Slower (memory access per microinstruction)</td></tr>
</table>
<h4>Hardwired control unit parts</h4>
<ul>
<li><b>IR</b>: bit 15 → flip-flop <b>I</b>; bits 12–14 → <b>3×8 decoder</b> → D0–D7; bits 0–11 → control gates.</li>
<li><b>4-bit SC</b> → <b>4×16 decoder</b> → timing signals T0–T15.</li>
<li><b>Control logic gates</b> combine D, T, I and IR bits into control outputs.</li>
<li>SC increments on each positive clock edge; <b>CLR</b> resets it to 0.</li>
</ul>
<div class="formula">Example: D3T4: SC ← 0  → after T4, the next cycle starts at T0</div>
<p><code>T0: AR ← PC</code>: during T0, PC is on the bus and AR's LD is enabled, but the transfer only happens at the <b>end</b> of the cycle (next positive edge).</p>
`,
q: []
},
/* ------------------------------------------------------------------ 3.5 */
{
id: "3.5", title: "Instruction Cycle (Fetch, Decode, Indirect)",
sheet: `
<ol><li>Fetch the instruction from memory.</li><li>Decode it.</li><li>Read the effective address (if indirect).</li><li>Execute.</li></ol>
<div class="formula">T0: AR ← PC<br>T1: IR ← M[AR], PC ← PC + 1<br>T2: D0…D7 ← Decode IR(12–14), AR ← IR(0–11), I ← IR(15)</div>
<p>Bus selects: T0 puts PC on the bus (S2S1S0 = 010) and loads AR; T1 puts memory on the bus (111), loads IR, increments PC.</p>
<h4>At T3 (after decoding)</h4>
<table>
<tr><th>Condition</th><th>Type</th><th>Action at T3</th></tr>
<tr><td>D7' I</td><td>MRI, indirect</td><td>AR ← M[AR]</td></tr>
<tr><td>D7' I'</td><td>MRI, direct</td><td>nothing</td></tr>
<tr><td>D7 I'</td><td>Register-reference</td><td>execute (r = D7 I' T3)</td></tr>
<tr><td>D7 I</td><td>Input-output</td><td>execute (p = D7 I T3)</td></tr>
</table>
<p>MRIs then execute from <b>T4</b>. SC is cleared at the end of every instruction.</p>
<h4>Worked fetch (slide Q12)</h4>
<div class="formula">PC = 3AF, M[3AF] = 932E, M[32E] = 09AC, M[9AC] = 8B9F, AC = 7EC3<br>IR = 932E → I = 1, opcode 001 = ADD, address 32E<br>Indirect: AR ← M[32E] = 9AC → DR ← M[9AC] = 8B9F<br>AC = 7EC3 + 8B9F = 0A62, E = 1, PC = 3B0, SC = 0</div>
`,
q: []
},
/* ------------------------------------------------------------------ 3.6 */
{
id: "3.6", title: "Memory-Reference Instructions",
sheet: `
<p>Execution starts at <b>T4</b>, with the effective address already in AR.</p>
<table>
<tr><th>Sym</th><th>Decoder</th><th>Microoperations</th></tr>
<tr><td>AND</td><td>D0</td><td>D0T4: DR ← M[AR]<br>D0T5: AC ← AC ∧ DR, SC ← 0</td></tr>
<tr><td>ADD</td><td>D1</td><td>D1T4: DR ← M[AR]<br>D1T5: AC ← AC + DR, E ← C<sub>out</sub>, SC ← 0</td></tr>
<tr><td>LDA</td><td>D2</td><td>D2T4: DR ← M[AR]<br>D2T5: AC ← DR, SC ← 0</td></tr>
<tr><td>STA</td><td>D3</td><td>D3T4: M[AR] ← AC, SC ← 0</td></tr>
<tr><td>BUN</td><td>D4</td><td>D4T4: PC ← AR, SC ← 0</td></tr>
<tr><td>BSA</td><td>D5</td><td>D5T4: M[AR] ← PC, AR ← AR + 1<br>D5T5: PC ← AR, SC ← 0</td></tr>
<tr><td>ISZ</td><td>D6</td><td>D6T4: DR ← M[AR]<br>D6T5: DR ← DR + 1<br>D6T6: M[AR] ← DR, if (DR = 0) then PC ← PC + 1, SC ← 0</td></tr>
</table>
<ul>
<li>LDA can't go straight memory → AC: AC's input comes only through the adder, so the word goes via DR.</li>
<li><b>BSA</b> = subroutine call. With BSA 135 at address 20: M[135] ← 21 (return address), PC ← 136. Return with <code>BUN 135 I</code> (indirect branch through the saved address).</li>
<li><b>ISZ</b> is the longest (T4–T6). Used for loop counters (store −n, ISZ each pass).</li>
<li>STA and BUN are the shortest (finish at T4).</li>
</ul>
<h4>Example (AC = A937, M[083] = B8F2)</h4>
<table>
<tr><th>Instr.</th><th>Result</th></tr>
<tr><td>AND 083</td><td>AC = A832</td></tr>
<tr><td>ADD 083</td><td>AC = 6229, E = 1</td></tr>
<tr><td>LDA 083</td><td>AC = B8F2</td></tr>
<tr><td>STA 083</td><td>M[083] = A937</td></tr>
<tr><td>BUN 083</td><td>PC = 083</td></tr>
<tr><td>BSA 083</td><td>M[083] = 022 (return addr), PC = 084</td></tr>
<tr><td>ISZ 083</td><td>M[083] = B8F3, PC unchanged (not 0)</td></tr>
</table>
<p class="muted">(Instruction at 021, so PC = 022 during execution.)</p>
`,
q: []
},
/* ------------------------------------------------------------------ 3.7 */
{
id: "3.7", title: "Register-Reference & I/O Instructions",
sheet: `
<p>Recognised by <b>D7 I' T3</b> (r). Each uses one bit B<sub>i</sub> of IR(0–11). All end with SC ← 0 (r: SC ← 0).</p>
<table>
<tr><th>Sym</th><th>Control</th><th>Microoperation</th></tr>
<tr><td>CLA</td><td>rB11</td><td>AC ← 0</td></tr>
<tr><td>CLE</td><td>rB10</td><td>E ← 0</td></tr>
<tr><td>CMA</td><td>rB9</td><td>AC ← AC'</td></tr>
<tr><td>CME</td><td>rB8</td><td>E ← E'</td></tr>
<tr><td>CIR</td><td>rB7</td><td>AC ← shr AC, AC(15) ← E, E ← AC(0)</td></tr>
<tr><td>CIL</td><td>rB6</td><td>AC ← shl AC, AC(0) ← E, E ← AC(15)</td></tr>
<tr><td>INC</td><td>rB5</td><td>AC ← AC + 1</td></tr>
<tr><td>SPA</td><td>rB4</td><td>if AC(15) = 0 then PC ← PC + 1</td></tr>
<tr><td>SNA</td><td>rB3</td><td>if AC(15) = 1 then PC ← PC + 1</td></tr>
<tr><td>SZA</td><td>rB2</td><td>if AC = 0 then PC ← PC + 1</td></tr>
<tr><td>SZE</td><td>rB1</td><td>if E = 0 then PC ← PC + 1</td></tr>
<tr><td>HLT</td><td>rB0</td><td>S ← 0 (start-stop flip-flop)</td></tr>
</table>
<h4>Worked (AC = A937, E = 1)</h4>
<div class="formula">CMA → 56C8<br>CIR → AC = D49B, E = 1  (E enters MSB, old LSB 1 → E)<br>CIL → AC = 526F, E = 1  (E enters LSB, old MSB 1 → E)<br>INC → A938</div>
<h4>I/O instructions: p = D7 I T3, bits B6–B11</h4>
<table>
<tr><th>Sym</th><th>Control</th><th>Microoperation</th></tr>
<tr><td>INP</td><td>pB11</td><td>AC(0–7) ← INPR, FGI ← 0</td></tr>
<tr><td>OUT</td><td>pB10</td><td>OUTR ← AC(0–7), FGO ← 0</td></tr>
<tr><td>SKI</td><td>pB9</td><td>if FGI = 1 then PC ← PC + 1</td></tr>
<tr><td>SKO</td><td>pB8</td><td>if FGO = 1 then PC ← PC + 1</td></tr>
<tr><td>ION</td><td>pB7</td><td>IEN ← 1</td></tr>
<tr><td>IOF</td><td>pB6</td><td>IEN ← 0</td></tr>
</table>
`,
q: []
},
/* ------------------------------------------------------------------ 3.8 */
{
id: "3.8", title: "Input/Output & Program Interrupt",
sheet: `
<h4>I/O configuration</h4>
<ul>
<li>Keyboard → 8-bit <b>INPR</b>, flag <b>FGI</b> (initially 0). Key pressed → code into INPR, FGI ← 1. While FGI = 1, new keys don't change INPR. Computer sees FGI = 1 → INPR → AC, FGI ← 0.</li>
<li>AC → 8-bit <b>OUTR</b> → printer, flag <b>FGO</b> (initially <b>1</b>). If FGO = 1: AC → OUTR, FGO ← 0. Printer prints, then sets FGO ← 1.</li>
</ul>
<h4>Programmed control transfer vs interrupt</h4>
<ul>
<li><b>Programmed</b>: CPU keeps checking the flag. Inefficient: the CPU is far faster than the I/O device, so it wastes time waiting.</li>
<li><b>Program interrupt</b>: the device tells the CPU when it is ready; meanwhile the CPU does useful work.</li>
</ul>
<h4>Interrupt cycle</h4>
<ul>
<li><b>IEN</b> (interrupt enable): IEN = 0 → flags can't interrupt. Set/cleared by ION/IOF.</li>
<li><b>R</b> (interrupt flip-flop): set during T0–T2 if IEN = 1 and (FGI or FGO) = 1. When R = 1 the computer does an interrupt cycle instead of a fetch.</li>
</ul>
<div class="formula">T0' T1' T2' (IEN)(FGI + FGO): R ← 1<br>RT0: AR ← 0, TR ← PC<br>RT1: M[AR] ← TR, PC ← 0<br>RT2: PC ← PC + 1, IEN ← 0, R ← 0, SC ← 0</div>
<p>So the return address goes to <b>location 0</b>, and control jumps to <b>location 1</b>, which holds a <code>BUN</code> to the I/O service routine. The routine ends with <b>ION</b> then <b>BUN 0 I</b> (indirect through location 0) to return.</p>
<div class="formula">Example: interrupted while executing 255 → PC = 256 saved in M[0], PC = 1</div>
<div class="tip">Fetch phase uses R'T0, R'T1, R'T2 (the fetch only happens when R = 0).</div>
`,
q: []
},
/* ------------------------------------------------------------------ 3.9 */
{
id: "3.9", title: "Complete Computer & Design of Basic Computer",
sheet: `
<h4>Hardware components</h4>
<ul>
<li>Memory: <b>4096 words × 16 bits</b>.</li>
<li><b>Nine registers</b>: AR, PC, DR, AC, IR, TR, OUTR, INPR, SC.</li>
<li><b>Seven flip-flops</b>: I, S, E, R, IEN, FGI, FGO.</li>
<li><b>Two decoders</b>: 3×8 operation decoder, 4×16 timing decoder.</li>
<li>A <b>16-bit common bus</b>, control logic gates, adder & logic circuit at the input of AC.</li>
</ul>
<h4>Control functions (Table 5-6 summary)</h4>
<table>
<tr><th>Phase</th><th>Control</th><th>Microoperations</th></tr>
<tr><td>Fetch</td><td>R'T0<br>R'T1</td><td>AR ← PC<br>IR ← M[AR], PC ← PC + 1</td></tr>
<tr><td>Decode</td><td>R'T2</td><td>D0…D7 ← Decode IR(12–14), AR ← IR(0–11), I ← IR(15)</td></tr>
<tr><td>Indirect</td><td>D7' I T3</td><td>AR ← M[AR]</td></tr>
<tr><td>Interrupt</td><td>T0'T1'T2'(IEN)(FGI+FGO)<br>RT0 / RT1 / RT2</td><td>R ← 1<br>AR ← 0, TR ← PC / M[AR] ← TR, PC ← 0 / PC ← PC+1, IEN ← 0, R ← 0, SC ← 0</td></tr>
</table>
<h4>Deriving control gates (collect every place a signal is used)</h4>
<div class="formula">Memory Write = D3T4 + D5T4 + D6T6 + RT1   (STA, BSA, ISZ, interrupt)<br>CLR(SC) = RT2 + D7T3(I' + I) + (D0 + D1 + D2 + D5)T5 + (D3 + D4)T4 + D6T6<br>LD(AR) = R'T0 + R'T2 + D7'IT3<br>INR(PC) = R'T1 + RT2 + D6T6·DR=0 + skip conditions<br>Bus select x1 (AR) = D4T4 + D5T5</div>
<h4>Variations asked in exercises</h4>
<ul>
<li>Direct instruction = <b>2</b> memory references; indirect = <b>3</b>.</li>
<li>Two instructions per 40-bit word: fetch once, then decode/execute op 1 with address 1, then op 2 with address 2.</li>
<li>Making ISZ a register-reference instruction on AC (ICSZ) finishes at T3 instead of T6 → saves 3 clock cycles.</li>
<li>Rewriting an opcode: e.g. "AC ← AC − M[EA]": DR ← M[AR]; DR ← AC, AC ← DR; AC ← AC'; AC ← AC + 1; AC ← AC + DR, SC ← 0.</li>
</ul>
`,
q: []
}
]});
