(function(){
  var b=document.getElementById('menuBtn'),n=document.getElementById('nav');
  if(b&&n){b.addEventListener('click',function(){n.classList.toggle('open')});n.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){n.classList.remove('open')})});}
  var y=document.getElementById('year');if(y)y.textContent=new Date().getFullYear();
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function count(el){
    var t=parseFloat(el.getAttribute('data-count')),d=parseInt(el.getAttribute('data-dec')||'0',10);
    if(reduce){return;}
    var s=null;function step(ts){if(!s)s=ts;var p=Math.min((ts-s)/1400,1),v=t*(1-Math.pow(1-p,3));el.textContent=v.toFixed(d).replace('.',',');if(p<1)requestAnimationFrame(step);}
    requestAnimationFrame(step);
  }
  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});return;}
  var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');e.target.querySelectorAll('[data-count]').forEach(count);io.unobserve(e.target);}})},{threshold:.15});
  els.forEach(function(e,i){e.style.transitionDelay=((i%4)*100)+'ms';io.observe(e)});
})();
