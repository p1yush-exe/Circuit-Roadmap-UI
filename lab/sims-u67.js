/* CAO Lab — Unit 6 & 7 simulations */
(function(){
"use strict";
const { u: U, svg: S } = LAB;
const add = o => LAB.sims.push(o);

/* ============================================================ cache mapping */
add({ id: "cache", unit: 6, sheet: "6.4", title: "Cache mapping simulator",
desc: "Feed a sequence of word addresses into a direct, set-associative or fully associative cache. Each access shows the tag | index | offset split, which line it lands in, and whether it hits.",
render(el){
  let i = 0, trace = [];
  el.innerHTML = `<div class="card"><div class="row">
      <label class="ctl"><span>Address bits</span><input class="in mono w60" type="number" id="ab" value="8" min="4" max="16"></label>
      <label class="ctl"><span>Cache lines</span><select class="in" id="cl">${[2,4,8,16,32].map(x => `<option ${x === 8 ? "selected" : ""}>${x}</option>`).join("")}</select></label>
      <label class="ctl"><span>Block size (words)</span><select class="in" id="bs">${[1,2,4,8].map(x => `<option ${x === 2 ? "selected" : ""}>${x}</option>`).join("")}</select></label>
      <label class="ctl"><span>Mapping</span><select class="in" id="mp"><option value="1">Direct</option><option value="2">2-way set assoc.</option><option value="4">4-way set assoc.</option><option value="0">Fully associative</option></select></label>
      <label class="ctl"><span>Replace</span><select class="in" id="rp"><option>LRU</option><option>FIFO</option></select></label></div>
    <div class="row" style="margin-top:10px"><label class="ctl" style="flex:1"><span>Addresses</span><input class="in mono wfull" id="seq" value="0 4 8 2 16 1 32 4 0 18 8 34"></label></div>
    <div class="row" style="margin-top:10px"><button class="btn sm" id="rs">Reset</button><button class="btn sm primary" id="nx">Next access →</button><button class="btn sm" id="all">Run all</button><span class="muted" id="st"></span></div></div>
    <div id="split"></div><div class="grid2"><div class="card"><h3>Cache contents</h3><div id="cache"></div></div><div class="card"><h3>Access history</h3><div id="hist"></div></div></div>`;
  const $ = s => el.querySelector(s);
  function cfg(){
    const ab = U.clamp(parseInt($("#ab").value, 10) || 8, 4, 16), L = +$("#cl").value, B = +$("#bs").value, k0 = +$("#mp").value;
    const k = k0 === 0 ? L : Math.min(k0, L), sets = L / k;
    const ob = Math.log2(B), ib = Math.log2(sets), tb = ab - ob - ib;
    const seq = ($("#seq").value.match(/0x[0-9a-f]+|\d+/gi) || []).map(x => parseInt(x)).filter(x => x < 2 ** ab);
    return { ab, L, B, k, sets, ob, ib, tb, seq, rp: $("#rp").value, name: k0 === 1 ? "Direct" : k0 === 0 ? "Fully associative" : `${k}-way set associative` };
  }
  function simulate(c, upto){
    const lines = [...Array(c.sets)].map(() => []); const hist = []; let t = 0;
    for (let n = 0; n < upto; n++) {
      const a = c.seq[n], blk = Math.floor(a / c.B), set = blk % c.sets, tag = Math.floor(blk / c.sets), off = a % c.B; t++;
      const S0 = lines[set]; let way = S0.findIndex(l => l.tag === tag), hit = way >= 0, victim = null;
      if (hit) S0[way].used = t;
      else { if (S0.length < c.k) { S0.push({ tag, blk, used: t, in: t }); way = S0.length - 1; }
        else { const key = c.rp === "LRU" ? "used" : "in"; way = S0.reduce((m, l, j) => l[key] < S0[m][key] ? j : m, 0); victim = S0[way].blk; S0[way] = { tag, blk, used: t, in: t }; } }
      hist.push({ a, blk, set, tag, off, hit, way, victim });
    }
    return { lines, hist };
  }
  function draw(){
    const c = cfg(); if (i > c.seq.length) i = c.seq.length;
    if (c.tb < 0) { $("#split").innerHTML = `<p class="nomsg">Cache is bigger than memory: raise address bits.</p>`; return; }
    const { lines, hist } = simulate(c, i), last = hist[hist.length - 1];
    const fmtSplit = (a) => { const b = U.bin(a, c.ab); return `<span style="color:var(--c1)">${b.slice(0, c.tb)}</span>${c.ib ? ` <span style="color:var(--c4)">${b.slice(c.tb, c.tb + c.ib)}</span>` : ""}${c.ob ? ` <span style="color:var(--c6)">${b.slice(c.tb + c.ib)}</span>` : ""}`; };
    $("#split").innerHTML = `<div class="card"><h3>${c.name} · address format</h3><div class="row" style="gap:18px"><span><b style="color:var(--c1)">Tag</b> ${c.tb} bits</span>${c.ib ? `<span><b style="color:var(--c4)">${c.k === 1 ? "Index (line)" : "Set"}</b> ${c.ib} bits</span>` : ""}${c.ob ? `<span><b style="color:var(--c6)">Word</b> ${c.ob} bits</span>` : ""}<span class="muted">${c.sets} set${c.sets > 1 ? "s" : ""} × ${c.k} way${c.k > 1 ? "s" : ""}, ${c.L * c.B} words</span></div>
      ${last ? `<div class="big-out" style="margin-top:10px">${last.a} = ${fmtSplit(last.a)}</div><p style="margin:6px 0 0">Block ${last.blk} → ${c.sets > 1 ? `set ${last.set}` : "any line"}, tag ${last.tag}: ${last.hit ? `<span class="pill good">HIT</span>` : `<span class="pill bad">MISS</span>${last.victim != null ? ` replaced block ${last.victim} (${c.rp})` : " (empty line filled)"}`}</p>` : `<p class="muted" style="margin:8px 0 0">Press Next access.</p>`}
      <p class="hint">Mano's "index" for direct mapping = line bits + word bits = ${c.ib + c.ob} bits.</p></div>`;
    $("#cache").innerHTML = `<table class="tbl"><tr><th>${c.sets > 1 ? "Set" : "Line"}</th>${[...Array(c.k)].map((_, w) => `<th>${c.k > 1 ? "Way " + w : "Tag · block"}</th>`).join("")}</tr>${lines.map((S0, s) => `<tr><td class="mono">${s}</td>${[...Array(c.k)].map((_, w) => { const l = S0[w]; const cur = last && last.set === s && last.way === w;
      return `<td class="mono" style="${cur ? `background:${last.hit ? "var(--good-soft)" : "var(--bad-soft)"}` : ""}">${l ? `tag ${l.tag} · B${l.blk} <small class="muted">[${l.blk * c.B}–${l.blk * c.B + c.B - 1}]</small>` : `<span class="muted">empty</span>`}</td>`; }).join("")}</tr>`).join("")}</table>`;
    const hits = hist.filter(h => h.hit).length;
    $("#hist").innerHTML = `<div class="tbl-wrap" style="max-height:330px;overflow-y:auto"><table class="tbl"><tr><th>Addr</th><th>Block</th><th>${c.sets > 1 ? "Set" : "–"}</th><th>Tag</th><th></th></tr>${hist.map(h => `<tr><td class="mono">${h.a}</td><td class="mono">${h.blk}</td><td class="mono">${c.sets > 1 ? h.set : "–"}</td><td class="mono">${h.tag}</td><td>${h.hit ? `<span class="pill good">H</span>` : `<span class="pill bad">M</span>`}</td></tr>`).join("")}</table></div>`;
    $("#st").innerHTML = `${i} / ${c.seq.length} · hits ${hits} · hit ratio ${i ? U.fmt(hits / i, 3) : "–"}`;
  }
  el.querySelectorAll("input,select").forEach(x => x.addEventListener("input", () => { draw(); }));
  $("#rs").onclick = () => { i = 0; draw(); };
  $("#nx").onclick = () => { i++; draw(); };
  $("#all").onclick = () => { i = cfg().seq.length; draw(); };
  draw();
}});

/* ============================================================ page replacement */
add({ id: "paging", unit: 6, sheet: "6.9", title: "Page replacement: FIFO, LRU, Optimal",
desc: "Enter a reference string and the number of frames. The table shows frame contents after each reference; red columns are page faults. Try the Belady preset with FIFO at 3 and 4 frames.",
render(el){
  el.innerHTML = `<div class="card"><div class="row"><label class="ctl" style="flex:1"><span>Reference string</span><input class="in mono wfull" id="rs" value="7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1"></label>
    <label class="ctl"><span>Frames</span><input class="in mono w60" type="number" id="fr" value="3" min="1" max="8"></label>
    <span class="seg" id="al"><button data-a="FIFO">FIFO</button><button data-a="LRU">LRU</button><button data-a="OPT">Optimal</button></span></div>
    <div class="row" style="margin-top:8px;gap:6px"><button class="btn sm" data-p="7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1">Textbook string</button><button class="btn sm" data-p="1 2 3 4 1 2 5 1 2 3 4 5">Belady's anomaly</button><button class="btn sm" data-p="4 3 2 1 4 3 5 4 3 2 1 5">Another</button></div></div>
    <div class="card" style="overflow-x:auto"><div id="tb"></div></div><div id="cmp"></div>`;
  const $ = s => el.querySelector(s);
  let alg = "FIFO";
  const run = (ref, F, a) => {
    let fr = [], q = [], last = {}, out = [], faults = 0;
    ref.forEach((p, t) => {
      last[p] = t; let fault = false, victim = null;
      if (!fr.includes(p)) { fault = true; faults++;
        if (fr.length < F) fr.push(p);
        else {
          if (a === "FIFO") victim = q.shift();
          else if (a === "LRU") victim = fr.reduce((m, x) => ((last[x] ?? -1) < (last[m] ?? -1) ? x : m), fr[0] === p ? fr[1] : fr[0]);
          else { let far = -1; fr.forEach(x => { const nx = ref.indexOf(x, t + 1); const d = nx < 0 ? Infinity : nx; if (d > far) { far = d; victim = x; } }); }
          fr[fr.indexOf(victim)] = p;
        }
        if (a === "FIFO") q.push(p);
      }
      out.push({ p, fr: fr.slice(), fault, victim });
    });
    return { out, faults };
  };
  function draw(){
    el.querySelectorAll("#al button").forEach(b => b.classList.toggle("on", b.dataset.a === alg));
    const ref = ($("#rs").value.match(/\d+/g) || []).map(Number), F = U.clamp(parseInt($("#fr").value, 10) || 3, 1, 8);
    if (!ref.length) return;
    const { out, faults } = run(ref, F, alg);
    $("#tb").innerHTML = `<table class="tbl" style="width:auto;text-align:center"><tr><th>Ref</th>${out.map(o => `<th class="c mono" style="${o.fault ? "background:var(--bad-soft)" : ""}">${o.p}</th>`).join("")}</tr>
      ${[...Array(F)].map((_, f) => `<tr><td>Frame ${f + 1}</td>${out.map(o => `<td class="mono c" style="${o.fault && o.fr[f] === o.p ? "font-weight:700;color:var(--bad)" : ""}">${o.fr[f] ?? ""}</td>`).join("")}</tr>`).join("")}
      <tr><td>Fault</td>${out.map(o => `<td class="c">${o.fault ? "●" : ""}</td>`).join("")}</tr></table>
      <p style="margin:10px 0 0"><b>${alg}</b> with ${F} frames: <b>${faults}</b> page faults, ${ref.length - faults} hits, hit ratio ${U.fmt((ref.length - faults) / ref.length, 3)}</p>`;
    const rowsF = [...new Set([Math.max(1, F - 1), F, F + 1])];
    $("#cmp").innerHTML = `<div class="card"><h3>Compare (faults)</h3><table class="tbl" style="width:auto"><tr><th>Frames</th><th>FIFO</th><th>LRU</th><th>Optimal</th></tr>${rowsF.map(f => `<tr class="${f === F ? "hi" : ""}"><td>${f}</td>${["FIFO", "LRU", "OPT"].map(a => `<td class="mono">${run(ref, f, a).faults}</td>`).join("")}</tr>`).join("")}</table>
      <p class="hint">Optimal (replace the page used farthest in the future) is the lower bound. FIFO can get worse with more frames (Belady's anomaly); LRU and Optimal can't.</p></div>`;
  }
  $("#al").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { alg = b.dataset.a; draw(); } });
  el.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { $("#rs").value = b.dataset.p; draw(); });
  el.querySelectorAll("input").forEach(x => x.addEventListener("input", draw));
  draw();
}});

