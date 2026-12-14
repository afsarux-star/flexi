/* =========================================================
   FlexiNex — three.js scenes
   1. Silk: full-screen shader of flowing satin ribbons (hero, page heroes, CTA)
   2. Network: interactive 3D "connected platform" (home)
   Loaded as an ES module. If WebGL is unavailable, the CSS
   gradient backgrounds stay and nothing breaks.
   ========================================================= */
import * as THREE from '../vendor/three.module.min.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// smoothed scroll velocity shared by every scene (px per frame)
const MOTION = { v: 0, y: scrollY };
(function vtick() { const y = scrollY; MOTION.v += ((y - MOTION.y) - MOTION.v) * .12; MOTION.y = y; requestAnimationFrame(vtick); })();
const speed = () => reduce ? 0 : Math.min(1, Math.abs(MOTION.v) / 35);
const DPR = Math.min(window.devicePixelRatio || 1, 1.75);

function hasGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (e) { return false; }
}

/* ---------------------------------------------------------
   1. SILK
   --------------------------------------------------------- */
const silkFrag = /* glsl */`
precision highp float;
uniform float uTime;
uniform vec2  uRes;
uniform vec2  uMouse;
uniform vec3  uA;     // deep violet
uniform vec3  uB;     // lavender
uniform vec3  uC;     // peach highlight
uniform float uShift; // composition variant
uniform float uBg;    // 1 = draw background glow
uniform float uIntro; // 0..1 entrance sweep
uniform float uLight; // cursor light strength
varying vec2 vUv;

float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }

// one satin ribbon: returns colour contribution
vec3 ribbon(vec2 p, float base, float slope, float amp, float freq, float speed, float width, float seed, float bright){
  float x = p.x;
  float t = uTime * speed;
  float c = base + slope * x
          + amp * sin(x * freq + t + seed)
          + amp * .45 * sin(x * freq * 2.1 - t * .8 + seed * 1.7)
          + (uMouse.y - .5) * .08 * exp(-pow(x - (uMouse.x - .5) * 2.0, 2.0));
  float w = width * (.55 + .45 * sin(x * 1.3 + t * .35 + seed * 2.3));
  float d = (p.y - c) / w;                         // -1..1 across the band
  float twist = sin(x * freq * .7 + t * .6 + seed * 3.1);
  float edge = smoothstep(1.0, .55, abs(d));
  // fine threads running along the ribbon
  float th = .5 + .5 * cos((d * 46.0 + twist * 9.0) * 3.14159);
  th = pow(th, 9.0) * .9;
  // satin sheen: highlight band that slides with the twist
  float sheen = pow(max(0.0, 1.0 - abs(d - twist * .55)), 6.0);
  float body = (1.0 - abs(d)) * (.35 + .65 * (.5 + .5 * twist));
  float hue = clamp(.5 + .45 * sin(x * .9 + seed + t * .2) + d * .15, 0.0, 1.0);
  vec3 col = mix(uA, uB, smoothstep(.0, .6, hue));
  col = mix(col, uC, smoothstep(.55, 1.0, hue) * (.4 + .6 * sheen));
  vec3 outc = col * body * .55 + col * th * .5 + mix(uB, vec3(1.0), .35) * sheen * .55;
  // soft glow outside the band
  float glow = exp(-abs(d) * 1.4) * .12;
  return (outc * edge + col * glow) * bright;
}

void main(){
  vec2 uv = vUv;
  float ar = uRes.x / uRes.y;
  vec2 p = vec2((uv.x - .5) * ar * 2.0, (uv.y - .5) * 2.0);

  vec3 col = vec3(0.0);
  if (uBg > .5) {
    vec2 q = (p - vec2(0.0, .35)) * vec2(.55, 1.0);
    float g = smoothstep(1.35, 0.0, length(q));
    col = mix(vec3(.055, .06, .14), vec3(.25, .23, .82), pow(g, 1.4));
    col += vec3(.12, .11, .42) * smoothstep(.9, 0.0, length(q * 1.6)) * .5;
  }

  float s = uShift;
  vec3 rb = ribbon(p, -1.05 + s * .2, .62, .22, 1.35, .34, .42, 1.3 + s, 1.0);
  rb += ribbon(p, -1.35 + s * .1, .34, .18, 1.05, .27, .5, 4.7 + s * 2.0, .85);
  rb += ribbon(p, .55 - s * .3, -.18, .14, 1.9, .22, .22, 8.1 + s, .55);
  // entrance: ribbons sweep in from the left with a soft leading glow
  float front = mix(-ar - .8, ar + .8, uIntro);
  float shown = 1.0 - smoothstep(front - .9, front, p.x);
  rb = rb * shown + uB * exp(-abs(p.x - front) * 5.0) * .12 * (1.0 - uIntro) * step(.001, uIntro);
  // cursor light: a soft pool of light that also lifts the satin sheen
  vec2 m = vec2((uMouse.x - .5) * ar * 2.0, (uMouse.y - .5) * 2.0);
  float pool = exp(-dot(p - m, p - m) * 1.8);
  rb *= 1.0 + pool * .7 * uLight;
  col += rb + vec3(.32, .3, .95) * pool * .16 * uLight;

  // vignette + grain
  float vig = smoothstep(1.9, .4, length(p * vec2(.6, .9)));
  col *= mix(.55, 1.0, vig);
  col += (hash(uv * uRes + uTime) - .5) * .025;
  gl_FragColor = vec4(col, 1.0);
}`;
const fullVert = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const PALETTES = {
  violet: ['#4338ca', '#a5b4fc', '#ef4b6c'],
  indigo: ['#4338ca', '#a5b4fc', '#ef4b6c'],
  plum:   ['#4338ca', '#a5b4fc', '#ef4b6c'],
  teal:   ['#3730a3', '#a5b4fc', '#ef4b6c'],
  aurora: ['#4338ca', '#a5b4fc', '#ef4b6c']
};

