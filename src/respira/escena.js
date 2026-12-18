/* Respira · la escena del ejercicio (DOM + motor). La usan la app (/respira/) y la landing.
 *
 * montarRespira(contenedor, { fondo: {v, h}, textos, sonido, alTerminar, pieFin, reducido }) → { destruir, empezar }
 *   pieFin(div, { otraVez }): para poner en la pantalla final lo de cada sitio (en la landing, el botón de alta).
 */
import { crearRespira } from './motor.js';

export const TEXTOS_ES = {
  reto: '¿Llegas al nivel 9?',
  intro: 'Coge aire por la nariz cuando la luz sube y suéltalo por la nariz cuando baja. En cada nivel, la salida se alarga un poco. Son cinco minutos.',
  salud: 'Si te mareas, respira normal un momento y sigue cuando pase. Si tienes un problema respiratorio o del corazón, consúltalo antes con tu médico.',
  empezar: 'Empezar',
  entra: 'Coge aire',
  sale: 'Suéltalo despacio',
  nivel: (n, k, de) => `Nivel ${n} · ${k} de ${de}`,
  frases: ['', 'Por la nariz, al entrar y al salir', 'Que la salida dure un poco más', 'Hombros abajo', 'Afloja la mandíbula',
    'Solo tienes que seguir la luz', 'Así se pisa el freno', 'Más despacio todavía', 'Ya casi', 'Último nivel'],
  pausa: 'Pausa', seguir: 'Seguir', enPausa: 'En pausa', salir: 'Salir',
  sonidoSi: 'Música: sí', sonidoNo: 'Música: no',
  finTitulo: 'Has llegado al nivel 9',
  finTexto: 'Cinco minutos con el freno puesto. Hecho cada día a la misma hora, es como mejor funciona.',
  otraVez: 'Otra vez',
};

function el(tag, clase, texto) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto != null) e.textContent = texto;
  return e;
}

/* Música del ejercicio, generada aquí mismo (sin archivos ni licencias): un colchón grave y cálido que no para,
   y encima una voz que sube mientras entra el aire y baja mientras sale. Solo suena tras tocar «Empezar». */
