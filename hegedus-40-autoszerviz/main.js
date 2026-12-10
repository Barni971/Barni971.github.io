(function(){
  var t=document.querySelector('.menu-toggle'),n=document.querySelector('.nav');
  if(t&&n){t.addEventListener('click',function(){var o=n.classList.toggle('open');t.setAttribute('aria-expanded',o?'true':'false');});
    n.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){n.classList.remove('open');t.setAttribute('aria-expanded','false');});});}
  var y=document.getElementById('year');if(y)y.textContent=new Date().getFullYear();
  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in');});return;}
  var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){
    var d=parseInt(e.target.getAttribute('data-delay')||'0',10);
    setTimeout(function(){e.target.classList.add('in');},d);
    var c=e.target.querySelectorAll('[data-count]');c.forEach(countUp);
    io.unobserve(e.target);}});},{threshold:.15});
  els.forEach(function(e){io.observe(e);});
  function countUp(el){
    var end=parseFloat(el.getAttribute('data-count')),dec=(el.getAttribute('data-count').split('.')[1]||'').length,s=null;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){return;}
    function step(ts){if(!s)s=ts;var p=Math.min((ts-s)/1200,1);el.textContent=(end*p).toFixed(dec).replace('.',',');if(p<1)requestAnimationFrame(step);}
    requestAnimationFrame(step);
  }
})();
