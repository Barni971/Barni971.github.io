// Webster wow kit: motion layer. Never changes layout; it only sets classes and CSS variables.
// Hooks (all optional):  .reveal  (fade/slide in; stagger with data-delay="120")
//   [data-count="4,9"]   count up to a REAL number when it scrolls in (keeps decimal comma and suffix text)
//   [data-tilt]          3D tilt + glare on pointer move (cards, photos)
//   [data-magnetic]      button that leans toward the pointer
//   [data-depth="0.15"]  parallax layer that drifts on scroll
//   .wow-progress        thin reading-progress bar;  header.site-header gets .scrolled after 40px
// Elementor equivalents: Motion Effects (scroll/mouse), entrance animations, Counter widget.
(function () {
  var d = document, root = d.documentElement;
  root.classList.add('js');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // reveal
  var rev = [].slice.call(d.querySelectorAll('.reveal'));
  if (reduce || !('IntersectionObserver' in window)) { rev.forEach(function (e) { e.classList.add('in'); }); }
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = [].slice.call(el.parentNode.children).filter(function (x) { return x.classList.contains('reveal'); });
        el.style.setProperty('--delay', (el.dataset.delay || sib.indexOf(el) * 90) + 'ms');
        el.classList.add('in'); io.unobserve(el);
      });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    rev.forEach(function (e) { io.observe(e); });
  }

  // count-up
  var nums = [].slice.call(d.querySelectorAll('[data-count]'));
  function run(el) {
    var raw = el.dataset.count, dec = (raw.split(/[.,]/)[1] || '').length, target = parseFloat(raw.replace(',', '.'));
    var suffix = el.dataset.suffix || '', t0 = performance.now(), dur = 1400;
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur), v = target * (1 - Math.pow(1 - p, 3));
      el.textContent = v.toFixed(dec).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + suffix;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  if (reduce || !('IntersectionObserver' in window)) nums.forEach(function (el) { el.textContent = el.dataset.count + (el.dataset.suffix || ''); });
  else {
    var nio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { run(e.target); nio.unobserve(e.target); } }); }, { threshold: .6 });
    nums.forEach(function (el) { nio.observe(el); });
  }

  if (reduce) return;
  var fine = matchMedia('(pointer: fine)').matches;

  // 3D tilt with glare
  if (fine) [].slice.call(d.querySelectorAll('[data-tilt]')).forEach(function (el) {
    var max = parseFloat(el.dataset.tilt) || 8;
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ry', ((x - .5) * max * 2).toFixed(2) + 'deg');
      el.style.setProperty('--rx', ((.5 - y) * max * 2).toFixed(2) + 'deg');
      el.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      el.classList.add('tilting');
    });
    el.addEventListener('pointerleave', function () {
      el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); el.classList.remove('tilting');
    });
  });

  // magnetic buttons
  if (fine) [].slice.call(d.querySelectorAll('[data-magnetic]')).forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--tx', ((e.clientX - r.left - r.width / 2) * .25).toFixed(1) + 'px');
      el.style.setProperty('--ty', ((e.clientY - r.top - r.height / 2) * .35).toFixed(1) + 'px');
    });
    el.addEventListener('pointerleave', function () { el.style.setProperty('--tx', '0px'); el.style.setProperty('--ty', '0px'); });
  });

  // parallax, progress bar, header state
  var layers = [].slice.call(d.querySelectorAll('[data-depth]')), bar = d.querySelector('.wow-progress'),
      head = d.querySelector('.site-header'), ticking = false;
  function onScroll() {
    var y = scrollY, h = root.scrollHeight - innerHeight;
    layers.forEach(function (el) { el.style.setProperty('--py', (y * parseFloat(el.dataset.depth)).toFixed(1) + 'px'); });
    if (bar) bar.style.setProperty('--p', h > 0 ? (y / h).toFixed(4) : 0);
    if (head) head.classList.toggle('scrolled', y > 40);
    ticking = false;
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
})();
