/* CAO Lab: the Numericals section.
   One question at a time, the way keel's onboarding runs: a progress rail along the foot of the screen with a
   small IC riding it, the topic name and one pill-shaped progress bar per topic at the top right, a trophy at the
   end of every unit. Every numerical is an MCQ or a drag-and-drop (one slot per sub-part):
   - the bank (data/numq-bank.js): questions taken from the course slides and the past papers, with solutions;
   - the generators (LAB.nums): fresh numbers each time, turned into MCQs / drag-and-drops by an adapter below.
   Wrong answers open the solution in a red window, right answers in a green one. PYQs get a PYQ sticker that is
   pasted down near the question number and can be peeled off and re-stuck (keel's StickerNote). */
(function(){
"use strict";
const U = LAB.u, esc = U.esc, store = U.store;
const UNITS = (window.CAO ? CAO.units : []).slice().sort((a, b) => a.num - b.num);
const TOPIC = {}; UNITS.forEach(u => u.topics.forEach(t => { TOPIC[t.id] = { id: t.id, title: t.title, unit: u.num }; }));
const BANK = window.NUMQ || [];
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const SRC_ORDER = { slides: 0, pyq: 1, gen: 2 };

/* ---------------------------------------------------------------- the course: unit → topics → items */
const COURSE = UNITS.map(u => {
  const topics = u.topics.map(t => {
    const items = BANK.filter(q => q.t === t.id).map(q => ({ key: "b:" + q.id, src: q.src, bank: q }))
      .concat(LAB.nums.filter(g => g.sheet === t.id).map(g => ({ key: "g:" + g.id, src: "gen", gen: g })));
    const ord = it => SRC_ORDER[it.src] + (it.bank && it.bank.type === "open" ? 0.5 : 0);
    items.sort((a, b) => ord(a) - ord(b));
    return { id: t.id, title: t.title, items };
  }).filter(t => t.items.length);
  return { num: u.num, name: LAB.UNAMES[u.num], title: u.title, topics, total: topics.reduce((s, t) => s + t.items.length, 0) };
}).filter(u => u.topics.length);
const unitOf = n => COURSE.find(u => u.num === n);

/* ---------------------------------------------------------------- saved state */
const KEY = "caolab.nq";
// one-time fresh start, asked for on 2026-12-09 after the question fixes: drops numericals progress once per browser
const RESET = "2026-12-09";
if (store.get("caolab.nqreset", "") !== RESET) { try { localStorage.removeItem(KEY); localStorage.removeItem("caolab.num"); } catch (e) {} store.set("caolab.nqreset", RESET); }
const S = Object.assign({ res: {}, pos: {}, trophy: {}, star: {}, fix: {} }, store.get(KEY, {}));
S.star = S.star || {}; S.fix = S.fix || {};
// a "fix" or "starred" run: { mode, keys } — the questions to go through, in course order
for (const n in S.fix) if (!S.fix[n] || !Array.isArray(S.fix[n].keys)) delete S.fix[n];
const runOf = n => S.fix[n] || null;
const save = () => store.set(KEY, S);
// where each unit is: { key } of the current question, or { done: true } after its trophy. Saved by key so questions
// added to the bank later never shift anyone's place. (Old saves were { ti, qi } indices: migrated below.)
function posOf(n){
  const unit = unitOf(n), p = S.pos[n];
  if (!unit || !p) return { ti: 0, qi: 0 };
  if (p.done) {
    // a finished unit that has since gained questions: carry on from the first one never answered
    const tr = S.trophy[n];
    if (!tr || tr.total < unit.total) { const x = flat(unit).find(x => !S.res[x.it.key]); if (x) return { ti: x.ti, qi: x.qi }; }
    return { ti: unit.topics.length, qi: 0 };
  }
  if (p.key) { const x = flat(unit).find(x => x.it.key === p.key); if (x) return { ti: x.ti, qi: x.qi }; }
  return { ti: Math.min(p.ti || 0, unit.topics.length - 1), qi: 0 };
}
function setPos(n, ti, qi){
  const unit = unitOf(n);
  S.pos[n] = ti >= unit.topics.length ? { done: true } : { key: unit.topics[ti].items[qi].key };
}
// a trophy belongs to the unit as it was; if questions were added since, it is hidden until those are done
const trophyOf = u => { const tr = S.trophy[u.num]; return tr && tr.total >= u.total ? tr : null; };
const answeredT = t => t.items.filter(it => S.res[it.key]).length;
const answeredU = unit => unit.topics.reduce((s, t) => s + answeredT(t), 0);
function indexIn(unit, p){ let n = 0; for (let i = 0; i < Math.min(p.ti, unit.topics.length); i++) n += unit.topics[i].items.length; return n + (p.ti < unit.topics.length ? p.qi : 0); }
const unitDone = unit => posOf(unit.num).ti >= unit.topics.length;
const flat = unit => unit.topics.flatMap((t, ti) => t.items.map((it, qi) => ({ ti, qi, it })));
const pending = unit => flat(unit).filter(x => S.res[x.it.key] !== "r");   // wrong or never answered
const starsIn = unit => flat(unit).filter(x => S.star[x.it.key]).length;
S.seen = S.seen || {};
// one-time move of old { ti, qi } saves onto question keys, using the unit as it was before the 2026-12-09 additions
(function migratePos(){
  const added = new Set(BANK.filter(q => /^t-/.test(q.id) || q.id === "p2-mux6eq").map(q => "b:" + q.id));
  let changed = false;
  for (const n in S.pos) {
    const p = S.pos[n], unit = unitOf(+n); if (!unit || !p || p.key || p.done) continue;
    const old = unit.topics.map(t => t.items.filter(it => !added.has(it.key))).filter(a => a.length);
    if ((p.ti || 0) >= old.length) S.pos[n] = { done: true };
    else { const row = old[p.ti || 0], it = row[Math.min(p.qi || 0, row.length - 1)]; S.pos[n] = { key: it.key }; }
    changed = true;
  }
  if (changed) save();
})();

/* ---------------------------------------------------------------- generator → MCQ / drag-and-drop */
const strip = s => String(s).replace(/<[^>]+>/g, "");
function shown(fd){
  if (fd.show != null) return strip(fd.show);
  if (fd.type === "num") return U.fmt(fd.ans, Math.abs(fd.ans) >= 100 ? 1 : 3);
  if (fd.type === "bin") return U.group(String(fd.ans));
  return String(fd.ans);
}
function perturb(fd, txt){
  const out = new Set();
  const nums = (s, fn) => s.replace(/-?\d+(?:\.\d+)?/g, m => fn(parseFloat(m), m));
  if (fd.type === "int" && typeof fd.ans === "number") {
    const a = fd.ans; [a + 1, a - 1, a * 2, Math.round(a / 2), a + U.rnd(2, 9), a - U.rnd(2, 9), a + 10, a * 4].forEach(v => out.add(String(v)));
  } else if (fd.type === "num" && fd.show == null) {
    const a = +fd.ans, d = Math.abs(a) >= 100 ? 1 : 3; [a * 1.1, a * 0.9, a * 2, a / 2, a + 1, a * 1.25, a * 0.8].forEach(v => out.add(U.fmt(v, d)));
  } else if (fd.type === "bin" || (fd.type === "text" && /^[01][01.\s]*$/.test(txt) && txt.length > 2)) {
    // flip bits in place (keeps the grouping and any binary point)
    const s = fd.type === "bin" ? U.group(String(fd.ans).replace(/\s/g, "")) : txt;
    const idx = [...s].map((c, i) => /[01]/.test(c) ? i : -1).filter(i => i >= 0);
    const flip = (str, i) => str.slice(0, i) + (str[i] === "1" ? "0" : "1") + str.slice(i + 1);
    for (let k = 0; k < 8; k++) out.add(flip(s, U.pick(idx)));
    out.add(flip(flip(s, idx[0]), idx[idx.length - 1]));
    out.add([...s].map(c => c === "1" ? "0" : c === "0" ? "1" : c).join(""));
  } else if (fd.type === "hex" || (fd.type === "text" && /^[0-9A-F][0-9A-F.\s]*$/.test(txt) && /[A-F]/.test(txt))) {
    const s = fd.type === "hex" ? String(fd.ans).toUpperCase() : txt, hx = "0123456789ABCDEF";
    for (let k = 0; k < 8; k++) { const i = U.rnd(0, s.length - 1); if (!/[0-9A-F]/.test(s[i])) continue; out.add(s.slice(0, i) + hx[(hx.indexOf(s[i]) + U.rnd(1, 15)) % 16] + s.slice(i + 1)); }
  } else if (fd.type === "yesno") {
    out.add(fd.ans === "yes" ? "no" : "yes");
  } else if (/\d/.test(txt)) {
    for (let k = 0; k < 6; k++) out.add(nums(txt, (v, m) => { if (Math.random() < .5) return m; const dec = (m.split(".")[1] || "").length; const nv = Number.isInteger(v) ? v + U.pick([-2, -1, 1, 2, v || 1]) : v * U.pick([0.9, 1.1, 1.25, 0.8]); return dec ? nv.toFixed(dec) : String(Math.round(nv)); }));
  } else if (fd.type === "expr") {
    const terms = txt.split(" + ");
    if (terms.length > 1) { out.add(terms.slice(0, -1).join(" + ")); out.add(terms.slice(1).join(" + ")); }
    out.add(txt.replace(/([A-E])(?!')/, "$1'"));
  }
  out.delete(txt);
  return [...out].filter(x => x && x !== "NaN" && x !== "undefined");
}
function fromGen(g){
  let p; try { p = g.gen(); } catch (e) { console.error(e); return null; }
  const fields = p.fields || [];
  if (!fields.length) return null;
  // pools of plausible wrong answers: the same field from other random instances of this generator
  const pools = fields.map(() => new Set());
  for (let k = 0; k < 10; k++) {
    let o; try { o = g.gen(); } catch (e) { continue; }
    if (!o.fields || o.fields.length !== fields.length) continue;
    o.fields.forEach((fd, i) => { if (strip(fd.label) === strip(fields[i].label)) pools[i].add(shown(fd)); });
  }
  const answers = fields.map(shown);
  const wrongFor = i => U.shuffle([...new Set([...perturb(fields[i], answers[i]), ...pools[i]])]).filter(x => x !== answers[i]);
  if (fields.length === 1) {
    const w = fields[0].type === "yesno" ? wrongFor(0).slice(0, 1) : wrongFor(0).slice(0, 3);
    return { type: "mcq", q: p.q, a: answers[0], w, sol: p.steps, unit: fields[0].unit, label: strip(fields[0].label) };
  }
  const dec = new Set();
  U.shuffle(fields.map((_, i) => i)).forEach(i => { if (dec.size < 2) { const c = wrongFor(i).find(x => !answers.includes(x) && !dec.has(x)); if (c) dec.add(c); } });
  return { type: "dnd", q: p.q, parts: fields.map((fd, i) => [strip(fd.label) + (fd.unit ? ` (${fd.unit})` : ""), answers[i]]), dec: [...dec], sol: p.steps };
}

/* ---------------------------------------------------------------- the IC mascot */
function ic(size, mood = "idle", col = "var(--c4)"){
  const pins = (y, h) => [0, 1, 2, 3, 4].map(i => `<rect x="${31 + i * 22}" y="${y}" width="9" height="${h}" rx="2" class="ic-pin"/>`).join("");
  const eyes = mood === "happy"
    ? `<path d="M52 66q8-10 16 0M92 66q8-10 16 0" class="ic-happy"/>`
    : `<g class="ic-eyes"><ellipse cx="60" cy="66" rx="9" ry="11" fill="#fff"/><ellipse cx="100" cy="66" rx="9" ry="11" fill="#fff"/><ellipse class="ic-pup" cx="${mood === "sad" ? 60 : 62}" cy="${mood === "sad" ? 70 : 68}" rx="4.4" ry="6" fill="#17181c"/><ellipse class="ic-pup" cx="${mood === "sad" ? 100 : 102}" cy="${mood === "sad" ? 70 : 68}" rx="4.4" ry="6" fill="#17181c"/></g>`;
  const mouth = mood === "sad" ? `<path d="M70 96q10-8 20 0" class="ic-mouth"/>` : mood === "think" ? `<ellipse cx="82" cy="94" rx="4" ry="5" fill="#17181c"/>` : `<path d="M70 90q10 11 20 0" class="ic-mouth"/>`;
  return `<svg class="ic ic-${mood}" width="${size}" height="${size}" viewBox="0 0 160 160" aria-hidden="true">
    <ellipse cx="80" cy="148" rx="46" ry="6" class="ic-shadow"/>
    <g class="ic-body">
      <g class="ic-legs">${pins(116, 24)}</g>${pins(18, 20)}
      <rect x="18" y="30" width="124" height="94" rx="14" class="ic-shell"/>
      <rect x="18" y="30" width="124" height="14" rx="7" fill="${col}"/><rect x="18" y="37" width="124" height="7" fill="${col}"/>
      <circle cx="34" cy="56" r="5" class="ic-notch"/>
      ${eyes}
      <ellipse cx="44" cy="88" rx="8" ry="5" class="ic-cheek"/><ellipse cx="116" cy="88" rx="8" ry="5" class="ic-cheek"/>
      ${mouth}
    </g></svg>`;
}
const TROPHY = (tier) => `<svg class="tro tro-${tier}" viewBox="0 0 120 140" aria-hidden="true">
  <defs><linearGradient id="tg-${tier}" x1="0" y1="0" x2="1" y2="1"><stop class="tro-s1" offset="0"/><stop class="tro-s2" offset="1"/></linearGradient></defs>
  <path d="M30 18h60v22c0 22-12 38-30 40-18-2-30-18-30-40z" fill="url(#tg-${tier})" class="tro-ink"/>
  <path d="M30 26H14c0 18 8 28 20 30M90 26h16c0 18-8 28-20 30" fill="none" class="tro-ink tro-arm"/>
  <path d="M52 80h16v16H52z" fill="url(#tg-${tier})" class="tro-ink"/>
  <rect x="34" y="96" width="52" height="14" rx="3" fill="url(#tg-${tier})" class="tro-ink"/>
  <rect x="26" y="110" width="68" height="16" rx="4" class="tro-base"/>
  <path d="M44 28c-2 14 2 26 10 34" class="tro-shine"/>
  <path d="M60 34l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" class="tro-star"/></svg>`;
const ROCKET = `<span class="rk-slot" aria-hidden="true"><svg viewBox="0 0 24 26" class="rk" fill="none"><g class="rk-trail" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 21v4"/><path d="M8 22v5"/><path d="M12 21v4"/></g><path d="M11 1c3.2 2.8 4.8 7 4.6 11.4l2.2 2.2c.5 1.6.6 3.3.3 5l-3.3-3.3H6.2L2.9 19.6c-.3-1.7-.2-3.4.3-5l2.2-2.2C5.2 8 6.8 3.8 11 1Z" fill="currentColor"/><circle cx="11" cy="10" r="2.1" class="rk-win"/></svg></span>`;
const CHECK = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
const CROSS = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
const GRID = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>`;
const STAR = `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;
const ARROW_L = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>`;
const ARROW_R = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;

/* ---------------------------------------------------------------- stickers (keel StickerNote, plain DOM) */
const ST = { waitBase: 170, waitJitter: 520, pasteBase: 430, pasteJitter: 300, peel: 520, gap: 140, hopMin: 30, hopJitter: 40 };
function sticker(host, html, opts = {}){
  const el = document.createElement("div");
  el.className = "nq-stk is-waiting " + (opts.cls || "");
  el.setAttribute("role", "button"); el.tabIndex = 0;
  el.setAttribute("aria-label", opts.label || "Sticker. Click to peel it off and stick it somewhere else.");
  el.innerHTML = `<span class="stk-peel" aria-hidden="true"></span>${html}`;
  let off = opts.at || { x: 0, y: 0 }, phase = "waiting";
  const paste = ST.pasteBase + Math.random() * ST.pasteJitter;
  const timers = [];
  const after = (ms, fn) => timers.push(setTimeout(fn, ms));
  const set = p => { el.classList.remove("is-" + phase); phase = p; el.classList.add("is-" + p); };
  const place = () => { el.style.setProperty("--sx", off.x + "px"); el.style.setProperty("--sy", off.y + "px"); };
  el.style.setProperty("--tilt", (opts.tilt != null ? opts.tilt : (Math.random() * 14 - 7)).toFixed(1) + "deg");
  el.style.setProperty("--paste-dur", paste + "ms"); el.style.setProperty("--peel-dur", ST.peel + "ms");
  place(); host.appendChild(el);
  if (reduce.matches) set("stuck");
  else after((opts.delay || 0) + ST.waitBase + Math.random() * ST.waitJitter, () => { set("pasting"); after(paste, () => set("stuck")); });
  function peel(){
    if (phase !== "stuck") return;
    if (reduce.matches) return;
    set("peeling");
    after(ST.peel, () => {
      const a = Math.random() * Math.PI * 2, d = ST.hopMin + Math.random() * ST.hopJitter, lim = opts.bounds || { x: 120, y: 40 };
      off = { x: U.clamp(Math.round(off.x + Math.cos(a) * d), -lim.x, lim.x), y: U.clamp(Math.round(off.y + Math.sin(a) * d), -lim.y, lim.y) };
      place(); set("waiting");
      after(ST.gap, () => { set("pasting"); after(paste, () => set("stuck")); });
    });
  }
  // drag to move, click to peel
  let drag = null;
  el.addEventListener("pointerdown", e => { drag = { px: e.clientX, py: e.clientY, ox: off.x, oy: off.y, moved: false }; el.setPointerCapture(e.pointerId); el.classList.add("is-dragging"); });
  el.addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX - drag.px, dy = e.clientY - drag.py; if (Math.abs(dx) > 3 || Math.abs(dy) > 3) drag.moved = true; off = { x: drag.ox + dx, y: drag.oy + dy }; place(); });
  const up = e => { if (!drag) return; const m = drag.moved; drag = null; el.classList.remove("is-dragging"); try { el.releasePointerCapture(e.pointerId); } catch (_) {} if (!m) peel(); };
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); peel(); } });
  return { el, destroy(){ timers.forEach(clearTimeout); el.remove(); } };
}

/* ---------------------------------------------------------------- view */
let root = null, rail = null, hooks = {}, view = { scr: "home" }, cur = null, stickers = [];
const clearStickers = () => { stickers.forEach(s => s.destroy()); stickers = []; };

function mount(container, h){
  hooks = h || {};
  // the top navbar wraps to two rows on narrow screens: keep the full-bleed view clear of it
  const hud = document.querySelector(".hud");
  if (hud && window.ResizeObserver) new ResizeObserver(() => document.documentElement.style.setProperty("--hudh", Math.round(hud.getBoundingClientRect().bottom) + "px")).observe(hud);
  root = document.createElement("div"); root.className = "nqs"; root.id = "nqView"; root.hidden = true;
  container.appendChild(root);
  rail = document.createElement("div"); rail.className = "nq-rail"; rail.hidden = true;
  rail.setAttribute("role", "progressbar"); rail.setAttribute("aria-valuemin", "0");
  rail.innerHTML = `<div class="nq-rail-track"><span class="nq-rail-fill"></span><span class="nq-rail-ic"></span></div><span class="nq-rail-label"></span>`;
  document.getElementById("panel").appendChild(rail);
  root.addEventListener("click", onClick);
  document.addEventListener("keydown", onKey);
}
function route(){ if (hooks.route) hooks.route(view.scr === "home" ? "" : "u" + view.u); }

function show(arg){
  root.hidden = false;
  if (!arg) return home();
  let u = null, topic = null;
  if (/^u\d$/.test(arg)) u = +arg.slice(1);
  else if (TOPIC[arg]) { topic = arg; u = TOPIC[arg].unit; }
  else if (arg.startsWith("mix:")) { const n = arg.slice(4); u = n === "all" ? null : +n; }
  else { const g = LAB.nums.find(n => n.id === arg); if (g) { topic = g.sheet; u = g.unit; } }
  if (!u || !unitOf(u)) return home();
  if (topic) { const unit = unitOf(u), ti = unit.topics.findIndex(t => t.id === topic); if (ti >= 0) { const p = posOf(u); if (p.ti !== ti) { setPos(u, ti, 0); save(); } } }
  openUnit(u);
}
function hide(){ if (!root) return; root.hidden = true; rail.hidden = true; clearStickers(); }

/* ---------------- home: pick a unit */
function home(){
  view = { scr: "home" }; cur = null; clearStickers(); rail.hidden = true; route();
  const total = COURSE.reduce((s, u) => s + u.total, 0), pyq = BANK.filter(q => q.src === "pyq").length, slides = BANK.filter(q => q.src === "slides").length;
  const next = COURSE.find(u => !unitDone(u)) || COURSE[0];
  const trophies = COURSE.filter(u => trophyOf(u)).length;
  root.innerHTML = `
    <div class="nq-home enter">
      <section class="nq-welcome">
        <span class="nq-eyebrow">Numericals · EST prep</span>
        <h2 class="nq-h1">Numbers.<br>One small<br><em>step</em> at a time.</h2>
        <p class="nq-lead">${slides} numericals from your slides and ${pyq} from past papers, each with its full working, plus fresh-number practice. Pick an answer or drag the parts into place.</p>
        <div class="nq-actions">
          <button class="nq-btn primary rocket" data-a="unit" data-u="${next.num}"><span>${S.pos[next.num] ? "CONTINUE" : "START"} UNIT ${next.num}</span>${ROCKET}</button>
          <span class="nq-fine">${total} questions · ${trophies} / ${COURSE.length} trophies</span>
        </div>
      </section>
      <section class="nq-world" aria-label="Your study buddy">
        <div class="nq-orbit"></div><div class="nq-orbit two"></div>
        <div class="nq-world-ic">${ic(210, "idle", LAB.UCOLOR[next.num])}</div>
        <div class="nq-bubble">“I'm Chip.<br>Let's crunch some numbers.”</div>
        <div class="nq-stk-host" id="nqHomeStk"></div>
      </section>
    </div>
    <h3 class="nq-sub">Units</h3>
    <div class="nq-units">${COURSE.map(u => {
      const done = answeredU(u), tr = trophyOf(u), stale = !tr && S.trophy[u.num], pct = Math.round(100 * done / u.total);
      return `<button class="nq-unit ${tr ? "won" : ""}" data-a="unit" data-u="${u.num}" style="--uc:${LAB.UCOLOR[u.num]}">
        <span class="nq-unit-n">${String(u.num).padStart(2, "0")}</span>
        <span class="nq-unit-t"><strong>${esc(u.name)}</strong><small>${u.topics.length} topics · ${u.total} questions${starsIn(u) ? ` · <span class="nq-starn">★ ${starsIn(u)}</span>` : ""}</small><span class="nq-mini"><i style="width:${pct}%"></i></span></span>
        <span class="nq-unit-tr" title="${tr ? `Trophy: ${tr.best} / ${tr.total}` : stale ? "New questions were added: finish them to get the trophy back" : "No trophy yet"}">${tr ? TROPHY(tier(tr.best, tr.total)) : `${stale ? `<span class="nq-newq">NEW</span>` : ""}<span class="nq-unit-pct">${pct}%</span>`}</span>
      </button>`; }).join("")}</div>`;
  const host = document.getElementById("nqHomeStk");
  const notes = [
    { html: `<b class="stk-big">PYQ</b><span>Past-paper questions<br><strong>wear this sticker.</strong></span>`, cls: "pyq note-a", at: { x: -20, y: 0 }, tilt: -6 },
    { html: `<span class="stk-chip">✓</span><span>Right or wrong,<br><strong>you see the working.</strong></span>`, cls: "note-b", at: { x: 0, y: 0 }, tilt: 5 },
    { html: `<span class="stk-chip amber">⇄</span><span><strong>Drag. Drop. Done.</strong></span>`, cls: "note-c", at: { x: 0, y: 0 }, tilt: 7 }
  ];
  notes.forEach((n, i) => stickers.push(sticker(host, n.html, { cls: n.cls, at: n.at, tilt: n.tilt, delay: i * 90, bounds: { x: 60, y: 40 } })));
  toTop();
}

/* ---------------- a unit run */
function openUnit(n){
  const unit = unitOf(n); if (!unit) return home();
  cur = { unit, inst: {} };
  const p = posOf(n);
  if (p.ti >= unit.topics.length) return trophy(n, false);
  // a finished unit reopened for its new questions: pin the place to that question so answering doesn't move it
  if (!S.pos[n] || S.pos[n].done) { setPos(n, p.ti, p.qi); save(); }
  view = { scr: "q", u: n }; route(); question(); toTop();
}
const curTopic = () => cur.unit.topics[posOf(cur.unit.num).ti];
function instance(item){
  if (cur.inst[item.key]) return cur.inst[item.key];
  let q;
  if (item.bank) q = Object.assign({}, item.bank);
  else { q = fromGen(item.gen); if (!q) q = { type: "mcq", q: "This generator could not build a question.", a: "Next", w: [], sol: "" }; q.ref = item.gen.title; }
  if (q.type === "mcq") q.opts = U.shuffle([q.a, ...q.w]);
  else if (q.type === "open") q.marks = q.marks || "";
  else q.chips = U.shuffle([...q.parts.map(p => p[1]), ...(q.dec || [])].map((t, i) => ({ id: "c" + i, t })));
  q.state = { sel: null, placed: q.type === "dnd" ? q.parts.map(() => null) : null, checked: false, right: null, pick: null };
  return (cur.inst[item.key] = q);
}
function tier(r, t){ const x = t ? r / t : 0; return x >= 0.8 ? "gold" : x >= 0.5 ? "silver" : "bronze"; }
function pills(unit, p){
  return unit.topics.map((t, i) => {
    const a = answeredT(t), w = Math.round(100 * a / t.items.length);
    return `<span class="nq-pill ${i === p.ti ? "cur" : ""} ${a === t.items.length ? "done" : ""}" title="${t.id} · ${esc(t.title)}"><i style="width:${w}%"></i></span>`;
  }).join("");
}
// switch units from any question: a grid button back to all units, then one key per unit
function unitBar(n){
  return `<nav class="nq-ubar" aria-label="Units"><button class="nq-ub home" data-a="home" title="All units" aria-label="All units">${GRID}</button>${COURSE.map(u => {
    const pct = Math.round(100 * answeredU(u) / u.total);
    return `<button class="nq-ub ${u.num === n ? "cur" : ""}" data-a="unit" data-u="${u.num}" style="--c:${LAB.UCOLOR[u.num]};--p:${pct}%" title="Unit ${u.num} · ${esc(u.name)} · ${pct}% done" aria-label="Unit ${u.num}, ${esc(u.name)}" ${u.num === n ? 'aria-current="true"' : ""}>${u.num}</button>`; }).join("")}</nav>`;
}
function setRail(mood){
  const unit = cur.unit, p = posOf(unit.num), done = answeredU(unit);
  const pct = unit.total ? 100 * done / unit.total : 0;
  rail.hidden = false;
  rail.style.setProperty("--uc", LAB.UCOLOR[unit.num]);
  rail.setAttribute("aria-valuemax", unit.total); rail.setAttribute("aria-valuenow", done); rail.setAttribute("aria-label", `Unit ${unit.num} progress`);
  rail.querySelector(".nq-rail-fill").style.width = pct + "%";
  const icEl = rail.querySelector(".nq-rail-ic"); icEl.style.left = `clamp(26px, ${pct}%, calc(100% - 26px))`;
  const m = mood || "idle";
  if (icEl.dataset.mood !== m) { icEl.dataset.mood = m; icEl.innerHTML = ic(64, m, LAB.UCOLOR[unit.num]); }
  rail.querySelector(".nq-rail-label").textContent = done >= unit.total ? "Unit done" : `${done} / ${unit.total}`;
}

// the "you've met this one" marker on a question: right / wrong / done before, or just seen
function before(item, q, st){
  const r = S.res[item.key];
  if (q.type === "open") return r === "r" ? `<span class="nq-before" title="You marked this done.">${CHECK} Done</span>` : S.seen[item.key] && !st.checked ? `<span class="nq-before seen" title="You've opened this before.">Seen before</span>` : "";
  if (st.checked) return "";
  if (r === "r") return `<span class="nq-before" title="You answered this right before. Answer again if you like.">${CHECK} Right before</span>`;
  if (r === "w") return `<span class="nq-before wrong" title="You got this wrong last time.">${CROSS} Wrong before</span>`;
  if (S.seen[item.key]) return `<span class="nq-before seen" title="You've opened this before but not answered it.">Seen before</span>`;
  return "";
}
function goLabel(unit){
  return runOf(unit.num) ? (nextFix() < 0 ? (runOf(unit.num).mode === "star" ? "DONE" : "FINISH UNIT") : runOf(unit.num).mode === "star" ? "NEXT STARRED" : "NEXT TO FIX") : isLast() ? "FINISH UNIT" : lastInTopic() ? "FINISH TOPIC" : "NEXT";
}
function question(){
  const unit = cur.unit, p = posOf(unit.num), topic = curTopic(), item = topic.items[p.qi], q = instance(item), st = q.state;
  const open = q.type === "open", isDone = open && S.res[item.key] === "r";
  const nInUnit = indexIn(unit, p) + 1;
  clearStickers();
  const srcLine = item.src === "slides" ? `<span class="nq-src">From your slides · ${esc(q.ref)}</span>`
    : item.src === "gen" ? `<span class="nq-src">Practice · fresh numbers · ${esc(q.ref)}</span>` : "";
  root.innerHTML = `
    <div class="nq-top" style="--uc:${LAB.UCOLOR[unit.num]}">
      <div class="nq-top-l">${unitBar(unit.num)}<span class="nq-label dim">${runOf(unit.num) ? `<b class="nq-mode">${runOf(unit.num).mode === "star" ? "Starred" : "Fixing"} ${Math.max(1, runOf(unit.num).keys.indexOf(item.key) + 1)} of ${runOf(unit.num).keys.length}</b> · ` : ""}Unit ${unit.num} · ${esc(unit.name)} · Question ${p.qi + 1} of ${topic.items.length} in this topic · ${nInUnit} of ${unit.total} in the unit</span></div>
      <nav class="nq-nav" aria-label="Move between questions">
          <button class="nq-navb" data-a="prev" ${nInUnit === 1 ? "disabled" : ""} title="Previous question (←)" aria-label="Previous question">${ARROW_L}<span>Prev</span></button>
          <button class="nq-navb" data-a="skip" ${nInUnit === unit.total ? "disabled" : ""} title="Next question (→)" aria-label="Next question">${st.checked || isDone ? "<span>Next</span>" : "<span>Skip</span>"}${ARROW_R}</button>
        </nav>
      <div class="nq-top-r"><span class="nq-topic"><b>${topic.id}</b> ${esc(topic.title)}</span><span class="nq-pills" aria-label="Topic progress">${pills(unit, p)}</span></div>
    </div>
    <div class="nq-q ${st.checked ? "checked" : ""} ${open ? "isopen" : ""} enter" style="--uc:${LAB.UCOLOR[unit.num]}">
      <div class="nq-qmain">
      <div class="nq-qhead"><h2 class="nq-qn" tabindex="-1">Question ${p.qi + 1}</h2>
        <button class="nq-star ${S.star[item.key] ? "on" : ""}" data-a="star" aria-pressed="${!!S.star[item.key]}" title="Star this question (S)" aria-label="Star this question">${STAR}</button>
        ${before(item, q, st)}
        <div class="nq-stk-host" id="nqStk"></div></div>
      ${open ? `<span class="nq-src theory">Theory · ${esc(q.marks)} marks · answer it on paper, then compare with the solution</span>` : srcLine}
      <div class="nq-qtext">${q.q}</div>
      ${q.fig ? `<div class="nq-figwrap"><figure class="nq-fig ${/<img/.test(q.fig) ? "pic" : ""}" ${/<img/.test(q.fig) ? 'data-a="zoom" tabindex="0" role="button" aria-label="Figure. Click to enlarge."' : ""}>${q.fig}</figure></div>` : ""}
      <div class="nq-ans" id="nqAns"></div>
      <div class="nq-bottom">
        <span class="nq-fine">${open ? "Enter shows the solution, Enter again marks it done · ← → move · S stars" : q.type === "mcq" ? "Keys 1–" + q.opts.length + " pick · Enter checks · ← → move · S stars" : "Drag a chip onto a slot, or click a chip then a slot · Enter checks · ← → move · S stars"}</span>
        <span class="nq-btns">${open ? (isDone
          ? `<button class="nq-btn ghost" data-a="undone">Not done yet</button><button class="nq-btn primary rocket" data-a="next" id="nqGo"><span>${goLabel(unit)}</span>${ROCKET}</button>`
          : `${st.checked ? "" : `<button class="nq-btn ghost" data-a="reveal">Show solution</button>`}<button class="nq-btn primary" data-a="markdone" id="nqGo">${CHECK}<span>Mark as done</span></button>`) : `
          ${st.checked ? "" : `<button class="nq-btn ghost" data-a="giveup">Show me the answer</button>`}
          <button class="nq-btn primary ${st.checked ? "rocket" : ""}" data-a="${st.checked ? "next" : "check"}" id="nqGo">${st.checked ? `<span>${goLabel(unit)}</span>${ROCKET}` : "Check"}</button>`}
        </span>
      </div>
      </div>
      <div class="nq-sol-slot" id="nqSol"></div>
    </div>`;
  drawAnswer();
  if (st.checked) drawSolution();
  if (item.src === "pyq") {
    const host = document.getElementById("nqStk");
    stickers.push(sticker(host, `<b class="stk-big">PYQ</b><small>${esc(q.ref)}</small>`, { cls: "pyq", at: { x: Math.round(Math.random() * 40), y: Math.round(Math.random() * 24 - 14) }, bounds: { x: 150, y: 30 }, label: "Past-paper question sticker. Click to peel it off." }));
  }
  setRail(open ? (isDone ? "happy" : st.checked ? "think" : "idle") : st.checked ? (st.right ? "happy" : "sad") : "idle");
  updateGo();
  if (!S.seen[item.key]) { S.seen[item.key] = 1; save(); }
  root.querySelectorAll(".nq-figwrap img").forEach(im => { if (!im.complete) im.addEventListener("load", fit, { once: true }); });
  requestAnimationFrame(fit);
}
// keep a question on one screen (wide layouts): shrink the figure into the room that is left, then put long slot
// lists in two columns, then tighten the spacing
function fit(){
  const pane = root && root.closest(".panel"); if (!pane || innerWidth < 1100 || view.scr !== "q") return;
  const over = () => pane.scrollHeight - pane.clientHeight;
  let o = over(); if (o <= 0) return;
  const qq = root.querySelector(".nq-q"), sl = root.querySelector(".nq-slots"), fig = root.querySelector(".nq-figwrap img, .nq-figwrap svg, .nq-figwrap .nq-tw");
  if (qq) { qq.classList.add("tight"); o = over(); }
  if (o > 0 && sl && sl.children.length > 4) { sl.classList.add("two"); o = over(); }
  if (o > 0 && fig) {
    // try two layouts and keep the better one: (A) shrink the figure; (B) move the chips and buttons under the
    // figure, then shrink the figure into what is left
    const shrink = () => { const ov = over(); if (ov <= 0) return; const h = fig.getBoundingClientRect().height; fig.style.maxHeight = Math.max(110, Math.floor(h - ov - 6)) + "px"; };
    shrink(); const oA = over();
    if (oA > 0 && sl && qq) {
      const keep = fig.style.maxHeight; fig.style.maxHeight = ""; qq.classList.add("bankleft"); shrink();
      if (over() >= oA) { qq.classList.remove("bankleft"); fig.style.maxHeight = keep; }
    }
  }
}
addEventListener("resize", () => { if (view && view.scr === "q" && root && !root.hidden) question(); });
const isLast = () => { const u = cur.unit, p = posOf(u.num); return p.ti === u.topics.length - 1 && p.qi === curTopic().items.length - 1; };
const lastInTopic = () => posOf(cur.unit.num).qi === curTopic().items.length - 1;
function curQ(){ const p = posOf(cur.unit.num); return instance(curTopic().items[p.qi]); }

function drawAnswer(){
  const q = curQ(), st = q.state, box = document.getElementById("nqAns");
  if (q.type === "open") { box.innerHTML = `<div class="nq-open"></div>`; return; }
  if (q.type === "mcq") {
    box.innerHTML = `<div class="nq-opts" role="radiogroup" aria-label="Answer options">${q.opts.map((o, i) => {
      let cls = st.sel === i ? "sel" : "";
      if (st.checked) { if (o === q.a) cls += " right"; else if (st.sel === i) cls += " wrong"; else cls += " dim"; }
      return `<button class="nq-opt ${cls}" role="radio" aria-checked="${st.sel === i}" data-a="opt" data-i="${i}" ${st.checked ? "disabled" : ""}>
        <span class="nq-opt-n">${String(i + 1).padStart(2, "0")}</span><span class="nq-opt-t">${esc(o)}</span>
        <span class="nq-opt-c">${st.checked && o === q.a ? CHECK : st.checked && st.sel === i ? CROSS : st.sel === i ? CHECK : ""}</span></button>`; }).join("")}</div>`;
  } else {
    const inSlot = new Set(st.placed.filter(Boolean));
    box.innerHTML = `<div class="nq-slots">${q.parts.map((pt, k) => {
      const c = q.chips.find(x => x.id === st.placed[k]);
      const ok = st.checked ? (c && c.t.trim() === pt[1].trim()) : null;
      return `<div class="nq-slotrow ${st.checked ? (ok ? "right" : "wrong") : ""}">
        <span class="nq-slot-l">${esc(pt[0])}</span>
        <button class="nq-slot ${c ? "full" : ""} ${st.pick && !c ? "wait" : ""}" data-a="slot" data-k="${k}" aria-label="Slot for ${esc(pt[0])}${c ? ", holds " + esc(c.t) : ", empty"}" ${st.checked ? "disabled" : ""}>
          ${c ? `<span class="nq-chip placed" data-chip="${c.id}">${esc(c.t)}</span>` : `<span class="nq-slot-hint">drop here</span>`}</button>
        ${st.checked && !ok ? `<span class="nq-slot-fix">${CHECK}${esc(pt[1])}</span>` : st.checked ? `<span class="nq-slot-ok">${CHECK}</span>` : ""}
      </div>`; }).join("")}</div>
      <div class="nq-bank" id="nqBank" aria-label="Answer chips">${q.chips.filter(c => !inSlot.has(c.id)).map(c => `<button class="nq-chip ${st.pick === c.id ? "picked" : ""}" data-a="chip" data-chip="${c.id}" ${st.checked ? "disabled" : ""}>${esc(c.t)}</button>`).join("") || `<span class="nq-fine">All chips placed. Check when ready.</span>`}</div>`;
  }
}
function drawSolution(){
  const q = curQ(), st = q.state, box = document.getElementById("nqSol");
  const right = st.right, tag = q.off ? `<span class="nq-offtag">Official solution</span>` : q.type === "open" ? `<span class="nq-offtag mine">Written from your slides · no official solution for this paper</span>` : "";
  if (q.type === "open") {
    box.innerHTML = `<section class="nq-sol open" aria-live="polite"><header><b>Solution</b>${tag}</header><div class="nq-sol-body">${q.sol}</div></section>`;
    return;
  }
  const ans = q.type === "mcq" ? esc(q.a) : q.parts.map(p => `${esc(p[0])}: <b>${esc(p[1])}</b>`).join(" · ");
  box.innerHTML = `<section class="nq-sol ${right ? "ok" : "no"}" aria-live="polite">
    <header>${right ? `${CHECK}<b>Correct.</b> Here's the working, so it sticks.` : `${CROSS}<b>${st.gaveUp ? "Here's how it's done." : "Not quite."}</b> ${q.type === "mcq" ? `The answer is <span class="nq-sol-a">${ans}</span>.` : "The right placements are shown in the slots."}`}${tag}</header>
    <div class="nq-sol-body">${q.sol || "<p>No worked solution for this one.</p>"}</div></section>`;
}
function updateGo(){
  const q = curQ(), st = q.state, b = document.getElementById("nqGo"); if (!b || st.checked || q.type === "open") return;
  b.disabled = q.type === "mcq" ? st.sel == null : st.placed.some(x => !x);
}

// theory questions: open the solution, and mark done / not done (done counts as answered right)
function reveal(){
  const q = curQ(); if (q.type !== "open" || q.state.checked) return;
  q.state.checked = true; question(); toSolution();
}
function markDone(v){
  const q = curQ(), item = curTopic().items[posOf(cur.unit.num).qi]; if (q.type !== "open") return;
  if (v) { S.res[item.key] = "r"; q.state.checked = true; } else delete S.res[item.key];
  save(); question(); if (hooks.stats) hooks.stats();
  const go = document.getElementById("nqGo"); if (go) go.focus({ preventScroll: true });
}
function toSolution(){
  const sol = document.getElementById("nqSol"), pane = root.closest(".panel");
  if (sol && pane) requestAnimationFrame(() => {
    const r = sol.getBoundingClientRect(), below = r.bottom - (innerHeight - 130), room = r.top - 90;
    if (below > 0 && room > 0) pane.scrollBy({ top: Math.min(below, room), behavior: reduce.matches ? "auto" : "smooth" });
  });
}
function check(giveUp){
  const q = curQ(), st = q.state; if (st.checked || q.type === "open") return;
  if (q.type === "mcq") st.right = !giveUp && st.sel != null && q.opts[st.sel] === q.a;
  else {
    if (giveUp) { // put every chip where it belongs
      const pool = q.chips.slice(); st.placed = q.parts.map(p => { const i = pool.findIndex(c => c.t.trim() === p[1].trim()); return i >= 0 ? pool.splice(i, 1)[0].id : null; });
    }
    st.right = !giveUp && q.parts.every((p, k) => { const c = q.chips.find(x => x.id === st.placed[k]); return c && c.t.trim() === p[1].trim(); });
  }
  st.checked = true; st.gaveUp = !!giveUp;
  const p = posOf(cur.unit.num), item = curTopic().items[p.qi];
  S.res[item.key] = st.right ? "r" : "w"; save();
  if (st.right) { const ns = store.get("caolab.num", {}); ns[item.key] = (ns[item.key] || 0) + 1; store.set("caolab.num", ns); if (hooks.stats) hooks.stats(); }
  question();
  // bring the solution into view above the rail without pushing the question off the top
  const sol = document.getElementById("nqSol"), pane = root.closest(".panel");
  if (sol && pane) requestAnimationFrame(() => {
    const r = sol.getBoundingClientRect(), below = r.bottom - (innerHeight - 130), room = r.top - 90;
    if (below > 0 && room > 0) pane.scrollBy({ top: Math.min(below, room), behavior: reduce.matches ? "auto" : "smooth" });
  });
  if (!st.right && !reduce.matches) { const w = root.querySelector(".nq-opt.wrong, .nq-slotrow.wrong"); if (w) w.classList.add("shake"); }
  const go = document.getElementById("nqGo"); if (go) go.focus({ preventScroll: true });
}
function step(d){
  const unit = cur.unit, n = unit.num, i = indexIn(unit, posOf(n)) + d;
  if (i < 0 || i >= unit.total) return;
  let ti = 0, qi = i; while (qi >= unit.topics[ti].items.length) qi -= unit.topics[ti++].items.length;
  setPos(n, ti, qi); save(); question(); focusQ();
}
// in "fix" mode (after a unit is done) only wrong and skipped questions come up
function nextFix(){
  const unit = cur.unit, i = indexIn(unit, posOf(unit.num));
  const keys = new Set(runOf(unit.num).keys), want = x => keys.has(x.it.key);
  return flat(unit).findIndex((x, j) => j > i && want(x));
}
function next(){
  const unit = cur.unit, n = unit.num, p = posOf(n), topic = curTopic();
  if (S.fix[n]) {
    const j = nextFix();
    if (j >= 0) { const x = flat(unit)[j]; setPos(n, x.ti, x.qi); save(); question(); focusQ(); return; }
    const wasStar = S.fix[n].mode === "star"; delete S.fix[n]; S.pos[n] = { done: true }; save(); return trophy(n, !wasStar);
  }
  if (p.qi + 1 < topic.items.length) { setPos(n, p.ti, p.qi + 1); save(); question(); focusQ(); return; }
  // end of a topic
  setPos(n, p.ti + 1, 0); save();
  if (p.ti + 1 >= unit.topics.length) return trophy(n, true);
  topicDone(topic, p.ti);
}
const toTop = () => { const pane = root.closest(".panel"); if (pane) pane.scrollTo({ top: 0, behavior: reduce.matches ? "auto" : "smooth" }); };
function focusQ(){ const h = root.querySelector(".nq-qn"); if (h) h.focus({ preventScroll: true }); toTop(); }
const scoreOf = items => items.filter(it => S.res[it.key] === "r").length;

function topicDone(topic, ti){
  clearStickers(); view = { scr: "topic", u: cur.unit.num };
  const unit = cur.unit, right = scoreOf(topic.items), nxt = unit.topics[ti + 1];
  root.innerHTML = `
    <div class="nq-top" style="--uc:${LAB.UCOLOR[unit.num]}"><div class="nq-top-l">${unitBar(unit.num)}<span class="nq-label dim">Unit ${unit.num} · ${esc(unit.name)}</span></div>
      <div class="nq-top-r"><span class="nq-topic"><b>${topic.id}</b> cleared</span><span class="nq-pills">${pills(unit, posOf(unit.num))}</span></div></div>
    <div class="nq-mid enter" style="--uc:${LAB.UCOLOR[unit.num]}">
      <div class="nq-mid-ic">${ic(150, right / topic.items.length >= 0.5 ? "happy" : "think", LAB.UCOLOR[unit.num])}</div>
      <span class="nq-eyebrow">Topic ${topic.id} cleared</span>
      <h2 class="nq-h2">${esc(topic.title)}</h2>
      <p class="nq-score"><b>${right}</b> / ${topic.items.length} right</p>
      <div class="nq-actions center">
        <button class="nq-btn primary rocket" data-a="go-on"><span>NEXT TOPIC · ${nxt.id}</span>${ROCKET}</button>
        <button class="nq-btn ghost" data-a="home">All units</button>
      </div>
      <p class="nq-fine">Up next: ${esc(nxt.title)} · ${nxt.items.length} question${nxt.items.length > 1 ? "s" : ""}</p>
    </div>`;
  setRail("happy"); toTop();
  const b = root.querySelector('[data-a="go-on"]'); if (b) b.focus({ preventScroll: true });
}

function trophy(n, fresh){
  clearStickers(); view = { scr: "trophy", u: n }; route();
  const unit = unitOf(n); cur = cur && cur.unit.num === n ? cur : { unit, inst: {} };
  const all = unit.topics.flatMap(t => t.items), right = scoreOf(all);
  if (fresh) { const old = S.trophy[n]; S.trophy[n] = { best: Math.max(right, old ? old.best : 0), last: right, total: all.length, at: Date.now() }; save(); }
  const tr = S.trophy[n] || { best: right, last: right, total: all.length };
  const t = tier(tr.last != null ? tr.last : tr.best, tr.total);
  const nextU = COURSE.find(u => u.num > n && !unitDone(u)) || COURSE.find(u => u.num !== n && !unitDone(u));
  const missed = all.filter(it => S.res[it.key] !== "r").length, starred = all.filter(it => S.star[it.key]).length;
  root.innerHTML = `
    <div class="nq-mid trophy-screen enter" style="--uc:${LAB.UCOLOR[n]}">
      <div class="nq-confetti" aria-hidden="true">${Array.from({ length: 22 }, (_, i) => `<i style="--i:${i};--x:${Math.round(Math.random() * 100)}%;--d:${(Math.random() * .6).toFixed(2)}s;--r:${Math.round(Math.random() * 360)}deg"></i>`).join("")}</div>
      <div class="nq-tro-wrap">${TROPHY(t)}</div>
      <span class="nq-eyebrow">Unit ${n} complete · ${t} trophy</span>
      <h2 class="nq-h2">${esc(unit.title)}</h2>
      <p class="nq-score"><b>${tr.last != null ? tr.last : tr.best}</b> / ${tr.total} right${tr.best > (tr.last || 0) ? ` · best ${tr.best}` : ""}</p>
      <div class="nq-actions center">
        ${nextU ? `<button class="nq-btn primary rocket" data-a="unit" data-u="${nextU.num}"><span>${nextU.num > n ? "NEXT" : "ON TO"} UNIT · ${nextU.num}</span>${ROCKET}</button>` : `<span class="nq-allwon">All ${COURSE.length} trophies. Go get that EST.</span>`}
        <button class="nq-btn ghost" data-a="replay" data-u="${n}">${missed ? `Fix the ${missed} wrong or skipped` : "Practise this unit again"}</button>
        ${starred ? `<button class="nq-btn ghost" data-a="starred" data-u="${n}">Go through the ${starred} starred</button>` : ""}
        <button class="nq-btn ghost" data-a="home">All units</button>
      </div>
    </div>`;
  setRailDone(unit); toTop();
}
function setRailDone(unit){
  rail.hidden = false; rail.style.setProperty("--uc", LAB.UCOLOR[unit.num]);
  rail.querySelector(".nq-rail-fill").style.width = "100%";
  const icEl = rail.querySelector(".nq-rail-ic"); icEl.style.left = "calc(100% - 26px)"; icEl.dataset.mood = "happy"; icEl.innerHTML = ic(64, "happy", LAB.UCOLOR[unit.num]);
  rail.querySelector(".nq-rail-label").textContent = "Unit done";
}

/* ---------------------------------------------------------------- input */
function launch(btn, fn){
  if (reduce.matches || !btn || !btn.classList.contains("rocket")) return fn();
  if (btn.classList.contains("is-launching")) return;
  btn.classList.add("is-launching"); setTimeout(fn, 620);
}
function onClick(e){
  const b = e.target.closest("[data-a]"); if (!b || b.disabled) return;
  const a = b.dataset.a;
  if (a === "unit") return launch(b, () => openUnit(+b.dataset.u));
  if (a === "home") return home();
  if (a === "replay" || a === "starred") {
    // right answers stay done: "fix" walks only the wrong and skipped ones; "starred" walks the starred ones
    const n = +b.dataset.u, unit = unitOf(n);
    const list = a === "starred" ? flat(unit).filter(x => S.star[x.it.key]) : pending(unit);
    delete S.fix[n];
    if (a === "replay" && list.length) { list.forEach(x => { if (S.res[x.it.key] === "w") delete S.res[x.it.key]; }); S.fix[n] = { mode: "fix", keys: list.map(x => x.it.key) }; }
    if (a === "starred" && list.length) S.fix[n] = { mode: "star", keys: list.map(x => x.it.key) };
    const x = list[0] || flat(unit)[0]; setPos(n, x.ti, x.qi); save(); cur = null; return openUnit(n);
  }
  if (a === "star") { const it = curTopic().items[posOf(cur.unit.num).qi]; if (S.star[it.key]) delete S.star[it.key]; else S.star[it.key] = true; save(); b.classList.toggle("on", !!S.star[it.key]); b.setAttribute("aria-pressed", !!S.star[it.key]); return; }
  if (a === "zoom") return zoom(b);
  if (a === "go-on") return launch(b, () => { view = { scr: "q", u: cur.unit.num }; question(); focusQ(); });
  if (a === "next") return launch(b, next);
  if (a === "prev") return step(-1);
  if (a === "skip") return step(1);
  if (a === "check") return check(false);
  if (a === "reveal") return reveal();
  if (a === "markdone") return markDone(true);
  if (a === "undone") return markDone(false);
  if (a === "giveup") return check(true);
  const q = cur && view.scr === "q" ? curQ() : null; if (!q || q.state.checked) return;
  const st = q.state;
  if (a === "opt") { st.sel = +b.dataset.i; drawAnswer(); updateGo(); const o = root.querySelector(`.nq-opt[data-i="${st.sel}"]`); if (o) o.focus({ preventScroll: true }); }
  else if (a === "chip") { if (dragJustEnded) return; st.pick = st.pick === b.dataset.chip ? null : b.dataset.chip; drawAnswer(); }
  else if (a === "slot") {
    if (dragJustEnded) return;
    const k = +b.dataset.k;
    if (st.pick) { placeChip(q, st.pick, k); st.pick = null; }
    else if (st.placed[k]) st.placed[k] = null;
    drawAnswer(); updateGo();
  }
}
// a slide figure at full size; click anywhere or press Escape to close
function zoom(fig){
  const im = fig.querySelector("img"); if (!im) return;
  const ov = document.createElement("div"); ov.className = "nq-zoom"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Figure, enlarged. Click or press Escape to close.");
  ov.innerHTML = `<figure><img src="${im.getAttribute("src")}" alt="${esc(im.alt)}"><figcaption>Click anywhere or press Esc to close</figcaption></figure>`;
  const close = () => { ov.remove(); document.removeEventListener("keydown", onEsc, true); fig.focus && fig.focus({ preventScroll: true }); };
  const onEsc = e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); } };
  ov.addEventListener("click", close); document.addEventListener("keydown", onEsc, true);
  document.body.appendChild(ov);
}
function placeChip(q, chipId, k){
  const st = q.state, prev = st.placed.indexOf(chipId), occupant = st.placed[k];
  if (prev >= 0) st.placed[prev] = occupant && prev !== k ? occupant : null;
  st.placed[k] = chipId;
}
function onKey(e){
  if (!root || root.hidden || view.scr !== "q" || e.metaKey || e.ctrlKey || e.altKey) return;
  if (!(e.target instanceof Element) || e.target.matches("input,textarea,select")) return;
  if ((e.key === "Enter" || e.key === " ") && e.target.matches('.nq-fig[data-a="zoom"]')) { e.preventDefault(); return zoom(e.target); }
  const q = curQ(), st = q.state;
  if (e.key === "Enter" && !e.target.closest(".nq-stk")) {
    // a focused button acts on its own, except the main button and an option that is already picked (Enter checks)
    const t = e.target;
    if (t.closest("button") && t.id !== "nqGo" && !(t.closest(".nq-opt") && st.sel != null && !st.checked)) return;
    e.preventDefault();
    if (q.type === "open") { if (!st.checked) reveal(); else if (S.res[curTopic().items[posOf(cur.unit.num).qi].key] !== "r") markDone(true); else launch(document.getElementById("nqGo"), next); return; }
    if (st.checked) { const b = document.getElementById("nqGo"); launch(b, next); }
    else if (q.type === "mcq" ? st.sel != null : !st.placed.some(x => !x)) check(false);
    return;
  }
  if ((e.key === "s" || e.key === "S") && !e.target.closest(".nq-stk")) { const b = root.querySelector('[data-a="star"]'); if (b) { e.preventDefault(); b.click(); } return; }
  if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !e.target.closest(".nq-stk")) { e.preventDefault(); return step(e.key === "ArrowLeft" ? -1 : 1); }
  if (q.type === "mcq" && !st.checked && /^[1-9]$/.test(e.key) && +e.key <= q.opts.length) { e.preventDefault(); st.sel = +e.key - 1; drawAnswer(); updateGo(); }
}

/* drag and drop for chips (pointer events, with a floating ghost) */
let drag = null, dragJustEnded = false;
document.addEventListener("pointerdown", e => {
  const c = e.target.closest(".nq-chip[data-chip]"); if (!c || !root || !root.contains(c) || e.button !== 0) return;
  const q = cur && view.scr === "q" ? curQ() : null; if (!q || q.type !== "dnd" || q.state.checked) return;
  drag = { id: c.dataset.chip, x: e.clientX, y: e.clientY, ghost: null, over: null };
});
document.addEventListener("pointermove", e => {
  if (!drag) return;
  if (!drag.ghost) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    const q = curQ(), c = q.chips.find(x => x.id === drag.id);
    drag.ghost = document.createElement("div"); drag.ghost.className = "nq-chip nq-ghost"; drag.ghost.textContent = c.t; document.body.appendChild(drag.ghost);
    root.querySelectorAll(`[data-chip="${drag.id}"]`).forEach(x => x.classList.add("lifted"));
  }
  e.preventDefault();
  drag.ghost.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%) rotate(-3deg)`;
  const el = document.elementFromPoint(e.clientX, e.clientY), sl = el && el.closest(".nq-slot");
  if (drag.over && drag.over !== sl) drag.over.classList.remove("over");
  drag.over = sl; if (sl) sl.classList.add("over");
}, { passive: false });
document.addEventListener("pointerup", e => {
  if (!drag) return;
  const d = drag; drag = null;
  if (!d.ghost) return; // a click: handled by the click handler
  d.ghost.remove(); if (d.over) d.over.classList.remove("over");
  const q = curQ(), st = q.state;
  const el = document.elementFromPoint(e.clientX, e.clientY), sl = el && el.closest(".nq-slot"), bank = el && el.closest("#nqBank");
  if (sl) placeChip(q, d.id, +sl.dataset.k);
  else if (bank) { const k = st.placed.indexOf(d.id); if (k >= 0) st.placed[k] = null; }
  st.pick = null;
  dragJustEnded = true; setTimeout(() => { dragJustEnded = false; }, 0);
  drawAnswer(); updateGo();
});

LAB.numq = { mount, show, hide, course: COURSE, fromGen };
})();
