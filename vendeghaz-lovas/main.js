(function(){
  var btn=document.querySelector('.menu-btn'),nav=document.querySelector('.nav');
  if(btn&&nav){btn.addEventListener('click',function(){nav.classList.toggle('open');btn.setAttribute('aria-expanded',nav.classList.contains('open'));});
    nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');});});}
  var y=document.getElementById('year');if(y){y.textContent=new Date().getFullYear();}
  var form=document.querySelector('.form');
  if(form){form.addEventListener('submit',function(e){e.preventDefault();var m=form.querySelector('.form-msg');if(m){m.textContent='Köszönjük! Ez egy bemutató oldal: az élő oldalon a foglalási kérés közvetlenül a szállásadóhoz érkezik.';}});}
  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in');});return;}
  var io=new IntersectionObserver(function(entries){entries.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}});},{threshold:.12});
  els.forEach(function(e,i){e.style.transitionDelay=((i%4)*100)+'ms';io.observe(e);});
})();
