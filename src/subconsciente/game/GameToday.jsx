import { useEffect, useRef } from "react";
import { mountGame } from "./core.js";

/* Pantalla de hoy. El dibujo y los gestos viven en core.js (sin React); este componente
   solo lo monta una vez, le pasa el modelo en cada cambio y le presta las acciones de la app. */
const ACTIONS = ["onCheck", "onMantra", "onTimes", "onReminders", "onPause", "onEnablePush", "onIntroSeen", "onTourSeen", "onOnboarded", "onCreate", "onRename", "onClose", "onOpen", "onExit"];

export default function GameToday({ model, api }) {
  const host = useRef(null);
  const game = useRef(null);
  const apiRef = useRef(api);
  apiRef.current = api;

  useEffect(() => {
    const proxy = {};
    // Devuelve lo que devuelva la app (onCreate da el id del vaso nuevo)
    ACTIONS.forEach((k) => { proxy[k] = (...args) => { const f = apiRef.current[k]; return f ? f(...args) : undefined; }; });
    game.current = mountGame(host.current, proxy);
    return () => { if (game.current) game.current.destroy(); game.current = null; };
  }, []);

  useEffect(() => { if (game.current) game.current.update(model); });

  return <div ref={host} style={{ position: "fixed", top: 0, right: 0, bottom: 0, left: 0, zIndex: 20, background: "#0e1430" }} />;
}
