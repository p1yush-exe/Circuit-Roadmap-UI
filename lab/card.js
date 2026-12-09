/* CAO Lab: the question card that pops up above a topic key on the board.
   Items = recall questions (Units 4–7 banks in the sheets, Units 1–3 in data/qa-u123.js; no options shown,
   you answer from memory and reveal) followed by the topic's numerical generators (fresh numbers, checked). */
(function(){
"use strict";
const U = LAB.u, esc = U.esc, store = U.store;
const UNITS = (window.CAO ? CAO.units : []).slice().sort((a, b) => a.num - b.num);
const TOPICS = {}; UNITS.forEach(u => u.topics.forEach(t => { t.unit = u; TOPICS[t.id] = t; }));
let qaLog = store.get("caolab.qa", {});
let pos = store.get("caolab.qpos", {});

function items(id){
  const t = TOPICS[id]; if (!t) return [];
  const bank = t.q && t.q.length ? t.q.map((r, i) => ({ kind: "qa", key: id + "-" + (i + 1), q: r[0], a: r[1], x: r[3] }))
    : ((window.LAB_QA || {})[id] || []).map((r, i) => ({ kind: "qa", key: id + "-" + (i + 1), q: r[0], a: r[1], x: r[2] }));
  const nums = LAB.nums.filter(n => n.sheet === id).map(g => ({ kind: "num", key: "num:" + g.id, gen: g }));
  // interleave a numerical after every 3 recall questions so both show up early
  const out = []; let ni = 0;
  bank.forEach((b, i) => { out.push(b); if ((i + 1) % 3 === 0 && ni < nums.length) out.push(nums[ni++]); });
  while (ni < nums.length) out.push(nums[ni++]);
  return out;
}
const ICON = {
  x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  l: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  r: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  bp: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7fe3ff" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16"/><path d="M3 9h18M9 9v11M14 14h4"/></svg>'
};

/* build(id, hooks) → { el, destroy }. hooks: onClose(), onSheet(id), onGo(mode, id), onResize() */
function build(id, hooks){
  const t = TOPICS[id];
  const list = items(id);
  const el = document.createElement("div");
  el.className = "qcard";
  el.style.setProperty("--uc", LAB.UCOLOR[t.unit.num]);
  let i = Math.min(pos[id] || 0, Math.max(0, list.length - 1));
  let st = {};

  const related = [];
  LAB.sims.filter(s => s.sheet === id).forEach(s => related.push(`<button data-go="sims/${s.id}">Sim · ${esc(s.title)}</button>`));
  LAB.diagrams.filter(s => s.sheet === id).forEach(s => related.push(`<button data-go="diagrams/${s.id}">Label · ${esc(s.title)}</button>`));

  function tally(){
    const got = list.filter(it => qaLog[it.key] === "got").length, miss = list.filter(it => qaLog[it.key] === "miss").length;
    return `${got} got · ${miss} to review`;
  }
  function dots(){
    return list.map((it, k) => `<i class="${k === i ? "cur " : ""}${qaLog[it.key] || ""}${it.kind === "num" ? " n" : ""}" title="${it.kind === "num" ? "Numerical" : "Recall"} ${k + 1}"></i>`).join("");
  }
  function render(){
    const it = list[i], done = LAB.progress.isDone(id);
    let body = "";
    if (!it) body = `<p class="qc-q">No questions for this topic yet. Open the cheat sheet instead.</p>`;
    else if (it.kind === "qa") {
      body = `<p class="qc-q">${esc(it.q)}</p>
        <label class="qc-lab">Your answer<input class="qc-in" name="answer" aria-label="Your answer" autocomplete="off" spellcheck="false" placeholder="Type it from memory, then reveal" value="${esc(st.answer || "")}"></label>
        ${st.revealed ? `<div class="qc-ans">${esc(it.a)}${it.x ? `<small>${esc(it.x)}</small>` : ""}</div>
          <div class="qc-row"><button class="qc-b good" data-a="got">I got it</button><button class="qc-b" data-a="miss">Review again</button></div>`
        : `<button class="qc-b blue" data-a="reveal">Reveal answer</button>`}`;
    } else {
      if (!st.prob) { try { st.prob = it.gen.gen(); } catch (e) { st.prob = { q: "Generator error: " + e.message, fields: [], steps: "" }; } }
      const p = st.prob;
      body = `<p class="qc-kind">Numerical · ${esc(it.gen.title)}</p><div class="qc-q num">${p.q}</div>
        <div class="qc-fields">${p.fields.map((fd, k) => `<label class="qc-lab" data-k="${k}">${fd.label}<span class="qc-inw"><input class="qc-in" name="f${k}" data-k="${k}" autocomplete="off" spellcheck="false" value="${esc((st.vals || [])[k] || "")}">${fd.unit ? `<em>${fd.unit}</em>` : ""}</span><span class="qc-msg"></span></label>`).join("")}</div>
        <div class="qc-row"><button class="qc-b blue" data-a="check">Check</button><button class="qc-b" data-a="steps">${st.showSteps ? "Hide" : "Show"} solution</button><button class="qc-b" data-a="new">New numbers</button></div>
        <div class="qc-feed">${st.feed || ""}</div>
        ${st.showSteps ? `<div class="qc-steps">${p.steps}</div>` : ""}`;
    }
    el.innerHTML = `
      <div class="qc-head"><span class="qc-id">${id}</span><h3>${esc(t.title)}</h3><button class="qc-x" data-a="close" aria-label="Close question card">${ICON.x}</button></div>
      <div class="qc-meta"><span>${list.length ? "Question " + (i + 1) + " of " + list.length : ""}</span><span>${tally()}</span></div>
      <div class="qc-dots" aria-hidden="true">${dots()}</div>
      <div class="qc-body">${body}</div>
      <div class="qc-foot">
        <button class="qc-b sq" data-a="prev" aria-label="Previous question" ${list.length < 2 ? "disabled" : ""}>${ICON.l}</button>
        <button class="qc-b sq" data-a="next" aria-label="Next question" ${list.length < 2 ? "disabled" : ""}>${ICON.r}</button>
        <button class="qc-b sheet" data-a="sheet">${ICON.bp}Cheat sheet</button>
        <button class="qc-b ${done ? "good" : ""}" data-a="done">${done ? "✓ Done" : "Mark done"}</button>
      </div>
      ${related.length ? `<div class="qc-rel">${related.join("")}</div>` : ""}`;
    if (hooks.onResize) requestAnimationFrame(hooks.onResize);
  }
  function go(d){ if (!list.length) return; i = (i + d + list.length) % list.length; pos[id] = i; store.set("caolab.qpos", pos); st = {}; render(); }
  function grade(v){ qaLog[list[i].key] = v; store.set("caolab.qa", qaLog); go(1); }
  function checkNum(){
    const p = st.prob, vals = [...el.querySelectorAll(".qc-fields input")].map(x => x.value); st.vals = vals;
    const res = p.checkAll ? p.checkAll(vals).map(ok => ({ ok })) : p.fields.map((fd, k) => LAB.checkField(fd, vals[k]));
    let all = true;
    res.forEach((r, k) => {
      const lab = el.querySelector(`.qc-lab[data-k="${k}"]`); lab.classList.toggle("ok", r.ok); lab.classList.toggle("no", !r.ok && vals[k].trim() !== "");
      lab.querySelector(".qc-msg").textContent = !r.ok && r.msg && vals[k].trim() ? r.msg : "";
      if (!r.ok) all = false;
    });
    const fb = el.querySelector(".qc-feed");
    if (all) {
      if (!st.solved && !st.shown) { st.solved = true; const ns = store.get("caolab.num", {}); ns[list[i].gen.id] = (ns[list[i].gen.id] || 0) + 1; store.set("caolab.num", ns); qaLog[list[i].key] = "got"; store.set("caolab.qa", qaLog); }
      st.feed = `<span class="ok">All correct${st.shown ? " (solution was shown)" : ""}. Next, or New numbers for another.</span>`;
    } else st.feed = `${res.filter(r => r.ok).length} / ${res.length} correct`;
    fb.innerHTML = st.feed;
  }
  el.addEventListener("click", e => {
    const g = e.target.closest("[data-go]");
    if (g) { const [m, x] = g.dataset.go.split("/"); hooks.onGo && hooks.onGo(m, x); return; }
    const b = e.target.closest("[data-a]"); if (!b) return;
    const a = b.dataset.a;
    if (a === "close") hooks.onClose && hooks.onClose();
    else if (a === "prev") go(-1);
    else if (a === "next") go(1);
    else if (a === "sheet") hooks.onSheet && hooks.onSheet(id);
    else if (a === "done") { LAB.progress.toggle(id, "card"); render(); }
    else if (a === "reveal") { const inp = el.querySelector(".qc-in"); st.answer = inp ? inp.value : ""; st.revealed = true; render(); }
    else if (a === "got" || a === "miss") grade(a);
    else if (a === "check") checkNum();
    else if (a === "steps") { st.vals = [...el.querySelectorAll(".qc-fields input")].map(x => x.value); st.showSteps = !st.showSteps; if (st.showSteps && !st.solved) st.shown = true; render(); }
    else if (a === "new") { st = {}; render(); }
  });
  el.addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.matches(".qc-in")) {
      e.preventDefault();
      const it = list[i];
      if (it.kind === "qa") { if (!st.revealed) { st.answer = e.target.value; st.revealed = true; render(); } }
      else if (st.solved) { st = {}; render(); } else checkNum();
    }
    e.stopPropagation();
  });
  // keep board controls from seeing pointer and wheel input that belongs to the card
  ["pointerdown", "wheel", "touchstart"].forEach(ev => el.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
  render();
  return { el, refresh: render, destroy(){ el.remove(); } };
}

LAB.card = { build, items };
})();
