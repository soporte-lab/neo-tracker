/* Respira · puente con la página de la app (iframe ↔ WordPress), como el de Subconsciente.
 * Fuera de la app (la landing, o abierto suelto) no hay puente: todo devuelve null y el ejercicio funciona igual.
 */
const APP = 'https://neorejuvenation.app';

export function crearPuente(lang = 'es') {
  const dentro = typeof window !== 'undefined' && window.parent && window.parent !== window;
  let origen = '*';
  try { if (document.referrer) origen = new URL(document.referrer).origin; } catch (e) {}
  const pendientes = {};
  let disponible = null, saludo = null;

  const enviar = (type, payload, espera = 15000) => new Promise((ok, no) => {
    if (!dentro) { no(new Error('fuera')); return; }
    if (disponible === false) { no(new Error('sin-puente')); return; }
    const requestId = Math.random().toString(36).slice(2) + Date.now().toString(36);
    const reloj = setTimeout(() => { delete pendientes[requestId]; no(new Error('tiempo')); }, espera);
    pendientes[requestId] = { ok, no, reloj };
    try { window.parent.postMessage({ type, requestId, payload }, origen); }
    catch (e) { clearTimeout(reloj); delete pendientes[requestId]; no(e); }
  });

  if (dentro) {
    window.addEventListener('message', (ev) => {
      if (ev.source !== window.parent || !ev.data || typeof ev.data !== 'object') return;
      const { type, requestId } = ev.data;
      if (typeof type !== 'string' || (type.indexOf('nrr-') !== 0 && type.indexOf('nrp-') !== 0)) return;
      if (ev.origin && ev.origin !== 'null') origen = ev.origin;
      const p = pendientes[requestId];
      if (!p) return;
      clearTimeout(p.reloj); delete pendientes[requestId];
      if (ev.data.ok === false) p.no(new Error(ev.data.error || 'error')); else p.ok(ev.data.data ?? null);
    });
  }

  const conectar = () => saludo || (saludo = (async () => {
    if (!dentro) { disponible = false; return false; }
    try { await enviar('nrr-ping', null, 2500); disponible = true; } catch (e) { disponible = false; }
    return disponible;
  })());
  const tras = (fn) => conectar().then((si) => (si ? fn().catch(() => null) : null));
  const zona = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; } };

  return {
    dentro, conectar,
    estado: () => tras(() => enviar('nrr-estado', { tz: zona() }, 7000)),
    hecho: (minutos) => tras(() => enviar('nrr-hecho', { minutos, tz: zona() })),
    recordatorio: (activo, hora) => tras(() => enviar('nrr-recordatorio', { activo, hora, tz: zona() })),
    avisos: () => tras(() => enviar('nrp-status', null, 5000)),
    // Si hay que pedir permiso, la página de la app enseña su botón (el permiso solo puede pedirse con un toque allí)
    activarAvisos: () => tras(() => enviar('nrp-enable', null, 180000)),
    // Llevar la página de la app a otra ruta suya, en el idioma en que está
    ir(ruta) { try { window.top.location.href = (origen !== '*' ? origen : APP) + (lang && lang !== 'es' ? '/' + lang : '') + ruta; } catch (e) {} },
    salir() { this.ir('/home/'); },
  };
}
