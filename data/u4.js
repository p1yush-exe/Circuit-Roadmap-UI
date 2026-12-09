// Unit 4 — Central Processing Unit
// Question format: [question, correctAnswer, [wrong1, wrong2, wrong3], explanation]
window.CAO = window.CAO || { units: [] };
CAO.units.push({
  id: "u4", num: 4, title: "Central Processing Unit",
  blurb: "Register & stack organization, instruction formats, addressing modes, instruction types, interrupts, RISC vs CISC.",
  topics: [
/* ------------------------------------------------------------------ 4.1 */
{
id: "4.1", title: "General Register Organization",
sheet: `
<p>CPU = <b>ALU</b> (does micro-ops) + <b>Control Unit</b> (supervises transfers, tells ALU what to do) + <b>Register set</b> (holds intermediate data).</p>
<ul>
<li>Registers are much faster than memory: going "off the processor" to memory is slow.</li>
<li>Basic Computer has only one general-purpose register: the <b>Accumulator (AC)</b>. Modern CPUs have many.</li>
<li>Many registers are connected through a <b>common bus</b>.</li>
</ul>
<h4>Bus organization for 7 registers (R1–R7)</h4>
<ul>
<li><b>MUX A</b> (selected by SELA) → bus A → ALU input A</li>
<li><b>MUX B</b> (selected by SELB) → bus B → ALU input B</li>
<li><b>OPR</b> selects the ALU operation</li>
<li><b>3×8 decoder</b> (SELD) picks the destination register that loads the output bus</li>
</ul>
<div class="formula">Control word = SELA (3) | SELB (3) | SELD (3) | OPR (5) = <b>14 bits</b></div>
<table>
<tr><th>Code</th><th>SELA</th><th>SELB</th><th>SELD</th></tr>
<tr><td>000</td><td>Input</td><td>Input</td><td>None</td></tr>
<tr><td>001–111</td><td>R1–R7</td><td>R1–R7</td><td>R1–R7</td></tr>
</table>
<table>
<tr><th>OPR</th><th>Op</th><th>Symbol</th><th>OPR</th><th>Op</th><th>Symbol</th></tr>
<tr><td>00000</td><td>Transfer A</td><td>TSFA</td><td>01000</td><td>A AND B</td><td>AND</td></tr>
<tr><td>00001</td><td>Increment A</td><td>INCA</td><td>01010</td><td>A OR B</td><td>OR</td></tr>
<tr><td>00010</td><td>A + B</td><td>ADD</td><td>01100</td><td>A XOR B</td><td>XOR</td></tr>
<tr><td>00101</td><td>A − B</td><td>SUB</td><td>01110</td><td>Complement A</td><td>COMA</td></tr>
<tr><td>00110</td><td>Decrement A</td><td>DECA</td><td>10000</td><td>Shift right A</td><td>SHRA</td></tr>
<tr><td></td><td></td><td></td><td>11000</td><td>Shift left A</td><td>SHLA</td></tr>
</table>
<h4>Worked control words</h4>
<table>
<tr><th>Micro-op</th><th>SELA SELB SELD OPR</th></tr>
<tr><td>R1 ← R2 − R3</td><td><code>010 011 001 00101</code></td></tr>
<tr><td>R4 ← R4 ∨ R5</td><td><code>100 101 100 01010</code></td></tr>
<tr><td>R6 ← R6 + 1</td><td><code>110 000 110 00001</code></td></tr>
<tr><td>R7 ← R1</td><td><code>001 000 111 00000</code></td></tr>
<tr><td>Output ← R2</td><td><code>010 000 000 00000</code></td></tr>
<tr><td>Output ← Input</td><td><code>000 000 000 00000</code></td></tr>
<tr><td>R4 ← shl R4</td><td><code>100 000 100 11000</code></td></tr>
<tr><td>R5 ← 0</td><td><code>101 101 101 01100</code> (R5 XOR R5)</td></tr>
</table>
<div class="tip">Trick: to clear a register, XOR it with itself. "Output ←" means SELD = 000 (None).</div>
`,
q: [
["In Mano's bus organization for 7 CPU registers, how many bits does the SELA field have?", "3", ["2", "4", "7"], "3 bits encode 8 choices: External Input (000) plus R1–R7."],
["Total length of the control word in the 7-register bus organization is:", "14 bits", ["12 bits", "16 bits", "10 bits"], "SELA 3 + SELB 3 + SELD 3 + OPR 5 = 14 bits."],
["How many bits does the OPR field use to select the ALU operation?", "5", ["3", "4", "6"], "The OPR field is 5 bits wide."],
["SELD = 000 means:", "No destination register is selected (None)", ["Destination is R0", "Destination is the external input", "Destination is the accumulator"], "SELD 000 = None; the result goes only to the output bus."],
["SELA = 000 selects which source for ALU input A?", "External Input", ["R0", "R1", "Accumulator"], "Code 000 on SELA or SELB selects the external Input."],
["Control word for R1 ← R2 − R3 is:", "010 011 001 00101", ["001 010 011 00101", "010 011 001 00010", "011 010 001 00101"], "SELA=R2(010), SELB=R3(011), SELD=R1(001), OPR=SUB(00101)."],
["How is R5 ← 0 done in the general register organization?", "R5 XOR R5 → R5, control word 101 101 101 01100", ["R5 AND R0 → R5", "Transfer Input to R5", "Decrement R5 until it is zero"], "Any value XOR itself is 0; Mano uses 101 101 101 01100."],
["Main parts of a CPU are:", "ALU, Control Unit and Register set", ["ALU, RAM and ROM", "Control Unit, Cache and Bus", "Register set, DMA and ALU"], "Register set stores data, ALU computes, CU controls."],
["Why do processors use many general-purpose registers?", "Register-to-register transfers are much faster than memory accesses", ["Registers are cheaper per bit than memory", "Registers are non-volatile", "Memory cannot hold data"], "Going 'off the processor' to memory is slow."],
["In the Basic Computer, the only general-purpose register is:", "Accumulator (AC)", ["Program Counter", "Stack Pointer", "Index Register"], "Single-accumulator organization."],
["OPR code for TSFA (Transfer A) is:", "00000", ["00001", "00010", "11111"], "TSFA = 00000, INCA = 00001, ADD = 00010."],
["Control word 001 000 111 00000 performs:", "R7 ← R1", ["R1 ← R7", "R7 ← R1 + 1", "Output ← R1"], "SELA=R1, SELD=R7, OPR=TSFA."],
["Which components put the two source registers onto the ALU inputs?", "Two multiplexers (MUX A and MUX B)", ["Two decoders", "Two encoders", "Two demultiplexers"], "SELA and SELB drive the select lines of the two multiplexers."],
["The destination register is selected using a:", "3×8 decoder driven by SELD", ["8×1 multiplexer", "Priority encoder", "Shift register"], "The decoder enables the load input of one register."],
["Control word for Output ← Input is:", "000 000 000 00000", ["111 111 111 00000", "000 000 111 00000", "000 000 000 00001"], "SELA=Input, SELB=don't care, SELD=None, OPR=TSFA."],
["Which unit supervises transfers among registers and tells the ALU what to do?", "Control Unit", ["ALU", "Register file", "Memory unit"], "The CU generates the control word."],
["OPR code for Increment A (INCA) is:", "00001", ["00110", "00000", "01110"], "DECA = 00110, COMA = 01110."],
["OPR code for Shift Left A (SHLA) is:", "11000", ["10000", "01100", "11100"], "SHRA = 10000, SHLA = 11000."],
["Control word 100 101 100 01010 performs:", "R4 ← R4 OR R5", ["R4 ← R4 AND R5", "R5 ← R4 OR R5", "R4 ← R4 XOR R5"], "SELA=R4, SELB=R5, SELD=R4, OPR=01010 (OR)."],
["Control word for R6 ← R6 + 1 is:", "110 000 110 00001", ["110 110 110 00010", "110 000 110 00010", "110 001 110 00001"], "INCA works on input A only, so SELB = 000 (don't care)."]
]
},
/* ------------------------------------------------------------------ 4.2 */
{
id: "4.2", title: "Stack Organization (Register & Memory Stack, RPN)",
sheet: `
<p><b>Stack</b> = ordered list, insert/delete at one end (top). Access = <b>LIFO</b>. <b>SP</b> (stack pointer) holds the address of the top. Operations: <b>PUSH</b> (insert) and <b>POP</b> (delete).</p>
<h4>Register stack (64 words)</h4>
<ul>
<li>SP = <b>6 bits</b> (2<sup>6</sup> = 64). 63 + 1 wraps around to 0.</li>
<li>Flags: <b>FULL</b> and <b>EMTY</b> (1-bit flip-flops). <b>DR</b> = data register for stack data.</li>
<li>Uses <b>zero-address</b> instructions.</li>
<li>Initially: <code>SP←0, FULL←0, EMTY←1</code></li>
</ul>
<table>
<tr><th>PUSH (register stack)</th><th>POP (register stack)</th></tr>
<tr><td><code>SP ← SP + 1<br>M[SP] ← DR<br>if SP=0 then FULL←1<br>EMTY ← 0</code></td>
<td><code>DR ← M[SP]<br>SP ← SP − 1<br>if SP=0 then EMTY←1<br>FULL ← 0</code></td></tr>
</table>
<p class="muted">(The slides check full with SP = 63; Mano checks SP = 0 after the wrap. Either way: increment first, then write.)</p>
<h4>Memory stack (part of RAM, grows toward lower addresses)</h4>
<p>RAM is split into <b>Program</b>, <b>Data</b>, <b>Stack</b> segments.</p>
<table>
<tr><th>PUSH</th><th>POP</th></tr>
<tr><td><code>SP ← SP − 1<br>M[SP] ← DR</code></td><td><code>DR ← M[SP]<br>SP ← SP + 1</code></td></tr>
</table>
<ul><li>Overflow and underflow are checked with <b>upper-limit and lower-limit registers</b>, usually in software.</li></ul>
<h4>Reverse Polish Notation (RPN)</h4>
<ul>
<li>Infix <code>A+B</code> · Prefix/Polish <code>+AB</code> · Postfix/RPN <code>AB+</code> (Polish notation is from <b>Łukasiewicz</b>)</li>
<li>RPN needs no parentheses and suits stack evaluation: <b>push operands; on an operator, pop 2, compute, push the result</b>.</li>
</ul>
<div class="formula">(A+B)*(C+D) → <b>AB+CD+*</b><br>(A+B)*(C*(D+E)+F) → <b>AB+CDE+*F+*</b><br>(3*4)+(5*6) → <b>34*56*+</b> = 42</div>
<h4>Processor organizations</h4>
<ul><li>Single accumulator · General register · Stack (all operations work on the top of the stack)</li></ul>
`,
q: [
["A stack follows which access method?", "LIFO", ["FIFO", "Random access", "Sequential access"], "Last In First Out."],
["In a 64-word register stack, the stack pointer needs how many bits?", "6", ["8", "64", "5"], "2^6 = 64."],
["First micro-operation of PUSH in Mano's register stack:", "SP ← SP + 1", ["M[SP] ← DR", "DR ← M[SP]", "SP ← SP − 1"], "Increment SP, then write DR at M[SP]."],
["PUSH on a memory stack that grows toward lower addresses:", "SP ← SP − 1; M[SP] ← DR", ["SP ← SP + 1; M[SP] ← DR", "M[SP] ← DR; SP ← SP + 1", "DR ← M[SP]; SP ← SP − 1"], "The memory stack grows downward."],
["First micro-operation of POP in a register stack:", "DR ← M[SP]", ["SP ← SP − 1", "SP ← SP + 1", "M[SP] ← DR"], "Read the top first, then decrement SP."],
["FULL = 1 and EMTY = 0 means:", "The stack is full", ["The stack is empty", "The stack has exactly one item", "Stack overflow error"], "These flags show the stack status."],
["In a 64-word register stack, SP = 63 is incremented. New SP =", "0 (the 6-bit counter wraps around)", ["64", "63", "−1"], "111111 + 1 = 1000000, and only the 6 LSBs are kept."],
["Initial conditions of a register stack:", "SP←0, FULL←0, EMTY←1", ["SP←63, FULL←1, EMTY←0", "SP←0, FULL←1, EMTY←1", "SP←1, FULL←0, EMTY←0"], "The stack starts empty."],
["Which register carries data to and from the stack?", "DR (Data Register)", ["AR", "PC", "IR"], "M[SP] ← DR or DR ← M[SP]."],
["How is overflow/underflow detected in a memory stack?", "By comparing SP with upper-limit and lower-limit registers", ["Using the FULL/EMTY flip-flops", "Using the carry flag", "The memory raises an exception automatically"], "Usually done in software."],
["Arithmetic instructions in a stack-organized computer are:", "Zero-address instructions", ["One-address instructions", "Two-address instructions", "Three-address instructions"], "Operands are implied: the top two items of the stack."],
["RPN (postfix) for (A+B)*(C+D) is:", "AB+CD+*", ["+AB*+CD", "AB*CD++", "ABCD++*"], "Each operator follows its operands."],
["Value of the RPN expression 3 4 * 5 6 * + is:", "42", ["35", "70", "360"], "12 + 30 = 42."],
["Reverse Polish notation is also called:", "Postfix notation", ["Prefix notation", "Infix notation", "Polish notation"], "Prefix is 'Polish'; postfix is 'Reverse Polish'."],
["Polish (prefix) notation was introduced by:", "Jan Łukasiewicz", ["Andrew Booth", "John von Neumann", "Alan Turing"], "Polish mathematician Łukasiewicz."],
["RPN for A*B + C*D is:", "AB*CD*+", ["AB+CD**", "*AB*CD+", "ABCD**+"], "Evaluate A*B, then C*D, then add."],
["When an operator is met while evaluating RPN on a stack:", "Pop the top two operands, apply the operator, push the result", ["Push the operator onto the stack", "Pop one operand and discard it", "Clear the stack"], "This is how stack evaluation works."],
["RPN for (A+B)*(C*(D+E)+F) is:", "AB+CDE+*F+*", ["AB+CD*E+F+*", "ABCDEF++*+*", "AB+CDE*+F+*"], "Example from the slides."],
["In a memory stack, RAM is logically divided into:", "Program, Data and Stack", ["Cache, Buffer and Stack", "ROM, RAM and Stack", "Code, Heap and Registers"], "Three logical parts."],
["Which register holds the address of the top of the stack?", "Stack Pointer (SP)", ["Program Counter", "Data Register", "Address Register"], "SP always points at the top item."]
]
},
/* ------------------------------------------------------------------ 4.3 */
{
id: "4.3", title: "Instruction Formats",
sheet: `
<p>An instruction format is the bit layout of a machine instruction, made of fields: <b>Opcode</b> (what to do) · <b>Mode</b> (how to find the operand) · <b>Address/Operand</b> (where it is).</p>
<p>The number of address fields depends on the CPU organization:</p>
<table>
<tr><th>Organization</th><th>Typical format</th><th>Example</th></tr>
<tr><td>Single accumulator</td><td>1-address</td><td><code>ADD X</code> : AC ← AC + M[X]</td></tr>
<tr><td>General register</td><td>2- or 3-address</td><td><code>ADD R1, X</code> : R1 ← R1 + M[X]</td></tr>
<tr><td>Stack</td><td>0-address (PUSH/POP take 1)</td><td><code>ADD</code> : TOS ← TOS + 2nd</td></tr>
</table>
<h4>X = (A+B)*(C+D)</h4>
<table>
<tr><th>3-address (3 instr)</th><th>2-address (6)</th><th>1-address (7)</th><th>0-address (8)</th></tr>
<tr><td><code>ADD R1,A,B<br>ADD R2,C,D<br>MUL X,R1,R2</code></td>
<td><code>MOV R1,A<br>ADD R1,B<br>MOV R2,C<br>ADD R2,D<br>MUL R1,R2<br>MOV X,R1</code></td>
<td><code>LOAD A<br>ADD B<br>STORE T<br>LOAD C<br>ADD D<br>MUL T<br>STORE X</code></td>
<td><code>PUSH A<br>PUSH B<br>ADD<br>PUSH C<br>PUSH D<br>ADD<br>MUL<br>POP X</code></td></tr>
</table>
<ul>
<li><b>3-address</b>: shortest program, longest instructions.</li>
<li><b>2-address</b>: most common in commercial computers.</li>
<li><b>1-address</b>: uses the implied AC; needs <b>LOAD/STORE</b> and a temporary location (T).</li>
<li><b>0-address</b>: needs RPN; the stack is implied.</li>
<li>RISC: arithmetic is register-only (3-address); memory is reached only through LOAD/STORE.</li>
</ul>
<div class="formula">n-bit opcode → 2<sup>n</sup> distinct operations · k-bit address → 2<sup>k</sup> words addressable</div>
<div class="tip">Expanding-opcode trick: 32-bit instruction, 12-bit addresses, 2-addr opcode = 32−24 = 8 bits (256 codes). If 250 are used, 6 are left and each grows by 12 bits → 6 × 2<sup>12</sup> = 24,576 one-address instructions.</div>
`,
q: [
["Zero-address instructions are used by:", "Stack-organized computers", ["Single-accumulator computers", "General-register computers", "RISC load/store machines"], "Operands are implied on the stack."],
["One-address instructions use which implied register?", "Accumulator", ["Stack pointer", "Index register", "Program counter"], "AC ← AC op M[X]."],
["Main advantage of three-address instructions:", "Shorter programs for arithmetic expressions", ["Shortest instruction length", "No registers are needed", "Easier to decode"], "But each instruction is longer."],
["ADD R1, X in a general register computer means:", "R1 ← R1 + M[X]", ["M[X] ← R1 + M[X]", "R1 ← R1 + X", "AC ← R1 + M[X]"], "Two address fields: register R1 and memory X."],
["How many instructions are needed for X = (A+B)*(C+D) with three-address instructions?", "3", ["4", "6", "8"], "ADD R1,A,B; ADD R2,C,D; MUL X,R1,R2."],
["How many instructions are needed for X = (A+B)*(C+D) with two-address instructions?", "6", ["3", "7", "8"], "MOV, ADD, MOV, ADD, MUL, MOV."],
["How many instructions are needed for X = (A+B)*(C+D) with one-address instructions?", "7", ["6", "8", "5"], "LOAD A, ADD B, STORE T, LOAD C, ADD D, MUL T, STORE X."],
["How many instructions are needed for X = (A+B)*(C+D) with zero-address instructions?", "8", ["7", "6", "5"], "PUSH A, PUSH B, ADD, PUSH C, PUSH D, ADD, MUL, POP X."],
["The two special instructions used in one-address format:", "LOAD and STORE", ["PUSH and POP", "MOV and XCH", "CALL and RET"], "They move data between AC and memory."],
["Typical fields of an instruction are:", "Opcode, mode and address", ["Tag, index and offset", "Sign, exponent and mantissa", "Page, segment and line"], "Mode tells how the address field is interpreted."],
["MUL X, R1, R2 (three-address) means:", "M[X] ← R1 * R2", ["R1 ← R2 * M[X]", "X ← X * R1 * R2", "R2 ← R1 * M[X]"], "Operand 3 receives the result in this example's notation."],
["Which format generally gives the longest instructions?", "Three-address", ["Zero-address", "One-address", "Two-address"], "Three address fields take many bits."],
["Most common format in commercial computers:", "Two-address", ["Zero-address", "One-address", "Three-address"], "Per Mano and the slides."],
["A 6-bit opcode field can specify at most how many operations?", "64", ["6", "32", "128"], "2^6 = 64."],
["16-bit instruction: 4-bit opcode and 12-bit address. Directly addressable memory =", "4096 words", ["65536 words", "2048 words", "16 words"], "2^12 = 4096."],
["The mode field of an instruction specifies:", "How the effective address of the operand is found", ["Which ALU operation to perform", "The size of the operand", "The privilege level"], "It selects the addressing mode."],
["Which format needs a temporary location M[T] to evaluate (A+B)*(C+D)?", "One-address", ["Two-address", "Three-address", "Zero-address"], "The only register is AC, so the partial result must be stored."],
["32-bit instructions with 12-bit addresses. If 250 two-address instructions exist, how many one-address instructions are possible?", "24576", ["6", "4096", "1536"], "Opcode = 8 bits → 256 codes; 6 left × 2^12 = 24576."],
["PUSH X in a stack computer has how many address fields?", "One", ["Zero", "Two", "Three"], "PUSH and POP need an address; ALU operations don't."],
["In RISC instruction formats, memory is accessed only by:", "LOAD and STORE instructions", ["All arithmetic instructions", "Branch instructions", "Stack instructions only"], "Load/store architecture."]
]
},
/* ------------------------------------------------------------------ 4.4 */
{
id: "4.4", title: "Addressing Modes",
sheet: `
<p>An addressing mode is the rule for finding the <b>Effective Address (EA)</b> of the operand. Purpose: <b>programming versatility</b> and <b>fewer bits in the address field</b>.</p>
<table>
<tr><th>Mode</th><th>EA / operand</th><th>Example / use</th></tr>
<tr><td>Implied</td><td>Implicit (AC, stack top)</td><td>CMA, CLA, PUSH/POP · zero-address</td></tr>
<tr><td>Immediate</td><td>Operand is in the instruction</td><td>ADD #8 · initialize constants</td></tr>
<tr><td>Register (direct)</td><td>Operand is in a register</td><td>MOV R1,R2 · fast, short field</td></tr>
<tr><td>Register indirect</td><td>EA = (R)</td><td>MOV R1,[R2] · pointers</td></tr>
<tr><td>Autoincrement</td><td>EA = (R), then R←R+1 (post)</td><td>loops, arrays, stacks</td></tr>
<tr><td>Autodecrement</td><td>R←R−1, then EA = (R) (pre)</td><td>loops, stacks</td></tr>
<tr><td>Direct (absolute)</td><td>EA = address field</td><td>1 memory ref · static data</td></tr>
<tr><td>Indirect</td><td>EA = M[address field]</td><td>2 memory refs · pointers</td></tr>
<tr><td>Relative</td><td>EA = PC + address</td><td>branches, relocatable code</td></tr>
<tr><td>Indexed</td><td>EA = XR + address</td><td>arrays/records</td></tr>
<tr><td>Base register</td><td>EA = BR + address</td><td>relocation</td></tr>
<tr><td>Stack</td><td>operand at TOS</td><td>ADD pops 2, pushes the sum</td></tr>
</table>
<h4>Classic Mano numerical</h4>
<p>Instruction "Load to AC" at 200–201, address field = 500, PC = 200 (202 after fetch), R1 = 400, XR = 100.<br>
Memory: 399→450, 400→700, 500→800, 600→900, 702→325, 800→300.</p>
<table>
<tr><th>Mode</th><th>EA</th><th>AC</th></tr>
<tr><td>Direct</td><td>500</td><td>800</td></tr>
<tr><td>Immediate</td><td>201</td><td>500</td></tr>
<tr><td>Indirect</td><td>800</td><td>300</td></tr>
<tr><td>Relative</td><td>702</td><td>325</td></tr>
<tr><td>Indexed</td><td>600</td><td>900</td></tr>
<tr><td>Register</td><td>—</td><td>400</td></tr>
<tr><td>Register indirect</td><td>400</td><td>700</td></tr>
<tr><td>Autoincrement</td><td>400</td><td>700</td></tr>
<tr><td>Autodecrement</td><td>399</td><td>450</td></tr>
</table>
<div class="tip">Relative mode uses the PC <b>after</b> fetch: 2-word instruction at 200 → PC = 202 → EA = 702.</div>
`,
q: [
["In the Mano example (address field 500, instruction at 200–201), the EA in immediate mode is:", "201", ["500", "200", "800"], "The operand is the second word of the instruction, at 201."],
["Same example, register indirect mode with R1 = 400 and M[400] = 700. AC gets:", "700", ["400", "800", "450"], "EA = 400, operand = M[400] = 700."],
["Same example, autodecrement with R1 = 400 and M[399] = 450. EA and AC are:", "EA = 399, AC = 450", ["EA = 400, AC = 700", "EA = 399, AC = 700", "EA = 401, AC = 450"], "Pre-decrement: R1 becomes 399 first."],
["Same example, direct mode (M[500] = 800). AC gets:", "800", ["500", "300", "900"], "EA = 500."],
["Same example, indirect mode (M[500] = 800, M[800] = 300). AC gets:", "300", ["800", "500", "700"], "EA = M[500] = 800, operand = M[800] = 300."],
["Same example, relative mode (PC = 202 after fetch, M[702] = 325). EA is:", "702", ["700", "500", "202"], "EA = PC + 500 = 702."],
["Same example, indexed mode with XR = 100 (M[600] = 900). AC gets:", "900", ["600", "800", "100"], "EA = 500 + 100 = 600."],
["Same example, register mode with R1 = 400. AC gets:", "400", ["700", "500", "450"], "The operand is the register's content itself."],
["How many memory references does indirect mode need to fetch the operand (excluding instruction fetch)?", "2", ["1", "0", "3"], "One for the address, one for the operand."],
["Which is an example of implied addressing?", "CMA (complement accumulator)", ["ADD 500", "MOV R1,[R2]", "LD #5"], "The operand (AC) is implied by the opcode."],
["Relative addressing is mainly used for:", "Branch instructions and position-independent code", ["Initializing constants", "Accessing array elements", "Implementing pointers to pointers"], "EA = PC + offset."],
["Indexed addressing is best suited for:", "Accessing array elements", ["Subroutine return", "Constants", "Interrupt vectors"], "XR holds the index and the address field holds the array base."],
["Base register addressing mainly helps with:", "Program relocation", ["Faster arithmetic", "Interrupt handling", "Bit manipulation"], "Change the base register and the program moves."],
["Autoincrement mode follows which approach?", "Post-increment", ["Pre-increment", "Pre-decrement", "No change to the register"], "Use the register as EA, then increment it."],
["Which mode needs no memory access for the operand beyond the instruction fetch?", "Immediate", ["Direct", "Indirect", "Register indirect"], "The operand is part of the instruction."],
["Purposes of having addressing modes:", "Programming versatility and fewer bits in the address field", ["Higher clock speed and lower power", "More registers and larger cache", "Simpler ALU design"], "Per the slides and Mano."],
["Direct addressing is also called:", "Absolute addressing", ["Immediate addressing", "Implied addressing", "Relative addressing"], "The address field is the actual EA."],
["Effective address (EA) means:", "The memory address where the operand actually resides", ["The address of the next instruction", "The address held in the stack pointer", "The address of the interrupt handler"], "Mano's definition."],
["A one-word branch at address 1000 uses PC-relative addressing with offset −20. Target EA =", "981", ["980", "1020", "1001"], "PC after fetch = 1001; 1001 − 20 = 981."],
["MOV R1, [R2] uses which addressing mode?", "Register indirect", ["Register direct", "Indirect", "Indexed"], "R2 holds the address of the operand."]
]
},
/* ------------------------------------------------------------------ 4.5 */
{
id: "4.5", title: "Data Transfer & Manipulation Instructions",
sheet: `
<p>Instruction classes: <b>Data transfer</b> · <b>Data manipulation</b> · <b>Program control</b>.</p>
<h4>Data transfer: move or copy, the bits don't change</h4>
<table>
<tr><th>Name</th><th>Mnemonic</th><th>Name</th><th>Mnemonic</th></tr>
<tr><td>Load</td><td>LD</td><td>Input</td><td>IN</td></tr>
<tr><td>Store</td><td>ST</td><td>Output</td><td>OUT</td></tr>
<tr><td>Move</td><td>MOV</td><td>Push</td><td>PUSH</td></tr>
<tr><td>Exchange</td><td>XCH</td><td>Pop</td><td>POP</td></tr>
</table>
<h4>8 addressing modes for LOAD (Mano)</h4>
<table>
<tr><th>Mode</th><th>Assembly</th><th>RTL</th></tr>
<tr><td>Direct</td><td>LD ADR</td><td>AC ← M[ADR]</td></tr>
<tr><td>Indirect</td><td>LD @ADR</td><td>AC ← M[M[ADR]]</td></tr>
<tr><td>Relative</td><td>LD $ADR</td><td>AC ← M[PC+ADR]</td></tr>
<tr><td>Immediate</td><td>LD #NBR</td><td>AC ← NBR</td></tr>
<tr><td>Index</td><td>LD ADR(X)</td><td>AC ← M[ADR+XR]</td></tr>
<tr><td>Register</td><td>LD R1</td><td>AC ← R1</td></tr>
<tr><td>Register indirect</td><td>LD (R1)</td><td>AC ← M[R1]</td></tr>
<tr><td>Autoincrement</td><td>LD (R1)+</td><td>AC ← M[R1], R1 ← R1+1</td></tr>
</table>
<h4>Data manipulation</h4>
<ol>
<li><b>Arithmetic</b>: INC, DEC, ADD, SUB, MUL, DIV, ADDC (add with carry), SUBB (subtract with borrow), NEG (2's complement)</li>
<li><b>Logical & bit manipulation</b>: CLR, COM, AND, OR, XOR, CLRC, SETC, COMC, EI, DI
  <ul><li>AND with a mask → <b>clear</b> selected bits · OR → <b>set</b> bits · XOR → <b>complement</b> bits</li></ul></li>
<li><b>Shift</b>: SHR, SHL (logical) · SHRA, SHLA (arithmetic) · ROR, ROL · RORC, ROLC (through carry)</li>
</ol>
<ul>
<li><b>Logical shift</b>: fills with 0; treats the value as a bit pattern.</li>
<li><b>Arithmetic shift right</b>: copies the sign bit → divides a signed number by 2. Arithmetic shift left → ×2 (watch for overflow).</li>
<li><b>Rotate</b>: circular, no bits are lost.</li>
</ul>
<div class="formula">SHL 0101 1001 → 1011 0010 · ASHR 1100 1000 (−56) → 1110 0100 (−28)</div>
`,
q: [
["Data transfer instructions:", "Move data without changing its binary content", ["Perform arithmetic on the data", "Change the program counter", "Always involve I/O devices"], "They are also called copy instructions."],
["Which of these is a data transfer instruction?", "XCH (Exchange)", ["ADD", "SHL", "JMP"], "LD, ST, MOV, XCH, IN, OUT, PUSH, POP."],
["XCH instruction:", "Swaps the contents of two locations", ["Copies one register to another", "Exclusive-ORs two registers", "Exchanges opcode and operand"], "E.g. swaps a register with memory."],
["Arithmetic shift right on a signed 2's complement number:", "Divides it by 2 and keeps the sign bit", ["Multiplies it by 2", "Puts 0 in the MSB", "Rotates the LSB into the MSB"], "The sign bit is copied."],
["Logical shift right puts which bit into the MSB?", "0", ["1", "The old LSB", "The sign bit"], "Logical shifts fill with zeros."],
["Main property of a rotate instruction:", "Bits shifted out at one end come back in at the other; none are lost", ["It always multiplies by 2", "It clears the carry flag", "It works only on signed numbers"], "Circular shift."],
["ROLC means:", "Rotate left through carry", ["Rotate left and clear carry", "Roll over carry to MSB only", "Rotate left logically"], "The carry bit is part of the rotation."],
["To clear selected bits of a register, use:", "AND with a mask (0 at the positions to clear)", ["OR with a mask", "XOR with a mask", "NOT followed by OR"], "x AND 0 = 0."],
["To set selected bits to 1, use:", "OR with a mask", ["AND with a mask", "XOR with all zeros", "Shift left"], "x OR 1 = 1."],
["To complement selected bits, use:", "XOR with a mask", ["AND with a mask", "OR with a mask", "NEG instruction"], "x XOR 1 = x'."],
["NEG (negate) produces:", "The 2's complement of the operand", ["The 1's complement of the operand", "The absolute value", "Zero"], "Arithmetic negation."],
["ADDC (add with carry) is mainly used for:", "Multiple-precision (multi-word) arithmetic", ["Address calculation", "Logical operations", "Branch offset calculation"], "The carry from the lower word goes into the higher word."],
["Data manipulation instructions fall into which three groups?", "Arithmetic, logical & bit manipulation, shift", ["Load, store, move", "Branch, jump, call", "Input, output, interrupt"], "Per Mano and the slides."],
["Per the slides, EI and DI (enable/disable interrupt) are listed under:", "Logical and bit manipulation instructions", ["Arithmetic instructions", "Data transfer instructions", "Shift instructions"], "They set or clear a single flip-flop bit."],
["Logical shift left of 0101 1001 gives:", "1011 0010", ["0010 1100", "1010 1100", "1011 0011"], "Shift left by 1 and put 0 in the LSB."],
["Arithmetic shift right of 1100 1000 (−56) gives:", "1110 0100 (−28)", ["0110 0100 (+100)", "1001 0000", "1100 0100"], "The sign bit 1 is kept and copied."],
["Mano notation LD #NBR means:", "AC ← NBR (immediate)", ["AC ← M[NBR]", "AC ← M[M[NBR]]", "AC ← M[PC+NBR]"], "# marks immediate."],
["Mano notation LD @ADR means:", "AC ← M[M[ADR]] (indirect)", ["AC ← M[ADR]", "AC ← ADR", "AC ← M[ADR+XR]"], "@ marks indirect."],
["Mano notation LD $ADR means:", "AC ← M[PC + ADR] (relative)", ["AC ← M[ADR + XR]", "AC ← ADR", "AC ← M[SP]"], "$ marks relative."],
["Mano notation LD ADR(X) means:", "AC ← M[ADR + XR] (indexed)", ["AC ← M[X]", "AC ← M[ADR] + X", "AC ← M[PC + X]"], "Index register addressing."]
]
},
/* ------------------------------------------------------------------ 4.6 */
{
id: "4.6", title: "Program Control (Branch, Flags, Subroutines)",
sheet: `
<p>Program control instructions <b>change the PC</b> and so change the flow of execution (conditional or unconditional).</p>
<table>
<tr><th>Instr</th><th>Meaning</th></tr>
<tr><td>BR</td><td>Branch: conditional, PC-relative offset, short range</td></tr>
<tr><td>JMP</td><td>Jump: to the given address, longer range</td></tr>
<tr><td>SKP</td><td>Skip the next instruction; needs <b>no address field</b></td></tr>
<tr><td>CALL / RET</td><td>Subroutine call and return</td></tr>
<tr><td>CMP</td><td>Subtract and set flags; <b>result not kept</b></td></tr>
<tr><td>TEST</td><td>AND and set flags; <b>result not kept</b></td></tr>
</table>
<h4>Status bits (flags)</h4>
<ul>
<li><b>C</b> Carry: carry out of the MSB (C<sub>8</sub>)</li>
<li><b>S</b> Sign: MSB of the result (1 = negative)</li>
<li><b>Z</b> Zero: 1 if the result = 0</li>
<li><b>V</b> Overflow: <code>V = C<sub>7</sub> ⊕ C<sub>8</sub></code> (carry into MSB XOR carry out)</li>
</ul>
<table>
<tr><th>Branch</th><th>Condition</th></tr>
<tr><td>BZ / BNZ</td><td>Z = 1 / 0</td></tr>
<tr><td>BC / BNC</td><td>C = 1 / 0</td></tr>
<tr><td>BP / BM</td><td>S = 0 / 1</td></tr>
<tr><td>BV / BNV</td><td>V = 1 / 0</td></tr>
<tr><td>BHI (unsigned A&gt;B)</td><td>C = 1 and Z = 0</td></tr>
<tr><td>BGT (signed A&gt;B)</td><td>(S ⊕ V) = 0 and Z = 0</td></tr>
<tr><td>BGE (signed A≥B)</td><td>S ⊕ V = 0</td></tr>
</table>
<div class="formula">Mano example: A = 11110000, B = 00010100, A − B = 11011100 → <b>C=1, S=1, V=0, Z=0</b></div>
<h4>Subroutine call and return</h4>
<ul>
<li>CALL does two things: <b>save the return address</b> and <b>branch</b> to the subroutine.</li>
<li>Return address can be kept in: a fixed location in the subroutine, a fixed memory location, a register, or the <b>memory stack (most efficient, supports recursion)</b>.</li>
</ul>
<div class="formula">CALL: SP←SP−1, M[SP]←PC, PC←EA<br>RET: PC←M[SP], SP←SP+1</div>
<p><b>PSW</b> (Program Status Word) = the status bits plus CPU status, saved on interrupts.</p>
`,
q: [
["Program control instructions mainly change the:", "Program Counter", ["Accumulator", "Stack Pointer only", "Instruction Register"], "They change the order of execution."],
["The four status bits in Mano's processor are:", "C, S, Z, V", ["C, P, Z, A", "N, Z, P, O", "C, H, S, Z"], "Carry, Sign, Zero, Overflow."],
["The Z flag is set to 1 when:", "The ALU result is zero", ["The result is negative", "There is a carry", "Overflow occurs"], "Zero flag."],
["The overflow bit V equals:", "C7 XOR C8 (carry into MSB XOR carry out of MSB)", ["C7 AND C8", "The sign bit", "C8 alone"], "Signed overflow detection."],
["CMP instruction:", "Subtracts the operands, sets flags, and discards the difference", ["Ands the operands and keeps the result", "Copies one operand to another", "Branches if equal"], "Used before conditional branches."],
["TEST instruction:", "ANDs the operands, sets flags, and discards the result", ["Subtracts and keeps the result", "Tests memory for errors", "Jumps unconditionally"], "Logical compare."],
["Why do branches usually have a shorter range than jumps?", "Branch encodes the condition in the instruction and uses a PC-relative offset with fewer bits", ["Branches cannot access memory", "Jumps are always relative", "Branches use indirect addressing"], "Per the slides."],
["Which program control instruction needs no address field?", "Skip (SKP)", ["Jump (JMP)", "Call", "Branch"], "It just skips the next instruction."],
["BZ branches when:", "Z = 1", ["Z = 0", "C = 1", "S = 1"], "Branch if zero."],
["Most efficient place to store a subroutine's return address:", "Memory stack", ["Fixed location in the subroutine", "Fixed memory location", "Accumulator"], "It also supports nested and recursive calls."],
["The two operations implied by a subroutine CALL are:", "Save the return address and branch to the subroutine", ["Push all registers and halt", "Disable interrupts and jump", "Load the PSW and clear flags"], "Per Mano."],
["For unsigned A > B after A − B, the condition is:", "C = 1 and Z = 0 (BHI)", ["S = 0", "V = 1", "C = 0 and Z = 1"], "Mano's convention: C=1 means no borrow."],
["For signed A > B after A − B, the condition is:", "(S XOR V) = 0 and Z = 0 (BGT)", ["C = 1 and Z = 0", "S = 1", "V = 1 and Z = 0"], "Signed comparison uses S and V."],
["A = 11110000, B = 00010100. After A − B, the flags C, S, V, Z are:", "1, 1, 0, 0", ["0, 1, 1, 0", "1, 0, 0, 1", "0, 0, 0, 0"], "Result 11011100; Mano's example."],
["RET with a memory stack does:", "PC ← M[SP], SP ← SP + 1", ["M[SP] ← PC, SP ← SP − 1", "PC ← SP", "SP ← PC"], "Pop the return address."],
["Overflow can occur when adding two numbers that:", "Have the same sign", ["Have opposite signs", "Are both zero", "Are unsigned"], "Two positives can give a negative, and vice versa."],
["BNV branches when:", "V = 0", ["V = 1", "Z = 0", "C = 0"], "Branch if no overflow."],
["Recursive subroutines need return addresses to be stored in:", "A stack", ["A fixed memory location", "A single register", "ROM"], "Each call needs its own return address."],
["The Program Status Word (PSW) contains:", "Status bits and other CPU status information", ["Only the program counter", "Only the instruction opcode", "The full contents of memory"], "Saved during interrupts."],
["CALL using a memory stack does:", "SP ← SP − 1, M[SP] ← PC, PC ← EA", ["PC ← M[SP], SP ← SP + 1", "M[EA] ← PC, PC ← EA + 1", "SP ← PC, PC ← EA"], "Push the return address, then jump."]
]
},
/* ------------------------------------------------------------------ 4.7 */
{
id: "4.7", title: "Program Interrupts (Hardware & Software)",
sheet: `
<p>An <b>interrupt</b> is a signal from a device or program that temporarily stops the current program so a service routine can run. Control goes to the ISR, and the CPU state is saved and later restored.</p>
<table>
<tr><th>Type</th><th>Source</th><th>Examples</th></tr>
<tr><td><b>External</b> (hardware)</td><td>I/O devices, timing device, external circuits; <b>asynchronous</b></td><td>I/O ready, timer elapsed, power failure</td></tr>
<tr><td><b>Internal</b> (trap)</td><td>Illegal or wrong use of an instruction or data; <b>synchronous</b></td><td>Overflow, divide by 0, invalid opcode, stack overflow, protection violation</td></tr>
<tr><td><b>Software</b></td><td>Executing a special instruction</td><td>Supervisor call (SVC), INT n · switch user → supervisor mode</td></tr>
</table>
<ul>
<li>Internal interrupts happen at the <b>same place</b> if the program is rerun; external ones don't.</li>
<li>The CPU checks for interrupts <b>after finishing the current instruction</b>.</li>
<li>State to save: <b>PC, PSW (status bits), registers</b>.</li>
<li><b>Interrupt vs subroutine call</b>: an interrupt is started by a signal, not an instruction; the branch address comes from hardware; the CPU state is saved too.</li>
<li><b>Maskable</b> interrupts can be disabled (EI/DI, IEN flip-flop). <b>Non-maskable (NMI)</b> can't be, e.g. power failure.</li>
<li><b>Vectored</b>: the device supplies the ISR address (vector). <b>Non-vectored</b>: a fixed address.</li>
</ul>
<h4>Interrupt procedure (slides)</h4>
<ol>
<li>Device raises an interrupt</li><li>CPU finishes the current instruction</li><li>Tests for pending interrupts → sends acknowledge</li>
<li>Saves the PSW onto the control stack</li><li>Loads the ISR address into the PC</li><li>Saves registers</li><li>Runs the routine for that cause</li>
<li>Restores registers</li><li>Restores the PC (and PSW) → resumes the program</li>
</ol>
<div class="tip">Supervisor mode allows privileged instructions. A software interrupt (SVC) is the controlled way for a user program to enter it.</div>
`,
q: [
["The three major types of interrupts are:", "External, internal and software", ["Maskable, vectored and DMA", "Polling, daisy-chain and parallel", "Hardware, firmware and cache"], "Per Mano and the slides."],
["Which is an example of an external interrupt?", "Timer expiry or an I/O device request", ["Division by zero", "Invalid opcode", "Executing an SVC instruction"], "External interrupts come from outside the CPU."],
["Internal interrupts (traps) are caused by:", "Illegal or erroneous use of an instruction or data", ["An I/O device finishing a transfer", "A power failure", "A keyboard key press"], "E.g. overflow, divide by zero."],
["Compared to external interrupts, internal interrupts are:", "Synchronous with the program", ["Asynchronous with the program", "Always non-maskable", "Caused by DMA"], "They happen at the same point if the program is rerun."],
["A software interrupt is started by:", "Executing a special instruction (e.g. supervisor call)", ["An I/O device signal", "A hardware error", "A power-up reset"], "The programmer can invoke it."],
["Supervisor call (SVC) instructions are mainly used to:", "Switch from user mode to supervisor mode for OS services", ["Increase CPU clock speed", "Flush the cache", "Start DMA transfers directly"], "Privileged operations happen in supervisor mode."],
["When does the CPU normally check for pending interrupts?", "After finishing the current instruction", ["In the middle of the fetch phase", "Only after a HALT", "Before each micro-operation"], "So that the instruction finishes cleanly."],
["What must be saved before servicing an interrupt?", "PC, PSW (status) and the processor registers", ["Only the cache contents", "The entire main memory", "Only the instruction register"], "So the program can resume."],
["How does an interrupt differ from a subroutine call?", "It is started by a signal, the branch address comes from hardware, and CPU state is saved", ["It doesn't return to the program", "It is always slower", "It never uses the stack"], "Per Mano."],
["A hardware interrupt is generated by:", "An external device through an interrupt request line", ["An INT instruction in the program", "The compiler", "A cache miss only"], "A software interrupt comes from an instruction."],
["When servicing an interrupt, the CPU loads the ISR's starting address into the:", "Program Counter", ["Stack Pointer", "Accumulator", "Memory Buffer Register"], "Step 5 of the slides' procedure."],
["A non-maskable interrupt (NMI) is typically used for:", "Power failure and other critical events", ["Keyboard input", "Printer ready", "Mouse movement"], "It can't be disabled by software."],
["In a vectored interrupt:", "The interrupting device supplies the branch address (vector)", ["The CPU polls each device", "The ISR is always at address 0", "Interrupts are disabled"], "This finds the ISR faster."],
["Correct order: (1) save PSW, (2) device raises interrupt, (3) load ISR address into PC, (4) CPU finishes current instruction", "2 → 4 → 1 → 3", ["4 → 2 → 3 → 1", "2 → 1 → 4 → 3", "1 → 2 → 3 → 4"], "Raise → finish → save state → jump."],
["At the end of an ISR, the return-from-interrupt instruction:", "Restores the PSW and PC so the program resumes", ["Clears all registers", "Disables all future interrupts", "Restarts the computer"], "Context restore."],
["Which flip-flop enables or disables maskable interrupts?", "IEN (interrupt enable)", ["FGI", "E (carry)", "S (start)"], "EI sets IEN; DI clears it."],
["Which interrupt type, if the program is rerun, happens again at the same place?", "Internal interrupt (trap)", ["External interrupt", "Timer interrupt", "I/O completion interrupt"], "Traps are tied to the program's own instructions."],
["Division by zero produces a(n):", "Internal interrupt (trap)", ["External interrupt", "DMA request", "Software interrupt via SVC"], "Error inside the CPU."],
["An elapsed real-time clock interval produces a(n):", "External interrupt", ["Internal interrupt", "Software interrupt", "Page fault"], "The timer is an external device."],
["Privileged instructions can be executed only in:", "Supervisor (kernel) mode", ["User mode", "Interrupt-disabled mode only", "DMA mode"], "Protects the system."]
]
},
/* ------------------------------------------------------------------ 4.8 */
{
id: "4.8", title: "RISC vs CISC",
sheet: `
<table>
<tr><th>Feature</th><th>RISC</th><th>CISC</th></tr>
<tr><td>Instructions</td><td>Few, simple</td><td>Many, complex (simple to very complex)</td></tr>
<tr><td>Instruction length</td><td><b>Fixed</b></td><td><b>Variable</b></td></tr>
<tr><td>CPI</td><td>≈ 1 (single-cycle)</td><td>Multi-cycle</td></tr>
<tr><td>Memory access</td><td>Only <b>LOAD/STORE</b></td><td>Most instructions can access memory</td></tr>
<tr><td>Addressing modes</td><td>Few, simple</td><td>Many (5–20)</td></tr>
<tr><td>Registers</td><td>Many (register windows)</td><td>Fewer</td></tr>
<tr><td>Control unit</td><td><b>Hardwired</b></td><td><b>Microprogrammed</b></td></tr>
<tr><td>Pipelining</td><td>Easy, efficient</td><td>Harder</td></tr>
<tr><td>Focus</td><td>Software (compiler)</td><td>Hardware</td></tr>
<tr><td>Code size</td><td>Larger</td><td>Smaller (less RAM)</td></tr>
<tr><td>Reduces</td><td>Cycles per instruction</td><td>Instructions per program</td></tr>
<tr><td>Examples</td><td>ARM, MIPS, SPARC, PowerPC, RISC-V, PIC</td><td>Intel x86, AMD, VAX, IBM System/360/370</td></tr>
</table>
<div class="formula">CPU time = Instruction count × CPI × Clock period</div>
<h4>Overlapped register windows (Berkeley RISC)</h4>
<ul>
<li>Pass parameters between procedures and <b>avoid saving/restoring registers</b> on calls.</li>
<li>G = global registers, L = local per window, C = registers shared by adjacent windows, W = number of windows.</li>
</ul>
<div class="formula">Window size = L + 2C + G<br>Register file = (L + C)·W + G<br>Berkeley RISC I: G=10, L=10, C=6, W=4 → window 32, file 74</div>
<div class="tip">RISC pipeline tricks are done by the compiler: delayed load and delayed branch (see 5.4).</div>
`,
q: [
["RISC processors aim for a CPI of about:", "1", ["4", "10", "0.1"], "Single-cycle execution."],
["In RISC, memory is accessed only through:", "LOAD and STORE instructions", ["All ALU instructions", "Stack instructions", "Interrupts"], "Load/store architecture."],
["RISC instructions are typically:", "Fixed length", ["Variable length", "Always 64 bytes", "Stack-based only"], "This makes decoding and pipelining easy."],
["CISC instructions are typically:", "Variable length", ["Fixed length", "Always one byte", "Register-only"], "Complex encodings."],
["Control unit type typical of RISC:", "Hardwired", ["Microprogrammed", "Nanoprogrammed", "Software-emulated"], "Simple instructions → fast hardwired control."],
["Control unit type typical of CISC:", "Microprogrammed", ["Hardwired", "Asynchronous", "No control unit"], "Complex instructions are easier to build with microcode."],
["Overlapped register windows in RISC are used to:", "Pass parameters and avoid saving registers on procedure calls", ["Increase cache size", "Support virtual memory", "Implement interrupts"], "Adjacent windows share C registers."],
["Window size for G globals, L locals, C common registers:", "L + 2C + G", ["L + C + G", "(L + C)W + G", "2L + C + G"], "Each window sees its locals, two common sets and the globals."],
["Total register file size for W windows:", "(L + C)·W + G", ["(L + 2C)·W + G", "L·W + C + G", "(L + C + G)·W"], "Mano's formula."],
["Berkeley RISC I: G=10, L=10, C=6, W=4. Register file size =", "74", ["32", "64", "128"], "(10 + 6)×4 + 10 = 74."],
["Same RISC I data: window size =", "32", ["26", "74", "16"], "10 + 2×6 + 10 = 32."],
["Which is a RISC processor?", "ARM / SPARC / RISC-V", ["Intel x86", "VAX", "IBM System/360"], "x86 and VAX are CISC."],
["Which is a CISC processor?", "Intel x86", ["MIPS", "RISC-V", "PowerPC"], "Also AMD, VAX, System/360."],
["Number of addressing modes in CISC is typically:", "Large (about 5–20)", ["Only 1", "Exactly 2", "None"], "Per the slides."],
["Which design depends more on the compiler for performance?", "RISC", ["CISC", "Both equally", "Neither"], "Instruction scheduling, delayed branch, register allocation."],
["The CISC approach mainly tries to reduce:", "The number of instructions per program", ["Cycles per instruction", "Number of registers", "Clock frequency"], "It ignores cycles per instruction."],
["The RISC approach mainly tries to reduce:", "Cycles per instruction", ["Instructions per program", "Number of registers", "Code size"], "Simple single-cycle instructions."],
["Why is RISC well suited to pipelining?", "Simple, fixed-length instructions with uniform execution time", ["It has fewer registers", "It uses microcode", "Its instructions access memory often"], "Uniform stages."],
["Which architecture usually has larger compiled code size?", "RISC", ["CISC", "Both identical", "Depends only on the OS"], "More simple instructions are needed."],
["CPU execution time equals:", "Instruction count × CPI × clock cycle time", ["Instruction count / CPI", "CPI × clock frequency", "Clock cycles / instruction count"], "The basic performance equation."]
]
}
]});
