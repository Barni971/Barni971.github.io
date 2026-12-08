// mobile menu
var btn=document.querySelector('.menu-btn'),nav=document.querySelector('.nav');
if(btn&&nav){btn.addEventListener('click',function(){var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o)});
nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');btn.setAttribute('aria-expanded','false')})});}
// year
document.querySelectorAll('.year').forEach(function(e){e.textContent=new Date().getFullYear()});
// scroll reveal + count-up
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function count(el){var end=parseFloat(el.dataset.count),dec=(el.dataset.count.split('.')[1]||'').length,t0=null;
 if(reduce){el.textContent=end.toFixed(dec).replace('.',',');return}
 function step(t){if(!t0)t0=t;var p=Math.min((t-t0)/1400,1),v=end*(1-Math.pow(1-p,3));el.textContent=v.toFixed(dec).replace('.',',');if(p<1)requestAnimationFrame(step)}
 requestAnimationFrame(step)}
if('IntersectionObserver' in window){
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');
  e.target.querySelectorAll('[data-count]').forEach(count);if(e.target.dataset.count)count(e.target);io.unobserve(e.target)}})},{threshold:.15});
 document.querySelectorAll('.reveal').forEach(function(el,i){el.style.transitionDelay=((i%4)*100)+'ms';io.observe(el)});
}else{document.querySelectorAll('.reveal').forEach(function(el){el.classList.add('in')})}
