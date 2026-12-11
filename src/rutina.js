/* ───────────────── RUTINA POR TABLA (sin IA) ─────────────────
   Sustituye a la generación con IA y a la rutina de reserva.
   Catálogo y momentos del día: los del método NeoRejuvenation (los mismos
   que llevaba el prompt). Dosis: solo las que fija el método (vitamina C y
   Reishi); para el resto, la del envase. Sin marcas.

   Regla de seguridad: si la persona marca cualquier contraindicación, no se
   propone ningún suplemento. Su rutina la decide su médico y la añade ella a
   mano. Las contraindicaciones no se guardan: solo deciden esta respuesta.

   Para cambiar qué suplemento va con cada objetivo, editar `goals` en CATALOGO.
   Los ids son estables (los recordatorios y los checks dependen de ellos). */

const N = {
  desayuno: { es: "Con el desayuno.", en: "With breakfast.", fr: "Au petit-déjeuner.", de: "Zum Frühstück.", pt: "Com o café da manhã.", it: "Con la colazione.", ea: "مع الفطور." },
  cena: { es: "Con la cena.", en: "With dinner.", fr: "Au dîner.", de: "Zum Abendessen.", pt: "Com o jantar.", it: "Con la cena.", ea: "مع العشاء." },
  comida: { es: "Con comida.", en: "With food.", fr: "Pendant un repas.", de: "Zu einer Mahlzeit.", pt: "Com comida.", it: "Durante un pasto.", ea: "مع الطعام." },
  dormir: { es: "Antes de dormir.", en: "Before bed.", fr: "Avant de dormir.", de: "Vor dem Schlafengehen.", pt: "Antes de dormir.", it: "Prima di dormire.", ea: "قبل النوم." },
  envase: { es: "Sigue la dosis del envase.", en: "Follow the dose on the label.", fr: "Suivez la dose indiquée sur l'emballage.", de: "Halten Sie sich an die Dosierung auf der Packung.", pt: "Siga a dose da embalagem.", it: "Segui la dose indicata sulla confezione.", ea: "اتبع الجرعة المذكورة على العبوة." },
  vitcMax: {
    es: "Entre las dos tomas suman 2.000 mg al día, el máximo recomendado para adultos: no la sumes a otro suplemento de vitamina C.",
    en: "The two doses add up to 2,000 mg a day, the recommended maximum for adults: don't combine it with another vitamin C supplement.",
    fr: "Les deux prises font 2 000 mg par jour, le maximum recommandé pour un adulte : ne la cumulez pas avec un autre complément de vitamine C.",
    de: "Beide Einnahmen ergeben 2.000 mg pro Tag, die empfohlene Höchstmenge für Erwachsene: nicht mit einem anderen Vitamin-C-Präparat kombinieren.",
    pt: "As duas doses somam 2.000 mg por dia, o máximo recomendado para adultos: não a combine com outro suplemento de vitamina C.",
    it: "Le due dosi fanno 2.000 mg al giorno, il massimo raccomandato per un adulto: non sommarla a un altro integratore di vitamina C.",
    ea: "الجرعتان معًا 2000 ملغ يوميًا، وهو الحد الأقصى الموصى به للبالغين: لا تجمعها مع مكمل آخر لفيتامين C."
  }
};

const BASE = { es: "Base del método", en: "Core of the method", fr: "Base de la méthode", de: "Basis der Methode", pt: "Base do método", it: "Base del metodo", ea: "أساس المنهج" };

