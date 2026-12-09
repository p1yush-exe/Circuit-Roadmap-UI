/* CAO Lab: the board world. A large circuit board is the site's roadmap.
   - Seven unit chips joined by one spine trace (START → U1 … U7 → EST), each with its topic keys below it.
   - Click, hold and drag to move (map controls), wheel or pinch to zoom, right-drag to tilt.
   - Click a chip: a spark runs down its trunk into every topic key.
   - Click a key: a question card pops up above it in 3D (CSS3D, a real DOM card in the scene).
   - Mark a topic done: a spark runs on to the next key; finishing a unit sparks the spine to the next chip.
   Built following the 3dviz-pro-max workflow: toy-miniature look (crafted base, tactile keys, studio key light
   plus rim, elevated camera), a scene authored for its subject, shader-driven motion tied to real progress
   state, demand-aware rendering that parks when nothing moves or the board is hidden. */
(async function () {
"use strict";
let THREE, MapControls, RoundedBoxGeometry, CSS3DRenderer, CSS3DObject;
const host = document.getElementById("world");
const failBox = document.getElementById("wFail");
function fail(msg){ failBox.hidden = false; failBox.querySelector("p").textContent = msg; document.body.classList.add("no-world"); }
try {
  THREE = await import("three");
  ({ MapControls } = await import("three/addons/controls/MapControls.js"));
  ({ RoundedBoxGeometry } = await import("three/addons/geometries/RoundedBoxGeometry.js"));
  ({ CSS3DRenderer, CSS3DObject } = await import("three/addons/renderers/CSS3DRenderer.js"));
} catch (err) {
  console.warn("board: three.js did not load", err);
  fail("The 3D board needs an internet connection the first time (it loads three.js). Everything else works: use List view, Simulations, Label diagrams or Numericals above.");
  window.dispatchEvent(new Event("world:fail"));
  return;
}

const U = LAB.u, esc = U.esc, store = U.store;
const UNITS = (window.CAO ? CAO.units : []).slice().sort((a, b) => a.num - b.num);
const NAMES = { 1: "Basics of Computer Architecture", 2: "Register Transfer & Micro-ops", 3: "Basic Computer Organization", 4: "Central Processing Unit", 5: "Pipelining & Computer Arithmetic", 6: "Memory Unit", 7: "Multiprocessors & I/O" };
const UCOL = { 1: "#ff8a80", 2: "#f2a36b", 3: "#e5c45a", 4: "#7b9cff", 5: "#b593ff", 6: "#4fd1c2", 7: "#5fcf95" };
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

/* ---------------- layout (board px → world: 100 px = 1 unit, origin at board centre) ---------------- */
const BW = 3300, BH = 2100;
const X = px => (px - BW / 2) / 100, Z = py => (py - BH / 2) / 100;
const CHIP = [[450, 300], [1250, 300], [2050, 300], [2850, 300], [2650, 1300], [1650, 1300], [650, 1300]];
const keyPx = (k, i) => { const [cx, cy] = CHIP[k]; return [cx + (i % 2 ? 150 : -150), cy + 150 + Math.floor(i / 2) * 92]; };
const START = [130, 300], END = [230, 1300];
// spine polyline through chip centres (with the right-hand bend between rows)
const SPINE = [START, CHIP[0], CHIP[1], CHIP[2], CHIP[3], [3150, 300], [3150, 1300], CHIP[4], CHIP[5], CHIP[6], END];
const SPINE_IDX = [1, 2, 3, 4, 7, 8, 9]; // index of each chip in SPINE

/* ---------------- renderer, scene, camera ---------------- */
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false }); }
catch (e) { fail("This browser has WebGL turned off, so the board cannot draw. Use List view or the other sections above."); window.dispatchEvent(new Event("world:fail")); return; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false; // shadows only change when a key moves: redrawn on demand (shadowDirty)
let shadowDirty = true;
renderer.setClearColor("#0b1210");
host.prepend(renderer.domElement);
renderer.domElement.setAttribute("aria-hidden", "true");
const css = new CSS3DRenderer();
css.domElement.className = "w-css";
host.appendChild(css.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog("#0b1210", 38, 80);
const camera = new THREE.PerspectiveCamera(36, 1, 0.3, 200);
const cssScene = new THREE.Scene();

scene.add(new THREE.HemisphereLight("#eef4ff", "#33463c", 1.0));
const keyLight = new THREE.DirectionalLight("#fff4e6", 2.4);
keyLight.position.set(-12, 26, 16); keyLight.castShadow = true;
Object.assign(keyLight.shadow.camera, { left: -22, right: 22, top: 16, bottom: -16, near: 4, far: 70 });
keyLight.shadow.mapSize.set(2048, 2048); keyLight.shadow.bias = -0.0005; keyLight.shadow.normalBias = 0.02;
scene.add(keyLight);
const rim = new THREE.DirectionalLight("#bcd6ff", 0.8); rim.position.set(10, 9, -20); scene.add(rim);

/* ---------------- textures ---------------- */
const aniso = renderer.capabilities.getMaxAnisotropy();
function canvasTex(w, h, draw){
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const ctx = c.getContext("2d"); draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  t.userData = { c, ctx, draw };
  return t;
}
function redraw(t){ const { c, ctx, draw } = t.userData; ctx.clearRect(0, 0, c.width, c.height); draw(ctx, c.width, c.height); t.needsUpdate = true; }
function wrap(ctx, text, maxW, maxLines){
  const words = String(text).split(" "), lines = []; let line = "";
  for (const w of words) { const test = line ? line + " " + w : w; if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test; }
  if (line) lines.push(line);
  if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "") + "…"; }
  return lines;
}
const HAND = '"Balsamiq Sans","Comic Sans MS",sans-serif';
const glowTex = canvasTex(128, 128, (ctx, w) => { const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(190,225,255,.75)"); g.addColorStop(1, "rgba(120,180,255,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, w); });