/* ============================================================ associative memory */
add({ id: "cam", unit: 6, sheet: "6.6", title: "Associative memory (CAM) match",
desc: "Argument register A holds the search pattern; key register K says which bits to compare (1 = compare). Every word is checked in parallel and matching words set their bit in the match register M.",
render(el){
  let A = 0b10110000, K = 0b11110000, W = [0b10100111, 0b10110001, 0b00110000, 0b10111111, 0b11110000];
  el.innerHTML = `<div class="card"><div class="ctl" style="margin-bottom:6px"><span style="width:110px">Argument A</span><span id="a"></span></div><div class="ctl"><span style="width:110px">Key K</span><span id="k"></span></div></div>
    <div class="card"><h3>Memory array (click bits) and match register</h3><div id="w"></div></div>`;
  const $ = s => el.querySelector(s);
  function draw(){
    $("#a").innerHTML = U.bitsHTML(A, 8, { gapEvery: 4 }); $("#k").innerHTML = U.bitsHTML(K, 8, { gapEvery: 4 });
    $("#w").innerHTML = W.map((w, j) => { const m = ((w ^ A) & K) === 0;
      return `<div class="ctl" style="margin:4px 0"><span style="width:110px">Word ${j + 1}</span><span data-w="${j}">${U.bitsHTML(w, 8, { gapEvery: 4, cls: i => ((K >> i) & 1) ? (((w ^ A) >> i) & 1 ? "s" : "m") : "" })}</span><span class="led ${m ? "on" : ""}" style="margin-left:10px"></span><span class="mono">M${j + 1} = ${m ? 1 : 0}</span></div>`; }).join("")
      + `<p class="hint">A word matches when (word XOR A) AND K = 0. Compared bits are coloured: teal = equal, red = differs. Uncompared bits (K = 0) are ignored.</p>`;
  }
  U.bindBits($("#a"), () => A, v => { A = v; draw(); }); U.bindBits($("#k"), () => K, v => { K = v; draw(); });
  $("#w").addEventListener("click", e => { const b = e.target.closest(".bit"), row = e.target.closest("[data-w]"); if (!b || !row) return; W[+row.dataset.w] ^= 1 << +b.dataset.bit; draw(); });
  draw();
}});

