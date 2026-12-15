(function () {
  var btn = document.querySelector('.menu-btn'), nav = document.querySelector('.nav');
  if (btn && nav) {
    btn.addEventListener('click', function () { nav.classList.toggle('open'); btn.setAttribute('aria-expanded', nav.classList.contains('open')); });
    nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); }); });
  }
  var y = document.getElementById('year'); if (y) { y.textContent = new Date().getFullYear(); }
})();
