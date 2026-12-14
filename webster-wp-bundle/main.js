// Webster site: mobile menu, header shadow, year, scroll reveal, tilt, 3D hero stage,
// savings calculator and contact form demo. Layout never depends on this file.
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
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); });
    });
  }

  // header shadow after scrolling
  var header = document.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // year
  document.querySelectorAll('.year').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // scroll reveal, staggered per parent
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var sib = Array.prototype.filter.call(e.target.parentNode.children, function (c) { return c.classList.contains('reveal'); });
        e.target.style.setProperty('--d', (Math.max(0, sib.indexOf(e.target)) * 90) + 'ms');
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // 3D tilt on portfolio frames
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.tilt').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (y * -6).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--ry', '0deg');
        el.style.setProperty('--rx', '0deg');
      });
    });
  }

  // hero: 3D device stack follows the pointer, notification toasts pop in
  var stack = document.querySelector('.stack');
  if (stack && !reduce) {
    window.addEventListener('pointermove', function (e) {
      var x = e.clientX / window.innerWidth - 0.5;
      var y = e.clientY / window.innerHeight - 0.5;
      stack.style.setProperty('--mx', (x * 14).toFixed(2) + 'deg');
      stack.style.setProperty('--my', (y * -8).toFixed(2) + 'deg');
    });
  }
  var toasts = document.querySelectorAll('.toast');
  toasts.forEach(function (t, i) { setTimeout(function () { t.classList.add('show'); }, reduce ? 0 : 900 + i * 700); });

  // savings calculator
  var calc = document.querySelector('.calc');
  if (calc) {
    var f = function (id) { return document.getElementById(id); };
    var eur = function (n) { return '€' + Math.round(n).toLocaleString('en-US'); };
    var inputs = ['c-rooms', 'c-rate', 'c-occ', 'c-ota', 'c-com'].map(f);
    var update = function () {
      var rooms = +f('c-rooms').value, rate = +f('c-rate').value, occ = +f('c-occ').value / 100,
          ota = +f('c-ota').value / 100, com = +f('c-com').value / 100;
      var revenue = rooms * rate * 365 * occ;
      var paid = revenue * ota * com;
      var save = paid * 0.25;
      f('o-rooms').textContent = rooms;
      f('o-rate').textContent = eur(rate);
      f('o-occ').textContent = Math.round(occ * 100) + '%';
      f('o-ota').textContent = Math.round(ota * 100) + '%';
      f('o-com').textContent = Math.round(com * 100) + '%';
      f('r-paid').textContent = eur(paid);
      f('r-save').textContent = eur(save) + ' / year';
      var price = rooms <= 5 ? 690 : rooms <= 20 ? 1190 : 1990;
      var plan = rooms <= 5 ? 'Guesthouse' : rooms <= 20 ? 'Boutique' : 'Hotel';
      var weeks = save > 0 ? price / (save / 52) : Infinity;
      f('r-payback').textContent = !isFinite(weeks) || weeks > 104
        ? 'Even small properties win back guests who book again and again.'
        : 'A ' + plan + ' website pays for itself in about ' + (weeks < 1.5 ? '1 week' : Math.round(weeks) + ' weeks') + '.';
      inputs.forEach(function (inp) {
        var p = (inp.value - inp.min) / (inp.max - inp.min) * 100;
        inp.style.setProperty('--fill', p.toFixed(1) + '%');
      });
    };
    inputs.forEach(function (inp) { inp.addEventListener('input', update); });
    update();
  }

  // contact form: sends through WordPress when available, otherwise opens the email app
  var form = document.querySelector('.contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('.form-status');
      var btn = form.querySelector('button[type=submit]');
      var d = new FormData(form);
      if (window.WEBSTER_AJAX) {
        d.append('action', 'webster_enquiry');
        btn.disabled = true;
        status.textContent = 'Sending\u2026';
        fetch(window.WEBSTER_AJAX, { method: 'POST', body: d, credentials: 'same-origin' })
          .then(function (r) { return r.json(); })
          .then(function (r) {
            if (r && r.success) { status.textContent = 'Thank you! We\u2019ll reply within one working day.'; form.reset(); }
            else { status.textContent = 'Something went wrong. Please email hello@websterwebsite.com.'; }
          })
          .catch(function () { status.textContent = 'Something went wrong. Please email hello@websterwebsite.com.'; })
          .finally(function () { btn.disabled = false; });
        return;
      }
      var body = 'Name: ' + d.get('name') + '\nProperty: ' + d.get('property') + '\nWebsite / listing: ' + d.get('listing') +
        '\nRooms or units: ' + d.get('units') + '\n\n' + d.get('message');
      window.location.href = 'mailto:hello@websterwebsite.com?subject=' + encodeURIComponent('Website for ' + (d.get('property') || 'my property')) +
        '&body=' + encodeURIComponent(body);
      status.textContent = 'Thanks! Your email app should open now.';
    });
  }
})();
