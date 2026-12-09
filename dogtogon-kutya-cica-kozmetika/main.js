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
  function fmt(v,d){return d?v.toFixed(d).replace('.',','):String(Math.round(v));}
  var counts=document.querySelectorAll('.count');
  if(!reduce&&'IntersectionObserver' in window){
    var co=new IntersectionObserver(function(entries){entries.forEach(function(en){if(!en.isIntersecting)return;var el=en.target,to=parseFloat(el.dataset.to),d=parseInt(el.dataset.dec||'0',10),t0=null;
      function step(ts){if(!t0)t0=ts;var p=Math.min((ts-t0)/1200,1);el.textContent=fmt(to*(1-Math.pow(1-p,3)),d);if(p<1)requestAnimationFrame(step);}
      requestAnimationFrame(step);co.unobserve(el);});});
    counts.forEach(function(c){co.observe(c);});
  }
})();
