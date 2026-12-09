/* CAO Lab — app shell: modes, sidebar, cheat sheets, diagram labelling engine, numerical checker */
(function(){
"use strict";
const { u: U, svg: S } = LAB;
const store = U.store, esc = U.esc;
const UNITS = (window.CAO ? CAO.units : []).slice().sort((a, b) => a.num - b.num);
const TOPICS = {}; UNITS.forEach(u => u.topics.forEach(t => { t.unit = u; TOPICS[t.id] = t; }));
const SHEET_ORDER = UNITS.flatMap(u => u.topics.map(t => t.id));

let done = new Set(store.get("caoq2.done", []));
let diagBest = store.get("caolab.diag", {});
let numSolved = store.get("caolab.num", {});
let lastPick = store.get("caolab.last", {});

const MODES = {
  sheets: { label: "Concept roadmap", items: () => SHEET_ORDER.map(id => ({ id, unit: TOPICS[id].unit.num, title: TOPICS[id].title, tid: id })) },
  sims: { label: "Simulations", items: () => LAB.sims },
  diagrams: { label: "Label diagrams", items: () => LAB.diagrams },
  nums: { label: "Numericals", items: () => LAB.nums }
};
const side = document.getElementById("side"), main = document.getElementById("main"), sideSelect = document.getElementById("sideSelect");
let mode = "sims", current = null;

/* ---------- theme ---------- */
const root = document.documentElement;
const savedTheme = store.get("caoq2.theme", null);
if (savedTheme) root.setAttribute("data-theme", savedTheme);
document.getElementById("themeBtn").onclick = () => {
  const cur = root.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const nx = cur === "dark" ? "light" : "dark"; root.setAttribute("data-theme", nx); store.set("caoq2.theme", nx);
};

/* ---------- stats ---------- */
function refreshStats(){
  done = new Set(store.get("caoq2.done", []));
  numSolved = store.get("caolab.num", {});
  document.getElementById("hudBar").style.width = (100 * SHEET_ORDER.filter(id => done.has(id)).length / SHEET_ORDER.length) + "%";
  document.getElementById("stDiag").textContent = LAB.diagrams.filter(d => diagBest[d.id] === 100).length + " / " + LAB.diagrams.length;
  document.getElementById("stNum").textContent = Object.values(numSolved).reduce((a, b) => a + b, 0);
  document.getElementById("stSheet").textContent = SHEET_ORDER.filter(id => done.has(id)).length + " / " + SHEET_ORDER.length;
}

/* ---------- sidebar ---------- */
function badge(m, it){
  if (m === "sheets") return done.has(it.id) ? `<span class="sc good">✓</span>` : "";
  if (m === "diagrams") { const b = diagBest[it.id]; return b != null ? `<span class="sc ${b === 100 ? "good" : ""}">${b}%</span>` : ""; }
  if (m === "nums") { const c = numSolved[it.id]; return c ? `<span class="sc good">×${c}</span>` : ""; }
  return "";
}
function renderSide(){
  const items = MODES[mode].items();
  const units = [...new Set(items.map(i => i.unit))].sort();
  let h = "", o = "";
  if (mode === "nums") {
    h += `<div class="side-group"><button class="side-item special" data-id="mix:all"><span class="nm">Mixed: all units</span></button></div>`;
    o += `<option value="mix:all">Mixed: all units</option>`;
  }
  units.forEach(un => {
    const list = items.filter(i => i.unit === un);
    h += `<div class="side-group" style="--uc:${LAB.UCOLOR[un]}"><div class="side-h"><i></i>Unit ${un} · ${LAB.UNAMES[un]}</div>`;
    o += `<optgroup label="Unit ${un} · ${LAB.UNAMES[un]}">`;
    if (mode === "nums") { h += `<button class="side-item special" data-id="mix:${un}"><span class="nm">Mixed: Unit ${un}</span></button>`; o += `<option value="mix:${un}">Mixed: Unit ${un}</option>`; }
    list.forEach(it => {
      h += `<button class="side-item" data-id="${it.id}">${mode === "sheets" ? `<span class="t-id">${it.id}</span>` : ""}<span class="nm">${esc(it.title)}</span>${badge(mode, it)}</button>`;
      o += `<option value="${it.id}">${mode === "sheets" ? it.id + " · " : ""}${esc(it.title)}</option>`;
    });
    h += `</div>`; o += `</optgroup>`;
  });
  side.innerHTML = h; sideSelect.innerHTML = o;
  markActive();
  const n = items.length;
  document.getElementById("winCount").textContent = n + " " + (mode === "sheets" ? "sheets" : mode === "sims" ? "sims" : mode === "diagrams" ? "diagrams" : "types");
}
function markActive(){
  side.querySelectorAll(".side-item").forEach(b => b.classList.toggle("active", b.dataset.id === current));
  if (current) sideSelect.value = current;
  const a = side.querySelector(".side-item.active"); if (a) { const r = a.getBoundingClientRect(), sr = side.getBoundingClientRect(); if (r.top < sr.top || r.bottom > sr.bottom) a.scrollIntoView({ block: "nearest" }); }
}
side.addEventListener("click", e => { const b = e.target.closest("[data-id]"); if (b) go(mode, b.dataset.id, true); });
sideSelect.addEventListener("change", () => go(mode, sideSelect.value, true));

/* ---------- routing ----------
   board (default): the 3D roadmap; board/<id> opens that topic's question card.
   sheet/<id>: blueprint cheat sheet over the board.
   sims / diagrams / nums / sheets (list view): the slide-over panel. */
const panel = document.getElementById("panel");
const PANEL_TITLES = { sims: "Simulations", diagrams: "Label diagrams", nums: "Numericals", sheets: "List view" };
let boardCard = null;
function setModeUI(){
  document.querySelectorAll("#modes button").forEach(b => b.classList.toggle("on", b.dataset.mode === mode));
  document.querySelectorAll("#jump [data-mode]").forEach(a => a.classList.toggle("on", a.dataset.mode === (mode === "sheet" ? "board" : mode)));
}
function setHash(h){ if (location.hash !== h) history.replaceState(null, "", h); }
function showPanel(on){
  const was = !panel.hidden;
  panel.hidden = !on; document.body.classList.toggle("panel-open", on);
  if (LAB.world) LAB.world.setActive(!on);
  if (on && !was) panel.scrollTop = 0;
}
function go(m, id, scroll){
  if (m === "board" || m === "sheet") {
    if (LAB.blueprint.isOpen() && m === "board") LAB.blueprint.close(true);
    showPanel(false); LAB.numq.hide();
    mode = m === "sheet" ? "sheet" : "board"; setModeUI();
    if (m === "sheet" && TOPICS[id]) { LAB.blueprint.open(id, bpHooks); if (LAB.world) LAB.world.setActive(false); setHash("#sheet/" + id); return; }
    if (id && TOPICS[id]) { if (LAB.world) LAB.world.openCard(id); else pendingCard = id; }
    else if (LAB.world && LAB.world.current() && !id) setHash("#board/" + LAB.world.current());
    if (!id && !(LAB.world && LAB.world.current())) setHash("#board");
    return;
  }
  if (!MODES[m]) m = "sims";
  if (LAB.blueprint.isOpen()) LAB.blueprint.close(true);
  if (LAB.world) LAB.world.closeCard(true);
  showPanel(true);
  document.getElementById("panelTitle").textContent = PANEL_TITLES[m];
  const labWin = document.getElementById("lab");
  if (m === "nums") return goNums(id);
  labWin.classList.remove("nq-mode"); LAB.numq.hide();
  if (m === "sheets") return goList();
  labWin.classList.remove("rm-mode");
  if (mode === "sheets") { LAB.roadmap.hide(); side.innerHTML = ""; }
  const items = MODES[m].items();
  if (!id || (!id.startsWith("mix:") && !items.find(i => i.id === id))) id = lastPick[m] && (lastPick[m].startsWith("mix:") || items.find(i => i.id === lastPick[m])) ? lastPick[m] : items[0].id;
  const modeChanged = m !== mode; mode = m; current = id; lastPick[m] = id; store.set("caolab.last", lastPick);
  setModeUI();
  if (modeChanged || !side.innerHTML) renderSide(); else markActive();
  setHash("#" + m + "/" + id);
  render();
  if (scroll) panel.scrollTo({ top: 0, behavior: "smooth" });
}
/* Numericals: a full-width, one-question-at-a-time flow (lab/numq.js) instead of the sidebar + item view.
   id: uN (a unit), a topic id, or an old generator id (mapped to its topic). */
function goNums(id){
  const labWin = document.getElementById("lab");
  if (mode === "sheets") { LAB.roadmap.hide(); side.innerHTML = ""; }
  labWin.classList.remove("rm-mode"); labWin.classList.add("nq-mode");
  mode = "nums"; current = null; setModeUI();
  document.getElementById("winCount").textContent = LAB.numq.course.reduce((s, u) => s + u.total, 0) + " questions";
  // the navbar opens the unit picker; a link or the address (#nums/u5) opens that unit where it was left
  LAB.numq.show(id || "");
}
function goList(){
  document.getElementById("lab").classList.remove("nq-mode"); LAB.numq.hide();
  mode = "sheets"; current = null;
  setModeUI();
  document.getElementById("lab").classList.add("rm-mode");
  document.getElementById("winCount").textContent = SHEET_ORDER.length + " topics";
  LAB.roadmap.show();
  setHash("#sheets");
}
let pendingCard = null;
const bpHooks = {
  onClose(id){ mode = "board"; setModeUI(); if (LAB.world) LAB.world.setActive(true); setHash(LAB.world && LAB.world.current() ? "#board/" + LAB.world.current() : "#board"); },
  onOpen(id){ setHash("#sheet/" + id); }
};
LAB.roadmap.init({ onOpen(id){ LAB.blueprint.open(id, { onClose(){ setHash("#sheets"); }, onOpen(x){} }); } });
document.getElementById("rmView").addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (!b) return; const [m, id] = b.dataset.go.split("/"); go(m, id, true); });
document.getElementById("panelClose").onclick = () => go("board");
document.querySelector("#wFail [data-mode]").onclick = () => go("sheets");
document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden && !LAB.blueprint.isOpen() && !e.target.matches("input,textarea,select")) { e.preventDefault(); go("board"); } });
LAB.numq.mount(document.getElementById("lab"), {
  route(x){ lastPick.nums = x; store.set("caolab.last", lastPick); if (mode === "nums" && !panel.hidden) setHash("#nums" + (x ? "/" + x : "")); },
  stats: () => refreshStats()
});
LAB.app = {
  go: (m, id) => go(m, id, true),
  covered: () => !panel.hidden || LAB.blueprint.isOpen(),
  onCard(id){ if (mode === "board") setHash(id ? "#board/" + id : "#board"); }
};
window.addEventListener("world:ready", () => { if (pendingCard) { LAB.world.openCard(pendingCard); pendingCard = null; } LAB.world.setActive(panel.hidden); });
LAB.progress.on(() => { refreshStats(); if (mode === "sheets") return; if (!panel.hidden) renderSide(); });

