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
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
var lerp=function(a,b,t){return a+(b-a)*t};
var T={
  change:'Cambia el agua de tu vaso real',fillT:'Ahora llénalo',doneT:'Anotado',dayT:'Día sostenido',
  pending:'Después arrastra este hasta el desagüe para anotarlo.',
  pourMore:'Vacíalo del todo: llévalo hasta el desagüe.',
  needPour:'Primero vacíalo: arrástralo hacia el desagüe.',
  fill:'Mantén pulsado el vaso y suelta en la marca de ¾.',
  more:'Falta un poco. Mantén pulsado otra vez.',
  tooMuch:'Te has pasado de ¾. Arrástralo un poco hacia el desagüe.',
  dayDone:'Un paso más en tu camino.'
};
/* ───────── Geometría del vaso ───────── */
var W=0,H=0,dpr=1,GH=190,tw=62,bw=47,rest={x:0,y:0},sink={x:0,y:0,rx:50,ry:16},maxDX=120,MAXANG=2.15,markH=.72;
var sim={x:0,y:0,ang:0,tx:0,ty:0,tang:0,slosh:0,wob:0,filling:false,needSettle:false,parts:[],rips:[],glow:0,ready:false};
function measure(){
  var r=scene.getBoundingClientRect();W=r.width;H=r.height;dpr=Math.min(window.devicePixelRatio||1,2.5);
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
  GH=Math.max(84,Math.min(clamp(H*.47,116,250),H*.79-30));tw=GH*.33;bw=GH*.25;
  rest.x=Math.round(W*.34);rest.y=Math.round(H*.79);
  sink.rx=Math.max(40,Math.min(GH*.3,W*.15));sink.ry=sink.rx*.3;sink.x=W-Math.max(sink.rx+10,W*.17);sink.y=rest.y+12;
  maxDX=Math.max(56,sink.x-.24*GH-rest.x);
  scene.style.setProperty('--px',rest.x+'px');scene.style.setProperty('--py',rest.y+'px');scene.style.setProperty('--pw',Math.round(bw*4.2)+'px');placePaperBtn();
  // altura a la que el vaso (un trapecio) contiene tres cuartos de su volumen
  var lo=0,hi=1,b=bw-3,t=tw-3;for(var i=0;i<30;i++){var m=(lo+hi)/2;var f=m*(b+(t-b)*m/2)/((b+t)/2);if(f<.75)lo=m;else hi=m}markH=(lo+hi)/2;
  if(!sim.ready||!drag){sim.x=sim.tx=rest.x;sim.y=sim.ty=rest.y;sim.ang=sim.tang=0;sim.ready=true}
  if(tour.on)placeTour();
}
function interior(x,y,a){var cx=x,cy=y-GH/2,cs=Math.cos(a),sn=Math.sin(a);
  return[[-bw+3,GH/2-9],[bw-3,GH/2-9],[tw-3,-GH/2],[-tw+3,-GH/2]].map(function(p){return{x:cx+p[0]*cs-p[1]*sn,y:cy+p[0]*sn+p[1]*cs}})}
function area(P){var s=0;for(var i=0;i<P.length;i++){var a=P[i],b=P[(i+1)%P.length];s+=a.x*b.y-b.x*a.y}return Math.abs(s)/2}
function below(P,L){var o=[];for(var i=0;i<P.length;i++){var a=P[i],b=P[(i+1)%P.length],ai=a.y>=L,bi=b.y>=L;if(ai)o.push(a);if(ai!==bi){var t=(L-a.y)/(b.y-a.y);o.push({x:a.x+(b.x-a.x)*t,y:L})}}return o}
function levelFor(P,frac){var lo=Infinity,hi=-Infinity;P.forEach(function(p){lo=Math.min(lo,p.y);hi=Math.max(hi,p.y)});var A=area(P)*frac;
  for(var i=0;i<22;i++){var m=(lo+hi)/2;if(area(below(P,m))>A)lo=m;else hi=m}return(lo+hi)/2}

