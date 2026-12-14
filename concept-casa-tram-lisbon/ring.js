// Casa Tram hero: a 3D ring of apartment photos that turns slowly, follows the pointer
// and can be dragged. Uses CSS variables only; reduced motion shows it standing still.
(function () {
  var stage = document.querySelector('.stage');
  var ring = document.querySelector('.ring');
  if (!stage || !ring) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var ang = 0, vel = 0.12, tilt = -8, tTilt = -8, drag = false, lastX = 0, visible = true, running = false;

  window.addEventListener('pointermove', function (e) {
    if (drag) {
      var dx = e.clientX - lastX;
      lastX = e.clientX;
      ang += dx * 0.35;
      vel = dx * 0.35;
    }
    tTilt = -8 + ((e.clientY / window.innerHeight) - 0.5) * -10;
  });
  stage.addEventListener('pointerdown', function (e) { drag = true; lastX = e.clientX; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointerup', function () { drag = false; });
  stage.addEventListener('pointercancel', function () { drag = false; });

  function frame() {
    if (!visible) { running = false; return; }
    if (!drag) {
      vel += (0.12 - vel) * 0.02;
      ang += vel;
    }
    tilt += (tTilt - tilt) * 0.06;
    ring.style.setProperty('--ang', ang.toFixed(2) + 'deg');
    ring.style.setProperty('--tx', tilt.toFixed(2) + 'deg');
    requestAnimationFrame(frame);
  }
  function loop() { if (!running) { running = true; requestAnimationFrame(frame); } }
  new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) loop(); }).observe(stage);
  loop();
})();
