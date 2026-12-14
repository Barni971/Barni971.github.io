// Lunavera hero: the photo rendered in WebGL with a slow water ripple that follows the pointer.
// Falls back to the plain <img> (with Ken Burns) on phones, reduced motion or no WebGL.
(function () {
  var hero = document.querySelector('.hero');
  var canvas = document.querySelector('.hero-gl');
  var src = document.querySelector('.hero-img');
  if (!hero || !canvas || !src) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(max-width: 700px)').matches) return;
  var gl = canvas.getContext('webgl', { alpha: false, antialias: false });
  if (!gl) return;

  var vs = 'attribute vec2 p; varying vec2 uv; void main(){ uv = p * 0.5 + 0.5; uv.y = 1.0 - uv.y; gl_Position = vec4(p, 0.0, 1.0); }';
  var fs = [
    'precision mediump float;',
    'varying vec2 uv; uniform sampler2D img; uniform float t; uniform vec2 m; uniform vec2 res; uniform vec2 isz;',
    'void main(){',
    '  vec2 s = res / isz; float k = max(s.x, s.y); vec2 sz = isz * k; vec2 off = (sz - res) * 0.5;',
    '  vec2 q = (uv * res + off) / sz;',
    '  q = (q - 0.5) / (1.06 + 0.02 * sin(t * 0.05)) + 0.5 + (m - 0.5) * 0.015;',
    '  float sea = smoothstep(0.35, 0.75, q.y);',
    '  float w = sin(q.y * 38.0 - t * 1.4) * 0.0022 + sin(q.x * 22.0 + t * 0.9) * 0.0016;',
    '  float d = distance(uv, m); float ring = sin(d * 60.0 - t * 4.0) * exp(-d * 9.0) * 0.004;',
    '  q += vec2(w * sea + ring, w * 0.6 * sea + ring);',
    '  vec3 c = texture2D(img, q).rgb;',
    '  c += vec3(0.04, 0.03, 0.0) * (1.0 - uv.y);',
    '  gl_FragColor = vec4(c, 1.0);',
    '}'
  ].join('\n');

  function sh(type, code) { var s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); return s; }
  var prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  var u = {};
  ['t', 'm', 'res', 'isz', 'img'].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });
  var mouse = [0.5, 0.5], target = [0.5, 0.5], visible = true, running = false, start = performance.now();

  var img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = function () {
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.uniform2f(u.isz, img.naturalWidth, img.naturalHeight);
    gl.uniform1i(u.img, 0);
    resize();
    hero.classList.add('gl-on');
    loop();
  };
  img.src = src.currentSrc || src.src;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = hero.clientWidth * dpr;
    canvas.height = hero.clientHeight * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.res, canvas.width, canvas.height);
  }
  window.addEventListener('resize', resize);
  hero.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect();
    target = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  });
  new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) loop(); }).observe(hero);
  function loop() { if (!running && hero.classList.contains('gl-on')) { running = true; requestAnimationFrame(frame); } }

  function frame(now) {
    if (!visible) { running = false; return; }
    mouse[0] += (target[0] - mouse[0]) * 0.05;
    mouse[1] += (target[1] - mouse[1]) * 0.05;
    gl.uniform1f(u.t, (now - start) / 1000);
    gl.uniform2f(u.m, mouse[0], mouse[1]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(frame);
  }
})();
