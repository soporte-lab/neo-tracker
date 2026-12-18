/* Respira · motor del ejercicio (sin dependencias: lo usan la app y la landing)
 *
 * Una onda avanza de derecha a izquierda y una luz la recorre: en las crestas se coge aire por la nariz,
 * en los valles se suelta por la nariz, un poco más despacio de lo que entró (módulo VII de NeoRejuvenation 3.0).
 * Nueve niveles; en cada uno la salida se alarga un poco. Cinco minutos, o diez con el doble de respiraciones por nivel.
 * El fondo (la foto del lago) lo pone la escena; aquí se pintan la onda, la luz y su reflejo en el agua.
 *
 * crearRespira(lienzo, { niveles, alFase, alNivel, alFin, alTick, reducido, ahora })
 *   → { empezar, pausar, seguir, parar, destruir, estado }
 */

export const NIVELES = [
  { n: 1, entra: 3, sale: 3, veces: 3 },
  { n: 2, entra: 3, sale: 4, veces: 3 },
  { n: 3, entra: 4, sale: 5, veces: 3 },
  { n: 4, entra: 4, sale: 6, veces: 3 },
  { n: 5, entra: 5, sale: 6, veces: 3 },
  { n: 6, entra: 5, sale: 7, veces: 3 },
  { n: 7, entra: 5, sale: 8, veces: 3 },
  { n: 8, entra: 6, sale: 8, veces: 3 },
  { n: 9, entra: 6, sale: 9, veces: 4 },
];

/** Los niveles para una sesión de 5 o de 10 minutos: en la de 10, cada nivel dura el doble. */
export function nivelesPara(minutos = 5) {
  return minutos >= 10 ? NIVELES.map((n) => ({ ...n, veces: n.veces * 2 })) : NIVELES;
}

/** Las fases en orden, con su inicio y su duración en segundos. */
export function planificar(niveles = NIVELES) {
  const fases = [];
  let t = 0;
  for (const nv of niveles) {
    for (let k = 1; k <= nv.veces; k++) {
      fases.push({ t0: t, dur: nv.entra, tipo: 'entra', nivel: nv.n, k, de: nv.veces });
      t += nv.entra;
      fases.push({ t0: t, dur: nv.sale, tipo: 'sale', nivel: nv.n, k, de: nv.veces });
      t += nv.sale;
    }
  }
  return { fases, total: t, niveles };
}

/** La fase que toca en el segundo t (o null antes de empezar y al terminar). Búsqueda binaria: hay ~60 fases. */
export function faseEn(plan, t) {
  const f = plan.fases;
  if (t < 0 || t >= plan.total) return null;
  let a = 0, b = f.length - 1;
  while (a < b) {
    const m = (a + b + 1) >> 1;
    if (f[m].t0 <= t) a = m; else b = m - 1;
  }
  return f[a];
}

/** Altura de la onda en t, de 0 (valle) a 1 (cresta), con la forma de un seno: la luz frena arriba y abajo. */
export function alturaEn(plan, t) {
  const f = faseEn(plan, t);
  if (!f) return 0;
  const x = (t - f.t0) / f.dur;
  const e = (1 - Math.cos(Math.PI * x)) / 2;
  return f.tipo === 'entra' ? e : 1 - e;
}