export function initSilk(canvas) {
  const pal = PALETTES[canvas.dataset.silk] || PALETTES.violet;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(DPR, 1.5));
  const scene = new THREE.Scene();
  const cam = new THREE.Camera();
  const uniforms = {
    uTime: { value: Math.random() * 20 }, uRes: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector2(.5, .5) },
    uA: { value: new THREE.Color(pal[0]) }, uB: { value: new THREE.Color(pal[1]) }, uC: { value: new THREE.Color(pal[2]) },
    uShift: { value: parseFloat(canvas.dataset.shift || '0') }, uBg: { value: 1 },
    uIntro: { value: reduce ? 1 : 0 }, uLight: { value: 0 }
  };
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: fullVert, fragmentShader: silkFrag, depthTest: false });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
  }
  new ResizeObserver(size).observe(canvas); size();

  const target = new THREE.Vector2(.5, .5);
  const host = canvas.parentElement;
  let lightT = 0;
  host.addEventListener('pointermove', e => {
    const r = host.getBoundingClientRect();
    target.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height); lightT = 1;
  });
  host.addEventListener('pointerleave', () => { lightT = 0; });

  let visible = true, last = performance.now();
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(canvas);
  canvas.style.opacity = 0; canvas.style.transition = 'opacity 1.4s cubic-bezier(.22,.8,.24,1)';
  function loop(now) {
    requestAnimationFrame(loop);
    if (!visible) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!reduce) uniforms.uTime.value += dt * (1 + speed() * 2.2);
    uniforms.uMouse.value.lerp(target, .05);
    uniforms.uLight.value += (lightT - uniforms.uLight.value) * .04;
    if (uniforms.uIntro.value < 1) uniforms.uIntro.value = Math.min(1, uniforms.uIntro.value + dt / 2.4);
    renderer.render(scene, cam);
    if (canvas.style.opacity === '0') canvas.style.opacity = 1;
  }
  requestAnimationFrame(loop);
}

/* ---------------------------------------------------------
   2. NETWORK — "architecture stack"
   A solid indigo base (the unified database) with four product
   screens layered above it: Assets, CRM, HRMS, ERP. The layers open
   up as the section scrolls in; the selected module slides forward.
   Data travels down a beam into the database and up into another
   module, and each transfer is logged in the live-sync row.
   --------------------------------------------------------- */
const FLOWS = [
  // [from, to, caption]   0 ERP · 1 HRMS · 2 CRM · 3 Assets
  [1, 0, 'Payroll posted to ledger'],
  [2, 0, 'Quotation → sales order'],
  [3, 0, 'Depreciation posted to books'],
  [0, 2, 'Invoice status → customer view'],
  [0, 3, 'Purchase → asset register'],
  [1, 3, 'Laptop issued to new joiner'],
  [0, 1, 'Expense claim approved'],
  [3, 1, 'Asset returned on exit']
];

