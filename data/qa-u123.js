/* Recall questions for Units 1–3 (the Unit 4–7 sheets carry their own banks in t.q).
   Shape: LAB_QA[topicId] = [[question, answer, note?], …]. Answers follow Mano and the course slides. */
window.LAB_QA = {
"1.1": [
  ["Which view is computer architecture: the programmer's (instruction set, data formats, addressing) or the hardware's?", "The programmer's view. Organization is how the hardware implements it."],
  ["Convert 239₁₀ to binary.", "1110 1111₂", "Divide by 2 repeatedly and read the remainders bottom-up."],
  ["Convert 650₁₀ to hexadecimal.", "28A₁₆", "650 = 2·256 + 8·16 + 10."],
  ["Write 1011 0100 0011₂ in hex.", "B43₁₆", "Group 4 bits from the binary point."],
  ["Convert 0.0625₁₀ to binary.", "0.0001₂", "Multiply by 2 repeatedly and read the integer parts top-down."],
  ["Gray code of binary 1011?", "1110", "g3 = b3, then gi = bi+1 ⊕ bi."],
  ["Write 59₁₀ in BCD and in Excess-3.", "BCD 0101 1001 · Excess-3 1000 1100", "Excess-3 adds 3 (0011) to each BCD digit."]
],
"1.2": [
  ["Range of an 8-bit 2's-complement number?", "−128 to +127", "−2ⁿ⁻¹ … 2ⁿ⁻¹ − 1"],
  ["−4 in 4-bit sign-magnitude, 1's and 2's complement?", "1100 · 1011 · 1100"],
  ["2's complement of 0110 1000?", "1001 1000", "Copy up to the first 1 from the right, invert the rest."],
  ["Which signed representation has only one zero?", "2's complement"],
  ["When does 2's-complement addition overflow?", "When the carry into the sign bit differs from the carry out of it: two same-sign operands give an opposite-sign result."]
],
"1.3": [
  ["IEEE 754 single precision: field widths and bias?", "1 sign · 8 exponent · 23 fraction · bias 127"],
  ["IEEE 754 double precision: field widths and bias?", "1 sign · 11 exponent · 52 fraction · bias 1023"],
  ["Value of a normalised single-precision number?", "(−1)ˢ × 1.F × 2^(E − 127)"],
  ["Encode 4.5 in single precision (hex).", "40900000₁₆", "4.5 = 1.001₂ × 2², E = 129 = 1000 0001."],
  ["Exponent all 1s with fraction 0 means?", "±∞ (fraction ≠ 0 means NaN)"]
],
"1.4": [
  ["Which two gates are universal?", "NAND and NOR"],
  ["De Morgan: (AB)′ = ? and (A + B)′ = ?", "A′ + B′ · A′B′"],
  ["When is an XOR output 1?", "When the inputs differ (an odd number of 1s)."],
  ["Simplify A + AB.", "A", "Absorption."],
  ["Simplify A + A′B.", "A + B"]
],
"1.5": [
  ["Order of the row/column labels on a 4-variable K-map?", "Gray code: 00, 01, 11, 10"],
  ["Which group sizes are allowed?", "Powers of two (1, 2, 4, 8, 16), rectangular, wrapping round the edges"],
  ["Simplify F(x, y, z) = Σ(2, 3, 4, 5).", "x′y + xy′  (= x ⊕ y)"],
  ["What does a don't-care let you do?", "Count it as 1 or 0, whichever gives bigger groups."],
  ["How do you get the POS form from a K-map?", "Group the 0s to get F′ in SOP, then complement it with De Morgan."]
],
"1.6": [
  ["Half adder outputs?", "S = A ⊕ B · C = AB"],
  ["Full adder outputs?", "S = x ⊕ y ⊕ z · C = xy + xz + yz"],
  ["Full adder carry as a sum of minterms?", "Σ(3, 5, 6, 7)", "The majority function."],
  ["A full adder from half adders needs?", "2 half adders + 1 OR gate"]
],
"1.7": [
  ["JK flip-flop with J = K = 1?", "It toggles: Q⁺ = Q′"],
  ["Characteristic equation of a D flip-flop?", "Q⁺ = D"],
  ["Characteristic equation of a T flip-flop?", "Q⁺ = T ⊕ Q"],
  ["Which SR input combination is not allowed?", "S = R = 1"],
  ["JK excitation for Q: 0 → 1?", "J = 1, K = X"]
],
"1.8": [
  ["Select lines on an 8 × 1 MUX?", "3"],
  ["Output of a 4 × 1 MUX?", "Y = S1′S0′I0 + S1′S0I1 + S1S0′I2 + S1S0I3"],
  ["Smallest MUX that implements any 3-variable function?", "4 × 1: two variables on the selects, the third as x, x′, 0 or 1 on the inputs"],
  ["What does a DEMUX do?", "Routes one input to one of 2ⁿ outputs chosen by n select lines."]
],
"1.9": [
  ["What are a 3 × 8 decoder's outputs?", "The 8 minterms of its 3 inputs"],
  ["Build a full adder with a 3 × 8 decoder: which outputs feed each OR gate?", "S = Σ(1, 2, 4, 7) · C = Σ(3, 5, 6, 7)"],
  ["What does a priority encoder add over a plain encoder?", "With several inputs at 1 it outputs the highest-priority input's code, plus a valid bit V."],
  ["How many 2 × 4 decoders with enable make a 3 × 8 decoder?", "Two: the third input drives their enables."]
],
"2.1": [
  ["Meaning of P: R2 ← R1?", "If control P = 1, copy R1 into R2 at the next clock edge."],
  ["What does a comma between two microoperations mean?", "They happen in the same clock pulse."],
  ["Why is R1 ← R2, R1 ← R3 illegal?", "One register cannot load two values in the same clock."],
  ["Notation for bits 0–7 of R2?", "R2(0–7)"]
],
"2.2": [
  ["Common bus for 4 registers of 4 bits built from MUXes?", "4 multiplexers of 4 × 1 (one per bit), 2 select lines"],
  ["Bus for 8 registers of 16 bits from MUXes?", "16 multiplexers of 8 × 1, 3 select lines"],
  ["Three-state buffer with control = 0 outputs?", "High impedance: it is disconnected from the bus."],
  ["Memory read and write in RTL?", "Read: DR ← M[AR] · Write: M[AR] ← R1"]
],
"2.3": [
  ["What does R3 ← R1 + R2′ + 1 compute?", "R1 − R2 (2's-complement subtraction)"],
  ["In the 4-bit adder-subtractor, what does M = 1 do?", "XORs every B bit with 1 and sets C0 = 1, so the circuit gives A − B."],
  ["An n-bit binary adder is built from?", "n full adders chained through their carries"],
  ["A binary incrementer is built from?", "n half adders, the first one adding 1"],
  ["Mano's arithmetic circuit: S1S0 = 11 with Cin = 0 gives?", "D = A − 1 (decrement)", "Y is all 1s, so A + 1111 = A − 1."]
],
"2.4": [
  ["Selective set uses which operation?", "A ← A ∨ B"],
  ["Selective complement?", "A ← A ⊕ B"],
  ["Selective clear?", "A ← A ∧ B′"],
  ["Mask?", "A ← A ∧ B: clears the bits of A where B is 0"],
  ["How many logic functions of two variables exist?", "16"]
],
"2.5": [
  ["When does an arithmetic shift left overflow?", "When the sign changes: Vs = Rn−1 ⊕ Rn−2"],
  ["ashr of 1100 (4-bit)?", "1110: the sign bit is copied"],
  ["Circular shift left of 1011?", "0111"],
  ["What does a logical shift right put in the leftmost bit?", "0"]
],
"2.6": [
  ["Mano's ALSU: what do S3S2 choose?", "00 arithmetic · 01 logic · 10 shift right · 11 shift left"],
  ["ALSU logic unit: S1S0 = 00, 01, 10, 11 give?", "AND · OR · XOR · complement A"],
  ["How many selection inputs does Mano's ALSU have?", "Five: S3, S2, S1, S0 and Cin"]
],
"3.1": [
  ["How are the 16 bits of a basic-computer instruction split?", "I = bit 15 · opcode = bits 12–14 · address = bits 0–11"],
  ["What is the effective address?", "The operand's address: the address field when direct, M[address] when indirect."],
  ["With I = 1, how many memory reads to reach the operand?", "Two: one for the effective address, one for the operand"],
  ["Size of the basic computer's memory?", "4096 words × 16 bits"]
],
"3.2": [
  ["Bus select S2S1S0 = 111 puts what on the bus?", "The memory word M[AR]", "001 AR · 010 PC · 011 DR · 100 AC · 101 IR · 110 TR"],
  ["Which registers are only 12 bits wide?", "AR and PC"],
  ["What is TR used for?", "Temporary storage, e.g. saving PC in the interrupt cycle"],
  ["How many registers does the basic computer have?", "Nine: AR, PC, DR, AC, IR, TR, INPR, OUTR, SC"]
],
"3.3": [
  ["Opcode 111 with I = 1 is which format?", "Input-output instruction (hex Fxxx)"],
  ["Which instruction is hex 7800?", "CLA: clear AC"],
  ["Hex 1xxx and 9xxx are?", "ADD direct and ADD indirect (opcode 001, I = 0 / 1)"],
  ["Which instruction is hex 7001?", "HLT: S ← 0"]
],
"3.4": [
  ["How many timing signals does the 4-bit SC decode into?", "16: T0 to T15"],
  ["What returns SC to 0?", "Its CLR input, asserted at the last step of every instruction (SC ← 0)"],
  ["Parts of the hardwired control unit?", "IR, a 3 × 8 opcode decoder, the I flip-flop, the 4-bit SC with a 4 × 16 decoder, and control logic gates"]
],
"3.5": [
  ["Fetch, T0: which microoperation runs?", "R′T0: AR ← PC"],
  ["Fetch, T1: write both microoperations.", "R′T1: IR ← M[AR], PC ← PC + 1"],
  ["Decode, T2: what three things happen?", "D0–D7 ← decode IR(12–14), AR ← IR(0–11), I ← IR(15)"],
  ["At T3, D7 = 0 and I = 1. What executes?", "AR ← M[AR] (indirect: fetch the effective address)"],
  ["At T3, D7 = 1 and I = 0. What kind of instruction is it?", "Register-reference: executes at T3, bits B0–B11 choose the operation"]
],
"3.6": [
  ["LDA, cycle by cycle?", "D2T4: DR ← M[AR] · D2T5: AC ← DR, SC ← 0"],
  ["STA?", "D3T4: M[AR] ← AC, SC ← 0"],
  ["BUN?", "D4T4: PC ← AR, SC ← 0"],
  ["BSA at T4 and T5?", "D5T4: M[AR] ← PC, AR ← AR + 1 · D5T5: PC ← AR, SC ← 0"],
  ["ISZ, cycle by cycle?", "D6T4: DR ← M[AR] · D6T5: DR ← DR + 1 · D6T6: M[AR] ← DR, if DR = 0 then PC ← PC + 1, SC ← 0"]
],
"3.7": [
  ["What does CIR do?", "Circulates AC and E right: AC ← shr AC, AC(15) ← E, E ← AC(0)"],
  ["When does SZA skip?", "When AC = 0 (PC ← PC + 1)"],
  ["Hex code of CMA?", "7200"],
  ["INP microoperations?", "pB11: AC(0–7) ← INPR, FGI ← 0"]
],
"3.8": [
  ["When is the interrupt flip-flop R set?", "T0′T1′T2′(IEN)(FGI + FGO): R ← 1"],
  ["Interrupt cycle, RT0?", "AR ← 0, TR ← PC"],
  ["Interrupt cycle, RT1 and RT2?", "RT1: M[AR] ← TR, PC ← 0 · RT2: PC ← PC + 1, IEN ← 0, R ← 0, SC ← 0"],
  ["Where is the return address saved?", "Memory location 0; the service routine starts at address 1."]
],
"3.9": [
  ["Which terms load AR?", "LD(AR) = R′T0 + R′T2 + D7′IT3"],
  ["Name the basic computer's flip-flops.", "I, S, E, R, IEN, FGI, FGO"],
  ["What drives the 16-bit common bus?", "Seven sources picked by S2S1S0 through the bus encoder: AR, PC, DR, AC, IR, TR, memory"]
]
};
