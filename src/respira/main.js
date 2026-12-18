import '@fontsource/newsreader/latin-400.css';
import '@fontsource/newsreader/latin-500.css';
import '@fontsource/hanken-grotesk/latin-400.css';
import '@fontsource/hanken-grotesk/latin-500.css';
import '@fontsource/hanken-grotesk/latin-600.css';
import './escena.css';
import { montarRespira } from './escena.js';
import fondoV from './img/fondo-v.webp';
import fondoH from './img/fondo-h.webp';

import { crearPuente } from './puente.js';
import { crearApp } from './app.js';
import { idiomaDe, textosDe } from './textos.js';

// Dentro de la app (?app=1, en un iframe de su página) se añaden volver, días seguidos y, con cuenta gratuita,
// el recordatorio diario obligatorio.
// En cualquier otro sitio, el ejercicio solo.
// El idioma llega en la dirección (?lang=): la app lo saca de la ruta de su página (/en/, /fr/...).
const consulta = new URLSearchParams(location.search);
const lang = idiomaDe(consulta.get('lang'));
const T = textosDe(lang);
document.documentElement.lang = lang === 'ea' ? 'ar' : lang;
document.documentElement.dir = lang === 'ea' ? 'rtl' : 'ltr';

const puente = crearPuente(lang);
const enApp = puente.dentro && consulta.get('app') === '1';
const app = enApp ? crearApp(puente, T, lang) : null;
// En la landing (?landing=1, dentro de su página): portada corta y, al terminar, el botón para crear la cuenta gratis.
// El botón avisa a la página, que es la que sabe adónde lleva (con los parámetros de la campaña).
const enLanding = !enApp && puente.dentro && consulta.get('landing') === '1';
const pieLanding = (div) => {
  const txt = document.createElement('p'); txt.className = 'rsl-txt'; txt.textContent = T.landingTexto;
  const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'rsp-boton rsl-cta'; bt.textContent = T.landingBoton;
  bt.addEventListener('click', () => { try { window.parent.postMessage({ type: 'nrr-landing-cta' }, '*'); } catch (e) {} });
  div.append(txt, bt);
};
const escena = montarRespira(document.getElementById('root'), {
  fondo: { v: fondoV, h: fondoH },
  textos: T,
  pieFin: app ? app.pieFin : (enLanding ? pieLanding : undefined),
  alTerminar: app ? app.alTerminar : undefined,
});
if (app) app.montar(escena.raiz);
if (enLanding) escena.raiz.classList.add('rsp--landing');
