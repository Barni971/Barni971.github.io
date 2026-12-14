// Larchwood hero: real 3D snowfall (Three.js) drifting in front of the mountain photo,
// with pointer parallax on both layers. Phones and reduced motion keep the still photo.
const hero = document.querySelector('.hero');
const canvas = document.querySelector('.hero-3d');
const photo = document.querySelector('.hero-img');
const skip = !hero || !canvas ||
  matchMedia('(prefers-reduced-motion: reduce)').matches ||
  matchMedia('(max-width: 700px)').matches;

if (!skip) {
  import('https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js')
    .then(start)
    .catch(() => {});
}

function start(THREE) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'low-power' });
  } catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 200);
  camera.position.set(0, 0, 30);

  // soft round flake texture
  const dot = document.createElement('canvas');
  dot.width = dot.height = 64;
  const g = dot.getContext('2d');
  const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  rg.addColorStop(0, 'rgba(255,255,255,1)');
  rg.addColorStop(0.35, 'rgba(255,255,255,.85)');
  rg.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(dot);

  // three depth layers: far (tiny, slow, dim) → near (big, fast, bokeh)
  const layers = [
    { n: 1800, size: 0.22, speed: [0.015, 0.035], z: [-60, -20], opacity: 0.55 },
    { n: 700, size: 0.5, speed: [0.03, 0.06], z: [-20, 5], opacity: 0.8 },
    { n: 90, size: 1.6, speed: [0.06, 0.1], z: [5, 22], opacity: 0.45 }
  ];
  const field = new THREE.Group();
  scene.add(field);
  const systems = layers.map(L => {
    const pos = new Float32Array(L.n * 3), spd = new Float32Array(L.n), phase = new Float32Array(L.n);
    for (let i = 0; i < L.n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 110;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 70;
      pos[i * 3 + 2] = L.z[0] + Math.random() * (L.z[1] - L.z[0]);
      spd[i] = L.speed[0] + Math.random() * (L.speed[1] - L.speed[0]);
      phase[i] = Math.random() * Math.PI * 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({
      size: L.size, map: tex, transparent: true, depthWrite: false, opacity: L.opacity, sizeAttenuation: true
    }));
    field.add(pts);
    return { geo, pos, spd, phase, n: L.n };
  });

  let mx = 0, my = 0, tx = 0, ty = 0, visible = true, running = false;
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width - 0.5;
    ty = (e.clientY - r.top) / r.height - 0.5;
  });

  function resize() {
    const w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  const clock = new THREE.Clock();
  function frame() {
    if (!visible) { running = false; return; }
    const t = clock.getElapsedTime();
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    const gust = Math.sin(t * 0.35) * 0.5 + Math.sin(t * 0.13) * 0.5; // slow wind changes
    for (const S of systems) {
      const p = S.pos;
      for (let i = 0; i < S.n; i++) {
        p[i * 3 + 1] -= S.spd[i];
        p[i * 3] += Math.sin(t * 0.8 + S.phase[i]) * 0.01 + gust * S.spd[i] * 0.6;
        if (p[i * 3 + 1] < -36) { p[i * 3 + 1] = 36; p[i * 3] = (Math.random() - 0.5) * 110; }
        if (p[i * 3] > 56) p[i * 3] = -56; else if (p[i * 3] < -56) p[i * 3] = 56;
      }
      S.geo.attributes.position.needsUpdate = true;
    }
    field.rotation.y = mx * 0.35;
    field.rotation.x = my * 0.2;
    if (photo) {
      photo.style.setProperty('--px', (-mx * 24).toFixed(1) + 'px');
      photo.style.setProperty('--py', (-my * 16).toFixed(1) + 'px');
    }
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  function loop() { if (!running) { running = true; requestAnimationFrame(frame); } }
  new IntersectionObserver(en => { visible = en[0].isIntersecting; if (visible) loop(); }).observe(hero);
  hero.classList.add('three-on');
  loop();
}
