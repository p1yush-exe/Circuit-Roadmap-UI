// Unit 5 — Pipelining and Computer Arithmetic
window.CAO = window.CAO || { units: [] };
CAO.units.push({
  id: "u5", num: 5, title: "Pipelining & Computer Arithmetic",
  blurb: "Pipeline performance, instruction, arithmetic (data) and RISC pipelines, dependencies, hazards, multiplication algorithms.",
  topics: [
/* ------------------------------------------------------------------ 5.1 */
{
id: "5.1", title: "Pipelining Basics & Performance",
sheet: `
<p><b>Pipelining</b>: split a sequential process into sub-operations. Each one runs in its own dedicated <b>segment</b>, and all segments work at the same time on different tasks. <b>Interface registers (latches)</b> between segments hold intermediate results.</p>
<ul>
<li>Improves <b>throughput</b>, not the latency of a single task.</li>
<li>Works best when all segments take <b>equal time</b>. The clock is set by the slowest segment.</li>
<li>Shown with a <b>space-time (Gantt) diagram</b>: segments on the y-axis, clock cycles on the x-axis.</li>
</ul>
<div class="formula">
Pipelined time for n tasks, k segments: <b>(k + n − 1)·t<sub>p</sub></b><br>
Non-pipelined: <b>n·t<sub>n</sub></b><br>
Speedup <b>S = n·t<sub>n</sub> / ((k + n − 1)·t<sub>p</sub>)</b><br>
n → ∞: S<sub>max</sub> = t<sub>n</sub>/t<sub>p</sub> · if t<sub>n</sub> = k·t<sub>p</sub> → <b>S<sub>max</sub> = k</b><br>
Efficiency = n / (k + n − 1) · Throughput = n / ((k + n − 1)·t<sub>p</sub>)<br>
Clock t<sub>p</sub> = max(stage delay) + register delay
</div>
<h4>Solved examples</h4>
<table>
<tr><th>Data</th><th>Answer</th></tr>
<tr><td>k=4, n=100, t<sub>p</sub>=20 ns, t<sub>n</sub>=80 ns</td><td>Pipe = 103×20 = 2060 ns; Non = 8000 ns; S = 3.88</td></tr>
<tr><td>k=6, n=200</td><td>205 cycles</td></tr>
<tr><td>k=6, n=8</td><td>13 cycles</td></tr>
<tr><td>k=4, n=10</td><td>13 cycles</td></tr>
<tr><td>3 instr, 4 stages</td><td>Sequential 12, pipelined 6</td></tr>
<tr><td>t<sub>n</sub>=50, t<sub>p</sub>=10, k=6, n=100</td><td>S = 5000/1050 = 4.76; S<sub>max</sub> = 5</td></tr>
<tr><td>Stages 60, 70, 100, 80, t<sub>r</sub>=10</td><td>t<sub>p</sub> = 110, t<sub>n</sub> = 310, S = 2.81</td></tr>
<tr><td>Read 40, multiply 45, add 15, register 5 (3 segments)</td><td>t<sub>p</sub> = 50; t<sub>n</sub> = 100; S<sub>10</sub> = 1000/600 = 1.67; S<sub>100</sub> = 1.96; S<sub>max</sub> = 2</td></tr>
</table>
<div class="tip">Real speedup is below k because of unequal stage delays, register overhead and hazards.</div>
`,
q: [
["Time to process n tasks on a k-segment pipeline with clock tp:", "(k + n − 1)·tp", ["n·k·tp", "(n − k + 1)·tp", "(k + n)·tp"], "The first task takes k cycles; each later one adds 1."],
["Clock cycles to process 200 tasks in a 6-segment pipeline:", "205", ["200", "1200", "206"], "6 + 200 − 1 = 205."],
["Maximum theoretical speedup of a k-stage pipeline (tn = k·tp) is:", "k", ["n", "k − 1", "n/k"], "As n → ∞."],
["k = 4, n = 100, tp = 20 ns, tn = 80 ns. Speedup =", "3.88", ["4", "3.5", "2.06"], "8000 / 2060 ≈ 3.88."],
["k = 4, n = 100, tp = 20 ns. Total pipeline time =", "2060 ns", ["2000 ns", "8000 ns", "2080 ns"], "(4 + 99)×20 = 2060 ns."],
["Non-pipelined 50 ns/task; 6-segment pipeline with 10 ns clock; 100 tasks. Speedup =", "4.76", ["5", "6", "4.0"], "5000 / (105×10) = 4.76."],
["For the same system (tn = 50 ns, tp = 10 ns), maximum speedup =", "5", ["6", "4.76", "10"], "tn/tp = 5."],
["Cycles for 10 instructions in a 4-stage pipeline:", "13", ["40", "14", "10"], "4 + 10 − 1 = 13."],
["How is the pipeline clock period chosen?", "Longest segment delay + interface register delay", ["Average segment delay", "Shortest segment delay", "Sum of all segment delays"], "Every segment must finish within one clock."],
["Segments of 60, 70, 100, 80 ns with tr = 10 ns. Pipeline clock tp =", "110 ns", ["100 ns", "80 ns", "320 ns"], "100 + 10."],
["Same 60/70/100/80 ns pipeline: speedup over the non-pipelined adder (tn = 310 ns) =", "2.81", ["4", "3.1", "2.5"], "310/110 ≈ 2.81."],
["Pipelining mainly improves:", "Throughput", ["Latency of a single instruction", "Memory capacity", "Clock skew"], "More tasks finish per unit time."],
["Pipeline efficiency for n tasks on k stages:", "n / (k + n − 1)", ["k / n", "(k + n − 1) / n", "n / k"], "The fraction of busy segment-slots."],
["Efficiency for k = 4, n = 100:", "≈ 0.97", ["0.25", "1.0", "0.5"], "100/103."],
["In a space-time diagram, the axes are:", "Segments vs time (clock cycles)", ["Memory vs address", "Speed vs cost", "Tasks vs registers"], "Gantt chart."],
["Why is real speedup less than k?", "Unequal segment delays, register overhead and hazards", ["Pipelines need fewer registers", "Memory is too fast", "k is always too small"], "Several overheads add up."],
["3 instructions, 4 stages. Sequential vs pipelined cycles:", "12 vs 6", ["12 vs 4", "7 vs 6", "12 vs 12"], "3×4 = 12; 4 + 3 − 1 = 6."],
["Interface registers between pipeline segments are used to:", "Hold intermediate results between segments", ["Store the OS kernel", "Cache instructions permanently", "Generate interrupts"], "Latches isolate the segments."],
["A pipeline works best when segments:", "Take roughly equal time", ["Have very different delays", "Share one ALU", "Run without a clock"], "The slowest stage limits the clock."],
["Read 40 ns, multiply 45 ns, add 15 ns, register transfer 5 ns. Minimum clock =", "50 ns", ["45 ns", "105 ns", "60 ns"], "45 + 5 = 50 ns."]
]
},
/* ------------------------------------------------------------------ 5.2 */
{
id: "5.2", title: "Instruction Pipeline",
sheet: `
<p>Overlap the fetch, decode and execute phases of a <b>stream of instructions</b>, e.g. fetch instruction i+1 while instruction i executes.</p>
<h4>Mano's 4-segment instruction pipeline</h4>
<table>
<tr><th>Seg</th><th>Name</th><th>Task</th></tr>
<tr><td>1</td><td>FI</td><td>Fetch instruction (memory)</td></tr>
<tr><td>2</td><td>DA</td><td>Decode and calculate effective address</td></tr>
<tr><td>3</td><td>FO</td><td>Fetch operand (memory)</td></tr>
<tr><td>4</td><td>EX</td><td>Execute</td></tr>
</table>
<h4>Common stage counts</h4>
<ul>
<li>3-stage: Fetch · Decode · Execute</li>
<li>4-stage: F · D · E · Write back</li>
<li>5-stage (MIPS): IF · ID · EX · MEM · WB</li>
<li>6-stage: FI · DI (decode) · CO (calculate operand address) · FO · EI · WO (write operand)</li>
</ul>
<h4>Difficulties (Mano)</h4>
<ol>
<li><b>Resource conflicts</b>: two segments access memory at once → fix with separate instruction and data memories or caches</li>
<li><b>Data dependency</b>: an instruction needs a result that isn't ready yet</li>
<li><b>Branch difficulties</b>: branches and interrupts change the PC → fetched instructions are flushed</li>
</ol>
<ul>
<li>The FI segment can use a <b>FIFO instruction buffer</b> (prefetch queue).</li>
<li>Ideal CPI = 1; up to k instructions are in flight at once.</li>
<li>Deeper pipeline → faster clock but larger branch/hazard penalty.</li>
<li>When a branch is taken in EX, the instructions fetched after it are discarded.</li>
</ul>
<div class="formula">5-stage, 1000 instructions, no stalls: 5 + 1000 − 1 = 1004 cycles</div>
`,
q: [
["The four segments of Mano's instruction pipeline are:", "FI, DA, FO, EX", ["IF, ID, EX, WB", "FI, FO, EX, WB", "Fetch, Align, Add, Normalize"], "Fetch Instr, Decode/Address, Fetch Operand, Execute."],
["In Mano's 4-segment pipeline, segment 2 (DA) does:", "Decode the instruction and calculate the effective address", ["Fetch the operand", "Execute", "Write back to memory"], "DA = Decode & calculate Address."],
["Three major difficulties in instruction pipelines (Mano):", "Resource conflicts, data dependency, branch difficulties", ["Cache, TLB, paging", "Overflow, underflow, carry", "Polling, DMA, interrupts"], "These cause stalls."],
["The FI segment can be implemented with a:", "FIFO instruction buffer (prefetch queue)", ["LIFO stack", "Associative memory", "DMA controller"], "Instructions are fetched ahead."],
["The classic 5-stage RISC/MIPS pipeline stages are:", "IF, ID, EX, MEM, WB", ["FI, DA, FO, EX, WB", "Fetch, Decode, Align, Add, Normalize", "IF, OF, EX, INT, WB"], "Standard textbook pipeline."],
["In the 6-stage pipeline, CO stands for:", "Calculate operand (effective address)", ["Compare operands", "Complement operand", "Commit output"], "FI, DI, CO, FO, EI, WO."],
["When a branch is taken in the EX stage:", "Instructions fetched after the branch are discarded (flushed)", ["The pipeline doubles its speed", "Nothing happens", "Memory is cleared"], "Wrong-path instructions are dropped."],
["Resource conflicts from fetching an instruction and an operand at once are reduced by:", "Separate instruction and data memories (split caches)", ["More pipeline stages", "Removing the ALU", "Using indirect addressing"], "Harvard-style separation."],
["Ideal CPI of a pipelined processor (no stalls):", "1", ["k", "0", "n"], "One instruction finishes per cycle."],
["Maximum number of instructions in progress in a k-stage pipeline:", "k", ["1", "2k", "n"], "One per segment."],
["Increasing the number of pipeline stages generally:", "Allows a faster clock but raises the branch/hazard penalty", ["Always reduces performance", "Removes all hazards", "Decreases throughput"], "This is the trade-off."],
["Which Mano segments may access memory and so conflict?", "FI and FO", ["DA and EX", "Only EX", "None"], "Both read memory."],
["An instruction pipeline is an example of:", "Overlapping fetch and execute phases of consecutive instructions", ["Parallel processing on separate computers", "Running instructions out of memory", "Virtual memory"], "Instruction-level overlap."],
["Besides branches, what else can upset the normal flow of an instruction pipeline?", "Interrupts", ["Cache hits", "Register reads", "NOP instructions"], "Mano lists branches and interrupts."],
["A 3-stage instruction pipeline consists of:", "Fetch, Decode, Execute", ["Fetch, Memory, Write", "Align, Add, Normalize", "Read, Write, Refresh"], "The simplest form."],
["Clock cycles for 1000 instructions on an ideal 5-stage pipeline:", "1004", ["5000", "1000", "1005"], "5 + 1000 − 1."],
["An instruction pipeline is more efficient when instructions:", "Are divided into segments of equal duration", ["Have widely different durations", "All access memory twice", "Are all branches"], "Per the slides."],
["Throughput of an instruction pipeline is limited by:", "The slowest segment", ["The fastest segment", "Memory capacity", "Number of registers"], "It sets the clock."],
["A processor with several parallel pipelines issuing multiple instructions per cycle is:", "Superscalar", ["Scalar", "Microprogrammed", "Non-pipelined"], "CPI can drop below 1."],
["In the slides' 4-segment pipeline, segment 3 does:", "Fetch the operands from memory", ["Decode", "Execute", "Fetch the instruction"], "Segment 3 = FO."]
]
},
/* ------------------------------------------------------------------ 5.3 */
{
id: "5.3", title: "Arithmetic (Data) Pipeline",
sheet: `
<p>Splits an <b>arithmetic operation</b> into sub-operations. Used in high-speed and scientific computers for <b>floating-point</b> operations and fixed-point multiplication.</p>
<h4>Floating-point adder/subtractor: 4 segments</h4>
<p>X = A×2<sup>a</sup>, Y = B×2<sup>b</sup> (A, B mantissas = precision; a, b exponents = range)</p>
<ol>
<li><b>Compare exponents</b> by subtraction → pick the larger exponent</li>
<li><b>Align mantissas</b>: shift the smaller-exponent mantissa right by the difference</li>
<li><b>Add/subtract mantissas</b></li>
<li><b>Normalize</b> the result and adjust the exponent</li>
</ol>
<div class="formula">X = 0.9504×10<sup>3</sup>, Y = 0.8200×10<sup>2</sup><br>
Seg1: 3 − 2 = 1 → exponent 3 · Seg2: Y = 0.0820×10<sup>3</sup><br>
Seg3: Z = 1.0324×10<sup>3</sup> · Seg4: Z = 0.10324×10<sup>4</sup></div>
<ul>
<li>Mantissa overflow (1.xxx) → shift right, exponent + 1. Leading zeros → shift left, exponent − 1.</li>
<li>Segments are combinational circuits (comparator, shifter, adder-subtractor, incrementer, decrementer).</li>
<li>Delays 60/70/100/80, t<sub>r</sub>=10 → t<sub>p</sub>=110, t<sub>n</sub>=310, <b>S=2.81</b></li>
</ul>
<h4>Other examples</h4>
<ul>
<li><b>A<sub>i</sub>×B<sub>i</sub> + C<sub>i</sub></b> (Mano): Seg1 R1←A, R2←B · Seg2 R3←R1×R2, R4←C · Seg3 R5←R3+R4 → <b>3 segments, 5 registers</b></li>
<li><b>(A<sub>i</sub>+B<sub>i</sub>)(C<sub>i</sub>+D<sub>i</sub>)</b>: Seg1 load R1–R4 · Seg2 R5←R1+R2, R6←R3+R4 · Seg3 R7←R5×R6</li>
<li><b>Pipeline multiplier</b> = array multiplier with carry-save adders (CSA) that cut carry-propagation time.</li>
<li>Vector processors depend heavily on arithmetic pipelines.</li>
</ul>
`,
q: [
["Correct segment order in a floating-point adder pipeline:", "Compare exponents → Align mantissas → Add/Sub → Normalize", ["Align → Compare → Normalize → Add", "Add → Normalize → Compare → Align", "Normalize → Add → Align → Compare"], "Mano's 4 segments."],
["Which exponent becomes the result's exponent?", "The larger exponent", ["The smaller exponent", "The sum of the exponents", "Their average"], "The smaller-exponent mantissa is shifted to match."],
["X = 0.9504×10^3 and Y = 0.8200×10^2. The normalized sum is:", "0.10324×10^4", ["1.0324×10^3", "1.7704×10^3", "0.17704×10^4"], "Align: 0.0820; add: 1.0324×10^3; normalize."],
["In the alignment step, which mantissa is shifted?", "The one with the smaller exponent, right by the exponent difference", ["The one with the larger exponent, left", "Both, left by one", "Neither"], "So both have the same exponent."],
["Segments of a floating-point pipeline are built mostly from:", "Combinational circuits", ["Sequential RAM", "Microprograms", "Magnetic storage"], "Comparator, shifter, adder, etc."],
["A pipeline multiplier is essentially an array multiplier using:", "Carry-save adders", ["Ripple counters", "Decoders", "Multiplexers only"], "This keeps carry propagation short."],
["Arithmetic pipelines are mainly found in:", "Very high-speed computers for scientific computing", ["Basic calculators", "Keyboard controllers", "Disk drives"], "Floating-point heavy workloads."],
["In floating point, the mantissa gives _____ and the exponent gives _____.", "Precision; range", ["Range; precision", "Sign; magnitude", "Speed; size"], "Per the slides."],
["A normalized fraction has:", "A non-zero first (most significant) digit", ["A zero first digit", "An exponent of zero", "A negative sign"], "E.g. 0.1032×10^4."],
["If adding mantissas gives 1.0324 (overflow), normalization:", "Shifts the mantissa right once and increments the exponent", ["Shifts left and decrements the exponent", "Truncates the result", "Raises an interrupt"], "Overflow correction."],
["If the result mantissa has leading zeros (e.g. 0.00345), normalization:", "Shifts left and decrements the exponent once per zero", ["Shifts right and increments the exponent", "Sets the result to zero", "Doesn't change anything"], "Underflow correction."],
["Minimum number of segments to compute (Ai + Bi)(Ci + Di):", "3", ["2", "4", "6"], "Load → two adds → multiply."],
["Mano's pipeline for Ai×Bi + Ci uses:", "3 segments and 5 registers", ["2 segments and 3 registers", "4 segments and 4 registers", "1 segment and 5 registers"], "R1–R5 with a multiplier and an adder."],
["How does an arithmetic pipeline differ from an instruction pipeline?", "It divides one arithmetic operation into sub-operations rather than overlapping instruction phases", ["It never uses registers", "It works only on integers", "It runs without a clock"], "Data-level versus instruction-level."],
["Floating-point pipeline with delays 60, 70, 100, 80 ns and register delay 10 ns. Speedup ≈", "2.81", ["3.88", "4", "1.5"], "310/110."],
["Fixed-point multiplication in arithmetic pipelines is sped up with:", "Carry-save addition of partial products", ["Booth recoding only", "Microprogramming", "DMA"], "Pipeline multiplier."],
["Exponents 3 and 2. In segment 2, the mantissa of Y is shifted:", "Right by 1 position", ["Left by 1 position", "Right by 2 positions", "Not at all"], "Difference = 1."],
["Processors that apply one operation to whole arrays depend heavily on arithmetic pipelines. They are:", "Vector processors", ["Microcontrollers", "I/O processors", "DMA controllers"], "Vector processing."],
["In an arithmetic pipeline, each segment is followed by:", "A register that holds the intermediate result", ["A cache", "A DMA channel", "An interrupt controller"], "R in Mano's diagram."],
["The non-pipelined delay of the floating-point adder with stages 60/70/100/80 ns is:", "310 ns", ["110 ns", "100 ns", "350 ns"], "Sum of the stages."]
]
},
/* ------------------------------------------------------------------ 5.4 */
{
id: "5.4", title: "RISC Pipeline",
sheet: `
<p>RISC suits pipelining: <b>fixed-length, single-cycle, register-to-register</b> instructions, simple addressing modes, and memory access only through LOAD/STORE.</p>
<h4>Mano's 3-segment RISC pipeline</h4>
<table>
<tr><th>Seg</th><th>Task</th></tr>
<tr><td><b>I</b></td><td>Instruction fetch</td></tr>
<tr><td><b>A</b></td><td>ALU operation: decode, read registers, ALU op (or address calculation for load/store)</td></tr>
<tr><td><b>E</b></td><td>Execute: send the result to the destination register, memory, or PC</td></tr>
</table>
<h4>Compiler (software) handles conflicts</h4>
<ul>
<li><b>Delayed load</b>: if the instruction after a LOAD uses the loaded register, the compiler inserts a <b>NOP</b> or moves an independent instruction into that slot.
<div class="formula">LOAD R1←M[a1] · LOAD R2←M[a2] · <b>NOP</b> · ADD R3←R1+R2</div></li>
<li><b>Delayed branch</b>: the instruction(s) right after a branch (the <b>branch delay slot</b>) always execute. The compiler fills the slot with a useful independent instruction, or a NOP if there is none.</li>
</ul>
<ul>
<li>Separate instruction and data caches avoid structural conflicts.</li>
<li>Large register file / register windows → fewer memory accesses.</li>
<li>Hardwired control → decoding fits in one cycle.</li>
<li>5-stage MIPS-style: IF · ID · EX · MEM · WB</li>
</ul>
<div class="tip">RISC relies on an <b>optimizing compiler</b> to reorder code. CISC relies on hardware.</div>
`,
q: [
["Mano's 3-segment RISC pipeline segments are:", "I (fetch), A (ALU operation), E (execute/store result)", ["IF, ID, WB", "FI, DA, FO", "Fetch, Align, Normalize"], "I-A-E."],
["Why is RISC well suited to efficient pipelining?", "Fixed-length, single-cycle, register-to-register instructions", ["Variable-length instructions", "Many memory-to-memory instructions", "Microprogrammed control"], "Uniform instructions flow smoothly."],
["Delayed load means:", "The compiler puts a NOP or an independent instruction after a LOAD whose result is needed next", ["Hardware delays all loads by 10 cycles", "Loads run after stores", "Loads are postponed until an interrupt"], "Avoids the load-use conflict."],
["Delayed branch means:", "Instructions in the branch delay slot always execute; the compiler fills them usefully", ["Branches run only at the end of the program", "Hardware predicts every branch", "Branches are converted into interrupts"], "Software fix for branch penalty."],
["In RISC pipelines, data conflicts are mainly handled by:", "The compiler (software)", ["Microcode", "The OS scheduler", "DMA"], "Mano: RISC uses the compiler."],
["LOAD R1; LOAD R2; ADD R3←R1+R2 on a 3-stage RISC pipeline. The compiler inserts:", "A NOP before the ADD", ["A NOP before the first LOAD", "Two branches", "Nothing; it's always safe"], "R2 isn't ready in time."],
["If no useful instruction can fill a branch delay slot, the compiler inserts:", "NOP", ["HALT", "INT", "RET"], "No-operation."],
["The aim of RISC instruction execution is:", "One instruction per clock cycle", ["One instruction per 10 cycles", "Microcoded multi-cycle execution", "Asynchronous execution"], "Single-cycle execution."],
["A large register file in RISC helps the pipeline because it:", "Reduces memory accesses", ["Increases instruction length", "Makes decoding slower", "Removes the ALU"], "Operands stay in registers."],
["The 5-stage MIPS-style RISC pipeline is:", "IF, ID, EX, MEM, WB", ["IF, A, E", "FI, DA, FO, EX, WB", "Fetch, Decode, Align, Add, Normalize"], "Classic RISC."],
["Mano's A segment for a LOAD instruction:", "Calculates the memory address", ["Writes the result to memory", "Fetches the instruction", "Flushes the pipeline"], "ALU is used for address calculation."],
["To avoid structural hazards between instruction fetch and data access, RISC pipelines use:", "Separate instruction and data caches", ["A single unified port", "A slower clock", "Microprogramming"], "Split I/D cache."],
["Simple addressing modes help RISC pipelines because:", "The effective address can be computed in one cycle", ["They need more memory accesses", "They require microcode", "They increase CPI"], "Stages stay uniform."],
["The branch delay slot is:", "The position right after a branch whose instruction always executes", ["The time the CPU waits for an interrupt", "A cache line for branches", "The first instruction of a subroutine"], "Delayed branch concept."],
["Which control unit lets RISC decode in a single cycle?", "Hardwired control", ["Microprogrammed control", "Nanoprogrammed control", "Software interpretation"], "Fast decoding."],
["Reordering instructions to avoid pipeline conflicts is done by the:", "Optimizing compiler", ["Assembler only", "Loader", "Linker"], "Software scheduling."],
["In Mano's RISC pipeline, the E segment:", "Sends the ALU result to the destination register, memory, or PC", ["Fetches instructions", "Decodes instructions", "Refreshes DRAM"], "Execute/store result."],
["Load/store architecture helps pipelining because:", "Only two instruction types access memory, so most instructions have uniform timing", ["All instructions access memory", "It removes the need for registers", "It increases instruction length"], "Predictable stages."],
["Compared to hardware interlocks, delayed load/branch:", "Moves conflict handling to the compiler, keeping the hardware simple", ["Needs more complex hardware", "Only works on CISC", "Disables the pipeline"], "RISC philosophy."],
["Typical number of cycles a simple RISC instruction spends in each pipeline stage:", "1", ["2", "4", "Variable, 1 to 20"], "Each stage is one clock."]
]
},
/* ------------------------------------------------------------------ 5.5 */
{
id: "5.5", title: "Dependencies in a Pipeline Processor",
sheet: `
<p>A <b>dependency</b> means an instruction relies on an earlier one. If the pipeline overlaps them, the result can be wrong, so the pipeline must stall or forward data.</p>
<table>
<tr><th>Type</th><th>Also called</th><th>Meaning</th><th>Example</th></tr>
<tr><td><b>RAW</b></td><td>True / flow dependency</td><td>I2 reads what I1 writes</td><td><code>ADD X0,X1,X2 · SUB X4,X3,X0</code></td></tr>
<tr><td><b>WAR</b></td><td>Anti-dependency</td><td>I2 writes what I1 reads</td><td><code>ADD X2,X1,X0 · SUB X0,X3,X4</code></td></tr>
<tr><td><b>WAW</b></td><td>Output dependency</td><td>I1 and I2 write the same register</td><td><code>ADD X0,X1,X2 · SUB X0,X4,X5</code></td></tr>
</table>
<p class="muted">Notation: first register = destination.</p>
<ul>
<li><b>RAW is the real dependency</b>; it can't be removed, only handled (stall or forward).</li>
<li><b>WAR and WAW</b> are <b>name dependencies</b>. They occur only with <b>parallel or out-of-order</b> execution and are removed by <b>register renaming</b> (compiler or hardware).</li>
<li><b>Control dependency</b>: whether an instruction runs depends on a branch.</li>
<li><b>Resource (structural) dependency</b>: two instructions need the same hardware unit.</li>
</ul>
<div class="formula">Slide question: I1: ADD R0,R2,R1 · I2: SUB R4,R3,R0 · I3: MUL R4,R5,R6 → I1–I2 <b>RAW</b> (R0), I2–I3 <b>WAW</b> (R4)</div>
<h4>Handling</h4>
<ul>
<li><b>Hardware interlock</b>: detect the dependency and insert <b>bubbles</b> (stalls).</li>
<li><b>Operand forwarding / bypassing</b>: send the ALU result straight to the next instruction's input.</li>
<li><b>Load-use</b> case: even with forwarding, a 5-stage pipeline needs <b>1 stall</b>.</li>
<li>Detection: compare earlier destination registers with later source registers.</li>
</ul>
`,
q: [
["RAW is also called:", "True (flow) dependency", ["Anti-dependency", "Output dependency", "Control dependency"], "The later instruction reads the earlier result."],
["WAR is also called:", "Anti-dependency", ["True dependency", "Output dependency", "Structural dependency"], "Write after read."],
["WAW is also called:", "Output dependency", ["Anti-dependency", "Flow dependency", "Control dependency"], "Both instructions write the same destination."],
["I1: ADD R0,R2,R1; I2: SUB R4,R3,R0; I3: MUL R4,R5,R6. Dependencies I1–I2 and I2–I3 are:", "RAW and WAW", ["WAR and RAW", "WAW and WAR", "RAW and WAR"], "The answer given in the slides."],
["Which dependency can't be removed by register renaming?", "RAW", ["WAR", "WAW", "Both WAR and WAW"], "It is a real data flow."],
["Register renaming removes:", "WAR and WAW (name) dependencies", ["Only RAW dependencies", "Control dependencies", "Structural hazards"], "Use a different physical register."],
["WAR and WAW hazards normally occur only when:", "Instructions execute in parallel or out of order", ["The pipeline is in-order with one ALU", "There are no registers", "The cache misses"], "Per the slides."],
["I1: ADD R1,R2,R3 (R1←R2+R3); I2: SUB R2,R4,R5 (R2←R4−R5). The dependency is:", "WAR on R2", ["RAW on R1", "WAW on R2", "None"], "I1 reads R2, I2 writes R2."],
["I1: MUL R1,R2,R3; I2: ADD R1,R4,R5. The dependency is:", "WAW on R1", ["RAW on R1", "WAR on R1", "Control dependency"], "Both write R1."],
["With operand forwarding in a 5-stage pipeline, a LOAD followed by an instruction that uses the loaded value needs:", "1 stall cycle", ["0 stall cycles", "3 stall cycles", "5 stall cycles"], "The data is ready only after MEM."],
["Operand forwarding is also known as:", "Bypassing", ["Renaming", "Flushing", "Interleaving"], "Results skip the register file write-back."],
["A hardware interlock:", "Detects a dependency and stalls the pipeline until data is ready", ["Locks the memory bus for DMA", "Prevents interrupts", "Renames all registers"], "Inserts bubbles."],
["Data dependency happens when:", "An instruction needs a result that an earlier instruction hasn't produced yet", ["Two instructions need the same adder", "A branch changes the PC", "The cache is full"], "Basic definition."],
["How does hardware detect a RAW dependency?", "Compares destination registers of earlier instructions with source registers of later ones", ["Counts instructions", "Checks the cache tag", "Reads the PSW"], "Register comparison logic."],
["I1: R1←R2+R3; I2: R4←R1+R5; I3: R6←R1+R4. Number of RAW dependencies:", "3", ["1", "2", "4"], "I1→I2 (R1), I1→I3 (R1), I2→I3 (R4)."],
["A resource dependency is the same as a:", "Structural hazard", ["Data hazard", "Control hazard", "Page fault"], "Two instructions compete for one unit."],
["A bubble in a pipeline is:", "An idle (stall) cycle inserted to delay later instructions", ["A cache line", "A type of interrupt", "An extra register"], "A no-op slot."],
["Control dependency exists when:", "Whether an instruction executes depends on a branch outcome", ["Two instructions write the same register", "An instruction reads memory", "The ALU overflows"], "Branch-related."],
["Which dependency matches the race condition the slides describe?", "WAR", ["RAW", "WAW", "Control"], "The later write overtakes the earlier read."],
["In ADD X0,X1,X2 followed by SUB X4,X3,X0, the dependency is:", "RAW on X0", ["WAR on X0", "WAW on X4", "No dependency"], "SUB reads the X0 that ADD writes."]
]
},
/* ------------------------------------------------------------------ 5.6 */
{
id: "5.6", title: "Pipeline Hazards & Solutions",
sheet: `
<p>A <b>hazard</b> is anything that stops the next instruction from running in its planned clock cycle, causing a <b>stall</b>. Hazards lower <b>throughput</b>.</p>
<table>
<tr><th>Hazard</th><th>Cause</th><th>Solutions</th></tr>
<tr><td><b>Structural</b></td><td>Resource conflict: two instructions need the same memory, ALU or register port in the same cycle</td><td>Duplicate resources, split I/D memory, or serialize (stall)</td></tr>
<tr><td><b>Data</b></td><td>Operand not ready (RAW/WAR/WAW)</td><td>Stall/bubbles, <b>forwarding</b>, compiler scheduling, delayed load</td></tr>
<tr><td><b>Control</b> (branch / instruction)</td><td>Branch or jump changes the PC</td><td>Stall, <b>prediction</b>, <b>BTB</b>, <b>delayed branch</b>, prefetch target, loop buffer</td></tr>
</table>
<h4>Control hazard fixes</h4>
<ul>
<li><b>Stall</b>: stop fetching after decoding a branch. At least <b>30%</b> of instructions are branches, so the pipeline runs at about <b>50%</b> capacity.</li>
<li><b>Prediction</b>: assume the outcome (e.g. a loop stays in the loop) and <b>flush</b> if wrong.</li>
<li><b>Dynamic prediction with a BTB</b> (Branch Target Buffer): a small cache of <b>branch instruction address → target address</b> plus history.</li>
<li><b>Delayed branch</b>: the <b>compiler</b> moves safe instructions after the branch, or inserts NOPs.</li>
<li><b>Prefetch target instruction</b>: fetch both the next instruction and the branch target.</li>
<li><b>Loop buffer</b>: a small fast buffer that holds a whole loop.</li>
</ul>
<div class="formula">Effective CPI = 1 + stall cycles per instruction<br>
e.g. 20% branches × 3-cycle penalty → CPI = 1.6<br>
Speedup = depth / (1 + stalls per instr) → 5 / 1.5 = 3.33</div>
`,
q: [
["The three types of pipeline hazards are:", "Structural, data and control", ["RAW, WAR and WAW", "Cache, TLB and page", "Hardware, software and firmware"], "Per the slides."],
["Structural hazards are caused by:", "Hardware resource conflicts", ["Branch instructions", "True data dependencies", "Page faults"], "Two instructions need the same unit."],
["Control hazards are caused by:", "Branch and jump instructions", ["Lack of registers", "Memory refresh", "Arithmetic overflow"], "Also called branch hazards."],
["One solution to a structural hazard:", "Duplicate the resource (e.g. separate instruction and data memory)", ["Branch prediction", "Register renaming", "Operand forwarding"], "Or serialize the instructions."],
["The Branch Target Buffer (BTB) stores:", "Branch instruction addresses and their target addresses", ["Data operands", "Page table entries", "Interrupt vectors"], "Used for dynamic branch prediction."],
["Delayed branching is implemented by the:", "Compiler", ["Cache controller", "DMA controller", "Operating system"], "It reorders instructions."],
["Branches are at least 30% of instructions. If the pipeline always stalls on them, it runs at about:", "50% capacity", ["90% capacity", "100% capacity", "10% capacity"], "Per the slides."],
["For a loop that repeats 100 times, the best simple prediction is:", "Predict the branch keeps looping", ["Predict the loop exits every time", "Always stall", "Disable the pipeline"], "Correct 100 of 101 times."],
["When a branch prediction is wrong, the pipeline must:", "Flush the wrongly fetched instructions", ["Halt the CPU", "Clear main memory", "Reset the PC to 0"], "Undo the speculative work."],
["The number of cycles lost because of a branch is called the:", "Branch penalty", ["Hit ratio", "Seek time", "Latency slot"], "Wasted cycles."],
["Which is NOT a solution to data hazards?", "Branch target buffer", ["Operand forwarding", "Inserting bubbles", "Compiler instruction scheduling"], "A BTB is for control hazards."],
["A pipeline hazard is:", "A situation that stops the next instruction from executing in its planned clock cycle", ["A memory chip failure", "An overheating CPU", "A virus"], "Definition from the slides."],
["With a single memory for both instructions and data, IF and MEM in the same cycle cause a:", "Structural hazard", ["Data hazard", "Control hazard", "WAW hazard"], "Resource conflict."],
["20% of instructions are branches with a 3-cycle penalty each. Effective CPI =", "1.6", ["1.2", "3.0", "0.6"], "1 + 0.2×3."],
["5-stage pipeline averaging 0.5 stall cycles per instruction. Speedup over non-pipelined:", "3.33", ["5", "2.5", "4.5"], "5 / 1.5."],
["Prefetching the branch target instruction means:", "Fetching both the next sequential instruction and the target instruction", ["Fetching only the target", "Disabling branch instructions", "Storing branches in ROM"], "Either path is ready."],
["A loop buffer is:", "A small high-speed buffer that holds a whole loop of instructions", ["A stack for return addresses", "A DMA buffer", "A page table"], "Avoids refetching the loop."],
["Hazards mainly reduce a pipeline's:", "Throughput", ["Memory capacity", "Instruction length", "Number of registers"], "Stalls waste cycles."],
["If no safe instruction can be placed after a delayed branch, the compiler inserts:", "NOP", ["JMP", "HALT", "PUSH"], "From the slides."],
["Data forwarding means:", "Sending a result directly from one unit's output to the unit that needs it", ["Writing all results to memory first", "Predicting branch targets", "Renaming registers"], "Saves waiting for write-back."]
]
},
/* ------------------------------------------------------------------ 5.7 */
{
id: "5.7", title: "Computer Arithmetic: Multiplication Algorithms",
sheet: `
<h4>Signed-magnitude multiplication (shift and add)</h4>
<ul>
<li>Look at multiplier bits <b>LSB first</b>. Bit = 1 → add the multiplicand. Each step shifts.</li>
<li>Sign of product = <b>Bs ⊕ Qs</b> (same signs → +, different → −).</li>
<li>Registers: multiplicand <b>B</b>, multiplier <b>Q</b>, partial product in <b>A</b> with carry <b>E</b>. <b>SC</b> = number of multiplier bits.</li>
<li>Each step: if Q<sub>n</sub> = 1 → <code>EA ← A + B</code>; then <code>shr EAQ</code>; <code>SC ← SC − 1</code>; stop when SC = 0.</li>
<li>Product is 2n bits, in AQ. Slides' example: 23 × 19 = 437.</li>
</ul>
<h4>Booth's algorithm (signed 2's complement), Andrew D. Booth, 1950</h4>
<ul>
<li>Registers AC, BR (multiplicand), QR (multiplier), extra flip-flop <b>Q<sub>n+1</sub></b> (starts at 0). Sign bits are <b>not</b> separated.</li>
<li>A string of 0s → only shift. A string of 1s from weight 2<sup>k</sup> down to 2<sup>m</sup> = 2<sup>k+1</sup> − 2<sup>m</sup>.
<div class="formula">001110 (+14) = 2<sup>4</sup> − 2<sup>1</sup> = 16 − 2 → M×14 = M×2<sup>4</sup> − M×2<sup>1</sup></div></li>
</ul>
<table>
<tr><th>Q<sub>n</sub> Q<sub>n+1</sub></th><th>Action</th></tr>
<tr><td>1 0</td><td>First 1 of a string → <b>AC ← AC − BR</b> (add BR' + 1)</td></tr>
<tr><td>0 1</td><td>First 0 after 1s → <b>AC ← AC + BR</b></td></tr>
<tr><td>0 0 / 1 1</td><td>No arithmetic</td></tr>
</table>
<p>Then <b>arithmetic shift right</b> (ashr) of AC & QR (and Q<sub>n+1</sub>), SC ← SC − 1. Repeat n times.</p>
<ul>
<li>Example: (−9) × (−13) = <b>+117</b>.</li>
<li>Best case: long strings of 1s or 0s. <b>Worst case: alternating 0101…</b> (an add or subtract on every step).</li>
</ul>
`,
q: [
["In signed-magnitude multiplication, the sign of the product is:", "XOR of the two operand signs", ["AND of the signs", "OR of the signs", "Always positive"], "Same signs → +, different signs → −."],
["In Mano's hardware for signed-magnitude multiplication, the multiplicand is in _____ and the multiplier in _____.", "B; Q", ["Q; B", "A; B", "AC; DR"], "The partial product builds up in A."],
["The sequence counter SC starts at:", "The number of bits in the multiplier", ["0", "1", "The number of 1s in the multiplier"], "It counts down once per step."],
["If the multiplier bit Qn = 1 in signed-magnitude multiplication:", "EA ← A + B (add the multiplicand)", ["A ← A − B", "Only shift", "Clear A"], "Then shift EAQ right."],
["After each step of shift-and-add multiplication, the shift is:", "shr EAQ (shift right E, A, Q together)", ["shl AQ", "Rotate Q only", "Shift B left"], "The next multiplier bit moves into Qn."],
["Booth's algorithm multiplies numbers in:", "Signed 2's complement form", ["Signed-magnitude only", "BCD", "Floating point only"], "Signs are handled automatically."],
["Booth's algorithm was invented by:", "Andrew Donald Booth in 1950", ["John von Neumann in 1945", "Charles Babbage in 1837", "Alan Turing in 1936"], "From the slides."],
["In Booth's algorithm, Qn Qn+1 = 10 means:", "Subtract the multiplicand (AC ← AC + BR' + 1)", ["Add the multiplicand", "Only shift", "Stop"], "First 1 in a string of 1s."],
["In Booth's algorithm, Qn Qn+1 = 01 means:", "Add the multiplicand (AC ← AC + BR)", ["Subtract the multiplicand", "Only shift", "Complement QR"], "First 0 after a string of 1s."],
["In Booth's algorithm, Qn Qn+1 = 00 or 11 means:", "No arithmetic, only shift", ["Add the multiplicand", "Subtract the multiplicand", "Add twice"], "Inside a string of 0s or 1s."],
["The shift used in Booth's algorithm is:", "Arithmetic shift right of AC, QR and Qn+1", ["Logical shift left", "Rotate right through carry", "Logical shift right"], "Keeps the sign."],
["Booth: 001110 (+14) is treated as:", "2^4 − 2^1", ["2^3 + 2^1", "2^4 + 2^1", "2^5 − 2^2"], "16 − 2 = 14."],
["Using Booth's algorithm, (−9) × (−13) =", "+117", ["−117", "+108", "−22"], "Example from the slides."],
["Shift-and-add example from the slides: 23 × 19 =", "437", ["442", "399", "460"], "10111 × 10011."],
["Main advantage of Booth's algorithm:", "Fewer additions and subtractions when the multiplier has long strings of 1s", ["It needs no shifting", "It works only for positive numbers", "It needs no registers"], "Strings are skipped."],
["What extra flip-flop does Booth's hardware add?", "Qn+1 appended to QR", ["E carry flip-flop", "IEN flip-flop", "Overflow flip-flop V"], "Lets it inspect two bits at once."],
["The product of two n-bit numbers needs at most:", "2n bits", ["n bits", "n + 1 bits", "n² bits"], "Stored in A and Q together."],
["Booth on multiplier 0110 (initial Qn+1 = 0). Arithmetic operations performed:", "One subtract and one add", ["Two adds", "Two subtracts", "No arithmetic"], "Pairs (LSB first): 00 shift, 10 sub, 11 shift, 01 add."],
["Worst case for Booth's algorithm is a multiplier with:", "Alternating 0s and 1s (e.g. 0101…)", ["All 0s", "All 1s", "A single 1"], "An add or subtract on every step."],
["Number of arithmetic-shift steps in Booth's algorithm for an n-bit multiplier:", "n", ["n/2", "2n", "log2 n"], "One shift per bit; SC counts down from n."]
]
}
]});