const MSG = {
  rutina: {
    es: "Tu rutina del método NeoRejuvenation para: {goals}. Las dosis son orientativas: consulta con un profesional sanitario antes de empezar.",
    en: "Your NeoRejuvenation method routine for: {goals}. Doses are a guide: check with a healthcare professional before you start.",
    fr: "Votre routine de la méthode NeoRejuvenation pour : {goals}. Les doses sont indicatives : consultez un professionnel de santé avant de commencer.",
    de: "Ihre Routine nach der NeoRejuvenation-Methode für: {goals}. Die Dosierungen sind Richtwerte: Sprechen Sie vor Beginn mit einer medizinischen Fachkraft.",
    pt: "Sua rotina do método NeoRejuvenation para: {goals}. As doses são orientativas: consulte um profissional de saúde antes de começar.",
    it: "La tua routine del metodo NeoRejuvenation per: {goals}. Le dosi sono indicative: consulta un professionista sanitario prima di iniziare.",
    ea: "روتينك وفق منهج NeoRejuvenation من أجل: {goals}. الجرعات إرشادية: استشر مختصًا صحيًا قبل البدء."
  },
  medico: {
    es: "Por lo que nos has indicado, tus suplementos los tiene que decidir tu médico. Añade aquí los que te indique y te recordaremos cada toma.",
    en: "Given what you told us, your supplements should be decided by your doctor. Add the ones they recommend here and we'll remind you of every dose.",
    fr: "D'après ce que vous nous avez indiqué, c'est votre médecin qui doit choisir vos compléments. Ajoutez ici ceux qu'il vous indique et nous vous rappellerons chaque prise.",
    de: "Nach Ihren Angaben sollte Ihre Ärztin oder Ihr Arzt Ihre Nahrungsergänzungsmittel festlegen. Fügen Sie hier die empfohlenen hinzu, und wir erinnern Sie an jede Einnahme.",
    pt: "Pelo que você nos disse, seus suplementos devem ser definidos pelo seu médico. Adicione aqui os que ele indicar e vamos lembrar você de cada dose.",
    it: "In base a quanto ci hai indicato, i tuoi integratori deve deciderli il tuo medico. Aggiungi qui quelli che ti indica e ti ricorderemo ogni assunzione.",
    ea: "بناءً على ما أخبرتنا به، يجب أن يحدد طبيبك مكملاتك. أضف هنا ما يصفه لك وسنذكّرك بكل جرعة."
  }
};

/* Cada entrada: nombre por idioma, dosis, frecuencia, tomas (franja + notas)
   y objetivos con los que entra. base: entra siempre (sin contraindicaciones). */
export const CATALOGO = [
  { id: "vitc", base: true, dose: "1000 mg", freq: "daily",
    name: { es: "Vitamina C", en: "Vitamin C", fr: "Vitamine C", de: "Vitamin C", pt: "Vitamina C", it: "Vitamina C", ea: "فيتامين C" },
    tomas: [["morning", ["desayuno", "vitcMax"]], ["night", ["cena"]]] },
  { id: "reishi", base: true, dose: "1500 mg", freq: "daily",
    name: { es: "Reishi", en: "Reishi", fr: "Reishi", de: "Reishi", pt: "Reishi", it: "Reishi", ea: "ريشي" },
    tomas: [["morning", ["comida"]], ["night", ["comida"]]] },
  { id: "resv", goals: ["antiaging"], dose: "", freq: "daily",
    name: { es: "Resveratrol", en: "Resveratrol", fr: "Resvératrol", de: "Resveratrol", pt: "Resveratrol", it: "Resveratrolo", ea: "ريسفيراترول" },
    tomas: [["morning", ["desayuno", "envase"]]] },
  { id: "sod", goals: ["antiaging"], dose: "", freq: "daily",
    name: { es: "SOD (superóxido dismutasa)", en: "SOD (superoxide dismutase)", fr: "SOD (superoxyde dismutase)", de: "SOD (Superoxiddismutase)", pt: "SOD (superóxido dismutase)", it: "SOD (superossido dismutasi)", ea: "SOD (سوبر أكسيد ديسموتاز)" },
    tomas: [["morning", ["desayuno", "envase"]]] },
  { id: "cordy", goals: ["energy"], dose: "", freq: "daily",
    name: { es: "Cordyceps", en: "Cordyceps", fr: "Cordyceps", de: "Cordyceps", pt: "Cordyceps", it: "Cordyceps", ea: "كورديسيبس" },
    tomas: [["night", ["cena", "envase"]]] },
  { id: "shiimai", goals: ["immune"], dose: "", freq: "daily",
    name: { es: "Shiitake y maitake", en: "Shiitake and maitake", fr: "Shiitaké et maïtaké", de: "Shiitake und Maitake", pt: "Shiitake e maitake", it: "Shiitake e maitake", ea: "شيتاكي ومايتاكي" },
    tomas: [["morning", ["desayuno", "envase"]]] },
  { id: "om3", goals: ["brain", "cardiovascular"], dose: "", freq: "daily",
    name: { es: "Omega-3", en: "Omega-3", fr: "Oméga-3", de: "Omega-3", pt: "Ômega-3", it: "Omega-3", ea: "أوميغا 3" },
    tomas: [["night", ["cena", "envase"]]] },
  { id: "ah", goals: ["skin", "joints"], dose: "", freq: "daily",
    name: { es: "Ácido hialurónico", en: "Hyaluronic acid", fr: "Acide hyaluronique", de: "Hyaluronsäure", pt: "Ácido hialurônico", it: "Acido ialuronico", ea: "حمض الهيالورونيك" },
    tomas: [["night", ["dormir", "envase"]]] },
  { id: "colmg", goals: ["skin", "hair", "joints", "stress"], dose: "", freq: "alternate",
    name: { es: "Colágeno con magnesio", en: "Collagen with magnesium", fr: "Collagène et magnésium", de: "Kollagen mit Magnesium", pt: "Colágeno com magnésio", it: "Collagene con magnesio", ea: "كولاجين مع مغنيسيوم" },
    tomas: [["night", ["cena", "envase"]]] },
  { id: "cola", goals: ["hair"], dose: "", freq: "daily",
    name: { es: "Cola de caballo con vitaminas B", en: "Horsetail with B vitamins", fr: "Prêle et vitamines B", de: "Schachtelhalm mit B-Vitaminen", pt: "Cavalinha com vitaminas B", it: "Equiseto con vitamine B", ea: "ذيل الحصان مع فيتامينات B" },
    tomas: [["morning", ["desayuno", "envase"]]] },
  { id: "cardo", goals: ["detox"], dose: "", freq: "daily",
    name: { es: "Cardo mariano", en: "Milk thistle", fr: "Chardon-Marie", de: "Mariendistel", pt: "Cardo-mariano", it: "Cardo mariano", ea: "شوك الحليب" },
    tomas: [["morning", ["desayuno", "envase"]]] },
  { id: "granada", goals: ["cardiovascular"], dose: "", freq: "2-3weekly",
    name: { es: "Granada", en: "Pomegranate", fr: "Grenade", de: "Granatapfel", pt: "Romã", it: "Melograno", ea: "الرمان" },
    tomas: [["morning", ["desayuno", "envase"]]] }
];

