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
   2. NETWORK — core + 4 module nodes with flowing data
   --------------------------------------------------------- */
export function initNetwork(el) {
  const labels = JSON.parse(el.dataset.labels || '[]');
  const W = () => el.clientWidth, H = () => el.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(DPR);
  renderer.setSize(W(), H());
  el.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, W() / H(), .1, 100);
  camera.position.set(0, 1.5, 9.8);
  camera.lookAt(0, 0, 0);

  const VIOLET = new THREE.Color('#4f1df0'), INK = new THREE.Color('#0b0b12'), LAV = new THREE.Color('#a998ff');
  const world = new THREE.Group(); scene.add(world);
  const tilt = new THREE.Group(); tilt.rotation.x = .38; world.add(tilt);

  // core
  const coreSolid = new THREE.Mesh(new THREE.IcosahedronGeometry(.78, 3), new THREE.MeshBasicMaterial({ color: INK }));
  const coreWire = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.02, 1)),
    new THREE.LineBasicMaterial({ color: VIOLET, transparent: true, opacity: .55 }));
  const coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('#6a3dff'), transparent: true, opacity: .55, depthWrite: false }));
  coreGlow.scale.set(4.6, 4.6, 1);
  tilt.add(coreGlow, coreSolid, coreWire);

  // orbit rings
  const ringMat = new THREE.LineBasicMaterial({ color: VIOLET, transparent: true, opacity: .18 });
  [2.75, 3.25].forEach((r, i) => {
    const pts = []; for (let a = 0; a <= 128; a++) { const t = a / 128 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(t) * r, 0, Math.sin(t) * r)); }
    const ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), i ? new THREE.LineDashedMaterial({ color: VIOLET, transparent: true, opacity: .2, dashSize: .12, gapSize: .12 }) : ringMat);
    ring.computeLineDistances(); tilt.add(ring);
  });

  // nodes
  const R = 2.75, nodes = [], links = [];
  labels.forEach((lb, i) => {
    const a = i / labels.length * Math.PI * 2 + .4;
    const pos = new THREE.Vector3(Math.cos(a) * R, Math.sin(i * 1.7) * .35, Math.sin(a) * R);
    const g = new THREE.Group(); g.position.copy(pos);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(.2, 32, 32), new THREE.MeshBasicMaterial({ color: VIOLET }));
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('#4f1df0'), transparent: true, opacity: .35, depthWrite: false }));
    halo.scale.set(1.5, 1.5, 1);
    const shell = new THREE.Mesh(new THREE.SphereGeometry(.34, 24, 24), new THREE.MeshBasicMaterial({ color: LAV, wireframe: true, transparent: true, opacity: .35 }));
    g.add(halo, ball, shell); tilt.add(g);
    // link to core (curved)
    const mid = pos.clone().multiplyScalar(.5).add(new THREE.Vector3(0, .55, 0));
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), mid, pos);
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(60)),
      new THREE.LineBasicMaterial({ color: VIOLET, transparent: true, opacity: .35 }));
    tilt.add(line);
    nodes.push({ g, ball, shell, halo, pos, a, i });
    links.push({ curve, line });
  });
  // links between neighbouring nodes
  nodes.forEach((n, i) => {
    const m = nodes[(i + 1) % nodes.length]; if (!m) return;
    const mid = n.pos.clone().add(m.pos).multiplyScalar(.5).multiplyScalar(1.12);
    const curve = new THREE.QuadraticBezierCurve3(n.pos, mid, m.pos);
    tilt.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(40)),
      new THREE.LineBasicMaterial({ color: LAV, transparent: true, opacity: .22 })));
  });

  // data pulses travelling along links
  const PER = 7, pulseCount = links.length * PER;
  const pulseGeo = new THREE.BufferGeometry();
  const pulsePos = new Float32Array(pulseCount * 3);
  pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3));
  const pulses = new THREE.Points(pulseGeo, new THREE.PointsMaterial({ color: VIOLET, size: .085, transparent: true, opacity: .95, depthWrite: false, sizeAttenuation: true }));
  tilt.add(pulses);
  const seeds = Array.from({ length: pulseCount }, (_, k) => ({ l: Math.floor(k / PER), o: (k % PER) / PER, dir: k % 2 ? 1 : -1, sp: .12 + Math.random() * .1 }));

  // ambient dust
  const dustGeo = new THREE.BufferGeometry(); const N = 520, dp = new Float32Array(N * 3);
  for (let k = 0; k < N; k++) { const r = 3.4 + Math.random() * 3.2, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    dp[k * 3] = r * Math.sin(ph) * Math.cos(th); dp[k * 3 + 1] = r * Math.cos(ph) * .55; dp[k * 3 + 2] = r * Math.sin(ph) * Math.sin(th); }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  world.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#7a68d8', size: .028, transparent: true, opacity: .55, depthWrite: false })));

  // HTML labels
  const tags = labels.map((lb, i) => { const s = document.createElement('span'); s.className = 'net-label'; s.textContent = lb; el.appendChild(s); return s; });
  const coreTag = document.createElement('span'); coreTag.className = 'net-label core'; coreTag.textContent = 'FLEXINEX CORE'; el.appendChild(coreTag);

  // interaction
  let active = 0, rotY = 0, velY = .0012, dragging = false, lastX = 0, autoSpin = true, hover = -1;
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(-5, -5);
  function setActive(i, emit) {
    active = i; tags.forEach((t, k) => t.classList.toggle('on', k === i));
    if (emit) el.dispatchEvent(new CustomEvent('net:select', { bubbles: true, detail: { index: i } }));
  }
  setActive(0);
  document.addEventListener('conn:select', e => setActive(e.detail.index, false));
  el.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; autoSpin = false; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointerup', e => { dragging = false; setTimeout(() => autoSpin = true, 2500);
    if (hover > -1) setActive(hover, true); });
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    mouse.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    if (dragging) { velY = (e.clientX - lastX) * .0009; lastX = e.clientX; }
  });
  el.addEventListener('pointerleave', () => mouse.set(-5, -5));

  function resize() { renderer.setSize(W(), H()); camera.aspect = W() / H(); camera.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(el);

  let visible = true; new IntersectionObserver(([en]) => visible = en.isIntersecting).observe(el);
  const v = new THREE.Vector3(), clock = new THREE.Clock();
  function loop() {
    requestAnimationFrame(loop);
    if (!visible) return;
    const t = clock.getElapsedTime();
    if (!dragging) velY += ((autoSpin && !reduce ? .0016 : 0) - velY) * .03;
    rotY += velY; world.rotation.y = rotY;
    world.rotation.x += ((mouse.y > -2 ? mouse.y * .08 : 0) - world.rotation.x) * .04;
    coreWire.rotation.y = -t * .15; coreWire.rotation.x = t * .07;
    coreGlow.material.opacity = .45 + Math.sin(t * 1.6) * .1;

    // hover test
    ray.setFromCamera(mouse, camera);
    const hits = ray.intersectObjects(nodes.map(n => n.shell));
    hover = hits.length ? nodes.findIndex(n => n.shell === hits[0].object) : -1;
    el.style.cursor = hover > -1 ? 'pointer' : '';

    nodes.forEach((n, i) => {
      const on = i === active, hv = i === hover;
      const s = n.g.scale.x + (((on ? 1.45 : 1) * (hv ? 1.15 : 1)) - n.g.scale.x) * .1;
      n.g.scale.setScalar(s);
      n.shell.rotation.y = t * .6 + i; n.shell.material.opacity = on ? .7 : .3;
      n.halo.material.opacity = on ? .6 + Math.sin(t * 3) * .1 : .25;
      n.g.position.y = n.pos.y + Math.sin(t * 1.2 + i * 1.7) * .08;
      links[i].line.material.opacity = on ? .85 : .28;
      // label
      n.g.getWorldPosition(v); v.project(camera);
      const x = (v.x * .5 + .5) * W(), y = (-v.y * .5 + .5) * H();
      tags[i].style.transform = `translate(-50%,-50%) translate(${x}px,${y - 34 * s}px)`;
      tags[i].style.zIndex = v.z < .985 ? 3 : 1;
      tags[i].style.opacity = .55 + (1 - Math.min(1, Math.max(0, (v.z - .975) * 60))) * .45;
    });
    coreSolid.getWorldPosition(v); v.project(camera);
    coreTag.style.transform = `translate(-50%,-50%) translate(${(v.x * .5 + .5) * W()}px,${(-v.y * .5 + .5) * H() + 0}px)`;

    seeds.forEach((sd, k) => {
      let u = (sd.o + t * sd.sp) % 1; if (sd.dir < 0) u = 1 - u;
      const p = links[sd.l].curve.getPoint(u);
      pulsePos[k * 3] = p.x; pulsePos[k * 3 + 1] = p.y; pulsePos[k * 3 + 2] = p.z;
    });
    pulseGeo.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
  }
  loop();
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
