(function(){
'use strict';
var root=document.getElementById('nrtrk');if(!root)return;
var $=function(id){return document.getElementById(id)};

/* ───────── La página ───────── */
// El tema fija un viewport que impide ampliar: se deja el normal. Y el idioma, para los lectores de pantalla.
try{var vp=document.querySelector('meta[name=viewport]');if(vp)vp.setAttribute('content','width=device-width, initial-scale=1.0');document.documentElement.lang='es'}catch(e){}
// Los botones de empezar llevan a la app los parámetros de la campaña (utm, fbclid…)
try{var q=window.location.search;if(q&&q.length>1)[].forEach.call(root.querySelectorAll('a[data-nrt-cta]'),function(a){a.href+=(a.href.indexOf('?')<0?'?':'&')+q.slice(1)})}catch(e){}
// El botón fijo del móvil (allí es la llamada de la portada): se oscurece en la parte de noche y se aparta junto al botón del final
var barra=$('nrt-barra'),noche=$('nrt-noche'),ultimo=root.querySelector('.nrt-fin .nrt-btn');
if(barra&&'IntersectionObserver' in window){
  if(noche)new IntersectionObserver(function(es){barra.classList.toggle('is-noche',es[0].isIntersecting)},{rootMargin:'-86% 0px 0px 0px'}).observe(noche);
  if(ultimo)new IntersectionObserver(function(es){barra.classList.toggle('is-fuera',es[0].isIntersecting)}).observe(ultimo);
}

/* ───────── La demo: una mañana de la app que se puede marcar ───────── */
var tomas=[].slice.call(root.querySelectorAll('.nrt-toma')),anillo=$('nrt-anillo'),pct=$('nrt-pct'),cuenta=$('nrt-cuenta'),msg=$('nrt-msg'),franja=root.querySelector('.nrt-f-am');
if(!tomas.length||!anillo)return;
var TOTAL=6,L=2*Math.PI*20;   // tres de mañana y tres de noche, como en la tarjeta de la noche
anillo.style.strokeDasharray=L.toFixed(2);
function marcadas(){return tomas.filter(function(b){return b.getAttribute('aria-pressed')==='true'}).length}
function pinta(){
  var n=marcadas(),quedan=tomas.length-n;
  pct.textContent=Math.round(n/TOTAL*100)+'%';
  anillo.style.strokeDashoffset=(L*(1-n/TOTAL)).toFixed(2);
  cuenta.textContent=n+' / '+tomas.length;
  franja.classList.toggle('is-hecha',quedan===0);
  msg.textContent=quedan===0?'Mañana completada. Esta noche te avisamos de las demás.':n?(quedan===1?'Bien. Te queda 1 de la mañana.':'Bien. Te quedan '+quedan+' de la mañana.'):'Toca un suplemento para marcarlo';
}
tomas.forEach(function(b){b.addEventListener('click',function(){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true');pinta()})});
pinta();
window.__nrtrk={marcadas:marcadas};
})();