function render(){
  main.innerHTML = "";
  try {
    if (mode === "sheets") renderSheet(current);
    else if (mode === "sims") renderSim(current);
    else if (mode === "diagrams") renderDiagram(current);
    else renderNum(current);
  } catch (err) { main.innerHTML = `<p class="nomsg">Something broke while drawing this item: ${esc(err.message)}</p>`; console.error(err); }
}
document.getElementById("modes").addEventListener("click", e => { const b = e.target.closest("button"); if (b) go(b.dataset.mode, null, false); });
document.getElementById("jump").addEventListener("click", e => { const a = e.target.closest("[data-mode]"); if (!a) return; e.preventDefault(); go(a.dataset.mode, null, true); });
window.addEventListener("hashchange", () => { const [m, id] = location.hash.slice(1).split("/"); if (m === "board" || m === "sheet" || MODES[m]) go(m, id, false); });

/* ---------- related links ---------- */
function relatedHTML(sheetId, except){
  if (!sheetId) return "";
  const t = TOPICS[sheetId]; const links = [];
  if (t && except !== "sheets") links.push(`<button data-go="sheet/${sheetId}">Blueprint cheat sheet ${sheetId}</button>`, `<button data-go="board/${sheetId}">Question card ${sheetId}</button>`);
  const unitOf = sheetId.split(".")[0];
  [["sims", "Simulation"], ["diagrams", "Diagram"], ["nums", "Numerical"]].forEach(([m, lab]) => {
    if (m === except) return;
    MODES[m].items().filter(i => i.sheet === sheetId || (except === "sheets" && false)).forEach(i => links.push(`<button data-go="${m}/${i.id}">${lab}: ${esc(i.title)}</button>`));
  });
  void unitOf;
  return links.length ? `<div class="related"><span>Related:</span>${links.join("")}</div>` : "";
}
main.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (!b) return; const [m, id] = b.dataset.go.split("/"); go(m, id, true); });
const header = (title, sub, unit, extra = "") => `<div class="pane-h" style="--uc:${LAB.UCOLOR[unit]}"><div><h2>${esc(title)}</h2><p class="pane-sub"><span class="t-id">Unit ${unit}</span> ${esc(sub || "")}</p></div><div class="row">${extra}</div></div>`;

