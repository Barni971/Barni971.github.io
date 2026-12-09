(function(){
  var b=document.getElementById('burger'),n=document.getElementById('nav');
  if(b&&n){
    b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o?'true':'false');});
    n.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){n.classList.remove('open');b.setAttribute('aria-expanded','false');});});
  }
  var y=document.getElementById('year');if(y)y.textContent=new Date().getFullYear();
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var els=document.querySelectorAll('.reveal');
  if(reduce||!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in');});}
  else{
    var io=new IntersectionObserver(function(entries){entries.forEach(function(en){if(en.isIntersecting){var el=en.target;var sib=Array.prototype.indexOf.call(el.parentNode.children,el);el.style.transitionDelay=(sib*100)+'ms';el.classList.add('in');io.unobserve(el);}});},{threshold:.15});
    els.forEach(function(e){io.observe(e);});
  }
})();
