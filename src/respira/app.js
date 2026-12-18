/* Respira dentro de la app: volver, días seguidos y recordatorio diario (módulo VII: «a la misma hora cada día»).
 *
 * Con NeoRejuvenation 3.0 el ejercicio se usa sin más: no se enseña nada del recordatorio.
 * Con cuenta gratuita (estado.exige), antes de empezar hay que activar el recordatorio diario:
 * la pantalla de inicio enseña la tarjeta en lugar del botón de empezar hasta que esté puesto.
 * Si la app no contesta, el ejercicio se abre igual.
 */
import './app.css';

export const TEXTOS_APP_ES = {
  volver: 'Volver a la app',
  racha: (n) => (n === 1 ? 'Primer día hecho.' : `Llevas ${n} días seguidos.`),
  modulo: 'Leer el módulo del nervio vago',
  landingTexto: 'Con tu cuenta gratis, la app te avisa cada día a tu hora y puedes ver el vídeo de Antonio y leer el módulo completo.',
  landingBoton: 'Crear mi cuenta gratis',
  puertaTitulo: 'Activa tu recordatorio para empezar',
  puertaTexto: 'Este ejercicio funciona haciéndolo cada día a la misma hora. Elige la tuya y te avisamos.',
  recTitulo: 'Recordatorio diario',
  recHora: 'Hora del aviso',
  recActivar: 'Activar recordatorio',
  recGuardar: 'Guardar hora',
  recQuitar: 'Quitar recordatorio',
  recCerrar: 'Cerrar',
  recPuesto: (h) => `Aviso diario a las ${h}`,
  recCambiar: 'Cambiar',
  recQuitado: 'Recordatorio quitado. Para empezar hay que volver a activarlo.',
  recBloqueado: 'Los avisos están bloqueados en este dispositivo. Permítelos en los ajustes y vuelve a intentarlo.',
  recInstalar: 'En iPhone, el aviso necesita la app instalada: toca Compartir, «Añadir a pantalla de inicio» y ábrela desde el icono.',
  recSinSoporte: 'Este navegador no admite avisos. Abre la app en otro navegador o en el móvil.',
  recSinAvisos: 'No se han activado los avisos. Puedes intentarlo otra vez.',
  recError: 'No se ha podido guardar. Inténtalo otra vez.',
};

function el(tag, clase, texto) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto != null) e.textContent = texto;
  return e;
}
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
/** La hora de ahora, redondeada a cinco minutos: la que se propone para el aviso. */
export function horaPropuesta(ahora = new Date()) {
  const m = Math.round((ahora.getHours() * 60 + ahora.getMinutes()) / 5) * 5 % 1440;
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
}

