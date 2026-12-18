(function(){
'use strict';
var root=document.getElementById('nrvago');if(!root)return;

// El tema fija un viewport que impide ampliar: se deja el normal. Y el idioma, para los lectores de pantalla.
try{var vp=document.querySelector('meta[name=viewport]');if(vp)vp.setAttribute('content','width=device-width, initial-scale=1.0');document.documentElement.lang='es'}catch(e){}
// Sin palabras huérfanas: en cada texto, la última palabra va unida a la anterior y no puede quedarse sola en su línea
try{[].forEach.call(root.querySelectorAll('h1,h2,h3,p,summary,li b,li span,.nrv-firma span'),function(el){
  if((el.textContent||'').trim().split(/\s+/).length<4)return;
  var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null),n,ult=null;
  while((n=w.nextNode()))if(n.nodeValue.trim())ult=n;
  if(!ult)return;
  var v=ult.nodeValue.replace(/\s+$/,''),i=v.lastIndexOf(' ');
  if(i>0&&v.length-i<=16)ult.nodeValue=v.slice(0,i)+'\u00a0'+v.slice(i+1);
})}catch(e){}
// Los botones de empezar llevan a la app los parámetros de la campaña (utm, fbclid…)
var ctas=root.querySelectorAll('a[data-nrv-cta]');
try{var q=window.location.search;if(q&&q.length>1)[].forEach.call(ctas,function(a){a.href+=(a.href.indexOf('?')<0?'?':'&')+q.slice(1)})}catch(e){}
// El botón fijo del móvil se retira cuando el último botón de la página ya está a la vista,
// y también mientras el ejercicio ocupa la pantalla, para no tapar sus botones
var barra=document.getElementById('nrv-barra'),ultimo=root.querySelector('.nrv-fin .nrv-btn'),marco=document.getElementById('nrv-ejercicio');
var fuera={fin:false,ejercicio:false};
function pintaBarra(){if(barra)barra.classList.toggle('is-fuera',fuera.fin||fuera.ejercicio)}
if(barra&&'IntersectionObserver' in window){
  if(ultimo)new IntersectionObserver(function(es){fuera.fin=es[0].isIntersecting;pintaBarra()}).observe(ultimo);
  if(marco)new IntersectionObserver(function(es){fuera.ejercicio=es[0].intersectionRatio>=.5;pintaBarra()},{threshold:[0,.25,.5,.75,1]}).observe(marco);
}

// El ejercicio va en su marco. Al terminar ofrece crear la cuenta: el botón de dentro avisa y la página lleva al alta.
if(marco&&ctas.length){
  var origen='';try{origen=new URL(marco.src,window.location.href).origin}catch(e){}
  window.addEventListener('message',function(ev){
    if(!ev.data||ev.data.type!=='nrr-landing-cta'||ev.source!==marco.contentWindow||(origen&&ev.origin!==origen))return;
    window.location.href=ctas[0].href;
  });
}
})();