/* ───────── Simulación ───────── */
var OUT=.95,FILL=.3;
function step(dt){
  var g=G(),k=1-Math.exp(-dt*13),pa=sim.ang;
  sim.x+=(sim.tx-sim.x)*k;sim.y+=(sim.ty-sim.y)*k;sim.ang+=(sim.tang-sim.ang)*k;
  var av=(sim.ang-pa)/Math.max(dt,.001);
  sim.slosh=Math.min(1.6,sim.slosh*Math.exp(-dt*2.6)+Math.abs(av)*dt*.9);
  sim.wob*=Math.exp(-dt*5);sim.glow*=Math.exp(-dt*1.6);
  var P=interior(sim.x,sim.y,sim.ang),lip=P[2].y>P[3].y?P[2]:P[3],A=area(P),maxF=area(below(P,lip.y))/A;
  if(g.vol>maxF+.002){var out=Math.min(g.vol-maxF,OUT*dt);g.vol-=out;sim.slosh=Math.min(1.6,sim.slosh+dt*2);
    var n=Math.ceil(out*300);for(var i=0;i<n&&sim.parts.length<140;i++)sim.parts.push({x:lip.x+(Math.random()-.5)*4,y:lip.y+Math.random()*3,vx:28+Math.random()*46,vy:8+Math.random()*26})}
  if(sim.filling){g.vol=Math.min(.985,g.vol+FILL*dt);sim.slosh=Math.min(1.2,sim.slosh+dt*3)}
  for(var j=sim.parts.length-1;j>=0;j--){var p=sim.parts[j];p.vy+=980*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.y>=sink.y-2){if(Math.random()<.16&&sim.rips.length<10)sim.rips.push({x:clamp(p.x,sink.x-sink.rx*.5,sink.x+sink.rx*.5),t:0});sim.parts.splice(j,1)}}
  for(var r=sim.rips.length-1;r>=0;r--){sim.rips[r].t+=dt*1.9;if(sim.rips[r].t>=1)sim.rips.splice(r,1)}
  if(sim.needSettle&&!drag&&Math.abs(sim.ang)<.02&&Math.abs(sim.x-rest.x)<1.5){sim.needSettle=false;settle()}
  if(mantra.on)tickMantra(dt);
}
function settle(){
  var g=G();if(g.phase==='done')return;
  if(g.phase==='pending'){if(g.vol<=.03){g.vol=0;g.murk=0;g.phase='empty';hint('fill');buzz(10)}else hint('pourMore');return}
  if(g.vol>=.69&&g.vol<=.81)complete();
  else if(g.vol>.81){g.phase='adjust';hint('tooMuch')}
  else if(g.vol>.03){g.phase='adjust';hint('more')}
  else{g.vol=0;g.phase='empty';hint('fill')}
}

