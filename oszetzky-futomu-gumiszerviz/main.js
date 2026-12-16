// mobile menu (scroll reveal and count-up live in wow.js)
var btn=document.querySelector('.menu-btn'),nav=document.querySelector('.nav');
if(btn&&nav){btn.addEventListener('click',function(){var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o)});
nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');btn.setAttribute('aria-expanded','false')})});}
// year
document.querySelectorAll('.year').forEach(function(e){e.textContent=new Date().getFullYear()});