/* ============================================================ cheat sheets */
function renderSheet(id){
  const t = TOPICS[id]; if (!t) return;
  const i = SHEET_ORDER.indexOf(id), pv = SHEET_ORDER[i - 1], nx = SHEET_ORDER[i + 1];
  main.innerHTML = header(t.id + " · " + t.title, t.unit.title, t.unit.num, `<button class="btn ${done.has(id) ? "good" : ""}" id="doneBtn">${done.has(id) ? "✓ Done" : "Mark as done"}</button>`)
    + relatedHTML(id, "sheets")
    + `<div class="sheet" style="--uc:${LAB.UCOLOR[t.unit.num]};margin-top:8px">${t.sheet}</div>
      <div class="sheet-foot">${pv ? `<button class="btn ghost" data-go="sheets/${pv}">← <span>${pv} ${esc(TOPICS[pv].title)}</span></button>` : "<span></span>"}${nx ? `<button class="btn ghost" data-go="sheets/${nx}"><span>${nx} ${esc(TOPICS[nx].title)}</span> →</button>` : ""}</div>`;
  document.getElementById("doneBtn").onclick = () => { done.has(id) ? done.delete(id) : done.add(id); store.set("caoq2.done", [...done]); renderSide(); renderSheet(id); refreshStats(); };
}