if (document.fonts) { try { await Promise.race([Promise.all([document.fonts.load('700 64px "Balsamiq Sans"'), document.fonts.load("600 32px Inter")]), new Promise(r => setTimeout(r, 1500))]); } catch (e) {} }

/* ---------------- board ---------------- */
const BOARD_W = 34.4, BOARD_D = 22.4;
const board = new THREE.Mesh(new RoundedBoxGeometry(BOARD_W, 0.7, BOARD_D, 4, 0.5), new THREE.MeshStandardMaterial({ color: "#1d5a45", roughness: 0.75, metalness: 0.04 }));
board.position.y = -0.35; board.receiveShadow = true; scene.add(board);
const plinth = new THREE.Mesh(new RoundedBoxGeometry(BOARD_W + 1.6, 0.8, BOARD_D + 1.6, 4, 0.6), new THREE.MeshStandardMaterial({ color: "#22272d", roughness: 0.9 }));
plinth.position.y = -1.05; plinth.receiveShadow = true; scene.add(plinth);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: "#0d1513", roughness: 1 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = -1.46; floor.receiveShadow = true; scene.add(floor);

const silk = canvasTex(4096, Math.round(4096 * BH / BW), (ctx, w, h) => {
  const sx = w / BW, P = v => v * sx;
  ctx.fillStyle = "rgba(255,255,255,.06)";
  for (let y = 20; y < BH; y += 40) for (let x = 20; x < BW; x += 40) { ctx.beginPath(); ctx.arc(P(x), P(y), P(1.8), 0, 6.283); ctx.fill(); }
  ctx.strokeStyle = "rgba(235,245,238,.30)"; ctx.fillStyle = "rgba(235,245,238,.5)"; ctx.lineWidth = P(3);
  UNITS.forEach((u, k) => {
    const [cx, cy] = CHIP[k], rows = Math.ceil(u.topics.length / 2), lastY = cy + 150 + (rows - 1) * 92;
    ctx.setLineDash([P(14), P(10)]);
    ctx.beginPath(); ctx.roundRect(P(cx - 290), P(cy - 110), P(580), P(lastY - cy + 160), P(22)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = `600 ${P(18)}px Inter, sans-serif`; ctx.textAlign = "left";
    ctx.fillText(`U${u.num} · ${u.topics.length} TOPICS`, P(cx - 272), P(lastY + 84));
  });
  ctx.textAlign = "right"; ctx.font = `700 ${P(30)}px Inter, sans-serif`;
  ctx.fillText("UCS510 · CAO", P(BW - 70), P(BH - 80));
  ctx.font = `500 ${P(18)}px Inter, sans-serif`; ctx.fillText("EST ROADMAP · REV 7 · 40 MARKS", P(BW - 70), P(BH - 50));
  ctx.textAlign = "center"; ctx.font = `700 ${P(26)}px ${HAND}`; ctx.fillStyle = "rgba(255,255,255,.9)";
  ctx.fillText("START", P(START[0]), P(START[1] + 82)); ctx.fillText("EST ✓", P(END[0]), P(END[1] + 82));
  // vias scattered between clusters
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ctx.fillStyle = "rgba(214,190,120,.5)";
  for (let i = 0; i < 260; i++) { const x = 60 + rnd() * (BW - 120), y = 940 + rnd() * 220; ctx.beginPath(); ctx.arc(P(x), P(y), P(4 + rnd() * 3), 0, 6.283); ctx.fill(); }
});
const silkMesh = new THREE.Mesh(new THREE.PlaneGeometry(BW / 100, BH / 100), new THREE.MeshStandardMaterial({ map: silk, transparent: true, roughness: 0.85, depthWrite: false }));
silkMesh.rotation.x = -Math.PI / 2; silkMesh.position.y = 0.003; silkMesh.receiveShadow = true; scene.add(silkMesh);

const gold = new THREE.MeshStandardMaterial({ color: "#c9a35a", metalness: 0.85, roughness: 0.32 });
[START, END].forEach(p => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.08, 40), gold); m.position.set(X(p[0]), 0.04, Z(p[1])); m.receiveShadow = true; scene.add(m); });
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.12, 12, 36), gold); m.rotation.x = Math.PI / 2; m.position.set(a * (BOARD_W / 2 - 0.8), 0.02, b * (BOARD_D / 2 - 0.8)); scene.add(m); });

