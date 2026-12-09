document.addEventListener("DOMContentLoaded", function () {
  var btn = document.querySelector(".menu-btn");
  var nav = document.querySelector(".nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); });
    });
  }
  var y = document.getElementById("year");
  if (y) { y.textContent = new Date().getFullYear(); }

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || reduce) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var el = e.target;
          var delay = (el.dataset.delay || 0) * 100;
          setTimeout(function () { el.classList.add("in"); }, delay);
          io.unobserve(el);
        }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  document.querySelectorAll(".count").forEach(function (el) {
    var target = parseFloat(el.dataset.to);
    var dec = (el.dataset.to.split(".")[1] || "").length;
    var fmt = function (v) { return v.toFixed(dec).replace(".", ","); };
    if (reduce || !("IntersectionObserver" in window)) { el.textContent = fmt(target); return; }
    var o = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) { return; }
      o.disconnect();
      var start = null;
      var step = function (t) {
        if (!start) { start = t; }
        var p = Math.min((t - start) / 1200, 1);
        el.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) { requestAnimationFrame(step); }
      };
      requestAnimationFrame(step);
    });
    o.observe(el);
  });
});
