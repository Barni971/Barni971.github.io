// Webster wow kit: 3D hero scene (Three.js r160 from cdnjs, loaded only when the hero is on screen).
// Usage: <div class="hero3d" data-scene="stay|shapes|tech" aria-hidden="true"></div>
//        <script type="module" src="hero3d.js"></script>
// Colours come from the page's CSS variables (--c-accent, --c-dark, --c-bg, --c-bg-alt), or data-colors="#hex,#hex,#hex".
// Off: prefers-reduced-motion, no WebGL, or Save-Data. Then the hero photo / gradient simply stays.
// Elementor: HTML widget inside the hero container (decorative layer).

const THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js';

const slots = [...document.querySelectorAll('.hero3d')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = navigator.connection && navigator.connection.saveData;

function webgl() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (e) { return false; }
}

function palette(el) {
  if (el.dataset.colors) return el.dataset.colors.split(',').map(s => s.trim());
  const cs = getComputedStyle(document.documentElement);
  const v = (n, d) => (cs.getPropertyValue(n) || '').trim() || d;
  return [v('--c-accent', '#c8a26b'), v('--c-dark', '#1d2a24'), v('--c-bg', '#f5efe6'), v('--c-bg-alt', '#e9dfd0')];
}

if (slots.length && !reduce && !saveData && webgl()) {
  const io = new IntersectionObserver(async (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting || e.target.dataset.ready) continue;
      e.target.dataset.ready = '1';
      try { const THREE = await import(THREE_URL); start(THREE, e.target); }
      catch (err) { e.target.classList.add('hero3d-off'); }
    }
  }, { rootMargin: '200px' });
  slots.forEach(s => io.observe(s));
}

function start(THREE, el) {
  const [accent, dark, bg, bgAlt] = palette(el).map(c => new THREE.Color(c));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 1.2, 9);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  el.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffffff, dark, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(4, 6, 5); scene.add(key);
  const rim = new THREE.PointLight(accent, 30, 20); rim.position.set(-4, 2, -2); scene.add(rim);

  const world = new THREE.Group(); scene.add(world);
  const kind = el.dataset.scene || 'shapes';
  const tick = (kind === 'stay' ? buildStay : kind === 'tech' ? buildTech : buildShapes)(THREE, world, { accent, dark, bg, bgAlt });

  // fireflies / dust in every scene
  const n = 140, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - .5) * 12; pos[i * 3 + 1] = Math.random() * 6 - 2; pos[i * 3 + 2] = (Math.random() - .5) * 8; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: accent, size: 0.05, transparent: true, opacity: 0.8, depthWrite: false }));
  scene.add(dust);

  let tx = 0, ty = 0, rx = 0, ry = 0, visible = true, raf = 0;
  addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - .5); ty = (e.clientY / innerHeight - .5); }, { passive: true });

  function size() {
    const w = el.clientWidth || 1, h = el.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w / h < 0.9 ? 12 : 9;      // phones: step back so the model fits
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(size).observe(el); size();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) loop(); }).observe(el);

  const clock = new THREE.Clock();
  function loop() {
    if (!visible) { raf = 0; return; }
    raf = requestAnimationFrame(loop);
    const t = clock.getElapsedTime();
    rx += (ty * 0.25 - rx) * 0.05; ry += (tx * 0.6 - ry) * 0.05;
    world.rotation.x = rx; world.rotation.y = ry + t * 0.12;
    world.position.y = Math.sin(t * 0.8) * 0.12 - Math.min(scrollY / 900, 0.6);
    dust.rotation.y = t * 0.03;
    tick(t);
    renderer.render(scene, camera);
  }
  loop();
  el.classList.add('hero3d-on');
}

