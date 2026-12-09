// Unit 6 — Memory Unit
window.CAO = window.CAO || { units: [] };
CAO.units.push({
  id: "u6", num: 6, title: "Memory Unit",
  blurb: "Hierarchy, main memory, cache & mapping (direct, set-associative), associative memory, interleaving, virtual memory, memory management.",
  topics: [
/* ------------------------------------------------------------------ 6.1 */
{
id: "6.1", title: "Memory Hierarchy & Processor vs Memory Speed",
sheet: `
<p>Goal of the hierarchy: <b>highest possible access speed at the lowest total cost</b>.</p>
<div class="formula">Registers → Cache (SRAM) → Main memory (DRAM) → Magnetic disk → Magnetic tape<br>
Moving down: capacity ↑ · cost/bit ↓ · access time ↑ · access frequency ↓</div>
<table>
<tr><th>Level</th><th>Notes</th></tr>
<tr><td>Registers</td><td>Inside the CPU; fastest</td></tr>
<tr><td>Cache</td><td>Small, fast SRAM between CPU and main memory; holds frequently used data; <b>managed by hardware</b></td></tr>
<tr><td>Main / primary</td><td>DRAM (+ ROM). The CPU accesses it <b>directly</b>. Volatile. Programs must be here to run.</td></tr>
<tr><td>Auxiliary / secondary</td><td>Disk, tape: non-volatile, big, slow. The <b>CPU can't access it directly</b>; data comes in through the IOP/DMA.</td></tr>
</table>
<h4>Processor vs memory speed gap</h4>
<ul>
<li>CPU speed has grown much faster than DRAM speed (the "memory wall"). Main memory is several times slower than the CPU.</li>
<li>The <b>cache</b> bridges the CPU ↔ main memory gap. <b>Virtual memory</b> bridges main memory ↔ disk (managed by the OS + MMU).</li>
<li>Both work because of <b>locality of reference</b>.</li>
<li>The <b>IOP</b> moves data between auxiliary and main memory.</li>
</ul>
<div class="formula">Two-level average access time (hierarchical): T<sub>avg</sub> = h·T<sub>1</sub> + (1 − h)(T<sub>1</sub> + T<sub>2</sub>)</div>
<ul>
<li>Disk access time = <b>seek time + rotational latency</b> (+ transfer time).</li>
<li>Tape = <b>sequential</b> access. Disk = semi-random (direct) access.</li>
</ul>
`,
q: [
["Fastest to slowest:", "Registers, cache, main memory, magnetic disk, magnetic tape", ["Cache, registers, main memory, tape, disk", "Main memory, cache, registers, disk, tape", "Registers, main memory, cache, disk, tape"], "The standard hierarchy."],
["Main goal of the memory hierarchy:", "Highest possible access speed at the lowest total cost", ["Largest possible single memory", "Removing the need for cache", "Making all memory non-volatile"], "Mano's statement."],
["Moving down the hierarchy (toward tape):", "Capacity increases, cost per bit falls, access time rises", ["Capacity falls, cost per bit rises", "Access time falls", "Access frequency increases"], "The basic trade-off."],
["Which memory can the CPU access directly?", "Main memory", ["Magnetic disk", "Magnetic tape", "Optical disc"], "Auxiliary memory goes through I/O."],
["Examples of auxiliary memory:", "Magnetic disk and magnetic tape", ["SRAM and DRAM", "Registers and cache", "ROM and PROM"], "Non-volatile, large."],
["Cache memory sits between:", "The CPU and main memory", ["Main memory and disk", "Disk and tape", "The I/O device and the IOP"], "Bridges the speed gap."],
["The processor–memory speed gap means:", "CPU speed has grown faster than main memory (DRAM) speed", ["Memory is faster than the CPU", "Both have the same speed", "Disk is faster than DRAM"], "Also called the memory wall."],
["What property lets cache and virtual memory work?", "Locality of reference", ["Random access", "Volatility", "Refresh cycles"], "Programs reuse nearby data and code."],
["Which unit transfers data between auxiliary memory and main memory?", "I/O processor (or DMA)", ["ALU", "Cache controller", "Register file"], "Per the slides."],
["Cache memory is usually built from:", "SRAM", ["DRAM", "Magnetic core", "EPROM"], "Fast flip-flops."],
["Main memory is usually built from:", "DRAM", ["SRAM", "Magnetic tape", "Flash only"], "Dense and cheap."],
["Cache is managed mainly by _____; virtual memory by _____.", "Hardware; the OS with the MMU", ["The OS; hardware", "The compiler; the user", "The user; the BIOS"], "Different speed scales."],
["Access mode of magnetic tape:", "Sequential", ["Random", "Associative", "Direct"], "You must wind to the position."],
["Disk access time consists of:", "Seek time + rotational latency (+ transfer time)", ["Refresh time + CAS latency", "Hit time + miss time", "Fetch + decode"], "Mechanical delays."],
["h = 0.9, T1 = 10 ns, T2 = 100 ns (hierarchical access). Average access time =", "20 ns", ["19 ns", "10 ns", "110 ns"], "0.9×10 + 0.1×110 = 20."],
["Main reason for adding cache memory:", "To bridge the speed gap between the CPU and main memory", ["To increase total storage capacity", "To store data permanently", "To replace registers"], "Faster average access."],
["Which memory is volatile?", "Main memory (RAM)", ["Magnetic disk", "Magnetic tape", "ROM"], "Contents are lost without power."],
["Virtual memory works between:", "Main memory and auxiliary memory", ["Registers and cache", "Cache and main memory", "CPU and registers"], "Pages are swapped with disk."],
["Which level has the highest cost per bit?", "Registers / cache", ["Magnetic tape", "Magnetic disk", "Main memory"], "Fast memory is expensive."],
["A program must be in _____ to be executed by the CPU.", "Main memory", ["Magnetic tape", "The disk only", "ROM only"], "Per the slides."]
]
},
/* ------------------------------------------------------------------ 6.2 */
{
id: "6.2", title: "Main Memory & High-Speed Memories",
sheet: `
<table>
<tr><th></th><th>SRAM</th><th>DRAM</th></tr>
<tr><td>Cell</td><td>Flip-flops</td><td>Capacitor charge (MOS)</td></tr>
<tr><td>Refresh</td><td>Not needed</td><td><b>Needed</b> (every few ms)</td></tr>
<tr><td>Speed</td><td>Faster, shorter cycles</td><td>Slower</td></tr>
<tr><td>Cost / density</td><td>High cost, low density</td><td>Cheap, high density, low power</td></tr>
<tr><td>Used for</td><td><b>Cache</b></td><td><b>Main memory</b></td></tr>
</table>
<ul>
<li><b>ROM</b> is non-volatile and holds the <b>bootstrap loader</b>: at power-on, the PC points to it, and it loads the OS from disk into RAM.</li>
<li>High-speed memories: cache, associative memory, interleaved memory.</li>
</ul>
<h4>Chips (Mano)</h4>
<ul>
<li><b>128×8 RAM</b>: 7 address lines, CS1, CS2', RD, WR, 8-bit bidirectional data bus</li>
<li><b>512×8 ROM</b>: 9 address lines, CS1, CS2', 8-bit data out</li>
</ul>
<table>
<tr><th>CS1 CS2'</th><th>RD WR</th><th>Function</th></tr>
<tr><td>0 x / x 1</td><td>x x</td><td>Inhibit (high impedance)</td></tr>
<tr><td>1 0</td><td>0 0</td><td>Inhibit</td></tr>
<tr><td>1 0</td><td>0 1</td><td>Write</td></tr>
<tr><td>1 0</td><td>1 x</td><td>Read</td></tr>
</table>
<h4>Memory address map (512 B RAM + 512 B ROM)</h4>
<table>
<tr><td>RAM1 0000–007F</td><td>RAM2 0080–00FF</td><td>RAM3 0100–017F</td><td>RAM4 0180–01FF</td><td>ROM 0200–03FF</td></tr>
</table>
<p><b>Low-order address lines</b> pick the byte inside a chip. <b>High-order lines</b> pick the chip, through a decoder to the CS inputs.</p>
<h4>Numericals</h4>
<div class="formula">
# chips = (required words × width) / (chip words × chip width)<br>
2048 B from 128×8 → <b>16 chips</b>; 11 address lines; 7 common; 4 decoded → <b>4×16 decoder</b><br>
1024 B from 1024×1 → <b>8 chips</b> · 16 KB from 1024×1 → <b>128 chips</b> (14 lines: 10 to chips, 4 decoded)<br>
1024×8 ROM, 4 CS, 2 power → 10 + 8 + 4 + 2 = <b>24 pins</b><br>
2K RAM from 256×8 → 8 chips · 4K ROM from 1024×8 → 4 chips
</div>
`,
q: [
["SRAM stores bits using:", "Flip-flops", ["Capacitors", "Magnetic domains", "Fuses"], "Static storage."],
["DRAM stores bits using:", "Charge on capacitors", ["Flip-flops", "Magnetic tape", "Diodes only"], "Needs refreshing."],
["Which memory needs periodic refreshing?", "DRAM", ["SRAM", "ROM", "Registers"], "Capacitor charge leaks away."],
["Compared to DRAM, SRAM is:", "Faster but more expensive per bit", ["Slower but cheaper", "Denser and cheaper", "Non-volatile"], "That's why it's used for cache."],
["The bootstrap loader is stored in:", "ROM", ["DRAM", "Cache", "Registers"], "It must survive power-off."],
["Address lines needed for a 128×8 RAM chip:", "7", ["8", "128", "10"], "2^7 = 128."],
["Address lines needed for a 512×8 ROM chip:", "9", ["8", "10", "512"], "2^9 = 512."],
["128×8 RAM chips needed for 2048 bytes:", "16", ["8", "32", "128"], "2048 / 128."],
["For 2048 bytes built from 128×8 chips, the chip-select decoder is:", "4×16", ["3×8", "2×4", "7×128"], "11 − 7 = 4 lines decoded."],
["1024×1 RAM chips needed for 1024 bytes:", "8", ["1", "16", "1024"], "Bit-sliced: 8 chips for 8 bits."],
["1024×1 RAM chips needed for 16K bytes:", "128", ["16", "64", "256"], "16×1024×8 / 1024."],
["1024×8 ROM with 4 chip-select inputs and a 5 V supply. Total pins:", "24", ["22", "20", "26"], "10 address + 8 data + 4 CS + 2 power."],
["RAM chip with CS1 = 1, CS2' = 0, RD = 1:", "Read: data comes out of the RAM", ["Write", "Inhibit / high impedance", "Refresh"], "From Mano's function table."],
["RAM chip with CS1 = 0:", "Inhibit; the data bus is high impedance", ["Read", "Write", "Refresh"], "The chip isn't selected."],
["In Mano's 512 B RAM + 512 B ROM map, the ROM address range is:", "0200–03FF", ["0000–01FF", "0100–02FF", "0400–05FF"], "From the memory address map."],
["In the same map, RAM2 occupies:", "0080–00FF", ["0000–007F", "0100–017F", "0180–01FF"], "128 bytes per chip."],
["System needs 2K bytes RAM from 256×8 chips and 4K bytes ROM from 1024×8 chips. Chips needed:", "8 RAM and 4 ROM", ["4 RAM and 8 ROM", "8 RAM and 8 ROM", "16 RAM and 4 ROM"], "2048/256 and 4096/1024."],
["When connecting memory chips to the CPU, low-order address lines:", "Select the byte within a chip", ["Select the chip", "Carry data", "Refresh DRAM"], "High-order lines select the chip."],
["Memory with 16 address lines and an 8-bit data bus has capacity:", "64 KB", ["16 KB", "128 KB", "8 KB"], "2^16 × 1 byte."],
["Which is NOT a high-speed memory technique?", "Magnetic tape storage", ["Cache memory", "Associative memory", "Memory interleaving"], "Tape is the slowest level."]
]
},
/* ------------------------------------------------------------------ 6.3 */
{
id: "6.3", title: "Cache Memory: Basics & Performance",
sheet: `
<p>Cache = small, fast memory that keeps the words most likely to be accessed. It works because of <b>locality of reference</b>:</p>
<ul>
<li><b>Temporal</b>: recently used items are reused soon (loops).</li>
<li><b>Spatial</b>: nearby addresses are used soon (arrays, sequential code). Bigger blocks exploit this.</li>
</ul>
<p>Every memory access goes to the cache first. <b>Hit</b> → the cache supplies the word. <b>Miss</b> → the block containing the word is brought in and replaces an old block.</p>
<div class="formula">
Hit ratio h = hits / (hits + misses)<br>
<b>Te = h·Tc + (1 − h)(Tc + Tm)</b> (slides' formula: hierarchical access)<br>
Ex: Tc = 0.4, Tm = 1.2, h = 0.85 → Te = 0.34 + 0.15×1.6 = <b>0.58</b><br>
Simultaneous-access variant: Te = h·Tc + (1 − h)·Tm
</div>
<h4>Write policies</h4>
<table>
<tr><th>Write-through</th><th>Write-back</th></tr>
<tr><td>Main memory is updated on <b>every</b> write. Memory always matches the cache, which suits <b>DMA</b> (I/O sees fresh data). Slower.</td>
<td>Only the cache is updated. The line is marked with a <b>dirty flag</b> and copied to memory when it is <b>replaced</b>. Faster, but memory can be stale.</td></tr>
</table>
<h4>Replacement: LRU · FIFO · LFU · Random</h4>
<p>Direct mapping needs <b>no</b> replacement algorithm because each block has only one possible line. A <b>valid bit</b> marks whether a line holds real data.</p>
<h4>Mano numerical: Tc = 100 ns, Tm = 1000 ns, 80% reads, read hit = 0.9, write-through</h4>
<div class="formula">(a) Reads only: 0.9×100 + 0.1×1100 = <b>200 ns</b><br>
(b) Reads + writes (every write = 1000 ns): 0.8×200 + 0.2×1000 = <b>360 ns</b><br>
(c) Overall hit ratio: 0.8×0.9 = <b>0.72</b></div>
`,
q: [
["Temporal locality means:", "Recently accessed items are likely to be accessed again soon", ["Items near an accessed item will be accessed soon", "Memory is accessed randomly", "Data is accessed only once"], "E.g. loop variables."],
["Spatial locality means:", "Items near a recently accessed address are likely to be accessed soon", ["The same item is reused", "Data is stored on disk", "Pages are fixed size"], "E.g. arrays."],
["Hit ratio is defined as:", "Hits / (hits + misses)", ["Misses / hits", "Hits / misses", "Misses / total accesses"], "The fraction of accesses served by the cache."],
["Tc = 0.4 µs, Tm = 1.2 µs, h = 0.85, using Te = h·Tc + (1−h)(Tc+Tm). Te =", "0.58 µs", ["0.52 µs", "0.40 µs", "0.70 µs"], "The slides' example."],
["Tc = 100 ns, Tm = 1000 ns, read hit ratio 0.9. Average read access time =", "200 ns", ["190 ns", "100 ns", "1000 ns"], "0.9×100 + 0.1×1100."],
["Same system: 80% reads, 20% writes, write-through (each write 1000 ns). Average access time =", "360 ns", ["200 ns", "280 ns", "1000 ns"], "0.8×200 + 0.2×1000."],
["Same system: overall hit ratio counting writes as misses =", "0.72", ["0.9", "0.8", "0.98"], "0.8 × 0.9."],
["In write-through, main memory is:", "Updated on every write to the cache", ["Updated only when the block is replaced", "Never updated", "Updated only at power-off"], "Always consistent."],
["In write-back, main memory is updated:", "Only when a modified (dirty) block is replaced", ["On every write", "Every clock cycle", "Never"], "Faster writes."],
["Which write policy suits systems using DMA best?", "Write-through", ["Write-back", "Write-never", "Write-around only"], "I/O devices always see current data in memory."],
["Disadvantage of write-back:", "Main memory may hold stale data", ["Every write goes to slow memory", "It needs no flag bits", "It can't be used with LRU"], "Cache and memory can differ."],
["Which is NOT a cache replacement algorithm?", "Round-robin bus arbitration", ["LRU", "FIFO", "Random"], "Arbitration is a bus topic."],
["Which mapping needs no replacement algorithm?", "Direct mapping", ["Fully associative mapping", "2-way set-associative", "4-way set-associative"], "Each block has only one possible line."],
["The valid bit in a cache line shows:", "Whether the line holds valid data", ["Whether the line is dirty", "The LRU order", "The parity of the data"], "It starts at 0 at power-on."],
["On a cache miss:", "The block containing the word is brought from main memory into the cache", ["The CPU halts", "Only the requested byte is loaded", "The cache is cleared"], "Exploits spatial locality."],
["Tc = 10 ns, Tm = 100 ns, h = 0.95 (hierarchical). Te =", "15 ns", ["14.5 ns", "10 ns", "19 ns"], "0.95×10 + 0.05×110 = 15."],
["Increasing block size mainly exploits:", "Spatial locality", ["Temporal locality", "Virtual memory", "Interrupt latency"], "More neighboring words come in."],
["The first access to a block always misses. This is a:", "Compulsory (cold) miss", ["Conflict miss", "Capacity miss", "Coherence miss"], "The block was never loaded."],
["Hit ratio 0.9 means:", "90% of accesses are served by the cache", ["90% of accesses go to main memory", "The cache is 90% full", "The miss penalty is 0.9 ns"], "10% miss."],
["Main memory 32K×12 and cache 512×12 (Mano). CPU address length:", "15 bits", ["9 bits", "12 bits", "6 bits"], "2^15 = 32K."]
]
},
/* ------------------------------------------------------------------ 6.4 */
{
id: "6.4", title: "Direct Mapping",
sheet: `
<p>Each main-memory block can go into <b>exactly one</b> cache line. The mapping table is plain <b>RAM</b> (not CAM).</p>
<div class="formula">Address = TAG (n − k bits) | INDEX (k bits) &nbsp;&nbsp;(with blocks: TAG | BLOCK | WORD)<br>
Cache line = (memory block number) mod (number of cache lines)</div>
<h4>Operation</h4>
<ol>
<li>The CPU address is split into TAG:INDEX.</li>
<li>Read the cache at INDEX and compare its stored tag with TAG (one comparator).</li>
<li>Match → <b>hit</b>, send the data. Mismatch → <b>miss</b>: fetch from memory and replace that line.</li>
</ol>
<h4>Mano example</h4>
<p>Main memory 32K×12 (15-bit address), cache 512×12 → <b>index 9 bits, tag 6 bits</b>, cache word = 6 + 12 = <b>18 bits</b>. Addresses are written in octal (e.g. 02000 → tag 02, index 000).</p>
<p><b>Drawback</b>: two words with the same index but different tags can't both be in the cache. Alternating between them misses every time (conflict misses / thrashing).</p>
<h4>Slides' numerical: main 64K×16, cache 1K words, block = 4 words</h4>
<div class="formula">Address = 16 bits → TAG 6 | BLOCK 8 | WORD 2 (index = 10)<br>
Cache word = 1 valid + 6 tag + 16 data = <b>23 bits</b><br>
Blocks in cache = 1024/4 = <b>256</b></div>
<h4>Byte-addressable example</h4>
<div class="formula">32-bit address, 64 KB cache, 32 B blocks → offset 5, lines 2048 → index 11, <b>tag 16</b></div>
<ul><li><b>Pros</b>: simplest, cheapest, fast (one compare). <b>Cons</b>: lowest hit ratio when blocks conflict.</li></ul>
`,
q: [
["In direct mapping, each main memory block can be placed in:", "Exactly one cache line", ["Any cache line", "Any line within a set", "Two specific lines"], "Fixed position."],
["A direct-mapped address is divided into:", "Tag and index (plus word/offset)", ["Page and line", "Segment and page", "Set only"], "The index selects the line."],
["Mano: main memory 32K×12, cache 512×12, direct mapped. Tag and index bits:", "Tag 6, index 9", ["Tag 9, index 6", "Tag 3, index 12", "Tag 15, index 0"], "15-bit address; 512 = 2^9."],
["Same Mano example: bits in each cache word (tag + data):", "18", ["12", "15", "21"], "6 + 12."],
["Main drawback of direct mapping:", "Words with the same index but different tags can't be in the cache together", ["It needs many comparators", "It is very expensive", "It needs associative memory"], "Conflict misses."],
["The direct-mapping table is made of:", "RAM", ["CAM", "ROM", "Shift registers"], "Indexed lookup."],
["Main memory 64K×16, cache 1K words, block 4 words. Tag, block and word bits:", "6, 8, 2", ["8, 6, 2", "4, 10, 2", "6, 10, 0"], "16 bits total; index 10 = 8 + 2."],
["Same configuration: bits per cache word including a valid bit:", "23", ["22", "16", "24"], "1 + 6 + 16."],
["Same configuration: number of blocks the cache holds:", "256", ["1024", "64", "4"], "1024 / 4."],
["The cache line for a memory block in direct mapping is:", "Block number mod number of cache lines", ["Block number / number of lines", "Random", "Chosen by LRU"], "Modulo mapping."],
["Octal address 01777 (Mano 15-bit, 6-bit tag, 9-bit index). Tag and index:", "Tag 01, index 777", ["Tag 017, index 77", "Tag 0, index 1777", "Tag 77, index 01"], "Two octal digits = 6 bits for the tag."],
["On a direct-mapped access, a hit happens when:", "The tag stored at the index matches the address tag", ["The index is zero", "The data equals the address", "The valid bit is 0"], "Compare tags."],
["Does direct mapping need a replacement policy?", "No; the line is fixed", ["Yes, LRU", "Yes, FIFO", "Yes, random"], "No choice to make."],
["Tag comparators needed in a direct-mapped cache:", "1", ["One per line", "2", "One per set"], "Only one line is checked."],
["32-bit byte addresses, 64 KB direct-mapped cache, 32-byte blocks. Tag bits:", "16", ["11", "5", "21"], "Offset 5, index 11, tag 32 − 16."],
["A 128-line direct-mapped cache. Memory block 133 maps to line:", "5", ["133", "1", "0"], "133 mod 128."],
["In a direct-mapped cache, the number of memory blocks that compete for one line is:", "Number of memory blocks / number of cache lines", ["1", "Number of cache lines", "Block size"], "That's how many share each line."],
["Main advantage of direct mapping:", "Simple, cheap hardware and fast lookup", ["Highest hit ratio", "No conflict misses", "Fully flexible placement"], "One compare per access."],
["16-line direct-mapped cache, accesses to blocks 0, 16, 0, 16. Hits:", "0", ["2", "1", "3"], "Both map to line 0 and keep evicting each other."],
["For word-addressable memory, the number of tag bits in direct mapping is:", "log2(main memory size / cache size)", ["log2(cache size)", "log2(block size)", "Always 8"], "E.g. 32K/512 = 64 → 6 bits."]
]
},
/* ------------------------------------------------------------------ 6.5 */
{
id: "6.5", title: "Associative & Set-Associative Mapping",
sheet: `
<h4>Fully associative mapping</h4>
<ul>
<li>Any block can go in <b>any</b> cache line. The table stores <b>address + data</b> in <b>associative memory (CAM)</b>.</li>
<li>Most flexible, best hit ratio, fast parallel search, but <b>very expensive</b>. No index field: address = tag + word.</li>
</ul>
<h4>k-way set-associative mapping</h4>
<ul>
<li>Each index holds a <b>set of k (tag, data) pairs</b>. A block may go in any of the k slots of its set.</li>
<li>Set = block number mod (number of sets). <b>k comparators</b> work in parallel.</li>
<li>Needs a replacement policy within the set (LRU / FIFO / random).</li>
<li>Direct = 1-way. Fully associative = one set holding all lines.</li>
<li>Higher associativity → fewer conflict misses, but more hardware and slightly longer hit time.</li>
</ul>
<h4>Mano 2-way (main 32K×12, index 9, tag 6)</h4>
<div class="formula">Word length = 2 × (6 + 12) = <b>36 bits</b> · cache = 512 × 36 · holds <b>1024 words</b></div>
<h4>Slides' numerical: 2-way, blocks of 4 words, 2048 words, main 128K×32</h4>
<div class="formula">Address 17 bits · words per way = 1024 → index 10 (block/set 8 + word 2) · <b>tag 7</b><br>
Entry = 2 × (7 + 32) = 78 bits · cache size = <b>1K × 78 = 79,872 bits</b></div>
<h4>Byte-addressable example</h4>
<div class="formula">32-bit address, 32 KB cache, 4-way, 64 B blocks → 512 lines, <b>128 sets</b><br>offset 6 · set 7 · <b>tag 19</b></div>
<div class="formula">#sets = #lines / k · set bits = log<sub>2</sub>(#sets)</div>
`,
q: [
["In fully associative mapping, a memory block can be placed:", "In any cache line", ["In exactly one line", "Only in even lines", "Only within its set"], "Most flexible."],
["The fully associative mapping table stores:", "Both the address and the data, in associative memory", ["Only the data in RAM", "Only the index", "Page numbers"], "A CAM search."],
["Main disadvantage of fully associative mapping:", "Expensive hardware (associative memory and many comparators)", ["Lowest hit ratio", "Can't replace blocks", "Needs an index field"], "Costly CAM."],
["In k-way set-associative mapping, each index holds:", "k (tag, data) pairs", ["Exactly one word", "k index fields", "Only tags"], "A set of k items."],
["Mano 2-way set-associative (tag 6, data 12). Word length of the cache:", "36 bits", ["18 bits", "24 bits", "12 bits"], "2 × (6 + 12)."],
["Same Mano 2-way cache with 512 index locations holds how many words?", "1024", ["512", "2048", "256"], "512 × 2."],
["2-way, blocks of 4 words, 2048 words, main memory 128K×32. Tag bits:", "7", ["8", "10", "6"], "17-bit address − 10-bit index."],
["Same cache: total size (Mano representation):", "1K × 78 bits", ["2K × 32 bits", "1K × 64 bits", "512 × 78 bits"], "2 × (7 + 32) = 78 per entry."],
["Tag comparators needed in a k-way set-associative cache:", "k", ["1", "Number of sets", "k²"], "All ways are compared in parallel."],
["A direct-mapped cache is the same as:", "1-way set-associative", ["Fully associative", "2-way set-associative", "0-way associative"], "One line per set."],
["Does set-associative mapping need a replacement algorithm?", "Yes, to choose a victim within the set", ["No, never", "Only if the cache is empty", "Only for writes"], "LRU, FIFO or random."],
["Increasing associativity (same cache size) generally:", "Cuts conflict misses but adds cost and hit time", ["Raises conflict misses", "Removes all misses", "Makes no difference"], "Trade-off."],
["A 256-line, 4-way set-associative cache has how many sets?", "64", ["256", "4", "1024"], "256 / 4."],
["32-bit byte address, 32 KB 4-way cache, 64 B blocks. Tag bits:", "19", ["17", "21", "20"], "512 lines, 128 sets → offset 6, set 7, tag 19."],
["Index (set) bits in a fully associative cache:", "0", ["log2(lines)", "1", "Same as the tag"], "Only tag + offset."],
["In a set-associative cache with S sets, memory block j goes to set:", "j mod S", ["j / S", "j × S", "Any set"], "Modulo mapping on sets."],
["2-way cache with 4 sets. Memory block 13 maps to set:", "1", ["3", "13", "0"], "13 mod 4 = 1."],
["The fully associative mapping table is implemented with:", "Associative memory (CAM)", ["DRAM", "ROM", "Shift registers"], "Per the slides."],
["Which policy decides between (tag0, data0) and (tag1, data1) on a 2-way miss?", "Replacement algorithm such as LRU", ["The index field", "The valid bit alone", "The DMA controller"], "The slide asks why tag0 is chosen."],
["For equal size, which mapping usually gives the highest hit ratio?", "Fully associative", ["Direct mapped", "2-way set-associative", "Same for all"], "No conflict misses."]
]
},
/* ------------------------------------------------------------------ 6.6 */
{
id: "6.6", title: "Associative Memory (CAM)",
sheet: `
<p>Memory accessed by <b>content</b> rather than by address. Also called <b>Content Addressable Memory (CAM)</b>. All words are searched <b>in parallel</b>.</p>
<h4>Hardware (m words × n bits)</h4>
<ul>
<li><b>Argument register A</b>: the value to search for.</li>
<li><b>Key register K</b>: a mask. Only bits with K = 1 are compared.</li>
<li><b>Match register M</b> (m bits): M<sub>i</sub> = 1 if word i matches.</li>
<li>Words with M<sub>i</sub> = 1 are then read out one after another.</li>
</ul>
<div class="formula">A = 101 111100 &nbsp; K = 111 000000<br>
Word1 100 111100 → no match (left field differs)<br>
Word2 101 000001 → <b>match</b></div>
<h4>Match logic</h4>
<div class="formula">x<sub>j</sub> = A<sub>j</sub>F<sub>ij</sub> + A'<sub>j</sub>F'<sub>ij</sub> &nbsp; (XNOR: 1 when the bits are equal)<br>
<b>M<sub>i</sub> = Π<sub>j</sub> (x<sub>j</sub> + K'<sub>j</sub>)</b> &nbsp; (K<sub>j</sub> = 0 → that bit always counts as a match)</div>
<ul>
<li>Each cell has storage <b>and</b> match logic, so CAM is <b>expensive</b>.</li>
<li>Uses: <b>TLB / associative page table</b>, fully associative cache tags.</li>
<li>Searching is much faster than RAM, which would have to read words one by one.</li>
</ul>
`,
q: [
["Associative memory is accessed by:", "The content of the data", ["A fixed address", "Sequential search from address 0", "Random hashing"], "Content-addressable."],
["Another name for associative memory:", "Content Addressable Memory (CAM)", ["Read Only Memory", "Virtual memory", "Dynamic RAM"], "CAM."],
["Registers in Mano's associative memory organization:", "Argument (A), Key (K) and Match (M)", ["MAR, MBR and PC", "AC, DR and TR", "Tag, Index and Offset"], "A holds the value, K masks, M holds results."],
["The key register K is used to:", "Mask the argument so that only bits with K = 1 are compared", ["Store the result", "Hold the address", "Encrypt the data"], "Selects the field to compare."],
["A = 101 111100, K = 111 000000. Which word matches?", "101 000001", ["100 111100", "011 111100", "111 111100"], "Only the left 3 bits (101) are compared."],
["How does CAM search its words?", "All words are compared in parallel", ["One at a time from address 0", "By binary search", "By hashing"], "Gives the high speed."],
["M(i) = 1 means:", "Word i matches the masked argument", ["Word i is empty", "Word i is being written", "Word i has a parity error"], "Match bit."],
["In the match logic, xj = AjFij + Aj'Fij' is:", "XNOR, which is 1 when the argument bit equals the stored bit", ["XOR", "AND", "NAND"], "Equality check."],
["The full match condition is:", "Mi = Π (xj + Kj')", ["Mi = Σ xj", "Mi = Π xj Kj", "Mi = Σ (xj Kj')"], "Masked bits are forced to match."],
["Why is associative memory expensive?", "Each cell needs storage plus match/compare logic", ["It uses magnetic tape", "It needs refreshing", "It has no address decoder"], "Extra logic in every cell."],
["A typical use of associative memory:", "TLB / associative page table and fully associative cache tags", ["Bootstrap loader storage", "Magnetic disk buffer", "Program counter"], "Fast lookups."],
["After matching, words with Mi = 1 are:", "Read out sequentially", ["Erased", "Written with A", "Ignored"], "Per the slides."],
["An associative memory with m words of n bits has a match register of:", "m bits", ["n bits", "m×n bits", "log2 m bits"], "One bit per word."],
["Compared with RAM for finding a value, CAM is:", "Much faster, because it searches in parallel", ["Slower", "The same speed", "Unable to search"], "That is the whole point."],
["If every bit of K is 1:", "The whole argument is compared", ["Nothing is compared", "Only the MSB is compared", "Every word matches"], "No masking."],
["If Kj = 0 for bit position j:", "Bit j is ignored when comparing", ["Bit j must be 0 to match", "Bit j must be 1 to match", "The word is erased"], "Masked out."],
["A word fails to match when:", "Any unmasked bit differs from the argument", ["Any masked bit differs", "All bits are 0", "The key is all 1s"], "All unmasked bits must be equal."],
["A = 1010, K = 1100. Words: 1001, 1110, 1011, 0010. How many match?", "2", ["1", "3", "4"], "Compare the top two bits (10): 1001 and 1011 match."],
["Associative memory belongs to the category of:", "High-speed memories", ["Auxiliary memories", "Sequential-access memories", "Optical memories"], "Used where fast lookup matters."],
["In associative memory, the argument register holds:", "The data word or key to search for", ["The address of the word", "The match results", "The mask"], "Search value."]
]
},
/* ------------------------------------------------------------------ 6.7 */
{
id: "6.7", title: "Memory Interleaving",
sheet: `
<p>Main memory is split into several independent <b>modules (banks)</b>, each with its own <b>address register (AR)</b> and <b>data register (DR)</b>. Accesses to different modules can <b>overlap</b>, which raises memory bandwidth. This suits <b>pipeline and vector processors</b>.</p>
<table>
<tr><th>Low-order interleaving</th><th>High-order interleaving</th></tr>
<tr><td>The <b>low-order</b> address bits pick the module. Consecutive addresses go to <b>consecutive modules</b>.</td>
<td>The <b>high-order</b> bits pick the module. Consecutive addresses stay in the <b>same module</b>.</td></tr>
<tr><td>Sequential accesses run in parallel → high bandwidth.</td><td>Easy to expand and isolate faults, but no parallelism for sequential access.</td></tr>
</table>
<div class="formula">2<sup>m</sup> modules → m bits select the module<br>
Low-order: module = address mod (number of modules)<br>
4 modules: address 13 → module 1 · 8 modules: 0x2B (43) → module 3<br>
16 modules × 1024 words → 14-bit address = 4 module + 10 word</div>
<ul>
<li>Ideally, m-way interleaving gives up to <b>m words per memory cycle</b>. Example: 4 modules with a 100 ns cycle → about 25 ns per word when streaming.</li>
<li><b>Bank conflict</b>: two accesses to the same module at once. A stride equal to the number of modules always hits the same bank.</li>
</ul>
`,
q: [
["Memory interleaving means:", "Dividing memory into modules that can be accessed at the same time", ["Combining cache and registers", "Swapping pages to disk", "Encrypting memory"], "Overlapped accesses."],
["In low-order interleaving, consecutive addresses are in:", "Consecutive modules", ["The same module", "Random modules", "The cache only"], "The low bits select the module."],
["In low-order interleaving, the module is chosen by:", "The low-order address bits", ["The high-order address bits", "The data bits", "The tag bits"], "address mod modules."],
["4-way low-order interleaving. Address 13 is in module:", "1", ["3", "13", "0"], "13 mod 4 = 1."],
["In high-order interleaving, consecutive addresses are in:", "The same module", ["Consecutive modules", "Alternating modules", "Different chips every time"], "The high bits select the module."],
["Main benefit of interleaving:", "Higher memory bandwidth", ["Larger capacity", "Non-volatility", "Lower cost per bit"], "Several words per cycle."],
["In Mano's interleaved organization, each memory module has its own:", "Address register and data register", ["ALU", "Program counter", "Cache"], "Lets modules work independently."],
["Bits needed to select one of 8 interleaved modules:", "3", ["8", "2", "4"], "2^3 = 8."],
["Ideal bandwidth gain from m-way interleaving:", "Up to m words per memory cycle", ["Exactly 1 word per cycle", "m² words per cycle", "No gain"], "When accesses spread evenly."],
["Which processors benefit most from interleaving?", "Pipeline and vector processors", ["Simple microcontrollers", "Calculators", "Keyboards"], "Streaming access patterns."],
["4 modules, each with a 100 ns cycle, accessed sequentially and overlapped. Ideal effective time per word:", "25 ns", ["100 ns", "400 ns", "50 ns"], "100 / 4."],
["Advantage of high-order interleaving:", "Easy to expand memory and isolate faulty modules", ["Best for sequential parallel access", "Needs no decoder", "Removes bank conflicts"], "Each module covers a contiguous range."],
["Which interleaving suits a pipelined processor fetching consecutive words?", "Low-order interleaving", ["High-order interleaving", "No interleaving", "Direct mapping"], "Consecutive words are in different modules."],
["A bank conflict happens when:", "Two accesses need the same module at the same time", ["The cache misses", "A page fault occurs", "Two modules are idle"], "Serializes the accesses."],
["16 modules of 1024 words each. Bits for module and word:", "4 module + 10 word", ["10 module + 4 word", "16 module + 10 word", "2 module + 12 word"], "2^4 = 16, 2^10 = 1024."],
["8-module low-order interleaving. Address 0x2B is in module:", "3", ["2", "5", "11"], "43 mod 8 = 3."],
["Interleaving is classified as a:", "High-speed memory technique", ["Secondary storage method", "Page replacement policy", "Bus arbitration method"], "It raises effective speed."],
["Low-order interleaving with 2^m modules. Which bits give the module number?", "The m least significant bits", ["The m most significant bits", "The middle bits", "The tag bits"], "address mod 2^m."],
["4-way low-order interleaving, stride-4 access (0, 4, 8, 12…). Result:", "Every access hits the same module (conflict)", ["Perfect parallelism", "Every access misses the cache", "Page faults"], "All addresses ≡ 0 mod 4."],
["The module registers in interleaving mainly allow:", "Overlapped access to different modules", ["Larger word size", "Error correction", "Virtual addressing"], "Each module holds its own request."]
]
},
/* ------------------------------------------------------------------ 6.8 */
{
id: "6.8", title: "Virtual Memory & Paging",
sheet: `
<p>Virtual memory gives the programmer the <b>illusion of a very large memory</b>, although the real main memory is small.</p>
<ul>
<li><b>Virtual (logical) address</b> → address space <b>N</b>. <b>Physical address</b> → memory space <b>M</b>. Usually N &gt; M.</li>
<li>The address space is split into <b>pages</b>, and memory into <b>blocks/frames</b> of the <b>same size</b>.</li>
<li>A <b>memory mapping table (page table)</b> maps page → block, with a <b>presence (valid) bit</b>.</li>
</ul>
<div class="formula">Virtual address = Page no. | Line (offset) → Physical address = Block no. | Line<br>
Mano: 8K address space (13 bits), 4K memory (12 bits), 1K pages → 8 pages, 4 blocks; page = 3 bits, line = 10 bits</div>
<h4>Associative memory page table</h4>
<ul>
<li>A full table has n entries, of which n − m are empty (wasteful). An <b>associative table with m entries</b> (page no. : block no.) needs only one entry per block.</li>
<li>Page not found → <b>page fault</b>.</li>
<li>A <b>TLB</b> (translation lookaside buffer) is a fast associative cache of recent page translations.</li>
</ul>
<h4>Page fault handling</h4>
<ol><li>Trap to the OS, save state</li><li>Check that the reference is legal; find the page on disk</li><li>Read it into a free frame (or a victim frame); the CPU may run another process meanwhile</li><li>Update the page table</li><li><b>Restart the instruction</b> (the architecture must allow restart)</li></ol>
<h4>Slides' Q20: page 1K, 8 pages, 4 blocks; table holds pages 0, 1, 4, 6</h4>
<div class="formula">Faulting pages: 2, 3, 5, 7 → addresses <b>2048–4095, 5120–6143, 7168–8191</b></div>
<ul><li><b>Demand paging</b>: load a page only when it is referenced. <b>Thrashing</b>: so many page faults that little useful work gets done.</li></ul>
`,
q: [
["Main purpose of virtual memory:", "Give programs the illusion of a memory larger than physical memory", ["Speed up the cache", "Replace the CPU registers", "Store the BIOS"], "Mano's definition."],
["An address generated by the program (CPU) is a:", "Virtual (logical) address", ["Physical address", "Block address", "Frame address"], "It must be translated."],
["Address space (N) versus memory space (M) in virtual memory:", "N is usually larger than M", ["N is always smaller than M", "N = M always", "N is unrelated to M"], "That's the point of VM."],
["Fixed-size groups in the address space are called _____, and in physical memory _____.", "Pages; blocks (frames)", ["Blocks; pages", "Segments; pages", "Lines; sets"], "Same size."],
["Mano: 8K address space, 4K memory, 1K pages. Number of pages and blocks:", "8 pages and 4 blocks", ["4 pages and 8 blocks", "8 pages and 8 blocks", "13 pages and 12 blocks"], "8K/1K and 4K/1K."],
["In the same example, the 13-bit virtual address is divided into:", "3-bit page number + 10-bit line", ["10-bit page + 3-bit line", "2-bit page + 11-bit line", "12-bit page + 1-bit line"], "1K = 2^10."],
["A page fault occurs when:", "The referenced page is not in main memory", ["The cache misses", "The page table is full", "The CPU overheats"], "The page must come from disk."],
["Who handles a page fault?", "The operating system (via a trap)", ["The cache controller only", "The compiler", "The user program"], "OS routine."],
["Advantage of an associative-memory page table:", "Only m entries (one per block) instead of n entries with many empty", ["It doesn't need a presence bit", "It removes page faults", "It's cheaper than RAM"], "Efficient storage."],
["Virtual address size 13 bits, page size 1K words. Page-number bits:", "3", ["10", "13", "4"], "13 − 10."],
["Page 1K, 8 pages, 4 blocks; the table holds pages 0, 1, 4, 6. Which virtual address range causes a page fault?", "2048–4095", ["0–1023", "4096–5119", "6144–7167"], "Pages 2 and 3 are missing."],
["The physical address is formed by:", "Joining the block number with the line (offset)", ["Adding the page number to the line", "Using the page number directly", "Multiplying page by block"], "The offset doesn't change."],
["The TLB is:", "A small fast associative cache of recent page-table entries", ["A disk buffer", "A DMA register", "A type of ROM"], "Speeds up translation."],
["After a page fault is serviced, the processor must:", "Restart the instruction that faulted", ["Skip the instruction", "Reboot", "Clear the cache"], "So the architecture must support restart."],
["Thrashing is:", "Excessive paging, so little useful work gets done", ["A cache hit", "A DRAM refresh", "Disk formatting"], "Too few frames."],
["Demand paging means:", "A page is loaded only when it is referenced", ["All pages are loaded at start-up", "Pages are never loaded", "Pages are loaded in reverse order"], "Lazy loading."],
["The presence (valid) bit in a page table shows:", "Whether the page is currently in main memory", ["Whether the page was modified", "The page's priority", "The page's size"], "0 → page fault."],
["32-bit virtual address with 4 KB pages. Number of virtual pages:", "2^20", ["2^12", "2^32", "2^10"], "32 − 12 = 20 bits."],
["Virtual-to-physical translation is done by:", "The MMU using the page table", ["The ALU", "The DMA controller", "The I/O interface"], "Memory management unit."],
["A full page table has n entries for n pages but only m blocks exist. How many entries are wasted?", "n − m", ["m", "n + m", "0"], "Hence the associative table."]
]
},
/* ------------------------------------------------------------------ 6.9 */
{
id: "6.9", title: "Memory Management: Page Replacement & Segmentation",
sheet: `
<p>If no frame is free, a <b>page replacement</b> algorithm picks a <b>victim</b>. The victim is written to disk if it was modified (<b>dirty bit</b>), the new page is read in, the page table is updated, and the process restarts.</p>
<table>
<tr><th>Algorithm</th><th>Replaces</th><th>Notes</th></tr>
<tr><td><b>FIFO</b></td><td>Page in memory longest</td><td>Queue; easy; can suffer <b>Belady's anomaly</b></td></tr>
<tr><td><b>OPT</b></td><td>Page not used for the longest time <b>in future</b></td><td>Fewest faults; needs the future → not implementable (benchmark)</td></tr>
<tr><td><b>LRU</b></td><td>Page not used for the longest time <b>in past</b></td><td>Approximates OPT; built with <b>counters</b> (time-of-use) or a <b>stack</b> (LRU at the bottom); approximated with a <b>reference bit</b></td></tr>
</table>
<div class="formula">Reference string 7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1, 3 frames:<br>
<b>FIFO = 15 faults · OPT = 9 · LRU = 12</b><br>
Belady: 1 2 3 4 1 2 5 1 2 3 4 5 → FIFO with 3 frames = 9, with 4 frames = 10</div>
<h4>Segmentation</h4>
<ul>
<li>Splits the program into <b>variable-size logical segments</b> (code, data, stack). Supports sharing and protection.</li>
<li>Paging: fixed size, no external fragmentation, but <b>internal</b> fragmentation. Segmentation: <b>external</b> fragmentation.</li>
<li><b>Segmented paging</b>: logical address = Segment | Page | Word → segment table → page table → block.</li>
</ul>
<div class="formula">Slides' Q23: 128 segments × 32 pages × 4K words<br>
Logical = 7 + 5 + 12 = <b>24 bits</b> · Physical = 4K blocks × 4K words = 12 + 12 = <b>24 bits</b></div>
<h4>Memory management hardware (Mano)</h4>
<p>Dynamic storage relocation · sharing of common programs · <b>protection</b> (access-rights bits: read, write, execute; base and limit registers).</p>
`,
q: [
["The FIFO page replacement algorithm replaces:", "The page that has been in memory the longest", ["The page used least recently", "The page that won't be used for the longest time", "A random page"], "Queue order."],
["The optimal (OPT) algorithm replaces:", "The page that won't be used for the longest time in the future", ["The oldest page", "The most frequently used page", "The page with the lowest number"], "Fewest possible faults."],
["Why is OPT hard to implement?", "It needs future knowledge of the reference string", ["It needs too much memory", "It always gives more faults", "It only works with segmentation"], "Used as a benchmark."],
["LRU replaces:", "The page not used for the longest time in the past", ["The page that arrived first", "The page needed soonest", "The most recently used page"], "Approximates OPT."],
["Reference string 7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1 with 3 frames. FIFO page faults:", "15", ["12", "9", "20"], "Standard result."],
["Same reference string, 3 frames. OPT page faults:", "9", ["12", "15", "7"], "The lowest possible."],
["Same reference string, 3 frames. LRU page faults:", "12", ["9", "15", "10"], "Between OPT and FIFO."],
["Belady's anomaly means:", "More frames can cause more page faults (FIFO)", ["LRU is always optimal", "OPT is implementable", "Page faults never change"], "Seen with FIFO."],
["String 1 2 3 4 1 2 5 1 2 3 4 5 with FIFO. Faults with 3 frames vs 4 frames:", "9 vs 10", ["10 vs 9", "9 vs 8", "12 vs 10"], "The classic Belady example."],
["Two ways to implement LRU (per the slides):", "Counters (time-of-use) and a stack of page numbers", ["Queue and random", "Dirty bit and valid bit", "TLB and cache"], "In the stack, the LRU page is at the bottom."],
["LRU is approximated in hardware with a:", "Reference (use) bit", ["Dirty bit only", "Parity bit", "Sign bit"], "Set when the page is referenced."],
["Segmentation divides a program into:", "Variable-size logical units (segments)", ["Fixed-size pages", "Cache lines", "Sectors"], "Code, data, stack."],
["Paging can suffer from _____ fragmentation; segmentation from _____ fragmentation.", "Internal; external", ["External; internal", "No; no", "External; no"], "Fixed vs variable sizes."],
["128 segments, 32 pages per segment, 4K words per page. Logical address length:", "24 bits", ["22 bits", "20 bits", "32 bits"], "7 + 5 + 12."],
["Same system: physical memory of 4K blocks of 4K words. Physical address length:", "24 bits", ["12 bits", "16 bits", "20 bits"], "12 + 12."],
["In segmented paging, the logical address is divided into:", "Segment | Page | Word", ["Tag | Index | Word", "Block | Line", "Page | Segment | Offset | Tag"], "Two-level mapping."],
["The dirty (modified) bit is used to:", "Write a victim page back to disk only if it was changed", ["Show that the page is in memory", "Mark the page read-only", "Count references"], "Saves disk writes."],
["Memory protection is usually done with:", "Access-rights bits (read/write/execute) in segment or page descriptors", ["The cache hit ratio", "Interleaving", "The TLB size only"], "Mano's protection field."],
["In the LRU stack implementation, the least recently used page is:", "At the bottom of the stack", ["On top of the stack", "In the middle", "Not in the stack"], "Referenced pages move to the top."],
["A victim page is chosen when:", "A page fault occurs and no frame is free", ["Every memory access", "The cache hits", "The program terminates"], "Replacement is needed."]
]
}
]});
