/* =========================================================
   FlexiNex — three.js scenes
   1. Silk: full-screen shader of flowing satin ribbons (hero, page heroes, CTA)
   2. Network: interactive 3D "connected platform" (home)
   Loaded as an ES module. If WebGL is unavailable, the CSS
   gradient backgrounds stay and nothing breaks.
   ========================================================= */
import * as THREE from '../vendor/three.module.min.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    col = mix(vec3(.012, .01, .03), vec3(.2, .06, .78), pow(g, 1.4));
    col += vec3(.1, .03, .35) * smoothstep(.9, 0.0, length(q * 1.6)) * .5;
  }

  float s = uShift;
  col += ribbon(p, -1.05 + s * .2, .62, .22, 1.35, .34, .42, 1.3 + s, 1.0);
  col += ribbon(p, -1.35 + s * .1, .34, .18, 1.05, .27, .5, 4.7 + s * 2.0, .85);
  col += ribbon(p, .55 - s * .3, -.18, .14, 1.9, .22, .22, 8.1 + s, .55);

  // vignette + grain
  float vig = smoothstep(1.9, .4, length(p * vec2(.6, .9)));
  col *= mix(.55, 1.0, vig);
  col += (hash(uv * uRes + uTime) - .5) * .025;
  gl_FragColor = vec4(col, 1.0);
}`;
const fullVert = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const PALETTES = {
  violet: ['#3a14d0', '#9d8bff', '#f2b69a'],
  indigo: ['#2b2fd8', '#8fa7ff', '#f5c7b0'],
  plum:   ['#5a16c9', '#c39bff', '#ffb59a'],
  teal:   ['#2a2fc0', '#7fd6e6', '#f2c5a5'],
  aurora: ['#3b18d4', '#b1a1ff', '#9fe1d4']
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
    uShift: { value: parseFloat(canvas.dataset.shift || '0') }, uBg: { value: 1 }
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
  host.addEventListener('pointermove', e => {
    const r = host.getBoundingClientRect();
    target.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
  });

  let visible = true, last = performance.now();
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(canvas);
  canvas.style.opacity = 0; canvas.style.transition = 'opacity 1.4s cubic-bezier(.22,.8,.24,1)';
  function loop(now) {
    requestAnimationFrame(loop);
    if (!visible) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!reduce) uniforms.uTime.value += dt;
    uniforms.uMouse.value.lerp(target, .04);
    renderer.render(scene, cam);
    if (canvas.style.opacity === '0') canvas.style.opacity = 1;
  }
  requestAnimationFrame(loop);
}

/* ---------------------------------------------------------
   2. NETWORK — "one shared database" story
   Four modules sit around a glowing core (the shared database).
   Real business events travel module → core → module as glowing
   packets with a caption; the target pulses on arrival and the
   event is logged in a live feed. Selecting a module focuses its flows.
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
  [2, 0, 'Order dispatched from stock'],
  [3, 1, 'Asset returned on exit'],
  [0, 2, 'Payment received → account updated']
];

const flowVert = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const flowFrag = /* glsl */`
uniform float uTime; uniform float uOn; uniform vec3 uCol; varying vec2 vUv;
void main(){
  float f = fract(vUv.x * 4.0 - uTime * .55);
  float dash = smoothstep(0.0, .08, f) * smoothstep(.45, .1, f);
  float base = mix(.14, .32, uOn);
  float a = base + dash * mix(.18, .75, uOn);
  gl_FragColor = vec4(uCol, a);
}`;
const coreVert = /* glsl */`varying vec3 vN; varying vec3 vV;
void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const coreFrag = /* glsl */`uniform float uTime; uniform float uPulse; varying vec3 vN; varying vec3 vV;
void main(){
  float fr = pow(1.0 - max(dot(vN, vV), 0.0), 2.2);
  vec3 deep = vec3(.04,.03,.09);
  vec3 rim = mix(vec3(.31,.11,.94), vec3(.75,.68,1.0), fr);
  vec3 c = deep + rim * fr * (1.2 + uPulse * 1.6) + vec3(.2,.08,.7) * (.15 + .1 * sin(uTime * 2.0)) * (1.0 - fr);
  gl_FragColor = vec4(c, 1.0);
}`;

