/* CAO Lab: list view of the roadmap (roadmap.sh style, ordered by the EST syllabus).
   Topics open their blueprint cheat sheet; done state comes from LAB.progress. */
(function(){
"use strict";
const U = LAB.u, esc = U.esc, store = U.store;
const UNITS = (window.CAO ? CAO.units : []).slice().sort((a, b) => a.num - b.num);
const TOPICS = {}; UNITS.forEach(u => u.topics.forEach(t => { t.unit = u; TOPICS[t.id] = t; }));
const ORDER = UNITS.flatMap(u => u.topics.map(t => t.id));

/* EST syllabus (syllabus.png): unit heading + each listed item mapped to the topic that covers it */
const SYL = {
  1: { name: "Basics of Computer Architecture", items: [["Number system & code conversion","1.1"],["Logic gates","1.4"],["Flip-flops","1.7"],["Multiplexer","1.8"],["De-multiplexer","1.8"],["Decoder","1.9"],["Encoder","1.9"],["IEEE 754 · 32/64-bit","1.3"]] },
  2: { name: "Register Transfer & Micro-operations", items: [["Register transfer language","2.1"],["Register transfer","2.1"],["Bus & memory transfer","2.2"],["Arithmetic micro-ops","2.3"],["Logic micro-ops","2.4"],["Shift micro-ops","2.5"],["Design of ALU","2.6"],["Three-state buffer","2.2"],["Binary adder","2.3"],["Binary incrementer","2.3"]] },
  3: { name: "Basic Computer Organization", items: [["Instruction codes","3.1"],["Computer instructions","3.3"],["Timing & control","3.4"],["Instruction cycle","3.5"],["Memory-reference instr.","3.6"],["Register-reference instr.","3.7"],["I/O-reference instr.","3.7"],["Interrupts","3.8"],["Complete computer & design","3.9"],["Direct & indirect address","3.1"]] },
  4: { name: "Central Processing Unit", items: [["General register organization","4.1"],["Stack organization","4.2"],["Instruction format","4.3"],["Addressing modes","4.4"],["Data transfer & manipulation","4.5"],["Program control","4.6"],["RISC · CISC","4.8"],["Register & memory stack","4.2"],["Software & hardware interrupt","4.7"]] },
  5: { name: "Pipelining & Computer Arithmetic", items: [["Booth multiplication","5.7"],["Instruction pipeline","5.2"],["Data pipeline","5.3"],["RISC pipeline","5.4"],["Dependencies","5.5"],["Pipeline hazards","5.6"]] },
  6: { name: "Memory Unit", items: [["Memory hierarchy","6.1"],["Processor vs memory speed","6.1"],["High-speed memories","6.2"],["Main memory","6.2"],["Cache memory","6.3"],["Associative memory","6.6"],["Interleaving","6.7"],["Virtual memory","6.8"],["Memory management","6.9"],["Direct mapping","6.4"],["Set-associative mapping","6.5"]] },
  7: { name: "Multiprocessors & I/O", items: [["Inter-processor arbitration","7.7"],["Inter-processor comm. & sync","7.8"],["Peripheral devices","7.1"],["I/O interface","7.1"],["Data transfer schemes","7.3"],["Program control","7.3"],["Sync & async transfer","7.2"],["Interrupt","7.4"],["DMA transfer","7.5"],["I/O processor","7.6"]] }
};
const inSyllabus = id => Object.values(SYL).some(s => s.items.some(i => i[1] === id));

let hooks = {};
const view = document.getElementById("rmView");
const unitsEl = document.getElementById("rmUnits");
const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

const shortTitle = t => {
  let s = t.title.split(/[:(]/)[0].replace(/\s*&\s*/g, " & ").trim();
  return s;
};
const related = id => ({
  sims: LAB.sims.filter(x => x.sheet === id),
  diagrams: LAB.diagrams.filter(x => x.sheet === id),
  nums: LAB.nums.filter(x => x.sheet === id)
});

/* key ideas per topic: section headings first, then short bold terms (same rule as the Quiz-2 page) */
function keyIdeas(t){
  const tpl = document.createElement("template"); tpl.innerHTML = t.sheet;
  const out = [], seen = new Set();
  const add = (kind, idx, text) => {
    text = text.replace(/\s+/g, " ").trim();
    text = text.charAt(0).toUpperCase() + text.slice(1);
    const k = text.toLowerCase();
    if (!text || seen.has(k) || out.length >= 6) return;
    seen.add(k); out.push({ kind, idx, text });
  };
  tpl.content.querySelectorAll("h4").forEach((h, i) => add("h", i, h.textContent.length > 34 ? h.textContent.split(/[:(]/)[0] : h.textContent));
  tpl.content.querySelectorAll("b").forEach((b, i) => {
    const s = b.textContent.trim();
    if (out.length < 5 && s.length >= 3 && s.length <= 26 && !/^[\d\s.,%=+\-×*/→←]+$/.test(s) && !b.closest(".formula,table,.tip")) add("b", i, s);
  });
  return out;
}

function render(){
  unitsEl.innerHTML = UNITS.map(u => {
    const syl = SYL[u.num] || { name: u.title, items: [] };
    const nSims = LAB.sims.filter(s => s.unit === u.num).length, nDiag = LAB.diagrams.filter(s => s.unit === u.num).length, nNum = LAB.nums.filter(s => s.unit === u.num).length;
    return `
    <section class="rm-unit" id="rm-u${u.num}" style="--uc:${LAB.UCOLOR[u.num]}">
      <svg class="rm-svg" aria-hidden="true"></svg>
      <h2 class="rm-title" data-spine><span class="rm-un">Unit ${u.num}</span>${esc(syl.name)}
        <span class="rm-syl" aria-label="Syllabus items">${syl.items.map(([label, id]) => `<button class="rm-tag" data-open="${id}" title="Covered in ${id} ${esc(TOPICS[id] ? TOPICS[id].title : "")}">${esc(label)}</button>`).join("")}</span>
      </h2>
      ${u.topics.map((t, ti) => {
        const ideas = keyIdeas(t).map(k => `<button class="rm-sub" data-open="${t.id}" data-kind="${k.kind}" data-idx="${k.idx}">${esc(k.text)}</button>`);
        const half = Math.ceil(ideas.length / 2);
        const left = ti % 2 ? ideas.slice(half) : ideas.slice(0, half);
        const right = ti % 2 ? ideas.slice(0, half) : ideas.slice(half);
        const r = related(t.id), extras = r.sims.length + r.diagrams.length + r.nums.length;
        return `
      <div class="rm-row ${LAB.progress.isDone(t.id) ? "done" : ""}" data-row="${t.id}">
        <div class="rm-col l">${left.join("")}</div>
        <button class="rm-node" data-open="${t.id}" data-spine>
          <span class="rm-check">${CHECK}</span>
          <span class="nid">${t.id}${inSyllabus(t.id) ? "" : " · extra"}</span>${esc(t.title)}
          ${extras ? `<span class="rm-badge" title="${r.sims.length} sims · ${r.diagrams.length} diagrams · ${r.nums.length} numerical types">${extras} practice</span>` : ""}
        </button>
        <div class="rm-col r">${right.join("")}</div>
      </div>`;
      }).join("")}
      <div class="rm-end" data-spine>
        ${nSims ? `<button data-go="sims/${LAB.sims.find(s => s.unit === u.num).id}">${nSims} sims</button>` : ""}
        ${nDiag ? `<button data-go="diagrams/${LAB.diagrams.find(s => s.unit === u.num).id}">${nDiag} diagrams</button>` : ""}
        ${nNum ? `<button class="main" data-go="nums/mix:${u.num}">Unit ${u.num} mixed numericals →</button>` : ""}
      </div>
    </section>`;
  }).join("");
  document.getElementById("rmJump").innerHTML = UNITS.map(u => `<button data-unit="${u.num}" style="--uc:${LAB.UCOLOR[u.num]}"><i></i>Unit ${u.num}</button>`).join("");
  refreshProgress();
  queueDraw();
}

/* connectors: solid spine through topics, dotted curves to key ideas */
function drawRoadmap(){
  if (view.hidden) return;
  const wide = matchMedia("(min-width:761px)").matches;
  unitsEl.querySelectorAll(".rm-unit").forEach(sec => {
    const svg = sec.querySelector(".rm-svg");
    const R = sec.getBoundingClientRect();
    const rel = el => { const r = el.getBoundingClientRect(); return { l: r.left - R.left, r: r.right - R.left, t: r.top - R.top, b: r.bottom - R.top, cx: (r.left + r.right) / 2 - R.left, cy: (r.top + r.bottom) / 2 - R.top }; };
    const sp = [...sec.querySelectorAll("[data-spine]")].map(rel);
    let h = "";
    if (sp.length > 1) { const x = sp[1].cx; h += `<path class="spine" d="M${x} ${sp[0].b} V${sp[sp.length - 1].t}"/>`; }
    if (wide) {
      sec.querySelectorAll(".rm-row").forEach(row => {
        const n = rel(row.querySelector(".rm-node"));
        row.querySelectorAll(".rm-col.l .rm-sub").forEach(c => { const a = rel(c), m = (a.r + n.l) / 2; h += `<path class="twig" d="M${a.r + 3} ${a.cy} C${m} ${a.cy} ${m} ${n.cy} ${n.l - 3} ${n.cy}"/>`; });
        row.querySelectorAll(".rm-col.r .rm-sub").forEach(c => { const a = rel(c), m = (a.l + n.r) / 2; h += `<path class="twig" d="M${n.r + 3} ${n.cy} C${m} ${n.cy} ${m} ${a.cy} ${a.l - 3} ${a.cy}"/>`; });
      });
    }
    svg.innerHTML = h;
  });
}
let drawQueued = false;
const queueDraw = () => { if (drawQueued) return; drawQueued = true; requestAnimationFrame(() => { drawQueued = false; drawRoadmap(); }); };
new ResizeObserver(queueDraw).observe(unitsEl);
if (document.fonts) document.fonts.ready.then(queueDraw);

function refreshProgress(){
  const n = ORDER.length, d = LAB.progress.count(ORDER);
  document.getElementById("rmProg").textContent = d + " / " + n + " done";
  document.getElementById("rmBar").style.width = (100 * d / n) + "%";
}
LAB.progress.on((id, on) => {
  const row = unitsEl.querySelector(`[data-row="${id}"]`); if (row) row.classList.toggle("done", on);
  refreshProgress();
});
function open(id, kind, idx){ if (hooks.onOpen) hooks.onOpen(id, kind, idx); }

unitsEl.addEventListener("click", e => {
  const o = e.target.closest("[data-open]");
  if (o) return open(o.dataset.open, o.dataset.kind, o.dataset.idx != null ? +o.dataset.idx : null);
});
document.getElementById("rmJump").addEventListener("click", e => {
  const b = e.target.closest("[data-unit]"); if (b) scrollToUnit(+b.dataset.unit);
});
function scrollToUnit(n){
  const el = document.getElementById("rm-u" + n); if (!el) return;
  el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  const title = el.querySelector(".rm-title"); title.classList.add("flash"); setTimeout(() => title.classList.remove("flash"), 1700);
}

LAB.roadmap = {
  init(h){ hooks = Object.assign(hooks, h); render(); },
  show(){ if (view.hidden) { view.hidden = false; queueDraw(); } },
  hide(){ view.hidden = true; },
  scrollToUnit, redraw: queueDraw
};
})();