/* ============================================================ simulations */
function renderSim(id){
  const s = LAB.sims.find(x => x.id === id); if (!s) return;
  main.innerHTML = header(s.title, LAB.UNAMES[s.unit], s.unit) + `<p class="desc">${s.desc}</p>` + relatedHTML(s.sheet, "sims") + `<div id="simBody" style="margin-top:14px"></div>`;
  s.render(document.getElementById("simBody"));
}

/* ============================================================ diagram labelling */
let dstate = null;
function renderDiagram(id){
  const D = LAB.diagrams.find(x => x.id === id); if (!D) return;
  const d = LAB.mkDiagram(D.w, D.h); D.build(d);
  const answers = d.slots.map(s => s.ans);
  const chips = U.shuffle([...answers, ...(D.extra || [])]).map((t, k) => ({ id: "c" + k, text: t }));
  dstate = { D, d, chips, placed: Array(d.slots.length).fill(null), selected: null, instant: store.get("caolab.instant", false), checked: false, revealed: false };
  const best = diagBest[id];
  main.innerHTML = header(D.title, LAB.UNAMES[D.unit], D.unit, best != null ? `<span class="pill ${best === 100 ? "good" : ""}">best ${best}%</span>` : "")
    + `<p class="desc">${D.desc} Drag a label onto a blank, or click a label then click a blank. Click a filled blank to send its label back.${D.extra ? " Some labels are decoys." : ""}</p>`
    + relatedHTML(D.sheet, "diagrams")
    + `<div class="dg-wrap"><div class="dg-stage" id="stage" style="max-width:${Math.round(D.w * 1.1)}px;margin:0 auto">${S.wrap(D.w, D.h, d.s)}${d.slots.map((s, k) => `<div class="slot" data-slot="${k}" role="button" tabindex="0" aria-label="blank ${k + 1}" style="left:${s.x / D.w * 100}%;top:${s.y / D.h * 100}%;width:${s.w / D.w * 100}%;height:${s.h / D.h * 100}%"><span class="num">${k + 1}</span></div>`).join("")}</div></div>
      <div class="bank" id="bank"></div>
      <div class="dg-score"><button class="btn primary" id="dgCheck">Check</button><button class="btn" id="dgReveal">Reveal answers</button><button class="btn ghost" id="dgReset">Reset & shuffle</button>
        <label class="ctl" style="margin-left:4px"><input type="checkbox" id="dgInstant" ${dstate.instant ? "checked" : ""}> Instant feedback</label><span id="dgMsg" class="nfeed"></span></div>`;
  drawChips();
  const stage = document.getElementById("stage");
  const fit = () => { const r = stage.clientWidth / D.w; stage.style.setProperty("--chipfs", U.clamp(12 * r, 8.5, 13) + "px"); };
  fit(); new ResizeObserver(fit).observe(stage);
  document.getElementById("dgCheck").onclick = () => checkDiagram(true);
  document.getElementById("dgReveal").onclick = revealDiagram;
  document.getElementById("dgReset").onclick = () => renderDiagram(id);
  document.getElementById("dgInstant").onchange = e => { dstate.instant = e.target.checked; store.set("caolab.instant", dstate.instant); drawChips(); };
  stage.addEventListener("click", e => {
    const sl = e.target.closest(".slot"); if (!sl || dragging) return;
    const k = +sl.dataset.slot;
    if (dstate.selected) { place(dstate.selected, k); dstate.selected = null; }
    else if (dstate.placed[k]) { dstate.placed[k] = null; dstate.checked = false; }
    drawChips();
  });
  document.getElementById("bank").addEventListener("click", e => { const c = e.target.closest(".chip"); if (!c || e.detail !== 0) return; dstate.selected = dstate.selected === c.dataset.chip ? null : c.dataset.chip; drawChips(); });
  stage.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.closest(".slot")) { e.preventDefault(); e.target.click(); } });
}
function place(chipId, k){
  const st = dstate, prevSlot = st.placed.indexOf(chipId), occupant = st.placed[k];
  if (prevSlot >= 0) st.placed[prevSlot] = occupant && prevSlot !== k ? occupant : null;
  st.placed[k] = chipId; st.checked = false;
}
function drawChips(){
  const st = dstate, bank = document.getElementById("bank"), stage = document.getElementById("stage");
  if (!bank) return;
  const inSlot = new Set(st.placed.filter(Boolean));
  bank.innerHTML = st.chips.filter(c => !inSlot.has(c.id)).map(c => `<button class="chip ${st.selected === c.id ? "sel" : ""}" data-chip="${c.id}">${esc(c.text)}</button>`).join("");
  stage.querySelectorAll(".slot").forEach(sl => {
    const k = +sl.dataset.slot, cid = st.placed[k], c = st.chips.find(x => x.id === cid);
    sl.classList.remove("ok", "no");
    sl.classList.toggle("selectable", !!st.selected && !cid);
    sl.innerHTML = c ? `<span class="chip" data-chip="${c.id}" title="${esc(c.text)}">${esc(c.text)}</span>` : `<span class="num">${k + 1}</span>`;
    if (c && (st.checked || st.instant)) sl.classList.add(c.text === st.d.slots[k].ans ? "ok" : "no");
  });
  const filled = st.placed.filter(Boolean).length, n = st.placed.length;
  const msg = document.getElementById("dgMsg");
  if (msg && !st.checked) msg.innerHTML = `<span class="muted">${filled} / ${n} placed</span>`;
  if (st.instant && filled === n && !st.checked) checkDiagram(false);
}
function checkDiagram(explicit){
  const st = dstate, n = st.placed.length;
  const right = st.placed.filter((cid, k) => { const c = st.chips.find(x => x.id === cid); return c && c.text === st.d.slots[k].ans; }).length;
  const filled = st.placed.filter(Boolean).length;
  st.checked = true; drawChips();
  const pct = Math.round(right / n * 100);
  const msg = document.getElementById("dgMsg");
  if (filled < n && explicit) msg.innerHTML = `<b>${right}</b> / ${n} correct so far · ${n - filled} blank${n - filled > 1 ? "s" : ""} left`;
  else msg.innerHTML = pct === 100 ? `<span class="okmsg">All ${n} correct!</span>` : `<b>${right}</b> / ${n} correct (${pct}%). Red labels are in the wrong place.`;
  if (filled === n && !st.revealed) {
    const id = st.D.id;
    if (diagBest[id] == null || pct > diagBest[id]) { diagBest[id] = pct; store.set("caolab.diag", diagBest); renderSide(); refreshStats(); }
  }
}
function revealDiagram(){
  const st = dstate; st.revealed = true;
  const pool = st.chips.slice(); st.placed = st.d.slots.map(s => { const i = pool.findIndex(c => c.text === s.ans); return i >= 0 ? pool.splice(i, 1)[0].id : null; });
  st.checked = true; st.selected = null; drawChips();
  document.getElementById("dgMsg").innerHTML = `<span class="muted">Answers shown. Reset to try again (revealed attempts don't count).</span>`;
}
/* drag engine */
let dragging = null, ghost = null, startPt = null, pending = null, overSlot = null;
document.addEventListener("pointerdown", e => {
  const chip = e.target.closest(".chip[data-chip]"); if (!chip || !dstate || !main.contains(chip)) return;
  pending = chip.dataset.chip; startPt = [e.clientX, e.clientY];
});
document.addEventListener("pointermove", e => {
  if (!pending && !dragging) return;
  if (pending && !dragging) {
    if (Math.hypot(e.clientX - startPt[0], e.clientY - startPt[1]) < 6) return;
    dragging = pending; pending = null;
    const c = dstate.chips.find(x => x.id === dragging);
    ghost = document.createElement("div"); ghost.className = "chip ghost"; ghost.textContent = c.text; document.body.appendChild(ghost);
    document.querySelectorAll(`[data-chip="${dragging}"]`).forEach(x => x.classList.add("lifted"));
  }
  e.preventDefault();
  ghost.style.left = e.clientX + "px"; ghost.style.top = e.clientY + "px";
  const el = document.elementFromPoint(e.clientX, e.clientY), sl = el && el.closest(".slot");
  if (overSlot && overSlot !== sl) overSlot.classList.remove("over");
  overSlot = sl; if (sl) sl.classList.add("over");
}, { passive: false });
document.addEventListener("pointerup", e => {
  if (pending && !dragging) {
    /* simple click on a chip */
    const cid = pending; pending = null;
    const k = dstate.placed.indexOf(cid);
    if (k >= 0) { dstate.placed[k] = null; dstate.checked = false; dstate.selected = null; }
    else dstate.selected = dstate.selected === cid ? null : cid;
    drawChips(); return;
  }
  if (!dragging) return;
  const el = document.elementFromPoint(e.clientX, e.clientY), sl = el && el.closest(".slot"), inBank = el && el.closest("#bank");
  if (sl) place(dragging, +sl.dataset.slot);
  else if (inBank) { const k = dstate.placed.indexOf(dragging); if (k >= 0) { dstate.placed[k] = null; dstate.checked = false; } }
  ghost.remove(); ghost = null; if (overSlot) overSlot.classList.remove("over"); overSlot = null;
  dstate.selected = null;
  const d = dragging; setTimeout(() => { if (dragging === d) dragging = null; }, 0);
  drawChips();
});

