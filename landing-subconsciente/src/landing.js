(function(){
'use strict';
var root=document.getElementById('nrsub');if(!root)return;
var $=function(id){return document.getElementById(id)};

/* ───────── La página ───────── */
// El tema fija un viewport que impide ampliar: se deja el normal. Y el idioma, para los lectores de pantalla.
try{var vp=document.querySelector('meta[name=viewport]');if(vp)vp.setAttribute('content','width=device-width, initial-scale=1.0');document.documentElement.lang='es'}catch(e){}
// Los botones de empezar llevan a la app los parámetros de la campaña (utm, fbclid…)
try{var q=window.location.search;if(q&&q.length>1)[].forEach.call(root.querySelectorAll('a[data-nrs-cta]'),function(a){a.href+=(a.href.indexOf('?')<0?'?':'&')+q.slice(1)})}catch(e){}
// El botón fijo del móvil cambia de claro a oscuro cuando llega la parte de noche
var barra=$('nrs-barra'),noche=$('nrs-noche');
if(barra&&noche&&'IntersectionObserver' in window)new IntersectionObserver(function(es){barra.classList.toggle('is-noche',es[0].isIntersecting)},{rootMargin:'-86% 0px 0px 0px'}).observe(noche);
// Y se retira cuando el último botón de la página ya está a la vista
var ultimo=root.querySelector('.nrs-fin .nrs-btn');
if(barra&&ultimo&&'IntersectionObserver' in window)new IntersectionObserver(function(es){barra.classList.toggle('is-fuera',es[0].isIntersecting)}).observe(ultimo);

/* ───────── El vaso: el mismo dibujo y los mismos gestos que en la app ─────────
   La geometría, la simulación, el dibujo y los gestos salen del prototipo de la app (build.py los copia).
   Solo cambian dos cosas: se agarra por una zona encima del vaso y el chorro de llenar empieza bajo la frase. */
var scene=$('nrs-scene'),cv=$('nrs-cv'),grab=$('nrs-grab'),NOW=$('nrs-now'),HINT=$('nrs-hint'),REP=$('nrs-rep');
if(!scene||!cv||!grab||!cv.getContext)return;
var ctx=cv.getContext('2d');
var reduce=false;try{reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
var S={scene:'am',sky:'day',current:0,paused:false,notifOff:false,
  glasses:[{id:'demo',kind:'Creencia',text:'La edad me envejece',days:1,count:0,am:false,pm:false,vol:.75,murk:1,phase:'pending'}]};
var G=function(){return S.glasses[0]};
var mantra={open:false,on:false},tour={on:false};
function tickMantra(){}
function placeTour(){}
function buzz(ms){try{if(navigator.vibrate)navigator.vibrate(ms)}catch(e){}}
// La zona que se puede agarrar es solo el vaso: el resto de la escena deja pasar el dedo para bajar por la página
function placePaperBtn(){topeCielo();grab.style.left=(rest.x-tw-34)+'px';grab.style.top=Math.max(0,rest.y-GH-26)+'px';grab.style.width=(2*(tw+34))+'px';grab.style.height=(GH+66)+'px'}

// En móvil la frase va escrita en el cielo: el chorro de llenar empieza por debajo de ella
var skyTop=0;
function topeCielo(){var s=scene.getBoundingClientRect(),h=HINT.getBoundingClientRect();skyTop=(h.bottom>s.top&&h.top<s.bottom)?Math.max(0,Math.min(h.bottom-s.top+8,rest.y-GH-24)):0}
var auto=null,played=false,used=false;
// La frase de abajo: qué está pasando y qué hacer ahora
function hint(k){
  var g=G(),t;
  if(auto)t=k==='done'?['Anotado','La app lleva la cuenta por ti.']:g.phase==='pending'?['Así se anota tu vaso','Lo vacías en el desagüe…']:['Así se anota tu vaso','…y lo vuelves a llenar hasta ¾.'];
  else if(k==='done')t=['Anotado','Así llevas la cuenta de tu vaso de verdad, mañana y noche.'];
  else if(k==='pending')t=[played?'Ahora tú: vacía el vaso':'Pruébalo: vacía el vaso','Arrástralo hasta el desagüe.'];
  else if(k==='fill')t=['Ahora llénalo',T.fill];
  else t=[g.phase==='pending'?'Vacía el vaso':'Ahora llénalo',T[k]||k];
  NOW.textContent=t[0];HINT.textContent=t[1];REP.hidden=!(k==='done'&&!auto);topeCielo();
}
/*__ESCENA_A__*/
function complete(){
  var g=G();g.am=true;g.count++;g.phase='done';g.murk=0;sim.glow=1;buzz([14,40,22]);hint('done');
  if(!auto)used=true;
}
/*__ESCENA_B__*/
function resetDemo(){var g=G();g.am=false;g.vol=.75;g.murk=0;g.phase='pending';sim.parts.length=0;sim.filling=false;sim.tx=rest.x;sim.ty=rest.y;sim.tang=0;hint('pending')}
REP.addEventListener('click',resetDemo);
// Si alguien coge el vaso a media demostración, la demostración se aparta
grab.addEventListener('pointerdown',function(){if(!auto)return;auto=null;played=true;sim.filling=false;sim.tx=rest.x;sim.ty=rest.y;sim.tang=0;sim.needSettle=true;baseHint()},true);
function baseHint(){var g=G();if(g.phase==='done')hint('done');else if(g.phase==='pending')hint('pending');else hint(g.vol>.81?'tooMuch':g.vol>.03?'more':'fill')}

/* ───────── Demostración: el vaso se anota solo una vez, y luego le toca a quien mira ───────── */
function autoStep(dt){
  if(!auto)return;var g=G();auto.t+=dt;
  if(auto.f==='pour'){var u=Math.min(1,auto.t/1.15),d=maxDX*u;sim.tx=rest.x+d;sim.ty=rest.y-GH*.3*clamp(d/34,0,1);sim.tang=MAXANG*Math.pow(u,1.15);
    if(u>=1&&g.vol<=.03){auto.f='back';auto.t=0;sim.tx=rest.x;sim.ty=rest.y;sim.tang=0;sim.needSettle=true}}
  else if(auto.f==='back'){if(g.phase==='empty'&&auto.t>.8){auto.f='fill';auto.t=0;sim.filling=true}else if(auto.t>5)auto=null}
  else if(auto.f==='fill'){if(g.vol>=.745){sim.filling=false;sim.needSettle=true;auto.f='end';auto.t=0}}
  else if(auto.f==='end'&&auto.t>3.4){auto=null;played=true;resetDemo()}
}
var raf=0,last=0,visible=false,autoT=0;
function loop(now){
  var dt=Math.min(.034,(now-last)/1000||0),g=G();last=now;autoStep(dt);
  if(g.phase==='pending'&&g.murk<1&&!drag&&!auto)g.murk=Math.min(1,g.murk+dt*1.3);   // el agua vuelve a enturbiarse
  step(dt);draw(now/1000);raf=visible?requestAnimationFrame(loop):0;
}
function run(v){visible=v;if(v&&!raf){last=performance.now();raf=requestAnimationFrame(loop)}}
function onResize(){measure()}
window.addEventListener('resize',onResize);
if(window.ResizeObserver)new ResizeObserver(function(){if(!drag)measure()}).observe(scene);
measure();
// Con «reducir movimiento» no hay demostración: se invita a probarlo. Si no, queda la frase del HTML hasta que empiece.
if(reduce)hint('pending');
if('IntersectionObserver' in window){
  new IntersectionObserver(function(es){var e=es[0];run(e.isIntersecting);clearTimeout(autoT);
    if(e.intersectionRatio>=.9&&!played&&!used&&!auto&&!reduce)autoT=setTimeout(function(){if(!played&&!used&&!drag&&G().phase==='pending'){auto={t:0,f:'pour'};hint('pending')}},1300)},{threshold:[0,.9],rootMargin:'0px 0px -80px 0px'}).observe(scene);   // la demo, cuando el vaso se ve casi entero por encima del botón fijo del móvil (80 px)
}else run(true);
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&visible&&!raf)run(true)});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(measure);
window.__nrsub={state:function(){return S},sim:sim,rest:rest,dims:function(){return{W:W,H:H,GH:GH,tw:tw,maxDX:maxDX,sink:sink}},auto:function(){return auto},flags:function(){return{played:played,used:used}}};
})();
