(function(){
  var t=document.querySelector('.menu-toggle'),n=document.getElementById('nav');
  if(t&&n){
    t.addEventListener('click',function(){var o=n.classList.toggle('open');t.setAttribute('aria-expanded',o?'true':'false');});
    n.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){n.classList.remove('open');t.setAttribute('aria-expanded','false');});});
  }
  var y=document.getElementById('year');if(y){y.textContent=new Date().getFullYear();}
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)||reduce){els.forEach(function(e){e.classList.add('in');});}
  else{
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){
      var d=parseInt(e.target.getAttribute('data-d')||'0',10);
      setTimeout(function(){e.target.classList.add('in');},d);io.unobserve(e.target);}});},{threshold:.15});
    els.forEach(function(e){io.observe(e);});
  }
  var nums=document.querySelectorAll('[data-count]');
  function run(el){
    var end=parseFloat(el.getAttribute('data-count')),dec=parseInt(el.getAttribute('data-dec')||'0',10),t0=null;
    if(reduce){el.textContent=end.toFixed(dec).replace('.',',');return;}
    function step(ts){if(!t0)t0=ts;var p=Math.min((ts-t0)/1400,1),v=end*(1-Math.pow(1-p,3));
      el.textContent=v.toFixed(dec).replace('.',',');if(p<1)requestAnimationFrame(step);}
    requestAnimationFrame(step);
  }
  if('IntersectionObserver' in window){
    var co=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){run(e.target);co.unobserve(e.target);}});},{threshold:.5});
    nums.forEach(function(n){co.observe(n);});
  }
})();
