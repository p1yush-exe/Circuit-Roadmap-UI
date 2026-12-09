// Unit 7 — Multiprocessors & Input-Output Organization
window.CAO = window.CAO || { units: [] };
CAO.units.push({
  id: "u7", num: 7, title: "Multiprocessors & I/O Organization",
  blurb: "Peripherals, I/O interface, sync/async transfer, programmed & interrupt I/O, DMA, IOP, inter-processor arbitration, communication & synchronization.",
  topics: [
/* ------------------------------------------------------------------ 7.1 */
{
id: "7.1", title: "Peripheral Devices & I/O Interface",
sheet: `
<p><b>Peripherals</b> are input devices (keyboard, mouse, light pen, touch screen, bar-code/OMR reader, digitizer), output devices (printer, plotter, CRT) and I/O storage (disk). They use ASCII, a 7-bit character code.</p>
<h4>Why an I/O interface is needed</h4>
<ul>
<li>Peripherals are <b>electromechanical</b>; the CPU and memory are <b>electronic</b>, so the signals differ.</li>
<li>Peripherals transfer data much <b>slower</b>, so synchronization is needed.</li>
<li>Data units differ: peripherals use bytes or blocks, the CPU uses words.</li>
<li>Each peripheral has its own operating mode.</li>
</ul>
<h4>Interface functions</h4>
<p>Decodes the <b>device address</b>, decodes <b>commands</b>, provides signals to the peripheral controller, and <b>synchronizes</b> the data flow.</p>
<p>I/O command types: <b>control, status, data output, data input</b>. Typical I/O instruction: <code>opcode | device address | function code</code>.</p>
<p>Interface registers: <b>data</b> (port A/B), <b>control</b> (sets the mode; a programmable interface is configured through it) and <b>status</b> (flags: ready, error). Mano's example uses CS, RS1, RS0 to pick one of 4 registers.</p>
<h4>Isolated vs memory-mapped I/O</h4>
<table>
<tr><th>Isolated I/O</th><th>Memory-mapped I/O</th></tr>
<tr><td>Separate I/O read/write control lines</td><td>One set of read/write lines</td></tr>
<tr><td>Separate address spaces</td><td>Shared address space → <b>less memory address range</b></td></tr>
<tr><td>Distinct <b>IN/OUT</b> instructions</td><td>Ordinary <b>memory-reference</b> instructions work on I/O registers (flexible)</td></tr>
</table>
<p>Buses: one common bus with separate control lines · one common bus with common control lines · or separate memory and I/O buses (IOP systems).</p>
`,
q: [
["Why is an I/O interface needed between the CPU and peripherals?", "To handle differences in signals, speed, data format and operating modes", ["To add more registers", "To replace the cache", "To run the operating system"], "Peripherals are electromechanical and slower."],
["Which is NOT a function of an I/O interface?", "Performing floating-point arithmetic", ["Decoding the device address", "Decoding commands", "Synchronizing data flow"], "That's the ALU's job."],
["Four types of I/O commands issued to an interface:", "Control, status, data output, data input", ["Fetch, decode, execute, store", "Read, write, refresh, reset", "Push, pop, call, return"], "Per Mano."],
["In isolated I/O:", "I/O and memory have separate address spaces and separate IN/OUT instructions", ["I/O registers share memory addresses", "No control lines are needed", "Only DMA is possible"], "Separate control lines."],
["In memory-mapped I/O:", "I/O registers sit in the memory address space and use memory-reference instructions", ["Separate IN/OUT instructions are needed", "I/O gets its own address bus", "Interrupts aren't allowed"], "Shared address space."],
["A disadvantage of memory-mapped I/O:", "It uses up part of the memory address range", ["It needs special I/O instructions", "It can't use interrupts", "It is slower than tape"], "Some addresses go to I/O."],
["An I/O interface typically contains which registers?", "Data, control and status", ["PC, IR and AC", "Tag, index and offset", "Base and limit"], "The status register holds the flags."],
["In a programmable interface, the CPU sets each port's mode by writing to the:", "Control register", ["Status register", "Program counter", "Data register"], "This changes the interface's behavior."],
["Typical fields of an I/O instruction:", "Opcode, device address and function code", ["Tag, index and word", "Segment, page and line", "Sign, exponent and mantissa"], "From the slides."],
["The status register in an interface is used to:", "Check device conditions such as ready or error", ["Store program instructions", "Hold the stack pointer", "Do arithmetic"], "The CPU reads the flags."],
["Which I/O scheme lets every memory instruction operate on device registers?", "Memory-mapped I/O", ["Isolated I/O", "Programmed I/O with IN/OUT only", "Channel I/O"], "No separate I/O instructions."],
["A light pen is a(n):", "Input device", ["Output device", "Storage device", "Processor"], "Screen input device."],
["A plotter is a(n):", "Output device", ["Input device", "Memory device", "Bus arbiter"], "Draws graphics."],
["Compared to the CPU, peripherals' data transfer rate is usually:", "Slower", ["Faster", "Identical", "Infinite"], "So synchronization is needed."],
["Standard character code used by most peripherals:", "ASCII (7-bit)", ["EBCDIC (4-bit)", "Gray code", "BCD (3-bit)"], "Plus an optional parity bit."],
["Mano's example interface uses RS1 and RS0 to:", "Select one of the 4 interface registers", ["Select the chip", "Reset the system", "Choose the clock"], "2 bits → 4 registers."],
["Unit of information for CPU/memory vs peripherals:", "Word for CPU/memory; byte or block for peripherals", ["Bit for both", "Page for the CPU; word for peripherals", "Block for both"], "From the slides."],
["Isolated I/O uses _____ control lines for I/O read/write.", "Separate", ["The same memory", "No", "Shared interrupt"], "IORD/IOWR vs MEMRD/MEMWR."],
["A touch screen is classified as a:", "Screen input device", ["Magnetic input device", "Output-only device", "Storage device"], "From the slides' list."],
["Systems with an IOP often use:", "Separate memory and I/O buses", ["No buses", "Only a memory bus", "Only an I/O bus"], "One of the three bus arrangements."]
]
},
/* ------------------------------------------------------------------ 7.2 */
{
id: "7.2", title: "Synchronous & Asynchronous Data Transfer",
sheet: `
<ul>
<li><b>Synchronous</b>: both units share a <b>common clock</b>, so transfers happen on clock pulses.</li>
<li><b>Asynchronous</b>: each unit has its own clock, so <b>control signals</b> mark when data is transferred.</li>
</ul>
<h4>Strobe control (one control line)</h4>
<ul>
<li>A strobe pulse says "data valid now". It can be <b>source-initiated</b> or <b>destination-initiated</b>.</li>
<li><b>Drawback</b>: the source can't tell whether the destination actually received the data, and vice versa.</li>
</ul>
<h4>Handshaking (two control lines)</h4>
<table>
<tr><th>Source-initiated</th><th>Destination-initiated</th></tr>
<tr><td>Source puts data on the bus and raises <b>data valid</b> → destination takes it and raises <b>data accepted</b> → source drops data valid → destination drops data accepted</td>
<td>Destination raises <b>ready for data</b> → source puts data and raises <b>data valid</b> → destination takes it and drops ready → source drops data valid</td></tr>
</table>
<ul><li>Each side confirms the other, which makes it reliable. A <b>timeout</b> detects a failed unit.</li></ul>
<h4>Asynchronous serial transfer</h4>
<ul>
<li>Idle line = <b>1</b>. <b>Start bit = 0</b>, then the data bits, then <b>stop bit(s) = 1</b>.</li>
<li>Done by a UART / asynchronous communication interface (transmitter and receiver shift registers).</li>
<li><b>Baud rate</b> = bits per second.</li>
</ul>
<div class="formula">10 chars/s, each 8 data + 1 start + 2 stop = 11 bits → <b>110 baud</b><br>
7-bit ASCII + parity + 1 start + 1 stop = 10 bits per character</div>
<ul><li><b>Synchronous serial</b>: no start/stop bits per character; sender and receiver share a clock and data flows continuously.</li></ul>
`,
q: [
["In synchronous data transfer, the units:", "Share a common clock", ["Use handshaking only", "Have independent clocks", "Need start/stop bits per character"], "Timed by clock pulses."],
["In asynchronous data transfer, the units:", "Have independent clocks and use control signals to time transfers", ["Share one clock", "Never use control lines", "Use only DMA"], "E.g. strobe or handshaking."],
["The strobe method uses how many control lines?", "1", ["2", "3", "0"], "A single strobe pulse."],
["Main drawback of the strobe method:", "The source can't know whether the destination received the data", ["It needs two clocks", "It is too slow for keyboards", "It can only be destination-initiated"], "Fixed by handshaking."],
["Handshaking uses how many control lines?", "2", ["1", "4", "0"], "One in each direction."],
["In source-initiated handshaking, the signal from the source is _____ and the reply is _____.", "Data valid; data accepted", ["Ready for data; data valid", "Data accepted; data valid", "Request; grant"], "Source starts."],
["In destination-initiated handshaking, the first signal is:", "Ready for data (from the destination)", ["Data valid (from the source)", "Data accepted", "Bus grant"], "Destination starts."],
["How does handshaking detect a failed unit?", "With a timeout when a reply doesn't arrive in time", ["With parity bits", "With the cache", "With the page table"], "Timeout mechanism."],
["In asynchronous serial transmission, the start bit is:", "0", ["1", "Either", "Not used"], "Idle line is 1."],
["Stop bit(s) in asynchronous serial transmission are:", "1", ["0", "Alternating", "Absent"], "The line returns to idle (1)."],
["When no data is being sent on an asynchronous serial line, it sits at:", "1", ["0", "High impedance", "Toggling"], "The mark state."],
["10 characters per second, each with 8 bits + 1 start + 2 stop. Baud rate:", "110", ["80", "100", "88"], "11 bits × 10."],
["Baud rate means:", "Bits transmitted per second", ["Bytes per minute", "Characters per second", "Clock cycles per instruction"], "Serial line speed."],
["Asynchronous serial communication is done by a:", "UART / asynchronous communication interface", ["DMA controller", "Cache controller", "TLB"], "Shift registers inside."],
["How does synchronous serial transfer differ from asynchronous?", "No start/stop bits per character; a shared clock is used", ["It uses more control lines", "It is always slower", "It can't send blocks"], "Continuous stream."],
["The strobe pulse can be started by:", "Either the source or the destination", ["Only the source", "Only the destination", "Only the CPU clock"], "Both forms exist."],
["Bits sent per character for 7-bit ASCII + parity + 1 start + 1 stop:", "10", ["8", "9", "11"], "7 + 1 + 1 + 1."],
["In handshaking, the 'data valid' signal comes from the:", "Source unit", ["Destination unit", "Bus arbiter", "Clock generator"], "It says data is on the bus."],
["In handshaking, the 'data accepted' signal comes from the:", "Destination unit", ["Source unit", "CPU always", "DMA controller"], "It confirms receipt."],
["Main advantage of handshaking over strobe:", "Each side confirms the other, so the transfer is reliable", ["It needs fewer wires", "It needs no clock in either unit", "It is always faster"], "Two-wire acknowledgement."]
]
},
/* ------------------------------------------------------------------ 7.3 */
{
id: "7.3", title: "Modes of Transfer: Programmed I/O (Program Control)",
sheet: `
<p>Three ways to move data between the CPU/memory and peripherals:</p>
<ol><li><b>Programmed I/O</b> (program-controlled)</li><li><b>Interrupt-initiated I/O</b></li><li><b>Direct Memory Access (DMA)</b></li></ol>
<h4>Programmed I/O</h4>
<ul>
<li>Every transfer is started by an <b>I/O instruction in the program</b>, and data passes <b>through the CPU</b> (device → CPU register → memory).</li>
<li>The CPU <b>keeps checking (polling)</b> the interface's status flag in a loop: <b>busy waiting</b>.</li>
<li>The interface sets the <b>flag</b> when data is ready, and reading the data clears it.</li>
</ul>
<div class="formula">Loop: read status → flag = 1? → no: loop · yes: read data → store in memory → more? → loop</div>
<ul>
<li><b>Drawback</b>: wastes CPU time, because the CPU is much faster than the device. Example: a CPU doing 1 instruction/µs with a device sending 100 chars/s has 10,000 µs between characters.</li>
<li>Suits simple or slow systems where the CPU has nothing else to do.</li>
<li>CPU involvement: programmed I/O &gt; interrupt I/O &gt; DMA. Throughput: DMA is highest.</li>
</ul>
<div class="formula">Polling overhead = (polls/s × cycles/poll) / clock rate<br>e.g. 100 polls/s × 400 cycles / 50 MHz = 0.08%</div>
`,
q: [
["The three modes of data transfer between the CPU and I/O are:", "Programmed I/O, interrupt-initiated I/O and DMA", ["Strobe, handshake and clock", "Cache, TLB and paging", "Serial, parallel and USB"], "Per Mano and the slides."],
["In programmed I/O, the CPU:", "Keeps checking the device status flag in a loop", ["Is interrupted when the device is ready", "Lets a DMA controller transfer the data", "Hands control to an IOP"], "Polling / busy waiting."],
["Main disadvantage of programmed I/O:", "Wastes CPU time while waiting for the slow device", ["Needs complex hardware", "Can't transfer data", "Needs DMA"], "Busy-wait loop."],
["In programmed I/O, the device's readiness is shown by:", "A flag bit in the interface's status register", ["An interrupt vector", "A bus grant signal", "A page fault"], "The CPU tests the flag."],
["In programmed I/O, data moves from the device to memory:", "Through the CPU (device → CPU register → memory)", ["Directly to memory without the CPU", "Through the cache only", "Through the IOP"], "The CPU executes the moves."],
["Which mode involves the CPU the most?", "Programmed I/O", ["Interrupt-initiated I/O", "DMA", "IOP"], "The CPU does everything."],
["Which mode gives the highest throughput for bulk transfers?", "DMA", ["Programmed I/O", "Polling-based I/O", "Interrupt-driven I/O"], "From the slides."],
["CPU at 1 instruction/µs, device at 100 chars/s. Time between characters:", "10,000 µs", ["100 µs", "1,000 µs", "1 µs"], "1/100 s = 10 ms."],
["Each data transfer in programmed I/O is started by:", "An I/O instruction in the program", ["The DMA controller", "An external interrupt", "The IOP channel program"], "Program-controlled."],
["Polling means:", "The CPU repeatedly checks device status", ["The device interrupts the CPU", "Memory is refreshed", "The bus is arbitrated by time slices"], "Software status checks."],
["Programmed I/O is most suitable when:", "The system is simple and the CPU has nothing else to do", ["Transferring large blocks from disk", "Many fast devices are present", "A real-time OS is running"], "Low-cost systems."],
["Interrupt-initiated I/O improves on programmed I/O by:", "Removing the need for the CPU to keep polling", ["Moving data without the CPU", "Using a separate processor", "Removing all interrupts"], "The interface signals readiness."],
["In programmed I/O, the status flag is usually cleared when:", "The CPU reads the data from the interface", ["The device is turned off", "A page fault occurs", "The cache is flushed"], "Ready for the next item."],
["Polling 100 times/s, 400 cycles per poll, CPU at 50 MHz. Fraction of CPU time spent polling:", "0.08%", ["0.8%", "8%", "0.008%"], "40,000 / 50,000,000."],
["In an isolated-I/O system, programmed I/O uses:", "IN and OUT instructions", ["Only LOAD and STORE", "Only DMA commands", "PUSH and POP"], "Separate I/O instructions."],
["Waiting in a loop for a device to become ready is called:", "Busy waiting", ["Cycle stealing", "Burst mode", "Daisy chaining"], "Wasted cycles."],
["Order of CPU involvement from most to least:", "Programmed I/O > Interrupt I/O > DMA", ["DMA > Interrupt I/O > Programmed I/O", "Interrupt I/O > DMA > Programmed I/O", "All equal"], "DMA frees the CPU most."],
["Software polling can also be used to:", "Find which device raised an interrupt", ["Refresh DRAM", "Translate virtual addresses", "Arbitrate memory banks"], "Polling priority."],
["Programmed I/O transfers data in units of:", "One word/byte per I/O instruction", ["Whole blocks per instruction", "Pages", "Segments"], "Item by item."],
["Which statement about programmed I/O is TRUE?", "The CPU stays in a program loop until the I/O unit shows it is ready", ["It needs a DMA controller", "The device writes directly to memory", "It uses cycle stealing"], "Mano's description."]
]
},
/* ------------------------------------------------------------------ 7.4 */
{
id: "7.4", title: "Interrupt-Initiated I/O & Priority Interrupt",
sheet: `
<p>The <b>interface</b> watches the device. When the device is ready, it sends an <b>interrupt request</b>. The CPU finishes its current instruction, branches to the <b>service routine</b>, transfers the data, and returns. No polling is needed.</p>
<ul>
<li><b>Vectored</b>: the device supplies the ISR address (vector address, VAD). <b>Non-vectored</b>: a fixed ISR location.</li>
</ul>
<h4>Priority interrupt: which request is served first?</h4>
<table>
<tr><th>Method</th><th>How</th><th>Notes</th></tr>
<tr><td><b>Polling</b> (software)</td><td>Common ISR tests devices in priority order</td><td>Flexible but <b>slow</b> with many devices</td></tr>
<tr><td><b>Daisy chain</b> (serial hardware)</td><td>Devices chained by <b>PI → PO</b>; the device nearest the CPU has the <b>highest priority</b></td><td>Simple; low-priority devices can starve; delay grows with chain length</td></tr>
<tr><td><b>Parallel priority</b></td><td>Interrupt register + <b>mask register</b> + <b>priority encoder</b> → VAD</td><td>Fast; masks can be set by software</td></tr>
</table>
<h4>Daisy-chain rules</h4>
<ul>
<li>PI = 0 → PO = 0 (blocked).</li>
<li>PI = 1 and the device is not requesting → PO = 1 (passes the acknowledge on).</li>
<li>PI = 1 and the device is requesting → PO = 0, and the device puts its <b>VAD</b> on the bus.</li>
</ul>
<h4>Parallel priority hardware</h4>
<ul>
<li>Priority encoder (4 inputs, I<sub>0</sub> highest) → outputs x, y + <b>IST</b> (interrupt status). VAD = fixed bits + xy.</li>
<li><b>IEN</b> flip-flop enables or disables interrupts. Interrupt request = IST · IEN.</li>
</ul>
<div class="formula">Interrupt cycle: SP←SP−1, M[SP]←PC, INTACK←1, PC←VAD, IEN←0</div>
`,
q: [
["In interrupt-initiated I/O, who watches the I/O device?", "The I/O interface", ["The CPU, in a polling loop", "The DMA controller", "The memory controller"], "It raises an interrupt when ready."],
["In a vectored interrupt, the ISR address is:", "Supplied by the interrupting device", ["Always a fixed location", "Found by polling", "Stored in the cache"], "Vector address (VAD)."],
["In a non-vectored interrupt, the ISR address is:", "A fixed memory location", ["Supplied by the device", "Random", "In the TLB"], "Single entry point."],
["In a daisy-chain priority system, the highest-priority device is:", "The one closest to the CPU", ["The one farthest from the CPU", "The one with the lowest address", "Chosen randomly"], "It gets the acknowledge first."],
["Daisy chain: a device with PI = 1 that is NOT requesting sets:", "PO = 1 (passes the acknowledge on)", ["PO = 0", "VAD on the bus", "IEN = 0"], "Gives the next device a chance."],
["Daisy chain: a device with PI = 1 that IS requesting:", "Sets PO = 0 and places its VAD on the bus", ["Sets PO = 1", "Ignores the acknowledge", "Resets the CPU"], "Blocks lower-priority devices."],
["Daisy chain: if PI = 0, then:", "PO = 0", ["PO = 1", "The device places its VAD", "The device resets"], "A higher-priority device took the acknowledge."],
["The mask register in parallel priority interrupt is used to:", "Enable or disable individual interrupt sources", ["Store the vector address", "Count interrupts", "Hold the PC"], "Programmable masking."],
["In parallel priority interrupt, the vector address is produced by a:", "Priority encoder", ["Decoder", "Multiplexer", "Counter"], "It encodes the highest-priority active request."],
["The IEN flip-flop:", "Enables or disables interrupts in the CPU", ["Indicates that an interrupt is pending", "Holds the ISR address", "Selects the I/O port"], "Interrupt enable."],
["IST in the priority encoder indicates:", "That at least one unmasked interrupt is pending", ["That the stack is full", "That DMA is active", "Instruction status"], "Interrupt status."],
["Correct interrupt cycle micro-operations (Mano):", "SP←SP−1, M[SP]←PC, INTACK←1, PC←VAD, IEN←0", ["PC←0, SP←SP+1, IEN←1", "M[SP]←VAD, PC←SP", "INTACK←0, PC←PC+1"], "Save PC, acknowledge, jump, disable."],
["Disadvantage of software polling for priority:", "Slow when there are many devices", ["Needs a priority encoder", "Can't change priority", "Needs DMA"], "Each device is tested in order."],
["Disadvantage of the daisy chain:", "Fixed priority; low-priority devices may starve", ["Needs a large encoder", "Very expensive", "Can't use vector addresses"], "Serial hardware priority."],
["Parallel priority encoder with I0 highest. Inputs I0=0, I1=1, I2=1, I3=0. Which request is served?", "I1", ["I2", "I0", "I3"], "The highest active input wins."],
["Interrupt-initiated I/O is better than programmed I/O because:", "The CPU does useful work until the device is ready", ["The device writes directly to memory", "It needs no service routine", "It is always faster than DMA"], "No busy waiting."],
["The signal the CPU sends to acknowledge an interrupt is:", "INTACK", ["BR", "BG", "RS"], "Interrupt acknowledge."],
["Before branching to the ISR, the CPU:", "Finishes the current instruction and saves the return address", ["Clears memory", "Flushes the TLB", "Resets all devices"], "Clean context switch."],
["The hardware priority method that connects devices serially is:", "Daisy chaining", ["Parallel priority", "Polling", "Time slicing"], "Serial priority."],
["Interrupt request reaching the CPU in Mano's parallel scheme =", "IST AND IEN", ["IST OR IEN", "IEN only", "NOT IST"], "Both must be 1."]
]
},
/* ------------------------------------------------------------------ 7.5 */
{
id: "7.5", title: "Direct Memory Access (DMA)",
sheet: `
<p>The <b>DMA controller</b> moves blocks of data <b>directly between a device and memory</b> without the CPU. Used for fast devices such as disk, drum and tape. The CPU only sets it up and gets an interrupt at the end.</p>
<h4>Bus signals</h4>
<ul>
<li>DMA → CPU: <b>BR</b> (bus request). The CPU finishes its current bus cycle, puts its buses in <b>high-impedance</b> state, and answers with <b>BG</b> (bus grant).</li>
<li>The DMA controller then drives the address bus and the RD/WR lines.</li>
</ul>
<h4>DMA controller registers</h4>
<p><b>Address register (AR)</b> · <b>Word count register (WCR)</b> · <b>Control register (CR)</b> · plus data register. Selected by DS (DMA select) and RS (register select).</p>
<h4>Starting DMA</h4>
<ol><li>CPU loads the start <b>address</b> into AR</li><li>loads the <b>word count</b></li><li>sets the direction (read/write) in CR</li><li>issues <b>GO</b></li></ol>
<p>For each word: <code>AR ← AR + 1, WC ← WC − 1</code>. When <b>WC = 0</b>, the controller <b>interrupts</b> the CPU to report completion (one interrupt per block).</p>
<h4>Transfer modes</h4>
<table>
<tr><th>Burst</th><th>Cycle stealing</th><th>Transparent</th></tr>
<tr><td>The whole block goes in one continuous sequence; the CPU is locked out</td><td>One word at a time; DMA <b>steals</b> memory cycles and the CPU idles during those cycles only</td><td>DMA only when the CPU isn't using the bus</td></tr>
</table>
<p>When the CPU and DMA conflict over memory, <b>DMA gets priority</b>. Write-through cache keeps the memory that DMA sees up to date.</p>
<h4>Slides' numerical (cycle stealing)</h4>
<div class="formula">3000 rpm = 50 rps · track = 512 KB → 512 KB × 50 per second<br>
1 byte ≈ 39.06 ns → 4-byte word ≈ 156 ns<br>
CPU blocked = 40/156 ≈ <b>25%</b></div>
<div class="formula">Device 1 MB/s, 4-byte words, 100 ns memory cycle → 250K steals × 100 ns = 25 ms/s = <b>2.5%</b></div>
`,
q: [
["DMA transfers data:", "Directly between an I/O device and memory without the CPU", ["Through CPU registers", "Only between registers", "Only into the cache"], "This frees the CPU."],
["The signal a DMA controller sends to request the buses:", "BR (Bus Request)", ["BG (Bus Grant)", "INTACK", "RS"], "The CPU replies with BG."],
["On receiving BR, the CPU:", "Finishes the current bus cycle, puts its buses in high impedance and asserts BG", ["Halts permanently", "Ignores it until the program ends", "Starts polling"], "Gives up the bus."],
["Main registers of a DMA controller:", "Address register, word count register and control register", ["PC, IR and AC", "Base and limit", "Tag and index"], "AR, WCR, CR."],
["To start DMA, the CPU sends:", "Start address, word count, direction (read/write) and a GO command", ["Only the device number", "The full data block", "The page table"], "Initialization."],
["After each word transferred by DMA:", "Address register is incremented and word count is decremented", ["Both are incremented", "Both are cleared", "The CPU is interrupted"], "AR+1, WC−1."],
["The DMA controller interrupts the CPU when:", "The word count reaches zero (transfer finished)", ["Every word is transferred", "The block starts", "Never"], "One interrupt per block."],
["In burst mode DMA:", "The whole block is transferred in one continuous sequence", ["One word is transferred per stolen cycle", "The CPU transfers the data", "Only one byte is ever sent"], "The CPU waits for the whole block."],
["In cycle-stealing DMA:", "The DMA controller takes one memory cycle at a time from the CPU", ["The CPU is locked out for the whole block", "The CPU does the transfer", "No memory access happens"], "Interleaved with the CPU."],
["When the CPU and DMA both want memory, priority goes to:", "The DMA controller", ["The CPU", "Whichever is slower", "The cache"], "Per the slides."],
["Disk: 3000 rpm, 512 KB per track, 4-byte words, 40 ns memory cycle, cycle stealing. Maximum % of time the CPU is blocked:", "≈25%", ["≈10%", "≈50%", "≈2.5%"], "40 ns per 156 ns word."],
["Which mode moves bulk data from hard disk to memory with the highest throughput?", "DMA-based I/O", ["Interrupt-driven I/O", "Polling-based I/O", "Programmed I/O"], "From the DMA numericals doc."],
["Which cache write policy is desirable when DMA is used?", "Write-through", ["Write-back", "No-write", "Write-allocate only"], "Memory stays current for DMA."],
["During stolen cycles, the CPU:", "Stays idle for those memory cycles", ["Keeps accessing memory", "Is reset", "Takes over the DMA"], "It can't use the bus."],
["Transparent DMA transfers data:", "Only when the CPU isn't using the system bus", ["By halting the CPU", "Only in burst mode", "Through the CPU registers"], "No slowdown for the CPU."],
["Device at 1 MB/s, 4-byte words, 100 ns memory cycle, cycle stealing. Fraction of memory cycles stolen:", "2.5%", ["25%", "0.25%", "10%"], "250,000 × 100 ns = 25 ms per second."],
["Interrupts needed to transfer a 1000-word block by DMA:", "1", ["1000", "500", "0"], "Only at completion."],
["Burst mode compared with cycle stealing:", "Burst finishes the transfer sooner but blocks the CPU longer", ["Burst never blocks the CPU", "Cycle stealing is always faster", "They are identical"], "Trade-off."],
["DMA is mainly used with:", "High-speed devices such as disks and tapes", ["Keyboards only", "Mouse input", "Single-character terminals"], "Large blocks."],
["DMA controller register-select inputs in Mano's diagram are:", "DS (DMA select) and RS (register select)", ["BR and BG", "PI and PO", "RD and IEN"], "The CPU uses them to load the registers."]
]
},
/* ------------------------------------------------------------------ 7.6 */
{
id: "7.6", title: "Input-Output Processor (IOP)",
sheet: `
<p>An <b>IOP</b> is a processor with direct memory access that <b>fetches and runs its own instructions</b> (I/O programs) to handle I/O tasks. It takes I/O work off the CPU completely. In IBM machines it is called a <b>channel</b>.</p>
<ul>
<li>The CPU starts the IOP; the IOP then runs on its own and reports by <b>interrupt</b> when done.</li>
<li>IOP instructions are called <b>commands</b>. They are kept in <b>main memory</b> as an I/O program (channel program).</li>
<li>The IOP reaches memory by <b>cycle stealing (DMA)</b>. It sits between the memory bus and the I/O bus.</li>
<li>It also does <b>data formatting, code conversion</b> and <b>error checking</b>, which plain DMA can't do.</li>
</ul>
<h4>CPU–IOP communication (Mano)</h4>
<ol>
<li>CPU sends <b>Test I/O</b> to check the path.</li>
<li>IOP replies by putting a <b>status word</b> in memory.</li>
<li>CPU checks the status. If OK, it sends <b>Start I/O</b> with the address of the I/O program.</li>
<li>IOP runs the I/O program and transfers the data.</li>
<li>When finished, the IOP <b>interrupts</b> the CPU.</li>
<li>CPU reads the final status word.</li>
</ol>
<h4>IBM 370 channels</h4>
<table>
<tr><td><b>Multiplexer</b></td><td>Many slow devices at once, interleaved byte by byte</td></tr>
<tr><td><b>Selector</b></td><td>One high-speed device at a time</td></tr>
<tr><td><b>Block-multiplexer</b></td><td>Combines both: interleaves blocks</td></tr>
</table>
<p>Example: Intel 8089 IOP. A <b>data communication processor</b> is an IOP for communication networks.</p>
`,
q: [
["An I/O processor (IOP):", "Fetches and runs its own instructions to handle I/O", ["Is just a buffer register", "Is part of the ALU", "Only refreshes DRAM"], "A processor with DMA capability."],
["IBM's name for an IOP:", "Channel", ["Bus", "Port", "Socket"], "IBM 370 channels."],
["IOP instructions are called:", "Commands", ["Micro-operations", "Opcodes", "Interrupts"], "Kept in main memory."],
["The IOP's I/O program (commands) is stored in:", "Main memory", ["IOP ROM only", "The CPU cache", "Disk only"], "The CPU tells the IOP where."],
["How does the IOP access memory?", "Through DMA (cycle stealing)", ["Through the CPU registers", "Through interrupts only", "It can't access memory"], "Direct memory access."],
["An IOP differs from a simple DMA controller because it:", "Can run programs and do formatting, code conversion and error checking", ["Can't access memory", "Is slower than programmed I/O", "Needs the CPU for every word"], "More intelligent."],
["The first step in CPU–IOP communication is:", "CPU sends a Test I/O instruction", ["IOP interrupts the CPU", "CPU sends Start I/O", "IOP transfers data"], "Checks the path."],
["In reply to Test I/O, the IOP:", "Puts a status word in memory", ["Starts the transfer immediately", "Resets the CPU", "Sends a bus grant"], "The CPU then checks it."],
["The CPU starts the IOP's program with:", "Start I/O, giving the address of the I/O program", ["Halt", "Bus request", "Interrupt acknowledge"], "Then the IOP works on its own."],
["When the IOP finishes, it informs the CPU by:", "An interrupt", ["Polling the CPU", "Writing to the PC", "Stopping the clock"], "The CPU then reads the status."],
["A selector channel:", "Serves one high-speed device at a time", ["Serves many slow devices at once", "Has no memory access", "Is a type of cache"], "Dedicated to one device."],
["A multiplexer channel:", "Serves many slow devices at once by interleaving", ["Serves one high-speed device", "Replaces the CPU", "Only handles interrupts"], "Byte interleaving."],
["A block-multiplexer channel:", "Combines selector and multiplexer features by interleaving blocks", ["Handles only keyboards", "Has no buffer", "Is a type of ROM"], "Hybrid."],
["With an IOP, the CPU's role in I/O is mainly to:", "Start the operation and check the final status", ["Transfer each word", "Poll the device constantly", "Generate all control signals"], "The CPU is freed."],
["Where does the IOP sit in Mano's organization?", "Between the memory bus and the I/O bus", ["Inside the ALU", "Between the cache and the CPU", "Inside main memory"], "It links peripherals to memory."],
["An example of an IOP chip:", "Intel 8089", ["Intel 8085", "Intel 8254", "Intel 8259"], "8089 I/O processor."],
["An IOP designed to handle communication lines and networks is a:", "Data communication processor", ["Math coprocessor", "Graphics card", "Cache controller"], "Mano's term."],
["Which task can an IOP do that plain DMA can't?", "Code conversion and data formatting", ["Moving data to memory", "Requesting the bus", "Incrementing an address"], "IOP is programmable."],
["Who executes the I/O program (channel program)?", "The IOP", ["The CPU", "The memory controller", "The device itself"], "The IOP fetches its commands."],
["Main benefit of an IOP:", "The CPU is almost entirely relieved of I/O work", ["Faster cache hits", "Smaller memory", "No interrupts are needed"], "Parallel I/O processing."]
]
},
/* ------------------------------------------------------------------ 7.7 */
{
id: "7.7", title: "Inter-Processor Arbitration",
sheet: `
<p>In a multiprocessor, several processors share the <b>system bus</b>. <b>Arbitration</b> decides who gets the bus when more than one asks. Each processor has a <b>bus arbiter</b> (bus controller).</p>
<p>The system bus has data, address and control lines (e.g. <b>IEEE 796 Multibus</b>, 86 lines). Its arbitration lines include <b>BREQ</b> (bus request), <b>CBRQ</b> (common bus request), <b>BUSY</b>, BPRN/BPRO (priority in/out) and the bus clock.</p>
<h4>Static priority</h4>
<table>
<tr><th>Serial (daisy chain)</th><th>Parallel</th></tr>
<tr><td>Arbiters chained by <b>PI → PO</b>; the first arbiter (PI = 1) has the <b>highest</b> priority. The <b>bus busy</b> line shows the bus is in use.<br>Simple, but there is propagation delay and priority is fixed.</td>
<td>Each arbiter sends a request to a <b>priority encoder</b>. The encoder's output goes to a <b>decoder</b> that sends an acknowledge to the winner.<br>4 arbiters → <b>4×2 encoder + 2×4 decoder</b>. Faster.</td></tr>
</table>
<h4>Dynamic priority (fairer)</h4>
<ul>
<li><b>Time slice</b>: each processor gets a fixed time slot in round-robin order.</li>
<li><b>Polling</b>: the controller cycles through addresses on the poll lines.</li>
<li><b>LRU</b>: highest priority goes to the unit that hasn't used the bus for the longest time.</li>
<li><b>FIFO</b>: requests are served in the order they arrive (queue).</li>
<li><b>Rotating daisy chain</b>: the last PO connects back to the first PI. The unit that just used the bus becomes the lowest priority.</li>
</ul>
`,
q: [
["Main purpose of inter-processor arbitration:", "Decide which processor gets the shared system bus", ["Translate virtual addresses", "Refresh DRAM", "Schedule disk tracks"], "Solves bus contention."],
["In serial (daisy-chain) bus arbitration, the highest priority is:", "The first arbiter in the chain (PI tied to 1)", ["The last arbiter", "Chosen at random", "The slowest processor"], "Position decides priority."],
["Main disadvantage of serial arbitration:", "Propagation delay through the chain and fixed priority", ["Needs a large encoder", "Very expensive", "Can't support more than 2 processors"], "Slower with long chains."],
["Parallel arbitration with 4 arbiters uses:", "A 4×2 priority encoder and a 2×4 decoder", ["A 2×4 encoder and a 4×2 decoder", "Only a multiplexer", "A daisy chain"], "Encoder chooses, decoder acknowledges."],
["Which is a dynamic priority algorithm?", "Least Recently Used (LRU)", ["Fixed daisy chain", "Static parallel encoder", "Hard-wired priority"], "Priority changes over time."],
["Time-slice arbitration:", "Gives each processor a fixed time slot in round-robin order", ["Always gives the bus to processor 0", "Uses page faults", "Uses only interrupts"], "Equal time sharing."],
["In polling-based bus arbitration:", "The bus controller cycles through processor addresses on poll lines", ["Each processor interrupts the others", "The OS assigns priority at compile time", "A daisy chain passes the token"], "Address sequencing."],
["The LRU arbitration algorithm gives the highest priority to:", "The unit that hasn't used the bus for the longest time", ["The unit that used it most recently", "The unit with the smallest ID", "The fastest unit"], "Fair access."],
["The FIFO arbitration algorithm:", "Serves requests in the order they arrive", ["Serves the last request first", "Serves randomly", "Serves the highest ID first"], "Queue based."],
["In a rotating daisy chain:", "The last PO connects to the first PI, and priority rotates after each use", ["Priority never changes", "There are no PI/PO lines", "Only two processors are allowed"], "Dynamic serial scheme."],
["The 'bus busy' line in serial arbitration shows:", "The bus is currently being used by some processor", ["The bus is broken", "Memory is full", "An interrupt is pending"], "Others must wait."],
["Each processor in a multiprocessor system has a(n):", "Bus arbiter (bus controller)", ["Separate main memory", "DMA channel only", "Cache-only memory"], "It takes part in arbitration."],
["A standard multiprocessor system bus mentioned in Mano:", "IEEE 796 Multibus", ["USB 1.0", "SATA", "PCIe x16"], "86 signal lines."],
["Main advantage of dynamic priority over static priority:", "Fairer access; lower-priority units aren't starved", ["Simpler hardware", "No arbitration logic needed", "Always faster"], "Priority adapts."],
["Multibus arbitration signals include:", "BREQ, CBRQ, BUSY, BPRN, BPRO", ["RAS, CAS, WE", "IRQ, NMI, INTA", "TAG, INDEX, WORD"], "Bus request and priority lines."],
["Static arbitration methods include:", "Serial (daisy chain) and parallel", ["LRU and FIFO", "Time slice and polling", "Rotating daisy chain and LRU"], "Fixed priority."],
["In parallel arbitration, the decoder's outputs serve as:", "Acknowledge (priority-in) signals to the winning arbiter", ["Data lines", "Address lines", "Clock lines"], "Only the winner gets one."],
["When does arbitration actually matter?", "When several processors request the shared bus at the same time", ["When only one processor exists", "During cache hits", "When the bus is idle"], "Contention."],
["Which arbitration scheme behaves like round-robin over the requesting units?", "Rotating daisy chain", ["Fixed serial daisy chain", "Static parallel priority", "Hardwired priority"], "The user of the bus moves to the end."],
["In serial arbitration, a processor wanting the bus with PI = 1:", "Sets PO = 0 and takes the bus when it isn't busy", ["Sets PO = 1", "Waits forever", "Resets the chain"], "Blocks lower-priority units."]
]
},
/* ------------------------------------------------------------------ 7.8 */
{
id: "7.8", title: "Inter-Processor Communication & Synchronization",
sheet: `
<h4>Multiprocessor types</h4>
<ul>
<li><b>Tightly coupled</b>: <b>shared memory</b>, processors communicate through common memory.</li>
<li><b>Loosely coupled</b>: <b>distributed memory</b>, each processor has local memory and communicates by <b>message passing</b> over channels or a network.</li>
<li>Interconnection structures: time-shared common bus · multiport memory · crossbar switch · multistage switching network · hypercube.</li>
</ul>
<h4>Inter-processor communication</h4>
<ul>
<li>Shared memory holds a common <b>mailbox</b> (message area).</li>
<li>The receiver can <b>poll</b> the mailbox (wastes time) or be told by an <b>inter-processor interrupt</b> (better).</li>
<li>OS organizations: <b>master-slave</b> (one processor runs the OS), <b>separate OS</b> per processor, <b>distributed OS</b>.</li>
</ul>
<h4>Synchronization</h4>
<ul>
<li><b>Mutual exclusion</b>: only one processor at a time may use a shared resource.</li>
<li><b>Critical section</b>: a program sequence that, once started, must finish before another processor touches the same shared data.</li>
<li><b>Semaphore</b>: a binary variable guarding the critical section. Mano's convention: <b>1 = in use</b>, 0 = available.</li>
<li><b>Test-and-set (TSL)</b> is <b>indivisible (atomic)</b>: <code>R ← M[SEM], M[SEM] ← 1</code>. If R was 0, the processor enters; otherwise it retries.</li>
<li>The <b>LOCK</b> signal (hardware) stops other processors from using memory during the read-modify-write.</li>
<li>Releasing: <code>M[SEM] ← 0</code> when leaving the critical section.</li>
</ul>
`,
q: [
["Tightly coupled multiprocessors communicate mainly through:", "Shared common memory", ["Message passing only", "Magnetic tape", "Serial modems"], "Shared-memory systems."],
["Loosely coupled multiprocessors communicate mainly through:", "Message passing over communication channels or a network", ["Shared memory", "Registers", "The cache"], "Distributed memory."],
["Mutual exclusion means:", "Only one processor at a time may access a shared resource", ["All processors access the resource together", "The resource is duplicated", "Interrupts are disabled forever"], "Protects shared data."],
["A critical section is:", "A program sequence that must finish before another processor accesses the same shared data", ["The first instruction of the OS", "A region of ROM", "A cache set"], "Needs mutual exclusion."],
["A semaphore is:", "A binary variable that controls access to a critical section", ["A type of cache", "An interrupt vector", "A bus line"], "Software flag in memory."],
["In Mano's convention, semaphore = 1 means:", "A processor is in the critical section (resource in use)", ["The resource is free", "The system has halted", "An interrupt is pending"], "0 = available."],
["Test-and-set (TSL) must be:", "Indivisible (atomic)", ["Interruptible at any point", "Run by the IOP", "Split across two bus cycles that others can use"], "Otherwise two processors could both enter."],
["The test-and-set operation on a semaphore does:", "R ← M[SEM], M[SEM] ← 1", ["M[SEM] ← 0, R ← 1", "R ← 0", "M[SEM] ← R + 1"], "Read the old value, set to 1."],
["After test-and-set, if R = 0 the processor:", "Enters the critical section", ["Waits and retries", "Resets the semaphore to 1", "Halts"], "The resource was free."],
["How is test-and-set kept indivisible in hardware?", "A LOCK signal blocks other processors from memory during the operation", ["Turning off the cache", "Using a FIFO queue", "Running it twice"], "Hardware lock."],
["When leaving the critical section, a processor:", "Clears the semaphore to 0", ["Sets the semaphore to 1", "Interrupts all other processors", "Flushes main memory"], "Releases the resource."],
["A mailbox in a shared-memory multiprocessor is:", "A common memory area for exchanging messages", ["A DMA register", "A page table", "An I/O port"], "Communication area."],
["A better alternative to polling a mailbox:", "An inter-processor interrupt", ["Busy waiting", "Cycle stealing", "Burst DMA"], "Signals the receiver directly."],
["In a master-slave OS organization:", "One master processor runs the OS and the others are slaves", ["Every processor runs its own copy of the OS", "The OS is spread across all processors", "No OS is used"], "Centralized control."],
["Which interconnection structure lets every processor reach every memory module at once through switches?", "Crossbar switch", ["Time-shared common bus", "Daisy chain", "Single serial line"], "Non-blocking."],
["A time-shared common bus has the drawback that:", "Only one processor can communicate at a time", ["It is the most expensive structure", "It needs no arbitration", "It allows unlimited parallel transfers"], "Bus contention."],
["The main problem synchronization solves in multiprocessors:", "Keeping shared data correct when several processors access it", ["Making the clock faster", "Reducing cache size", "Handling page faults"], "Data consistency."],
["Multiport memory means:", "A memory module with separate ports for each processor bus", ["A memory with one port", "A cache line", "A tape drive"], "Interconnection structure."],
["In a distributed OS organization:", "OS routines are spread among the processors and can run on any of them", ["Only one processor runs the OS", "There is no OS", "The OS runs on the IOP"], "Floating OS."],
["With a semaphore = 1 found by TSL, the processor should:", "Wait (spin) and retry later", ["Enter the critical section", "Clear the semaphore", "Reboot"], "Someone else holds it."]
]
}
]});