function complete(){
  var g=G();g.am=true;g.count++;g.phase='done';g.murk=0;sim.glow=1;buzz([14,40,22]);hint('done');
  if(!auto)used=true;
}
/* ───────── Dibujo ───────── */
var PAL={
  am:{line:'rgba(26,34,64,.36)',fill:'rgba(255,255,255,.3)',hi:'rgba(255,255,255,.8)',wA:[128,208,192,.55],wB:[66,162,150,.8],mA:[152,148,160,.62],mB:[110,104,126,.84],stream:'rgba(92,178,166,.82)',shadow:'60,40,20',caus:'255,255,255',sA:'#ecdcc0',sB:'#cfb791',hole:'#5c4b38',mark:'rgba(26,34,64,.5)',ok:'#0f6e56',txt:'rgba(26,34,64,.55)'},
  pm:{line:'rgba(238,237,254,.6)',fill:'rgba(238,237,254,.07)',hi:'rgba(255,255,255,.5)',wA:[156,180,255,.5],wB:[94,114,228,.74],mA:[102,98,132,.7],mB:[68,64,100,.86],stream:'rgba(156,180,255,.82)',shadow:'0,0,0',caus:'196,204,255',sA:'#2f2b70',sB:'#1b194a',hole:'#0a0922',mark:'rgba(238,237,254,.65)',ok:'#8fe0c4',txt:'rgba(238,237,254,.6)'}
};
function mix(a,b,t){return'rgba('+Math.round(lerp(a[0],b[0],t))+','+Math.round(lerp(a[1],b[1],t))+','+Math.round(lerp(a[2],b[2],t))+','+lerp(a[3],b[3],t).toFixed(3)+')'}
var specks=[];for(var s0=0;s0<16;s0++)specks.push({u:Math.random(),v:Math.random(),r:.8+Math.random()*1.6,p:Math.random()*6.28});
function ell(x,y,rx,ry){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,6.2832)}
function draw(t){
  var g=G(),night=S.sky==='night',C=PAL[night?'pm':'am'],lift=clamp((rest.y-sim.y)/(GH*.3),0,1);
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
  if(!S.glasses.length)return;
  // desagüe (aparece al levantar el vaso)
  var sa=clamp(Math.max(lift*1.4,g.phase==='done'?0:.5),0,1);
  if(sa>.01){ctx.globalAlpha=sa;var sg=ctx.createLinearGradient(0,sink.y-sink.ry,0,sink.y+sink.ry);sg.addColorStop(0,C.sB);sg.addColorStop(1,C.sA);
    ell(sink.x,sink.y,sink.rx,sink.ry);ctx.fillStyle=sg;ctx.fill();ctx.strokeStyle=C.line;ctx.lineWidth=1;ctx.stroke();
    ell(sink.x,sink.y+1,sink.rx*.3,sink.ry*.34);ctx.fillStyle=C.hole;ctx.fill();
    sim.rips.forEach(function(r){ctx.globalAlpha=sa*(1-r.t)*.7;ell(r.x,sink.y,6+r.t*sink.rx*.5,(6+r.t*sink.rx*.5)*.3);ctx.strokeStyle=C.stream;ctx.lineWidth=1.4;ctx.stroke()});
    ctx.globalAlpha=sa*.9;ctx.fillStyle=C.txt;ctx.font='500 11.5px Inter, system-ui, sans-serif';ctx.textAlign='center';ctx.fillText('desagüe',sink.x,sink.y+sink.ry+16);ctx.globalAlpha=1}
  if(!drag&&!mantra.open&&!S.paused&&!S.notifOff&&g.text){
    if(g.phase==='pending'||(g.phase==='adjust'&&g.vol>.81)){var x0=sim.x+tw+16,x1=sink.x-sink.rx*.55,yy0=rest.y-GH*.5;ctx.strokeStyle=C.txt;ctx.lineWidth=2;ctx.lineCap='round';ctx.lineJoin='round';
      for(var c=0;c<3;c++){var ph=((t*.9+c*.22)%1),xx=lerp(x0,x1,ph);ctx.globalAlpha=Math.sin(ph*Math.PI)*.8;ctx.beginPath();ctx.moveTo(xx-5,yy0-6);ctx.lineTo(xx+1,yy0);ctx.lineTo(xx-5,yy0+6);ctx.stroke()}ctx.globalAlpha=1}
    else if(g.phase==='empty'||(g.phase==='adjust'&&g.vol<.69)){var pr=tw*(.62+.16*Math.sin(t*3.2));ctx.globalAlpha=.3+.25*Math.sin(t*3.2);ell(sim.x,sim.y-GH*.45,pr,pr);ctx.strokeStyle=C.ok;ctx.lineWidth=2;ctx.stroke();ctx.globalAlpha=1}
  }
  // la luz atraviesa el agua y tiñe la mesa del color que tenga: gris si está turbia, verde agua si está limpia
  if(g.vol>.05){var cl=(1-lift)*Math.min(1,g.vol/.75),lx=sim.x+(night?bw*1.1:-bw*1.25),ly=rest.y+bw*.16,cr=bw*1.9,wc=mix(C.wB,C.mB,g.murk).replace(/[\d.]+\)$/,'');
    var cg=ctx.createRadialGradient(lx,ly,1,lx,ly,cr);cg.addColorStop(0,wc+(.42*cl).toFixed(3)+')');cg.addColorStop(.55,wc+(.16*cl).toFixed(3)+')');cg.addColorStop(1,wc+'0)');
    ctx.save();ctx.translate(lx,ly);ctx.scale(1,.3);ctx.translate(-lx,-ly);ell(lx,ly,cr,cr);ctx.fillStyle=cg;ctx.fill();ctx.restore()}
  // sombra del vaso
  var sh=ctx.createRadialGradient(sim.x,rest.y+2,2,sim.x,rest.y+2,bw*1.9);sh.addColorStop(0,'rgba('+C.shadow+','+(.30*(1-lift*.7)).toFixed(3)+')');sh.addColorStop(1,'rgba('+C.shadow+',0)');
  ctx.save();ctx.translate(sim.x,rest.y+2);ctx.scale(1,.28);ctx.translate(-sim.x,-(rest.y+2));ell(sim.x,rest.y+2,bw*1.9,bw*1.9);ctx.fillStyle=sh;ctx.fill();ctx.restore();
  var a=sim.ang+Math.sin(t*26)*sim.wob*.05,cx=sim.x,cy=sim.y-GH/2;
  var P=interior(sim.x,sim.y,a),lip=P[2].y>P[3].y?P[2]:P[3],minX=Infinity,maxX=-Infinity,maxY=-Infinity;
  P.forEach(function(p){minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);maxY=Math.max(maxY,p.y)});
  var L=Math.max(levelFor(P,Math.max(g.vol,0)),lip.y);
  // cuerpo de cristal (fondo)
  ctx.save();ctx.translate(cx,cy);ctx.rotate(a);
  ctx.beginPath();ctx.moveTo(-tw,-GH/2);ctx.lineTo(-bw,GH/2);ctx.lineTo(bw,GH/2);ctx.lineTo(tw,-GH/2);ctx.closePath();ctx.fillStyle=C.fill;ctx.fill();ctx.restore();
  // agua, recortada al interior del vaso y siempre horizontal
  if(g.vol>.004){ctx.save();ctx.save();ctx.translate(cx,cy);ctx.rotate(a);ctx.beginPath();ctx.moveTo(-tw+3,-GH/2);ctx.lineTo(-bw+3,GH/2-9);ctx.lineTo(bw-3,GH/2-9);ctx.lineTo(tw-3,-GH/2);ctx.closePath();ctx.restore();ctx.clip();
    var amp=1.1+sim.slosh*5,wg=ctx.createLinearGradient(0,L,0,maxY);wg.addColorStop(0,mix(C.wA,C.mA,g.murk));wg.addColorStop(1,mix(C.wB,C.mB,g.murk));
    ctx.beginPath();ctx.moveTo(minX-6,maxY+6);for(var x=minX-6;x<=maxX+6;x+=4)ctx.lineTo(x,L+Math.sin(x*.07+t*3.1)*amp+Math.sin(x*.031-t*2.2)*amp*.6);ctx.lineTo(maxX+6,maxY+6);ctx.closePath();ctx.fillStyle=wg;ctx.fill();
    ctx.beginPath();for(var x2=minX-6;x2<=maxX+6;x2+=4){var yy=L+Math.sin(x2*.07+t*3.1)*amp+Math.sin(x2*.031-t*2.2)*amp*.6;if(x2===minX-6)ctx.moveTo(x2,yy);else ctx.lineTo(x2,yy)}ctx.strokeStyle='rgba(255,255,255,.62)';ctx.lineWidth=1.4;ctx.stroke();
    var up=clamp(1-Math.abs(a)*3,0,1);if(up>.02){var xl=Infinity,xr=-Infinity;for(var e=0;e<4;e++){var pa=P[e],pb=P[(e+1)%4];if((pa.y>=L)!==(pb.y>=L)){var xi=pa.x+(pb.x-pa.x)*(L-pa.y)/(pb.y-pa.y);xl=Math.min(xl,xi);xr=Math.max(xr,xi)}}
      if(xr>xl){ctx.globalAlpha=up;ell((xl+xr)/2,L,(xr-xl)/2,(xr-xl)*.07);ctx.fillStyle='rgba(255,255,255,.26)';ctx.fill();ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1.2;ctx.stroke();ctx.globalAlpha=1}}
    specks.forEach(function(s){var sx=lerp(minX+6,maxX-6,s.u),sy=lerp(L+6,maxY-4,(s.v+Math.sin(t*.5+s.p)*.06+1)%1);
      if(g.murk>.05){ctx.globalAlpha=g.murk*.45;ctx.fillStyle='rgba(50,44,70,1)'}else{ctx.globalAlpha=.35+.3*Math.sin(t*2+s.p);ctx.fillStyle='rgba(255,255,255,1)'}
      ell(sx,sy,g.murk>.05?s.r:s.r*.6,g.murk>.05?s.r:s.r*.6);ctx.fill()});ctx.globalAlpha=1;ctx.restore()}
  // cristal (frente): base, contorno, brillos y marca de ¾
  ctx.save();ctx.translate(cx,cy);ctx.rotate(a);ctx.lineJoin='round';ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-bw+1.5,GH/2-9);ctx.lineTo(bw-1.5,GH/2-9);ctx.lineTo(bw,GH/2);ctx.lineTo(-bw,GH/2);ctx.closePath();ctx.fillStyle=night?'rgba(238,237,254,.2)':'rgba(255,255,255,.62)';ctx.fill();
  ctx.beginPath();ctx.moveTo(-tw,-GH/2);ctx.lineTo(-bw,GH/2);ctx.ellipse(0,GH/2,bw,bw*.13,0,Math.PI,0,true);ctx.lineTo(tw,-GH/2);ctx.strokeStyle=C.line;ctx.lineWidth=2.4;ctx.stroke();
  ctx.beginPath();ctx.ellipse(0,-GH/2,tw,tw*.11,0,0,6.2832);ctx.fillStyle=night?'rgba(238,237,254,.06)':'rgba(255,255,255,.22)';ctx.fill();ctx.lineWidth=1.6;ctx.stroke();
  ctx.beginPath();ctx.moveTo(-tw*.76,-GH/2+14);ctx.lineTo(-bw*.74,GH/2-22);ctx.strokeStyle=C.hi;ctx.lineWidth=Math.max(4,GH*.028);ctx.stroke();
  ctx.beginPath();ctx.moveTo(tw*.8,-GH/2+18);ctx.lineTo(bw*.86,-GH*.02);ctx.lineWidth=1.8;ctx.globalAlpha=.7;ctx.stroke();ctx.globalAlpha=1;
  if(g.phase!=='pending'){var my=GH/2-9-(GH-9)*markH,mw=lerp(bw,tw,markH)-3,ok=g.vol>=.69&&g.vol<=.81;
    ctx.strokeStyle=ok?C.ok:C.mark;ctx.lineWidth=ok?3:1.6;ctx.setLineDash(ok?[]:[3,4]);ctx.beginPath();ctx.moveTo(-mw,my);ctx.lineTo(mw,my);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle=ok?C.ok:C.txt;ctx.font='600 13px Oswald, "Arial Narrow", sans-serif';ctx.textAlign='right';ctx.fillText('¾',-mw-8,my+4)}
  ctx.restore();
  // destello de luz y halo al completar
  if(sim.glow>.02){var bg=ctx.createRadialGradient(sim.x,cy,GH*.15,sim.x,cy,GH*(1.1+(1-sim.glow)*1.5));bg.addColorStop(0,'rgba('+C.caus+','+(sim.glow*.55).toFixed(3)+')');bg.addColorStop(1,'rgba('+C.caus+',0)');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);ctx.globalAlpha=sim.glow*.6;ell(sim.x,cy,GH*(.5+(1-sim.glow)*.7),GH*(.5+(1-sim.glow)*.7));ctx.strokeStyle=C.ok;ctx.lineWidth=3;ctx.stroke();ctx.globalAlpha=1}
  // chorro al vaciar
  if(sim.parts.length){ctx.strokeStyle=C.stream;ctx.lineCap='round';ctx.lineWidth=3.4;ctx.beginPath();sim.parts.forEach(function(p){ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*.028,p.y-p.vy*.028)});ctx.stroke()}
  // chorro al llenar
  if(sim.filling){var fg=ctx.createLinearGradient(0,skyTop,0,L);fg.addColorStop(0,'rgba(255,255,255,0)');fg.addColorStop(.25,C.stream);fg.addColorStop(1,C.stream);
    ctx.strokeStyle=fg;ctx.lineWidth=5+Math.sin(t*40)*.8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sim.x+Math.sin(t*9)*.8,skyTop);ctx.lineTo(sim.x,Math.min(L+3,sim.y-12));ctx.stroke()}
}