/** Devuelve lo que la escena necesita ({ pieFin, alTerminar }) y `montar(raiz)` para lo de la pantalla de inicio. */
export function crearApp(puente, T = TEXTOS_APP_ES, lang = 'es') {
  let estado = null;                       // { exige, curso, rec: { activo, hora }, racha, hoy }, o null si la app no contesta
  let avisos = null;                       // { supported, permission, subscribed, needsInstall }
  let raiz = null, editando = false;

  const racha = el('p', 'rsa-racha'); racha.hidden = true;
  // Con el curso gratuito (cuentas registradas desde la landing), al terminar: el módulo VII (no existe en árabe)
  const modulo = el('button', 'rsa-modulo', T.modulo); modulo.type = 'button'; modulo.hidden = true;
  modulo.addEventListener('click', () => puente.ir('/nr30/m07/'));

  // Tarjeta del recordatorio (solo cuentas gratuitas)
  const caja = el('div', 'rsa-rec'); caja.hidden = true;
  const titulo = el('p', 'rsa-rec-t');
  const texto = el('p', 'rsa-rec-x', T.puertaTexto);
  const fila = el('div', 'rsa-rec-f');
  const etiqueta = el('label', 'rsa-rec-l', T.recHora);
  const hora = el('input', 'rsa-rec-h'); hora.type = 'time'; hora.step = '300'; hora.id = 'rsa-hora'; etiqueta.htmlFor = hora.id;
  const boton = el('button', 'rsa-rec-b'); boton.type = 'button';
  fila.append(etiqueta, hora, boton);
  const nota = el('p', 'rsa-rec-n'); nota.setAttribute('role', 'status');
  const pie = el('div', 'rsa-rec-p');
  const quitar = el('button', 'rsa-rec-q', T.recQuitar); quitar.type = 'button';
  const cerrar = el('button', 'rsa-rec-q', T.recCerrar); cerrar.type = 'button';
  pie.append(quitar, cerrar);
  caja.append(titulo, texto, fila, nota, pie);

  // Con el recordatorio puesto: una línea bajo el botón de empezar
  const linea = el('p', 'rsa-linea'); linea.hidden = true;
  const lineaTxt = el('span');
  const cambiar = el('button', 'rsa-linea-b', T.recCambiar); cambiar.type = 'button';
  linea.append(lineaTxt, cambiar);

  const puesto = () => !!(estado && estado.rec && estado.rec.activo && HORA.test(estado.rec.hora) && (!avisos || avisos.subscribed));

  function pinta(mensaje) {
    if (estado && estado.racha > 0) { racha.textContent = T.racha(estado.racha); racha.hidden = false; } else racha.hidden = true;
    const exige = !!(estado && estado.exige), ok = puesto();
    modulo.hidden = !(estado && estado.curso && lang !== 'ea');
    const cerrada = exige && (!ok || editando);
    if (raiz) raiz.dataset.puerta = cerrada ? 'cerrada' : 'abierta';
    caja.hidden = !cerrada;
    linea.hidden = !(exige && ok && !editando);
    if (cerrada) {
      titulo.textContent = ok ? T.recTitulo : T.puertaTitulo;
      texto.hidden = ok;
      boton.textContent = ok ? T.recGuardar : T.recActivar;
      pie.hidden = !ok;
      if (document.activeElement !== hora) hora.value = (estado.rec && HORA.test(estado.rec.hora)) ? estado.rec.hora : (hora.value || horaPropuesta());
      nota.textContent = mensaje || '';
    } else if (exige) {
      lineaTxt.textContent = T.recPuesto(estado.rec.hora) + ' · ';
    }
  }
  const ocupa = (si) => { boton.disabled = si; quitar.disabled = si; cerrar.disabled = si; hora.disabled = si; };

  async function guardar() {
    if (!HORA.test(hora.value)) { hora.focus(); return; }
    ocupa(true);
    try {
      let av = await puente.avisos();
      if (!av) { pinta(T.recError); return; }
      avisos = av;
      if (av.needsInstall) { pinta(T.recInstalar); return; }
      if (!av.supported) { pinta(T.recSinSoporte); return; }
      if (av.permission === 'denied') { pinta(T.recBloqueado); return; }
      if (!av.subscribed) {
        av = await puente.activarAvisos();
        if (av) avisos = av;
        if (!av || !av.subscribed) { pinta(av && av.permission === 'denied' ? T.recBloqueado : T.recSinAvisos); return; }
      }
      const nuevo = await puente.recordatorio(true, hora.value);
      if (!nuevo) { pinta(T.recError); return; }
      estado = nuevo; editando = false; pinta();
      const empezar = raiz && raiz.querySelector('.rsp-inicio .rsp-boton');
      if (empezar) empezar.focus({ preventScroll: true });
    } finally { ocupa(false); }
  }
  async function retirar() {
    ocupa(true);
    try {
      const nuevo = await puente.recordatorio(false, hora.value);
      if (!nuevo) { pinta(T.recError); return; }
      estado = nuevo; editando = false; pinta(T.recQuitado);
    } finally { ocupa(false); }
  }
  boton.addEventListener('click', guardar);
  quitar.addEventListener('click', retirar);
  cerrar.addEventListener('click', () => { editando = false; pinta(); });
  cambiar.addEventListener('click', () => { editando = true; pinta(); hora.focus({ preventScroll: true }); });

  return {
    pieFin(div) { div.append(racha, modulo); },
    alTerminar(r) {
      puente.hecho(r && r.segundos > 450 ? 10 : 5).then((e) => { if (e) { estado = e; pinta(); } });
    },
    montar(nodo) {
      raiz = nodo;
      raiz.dataset.puerta = 'cargando';                    // hasta saber si hace falta el recordatorio, sin botón de empezar
      const volver = el('button', 'rsa-volver', T.volver); volver.type = 'button';
      volver.addEventListener('click', () => puente.salir());
      raiz.append(volver);
      const inicio = raiz.querySelector('.rsp-inicio'), salud = inicio && inicio.querySelector('.rsp-salud');
      if (inicio) { inicio.insertBefore(caja, salud); inicio.insertBefore(linea, salud); }
      return Promise.all([puente.estado(), puente.avisos()]).then(([e, av]) => { estado = e; avisos = av; pinta(); });
    },
  };
}