// A floating island with a small guest house, pool and trees: accommodation demos.
function buildStay(THREE, g, c) {
  const flat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: .75, ...extra });
  const grass = c.accent.clone().lerp(new THREE.Color('#5f8f4e'), .75);
  const island = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.4, .35, 9), flat(grass)); g.add(island);
  const rock = new THREE.Mesh(new THREE.ConeGeometry(2.4, 2.4, 9), flat(new THREE.Color('#9b8670').lerp(c.bgAlt, .25)));
  rock.position.y = -1.37; rock.rotation.x = Math.PI; g.add(rock);

  const house = new THREE.Group(); house.position.set(-.35, .17, -.2); g.add(house);
  const walls = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.1, 1.3), flat(c.bg.clone().lerp(new THREE.Color('#ffffff'), .4)));
  walls.position.y = .55; house.add(walls);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.55, .9, 4), flat(c.accent.clone().lerp(new THREE.Color('#9c4a2e'), .55)));
  roof.position.y = 1.55; roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, .78); house.add(roof);
  const glow = new THREE.MeshStandardMaterial({ color: c.accent, emissive: c.accent, emissiveIntensity: 1.4 });
  [[-.5, .62], [.5, .62]].forEach(([x, y]) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(.38, .34), glow); w.position.set(x, y, .652); house.add(w); });
  const door = new THREE.Mesh(new THREE.PlaneGeometry(.3, .55), flat(c.dark)); door.position.set(0, .28, .652); house.add(door);
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(.2, .45, .2), flat(c.dark)); chimney.position.set(.5, 1.75, 0); house.add(chimney);

  const pool = new THREE.Mesh(new THREE.BoxGeometry(1.1, .06, .6), new THREE.MeshStandardMaterial({ color: '#4fb3d9', emissive: '#1f6f8f', emissiveIntensity: .35, roughness: .1, metalness: .1 }));
  pool.position.set(1.3, .2, .9); g.add(pool);
  const tree = (x, z, s) => {
    const t = new THREE.Group(); t.position.set(x, .17, z); t.scale.setScalar(s);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, .45, 6), flat('#6b4a33')); trunk.position.y = .22; t.add(trunk);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(.42, 1.1, 7), flat(grass.clone().multiplyScalar(.75))); crown.position.y = .95; t.add(crown);
    g.add(t); return t;
  };
  const trees = [tree(1.7, -.9, 1.1), tree(-1.9, .6, .9), tree(-1.6, -1.1, 1.25)];
  const sun = new THREE.Mesh(new THREE.SphereGeometry(.28, 20, 20), new THREE.MeshBasicMaterial({ color: c.accent }));
  sun.position.set(2.4, 2.6, -2.5); g.add(sun);
  g.scale.setScalar(.95);
  return t => { trees.forEach((tr, i) => { tr.rotation.z = Math.sin(t * 1.2 + i) * .03; }); glow.emissiveIntensity = 1.2 + Math.sin(t * 2) * .25; };
}

// Glossy floating shapes in the brand colours: beauty, jewellery, restaurants, anything premium.
function buildShapes(THREE, g, c) {
  const mat = (col, rough = .18) => new THREE.MeshPhysicalMaterial({ color: col, roughness: rough, metalness: .15, clearcoat: 1, clearcoatRoughness: .15 });
  const items = [
    [new THREE.TorusKnotGeometry(.75, .26, 160, 24), mat(c.accent), [0, .2, 0], 1],
    [new THREE.IcosahedronGeometry(.55, 0), mat(c.dark, .35), [-2.3, 1, -.8], .9],
    [new THREE.SphereGeometry(.45, 48, 48), mat(c.bgAlt), [2.2, -.7, .3], 1],
    [new THREE.TorusGeometry(.5, .16, 24, 64), mat(c.accent.clone().lerp(c.bg, .45)), [1.9, 1.4, -1.2], .9],
    [new THREE.CapsuleGeometry(.22, .6, 8, 20), mat(c.dark.clone().lerp(c.accent, .35)), [-1.8, -1.1, .6], 1]
  ].map(([geo, m, p, s]) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.scale.setScalar(s); o.userData.y = p[1]; g.add(o); return o; });
  return t => items.forEach((o, i) => { o.rotation.x = t * (.2 + i * .05); o.rotation.y = t * (.25 + i * .04); o.position.y = o.userData.y + Math.sin(t * .9 + i * 1.3) * .15; });
}

// A turning gear, a wireframe core and a floor grid: car repair, electricians, plumbers, workshops.
function buildTech(THREE, g, c) {
  const metal = new THREE.MeshStandardMaterial({ color: c.bgAlt.clone().lerp(new THREE.Color('#9aa3ad'), .6), metalness: .85, roughness: .3, flatShading: true });
  const gear = new THREE.Group(); g.add(gear);
  gear.add(new THREE.Mesh(new THREE.TorusGeometry(1.25, .32, 12, 48), metal));
  for (let i = 0; i < 14; i++) {
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(.34, .42, .5), metal);
    const a = i / 14 * Math.PI * 2; tooth.position.set(Math.cos(a) * 1.68, Math.sin(a) * 1.68, 0); tooth.rotation.z = a; gear.add(tooth);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .7, 6), new THREE.MeshStandardMaterial({ color: c.accent, metalness: .5, roughness: .35 }));
  hub.rotation.x = Math.PI / 2; gear.add(hub);
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 1), new THREE.MeshBasicMaterial({ color: c.accent, wireframe: true, transparent: true, opacity: .18 }));
  g.add(core);
  const grid = new THREE.GridHelper(16, 32, c.accent, c.accent); grid.position.y = -2.4;
  grid.material.transparent = true; grid.material.opacity = .22; g.add(grid);
  return t => { gear.rotation.z = -t * .5; core.rotation.y = t * .1; core.rotation.x = t * .07; };
}