/* ============================================================ interleaving */
add({ id: "interleave", unit: 6, sheet: "6.7", title: "Memory interleaving",
desc: "With low-order interleaving, consecutive addresses go to different modules, so a sequential stream keeps all modules busy at once. With high-order, each module holds one contiguous chunk.",
render(el){
  let m = 4, kind = "low";
  el.innerHTML = `<div class="row"><span class="seg" id="m">${[2,4,8].map(x => `<button data-m="${x}">${x} modules</button>`).join("")}</span><span class="seg" id="k"><button data-k="low">Low-order</button><button data-k="high">High-order</button></span></div><div id="out"></div>`;
  const $ = s => el.querySelector(s);
  function draw(){
    el.querySelectorAll("#m button").forEach(b => b.classList.toggle("on", +b.dataset.m === m));
    el.querySelectorAll("#k button").forEach(b => b.classList.toggle("on", b.dataset.k === kind));
    const N = m * 4, ab = Math.log2(N), mb = Math.log2(m);
    const mod = a => kind === "low" ? a % m : Math.floor(a / (N / m));
    const cols = [...Array(m)].map((_, j) => [...Array(N)].map((_, a) => a).filter(a => mod(a) === j));
    $("#out").innerHTML = `<div class="card"><h3>Address format (${ab}-bit addresses)</h3><p class="mono" style="margin:0">${kind === "low" ? `[ word in module : ${ab - mb} bits | <b style="color:var(--c4)">module : ${mb} bits</b> ] (low bits pick the module)` : `[ <b style="color:var(--c4)">module : ${mb} bits</b> | word in module : ${ab - mb} bits ] (high bits pick the module)`}</p></div>
      <div class="card"><h3>Which module holds each address</h3><div class="row" style="align-items:flex-start;gap:10px">${cols.map((c, j) => `<div style="flex:1;min-width:70px"><div class="pill acc" style="margin-bottom:6px">Module ${j}</div>${c.map(a => `<div class="mono" style="padding:3px 8px;margin:3px 0;border-radius:6px;background:color-mix(in srgb,var(--c${(j % 7) + 1}) 14%,transparent)">${a} <small class="muted">${U.bin(a, ab)}</small></div>`).join("")}</div>`).join("")}</div></div>
      <div class="callout"><b>Sequential read of addresses 0–${m - 1}:</b> ${kind === "low" ? `all ${m} modules are accessed at the same time → up to ${m}× the bandwidth.` : `all are in module 0 → one after another, no overlap.`}</div>`;
  }
  $("#m").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { m = +b.dataset.m; draw(); } });
  $("#k").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { kind = b.dataset.k; draw(); } });
  draw();
}});