function gradTex(stops, w = 512, h = 256, angle = 'diag') {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const gr = angle === 'diag' ? g.createLinearGradient(0, 0, w, h) : g.createLinearGradient(0, 0, w, 0);
  stops.forEach((s, i) => gr.addColorStop(i / (stops.length - 1), s));
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// a clean product "screen" drawn on canvas for the top of each layer
function screenTex(title, kind, active) {
  const W = 1024, H = 680, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const rr = (x, y, w, h, r, fill) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); };
  rr(0, 0, W, H, 44, '#ffffff');
  g.lineWidth = active ? 10 : 4; g.strokeStyle = active ? '#4f46e5' : '#e3e6f5'; g.beginPath(); g.roundRect(5, 5, W - 10, H - 10, 40); g.stroke();
  // header
  rr(48, 46, 64, 64, 16, active ? '#4f46e5' : '#eef0ff');
  g.fillStyle = active ? '#fff' : '#4f46e5'; g.font = '600 30px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(title.slice(0, 1), 80, 79);
  g.textAlign = 'left'; g.fillStyle = '#171a35'; g.font = '600 44px Inter, Arial, sans-serif'; g.fillText(title, 136, 80);
  rr(W - 230, 56, 180, 44, 22, active ? '#fde7ec' : '#f5f6ff');
  g.fillStyle = active ? '#dc143c' : '#8b8da0'; g.font = '600 24px Inter, Arial, sans-serif'; g.fillText(active ? '● Live' : 'Synced', W - 202, 79);
  // KPI tiles (skeleton bars, no figures)
  for (let k = 0; k < 3; k++) {
    const x = 48 + k * 316; rr(x, 150, 292, 150, 22, '#f5f6ff');
    rr(x + 26, 180, 110, 16, 8, '#c9cde6');
    rr(x + 26, 222, 70 + ((k * 53 + kind * 31) % 120), 34, 10, k === 0 ? '#4f46e5' : (k === 1 ? '#171a35' : '#a5b4fc'));
    rr(x + 26, 274, 180, 10, 5, '#e3e6f5');
  }
  // chart + list
  rr(48, 330, 560, 300, 22, '#f5f6ff');
  g.strokeStyle = '#4f46e5'; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath();
  for (let i = 0; i <= 10; i++) { const x = 80 + i * 50, y = 560 - (Math.sin(i * .7 + kind) * .5 + .5) * 140 - i * 12; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke();
  g.strokeStyle = '#ef4b6c'; g.lineWidth = 5; g.beginPath();
  for (let i = 0; i <= 10; i++) { const x = 80 + i * 50, y = 590 - (Math.cos(i * .6 + kind) * .5 + .5) * 80 - i * 6; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke();
  for (let r = 0; r < 4; r++) {
    const y = 342 + r * 74; rr(636, y, 340, 60, 14, '#f5f6ff');
    rr(660, y + 22, 150 + ((r * 41 + kind * 17) % 70), 16, 8, '#c9cde6');
    rr(900, y + 18, 54, 24, 12, r === 1 ? '#fde7ec' : '#e4f5ed');
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function initNetwork(el) {
  const names = JSON.parse(el.dataset.labels || '[]');           // ERP, HRMS, CRM, Asset Management
  const W = () => el.clientWidth, H = () => el.clientHeight;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(DPR, 1.75)); renderer.setSize(W(), H());
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  el.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  scene.add(new THREE.HemisphereLight('#ffffff', '#c7d2fe', 1.0));
  const key = new THREE.DirectionalLight('#ffffff', 1.4); key.position.set(-5, 9, 6); scene.add(key);
  const camera = new THREE.PerspectiveCamera(28, W() / H(), .1, 100);

  const stack = new THREE.Group(); scene.add(stack);
  const RB = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 6, r);
  const PW = 4.4, PD = 2.9;

  /* base: unified database */
  const base = new THREE.Group(); stack.add(base);
  const slab = new THREE.Mesh(RB(PW + .5, .5, PD + .5, .14), new THREE.MeshPhysicalMaterial({ map: gradTex(['#312e81', '#4f46e5', '#6366f1', '#4338ca']), roughness: .25, clearcoat: 1, clearcoatRoughness: .1 }));
  base.add(slab);
  // grid of light on the base top
  const grid = new THREE.GridHelper(PW + .2, 16, '#a5b4fc', '#818cf8'); grid.position.y = .26; grid.material.transparent = true; grid.material.opacity = .35; grid.scale.z = (PD + .2) / (PW + .2); base.add(grid);
  const baseGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('#6366f1'), transparent: true, opacity: .45, depthWrite: false }));
  baseGlow.scale.set(9, 4, 1); baseGlow.position.y = -.3; base.add(baseGlow);

  /* layers (bottom → top): Assets, CRM, HRMS, ERP */
  const ORDER = [3, 2, 1, 0];
  const layers = [];
  const glassMat = () => new THREE.MeshPhysicalMaterial({ color: '#f4f5ff', roughness: .3, metalness: 0, clearcoat: 1, clearcoatRoughness: .1, transparent: true, opacity: 1 });
  ORDER.forEach((mi, k) => {
    const g = new THREE.Group(); stack.add(g);
    const body = new THREE.Mesh(RB(PW, .14, PD, .1), glassMat()); g.add(body);
    const texIdle = screenTex(names[mi], mi, false), texOn = screenTex(names[mi], mi, true);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(PW - .16, PD - .16), new THREE.MeshBasicMaterial({ map: texIdle, transparent: true, toneMapped: false }));
    top.rotation.x = -Math.PI / 2; top.position.y = .075; g.add(top);
    const edge = new THREE.Mesh(RB(PW + .04, .03, PD + .04, .1), new THREE.MeshBasicMaterial({ color: '#4f46e5', transparent: true, opacity: 0 }));
    edge.position.y = -.08; g.add(edge);
    layers[mi] = { mi, k, g, body, top, edge, texIdle, texOn, slide: 0, lift: 0 };
  });

  /* beams: four light columns at the corners */
  const corners = [[-PW / 2 + .25, -PD / 2 + .25], [PW / 2 - .25, -PD / 2 + .25], [-PW / 2 + .25, PD / 2 - .25], [PW / 2 - .25, PD / 2 - .25]];
  const beams = corners.map(([x, z]) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, 1, 8), new THREE.MeshBasicMaterial({ color: '#6366f1', transparent: true, opacity: .45 }));
    m.position.set(x, 0, z); stack.add(m); return m;
  });

  /* flowing particles inside beams */
  const PN = 60, ppos = new Float32Array(PN * 3), pseed = Array.from({ length: PN }, (_, i) => ({ c: i % 4, o: Math.random(), s: .25 + Math.random() * .3 }));
  const pgeo = new THREE.BufferGeometry(); pgeo.setAttribute('position', new THREE.BufferAttribute(ppos, 3));
  const parts = new THREE.Points(pgeo, new THREE.PointsMaterial({ color: '#818cf8', size: .07, transparent: true, opacity: .9, depthWrite: false }));
  stack.add(parts);

  /* labels */
  const tags = names.map(nm => { const s = document.createElement('span'); s.className = 'net-label stack'; s.textContent = nm; el.appendChild(s); return s; });
  const baseTag = document.createElement('span'); baseTag.className = 'net-label core'; baseTag.innerHTML = '<b>Unified database</b>'; el.appendChild(baseTag);

  /* packets */
  const packets = [];
  const pkLayer = document.createElement('div'); pkLayer.className = 'net-pk-layer'; el.appendChild(pkLayer);
  function spawn(f) {
    const [from, to, cap] = f; const A = layers[from], B = layers[to]; if (!A || !B) return;
    const corner = corners[(from + to) % 4];
    const head = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('#ffffff'), color: '#c7d2fe', transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
    head.scale.set(.6, .6, 1); head.renderOrder = 9; stack.add(head);
    const dot = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('#dc143c'), transparent: true, depthWrite: false, depthTest: false })); dot.scale.set(.26, .26, 1); dot.renderOrder = 10; stack.add(dot);
    const chip = document.createElement('span'); chip.className = 'net-pkt'; chip.textContent = cap; pkLayer.appendChild(chip);
    packets.push({ A, B, corner, head, dot, chip, t: 0, from, to, cap, mid: false });
  }

  /* feed (one row below the scene) */
  const feed = document.createElement('div'); feed.className = 'net-feed';
  feed.innerHTML = '<span class="nf-h"><i></i>Live sync</span><div class="nf-row"><span class="nf-wait">Waiting for the next update…</span></div>';
  el.after(feed);
  const row = feed.querySelector('.nf-row');
  function log(p) {
    const it = document.createElement('div'); it.className = 'nf-item'; it.innerHTML = '<b></b><span></span><em></em>';
    it.querySelector('b').textContent = `${names[p.from]} → ${names[p.to]}`;
    it.querySelector('span').textContent = p.cap;
    it.querySelector('em').textContent = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    [...row.children].forEach(c => { c.classList.add('out'); setTimeout(() => c.remove(), 450); });
    row.appendChild(it);
  }

  /* interaction */
  let active = 0, hover = -1, dragging = false, lastX = 0, userYaw = 0, yaw = 0, idle = 0, open = 0;
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(-5, -5);
  function setActive(i, emit) {
    active = i; tags.forEach((t, k) => t.classList.toggle('on', k === i));
    layers.forEach(L => { L.top.material.map = L.mi === i ? L.texOn : L.texIdle; L.top.material.needsUpdate = true; });
    if (emit) el.dispatchEvent(new CustomEvent('net:select', { bubbles: true, detail: { index: i } }));
    const mine = FLOWS.filter(f => f[0] === i || f[1] === i); if (mine.length) spawn(mine[Math.floor(Math.random() * mine.length)]);
  }
  document.addEventListener('conn:select', e => setActive(e.detail.index, false));
  el.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointerup', () => { dragging = false; idle = 0; if (hover > -1) setActive(hover, true); });
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    mouse.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    if (dragging) { userYaw = Math.max(-.6, Math.min(.6, userYaw + (e.clientX - lastX) * .005)); lastX = e.clientX; }
  });
  el.addEventListener('pointerleave', () => mouse.set(-5, -5));

  function fit() {
    const aspect = W() / H(); camera.aspect = aspect;
    const d = 15.8 / Math.min(1, aspect * 1.05);
    camera.position.set(d * .5, d * .52, d * .69); camera.lookAt(0, 1.75, 0); camera.updateProjectionMatrix();
  }
  new ResizeObserver(() => { renderer.setSize(W(), H()); fit(); }).observe(el); fit();

  let visible = true; new IntersectionObserver(([en]) => visible = en.isIntersecting).observe(el);
  const clock = new THREE.Clock(), v = new THREE.Vector3(), P = { x: 0, y: 0 };
  const proj = (o, x, y, z) => { v.set(x, y, z); o.localToWorld(v); v.project(camera); P.x = (v.x * .5 + .5) * W(); P.y = (-v.y * .5 + .5) * H(); return P; };
  const place = (n, x, y) => { n.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px)`; };
  let next = 1.2, fi = 0;
  const GAP0 = .45, GAP1 = .8, BASEY = 0;

  function loop() {
    requestAnimationFrame(loop);
    if (!visible) { clock.getDelta(); return; }
    const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime; idle += dt;

    // open the stack as the section scrolls into view
    const r = el.getBoundingClientRect();
    const target = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .75)));
    open += (target - open) * .06;
    const gap = GAP0 + (GAP1 - GAP0) * open;

    if (!dragging) userYaw *= .985;
    const tx = mouse.x > -2 ? mouse.x : 0, ty = mouse.y > -2 ? mouse.y : 0;
    yaw += ((userYaw + tx * .08 + (reduce ? 0 : Math.sin(t * .25) * .04)) - yaw) * .06;
    stack.rotation.y = yaw; stack.rotation.x += ((-ty * .03) - stack.rotation.x) * .05;

    // layers
    layers.forEach(L => {
      const on = L.mi === active, hv = L.mi === hover;
      L.slide += ((on ? 1 : 0) - L.slide) * .08;
      L.lift += ((hv && !on ? 1 : 0) - L.lift) * .12;
      const y = BASEY + .55 + (L.k + 1) * gap + L.lift * .08 + Math.sin(t * 1.2 + L.k) * .02;
      L.g.position.set(L.slide * .55, y, L.slide * .75);
      L.g.rotation.x = -L.slide * .04;
      L.edge.material.opacity = L.slide * .9;
      L.body.material.opacity = on ? 1 : .92;
      L.top.material.opacity = on || hv ? 1 : .94;
    });
    // beams span base → top layer
    const topY = BASEY + .55 + 4 * gap;
    beams.forEach(b => { b.scale.y = topY - .25; b.position.y = .25 + (topY - .25) / 2; b.material.opacity = .3 + Math.sin(t * 2 + b.position.x) * .08; });
    pseed.forEach((p, i) => {
      const [x, z] = corners[p.c]; const u = (p.o + t * p.s * (reduce ? 0 : 1)) % 1;
      ppos[i * 3] = x; ppos[i * 3 + 1] = .25 + u * (topY - .25); ppos[i * 3 + 2] = z;
    });
    pgeo.attributes.position.needsUpdate = true;
    baseGlow.material.opacity = .4 + Math.sin(t * 1.3) * .06;

    // auto events
    if (!reduce) { next -= dt; if (next <= 0 && packets.length < 2) {
      const pref = FLOWS.filter(f => f[0] === active || f[1] === active);
      const pool = Math.random() < .6 && pref.length ? pref : FLOWS;
      spawn(pool[(fi++) % pool.length]); next = 1.9 + Math.random() * .6;
    } }
    if (!reduce && idle > 8) { idle = 0; setActive((active + 1) % 4, true); }

    // packets: down from source layer to the base, then up to the target layer
    for (let k = packets.length - 1; k >= 0; k--) {
      const p = packets[k]; p.t += dt / 2.6;
      const u = Math.min(1, p.t), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      const [cx, cz] = p.corner, ya = p.A.g.position.y, yb = p.B.g.position.y;
      const y = e < .5 ? ya + (.25 - ya) * (e / .5) : .25 + (yb - .25) * ((e - .5) / .5);
      p.head.position.set(cx, y, cz); p.dot.position.copy(p.head.position);
      if (!p.mid && e > .5) { p.mid = true; baseGlow.material.opacity = .8; }
      proj(stack, cx, y, cz); place(p.chip, P.x, P.y - 26);
      p.chip.style.opacity = u < .08 ? u / .08 : u > .9 ? (1 - u) / .1 : 1;
      if (u >= 1) { log(p); stack.remove(p.head, p.dot); p.chip.remove(); packets.splice(k, 1); }
    }

    // hover
    ray.setFromCamera(mouse, camera);
    const hits = ray.intersectObjects(layers.map(L => L.body).concat(layers.map(L => L.top)));
    hover = hits.length ? layers.find(L => L.body === hits[0].object || L.top === hits[0].object).mi : -1;
    el.style.cursor = dragging ? 'grabbing' : hover > -1 ? 'pointer' : 'grab';

    // labels: to the left of each layer
    const s = Math.min(1, W() / 690);
    layers.forEach(L => { proj(L.g, -PW / 2, 0, PD / 2); const hw = tags[L.mi].offsetWidth / 2 + 12; place(tags[L.mi], Math.max(hw, P.x - 64 * s), P.y); });
    proj(base, 0, -.3, PD / 2 + .25); place(baseTag, P.x, P.y + 26 * s);

    renderer.render(scene, camera);
  }
  setActive(0); loop();
}

/* ---------------------------------------------------------
   3. GLASS HERO OBJECTS — one per product, platform sphere elsewhere
   --------------------------------------------------------- */
const SPH = ['#4338ca', '#4f46e5', '#8e2ca8', '#dc143c', '#8e2ca8', '#4f46e5', '#4338ca'];
const GRAD2 = ['#4338ca', '#4f46e5', '#8e2ca8', '#dc143c'];
function kit() {
  const glass = (tint = '#eef0ff', att = '#a5b4fc') => new THREE.MeshPhysicalMaterial({
    color: tint, roughness: .06, transmission: 1, thickness: .8, ior: 1.45, clearcoat: 1, clearcoatRoughness: .05,
    attenuationColor: new THREE.Color(att), attenuationDistance: 1.6, iridescence: .35, iridescenceIOR: 1.3, envMapIntensity: 1.4 });
  const glossy = (stops = GRAD2, ang) => new THREE.MeshPhysicalMaterial({ map: gradTex(stops, 512, 256, ang), roughness: .18, metalness: .05,
    clearcoat: 1, clearcoatRoughness: .08, sheen: .6, sheenColor: new THREE.Color('#ffd6de'), envMapIntensity: 1.1 });
  const RB = (w, h, d, r = .12) => new RoundedBoxGeometry(w, h, d, 6, r);
  return { glass, glossy, RB };
}
const BUILD = {
  erp(g, { glass, glossy, RB }) {
    for (let k = 0; k < 4; k++) {
      const m = new THREE.Mesh(RB(2.2, .22, 1.7, .1), glass(k % 2 ? '#e0e7ff' : '#eef0ff', '#818cf8')); m.position.y = k * .42 - .63; m.userData.layer = k; g.add(m);
      const e = new THREE.Mesh(RB(2.1, .04, 1.6, .02), glossy()); e.position.y = k * .42 - .63 - .08; e.userData.layer = k; g.add(e);
    }
    g.rotation.set(.5, -.65, .08);
  },
  hrms(g, { glass, glossy, RB }) {
    g.add(new THREE.Mesh(RB(2.1, 2.1, .5, .38), glass()));
    const orb = new THREE.Mesh(new THREE.SphereGeometry(.62, 64, 64), glossy(SPH, 'h')); orb.position.y = 0; g.add(orb); g.userData.orb = orb;
    g.rotation.set(.1, -.4, 0);
  },
  crm(g, { glass, glossy, RB }) {
    g.add(new THREE.Mesh(RB(2.5, 1.75, .2, .18), glass()));
    [.48, .05, -.38].forEach((y, k) => {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(.1, 24, 24), glossy(k ? ['#c7d2fe', '#e0e7ff'] : ['#a5b4fc', '#6366f1'])); dot.position.set(-.85, y, .14); g.add(dot);
      const bar = new THREE.Mesh(RB(k ? 1.2 : 1.5, .16, .08, .08), glossy(k ? ['#c7d2fe', '#e0e7ff'] : GRAD2)); bar.position.set(k ? -.06 : .1, y, .14); bar.userData.bar = k; g.add(bar);
    });
    g.rotation.set(-.08, -.45, 0);
  },
  'asset-management'(g, { glass, glossy, RB }) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.95, .3, 48, 120), glossy(['#4f46e5', '#6366f1', '#b4234f', '#6366f1'])); g.add(ring); g.userData.ring = ring;
    const cube = new THREE.Mesh(RB(.62, .62, .62, .12), glass('#f5f6ff', '#818cf8')); g.add(cube); g.userData.cube = cube;
    g.rotation.set(.3, .6, 0);
  },
  'enterprise-extensions'(g, { glass, glossy, RB }) {
    g.add(new THREE.Mesh(RB(1.9, 1.9, 1.9, .3), glass('#f5f6ff', '#818cf8')));
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(.48, .15, 160, 24), glossy()); g.add(knot); g.userData.knot = knot;
    g.rotation.set(.45, .7, 0);
  },
  platform(g, { glass, glossy }) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(1.25, 96, 96), glossy(SPH, 'h')); s.rotation.z = -.5; g.add(s); g.userData.orb = s;
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.9, .09, 96), glass('#f5f6ff', '#c7d2fe')); p1.position.y = -1.42;
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.5, .09, 96), glass('#f5f6ff', '#c7d2fe')); p2.position.y = -1.3;
    g.add(p1, p2);
  }
};

function baseRenderer(el, exposure = 1.05) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(DPR, 1.6)); r.setSize(el.clientWidth, el.clientHeight);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = exposure; r.outputColorSpace = THREE.SRGBColorSpace;
  el.appendChild(r.domElement); return r;
}
function envScene(r) {
  const s = new THREE.Scene();
  s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture;
  s.add(new THREE.HemisphereLight('#ffffff', '#c7d2fe', .9));
  const k = new THREE.DirectionalLight('#ffffff', 1.6); k.position.set(-4, 6, 6); s.add(k);
  const rim = new THREE.DirectionalLight('#a5b4fc', 1.4); rim.position.set(5, 2, -4); s.add(rim);
  return s;
}
// shared pointer + scroll state
const PTR = { x: 0, y: 0 };
addEventListener('pointermove', e => { PTR.x = e.clientX / innerWidth * 2 - 1; PTR.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });

export function initGlassHero(el) {
  const type = el.dataset.glass;
  const renderer = baseRenderer(el, 1.1);
  const scene = envScene(renderer);
  const camera = new THREE.PerspectiveCamera(32, el.clientWidth / el.clientHeight, .1, 50);
  camera.position.set(0, 0, 8.4);
  const K = kit();
  const holder = new THREE.Group(); scene.add(holder);
  const obj = new THREE.Group(); holder.add(obj);
  (BUILD[type] || BUILD.platform)(obj, K);
  const baseRot = obj.rotation.clone();
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('#6366f1'), transparent: true, opacity: .45, depthWrite: false }));
  halo.scale.set(6.5, 6.5, 1); halo.position.z = -2; scene.add(halo);
  // orbiting motes
  const motes = [];
  const MOTE = [['#a5b4fc', '#6366f1'], ['#b4234f', '#ef4b6c'], ['#6366f1', '#a5b4fc']];
  for (let k = 0; k < 7; k++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(.07 + Math.random() * .05, 20, 20), K.glossy(MOTE[k % 3]));
    scene.add(m); motes.push({ m, r: 2.2 + Math.random() * .9, a: Math.random() * 6.28, s: .15 + Math.random() * .2, y: (Math.random() - .5) * 2.4 });
  }
  new ResizeObserver(() => { renderer.setSize(el.clientWidth, el.clientHeight); camera.aspect = el.clientWidth / el.clientHeight; camera.updateProjectionMatrix(); }).observe(el);
  let visible = true; new IntersectionObserver(([en]) => visible = en.isIntersecting).observe(el);
  const clock = new THREE.Clock();
  let intro = 0;
  (function loop() {
    requestAnimationFrame(loop);
    if (!visible) { clock.getDelta(); return; }
    const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime;
    intro = Math.min(1, intro + dt / 1.4); const e = 1 - Math.pow(1 - intro, 4);
    holder.scale.setScalar(.65 + e * .35);
    holder.position.y = Math.sin(t * .9) * .12 + (1 - e) * -.6;
    const sc = Math.min(1, scrollY / innerHeight);
    obj.rotation.x += ((baseRot.x + PTR.y * .18 + sc * .25 + Math.max(-.35, Math.min(.35, MOTION.v * .012))) - obj.rotation.x) * .05;
    obj.rotation.y += ((baseRot.y + PTR.x * .35 + (reduce ? 0 : Math.sin(t * .35) * .25) + sc * .9) - obj.rotation.y) * .05;
    const ud = obj.userData;
    if (ud.orb) ud.orb.rotation.y = t * .4;
    if (ud.ring) ud.ring.rotation.z = t * .3;
    if (ud.cube) { ud.cube.rotation.x = t * .5; ud.cube.rotation.y = t * .7; }
    if (ud.knot) { ud.knot.rotation.x = t * .35; ud.knot.rotation.y = t * .25; }
    obj.children.forEach(c => {
      if (c.userData.layer !== undefined) c.position.x = Math.sin(t * 1.2 + c.userData.layer * .8) * .06;
      if (c.userData.bar !== undefined) c.scale.x = 1 + Math.sin(t * 1.5 + c.userData.bar) * .06;
    });
    motes.forEach(m => { m.a += dt * m.s * (reduce ? 0 : 1); m.m.position.set(Math.cos(m.a) * m.r, m.y + Math.sin(t + m.a) * .2, Math.sin(m.a) * m.r * .5); });
    halo.material.opacity = .38 + Math.sin(t * 1.3) * .06;
    renderer.render(scene, camera);
  })();
}

/* ---------------------------------------------------------
   4. PARTICLE WAVE — dark sections
   --------------------------------------------------------- */
const ptVert = /* glsl */`
uniform float uTime; uniform float uScroll; uniform vec2 uMouse; uniform float uSize;
attribute float aRand; varying float vA; varying float vX;
void main(){
  vec3 p = position;
  float t = uTime * .35 + uScroll * 2.0;
  p.y += sin(p.x * .45 + t + aRand * .6) * .7 + sin(p.z * .7 - t * .8) * .35 + sin((p.x + p.z) * .25 + t * .5) * .4;
  p.y += exp(-pow(p.x - uMouse.x * 9.0, 2.0) * .05) * uMouse.y * .6;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * (.6 + aRand * .8) * (12.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
  vA = smoothstep(-18.0, -4.0, mv.z) * (.35 + aRand * .65);
  vX = position.x;
}`;
const ptFrag = /* glsl */`
uniform vec3 uA; uniform vec3 uB; varying float vA; varying float vX;
void main(){
  float d = length(gl_PointCoord - .5); if (d > .5) discard;
  float a = smoothstep(.5, .0, d) * vA;
  vec3 c = mix(uA, uB, smoothstep(-10.0, 12.0, vX));
  gl_FragColor = vec4(c, a);
}`;
export function initParticles(el) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true });
  renderer.setPixelRatio(Math.min(DPR, 1.5)); renderer.setSize(el.clientWidth, el.clientHeight);
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, el.clientWidth / el.clientHeight, .1, 60);
  camera.position.set(0, 3.2, 10); camera.lookAt(0, -.5, 0);
  const N = innerWidth < 700 ? 3500 : 7000, pos = new Float32Array(N * 3), rnd = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 30; pos[i * 3 + 1] = (Math.random() - .5) * .25; pos[i * 3 + 2] = (Math.random() - .5) * 14 - 2; rnd[i] = Math.random(); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aRand', new THREE.BufferAttribute(rnd, 1));
  const u = { uTime: { value: 0 }, uScroll: { value: 0 }, uMouse: { value: new THREE.Vector2() }, uSize: { value: el.dataset.size ? +el.dataset.size : 2.4 },
    uA: { value: new THREE.Color(el.dataset.a || '#4f46e5') }, uB: { value: new THREE.Color(el.dataset.b || '#ef4b6c') } };
  scene.add(new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: ptVert, fragmentShader: ptFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  new ResizeObserver(() => { renderer.setSize(el.clientWidth, el.clientHeight); camera.aspect = el.clientWidth / el.clientHeight; camera.updateProjectionMatrix(); }).observe(el);
  let visible = true; new IntersectionObserver(([en]) => visible = en.isIntersecting).observe(el);
  const clock = new THREE.Clock(), host = el.parentElement;
  (function loop() {
    requestAnimationFrame(loop);
    if (!visible) { clock.getDelta(); return; }
    const dt = Math.min(.05, clock.getDelta());
    if (!reduce) u.uTime.value += dt * (1 + speed() * 3);
    const r = host.getBoundingClientRect();
    u.uScroll.value += ((-r.top / innerHeight) - u.uScroll.value) * .08;
    u.uMouse.value.x += (PTR.x - u.uMouse.value.x) * .04; u.uMouse.value.y += (-PTR.y - u.uMouse.value.y) * .04;
    renderer.render(scene, camera);
  })();
}

/* ---------------------------------------------------------
   5. DOT-GRID WAVE — footer
   --------------------------------------------------------- */
const wvVert = /* glsl */`
uniform float uTime; uniform vec2 uHit; uniform float uHitT;
attribute float aRand; varying float vA; varying float vH;
void main(){
  vec3 p = position;
  float t = uTime * .6;
  float h = sin(p.x * .35 + t) * .35 + sin(p.z * .5 + t * .7) * .25;
  float d = distance(p.xz, uHit);
  h += sin(d * 2.2 - uTime * 4.0) * exp(-d * .35) * .55 * uHitT;
  p.y += h; vH = h;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = (1.6 + aRand * .8) * (14.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
  vA = smoothstep(-30.0, -8.0, mv.z) * smoothstep(14.0, 6.0, abs(p.x));
}`;
const wvFrag = /* glsl */`
varying float vA; varying float vH;
void main(){
  float d = length(gl_PointCoord - .5); if (d > .5) discard;
  vec3 c = mix(vec3(.31,.27,.9), vec3(.86,.08,.24), smoothstep(-.2, .9, vH));
  gl_FragColor = vec4(c, smoothstep(.5, .1, d) * vA * .7);
}`;
export function initWave(el) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(DPR, 1.6)); renderer.setSize(el.clientWidth, el.clientHeight);
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, el.clientWidth / el.clientHeight, .1, 80);
  camera.position.set(0, 4.2, 12); camera.lookAt(0, 0, -4);
  const CX = 110, CZ = 36, pos = [], rnd = [];
  for (let i = 0; i < CX; i++) for (let j = 0; j < CZ; j++) { pos.push((i / (CX - 1) - .5) * 30, 0, -(j / (CZ - 1)) * 22 + 4); rnd.push(Math.random()); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('aRand', new THREE.Float32BufferAttribute(rnd, 1));
  const u = { uTime: { value: 0 }, uHit: { value: new THREE.Vector2(0, -2) }, uHitT: { value: 0 } };
  scene.add(new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: wvVert, fragmentShader: wvFrag, transparent: true, depthWrite: false })));
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(), m = new THREE.Vector2();
  el.parentElement.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect(); m.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(m, camera); if (ray.ray.intersectPlane(plane, hit)) { u.uHit.value.lerp(new THREE.Vector2(hit.x, hit.z), .35); u.uHitT.value = 1; }
  });
  new ResizeObserver(() => { renderer.setSize(el.clientWidth, el.clientHeight); camera.aspect = el.clientWidth / el.clientHeight; camera.updateProjectionMatrix(); }).observe(el);
  let visible = true; new IntersectionObserver(([en]) => visible = en.isIntersecting).observe(el);
  const clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    if (!visible) { clock.getDelta(); return; }
    const dt = Math.min(.05, clock.getDelta());
    if (!reduce) u.uTime.value += dt;
    u.uHitT.value *= .985;
    renderer.render(scene, camera);
  })();
}

/* ---------------------------------------------------------
   6. PAGE TRANSITION — liquid wave with a crimson rim
   reveal(): the wave lifts off the page; cover(cb): it rises over it.
   --------------------------------------------------------- */
const trFrag = /* glsl */`
precision highp float;
uniform float uP; uniform float uMode; uniform float uTime; uniform vec2 uRes; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = .5; for (int k = 0; k < 4; k++){ v += a * n2(p); p *= 2.0; a *= .5; } return v; }
void main(){
  vec2 uv = vUv;
  float bell = sin(clamp(uP, 0.0, 1.0) * 3.14159);
  float wave = (sin(uv.x * 5.5 + uTime * 2.2) * .05 + (fbm(vec2(uv.x * 3.0, uTime * .5)) - .5) * .22) * bell;
  float b, inside;
  if (uMode > .5) { b = uP * 1.36 - .18 + wave; inside = 1.0 - smoothstep(b - .004, b + .004, uv.y); }
  else { b = 1.0 - (uP * 1.36 - .18) - wave; inside = smoothstep(b - .004, b + .004, uv.y); }
  float d = abs(uv.y - b);
  float n = fbm(uv * 3.0 + uTime * .15);
  vec3 navy = vec3(.09, .1, .21), indigo = vec3(.31, .27, .9);
  vec3 body = mix(navy, indigo * .75, smoothstep(.15, 1.1, uv.y * .7 + n * .45));
  body += vec3(.31, .27, .9) * .25 * exp(-d * 10.0);
  vec3 rim = vec3(.86, .08, .24) * exp(-d * 140.0) * 1.4 + vec3(.6, .62, 1.0) * exp(-d * 30.0) * .3;
  float a = clamp(inside + exp(-d * 140.0) * bell, 0.0, 1.0);
  gl_FragColor = vec4(body * inside + rim * bell, a);
}`;
export function initTransition() {
  const veil = document.querySelector('.veil'); if (!veil) return;
  veil.classList.add('veil-on');
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, premultipliedAlpha: false });
  renderer.setPixelRatio(Math.min(DPR, 1.25));
  const c = renderer.domElement; c.className = 'veil-gl'; veil.prepend(c);
  const scene = new THREE.Scene(), cam = new THREE.Camera();
  const u = { uP: { value: 1 }, uMode: { value: 0 }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2() } };
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, vertexShader: fullVert, fragmentShader: trFrag, transparent: true, depthTest: false })));
  const size = () => { renderer.setSize(innerWidth, innerHeight); u.uRes.value.set(innerWidth, innerHeight); };
  addEventListener('resize', size); size();
  let anim = null;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function run(mode, from, to, dur, done) {
    u.uMode.value = mode; veil.style.visibility = 'visible';
    const st = performance.now(); if (anim) cancelAnimationFrame(anim);
    (function f(now) {
      const k = Math.min(1, (now - st) / dur);
      u.uP.value = from + (to - from) * ease(k); u.uTime.value = now / 1000;
      renderer.render(scene, cam);
      if (k < 1) anim = requestAnimationFrame(f); else { anim = null; done && done(); }
    })(st);
  }
  renderer.render(scene, cam);   // first frame: page covered
  window.FXT = {
    reveal() { run(0, 1, 0, 1250, () => { veil.style.visibility = 'hidden'; }); },
    cover(cb) { run(1, 0, 1, 800, cb); },
    frame(p, mode = 1) { u.uP.value = p; u.uMode.value = mode; u.uTime.value = performance.now() / 1000; veil.style.visibility = 'visible'; renderer.render(scene, cam); }
  };
}

/* ---------------------------------------------------------
   7. AURORA — flowing mesh gradient for dark cards
   --------------------------------------------------------- */
const auroraFrag = /* glsl */`
precision highp float;
uniform float uTime; uniform vec2 uRes; uniform vec2 uMouse; uniform float uLight; uniform float uEnergy; varying vec2 vUv;
float hh(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
vec2 blob(float t, float a, float b, float c){ return vec2(.5 + .42 * sin(t * a + c), .5 + .38 * cos(t * b + c * 1.7)); }
void main(){
  vec2 uv = vUv; float ar = uRes.x / uRes.y;
  vec2 q = vec2(uv.x * ar, uv.y);
  float t = uTime * .22;
  vec3 navy = vec3(.09, .1, .21), indigo = vec3(.31, .27, .9), deep = vec3(.17, .16, .5), crimson = vec3(.86, .08, .24);
  vec3 col = navy;
  vec2 b1 = blob(t, 1.0, .8, 0.0); b1.x *= ar;
  vec2 b2 = blob(t, .7, 1.1, 2.1); b2.x *= ar;
  vec2 b3 = blob(t, .9, .6, 4.2); b3.x *= ar;
  float e = .7 + uEnergy * .6;
  col = mix(col, indigo, smoothstep(.75, 0.0, distance(q, b1)) * .75 * e);
  col = mix(col, deep, smoothstep(.9, 0.0, distance(q, b2)) * .8);
  col += crimson * smoothstep(.55, 0.0, distance(q, b3)) * (.16 + uEnergy * .14);
  vec2 m = vec2(uMouse.x * ar, uMouse.y);
  col += indigo * smoothstep(.6, 0.0, distance(q, m)) * .35 * uLight;
  col *= mix(.8, 1.0, smoothstep(1.2, .2, distance(uv, vec2(.5, .55))));
  col += (hh(uv * uRes + uTime) - .5) * .03;
  gl_FragColor = vec4(col, 1.0);
}`;
export function initAurora(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
  renderer.setPixelRatio(Math.min(DPR, 1.5));
  const scene = new THREE.Scene(), cam = new THREE.Camera();
  const u = { uTime: { value: Math.random() * 10 }, uRes: { value: new THREE.Vector2(1, 1) }, uMouse: { value: new THREE.Vector2(.7, .8) }, uLight: { value: 0 }, uEnergy: { value: 0 } };
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, vertexShader: fullVert, fragmentShader: auroraFrag, depthTest: false })));
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); u.uRes.value.set(w, h); };
  new ResizeObserver(size).observe(canvas); size();
  const host = canvas.parentElement, target = new THREE.Vector2(.7, .8); let lightT = 0;
  host.addEventListener('pointermove', e => { const r = host.getBoundingClientRect(); target.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height); lightT = 1; });
  host.addEventListener('pointerleave', () => lightT = 0);
  let visible = true; new IntersectionObserver(([en]) => visible = en.isIntersecting).observe(canvas);
  let last = performance.now();
  canvas.style.opacity = 0; canvas.style.transition = 'opacity 1.2s cubic-bezier(.22,.8,.24,1)';
  (function loop(now) {
    requestAnimationFrame(loop);
    if (!visible) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!reduce) u.uTime.value += dt;
    u.uMouse.value.lerp(target, .06); u.uLight.value += (lightT - u.uLight.value) * .05;
    const on = host.querySelectorAll('.rmod.on').length, all = host.querySelectorAll('.rmod').length || 1;
    u.uEnergy.value += (on / all - u.uEnergy.value) * .04;
    renderer.render(scene, cam);
    if (canvas.style.opacity === '0') canvas.style.opacity = 1;
  })(last);
}

function glowTex(hex) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, hex); gr.addColorStop(.35, hex + '66'); gr.addColorStop(1, hex + '00');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- boot: start each scene only when it comes near the viewport ---------- */
function lazy(sel, fn, name) {
  document.querySelectorAll(sel).forEach(el => {
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return; io.disconnect();
      try { fn(el); } catch (e) { console.warn(name, e); }
    }, { rootMargin: '300px 0px' });
    io.observe(el);
  });
}
if (hasGL()) {
  if (!reduce) { try { initTransition(); } catch (e) { console.warn('transition', e); } }
  lazy('canvas[data-silk]', initSilk, 'silk');
  lazy('[data-network]', initNetwork, 'network');
  lazy('[data-glass]', initGlassHero, 'glass');
  lazy('[data-particles]', initParticles, 'particles');
  lazy('[data-wave]', initWave, 'wave');
  lazy('canvas[data-aurora]', initAurora, 'aurora');
} else {
  document.documentElement.classList.add('no-gl');
}
