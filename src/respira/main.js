import '@fontsource/newsreader/latin-400.css';
import '@fontsource/newsreader/latin-500.css';
import '@fontsource/hanken-grotesk/latin-400.css';
import '@fontsource/hanken-grotesk/latin-500.css';
import '@fontsource/hanken-grotesk/latin-600.css';
import './escena.css';
import { montarRespira } from './escena.js';
import fondoV from './img/fondo-v.webp';
import fondoH from './img/fondo-h.webp';

// Fase 1: el ejercicio solo (los avisos y la racha llegan en la fase 2)
montarRespira(document.getElementById('root'), { fondo: { v: fondoV, h: fondoH } });