/* ============================================================ asynchronous transfer */
add({ id: "async", unit: 7, sheet: "7.2", title: "Asynchronous transfer: strobe & handshaking",
desc: "Step through each scheme and watch the timing diagram build up event by event. Strobe uses one control line; handshaking adds a reply line so each side knows the other has acted.",
render(el){
  const M = {
    ss: { name: "Strobe · source-initiated", sig: ["Data bus", "Strobe"], ev: [["Source places data on the bus", [1, 0]], ["Source raises Strobe: data valid", [1, 1]], ["Destination reads the data while Strobe is high", [1, 1]], ["Source lowers Strobe", [1, 0]], ["Source removes the data", [0, 0]]], note: "Problem: the source never knows whether the destination actually got the data." },
    sd: { name: "Strobe · destination-initiated", sig: ["Strobe", "Data bus"], ev: [["Destination raises Strobe: request data", [1, 0]], ["Source places data on the bus", [1, 1]], ["Destination reads the data", [1, 1]], ["Destination lowers Strobe", [0, 1]], ["Source removes the data", [0, 0]]], note: "Problem: the destination never knows whether the source put valid data on the bus." },
    hs: { name: "Handshake · source-initiated", sig: ["Data bus", "Data valid", "Data accepted"], ev: [["Source places data on the bus", [1, 0, 0]], ["Source enables Data valid", [1, 1, 0]], ["Destination accepts data from the bus", [1, 1, 0]], ["Destination enables Data accepted", [1, 1, 1]], ["Source disables Data valid", [1, 0, 1]], ["Source invalidates data on the bus", [0, 0, 1]], ["Destination disables Data accepted", [0, 0, 0]], ["Destination ready to accept the next data", [0, 0, 0]]], note: "Each side replies, so both know the transfer finished. A timeout can detect a dead unit." },
    hd: { name: "Handshake · destination-initiated", sig: ["Ready for data", "Data valid", "Data bus"], ev: [["Destination enables Ready for data", [1, 0, 0]], ["Source places data on the bus", [1, 0, 1]], ["Source enables Data valid", [1, 1, 1]], ["Destination accepts data from the bus", [1, 1, 1]], ["Destination disables Ready for data", [0, 1, 1]], ["Source disables Data valid", [0, 0, 1]], ["Source invalidates data on the bus", [0, 0, 0]], ["Destination ready again (next cycle)", [0, 0, 0]]], note: "Same idea, started by the destination. The 'Data accepted' line is renamed 'Ready for data'." }
  };
  let mode = "hs", k = 0;
  el.innerHTML = `<div class="seg" id="md">${Object.entries(M).map(([key, v]) => `<button data-m="${key}">${v.name}</button>`).join("")}</div>
    <div class="row" style="margin-top:10px"><button class="btn sm" id="pv">← Back</button><button class="btn sm primary" id="nx">Next event →</button><button class="btn sm" id="all">Show all</button></div>
    <div class="dg-wrap" id="wave"></div><div class="grid2"><div class="card"><h3>Sequence</h3><div id="seq"></div></div><div class="card"><h3>Block diagram</h3><div id="blk"></div></div></div>`;
  const $ = s => el.querySelector(s);
  function draw(){
    const m = M[mode];
    el.querySelectorAll("#md button").forEach(b => b.classList.toggle("on", b.dataset.m === mode));
    const n = m.ev.length, W = 160 + n * 70, H = 30 + m.sig.length * 54;
    let s = "";
    for (let t = 0; t <= n; t++) { const x = 150 + t * 70; s += `<line x1="${x}" y1="12" x2="${x}" y2="${H - 6}" stroke="var(--line)" stroke-dasharray="3 4"/>`; if (t < n) s += S.text(x + 35, 12, t + 1, t === k ? "sm hi" : "sm"); }
    m.sig.forEach((name, r) => {
      const y0 = 30 + r * 54 + 34; s += S.text(10, y0 - 12, name, "b", "start");
      let path = `M150 ${y0}`; let prev = 0;
      for (let t = 0; t <= Math.min(k, n - 1); t++) { const v = m.ev[t][1][r], x = 150 + t * 70, y = v ? y0 - 26 : y0; path += ` L${x} ${prev ? y0 - 26 : y0} L${x} ${y} L${x + 70} ${y}`; prev = v; }
      const isBus = /bus/i.test(name);
      s += isBus ? (() => { let o = ""; for (let t = 0; t <= Math.min(k, n - 1); t++) { const v = m.ev[t][1][r], x = 150 + t * 70; o += v ? `<path d="M${x + 3} ${y0 - 13} L${x + 9} ${y0 - 24} L${x + 61} ${y0 - 24} L${x + 67} ${y0 - 13} L${x + 61} ${y0 - 2} L${x + 9} ${y0 - 2} Z" fill="var(--accent-soft)" stroke="var(--accent)"/>` + S.text(x + 35, y0 - 13, "valid", "sm") : `<line x1="${x}" y1="${y0 - 13}" x2="${x + 70}" y2="${y0 - 13}" stroke="var(--ink-3)" stroke-width="2"/>`; } return o; })()
        : `<path d="${path}" fill="none" stroke="var(--accent)" stroke-width="2.4"/>`;
    });
    $("#wave").innerHTML = S.wrap(W, H, s);
    $("#seq").innerHTML = `<ol style="margin:0;padding-left:20px">${m.ev.map((e, t) => `<li style="${t === k ? "font-weight:700;color:var(--accent)" : t > k ? "color:var(--ink-3)" : ""}">${e[0]}</li>`).join("")}</ol><p class="hint">${m.note}</p>`;
    const lines = mode[0] === "s" ? [["Data bus", "r"], ["Strobe", mode === "ss" ? "r" : "l"]] : [["Data bus", "r"], [mode === "hs" ? "Data valid" : "Data valid", "r"], [mode === "hs" ? "Data accepted" : "Ready for data", "l"]];
    let b = S.box(10, 20, 110, 30 + lines.length * 34, "soft") + S.text(65, 32, "Source unit", "sm b") + S.box(300, 20, 110, 30 + lines.length * 34, "soft") + S.text(355, 32, "Destination", "sm b");
    lines.forEach(([n2, d], j) => { const y = 58 + j * 34; b += d === "r" ? S.arrow([[120, y], [300, y]], 0) : S.arrow([[300, y], [120, y]], 0); b += S.text(210, y - 9, n2, "sm"); });
    $("#blk").innerHTML = S.wrap(420, 60 + lines.length * 34, b);
  }
  $("#md").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { mode = b.dataset.m; k = 0; draw(); } });
  $("#pv").onclick = () => { k = Math.max(0, k - 1); draw(); };
  $("#nx").onclick = () => { k = Math.min(M[mode].ev.length - 1, k + 1); draw(); };
  $("#all").onclick = () => { k = M[mode].ev.length - 1; draw(); };
  draw();
}});