export function initNetwork(el) {
  const names = JSON.parse(el.dataset.labels || '[]');
  const W = () => el.clientWidth, H = () => el.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(DPR); renderer.setSize(W(), H());
  el.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, W() / H(), .1, 100);
  const VIOLET = new THREE.Color('#4f1df0'), LAV = new THREE.Color('#a998ff');

  const world = new THREE.Group(); scene.add(world);

  /* --- floor: concentric rings + soft disc gives depth --- */
  const floor = new THREE.Group(); floor.position.y = -.9; world.add(floor);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(5.2, 96), new THREE.MeshBasicMaterial({ map: glowTex('#c9bfff'), transparent: true, opacity: .55, depthWrite: false }));
  disc.rotation.x = -Math.PI / 2; floor.add(disc);
  [1.1, 2.2, 3.3, 4.4].forEach((r, i) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(r - .008, r + .008, 128), new THREE.MeshBasicMaterial({ color: VIOLET, transparent: true, opacity: .16 - i * .025, side: THREE.DoubleSide, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; floor.add(m);
  });
  // radial spokes
  for (let k = 0; k < 24; k++) {
    const a = k / 24 * Math.PI * 2;
    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(Math.cos(a) * 1.1, 0, Math.sin(a) * 1.1), new THREE.Vector3(Math.cos(a) * 4.4, 0, Math.sin(a) * 4.4)]);
    floor.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: VIOLET, transparent: true, opacity: .06 })));
  }

  /* --- core: the shared database --- */
  const coreU = { uTime: { value: 0 }, uPulse: { value: 0 } };
  const core = new THREE.Mesh(new THREE.SphereGeometry(.62, 64, 64), new THREE.ShaderMaterial({ uniforms: coreU, vertexShader: coreVert, fragmentShader: coreFrag }));
  const coreWire = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(.86, 1)), new THREE.LineBasicMaterial({ color: VIOLET, transparent: true, opacity: .35 }));
  const coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('#6a3dff'), transparent: true, opacity: .5, depthWrite: false }));
  coreGlow.scale.set(3.4, 3.4, 1);
  // stacked "database" discs orbiting the core
  const dbRings = [-.28, 0, .28].map((y, i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1.02, .012, 8, 96), new THREE.MeshBasicMaterial({ color: LAV, transparent: true, opacity: .6 }));
    m.rotation.x = Math.PI / 2; m.position.y = y; world.add(m); return m;
  });
  const coreBeam = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .9, 8), new THREE.MeshBasicMaterial({ color: VIOLET, transparent: true, opacity: .4 }));
  coreBeam.position.y = -.45;
  world.add(coreGlow, core, coreWire, coreBeam);

  /* --- module nodes --- */
  const R = 3.05;
  const ANG = [-Math.PI / 2, Math.PI, 0, Math.PI / 2]; // ERP back, HRMS left, CRM right, Assets front
  const nodes = names.map((nm, i) => {
    const a = ANG[i % 4];
    const pos = new THREE.Vector3(Math.cos(a) * R, 0, Math.sin(a) * R);
    const g = new THREE.Group(); g.position.copy(pos); world.add(g);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('#4f1df0'), transparent: true, opacity: .3, depthWrite: false })); halo.scale.set(1.6, 1.6, 1);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(.24, 48, 48), new THREE.MeshBasicMaterial({ color: VIOLET }));
    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(.4, 1), new THREE.MeshBasicMaterial({ color: LAV, wireframe: true, transparent: true, opacity: .4 }));
    // pillar + floor marker
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .9, 6), new THREE.MeshBasicMaterial({ color: VIOLET, transparent: true, opacity: .35 })); pillar.position.y = -.45;
    const mark = new THREE.Mesh(new THREE.RingGeometry(.3, .34, 48), new THREE.MeshBasicMaterial({ color: VIOLET, transparent: true, opacity: .5, side: THREE.DoubleSide, depthWrite: false }));
    mark.rotation.x = -Math.PI / 2; mark.position.y = -.9;
    g.add(halo, ball, shell, pillar, mark);
    // flowing link to core (tube with moving dashes)
    const mid = pos.clone().multiplyScalar(.5); mid.y = .55;
    const curve = new THREE.QuadraticBezierCurve3(pos.clone(), mid, new THREE.Vector3(0, 0, 0));
    const u = { uTime: { value: 0 }, uOn: { value: 0 }, uCol: { value: VIOLET.clone() } };
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, .028, 8, false),
      new THREE.ShaderMaterial({ uniforms: u, vertexShader: flowVert, fragmentShader: flowFrag, transparent: true, depthWrite: false }));
    world.add(tube);
    return { i, g, ball, shell, halo, mark, pos, curve, u, pulse: 0 };
  });

  /* --- packets: travel source → core → target --- */
  const packets = [];
  const pkLayer = document.createElement('div'); pkLayer.className = 'net-pk-layer'; el.appendChild(pkLayer);
  function spawn(f) {
    const [from, to, cap] = f; const A = nodes[from], B = nodes[to]; if (!A || !B) return;
    const pts = [...A.curve.getPoints(24), ...B.curve.getPoints(24).reverse().slice(1)];
    const path = new THREE.CatmullRomCurve3(pts);
    const head = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('#ffffff'), color: '#d9d1ff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    head.scale.set(.55, .55, 1); world.add(head);
    const trail = Array.from({ length: 7 }, (_, k) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('#7b5cff'), transparent: true, opacity: .5 - k * .06, depthWrite: false })); s.scale.setScalar(.36 - k * .035); world.add(s); return s; });
    const chip = document.createElement('span'); chip.className = 'net-pkt'; chip.textContent = cap; pkLayer.appendChild(chip);
    packets.push({ path, head, trail, chip, t: 0, from, to, cap, hitCore: false });
    A.pulse = 1;
  }

  /* --- live feed --- */
  const feed = document.createElement('div'); feed.className = 'net-feed';
  feed.innerHTML = '<div class="nf-h"><i></i>Live sync · shared database</div><ul></ul>';
  el.appendChild(feed);
  const feedList = feed.querySelector('ul');
  function log(p) {
    const li = document.createElement('li');
    const t = new Date();
    li.innerHTML = `<b></b><span></span><em></em>`;
    li.querySelector('b').textContent = `${names[p.from]} → ${names[p.to]}`;
    li.querySelector('span').textContent = p.cap;
    li.querySelector('em').textContent = t.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    feedList.prepend(li);
    while (feedList.children.length > 2) feedList.lastChild.remove();
  }

  /* --- ripples on the floor when data hits the core --- */
  const ripples = [];
  function ripple(x = 0, z = 0, strong = 1) {
    const m = new THREE.Mesh(new THREE.RingGeometry(.96, 1, 96), new THREE.MeshBasicMaterial({ color: VIOLET, transparent: true, opacity: .5 * strong, side: THREE.DoubleSide, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, -.88, z); world.add(m); ripples.push({ m, t: 0, strong });
  }

  /* --- labels --- */
  const tags = names.map(nm => { const s = document.createElement('span'); s.className = 'net-label'; s.textContent = nm; el.appendChild(s); return s; });
  const coreTag = document.createElement('span'); coreTag.className = 'net-label core'; coreTag.innerHTML = '<b>Shared database</b>'; el.appendChild(coreTag);

  /* --- interaction --- */
  let active = 0, hover = -1, dragging = false, lastX = 0, yaw = 0, yawVel = 0, userYaw = 0, idle = 0;
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(-5, -5);
  function setActive(i, emit) {
    active = i; tags.forEach((t, k) => t.classList.toggle('on', k === i));
    if (emit) el.dispatchEvent(new CustomEvent('net:select', { bubbles: true, detail: { index: i } }));
    // fire one of this module's flows straight away
    const mine = FLOWS.filter(f => f[0] === i || f[1] === i);
    if (mine.length) spawn(mine[Math.floor(Math.random() * mine.length)]);
  }
  document.addEventListener('conn:select', e => setActive(e.detail.index, false));
  el.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointerup', () => { dragging = false; idle = 0; if (hover > -1) setActive(hover, true); });
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    mouse.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    if (dragging) { yawVel = (e.clientX - lastX) * .006; userYaw += yawVel; lastX = e.clientX; }
  });
  el.addEventListener('pointerleave', () => mouse.set(-5, -5));

  function frame() {
    const aspect = W() / H(); camera.aspect = aspect;
    // keep the whole ring in view whatever the box shape
    const dist = (W() < 520 ? 12.4 : 12.9) / Math.min(1, aspect * 1.08);
    camera.position.set(0, dist * .6, dist * .8); camera.lookAt(0, W() < 520 ? -1.5 : -.2, 0);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(() => { renderer.setSize(W(), H()); frame(); }).observe(el); frame();

  let visible = true; new IntersectionObserver(([en]) => visible = en.isIntersecting).observe(el);
  const clock = new THREE.Clock(), v = new THREE.Vector3();
  let nextSpawn = .8, fi = 0;
  const place = (el2, x, y) => { el2.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px)`; };

  function loop() {
    requestAnimationFrame(loop);
    if (!visible) { clock.getDelta(); return; }
    const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime;
    idle += dt;
    // gentle sway, plus user drag with inertia
    if (!dragging) { yawVel *= .94; userYaw += yawVel; }
    const sway = reduce ? 0 : Math.sin(t * .18) * .22;
    yaw += ((userYaw + sway) - yaw) * .08;
    world.rotation.y = yaw;
    world.rotation.x += ((mouse.y > -2 ? -mouse.y * .05 : 0) - world.rotation.x) * .05;

    coreU.uTime.value = t; coreU.uPulse.value *= .93;
    coreWire.rotation.y = t * .2; coreWire.rotation.z = t * .08;
    coreGlow.material.opacity = .42 + coreU.uPulse.value * .4 + Math.sin(t * 1.5) * .05;
    dbRings.forEach((m, k) => { m.rotation.z = t * (.3 + k * .15) * (k % 2 ? -1 : 1); m.scale.setScalar(1 + Math.sin(t * 1.4 + k) * .02 + coreU.uPulse.value * .08); });

    // auto events
    if (!reduce) { nextSpawn -= dt; if (nextSpawn <= 0) {
      const pref = FLOWS.filter(f => f[0] === active || f[1] === active);
      const pool = Math.random() < .6 && pref.length ? pref : FLOWS;
      spawn(pool[(fi++) % pool.length]); nextSpawn = 1.5 + Math.random() * .6;
    } }
    if (!reduce && idle > 9) { idle = 0; setActive((active + 1) % nodes.length, true); }

    // hover
    ray.setFromCamera(mouse, camera);
    const hits = ray.intersectObjects(nodes.map(n => n.shell));
    hover = hits.length ? nodes.findIndex(n => n.shell === hits[0].object) : -1;
    el.style.cursor = dragging ? 'grabbing' : hover > -1 ? 'pointer' : 'grab';

    // nodes
    nodes.forEach((n, i) => {
      const on = i === active, hv = i === hover;
      n.pulse *= .92;
      const s = n.g.scale.x + (((on ? 1.3 : 1) + (hv ? .12 : 0) + n.pulse * .35) - n.g.scale.x) * .12;
      n.g.scale.setScalar(s);
      n.g.position.y = Math.sin(t * 1.1 + i * 1.6) * .08;
      n.shell.rotation.y = t * .5 + i; n.shell.rotation.x = t * .3;
      n.shell.material.opacity = on ? .75 : .35;
      n.halo.material.opacity = (on ? .55 : .22) + n.pulse * .5;
      n.ball.material.color.copy(VIOLET).lerp(LAV, n.pulse * .7);
      n.u.uTime.value = t; n.u.uOn.value += ((on ? 1 : 0) - n.u.uOn.value) * .08;
      n.mark.scale.setScalar(1 + n.pulse * .8);
      // label under node
      n.ball.getWorldPosition(v); v.project(camera);
      const x = (v.x * .5 + .5) * W(), y = (-v.y * .5 + .5) * H();
      place(tags[i], Math.min(W() - 70, Math.max(70, x)), y + 44 * s);
      tags[i].style.zIndex = 4;
    });
    core.getWorldPosition(v); v.project(camera);
    place(coreTag, (v.x * .5 + .5) * W(), (-v.y * .5 + .5) * H() + 74);

    // packets
    for (let k = packets.length - 1; k >= 0; k--) {
      const p = packets[k]; p.t += dt / 2.3;
      const u = Math.min(1, p.t), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      p.path.getPoint(e, p.head.position);
      p.trail.forEach((s, j) => p.path.getPoint(Math.max(0, e - (j + 1) * .018), s.position));
      if (!p.hitCore && e > .5) { p.hitCore = true; coreU.uPulse.value = 1; ripple(); }
      p.head.getWorldPosition(v); v.project(camera);
      place(p.chip, (v.x * .5 + .5) * W(), (-v.y * .5 + .5) * H() - 26);
      p.chip.style.opacity = u < .08 ? u / .08 : u > .9 ? (1 - u) / .1 : 1;
      if (u >= 1) {
        nodes[p.to].pulse = 1; ripple(nodes[p.to].pos.x, nodes[p.to].pos.z, .7); log(p);
        world.remove(p.head); p.trail.forEach(s => world.remove(s)); p.chip.remove(); packets.splice(k, 1);
      }
    }
    // ripples
    for (let k = ripples.length - 1; k >= 0; k--) {
      const r = ripples[k]; r.t += dt * .7;
      r.m.scale.setScalar(r.strong < 1 ? .35 + r.t * 1.4 : 1 + r.t * 3.4);
      r.m.material.opacity = Math.max(0, (1 - r.t) * .45 * r.strong);
      if (r.t >= 1) { world.remove(r.m); ripples.splice(k, 1); }
    }
    renderer.render(scene, camera);
  }
  setActive(0); loop();
}

function glowTex(hex) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, hex); gr.addColorStop(.35, hex + '66'); gr.addColorStop(1, hex + '00');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- boot ---------- */
if (hasGL()) {
  document.querySelectorAll('canvas[data-silk]').forEach(c => { try { initSilk(c); } catch (e) { console.warn('silk', e); } });
  document.querySelectorAll('[data-network]').forEach(el => { try { initNetwork(el); } catch (e) { console.warn('network', e); } });
} else {
  document.documentElement.classList.add('no-gl');
}
