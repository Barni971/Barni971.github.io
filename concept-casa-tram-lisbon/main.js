(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // mobile menu
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  // year
  document.querySelectorAll('.year').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // scroll reveal, staggered per parent
  var items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var groups = new Map();
    items.forEach(function (el) {
      var p = el.parentElement, n = groups.get(p) || 0;
      el.style.setProperty('--d', (n * 90) + 'ms');
      groups.set(p, n + 1);
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  // count-up
  var counters = document.querySelectorAll('[data-count]');
  function run(el) {
    var end = parseFloat(el.dataset.count), dec = parseInt(el.dataset.decimals || '0', 10);
    var suffix = el.dataset.suffix || '', prefix = el.dataset.prefix || '', t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min((t - t0) / 1600, 1), e = 1 - Math.pow(1 - k, 3);
      el.textContent = prefix + (end * e).toFixed(dec) + suffix;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (!reduce && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { run(en.target); cio.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  // 3D tilt cards (CSS variables only)
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.tilt').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--rx', '0deg');
      });
    });
  }

  // booking demo
  var form = document.querySelector('.booking-bar');
  if (form) {
    var today = new Date(), iso = function (d) { return d.toISOString().slice(0, 10); };
    var a = form.querySelector('[name=arrival]'), d = form.querySelector('[name=departure]');
    var t1 = new Date(today.getTime() + 864e5);
    a.min = iso(today); d.min = iso(t1);
    a.addEventListener('change', function () {
      var next = new Date(new Date(a.value).getTime() + 864e5);
      d.min = iso(next);
      if (!d.value || d.value <= a.value) d.value = iso(next);
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nights = Math.round((new Date(d.value) - new Date(a.value)) / 864e5);
      var note = form.querySelector('.booking-note');
      note.textContent = nights > 0
        ? 'Concept demo: ' + nights + ' night' + (nights > 1 ? 's' : '') + ' selected. On a live Webster site this shows real availability, synced with Airbnb & Booking.com, and takes the booking with zero commission.'
        : 'Please choose a departure date after your arrival.';
    });
  }
})();