/* ---------------- traces: one shader, three states (dim, lit, sparking) ---------------- */
const traceVS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const traceFS = `
uniform float uTime, uLen, uDir, uState, uAxis, uCore, uMotion;
uniform vec3 uDim, uLit, uHot;
varying vec2 vUv;
void main(){
  float s = (uAxis < 0.5 ? vUv.x : 1.0 - vUv.y) * uLen;
  float across = abs((uAxis < 0.5 ? vUv.y : vUv.x) - 0.5) * 2.0;
  float core = 1.0 - smoothstep(uCore - 0.04, uCore, across);
  vec3 base = mix(uDim, uLit, step(0.5, uState));
  float pulse = 0.0;
  if (uState > 1.5) { float p = fract((s - uDir * uTime * 3.2 * uMotion) / 2.2); pulse = smoothstep(0.0, 0.06, p) * (1.0 - smoothstep(0.06, 0.42, p)); }
  vec3 col = mix(base, uHot, pulse);
  float halo = (1.0 - core) * pow(1.0 - across, 2.0) * (uState > 0.5 ? (0.28 + 0.6 * pulse) : 0.0);
  float a = max(core, halo);
  gl_FragColor = vec4(mix(col * 1.2, col, core), a);
  #include <colorspace_fragment>
}`;
const traces = [];
function addTrace(x0, y0, x1, y1, thick, dir){
  // axis-aligned segment in board px; dir +1 = spark travels toward increasing x / y
  const horiz = Math.abs(y1 - y0) < 1, len = (horiz ? Math.abs(x1 - x0) : Math.abs(y1 - y0)) / 100;
  const glowW = thick / 100 + 0.42;
  const geo = horiz ? new THREE.PlaneGeometry(len, glowW) : new THREE.PlaneGeometry(glowW, len);
  const mat = new THREE.ShaderMaterial({
    vertexShader: traceVS, fragmentShader: traceFS, transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uLen: { value: len }, uDir: { value: dir }, uState: { value: 0 }, uAxis: { value: horiz ? 0 : 1 }, uCore: { value: (thick / 100) / glowW }, uMotion: { value: reduce.matches ? 0 : 1 },
      uDim: { value: new THREE.Color("#2b4a63") }, uLit: { value: new THREE.Color("#4c9bff") }, uHot: { value: new THREE.Color("#f4faff") } }
  });
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI / 2;
  m.position.set(X((x0 + x1) / 2), 0.012 + traces.length * 0.00002, Z((y0 + y1) / 2));
  m.renderOrder = 1;
  scene.add(m);
  const tr = { m, mat, state: 0 }; traces.push(tr); return tr;
}
function setTrace(tr, state){ if (tr.state !== state) { tr.state = state; tr.mat.uniforms.uState.value = state; } }

// spine segments: entering unit j (j = 7 → END)
const spineSegs = [
  { j: 0, seg: addTrace(178, 300, 320, 300, 8, 1) },
  { j: 1, seg: addTrace(580, 300, 1120, 300, 8, 1) },
  { j: 2, seg: addTrace(1380, 300, 1920, 300, 8, 1) },
  { j: 3, seg: addTrace(2180, 300, 2720, 300, 8, 1) },
  { j: 4, seg: addTrace(2980, 300, 3154, 300, 8, 1) },
  { j: 4, seg: addTrace(3150, 296, 3150, 1304, 8, 1) },
  { j: 4, seg: addTrace(2780, 1300, 3154, 1300, 8, -1) },
  { j: 5, seg: addTrace(1780, 1300, 2520, 1300, 8, -1) },
  { j: 6, seg: addTrace(780, 1300, 1520, 1300, 8, -1) },
  { j: 7, seg: addTrace(278, 1300, 520, 1300, 8, -1) }
];

/* ---------------- chips and keys ---------------- */
const pick = [];
const units = [];
const keys = {};
const keyGeo = new RoundedBoxGeometry(2.12, 0.3, 0.58, 3, 0.07);
const baseGeo = new RoundedBoxGeometry(2.2, 0.12, 0.64, 2, 0.06);
const ledGeo = new THREE.SphereGeometry(0.075, 16, 10);
const ledMat = new THREE.MeshBasicMaterial({ color: "#19d65f", toneMapped: false }); // untonemapped so it stays saturated green
const bezelGeo = new THREE.CylinderGeometry(0.115, 0.115, 0.02, 24), bezelMat = new THREE.MeshBasicMaterial({ color: "#0b0f0d" });
const outlineMat = () => new THREE.MeshBasicMaterial({ color: "#050505", side: THREE.BackSide });
const ringGeo = (() => { // rounded-rect outline ring in the XZ plane
  const s = new THREE.Shape(), w = 2.5, h = 0.92, r = 0.2;
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const hole = new THREE.Path(), w2 = w - 0.14, h2 = h - 0.14, r2 = r - 0.07;
  hole.moveTo(-w2 / 2 + r2, -h2 / 2); hole.lineTo(-w2 / 2, -h2 / 2 + r2); hole.lineTo(-w2 / 2, h2 / 2 - r2); hole.quadraticCurveTo(-w2 / 2, h2 / 2, -w2 / 2 + r2, h2 / 2); hole.lineTo(w2 / 2 - r2, h2 / 2); hole.quadraticCurveTo(w2 / 2, h2 / 2, w2 / 2, h2 / 2 - r2); hole.lineTo(w2 / 2, -h2 / 2 + r2); hole.quadraticCurveTo(w2 / 2, -h2 / 2, w2 / 2 - r2, -h2 / 2); hole.lineTo(-w2 / 2 + r2, -h2 / 2);
  s.holes.push(hole);
  const g = new THREE.ShapeGeometry(s, 6); g.rotateX(-Math.PI / 2); return g;
})();