/* ───────── Gestos ───────── */
var drag=null,holdT=0;
function pos(e){var r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
grab.addEventListener('pointerdown',function(e){
  if(mantra.open||S.paused||S.notifOff||!G().text)return;var p=pos(e);
  if(Math.abs(p.x-sim.x)>tw+34||p.y<sim.y-GH-26||p.y>sim.y+40)return;
  e.preventDefault();var g=G();
  if(g.phase==='done'){sim.wob=1;hint('done');return}
  drag={id:e.pointerId,x0:p.x,mode:null};try{grab.setPointerCapture(e.pointerId)}catch(err){}
  clearTimeout(holdT);holdT=setTimeout(function(){if(!drag||drag.mode)return;var g2=G();
    if(g2.phase==='empty'||g2.phase==='adjust'){drag.mode='fill';sim.filling=true;buzz(8)}else{sim.wob=1;hint('needPour')}},170);
});
grab.addEventListener('pointermove',function(e){
  if(!drag||e.pointerId!==drag.id)return;var dx=pos(e).x-drag.x0;
  if(!drag.mode&&dx>10){drag.mode='tilt';clearTimeout(holdT)}
  if(drag.mode==='tilt'){var d=clamp(dx,0,maxDX),u=d/maxDX;sim.tx=rest.x+d;sim.ty=rest.y-GH*.3*clamp(d/34,0,1);sim.tang=MAXANG*Math.pow(u,1.15)}
});
function endDrag(e){
  if(!drag||(e&&e.pointerId!==drag.id))return;clearTimeout(holdT);
  if(drag.mode==='fill')sim.filling=false;
  sim.tx=rest.x;sim.ty=rest.y;sim.tang=0;if(drag.mode)sim.needSettle=true;drag=null;
}
grab.addEventListener('pointerup',endDrag);grab.addEventListener('pointercancel',endDrag);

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