/* ============================================================ numericals */
let nstate = null;
function checkField(fd, raw){
  const s = String(raw).trim();
  if (fd.check) return { ok: !!fd.check(s) };
  if (!s) return { ok: false };
  const strip = x => x.replace(/^0+(?=.)/, "");
  switch (fd.type) {
    case "num": { const v = parseFloat(s.replace(/,/g, "")); if (isNaN(v)) return { ok: false }; const tol = fd.tol != null ? fd.tol : Math.max(.01, Math.abs(fd.ans) * .005); return { ok: Math.abs(v - fd.ans) <= tol + 1e-9 }; }
    case "int": { const c = s.replace(/[,\s]/g, ""); return { ok: /^[-+]?\d+$/.test(c) && parseInt(c, 10) === fd.ans }; }
    case "bin": { const c = s.replace(/[\s_]/g, ""); if (!/^[01]+$/.test(c)) return { ok: false, msg: "use only 0 and 1" }; return { ok: strip(c) === strip(String(fd.ans)) }; }
    case "hex": { const c = s.replace(/[\s_]/g, "").replace(/^0x/i, "").replace(/h$/i, "").toUpperCase(); if (!/^[0-9A-F]+$/.test(c)) return { ok: false, msg: "use hex digits" }; return { ok: strip(c) === strip(String(fd.ans).toUpperCase()) }; }
    case "yesno": { const y = /^(y|yes|true|1|overflow)$/i.test(s), n = /^(n|no|false|0|none|no overflow)$/i.test(s); if (!y && !n) return { ok: false, msg: "answer yes or no" }; return { ok: (fd.ans === "yes") === y }; }
    case "set": { const a = [...new Set((s.match(/-?\d+/g) || []).map(Number))].sort((x, y) => x - y).join(","), b = [...new Set((String(fd.ans).match(/-?\d+/g) || []).map(Number))].sort((x, y) => x - y).join(","); return { ok: a === b }; }
    case "expr": {
      let fn; try { fn = U.parseBool(s, fd.vars); } catch (e) { return { ok: false, msg: e.message }; }
      const tt = U.truth(fn, fd.vars), dc = new Set(fd.dcs || []), ones = new Set(fd.ones);
      for (let m = 0; m < tt.length; m++) { if (dc.has(m)) continue; if (tt[m] !== (ones.has(m) ? 1 : 0)) return { ok: false, msg: `wrong for minterm ${m}` }; }
      const lits = U.literalCount(s);
      if (lits > fd.lits) return { ok: false, msg: `equivalent, but not minimal (${lits} literals vs ${fd.lits})` };
      return { ok: true };
    }
    default: { const n = x => String(x).toLowerCase().replace(/\s+/g, ""); const alts = [].concat(fd.alt || [], fd.ans); return { ok: alts.some(a => n(a) === n(s)) }; }
  }
}
function pickGen(id){
  if (id.startsWith("mix:")) { const u = id.slice(4); const pool = LAB.nums.filter(n => u === "all" || String(n.unit) === u); return U.pick(pool); }
  return LAB.nums.find(n => n.id === id);
}
function renderNum(id, keepGen){
  const gen = keepGen || pickGen(id); if (!gen) return;
  let prob; try { prob = gen.gen(); } catch (e) { console.error(e); prob = { q: "Generator error: " + e.message, fields: [], steps: "" }; }
  nstate = { id, gen, prob, revealed: false, solved: false };
  const mixed = id.startsWith("mix:");
  main.innerHTML = header(mixed ? (id === "mix:all" ? "Mixed practice · all units" : `Mixed practice · Unit ${id.slice(4)}`) : gen.title, mixed ? gen.title : LAB.UNAMES[gen.unit], gen.unit,
      `<button class="btn" id="nNew" title="N">New numbers ↻</button>`)
    + `<p class="nq" style="margin-top:14px">${prob.q}</p>
      <div class="fields">${prob.fields.map((fd, k) => `<div class="fld" data-k="${k}"><label for="f${k}">${fd.label}</label><div class="inwrap"><input id="f${k}" autocomplete="off" spellcheck="false" inputmode="${fd.type === "num" || fd.type === "int" ? "decimal" : "text"}">${fd.unit ? `<span class="unit">${fd.unit}</span>` : ""}</div><div class="ans"></div></div>`).join("")}</div>
      <div class="row"><button class="btn primary" id="nCheck">Check</button><button class="btn" id="nShow">Show solution</button><span class="nfeed" id="nFeed"></span></div>
      <div class="steps" id="nSteps"><h3>Worked solution</h3>${prob.steps}</div>
      <p class="hint"><span class="kbd">Enter</span> check · <span class="kbd">Enter</span> again when correct for new numbers · ${(numSolved[gen.id] || 0)} solved so far for this type</p>`
    + relatedHTML(gen.sheet, "nums");
  const first = main.querySelector(".fld input"); if (first) setTimeout(() => first.focus({ preventScroll: true }), 30);
  document.getElementById("nNew").onclick = () => renderNum(id);
  document.getElementById("nCheck").onclick = checkNum;
  document.getElementById("nShow").onclick = () => showNum(true);
  main.querySelectorAll(".fld input").forEach(inp => inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); if (nstate.solved || nstate.revealed) renderNum(nstate.id); else checkNum(); } }));
}
function checkNum(){
  const { prob } = nstate; const vals = [...main.querySelectorAll(".fld input")].map(i => i.value);
  let res;
  if (prob.checkAll) res = prob.checkAll(vals).map(ok => ({ ok }));
  else res = prob.fields.map((fd, k) => checkField(fd, vals[k]));
  let allOk = true;
  res.forEach((r, k) => { const el = main.querySelector(`.fld[data-k="${k}"]`); el.classList.toggle("ok", r.ok); el.classList.toggle("no", !r.ok && vals[k].trim() !== ""); if (!r.ok) allOk = false;
    el.querySelector(".ans").textContent = !r.ok && r.msg && vals[k].trim() ? r.msg : nstate.revealed ? "Answer: " + (prob.fields[k].show || prob.fields[k].ans) : ""; });
  const feed = document.getElementById("nFeed");
  if (allOk) {
    feed.innerHTML = `<span class="okmsg">All correct${nstate.revealed ? " (solution was shown, not counted)" : ""}. Press Enter for new numbers.</span>`;
    if (!nstate.solved && !nstate.revealed) { nstate.solved = true; numSolved[nstate.gen.id] = (numSolved[nstate.gen.id] || 0) + 1; store.set("caolab.num", numSolved); renderSide(); refreshStats(); }
    document.getElementById("nSteps").classList.add("show");
  } else { const n = res.filter(r => r.ok).length; feed.innerHTML = `<span class="muted">${n} / ${res.length} correct. Fix the red ones or show the solution.</span>`; }
}
function showNum(reveal){
  if (reveal) nstate.revealed = true;
  document.getElementById("nSteps").classList.add("show");
  nstate.prob.fields.forEach((fd, k) => { const el = main.querySelector(`.fld[data-k="${k}"] .ans`); el.textContent = "Answer: " + (fd.show || fd.ans); el.parentElement.classList.remove("no"); });
}

/* ---------- init ---------- */
refreshStats();
const [m0, id0] = location.hash.slice(1).split("/");
go(m0 === "board" || m0 === "sheet" || MODES[m0] ? m0 : "board", id0, false);
LAB.checkField = checkField;
})();