// all chip pins in one instanced draw (7 chips × 18)
const pins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.08, 0.3), new THREE.MeshStandardMaterial({ color: "#c7ccd3", metalness: 0.9, roughness: 0.3 }), UNITS.length * 18);
pins.castShadow = true; scene.add(pins);
const pinM = new THREE.Matrix4(); let pinN = 0;
UNITS.forEach((u, k) => {
  const [cx, cy] = CHIP[k], ucol = UCOL[u.num];
  const rows = Math.ceil(u.topics.length / 2), lastY = cy + 150 + (rows - 1) * 92;
  const trunk = addTrace(cx, cy + 66, cx, lastY, 6, 1);

  // chip
  const chip = new THREE.Group(); chip.position.set(X(cx), 0, Z(cy)); scene.add(chip);
  const body = new THREE.Mesh(new RoundedBoxGeometry(2.6, 0.36, 1.3, 2, 0.06), new THREE.MeshStandardMaterial({ color: "#23272e", roughness: 0.5, metalness: 0.1 }));
  body.position.y = 0.3; body.castShadow = true; body.receiveShadow = true; chip.add(body);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { pinM.makeTranslation(X(cx) - 1.12 + i * 0.28, 0.06, Z(cy) + s * 0.76); pins.setMatrixAt(pinN++, pinM); }
  const mark = canvasTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = ucol; ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.beginPath(); ctx.arc(46, 84, 16, 0, 6.283); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.font = `700 150px ${HAND}`; ctx.fillText("UNIT " + u.num, 90, 210);
    ctx.font = "600 62px Inter, sans-serif"; ctx.fillStyle = "rgba(255,255,255,.85)";
    wrap(ctx, NAMES[u.num] || u.title, w - 140, 2).forEach((l, i) => ctx.fillText(l, 92, 300 + i * 74));
    const d = LAB.progress.count(u.topics.map(t => t.id));
    ctx.font = "600 52px JetBrains Mono, monospace"; ctx.fillStyle = ucol; ctx.fillText(`${d} / ${u.topics.length} done`, 92, 470);
  });
  const markMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.46, 1.2), new THREE.MeshStandardMaterial({ map: mark, transparent: true, roughness: 0.55 }));
  markMesh.rotation.x = -Math.PI / 2; markMesh.position.y = 0.484; chip.add(markMesh);
  const ledOn = new THREE.MeshStandardMaterial({ color: ucol, emissive: ucol, emissiveIntensity: 2.4 }), ledOff = new THREE.MeshStandardMaterial({ color: "#34423b", roughness: 0.5 });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), ledOff); led.position.set(1.12, 0.5, -0.42); chip.add(led);
  const selGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: "#4c9bff", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  selGlow.scale.set(4.6, 2.6, 1); selGlow.position.y = 0.05; chip.add(selGlow);
  body.userData = markMesh.userData = { kind: "chip", k };
  pick.push(body, markMesh);
  const unit = { k, num: u.num, cx, cy, lastY, trunk, chip, mark, led, ledOn, ledOff, selGlow, ids: u.topics.map(t => t.id) };
  units.push(unit);

  // keys
  u.topics.forEach((t, i) => {
    const [px, py] = keyPx(k, i), left = i % 2 === 0;
    const stub = left ? addTrace(cx - 40, py, cx, py, 5, -1) : addTrace(cx, py, cx + 40, py, 5, 1);
    const g = new THREE.Group(); g.position.set(X(px), 0, Z(py)); scene.add(g);
    const base = new THREE.Mesh(baseGeo, new THREE.MeshStandardMaterial({ color: "#0c0c0c", roughness: 0.6 }));
    base.position.y = 0.06; base.receiveShadow = true; g.add(base);
    const mat = new THREE.MeshStandardMaterial({ color: "#fde93a", roughness: 0.42 });
    const cap = new THREE.Mesh(keyGeo, mat); cap.castShadow = true; cap.receiveShadow = true;
    const out = new THREE.Mesh(keyGeo, outlineMat()); out.scale.set(1.035, 1.12, 1.1);
    const face = canvasTex(768, 210, (ctx, w, h) => {
      ctx.fillStyle = "#111"; ctx.textAlign = "left";
      ctx.font = `700 54px ${HAND}`; ctx.globalAlpha = 0.6; ctx.fillText(t.id, 26, 70); ctx.globalAlpha = 1;
      ctx.font = `700 64px ${HAND}`;
      const title = t.title.split(/[:(]/)[0].trim();
      wrap(ctx, title, w - 50, 2).forEach((l, j, arr) => ctx.fillText(l, 26, arr.length > 1 ? 128 + j * 62 : 150));
      if (LAB.progress.isDone(t.id)) { ctx.strokeStyle = "rgba(0,0,0,.6)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(20, 132); ctx.lineTo(w - 20, 132); ctx.stroke(); }
    });
    const faceMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 0.56), new THREE.MeshBasicMaterial({ map: face, transparent: true }));
    faceMesh.rotation.x = -Math.PI / 2; faceMesh.position.y = 0.152;
    const top = new THREE.Group(); top.add(cap, out, faceMesh); g.add(top);
    // done light: sits on the keycap's top-right corner and rides with it (a separate mesh at a fixed height ended up buried inside the pressed-down cap)
    const ledK = new THREE.Group(); ledK.position.set(0.86, 0.165, -0.15); ledK.visible = false;
    ledK.add(new THREE.Mesh(bezelGeo, bezelMat));
    const ledDot = new THREE.Mesh(ledGeo, ledMat); ledDot.scale.y = 0.5; ledK.add(ledDot);
    const ledHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: "#12b850", transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    ledHalo.scale.set(0.5, 0.5, 1); ledHalo.position.y = 0.03; ledK.add(ledHalo);
    top.add(ledK);
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: "#4c9bff", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    ring.position.y = 0.02; g.add(ring);
    cap.userData = faceMesh.userData = { kind: "key", id: t.id };
    pick.push(cap, faceMesh);
    keys[t.id] = { id: t.id, title: t.title, k, i, px, py, g, top, mat, face, ledK, ring, stub, out, y: 0.27, target: 0.27, flash: 0 };
  });
});