/* ============================================================ priority interrupt */
add({ id: "priority", unit: 7, sheet: "7.4", title: "Priority interrupt: daisy chain & parallel",
desc: "Daisy chain: the acknowledge signal ripples from the highest-priority device; the first requesting device keeps it (PO = 0) and puts its vector address on the bus. Parallel: a mask register and a priority encoder pick the winner in hardware.",
render(el){
  let mode = "daisy", req = [0, 1, 0, 1], ack = false, mask = [1, 1, 1, 1], ien = 1;
  el.innerHTML = `<div class="row"><span class="seg" id="md"><button data-m="daisy">Daisy chain (serial)</button><button data-m="par">Parallel priority</button></span></div><div id="ctl" class="row" style="margin-top:10px"></div><div class="dg-wrap" id="dg"></div><div id="out"></div>`;
  const $ = s => el.querySelector(s);
  function draw(){
    el.querySelectorAll("#md button").forEach(b => b.classList.toggle("on", b.dataset.m === mode));
    const INT = req.some(Boolean);
    if (mode === "daisy") {
      $("#ctl").innerHTML = req.map((r, i) => `<button class="btn sm" data-r="${i}">Device ${i + 1} request <span class="led ${r ? "on" : ""}"></span></button>`).join("") + `<button class="btn sm primary" id="ack">${ack ? "Release INTACK" : "CPU sends INTACK"}</button>`;
      const PI = [], PO = []; let p = ack ? 1 : 0;
      req.forEach((r, i) => { PI[i] = p; PO[i] = p && !r ? 1 : 0; p = PO[i]; });
      const win = ack ? req.findIndex((r, i) => r && PI[i]) : -1;
      let s = S.box(10, 40, 90, 70, "soft") + S.text(55, 75, "CPU", "b");
      req.forEach((r, i) => { const x = 150 + i * 150; s += S.box(x, 40, 110, 70, i === win ? "good" : r ? "hi" : "") + S.text(x + 55, 58, "Device " + (i + 1), "b") + S.text(x + 55, 78, `PI ${PI[i]} · PO ${PO[i]}`, "mono sm") + S.text(x + 55, 96, r ? "RF = 1" : "idle", "sm");
        s += S.arrow([[i ? x - 40 : 100, 60], [x, 60]], PI[i]) + (i ? "" : S.text(118, 50, "INTACK", "sm"));
        s += S.wire([[x + 55, 110], [x + 55, 150]], r, "thin"); });
      s += S.arrow([[750 - 40, 60], [740, 60]], PO[3]);
      s += S.wire([[205, 150], [655, 150]], INT) + S.arrow([[205, 150], [55, 150], [55, 112]], INT) + S.text(430, 166, `INT = ${INT ? 1 : 0} (open-collector OR of all requests)`, "sm");
      if (win >= 0) s += S.text(150 + win * 150 + 55, 28, `VAD ${win + 1} → bus`, "hi");
      $("#dg").innerHTML = S.wrap(760, 180, s);
      $("#out").innerHTML = `<div class="card"><h3>What happened</h3><p style="margin:0">${!INT ? "No device is requesting, so INT = 0." : !ack ? "INT = 1. The CPU finishes the current instruction, then (if interrupts are enabled) sends INTACK." : `INTACK enters device 1's PI. ${win >= 0 ? `Device ${win + 1} is the first requester on the chain: PI = 1 and RF = 1, so it sets PO = 0 and places its vector address (VAD) on the data bus. Devices after it see PI = 0.` : ""}`}</p>
        <p class="hint">Priority is fixed by position: the device closest to the CPU wins. The same chain works for serial bus arbitration with BPRN/BPRO lines.</p></div>`;
    } else {
      $("#ctl").innerHTML = req.map((r, i) => `<button class="btn sm" data-r="${i}">I${i} <span class="led ${r ? "on" : ""}"></span></button>`).join("") + `<span class="muted">Mask:</span>` + mask.map((m2, i) => `<button class="btn sm" data-k="${i}">M${i} = ${m2}</button>`).join("") + `<button class="btn sm" id="ien">IEN = ${ien}</button>`;
      const act = req.map((r, i) => r && mask[i] ? 1 : 0), w = act.indexOf(1), IST = w >= 0 ? 1 : 0, xy = w >= 0 ? w : 0;
      let s = "";
      req.forEach((r, i) => { const y = 30 + i * 34; s += S.text(20, y + 12, "I" + i, "mono", "start") + S.box(50, y, 30, 24, r ? "hi" : "") + S.text(65, y + 12, r, "mono") + S.box(100, y, 30, 24, mask[i] ? "hi" : "") + S.text(115, y + 12, mask[i], "mono");
        const g = S.gate("AND", 160, y - 2, 40, 28, act[i]); s += S.wire([[80, y + 12], [90, y + 12], [90, g.a[1]], g.a], r, "thin") + S.wire([[130, y + 12], [140, y + 12], [140, g.b[1]], g.b], mask[i], "thin") + g.s + S.wire([g.o, [260, g.o[1]]], act[i]); });
      s += S.text(65, 18, "Interrupt reg", "sm") + S.text(115, 172, "Mask reg", "sm");
      s += S.box(260, 25, 120, 140, "soft") + S.text(320, 85, "Priority", "b") + S.text(320, 103, "encoder", "b");
      s += S.arrow([[380, 60], [450, 60]], IST) + S.text(460, 60, `x y = ${U.bin(xy, 2)}`, "mono hi", "start") + S.arrow([[380, 120], [450, 120]], IST) + S.text(460, 120, `IST = ${IST}`, "mono", "start");
      const gi = S.gate("AND", 560, 125, 44, 30, IST && ien); s += S.wire([[450, 120], [540, 120], [540, gi.a[1]], gi.a], IST, "thin") + S.wire([[540, 165], [545, gi.b[1]], gi.b], ien, "thin") + S.text(530, 172, "IEN", "sm") + gi.s + S.arrow([gi.o, [700, gi.o[1]]], IST && ien) + S.text(690, gi.o[1] - 12, "INT to CPU", "sm");
      $("#dg").innerHTML = S.wrap(760, 190, s);
      $("#out").innerHTML = `<div class="card"><h3>Priority encoder (I0 highest)</h3><table class="tbl" style="width:auto"><tr><th>I0</th><th>I1</th><th>I2</th><th>I3</th><th>x</th><th>y</th><th>IST</th></tr>
        ${[["1","x","x","x","0","0","1"],["0","1","x","x","0","1","1"],["0","0","1","x","1","0","1"],["0","0","0","1","1","1","1"],["0","0","0","0","x","x","0"]].map((r, i) => `<tr class="${(w < 0 ? 4 : w) === i ? "hi" : ""}">${r.map(c => `<td class="mono c">${c}</td>`).join("")}</tr>`).join("")}</table>
        <p style="margin:8px 0 0">${w >= 0 ? `I${w} wins → x y = ${U.bin(xy, 2)} forms the vector address. ${ien ? "INT = 1." : "IEN = 0, so the CPU is not interrupted."}` : "No unmasked request → IST = 0."}</p><p class="hint">x = I0'I1', y = I0'I1 + I0'I2' · IST = I0 + I1 + I2 + I3</p></div>`;
    }
  }
  el.addEventListener("click", e => { const b = e.target.closest("button"); if (!b || !el.contains(b)) return;
    if (b.dataset.m) { mode = b.dataset.m; ack = false; }
    else if (b.dataset.r != null) req[+b.dataset.r] ^= 1;
    else if (b.dataset.k != null) mask[+b.dataset.k] ^= 1;
    else if (b.id === "ack") ack = !ack;
    else if (b.id === "ien") ien ^= 1;
    else return;
    draw(); });
  draw();
}});