function crearSonido() {
  let ac = null, salida = null, voz = null, vozGan = null, filtro = null;
  function arrancar() {
    if (ac) return;
    ac = new (window.AudioContext || window.webkitAudioContext)();
    salida = ac.createGain(); salida.gain.value = 0; salida.connect(ac.destination);
    filtro = ac.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 520; filtro.Q.value = 0.4; filtro.connect(salida);
    // Colchón: re grave, su quinta y su octava, cada nota con dos osciladores apenas desafinados y un vaivén lento
    [[73.42, 0.5], [110.0, 0.34], [146.83, 0.3], [220.0, 0.12]].forEach(([f, v], i) => {
      [-4, 4].forEach((des) => {
        const o = ac.createOscillator(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
        o.type = i < 2 ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = des;
        g.gain.value = v * 0.5; lfo.frequency.value = 0.05 + i * 0.017 + (des > 0 ? 0.011 : 0); lg.gain.value = v * 0.18;
        lfo.connect(lg).connect(g.gain); o.connect(g).connect(filtro); o.start(); lfo.start();
      });
    });
    voz = ac.createOscillator(); vozGan = ac.createGain(); voz.type = 'sine'; voz.frequency.value = 293.66; vozGan.gain.value = 0;
    voz.connect(vozGan).connect(salida); voz.start();
  }
  return {
    entrar() { try { arrancar(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime; salida.gain.cancelScheduledValues(t); salida.gain.setValueAtTime(salida.gain.value, t); salida.gain.linearRampToValueAtTime(0.22, t + 3); } catch (e) {} },
    fase(f) {
      try {
        if (!ac) return;
        const t = ac.currentTime, d = f.dur, sube = f.tipo === 'entra';
        const [a, b] = sube ? [293.66, 440.0] : [440.0, 293.66];              // re → la al entrar, la → re al salir
        voz.frequency.cancelScheduledValues(t); voz.frequency.setValueAtTime(a, t); voz.frequency.exponentialRampToValueAtTime(b, t + d);
        vozGan.gain.cancelScheduledValues(t); vozGan.gain.setValueAtTime(vozGan.gain.value, t);
        vozGan.gain.linearRampToValueAtTime(0.05, t + Math.min(1.2, d / 3)); vozGan.gain.linearRampToValueAtTime(0.0, t + d);
        filtro.frequency.cancelScheduledValues(t); filtro.frequency.setValueAtTime(filtro.frequency.value, t);
        filtro.frequency.linearRampToValueAtTime(sube ? 760 : 420, t + d);      // el colchón se abre al entrar y se cierra al salir
      } catch (e) { /* sin audio: el ejercicio sigue igual */ }
    },
    callar(seg = 0.6) { try { if (!ac) return; const t = ac.currentTime; salida.gain.cancelScheduledValues(t); salida.gain.setValueAtTime(salida.gain.value, t); salida.gain.linearRampToValueAtTime(0, t + seg); } catch (e) {} },
    cerrar() { try { ac && ac.close(); } catch (e) {} },
  };
}

export function montarRespira(cont, op = {}) {
  const T = op.textos || TEXTOS_ES;
  const reducido = op.reducido ?? (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let conSonido = op.sonido !== false;
  const sonido = crearSonido();

  const raiz = el('div', 'rsp');
  const cielo = el('div', 'rsp-cielo'); cielo.setAttribute('aria-hidden', 'true');
  if (op.fondo) {                                         // { v: foto vertical, h: foto horizontal }
    const pic = document.createElement('picture'), src = document.createElement('source'), img = el('img', 'rsp-foto');
    src.media = '(min-aspect-ratio: 1/1)'; src.srcset = op.fondo.h;
    img.src = op.fondo.v; img.alt = ''; img.decoding = 'async';
    pic.append(src, img); cielo.append(pic);
  }
  cielo.append(el('div', 'rsp-velo'));
  const lienzo = el('canvas', 'rsp-lienzo'); lienzo.setAttribute('aria-hidden', 'true');

  const arriba = el('div', 'rsp-arriba');
  const reto = el('p', 'rsp-reto', T.reto), frase = el('p', 'rsp-frase', '');
  arriba.append(reto, frase);

  const abajo = el('div', 'rsp-abajo');
  const fase = el('p', 'rsp-fase'); fase.setAttribute('aria-live', 'polite');
  const cuenta = el('p', 'rsp-cuenta');
  abajo.append(fase, cuenta);

  const mandos = el('div', 'rsp-mandos');
  const bPausa = el('button', 'rsp-mando', T.pausa); bPausa.type = 'button';
  const bSonido = el('button', 'rsp-mando', conSonido ? T.sonidoSi : T.sonidoNo); bSonido.type = 'button';
  bSonido.setAttribute('aria-pressed', String(conSonido));
  mandos.append(bSonido, bPausa);

  // Pantalla de inicio
  const inicio = el('div', 'rsp-capa rsp-inicio');
  const iTit = el('h2', 'rsp-titulo', T.reto);
  const iTxt = el('p', 'rsp-texto', T.intro);
  const iSalud = el('p', 'rsp-salud', T.salud);
  const bEmpezar = el('button', 'rsp-boton', T.empezar); bEmpezar.type = 'button';
  inicio.append(iTit, iTxt, bEmpezar, iSalud);

  // Pausa
  const pausa = el('div', 'rsp-capa rsp-pausa');
  const bSeguir = el('button', 'rsp-boton', T.seguir); bSeguir.type = 'button';
  pausa.append(el('p', 'rsp-titulo', T.enPausa), bSeguir);
  pausa.hidden = true;

  // Final
  const fin = el('div', 'rsp-capa rsp-fin');
  const bOtra = el('button', 'rsp-boton rsp-boton-2', T.otraVez); bOtra.type = 'button';
  const finPie = el('div', 'rsp-fin-pie');
  fin.append(el('h2', 'rsp-titulo', T.finTitulo), el('p', 'rsp-texto', T.finTexto), finPie, bOtra);
  fin.hidden = true;

  raiz.append(cielo, lienzo, arriba, abajo, mandos, inicio, pausa, fin);
  raiz.dataset.estado = 'inicio';
  cont.append(raiz);

  const motor = crearRespira(lienzo, {
    reducido,
    alNivel(n) { frase.textContent = T.frases[n] || ''; raiz.dataset.nivel = String(n); },
    alFase(f) {
      fase.textContent = f.tipo === 'entra' ? T.entra : T.sale;
      cuenta.textContent = T.nivel(f.nivel, f.k, f.de);
      raiz.dataset.fase = f.tipo;
      if (conSonido) sonido.fase(f);
      if (navigator.vibrate && !reducido) { try { navigator.vibrate(12); } catch (e) {} }
    },
    alTick(t, total) { raiz.style.setProperty('--noche', Math.max(0, Math.min(1, t / total)).toFixed(3)); },
    alFin(r) {
      sonido.callar(4); raiz.dataset.estado = 'fin'; fin.hidden = false; mandos.hidden = true;
      op.alTerminar && op.alTerminar(r);
      setTimeout(() => bOtra.focus({ preventScroll: true }), 50);
    },
  });

  function empezar() {
    if (conSonido) sonido.entrar();
    inicio.hidden = true; fin.hidden = true; pausa.hidden = true; mandos.hidden = false;
    raiz.dataset.estado = 'activo'; raiz.style.setProperty('--noche', '0');
    motor.empezar();
    bPausa.focus({ preventScroll: true });
  }
  function pausar() { if (raiz.dataset.estado !== 'activo') return; motor.pausar(); sonido.callar(); raiz.dataset.estado = 'pausa'; pausa.hidden = false; bSeguir.focus({ preventScroll: true }); }
  function seguir() { if (conSonido) sonido.entrar(); motor.seguir(); raiz.dataset.estado = 'activo'; pausa.hidden = true; bPausa.focus({ preventScroll: true }); }

  bEmpezar.addEventListener('click', empezar);
  bOtra.addEventListener('click', empezar);
  bPausa.addEventListener('click', pausar);
  bSeguir.addEventListener('click', seguir);
  bSonido.addEventListener('click', () => {
    conSonido = !conSonido; if (!conSonido) sonido.callar(); else if (raiz.dataset.estado === 'activo') sonido.entrar();
    bSonido.textContent = conSonido ? T.sonidoSi : T.sonidoNo; bSonido.setAttribute('aria-pressed', String(conSonido));
  });
  const alOcultar = () => { if (document.hidden) pausar(); };
  document.addEventListener('visibilitychange', alOcultar);

  if (op.pieFin) op.pieFin(finPie, { otraVez: empezar });

  return {
    raiz, motor, empezar,
    destruir() { motor.destruir(); sonido.cerrar(); document.removeEventListener('visibilitychange', alOcultar); raiz.remove(); },
  };
}