/* ---------------- state ---------------- */
let sel = store.get("caolab.sel", null);
let openId = null, hovered = null;
const isDone = id => LAB.progress.isDone(id);
const unitDone = u => u.ids.every(isDone);
const currentUnit = () => units.findIndex(u => !unitDone(u));
const nextIn = u => u.ids.find(id => !isDone(id));
if (sel == null || !units[sel]) sel = Math.max(0, currentUnit());

function refresh(){
  const cur = currentUnit();
  spineSegs.forEach(({ j, seg }) => setTrace(seg, cur === -1 ? (j === 7 ? 2 : 1) : j < cur ? 1 : j === cur ? 2 : 0));
  units.forEach(u => {
    const anyDone = u.ids.some(isDone), nx = nextIn(u);
    setTrace(u.trunk, u.k === sel ? 2 : anyDone ? 1 : 0);
    u.led.material = unitDone(u) ? u.ledOn : u.ledOff;
    u.ids.forEach(id => {
      const K = keys[id], d = isDone(id);
      setTrace(K.stub, u.k === sel && id === nx ? 2 : (u.k === sel || d) ? 1 : 0);
      K.done = d; K.next = u.k === sel && id === nx;
      K.mat.color.set(d ? "#cfcfcf" : hovered === id ? "#fff36b" : "#fde93a");
      K.ledK.visible = d;
      K.base = d ? 0.15 : 0.27;
      K.target = K.base + (hovered === id ? 0.08 : 0) + (openId === id ? 0.06 : 0);
      K.out.material.color.set(openId === id ? "#2b78e4" : "#050505");
    });
  });
  wake();
}
function redrawUnit(u){ redraw(u.mark); u.ids.forEach(id => redraw(keys[id].face)); }