/* ============================================================ DMA */
add({ id: "dma", unit: 7, sheet: "7.5", title: "DMA transfer: burst vs cycle stealing",
desc: "The CPU loads the DMA's address register and word count, then the DMA requests the bus (BR) and the CPU grants it (BG). In burst mode the DMA keeps the bus for the whole block; in cycle stealing it takes one memory cycle per word.",
render(el){
  let mode = "steal", st;
  el.innerHTML = `<div class="card"><div class="row"><span class="seg" id="md"><button data-m="burst">Burst</button><button data-m="steal">Cycle stealing</button></span>
    <label class="ctl"><span>Start address</span><input class="in mono w80" id="ad" value="2000"></label><label class="ctl"><span>Word count</span><input class="in mono w60" type="number" id="wc" value="6" min="1" max="20"></label>
    <label class="ctl"><span>Device ready every</span><input class="in mono w60" type="number" id="rate" value="3" min="1" max="8"><span>cycles</span></label></div>
    <div class="row" style="margin-top:10px"><button class="btn sm" id="rs">Reset</button><button class="btn sm primary" id="nx">Next bus cycle →</button><button class="btn sm" id="all">Run to end</button></div></div>
    <div class="grid2"><div class="card"><h3>DMA controller</h3><div class="reglist" id="regs"></div><div class="row" style="margin-top:10px;gap:14px" id="sig"></div></div><div class="card"><h3>Log</h3><div class="log" id="log"></div></div></div>
    <div class="card" style="overflow-x:auto"><h3>Bus ownership per memory cycle</h3><div id="tl"></div><div id="sum"></div></div>`;
  const $ = s => el.querySelector(s);
  const reset = () => { st = { addr: parseInt($("#ad").value, 10) || 0, wc: U.clamp(parseInt($("#wc").value, 10) || 1, 1, 20), rate: U.clamp(parseInt($("#rate").value, 10) || 1, 1, 8), t: 0, BR: 0, BG: 0, intr: 0, tl: [], log: ["CPU initialises DMA: address register, word count, control (read/write, mode). DMA starts."], buf: 0 }; st.wc0 = st.wc; };
  function step(){
    if (st.intr) return false;
    st.t++;
    const ready = mode === "burst" ? true : (st.t % st.rate === 0);
    if (ready && st.wc > 0) {
      st.BR = 1; st.BG = 1;
      st.tl.push("D");
      st.log.push(`cycle ${st.t}: BR = 1 → BG = 1; DMA transfers word to M[${st.addr}]; address ← ${st.addr + 1}, WC ← ${st.wc - 1}`);
      st.addr++; st.wc--;
      if (st.wc === 0) { st.intr = 1; st.BR = 0; st.BG = 0; st.log.push(`WC = 0 → DMA releases the bus and interrupts the CPU (transfer done)`); }
      else if (mode === "steal") { st.BR = 0; st.BG = 0; }
    } else { st.BR = 0; st.BG = 0; st.tl.push("C"); st.log.push(`cycle ${st.t}: CPU uses the bus${mode === "steal" ? " (device not ready yet)" : ""}`); }
    return true;
  }
  function draw(){
    el.querySelectorAll("#md button").forEach(b => b.classList.toggle("on", b.dataset.m === mode));
    $("#regs").innerHTML = `<div class="reg"><small>Address reg</small><b>${st.addr}</b></div><div class="reg"><small>Word count</small><b>${st.wc}</b></div><div class="reg"><small>Mode</small><b style="font-size:13px">${mode === "burst" ? "burst" : "cycle steal"}</b></div>`;
    $("#sig").innerHTML = [["BR", st.BR], ["BG", st.BG], ["Interrupt", st.intr]].map(([n, v]) => `<span class="ctl"><span class="led ${v ? "on" : ""}"></span>${n} = ${v}</span>`).join("");
    $("#log").innerHTML = st.log.map((l, i) => `<div class="${i === st.log.length - 1 ? "cur" : ""}">${l}</div>`).join(""); $("#log").scrollTop = 1e6;
    $("#tl").innerHTML = st.tl.length ? `<div class="row" style="gap:3px;flex-wrap:nowrap">${st.tl.map((c, i) => `<div style="min-width:30px;text-align:center"><div class="mono" style="padding:6px 0;border-radius:6px;font-weight:700;background:${c === "D" ? "var(--accent-soft);color:var(--accent)" : "var(--surface-2);color:var(--ink-2)"}">${c === "D" ? "DMA" : "CPU"}</div><small class="muted">${i + 1}</small></div>`).join("")}</div>` : `<p class="muted">Press Next bus cycle.</p>`;
    const d = st.tl.filter(c => c === "D").length;
    $("#sum").innerHTML = st.tl.length ? `<p style="margin:10px 0 0">DMA used <b>${d}</b> of ${st.tl.length} cycles (${U.fmt(d / st.tl.length * 100, 1)}%). ${mode === "burst" ? "CPU is locked out for the whole block, which suits fast devices like disks." : `CPU only loses the stolen cycles; with a word every ${st.rate} cycles it keeps ≈ ${U.fmt((1 - 1 / st.rate) * 100, 0)}% of the bus.`}</p>` : "";
  }
  $("#md").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { mode = b.dataset.m; reset(); draw(); } });
  el.querySelectorAll("input").forEach(x => x.addEventListener("change", () => { reset(); draw(); }));
  $("#rs").onclick = () => { reset(); draw(); };
  $("#nx").onclick = () => { step(); draw(); };
  $("#all").onclick = () => { let g = 0; while (step() && g < 200) g++; draw(); };
  reset(); draw();
}});
})();