export function crearRespira(lienzo, op = {}) {
  let plan = planificar(op.niveles || NIVELES);
  const ahora = op.ahora || (() => performance.now() / 1000);
  const ctx = lienzo.getContext('2d');
  let w = 0, h = 0, dpr = 1, horizonte = 0.6;
  let inicio = null, pausaEn = null, acumuladoPausa = 0;
  let raf = 0, faseAnterior = null, nivelAnterior = 0, terminado = false;

  function medir() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = lienzo.getBoundingClientRect();
    w = Math.max(1, r.width); h = Math.max(1, r.height);
    lienzo.width = Math.round(w * dpr); lienzo.height = Math.round(h * dpr);
    const hz = parseFloat(getComputedStyle(lienzo).getPropertyValue('--hz'));   // dónde cae el horizonte de la foto
    if (hz > 0) horizonte = hz / 100;
    if (lienzo.parentElement) lienzo.parentElement.style.setProperty('--valle', geo().valle.toFixed(1) + 'px');   // para colocar el texto justo debajo de la onda
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { medir(); pintar(); }) : null;
  if (ro) ro.observe(lienzo); medir();

  function segundo() {
    if (inicio === null) return -2;                       // antes de empezar: la onda espera, plana
    const fin = pausaEn !== null ? pausaEn : ahora();
    return fin - inicio - acumuladoPausa;
  }

  // Geometría: la luz se queda en el 36 % del ancho; se ven unos 6 s de lo hecho y unos 12 s de lo que viene
  function geo() {
    const luzX = w * (w > 700 ? 0.4 : 0.36);
    const porSeg = (w - luzX) / (w > 700 ? 13 : 12);
    const alto = h * (w > 700 ? 0.17 : 0.15);
    const base = h * (w > 700 ? 0.47 : 0.45);            // valle
    return { luzX, porSeg, cresta: base - alto, valle: base };
  }

  function pintar() {
    const t = segundo();
    const g = geo();
    const prog = Math.max(0, Math.min(1, t / plan.total));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const reloj = op.reducido ? 0 : ahora();

    // La onda: lo hecho, firme; lo que viene, tenue
    const X = (s) => g.luzX + (s - t) * g.porSeg;
    const Y = (s) => g.valle - (g.valle - g.cresta) * alturaEn(plan, s);
    const desde = t - g.luzX / g.porSeg - 0.5, hasta = t + (w - g.luzX) / g.porSeg + 0.5;
    const paso = 2.5 / g.porSeg;
    const trazo = (a, b, color, grosor) => {
      if (b <= a) return;
      ctx.beginPath();
      for (let s = a; s <= b + paso / 2; s += paso) { const q = Math.min(s, b); s === a ? ctx.moveTo(X(q), Y(q)) : ctx.lineTo(X(q), Y(q)); }
      ctx.strokeStyle = color; ctx.lineWidth = grosor; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
    };
    trazo(desde, t, 'rgba(243,237,228,0.95)', 2.6);
    trazo(t, hasta, 'rgba(243,237,228,0.32)', 1.6);

    // En la onda, solo los segundos: arriba lo que dura la entrada, abajo lo que dura la salida.
    // Y un anillo pequeño sobre la línea donde empieza cada nivel.
    ctx.font = `500 ${w > 700 ? 15 : 13.5}px 'Hanken Grotesk', system-ui, sans-serif`;
    ctx.textAlign = 'center';
    for (const f of plan.fases) {
      const xf = X(f.t0 + f.dur);
      if (xf > -40 && xf < w + 40) {
        ctx.fillStyle = `rgba(243,237,228,${f.t0 + f.dur <= t ? 0.45 : 0.72})`;
        if (f.tipo === 'entra') { ctx.textBaseline = 'bottom'; ctx.fillText(String(f.dur), xf, g.cresta - 11); }
        else { ctx.textBaseline = 'top'; ctx.fillText(String(f.dur), xf, g.valle + 11); }
      }
      if (f.tipo === 'entra' && f.k === 1 && f.t0 > t) {
        const xn = X(f.t0);
        if (xn > -10 && xn < w + 10) {
          ctx.fillStyle = '#2a2420'; ctx.strokeStyle = 'rgba(246,196,138,0.85)'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(xn, g.valle, 4.5, 0, 6.2832); ctx.fill(); ctx.stroke();
        }
      }
    }

    // La luz y su reflejo en el agua
    const ly = Y(Math.max(t, 0));
    const halo = ctx.createRadialGradient(g.luzX, ly, 0, g.luzX, ly, 26);
    halo.addColorStop(0, 'rgba(255,214,150,0.95)'); halo.addColorStop(0.35, 'rgba(240,168,96,0.55)'); halo.addColorStop(1, 'rgba(240,168,96,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(g.luzX, ly, 26, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#ffe9c4'; ctx.beginPath(); ctx.arc(g.luzX, ly, 6.5, 0, 6.2832); ctx.fill();

    // Reflejo en el agua: un brillo vertical muy suave bajo la luz, más vivo cuanto más alta está
    const hz = h * horizonte;
    const fuerza = 0.10 + 0.16 * ((g.valle - ly) / (g.valle - g.cresta));
    const vaiven = op.reducido ? 0 : 3 * Math.sin(reloj * 0.7);
    // Un degradado redondo estirado en vertical: sin bordes, como un brillo en el agua
    ctx.save(); ctx.translate(g.luzX + vaiven, hz + 4); ctx.scale(1, 9);
    const rf = ctx.createRadialGradient(0, 0, 0, 0, 0, 16);
    rf.addColorStop(0, `rgba(255,214,160,${fuerza.toFixed(3)})`); rf.addColorStop(1, 'rgba(255,214,160,0)');
    ctx.fillStyle = rf; ctx.fillRect(-16, 0, 32, 16); ctx.restore();
  }

  function bucle() {
    const t = segundo();
    if (inicio !== null && !terminado) {
      const f = faseEn(plan, t);
      if (f && f !== faseAnterior) {
        faseAnterior = f;
        op.alFase && op.alFase(f);
        if (f.nivel !== nivelAnterior) { nivelAnterior = f.nivel; op.alNivel && op.alNivel(f.nivel); }
      }
      op.alTick && op.alTick(t, plan.total);
      if (t >= plan.total) { terminado = true; op.alFin && op.alFin({ nivel: plan.niveles[plan.niveles.length - 1].n, segundos: plan.total }); }
    }
    pintar();
    raf = requestAnimationFrame(bucle);
  }
  raf = requestAnimationFrame(bucle);

  return {
    get plan() { return plan; },
    empezar(prepara = 0, niveles = null) { if (niveles) plan = planificar(niveles); inicio = ahora() + prepara; pausaEn = null; acumuladoPausa = 0; faseAnterior = null; nivelAnterior = 0; terminado = false; },
    pausar() { if (inicio !== null && pausaEn === null && !terminado) pausaEn = ahora(); },
    seguir() { if (pausaEn !== null) { acumuladoPausa += ahora() - pausaEn; pausaEn = null; } },
    parar() { inicio = null; pausaEn = null; terminado = false; faseAnterior = null; nivelAnterior = 0; },
    estado() { return { segundo: segundo(), total: plan.total, pausado: pausaEn !== null, terminado, fase: faseEn(plan, segundo()) }; },
    destruir() { cancelAnimationFrame(raf); ro && ro.disconnect(); },
  };
}
