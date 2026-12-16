(function(){
  var b=document.getElementById('menuBtn'),n=document.getElementById('nav');
  if(b&&n){b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o?'true':'false')});n.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){n.classList.remove('open');b.setAttribute('aria-expanded','false')})});}
  var y=document.getElementById('year');if(y)y.textContent=new Date().getFullYear();
})();