/* ---------------- sparks (one-shot heads that travel along a polyline) ---------------- */
const sparks = [];
const headMat = new THREE.SpriteMaterial({ map: glowTex, color: "#cfe6ff", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
function polyLen(pts){ let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }
function polyAt(pts, d){
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d <= l || i === pts.length - 1) { const u = l ? Math.min(1, d / l) : 1; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
    d -= l;
  }
  return pts[pts.length - 1];
}
function spark(ptsPx, onArrive, speed = 1300){
  if (reduce.matches) { if (onArrive) onArrive(); return; }
  const pts = ptsPx, L = polyLen(pts);
  const sprites = [];
  for (let i = 0; i < 7; i++) { const s = new THREE.Sprite(headMat.clone()); const sc = i === 0 ? 0.95 : 0.7 - i * 0.08; s.scale.set(sc, sc, 1); s.material.opacity = i === 0 ? 1 : 0.7 - i * 0.09; scene.add(s); sprites.push(s); }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffffff" })); scene.add(core);
  sparks.push({ pts, L, d: 0, speed, sprites, core, onArrive });
  wake();
}
function stepSparks(dt){
  for (let n = sparks.length - 1; n >= 0; n--) {
    const s = sparks[n]; s.d += s.speed * dt;
    s.sprites.forEach((sp, i) => { const p = polyAt(s.pts, Math.max(0, s.d - i * 26)); sp.position.set(X(p[0]), 0.16, Z(p[1])); });
    const p = polyAt(s.pts, s.d); s.core.position.set(X(p[0]), 0.16, Z(p[1]));
    if (s.d >= s.L + 7 * 26) {
      s.sprites.forEach(sp => { scene.remove(sp); sp.material.dispose(); }); scene.remove(s.core); s.core.geometry.dispose();
      sparks.splice(n, 1);
    } else if (s.d >= s.L && s.onArrive) { const f = s.onArrive; s.onArrive = null; f(); }
  }
  return sparks.length > 0;
}
const keyPath = (u, id) => { const K = keys[id], left = K.i % 2 === 0; return [[u.cx, K.py], [u.cx + (left ? -40 : 40), K.py], [K.px, K.py]]; };
function sparkUnit(u){
  u.ids.forEach(id => {
    const K = keys[id];
    spark([[u.cx, u.cy + 66], ...keyPath(u, id)], () => { K.flash = 1; wake(); });
  });
}
function sparkToNext(fromId){
  const K = keys[fromId], u = units[K.k], nx = nextIn(u);
  const back = keyPath(u, fromId).reverse();
  if (nx) { spark([...back, ...keyPath(u, nx)], () => { keys[nx].flash = 1; wake(); }); return; }
  // unit finished: up the trunk, along the spine to the next chip
  const k2 = u.k + 1;
  const along = SPINE.slice(SPINE_IDX[u.k], k2 < 7 ? SPINE_IDX[k2] + 1 : SPINE.length);
  const path = [...back, [u.cx, u.cy + 66], [u.cx, u.cy], ...along.slice(1)];
  spark(path, () => {
    if (k2 < 7) { selectUnit(k2, true); }
  }, 1700);
  if (k2 < 7) { closeCard(); focusOn(X(CHIP[k2][0]), Z(CHIP[k2][1]) + 2.6, 15, 1.8); }
}

/* ---------------- camera: map controls + focus tweens ---------------- */
const controls = new MapControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = 0.1;
controls.screenSpacePanning = false;
controls.minDistance = 5; controls.maxDistance = 42;
controls.minPolarAngle = 0.3; controls.maxPolarAngle = 1.12;
controls.zoomToCursor = true;
let tween = null;
controls.addEventListener("start", () => { tween = null; hideTip(); });
controls.addEventListener("change", () => {
  const t = controls.target; const cx = U.clamp(t.x, -BOARD_W / 2, BOARD_W / 2), cz = U.clamp(t.z, -BOARD_D / 2, BOARD_D / 2);
  if (cx !== t.x || cz !== t.z) { camera.position.x += cx - t.x; camera.position.z += cz - t.z; t.x = cx; t.z = cz; }
  t.y = 0; wake();
});
function focusOn(x, z, dist, dur = 0.9, polar = null){
  const off = camera.position.clone().sub(controls.target);
  const pol = polar != null ? polar : U.clamp(Math.acos(off.y / off.length()), 0.55, 1.0);
  const az = Math.atan2(off.x, off.z);
  const to = new THREE.Vector3(x + dist * Math.sin(pol) * Math.sin(az), dist * Math.cos(pol), z + dist * Math.sin(pol) * Math.cos(az));
  if (reduce.matches) { camera.position.copy(to); controls.target.set(x, 0, z); controls.update(); wake(); return; }
  tween = { t: 0, dur, fp: camera.position.clone(), ft: controls.target.clone(), tp: to, tt: new THREE.Vector3(x, 0, z) };
  wake();
}
function home(instant){
  const u = units[sel] || units[0];
  const x = X(u.cx), z = Z(u.cy) + 2.6, d = 16, pol = 0.86;
  if (instant) { camera.position.set(x, d * Math.cos(pol), z + d * Math.sin(pol)); controls.target.set(x, 0, z); controls.update(); }
  else focusOn(x, z, d);
}
function overview(){ const off = camera.position.clone().sub(controls.target); const pol = 0.62; tween = { t: 0, dur: 1, fp: camera.position.clone(), ft: controls.target.clone(), tp: new THREE.Vector3(0, 36 * Math.cos(pol), 0.6 + 36 * Math.sin(pol)), tt: new THREE.Vector3(0, 0, 0.6) }; if (off) wake(); }

/* ---------------- selection, card ---------------- */
function selectUnit(k, withSpark){
  sel = k; store.set("caolab.sel", k);
  units.forEach(u => u.selT = u.k === k ? 1 : 0);
  refresh();
  if (withSpark) sparkUnit(units[k]);
  drawMini();
}
let card = null, cardObj = null, cardPop = 0;
function openCard(id){
  const K = keys[id]; if (!K) return;
  closeCard(true);
  openId = id;
  if (K.k !== sel) selectUnit(K.k, false);
  card = LAB.card.build(id, {
    onClose: () => closeCard(),
    onSheet: tid => LAB.app.go("sheet", tid),
    onGo: (m, x) => LAB.app.go(m, x),
    onResize: () => placeCard()
  });
  cardObj = new CSS3DObject(card.el);
  cssScene.add(cardObj);
  cardPop = reduce.matches ? 1 : 0;
  placeCard();
  const narrow = host.clientWidth < 700;
  focusOn(X(K.px), Z(K.py) - (narrow ? 2.2 : 1.5), narrow ? 15.5 : 10, 0.9, 0.5);
  document.body.classList.add("card-open");
  refresh();
  LAB.app.onCard(id);
}
const CARD_S = 0.0072;
function placeCard(){
  if (!cardObj || !openId) return;
  const K = keys[openId], h = card.el.offsetHeight || 420;
  const e = cardPop < 1 ? 1 - Math.pow(1 - cardPop, 3) * Math.cos(cardPop * 4) : 1;
  const s = CARD_S * Math.max(0.05, e);
  cardObj.scale.setScalar(s);
  cardObj.position.set(X(K.px), 0.55 + (h / 2) * s, Z(K.py));
  wake();
}
function closeCard(silent){
  if (!cardObj) return;
  cssScene.remove(cardObj); card.destroy(); cardObj = null; card = null;
  const was = openId; openId = null; document.body.classList.remove("card-open"); refresh();
  if (!silent) LAB.app.onCard(null, was);
}

/* ---------------- picking, hover, tooltip ---------------- */
const tip = document.getElementById("wTip");
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pickAt(e){
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const h = ray.intersectObjects(pick, false)[0];
  return h ? h.object.userData : null;
}
function hideTip(){ tip.classList.remove("on"); }
let downAt = null;
renderer.domElement.addEventListener("pointerdown", e => { downAt = { x: e.clientX, y: e.clientY, b: e.button }; });
renderer.domElement.addEventListener("pointermove", e => {
  if (e.buttons) return;
  const info = pickAt(e), id = info && info.kind === "key" ? info.id : null;
  if (id !== hovered) { hovered = id; refresh(); }
  renderer.domElement.style.cursor = info ? "pointer" : "grab";
  if (info) {
    let html;
    if (info.kind === "key") { const K = keys[id]; html = `${esc(id)} · ${esc(K.title)}<small>${K.done ? "✓ done · " : K.next ? "up next · " : ""}click for its question card</small>`; }
    else { const u = units[info.k]; html = `Unit ${u.num} · ${esc(NAMES[u.num])}<small>${LAB.progress.count(u.ids)} / ${u.ids.length} done · click to send the spark</small>`; }
    tip.innerHTML = html; tip.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, calc(-100% - 16px))`; tip.classList.add("on");
  } else hideTip();
});
renderer.domElement.addEventListener("pointerleave", () => { if (hovered) { hovered = null; refresh(); } hideTip(); });
renderer.domElement.addEventListener("pointerup", e => {
  if (!downAt) return;
  const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y), b = downAt.b; downAt = null;
  if (moved > 6 || b !== 0) return;
  const info = pickAt(e);
  if (!info) { if (openId) closeCard(); return; }
  hideTip();
  if (info.kind === "key") openCard(info.id);
  else { closeCard(); selectUnit(info.k, true); focusOn(X(units[info.k].cx), Z(units[info.k].cy) + 2.6, 15); }
});

/* ---------------- minimap ---------------- */
const mini = document.getElementById("wMini"), mctx = mini.getContext("2d");
const mray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), mhit = new THREE.Vector3();
function drawMini(){
  const w = mini.width, h = mini.height, sx = w / BW, sy = h / BH;
  mctx.clearRect(0, 0, w, h);
  mctx.fillStyle = "#1d5a45"; mctx.fillRect(0, 0, w, h);
  mctx.strokeStyle = "#4c9bff"; mctx.lineWidth = 2; mctx.beginPath(); SPINE.forEach((p, i) => i ? mctx.lineTo(p[0] * sx, p[1] * sy) : mctx.moveTo(p[0] * sx, p[1] * sy)); mctx.stroke();
  units.forEach(u => {
    u.ids.forEach(id => { const K = keys[id]; mctx.fillStyle = isDone(id) ? "#cfcfcf" : "#fde93a"; mctx.fillRect(K.px * sx - 7, K.py * sy - 2, 14, 4); });
    mctx.fillStyle = "#23272e"; mctx.strokeStyle = u.k === sel ? "#7fc0ff" : UCOL[u.num]; mctx.lineWidth = 2;
    mctx.fillRect(u.cx * sx - 13, u.cy * sy - 7, 26, 14); mctx.strokeRect(u.cx * sx - 13, u.cy * sy - 7, 26, 14);
    mctx.fillStyle = "#fff"; mctx.font = "700 10px Inter, sans-serif"; mctx.textAlign = "center"; mctx.textBaseline = "middle"; mctx.fillText(u.num, u.cx * sx, u.cy * sy + 0.5);
  });
  // camera footprint
  mctx.strokeStyle = "rgba(255,255,255,.95)"; mctx.lineWidth = 2; mctx.beginPath();
  [[-1, -1], [1, -1], [1, 0.98], [-1, 0.98]].forEach(([a, b], i) => {
    mray.setFromCamera(new THREE.Vector2(a, b), camera);
    let p = mray.ray.intersectPlane(ground, mhit);
    if (!p || p.distanceTo(camera.position) > 70) p = mray.ray.at(70, mhit);
    const x = (p.x * 100 + BW / 2) * sx, y = (p.z * 100 + BH / 2) * sy;
    i ? mctx.lineTo(x, y) : mctx.moveTo(x, y);
  });
  mctx.closePath(); mctx.stroke();
}
mini.addEventListener("click", e => {
  const r = mini.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * BW, py = (e.clientY - r.top) / r.height * BH;
  let best = 0, bd = 1e9; units.forEach(u => { const dd = Math.hypot(u.cx - px, u.cy + 200 - py); if (dd < bd) { bd = dd; best = u.k; } });
  focusOn(X(px), Z(py), Math.max(12, camera.position.distanceTo(controls.target)));
});

/* ---------------- loop ---------------- */
let raf = null, last = null, active = true, idleFrames = 0, lastDraw = 0;
function frame(ts){
  raf = null; if (!active) return;
  const dt = last == null ? 1 / 60 : Math.min(0.05, (ts - last) / 1000); last = ts;
  let moving = false;
  if (tween) {
    tween.t = Math.min(1, tween.t + dt / tween.dur); const e = tween.t * tween.t * (3 - 2 * tween.t);
    camera.position.lerpVectors(tween.fp, tween.tp, e); controls.target.lerpVectors(tween.ft, tween.tt, e);
    if (tween.t === 1) tween = null; moving = true;
  }
  if (controls.update()) moving = true;
  const time = ts / 1000;
  let animating = !reduce.matches && traces.some(t => t.state === 2);
  traces.forEach(t => t.mat.uniforms.uTime.value = time);
  for (const id in keys) {
    const K = keys[id];
    if (Math.abs(K.y - K.target) > 0.002) { K.y += (K.target - K.y) * Math.min(1, dt * 14); moving = true; shadowDirty = true; } else if (K.y !== K.target) { K.y = K.target; shadowDirty = true; }
    K.top.position.y = K.y;
    let ro = 0;
    if (K.next && !reduce.matches) { ro = 0.55 + 0.35 * Math.sin(time * 4); animating = true; } else if (K.next) ro = 0.8;
    if (K.flash > 0) { ro = Math.max(ro, K.flash); K.flash = Math.max(0, K.flash - dt * 1.6); moving = true; }
    K.ring.material.opacity = ro;
  }
  units.forEach(u => { const want = u.k === sel ? 0.55 + (reduce.matches ? 0 : 0.2 * Math.sin(time * 2.4)) : 0; u.selGlow.material.opacity += (want - u.selGlow.material.opacity) * Math.min(1, dt * 6); });
  if (stepSparks(dt)) moving = true;
  if (cardObj) { cardObj.quaternion.copy(camera.quaternion); if (cardPop < 1) { cardPop = Math.min(1, cardPop + dt / 0.32); placeCard(); moving = true; } }
  // nothing moving, only idle glows pulsing: 30 fps is plenty
  const skip = !moving && !tween && animating && ts - lastDraw < 30;
  if (!skip) {
    lastDraw = ts;
    if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
    renderer.render(scene, camera);
    css.render(cssScene, camera);
  }
  if (moving || tween) drawMini();
  // wake() may already have queued the next frame (controls "change", placeCard, refresh): never queue two
  if (moving || animating) { idleFrames = 0; if (raf === null) raf = requestAnimationFrame(frame); }
  else if (idleFrames++ < 3) { if (raf === null) raf = requestAnimationFrame(frame); }
  else if (raf === null) last = null;
}
function wake(){ if (active && raf === null) { idleFrames = 0; raf = requestAnimationFrame(frame); } }
function setActive(on){ active = on; if (on) wake(); else { if (raf !== null) cancelAnimationFrame(raf); raf = null; last = null; } }
document.addEventListener("visibilitychange", () => setActive(!document.hidden && !LAB.app.covered()));
reduce.addEventListener("change", () => { traces.forEach(t => t.mat.uniforms.uMotion.value = reduce.matches ? 0 : 1); wake(); });

function resize(){
  const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); css.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  mini.width = mini.clientWidth * 2; mini.height = mini.clientHeight * 2;
  drawMini(); wake();
}
new ResizeObserver(resize).observe(host);

/* ---------------- HUD buttons ---------------- */
document.getElementById("wZoomIn").onclick = () => { const off = camera.position.clone().sub(controls.target); focusOn(controls.target.x, controls.target.z, U.clamp(off.length() * 0.72, controls.minDistance, controls.maxDistance), 0.5); };
document.getElementById("wZoomOut").onclick = () => { const off = camera.position.clone().sub(controls.target); focusOn(controls.target.x, controls.target.z, U.clamp(off.length() * 1.38, controls.minDistance, controls.maxDistance), 0.5); };
document.getElementById("wWhole").onclick = () => { closeCard(); overview(); };
document.getElementById("wHere").onclick = () => { closeCard(); home(false); };
document.addEventListener("keydown", e => {
  if (e.key !== "Escape" || LAB.app.covered()) return;
  if (openId) { e.preventDefault(); closeCard(); }
});

/* ---------------- progress changes from anywhere ---------------- */
LAB.progress.on((id, on, src) => {
  const K = keys[id]; if (!K) return;
  redrawUnit(units[K.k]);
  refresh(); drawMini();
  if (on && (src === "card" || src === "sheet")) sparkToNext(id);
  if (card && openId === id) card.refresh();
});

/* ---------------- start ---------------- */
units.forEach(u => u.selGlow.material.opacity = u.k === sel ? 0.55 : 0);
refresh();
resize();
home(true);
renderer.domElement.style.cursor = "grab";
host.classList.add("ready");
setTimeout(() => sparkUnit(units[sel]), 600);

LAB.world = {
  openCard, closeCard, selectUnit: k => selectUnit(k, true), home: () => home(false),
  focusTopic: id => { const K = keys[id]; if (K) focusOn(X(K.px), Z(K.py) - 1.5, 10, 0.9, 0.5); },
  setActive: on => setActive(on && !document.hidden),
  current: () => openId
};
window.dispatchEvent(new Event("world:ready"));
})();