const MAX_OPCIONALES = 6; // 2 de base + 6 = 8 suplementos como mucho (regla del método)
const SUFIJO = { morning: "am", afternoon: "pm1", night: "pm" };

const en = (map, lang) => map[lang] || map.es;

/* goals: ids elegidos (en orden de elección). conds: ids de contraindicaciones.
   goalLabels: { id: etiqueta } en el idioma de la persona. */
export function crearRutina(goals, conds, lang, goalLabels) {
  const vacia = { morning: [], afternoon: [], night: [] };
  const conRiesgo = (conds || []).some(c => c && c !== "none");
  if (conRiesgo) {
    return { routine: vacia, personalMessage: en(MSG.medico, lang), warnings: [], source: "medico" };
  }

  const elegidos = goals || [];
  // Opcionales que encajan con algún objetivo: primero los que cubren más
  // objetivos, luego en el orden del catálogo. Máximo MAX_OPCIONALES.
  const opcionales = CATALOGO
    .map((s, i) => ({ s, i, n: (s.goals || []).filter(g => elegidos.includes(g)).length }))
    .filter(x => !x.s.base && x.n > 0)
    .sort((a, b) => b.n - a.n || a.i - b.i)
    .slice(0, MAX_OPCIONALES)
    .map(x => x.s);
  const incluidos = new Set([...CATALOGO.filter(s => s.base), ...opcionales].map(s => s.id));

  const routine = { morning: [], afternoon: [], night: [] };
  CATALOGO.filter(s => incluidos.has(s.id)).forEach(s => {
    const motivos = s.base ? [en(BASE, lang)] : (s.goals || []).filter(g => elegidos.includes(g)).map(g => goalLabels[g]).filter(Boolean);
    s.tomas.forEach(([franja, notas]) => {
      routine[franja].push({
        id: s.id + "-" + SUFIJO[franja],
        name: en(s.name, lang),
        dose: s.dose,
        brand: "",
        benefits: motivos,
        notes: notas.map(k => en(N[k], lang)).join(" "),
        frequency: s.freq
      });
    });
  });

  const nombres = elegidos.map(g => goalLabels[g]).filter(Boolean).join(", ");
  return { routine, personalMessage: en(MSG.rutina, lang).replace("{goals}", nombres), warnings: [], source: "tabla" };
}
