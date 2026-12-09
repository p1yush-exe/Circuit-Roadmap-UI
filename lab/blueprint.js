/* CAO Lab: full-screen blueprint cheat sheet.
   Each sheet's sections (split at <h4>) become drawing panels; the topic's labelling diagrams are drawn in
   with their answers filled in. The sheet picks the column count that fits the screen best, scales to fit
   (nothing clipped, no dragging needed), and any panel can be zoomed into. */
(function(){
"use strict";
const U = LAB.u, S = LAB.svg, esc = U.esc;
const UNITS = (window.CAO ? CAO.units : []).slice().sort((a, b) => a.num - b.num);
const TOPICS = {}; UNITS.forEach(u => u.topics.forEach(t => { t.unit = u; TOPICS[t.id] = t; }));
const ORDER = UNITS.flatMap(u => u.topics.map(t => t.id));
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const COL = 380, GAP = 18, PAD = 30;
const UNAME = { 1: "BASICS OF COMP. ARCH.", 2: "REG. TRANSFER & MICRO-OPS", 3: "BASIC COMPUTER ORG.", 4: "CENTRAL PROCESSING UNIT", 5: "PIPELINING & ARITHMETIC", 6: "MEMORY UNIT", 7: "MULTIPROCESSORS & I/O" };

const root = document.createElement("div");
root.className = "bp"; root.hidden = true;
root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-labelledby", "bpTitle");
root.innerHTML = `
  <div class="bp-bar">
    <button class="bp-btn" data-a="close"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Board</button>
    <span class="bp-dwg" id="bpTitle"></span>
    <span class="bp-note" id="bpNote"></span>
    <span class="bp-sp"></span>
    <button class="bp-btn" data-a="fit" id="bpFit">Fit sheet</button>
    <button class="bp-btn" data-a="done" id="bpDone"></button>
    <button class="bp-btn" data-a="prev" id="bpPrev"></button>
    <button class="bp-btn" data-a="next" id="bpNext"></button>
  </div>
  <div class="bp-stage" id="bpStage"><div class="bp-sheet" id="bpSheet"></div></div>`;
document.body.appendChild(root);
const stage = root.querySelector("#bpStage"), sheet = root.querySelector("#bpSheet");
let cur = null, view = { s: 1, x: 0, y: 0 }, fitView = null, focus = null, lastFocusEl = null, hooks = {};

function sections(t){
  const tpl = document.createElement("template"); tpl.innerHTML = t.sheet;
  const out = []; let sec = { title: "Key ideas", html: "" };
  [...tpl.content.childNodes].forEach(n => {
    if (n.nodeName === "H4") { if (sec.html.replace(/\s+/g, "")) out.push(sec); sec = { title: n.textContent, html: "" }; }
    else sec.html += n.nodeType === 1 ? n.outerHTML : (n.textContent.trim() ? `<p>${esc(n.textContent)}</p>` : "");
  });
  if (sec.html.replace(/\s+/g, "")) out.push(sec);
  return out;
}
function diagramPanel(D){
  const d = LAB.mkDiagram(D.w, D.h); D.build(d);
  const labels = d.slots.map(s => `<span class="bp-lab" style="left:${s.x / D.w * 100}%;top:${s.y / D.h * 100}%;width:${s.w / D.w * 100}%;height:${s.h / D.h * 100}%">${esc(s.ans)}</span>`).join("");
  return `<div class="bp-dg"><div class="bp-dgin" style="--k:${(1150 / D.w).toFixed(3)}">${S.wrap(D.w, D.h, d.s)}${labels}</div></div><p class="bp-cap">${esc(D.desc.split(".")[0])}.</p>`;
}

function build(id){
  const t = TOPICS[id], secs = sections(t);
  const diags = LAB.diagrams.filter(D => D.sheet === id), extras = ((LAB.bpExtra || {})[id] || []);
  const unitTopics = t.unit.topics.map(x => x.id), idx = unitTopics.indexOf(id) + 1;
  let k = 0;
  const panels = [];
  secs.forEach((s, i) => {
    panels.push(`<section class="bp-p${i === 0 ? " lead" : ""}" data-p="${k}"><header><h3><b>${LETTERS[k]}</b> · ${esc(s.title)}</h3><button class="bp-z" data-z="${k}" aria-label="Zoom into ${esc(s.title)}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></header><div class="bp-body">${s.html}</div></section>`);
    k++;
    if (i === 0) diags.forEach(D => {
      panels.push(`<section class="bp-p dg" data-p="${k}" data-span="${D.w >= 560 ? 2 : 1}"><header><h3><b>${LETTERS[k]}</b> · ${esc(D.title)}</h3><button class="bp-z" data-z="${k}" aria-label="Zoom into ${esc(D.title)}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></header>${diagramPanel(D)}</section>`);
      k++;
    });
    if (i === 0) ((LAB.bpExtra || {})[id] || []).forEach(E => {
      panels.push(`<section class="bp-p dg" data-p="${k}" data-span="${E.span ? 2 : 1}"><header><h3><b>${LETTERS[k]}</b> · ${esc(E.title)}</h3><button class="bp-z" data-z="${k}" aria-label="Zoom into ${esc(E.title)}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></header><div class="bp-dgx">${E.svg}</div>${E.cap ? `<p class="bp-cap">${esc(E.cap)}</p>` : ""}</section>`);
      k++;
    });
  });
  panels.push(`<section class="bp-p tb" aria-label="Title block"><div><span>DWG NO.</span><b>${id}</b></div><div><span>UNIT</span><b>${t.unit.num} · ${UNAME[t.unit.num] || ""}</b></div><div><span>SHEET</span><b>${idx} OF ${unitTopics.length}</b></div><div><span>REF</span><b>MANO · SLIDES</b></div><div><span>COURSE</span><b>UCS510 CAO</b></div><div><span>STATUS</span><b>${LAB.progress.isDone(id) ? "DONE ✓" : "TO LEARN"}</b></div></section>`);
  sheet.innerHTML = `<div class="bp-h"><h2>${esc(t.title.toUpperCase())}</h2><span>DWG ${id} · ${secs.length} parts${diags.length + extras.length ? " · " + (diags.length + extras.length) + " drawing" + (diags.length + extras.length > 1 ? "s" : "") : ""}</span></div><div class="bp-cols">${panels.join("")}</div>`;
}

/* masonry: measure each panel at one and two column widths, then try 1–7 columns and keep the layout
   that fits the viewport at the largest scale */
function measure(cols){
  return [...cols.children].map(p => {
    p.style.position = "absolute"; p.style.left = "0"; p.style.top = "0";
    const span = p.dataset.span === "2" ? 2 : 1;
    p.style.width = COL + "px"; const h1 = p.offsetHeight;
    let h2 = h1; if (span === 2) { p.style.width = (2 * COL + GAP) + "px"; h2 = p.offsetHeight; }
    return { p, span, h1, h2 };
  });
}
function place(ms, n){
  const H = Array(n).fill(0), out = [];
  ms.forEach(m => {
    const span = m.span === 2 && n >= 2 ? 2 : 1, h = span === 2 ? m.h2 : m.h1;
    let best = 0, bv = Infinity;
    for (let i = 0; i + span <= n; i++) { const v = Math.max(...H.slice(i, i + span)); if (v < bv - 0.5) { bv = v; best = i; } }
    for (let i = best; i < best + span; i++) H[i] = bv + h + GAP;
    out.push({ m, left: best * (COL + GAP), top: bv, span });
  });
  return { out, height: Math.max(...H) - GAP };
}
let measured = null;
function layout(){
  const vw = stage.clientWidth, vh = stage.clientHeight; if (!vw || !vh) return;
  const cols = sheet.querySelector(".bp-cols");
  if (!measured || measured.id !== cur) measured = { id: cur, ms: measure(cols) };
  const head = sheet.querySelector(".bp-h"), hH = head.offsetHeight + 18;
  let best = null;
  for (let n = 1; n <= 7; n++) {
    const L = place(measured.ms, n), w = n * COL + (n - 1) * GAP + PAD * 2, h = PAD * 2 + hH + L.height;
    const sc = Math.min((vw - 24) / w, (vh - 24) / h);
    if (!best || sc > best.s + 0.002) best = { n, w, h, s: sc, L };
  }
  best.L.out.forEach(o => { o.m.p.style.width = (o.span * COL + (o.span - 1) * GAP) + "px"; o.m.p.style.left = o.left + "px"; o.m.p.style.top = o.top + "px"; });
  cols.style.height = best.L.height + "px";
  sheet.style.width = best.w + "px";
  fitView = { s: best.s, x: (vw - best.w * best.s) / 2, y: (vh - best.h * best.s) / 2 };
  if (focus == null) setView(fitView, true); else zoomTo(focus, true);
}
function setView(v, instant){
  view = { ...v };
  sheet.style.transition = instant ? "none" : "transform .55s cubic-bezier(.2,.8,.2,1)";
  sheet.style.transform = `translate(${v.x}px, ${v.y}px) scale(${v.s})`;
  const atFit = fitView && Math.abs(v.s - fitView.s) < 0.001;
  root.querySelector("#bpFit").setAttribute("aria-pressed", String(!!atFit));
  root.querySelector("#bpNote").textContent = atFit ? "whole sheet fits · ⤢ zooms a part · wheel zooms · drag pans when zoomed" : focus != null ? "zoomed into " + LETTERS[focus] + " · Fit sheet to see everything" : "drag to pan · Fit sheet to see everything";
}
function zoomTo(k, instant){
  const p = sheet.querySelector(`.bp-p[data-p="${k}"]`); if (!p) return;
  focus = k;
  const vw = stage.clientWidth, vh = stage.clientHeight;
  const par = p.offsetParent === sheet ? { offsetLeft: 0, offsetTop: 0 } : p.offsetParent;
  const x = p.offsetLeft + par.offsetLeft, y = p.offsetTop + par.offsetTop, w = p.offsetWidth, h = p.offsetHeight;
  const s = Math.min(3.2, (vw - 48) / w, (vh - 48) / h);
  setView({ s, x: vw / 2 - (x + w / 2) * s, y: vh / 2 - (y + h / 2) * s }, instant);
}

function open(id, h){
  const t = TOPICS[id]; if (!t) return;
  hooks = h || hooks;
  if (root.hidden) lastFocusEl = document.activeElement;
  cur = id; focus = null;
  root.style.setProperty("--uc", LAB.UCOLOR[t.unit.num]);
  root.querySelector("#bpTitle").textContent = `DWG ${id} · ${t.title.toUpperCase()}`;
  const i = ORDER.indexOf(id), pv = ORDER[i - 1], nx = ORDER[i + 1];
  const prev = root.querySelector("#bpPrev"), next = root.querySelector("#bpNext");
  prev.textContent = pv ? "← " + pv : ""; prev.hidden = !pv; prev.setAttribute("aria-label", pv ? "Previous sheet: " + pv + " " + TOPICS[pv].title : "");
  next.textContent = nx ? nx + " →" : ""; next.hidden = !nx; next.setAttribute("aria-label", nx ? "Next sheet: " + nx + " " + TOPICS[nx].title : "");
  syncDone();
  build(id); measured = null;
  root.hidden = false; document.body.classList.add("bp-open");
  requestAnimationFrame(() => { layout(); root.querySelector('[data-a="close"]').focus({ preventScroll: true }); });
  if (document.fonts) document.fonts.ready.then(() => { if (cur === id) { measured = null; layout(); } });
  if (hooks.onOpen) hooks.onOpen(id);
}
function close(silent){
  if (root.hidden) return;
  root.hidden = true; document.body.classList.remove("bp-open");
  const id = cur; cur = null;
  if (lastFocusEl && document.contains(lastFocusEl)) lastFocusEl.focus({ preventScroll: true });
  if (!silent && hooks.onClose) hooks.onClose(id);
}
function syncDone(){
  const b = root.querySelector("#bpDone"), on = cur && LAB.progress.isDone(cur);
  b.textContent = on ? "✓ Done" : "Mark done"; b.classList.toggle("on", !!on);
}

root.addEventListener("click", e => {
  const z = e.target.closest("[data-z]");
  if (z) { const k = +z.dataset.z; focus === k ? (focus = null, setView(fitView)) : zoomTo(k); return; }
  const b = e.target.closest("[data-a]"); if (!b) return;
  const a = b.dataset.a, i = ORDER.indexOf(cur);
  if (a === "close") close();
  else if (a === "fit") { focus = null; setView(fitView); }
  else if (a === "done") { LAB.progress.toggle(cur, "sheet"); }
  else if (a === "prev" && ORDER[i - 1]) open(ORDER[i - 1]);
  else if (a === "next" && ORDER[i + 1]) open(ORDER[i + 1]);
});
sheet.addEventListener("dblclick", e => { const p = e.target.closest(".bp-p[data-p]"); if (p) zoomTo(+p.dataset.p); });
stage.addEventListener("wheel", e => {
  e.preventDefault();
  const r = stage.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
  const s = U.clamp(view.s * Math.exp(-e.deltaY * 0.0015), fitView ? fitView.s * 0.9 : 0.2, 4);
  focus = null;
  setView({ s, x: mx - (mx - view.x) * s / view.s, y: my - (my - view.y) * s / view.s }, true);
}, { passive: false });
let drag = null;
stage.addEventListener("pointerdown", e => { if (e.button !== 0 || e.target.closest("button,a,input")) return; drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, moved: false }; });
window.addEventListener("pointermove", e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 4) return;
  if (fitView && view.s <= fitView.s + 0.001) return;   // nothing to pan at fit
  drag.moved = true; stage.classList.add("grab");
  setView({ s: view.s, x: drag.vx + dx, y: drag.vy + dy }, true);
});
window.addEventListener("pointerup", () => { drag = null; stage.classList.remove("grab"); });
document.addEventListener("keydown", e => {
  if (root.hidden) return;
  if (e.key === "Escape") { e.preventDefault(); if (focus != null || (fitView && view.s !== fitView.s)) { focus = null; setView(fitView); } else close(); }
  else if (e.key === "ArrowRight" && !e.target.matches("input")) { const i = ORDER.indexOf(cur); if (ORDER[i + 1]) open(ORDER[i + 1]); }
  else if (e.key === "ArrowLeft" && !e.target.matches("input")) { const i = ORDER.indexOf(cur); if (ORDER[i - 1]) open(ORDER[i - 1]); }
});
new ResizeObserver(() => { if (!root.hidden) layout(); }).observe(stage);
LAB.progress.on(id => { if (id === cur) { syncDone(); const tb = sheet.querySelector(".tb div:last-child b"); if (tb) tb.textContent = LAB.progress.isDone(id) ? "DONE ✓" : "TO LEARN"; } });

LAB.blueprint = { open, close, isOpen: () => !root.hidden, current: () => cur };
})();
