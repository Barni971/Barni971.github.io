(function(){
  var t=document.querySelector('.menu-toggle'),n=document.querySelector('.nav');
  if(t&&n){t.addEventListener('click',function(){var o=n.classList.toggle('open');t.setAttribute('aria-expanded',o)});
    n.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){n.classList.remove('open')})});}
  document.querySelectorAll('.year').forEach(function(y){y.textContent=new Date().getFullYear()});
  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});return;}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){
    var el=e.target,sib=Array.prototype.indexOf.call(el.parentNode.children,el);
    setTimeout(function(){el.classList.add('in')},Math.min(sib,5)*100);
    io.unobserve(el);}})},{threshold:.15});
  els.forEach(function(e){io.observe(e)});
})();
