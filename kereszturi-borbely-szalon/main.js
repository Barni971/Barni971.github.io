(function(){
  var t=document.querySelector('.menu-toggle'),n=document.getElementById('nav');
  if(t&&n){
    t.addEventListener('click',function(){var o=n.classList.toggle('open');t.setAttribute('aria-expanded',o?'true':'false');});
    n.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){n.classList.remove('open');t.setAttribute('aria-expanded','false');});});
  }
  var y=document.getElementById('year');if(y){y.textContent=new Date().getFullYear();}
})();
