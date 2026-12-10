(function(){
  var btn=document.querySelector('.menu-btn'),nav=document.querySelector('.nav');
  if(btn&&nav){
    btn.addEventListener('click',function(){var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o)});
    nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');btn.setAttribute('aria-expanded','false')})});
  }
  var y=document.getElementById('year');if(y)y.textContent=new Date().getFullYear();
  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});return;}
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(!en.isIntersecting)return;
      var el=en.target,sibs=el.parentElement?Array.prototype.indexOf.call(el.parentElement.children,el):0;
      el.style.transitionDelay=Math.min(sibs,5)*100+'ms';
      el.classList.add('in');
      el.querySelectorAll('[data-count]').forEach(countUp);
      if(el.dataset.count)countUp(el);
      io.unobserve(el);
    });
  },{threshold:.15});
  els.forEach(function(e){io.observe(e)});
  function countUp(el){
    var end=parseFloat(el.dataset.count),dec=(el.dataset.count.split('.')[1]||'').length,t0=null;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent=end.toFixed(dec).replace('.',',');return;}
    function step(t){if(!t0)t0=t;var p=Math.min((t-t0)/1200,1);el.textContent=(end*p).toFixed(dec).replace('.',',');if(p<1)requestAnimationFrame(step)}
    requestAnimationFrame(step);
  }
})();
