/* Subconsciente: pantalla de hoy (vaso, papel, frase única, mantra, menú, camino y avisos).
   Va dentro de un shadow root para que sus estilos no toquen el resto de la app.
   La app le pasa los datos con update(modelo) y recibe lo que hace el alumno por las funciones de api:
   onCheck(id, 'am'|'pm'), onMantra(minutos), onTimes({am,pm}), onReminders(bool), onPause(bool), onEnablePush(), onIntroSeen(), onTourSeen(),
   onCreate({text,kind}) -> id | null, onRename(id, {text,kind}), onClose(id, motivo),
   onOnboarded({answers,roots,text,kind}) -> id | null (fin del inicio: guarda el test y crea el primer vaso),
   onOpen('manage'|'progress'|'method'), onExit().
   Generado a partir del prototipo (public/prototipo-subconsciente): los cambios de dibujo o textos se hacen allí. */

const CSS = "/* Plan: el vaso es la pantalla. Arriba, tus vasos en pequeño a la izquierda y, a la derecha, tus avisos y el menú; abajo, una sola frase con lo que toca ahora, apoyada en la mesa. Dos luces: amanecer y noche. Tipos de la app: Oswald para titulares, Inter para el resto. */\n:host{display:block;height:100%;--brand:#0f6e56;--brand-2:#5DCAA5;--mind:#534ab7;--gold:#e8a93c;--f-display:'Oswald','Arial Narrow',sans-serif;--f-body:'Inter',system-ui,-apple-system,'Segoe UI',sans-serif;--f-hand:'Caveat','Bradley Hand','Segoe Print',cursive}\nbutton{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}\n[hidden]{display:none!important}\n:focus-visible{outline:2px solid var(--mind);outline-offset:3px;border-radius:8px}\n@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}\n.app{--bg-a:#d6e7f0;--bg-b:#fde8d2;--surf-a:#f3e3cb;--surf-b:#e7d1ae;--fg:rgba(0,19,35,.92);--fg-soft:#36424f;--fg-mute:#525d6c;--line:rgba(0,19,35,.16);--chip:rgba(255,255,255,.55);--chip-on:#fff;--accent:#0f6e56;--on-accent:#fff;--veil:rgba(240,246,249,.95);--card:#fff;--w-clean:#5fb7a7;--w-murk:#9a95a6;--pend:#b45309;color-scheme:light;\n  position:relative;height:100%;max-width:520px;margin:0 auto;display:flex;flex-direction:column;color:var(--fg);\n  background:linear-gradient(180deg,var(--bg-a) 0%,var(--bg-b) 46%);\n  transition:--bg-a 1.3s ease,--bg-b 1.3s ease,--surf-a 1.3s ease,--surf-b 1.3s ease,color .8s ease;\n  padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);box-sizing:border-box}\n.app.is-pm{--bg-a:#141338;--bg-b:#2b2769;--surf-a:#242158;--surf-b:#16143c;--fg:#eeedfe;--fg-soft:#cbc7f1;--fg-mute:#938fc6;--line:rgba(238,237,254,.15);--chip:rgba(238,237,254,.08);--chip-on:rgba(238,237,254,.2);--accent:#8fe0c4;--on-accent:#12113a;--veil:rgba(22,20,60,.9);--card:#29265f;--w-clean:#8b9dff;--w-murk:#5b5784;--pend:#ffb27a;color-scheme:dark}\n.lbl{font-size:12.5px;font-weight:600;color:var(--fg-mute)}\n.top{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 8px 2px 16px;min-height:56px;box-sizing:border-box}\n.top-l{display:flex;align-items:center;min-width:0}\n.top-r{display:flex;align-items:center;flex:0 0 auto}\n.ic{position:relative;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;color:var(--fg)}\n.ic svg{width:25px;height:25px}\n/* El número del sobre: vasos nuevos cuyo papel aún no tiene nombre */\n.badge{position:absolute;top:5px;right:3px;min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;border-radius:999px;background:#d64545;color:#fff;font-size:11px;font-weight:700;line-height:18px;text-align:center;box-shadow:0 0 0 2px var(--bg-a)}\n.app.celebrate #btn-menu{animation:pop .7s cubic-bezier(.3,1.6,.5,1)}\n@keyframes pop{0%{transform:scale(1)}45%{transform:scale(1.28);color:var(--gold)}100%{transform:scale(1)}}\n.back{display:flex;align-items:center;gap:2px;min-height:44px;font-size:15px;font-weight:600}\n.back svg{width:19px;height:19px}\n/* Tus vasos en pequeño: agua limpia si ya está anotado este tramo, turbia si falta. El punteado añade otro. */\n.vasos-top{display:flex;align-items:center;margin-left:-8px}\n.vt{position:relative;display:grid;place-items:center;width:36px;height:44px;border-radius:12px}\n.vt svg{width:22px;height:28px;overflow:visible}\n.vt .g{fill:var(--chip);stroke:var(--fg-mute);stroke-width:1.4;stroke-linejoin:round}\n.vt .w{fill:var(--w-murk);transition:fill .5s ease}\n.vt .h{fill:none;stroke:rgba(255,255,255,.75);stroke-width:1.2;stroke-linecap:round}\n.vt .sp{fill:rgba(40,34,60,.55)}\n.vt.done .w{fill:var(--w-clean)}\n.vt.done .sp{display:none}\n.vt[aria-current=\"true\"] .g{stroke:var(--fg);stroke-width:1.9}\n.vt[aria-current=\"true\"]::after{content:\"\";position:absolute;bottom:2px;left:50%;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:var(--accent)}\n.vt.add .g{fill:none;stroke-dasharray:2.4 2.2}\n.vt.add .plus{fill:none;stroke:var(--fg-mute);stroke-width:1.7;stroke-linecap:round}\n.view{flex:1;min-height:0;display:flex;flex-direction:column}\n#view-hoy{overflow-y:auto;overscroll-behavior:contain}\n#view-hoy>*{flex-shrink:0}\n.scene{position:relative;flex:1;min-height:200px;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}\n.sky-light{position:absolute;width:260px;height:260px;border-radius:50%;right:-84px;top:61%;transform:translateY(-50%);background:radial-gradient(circle,#fffaf0 0 11%,rgba(255,226,160,.9) 12% 19%,rgba(255,214,150,.36) 36%,transparent 68%);transition:all 1.3s ease}\n.is-pm .sky-light{top:25%;right:34px;width:96px;height:96px;background:radial-gradient(circle,#f1eeff 0 25%,rgba(200,192,255,.3) 44%,transparent 70%)}\n.stars{position:absolute;top:0;right:0;bottom:40%;left:0;opacity:0;transition:opacity 1.3s ease;background:radial-gradient(1.4px 1.4px at 12% 22%,#fff 99%,transparent),radial-gradient(1px 1px at 31% 9%,#fff 99%,transparent),radial-gradient(1.6px 1.6px at 47% 31%,#fff 99%,transparent),radial-gradient(1px 1px at 58% 14%,#fff 99%,transparent),radial-gradient(1.2px 1.2px at 22% 47%,#fff 99%,transparent),radial-gradient(1px 1px at 70% 41%,#fff 99%,transparent),radial-gradient(1.3px 1.3px at 8% 62%,#fff 99%,transparent)}\n.is-pm .stars{opacity:.75}\n.surface{position:absolute;left:0;right:0;bottom:0;height:38%;background:linear-gradient(180deg,var(--surf-a),var(--surf-b));box-shadow:inset 0 1px 0 rgba(255,255,255,.6);overflow:hidden}\n.surface::before{content:\"\";position:absolute;right:-12%;top:-40%;width:74%;height:130%;background:radial-gradient(closest-side,rgba(255,238,196,.7),transparent);transition:opacity 1.3s ease}\n.is-pm .surface{box-shadow:inset 0 1px 0 rgba(238,237,254,.14)}\n.is-pm .surface::before{opacity:.12}\n.paper{position:absolute;left:var(--px,40%);top:var(--py,78%);width:var(--pw,150px);height:var(--pw,150px);transform:translate(-50%,-50%) perspective(680px) rotateX(63deg) rotateZ(-5deg);\n  background:linear-gradient(90deg,transparent 49.5%,rgba(90,90,95,.13) 50%,transparent 50.5%),linear-gradient(0deg,transparent 49.5%,rgba(90,90,95,.13) 50%,transparent 50.5%),linear-gradient(160deg,#fff,#f4f2ea);\n  border:1px solid #e3e0d6;border-radius:3px;box-shadow:0 22px 28px rgba(40,30,20,.2);display:flex;align-items:flex-end;justify-content:center;overflow:hidden;transition:filter 1.3s ease}\n.is-pm .paper{filter:brightness(.78) saturate(.9)}\n.paper .pt{font-family:var(--f-hand);font-weight:600;color:#33406e;font-size:calc(var(--pw,150px)*var(--pf,.2));line-height:1;text-align:center;padding:0 8% 9%;transform:rotate(-2deg);max-width:100%;box-sizing:border-box;overflow-wrap:anywhere}\n.paper.blank .pt{opacity:.42}\n.paper .pen{display:inline-block;width:.4em;height:.4em;vertical-align:.04em;opacity:.5}\n/* Toque sobre la parte del papel que asoma bajo el vaso: abre «Tu papel» para cambiar lo escrito */\n.paper-btn{position:absolute;z-index:1;border-radius:10px}\n#cv{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;display:block;touch-action:none}\n.mantra-layer{position:absolute;top:0;right:0;bottom:0;left:0;z-index:4;background:var(--veil);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;flex-direction:column;align-items:center;gap:14px;padding:16px 24px;text-align:center;animation:fade .35s ease;overflow-y:auto}\n/* Centrado que no recorta: si no cabe, empieza arriba y se puede desplazar */\n.intro::before,.intro::after{content:\"\";flex:1 1 0;min-height:0;margin:-9px 0}\n.mantra-layer>*{margin-top:auto;margin-bottom:auto}\n@keyframes fade{from{opacity:0}to{opacity:1}}\n.formula{max-width:300px;display:flex;flex-direction:column;gap:14px;align-items:center}\n.formula q{font-family:var(--f-hand);font-size:27px;line-height:1.15;quotes:none;color:var(--fg)}\n.pulse{position:relative;width:min(46vw,190px);height:min(46vw,190px);flex:0 0 auto}\n.pulse svg{position:absolute;top:0;left:0;width:100%;height:100%}\n.pulse .orb{position:absolute;top:17%;right:17%;bottom:17%;left:17%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#b7efd9,var(--brand-2) 45%,var(--brand) 100%);box-shadow:0 0 44px rgba(93,202,165,.55);animation:breathe 8s ease-in-out infinite}\n.is-pm .pulse .orb{background:radial-gradient(circle at 35% 30%,#dcd8ff,#8f87e8 45%,#534ab7 100%);box-shadow:0 0 44px rgba(143,135,232,.6)}\n@keyframes breathe{0%,100%{transform:scale(.8)}50%{transform:scale(1)}}\n.pulse b{position:absolute;top:0;right:0;bottom:0;left:0;display:grid;place-items:center;font-family:var(--f-display);font-weight:600;font-size:22px;color:#fff;text-shadow:0 1px 8px rgba(0,0,0,.25)}\n.mantra-time{font-family:var(--f-display);font-size:30px;font-weight:500;font-variant-numeric:tabular-nums;line-height:1}\n.mantra-time small{display:block;font-family:var(--f-body);font-size:11px;color:var(--fg-mute);margin-top:6px;font-weight:500}\n.btn{font-size:15.5px;font-weight:700;padding:13px 28px;border-radius:14px;background:var(--accent);color:var(--on-accent);min-height:48px}\n.btn.ghost{background:transparent;color:var(--fg);border:1px solid var(--line)}\n/* La frase de abajo va apoyada en la mesa: mismo color que el final de la superficie */\n.dock{padding:12px 20px 16px;display:flex;flex-direction:column;gap:12px;background:var(--surf-b)}\n.now{display:flex;flex-direction:column;min-height:144px}\n.now-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}\n.now h2{margin:0;font-family:var(--f-display);font-weight:600;font-size:26px;line-height:1.14;text-wrap:balance}\n.help{flex:0 0 auto;width:32px;height:32px;border-radius:50%;border:1.5px solid var(--line);font-size:14px;font-weight:700;color:var(--fg-soft)}\n.hint{margin:5px 0 0;font-size:15px;line-height:1.4;color:var(--fg-soft);max-width:36ch}\n.now-acts{display:flex;align-items:center;gap:14px;min-height:36px}\n.skip{font-size:13px;color:var(--fg-soft);text-decoration:underline;text-underline-offset:3px;min-height:36px}\n.next{margin-top:6px;font-size:14px;font-weight:700;padding:9px 16px;border-radius:12px;background:var(--accent);color:var(--on-accent);min-height:40px}\n.mantra-bar{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;text-align:left;padding:8px 10px;border-radius:999px;background:var(--chip);border:1px solid var(--line);min-height:56px;transition:background .5s ease,color .5s ease,border-color .5s ease}\n.mantra-bar .mini{width:38px;height:38px;border-radius:50%;flex:0 0 auto;background:radial-gradient(circle at 35% 30%,#b7efd9,var(--brand-2) 45%,var(--brand));animation:breathe 8s ease-in-out infinite}\n.is-pm .mantra-bar .mini{background:radial-gradient(circle at 35% 30%,#dcd8ff,#8f87e8 45%,#534ab7)}\n.mantra-bar .mb-txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}\n.mantra-bar b{font-size:15px;font-weight:600}\n.mantra-bar small{font-size:12px;color:var(--fg-mute);font-variant-numeric:tabular-nums}\n.mantra-bar .play{flex:0 0 auto;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:var(--accent);color:var(--on-accent)}\n.mantra-bar .play svg{width:15px;height:15px;margin-left:2px}\n/* Cuando ya está el vaso, lo que toca es el mantra: la barra pasa a ser lo destacado */\n.app.turn-mantra .mantra-bar{background:var(--accent);color:var(--on-accent);border-color:transparent}\n.app.turn-mantra .mantra-bar small{color:inherit;opacity:.82}\n.app.turn-mantra .mantra-bar .play{background:var(--on-accent);color:var(--accent)}\n.app.turn-mantra .mantra-bar .mini{box-shadow:0 0 0 3px rgba(255,255,255,.25)}\n.intro{position:absolute;top:0;right:0;bottom:0;left:0;z-index:5;background:var(--veil);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:flex;flex-direction:column;align-items:center;gap:18px;padding:24px 26px;text-align:center;animation:fade .35s ease;overflow-y:auto}\n.intro:focus{outline:none}\n.intro h2{font-family:var(--f-display);font-weight:600;font-size:30px;line-height:1.1;margin:0;max-width:15ch;text-wrap:balance}\n.intro-ico{width:54px;height:54px;color:var(--accent);flex:0 0 auto}\n.intro ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px;max-width:310px;text-align:left;counter-reset:n}\n.intro li{display:flex;gap:12px;align-items:flex-start;font-size:15px;line-height:1.4;counter-increment:n}\n.intro li::before{content:counter(n);flex:0 0 auto;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--accent);color:var(--on-accent);font-size:13px;font-weight:700}\n.intro li b{font-weight:600}\n.intro .fine{margin:0;font-size:12px;line-height:1.45;color:var(--fg-mute);max-width:300px}\n.intro .lead{margin:-8px 0 0;font-size:15px;line-height:1.4;color:var(--fg-soft);max-width:30ch}\n.times{display:flex;flex-direction:column;gap:10px;width:100%;max-width:300px}\n.times label{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:60px;box-sizing:border-box;padding:8px 12px 8px 16px;border-radius:16px;background:var(--chip-on);border:1px solid var(--line);font-size:16px;font-weight:600}\n.times label>span{display:flex;align-items:center;gap:10px}\n.times .tl{display:flex;flex-direction:column;align-items:flex-start;gap:1px;text-align:left}\n.times .tl small{font-size:12px;font-weight:500;color:var(--fg-mute);white-space:nowrap}\n.times .tl small.ok{color:var(--accent)}\n.times .tl small.pend{color:var(--pend)}\n.times svg{width:22px;height:22px;color:var(--gold)}\n.times label+label svg{color:#7a70e0}\n/* Parar los avisos: solo los de Subconsciente. Con ellos parados, las horas quedan en segundo plano */\n.sw-row{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;max-width:300px;min-height:60px;box-sizing:border-box;padding:8px 14px 8px 16px;border-radius:16px;background:var(--chip-on);border:1px solid var(--line);text-align:left}\n.sw-row .tl{display:flex;flex-direction:column;gap:1px}\n.sw-row b{font-size:16px;font-weight:600}\n.sw-row small{font-size:12px;font-weight:500;color:var(--fg-mute)}\n.sw{flex:0 0 auto;position:relative;width:50px;height:30px;border-radius:99px;background:var(--line);transition:background .2s ease}\n.sw::after{content:\"\";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.28);transition:transform .2s ease}\n.sw-row[aria-checked=\"true\"] .sw{background:var(--accent)}\n.sw-row[aria-checked=\"true\"] .sw::after{transform:translateX(20px)}\n.times.off label{opacity:.5}\n.times input{font-family:var(--f-display);font-size:26px;font-weight:600;color:inherit;border:0;background:transparent;text-align:right;min-height:44px;padding:0;font-variant-numeric:tabular-nums;color-scheme:inherit}\n/* Tu papel / Nuevo vaso */\n.kinds{display:flex;gap:8px;width:100%;max-width:300px}\n.kinds button{flex:1;min-height:44px;border-radius:12px;border:1px solid var(--line);background:var(--chip);font-size:14.5px;font-weight:600;color:var(--fg-soft)}\n.kinds button[aria-checked=\"true\"]{background:var(--card);color:var(--fg);border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}\n.field{display:flex;flex-direction:column;gap:6px;width:100%;max-width:300px;text-align:left}\n.field span{font-size:13px;font-weight:600;color:var(--fg-mute)}\n.field input{font-family:var(--f-hand);font-size:27px;font-weight:600;color:#33406e;min-height:52px;padding:4px 14px;border-radius:12px;border:1px solid var(--line);background:#fffdf8;box-sizing:border-box;width:100%}\n.field input:focus{outline:2px solid var(--accent);outline-offset:1px}\n.btn[disabled]{opacity:.45;cursor:default}\n.cerrar{display:flex;flex-direction:column;align-items:center;width:100%;max-width:300px}\n.motivos{display:flex;flex-direction:column;gap:8px;width:100%;margin-top:6px}\n.motivos .fine{margin-bottom:2px}\n.motivo{min-height:44px;border-radius:12px;border:1px solid var(--line);background:var(--chip);font-size:14.5px;font-weight:600}\n/* Menú */\n.menu{position:absolute;top:0;right:0;bottom:0;left:0;z-index:5;background:var(--veil);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);display:flex;flex-direction:column;padding:8px 8px 22px 22px;overflow-y:auto;animation:fade .25s ease}\n.menu:focus{outline:none}\n.menu-head{display:flex;justify-content:flex-end;align-items:center;min-height:48px}\n.m-days{display:flex;align-items:center;gap:14px;padding:2px 14px 20px 0}\n.m-days .n{font-family:var(--f-display);font-weight:600;font-size:60px;line-height:1;font-variant-numeric:tabular-nums}\n.m-days b{font-size:18px;font-weight:600}\n.m-list{display:flex;flex-direction:column;border-top:1px solid var(--line);margin-right:14px}\n.m-list button{display:flex;align-items:center;gap:14px;text-align:left;padding:12px 0;min-height:66px;border-bottom:1px solid var(--line)}\n.m-list .mi{flex:0 0 auto;width:40px;height:40px;box-sizing:border-box;border-radius:12px;display:grid;place-items:center;background:var(--chip);border:1px solid var(--line);color:var(--accent)}\n.m-list .mi svg{width:21px;height:21px}\n.m-list .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}\n.m-list b{font-size:16.5px;font-weight:600}\n.m-list small{font-size:13px;color:var(--fg-mute);line-height:1.35}\n.m-list .chev{flex:0 0 auto;width:16px;height:16px;opacity:.6}\n/* Tu camino va destacado: icono lleno y una barra hasta la primera etapa del método */\n.m-list .hl .mi{background:var(--accent);color:var(--on-accent);border-color:transparent}\n.m-list .hl b{font-size:17.5px}\n.m-bar{display:block;height:5px;border-radius:99px;background:var(--line);margin-top:5px;overflow:hidden}\n.m-bar i{display:block;height:100%;width:0;border-radius:99px;background:var(--accent);transition:width .5s ease}\n/* Tutorial de la primera vez: oscurece todo menos lo que se explica */\n.tour{position:absolute;top:0;right:0;bottom:0;left:0;z-index:7;overflow:hidden}\n.tour .spot{position:absolute;border-radius:18px;box-shadow:0 0 0 2400px rgba(6,10,26,.66);pointer-events:none;transition:left .35s cubic-bezier(.3,.9,.3,1),top .35s cubic-bezier(.3,.9,.3,1),width .35s cubic-bezier(.3,.9,.3,1),height .35s cubic-bezier(.3,.9,.3,1),border-radius .35s ease}\n.tour .bubble{position:absolute;left:16px;right:16px;max-width:340px;margin:0 auto;box-sizing:border-box;padding:16px 18px 12px;border-radius:18px;background:var(--card);color:var(--fg);box-shadow:0 14px 44px rgba(0,0,0,.28);transition:top .35s cubic-bezier(.3,.9,.3,1)}\n.tour .bubble:focus{outline:none}\n.tour h3{margin:0 0 4px;font-family:var(--f-display);font-weight:600;font-size:22px;line-height:1.15}\n.tour p{margin:0;font-size:15px;line-height:1.42;color:var(--fg-soft)}\n.tour .t-acts{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px}\n.tour .t-step{font-size:12.5px;color:var(--fg-mute);font-variant-numeric:tabular-nums}\n.tour .t-btns{display:flex;align-items:center;gap:14px}\n.tour .next{margin-top:0}\n.tour .arrow{position:absolute;width:14px;height:14px;background:var(--card);transform:rotate(45deg);border-radius:2px}\n.tour .arrow.up{top:-6px}\n.tour .arrow.down{bottom:-6px}\n#view-camino{overflow-y:auto;-webkit-overflow-scrolling:touch;padding:8px 20px 28px;gap:18px}\n.camino-head h1{font-family:var(--f-display);font-weight:600;font-size:32px;line-height:1.1;margin:2px 0 8px;text-wrap:balance}\n.camino-head p{margin:0;font-size:13px;line-height:1.5;color:var(--fg-soft);max-width:46ch}\n.camino-head .count{margin:0 0 8px;font-size:14px;color:var(--fg)}\n.camino-head .count b{font-family:var(--f-display);font-size:20px;font-weight:600;font-variant-numeric:tabular-nums;margin-right:2px}\n.week{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}\n.week div{display:flex;flex-direction:column;align-items:center;gap:5px;padding:8px 0;border-radius:12px;background:var(--chip);border:1px solid var(--line);font-size:10px;color:var(--fg-mute);font-weight:600}\n.week i{display:flex;gap:3px}\n.week u{width:8px;height:8px;border-radius:50%;border:1.5px solid var(--fg-mute);text-decoration:none}\n.week u.s{background:var(--gold);border-color:var(--gold)} .week u.m{background:#7a70e0;border-color:#7a70e0}\n.week .today{border-color:var(--accent);color:var(--fg)}\n#path-svg{width:100%;max-width:360px;align-self:center;height:auto;overflow:visible}\n#path-svg .p-all{fill:none;stroke:var(--fg-mute);stroke-opacity:.45;stroke-width:3;stroke-dasharray:2 9;stroke-linecap:round}\n#path-svg .p-done{fill:none;stroke:var(--accent);stroke-width:4;stroke-linecap:round}\n#path-svg .day{fill:var(--bg-b);stroke:var(--fg-mute);stroke-opacity:.55;stroke-width:1.4}\n#path-svg .day.on{fill:var(--accent);stroke:var(--accent);stroke-opacity:1}\n#path-svg .st{fill:var(--bg-a);stroke:var(--fg-mute);stroke-width:1.6}\n#path-svg .st.on{fill:var(--accent);stroke:var(--accent)}\n#path-svg text{font-family:var(--f-display);font-weight:500;fill:var(--fg);font-size:15px}\n#path-svg text.sub{font-family:var(--f-body);font-size:11.5px;fill:var(--fg-mute);letter-spacing:0;text-transform:none}\n#path-svg .me{fill:var(--gold);stroke:#fff;stroke-width:2.5}\n.closed{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:16px;background:var(--chip);border:1px solid var(--line);font-size:13px;line-height:1.4}\n.closed svg{width:26px;height:26px;flex:0 0 auto;color:var(--gold)}\n.closed small{display:block;color:var(--fg-mute);font-size:11.5px}\n.vasos{display:flex;flex-direction:column;gap:8px}\n.vasos h2{margin:0 0 2px;font-family:var(--f-display);font-weight:600;font-size:20px}\n.vaso-row{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;box-sizing:border-box;text-align:left;padding:11px 14px;border-radius:16px;background:var(--chip);border:1px solid var(--line);min-height:56px}\n.vaso-row span{min-width:0;display:flex;flex-direction:column;gap:2px}\n.vaso-row b{font-size:15px;font-weight:600}\n.vaso-row small{font-size:12px;color:var(--fg-mute)}\n.dots{display:flex;gap:4px;flex:0 0 auto}\n.dots u{width:10px;height:10px;border-radius:50%;border:1.5px solid var(--fg-mute);text-decoration:none}\n.dots u.on:first-child{background:var(--gold);border-color:var(--gold)} .dots u.on:last-child{background:#7a70e0;border-color:#7a70e0}\n.nueva{align-self:flex-start;min-height:40px;padding:0 14px;border-radius:12px;border:1px dashed var(--line);font-size:13.5px;font-weight:600;color:var(--fg-soft)}\n.nueva[disabled]{opacity:.5;cursor:default}\n.links{display:flex;flex-direction:column;align-items:flex-start;gap:0}\n.links button{min-height:44px;font-size:14.5px;font-weight:600;color:var(--fg-soft);text-decoration:underline;text-underline-offset:3px}\n/* Sin liberaciones con mantra, el mantra no forma parte del día */\n.no-mantra .mantra-bar{display:none}\n/* Inicio: bienvenida, test y mapa de memorias. Mismo cielo que el juego (sigue al sol).\n   Lo memorable: el test se escribe a mano sobre un papel de rayas, y el mapa enseña las frases del alumno. */\n.onb{position:absolute;top:0;right:0;bottom:0;left:0;z-index:6;display:flex;flex-direction:column;overflow-y:auto;overscroll-behavior:contain;\n  background:linear-gradient(180deg,var(--bg-a) 0%,var(--bg-b) 62%,var(--surf-a) 100%);\n  padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);box-sizing:border-box}\n.onb:focus{outline:none}\n.onb-x,.onb-back{position:absolute;top:6px;z-index:1}\n.onb-x{right:6px}\n.onb-back{left:6px}\n.onb-back svg{width:22px;height:22px}\n.onb-step{position:relative;flex:1 0 auto;display:flex;flex-direction:column;align-items:center;gap:16px;width:100%;max-width:420px;margin:0 auto;padding:20px 24px 28px;box-sizing:border-box;text-align:center}\n.onb-step:not(.onb-test)::before,.onb-step:not(.onb-test)::after{content:\"\";flex:1 1 0;min-height:0}\n.onb h1{font-family:var(--f-display);font-weight:600;font-size:32px;line-height:1.08;margin:0;max-width:15ch;text-wrap:balance}\n.onb h1:focus{outline:none}\n.onb .lead{margin:-4px 0 0;font-size:15.5px;line-height:1.45;color:var(--fg-soft);max-width:33ch}\n.onb .when{margin:-6px 0 0;font-size:13px;color:var(--fg-mute)}\n.onb .legal{margin:6px 0 0;font-size:11.5px;line-height:1.45;color:var(--fg-mute);max-width:38ch}\n.onb .btn{min-width:220px}\n.hero{width:236px;height:166px;flex:0 0 auto;overflow:visible}\n.hero .h-paper{fill:#fffdf8;stroke:#e3e0d6;stroke-width:1.2;transition:filter 1.3s ease}\n.is-pm .hero .h-paper,.is-pm .hero .h-ink,.is-pm .hero .h-fold{filter:brightness(.78)}\n.hero .h-fold{stroke:rgba(90,90,95,.16);stroke-width:1}\n.hero .h-ink{fill:none;stroke:#33406e;stroke-width:2.2;stroke-linecap:round;opacity:.75}\n.hero .h-glass{fill:var(--chip);stroke:var(--fg-mute);stroke-width:2.4;stroke-linejoin:round}\n.hero .h-rim{fill:none;stroke:var(--fg-mute);stroke-width:1.6}\n.hero .h-water{fill:var(--w-clean);opacity:.88;transform-box:fill-box;transform-origin:50% 100%;animation:llenar 1.5s .3s cubic-bezier(.3,.9,.3,1) both}\n.hero .h-surf{fill:rgba(255,255,255,.3);stroke:rgba(255,255,255,.7);stroke-width:1.2;animation:subir 1.5s .3s cubic-bezier(.3,.9,.3,1) both}\n.hero .h-shine{fill:none;stroke:rgba(255,255,255,.75);stroke-width:3.4;stroke-linecap:round}\n.hero .h-shade{fill:rgba(40,30,20,.13)}\n@keyframes llenar{from{transform:scaleY(.03)}}\n@keyframes subir{from{transform:translateY(77px)}}\n/* Test: una frase por pantalla; se contesta a mano, como en el papel del vaso */\n.onb-test{justify-content:flex-start;gap:14px;padding-top:6px}\n.onb-top{display:flex;align-items:center;gap:6px;width:100%;min-height:48px}\n.onb-top .ic{flex:0 0 auto;margin-left:-12px}\n.onb-top .ic svg{width:22px;height:22px}\n.onb-prog{flex:1;display:flex;gap:5px}\n.onb-prog i{flex:1;height:4px;border-radius:99px;background:var(--line);transition:background .3s ease}\n.onb-prog i.on{background:var(--accent)}\n.onb-n{flex:0 0 auto;min-width:3.6em;text-align:right;font-size:12.5px;color:var(--fg-mute);font-variant-numeric:tabular-nums}\n.onb-help{margin:6px 0 0;font-size:14px;line-height:1.45;color:var(--fg-soft);max-width:34ch}\n.onb-q{display:block;margin-top:10px;font-family:var(--f-display);font-weight:600;font-size:28px;line-height:1.14;max-width:17ch;text-wrap:balance}\n.onb-resp{display:block;width:100%;max-width:340px;min-height:110px;box-sizing:border-box;margin:2px 0 4px;padding:6px 18px 8px;border:1px solid #e3e0d6;border-radius:4px;resize:none;\n  background:#fffdf8 repeating-linear-gradient(180deg,transparent 0 33px,rgba(51,64,110,.17) 33px 34px);background-attachment:local;\n  font-family:var(--f-hand);font-size:28px;font-weight:600;line-height:34px;color:#33406e;text-align:left;box-shadow:0 12px 26px rgba(40,30,20,.14);transform:rotate(-.6deg)}\n.onb-resp::placeholder{color:rgba(51,64,110,.36)}\n.onb-resp:focus{outline:2px solid var(--accent);outline-offset:2px}\n.onb-anim{animation:entra .32s ease both}\n@keyframes entra{from{opacity:0;transform:translateY(8px)}}\n/* Mapa: las creencias que aparecen, con la frase lista para el papel y lo que el alumno escribió */\n.raices{display:flex;flex-direction:column;gap:10px;width:100%;text-align:left}\n.raiz{display:flex;gap:12px;align-items:flex-start;width:100%;box-sizing:border-box;padding:14px 14px 13px;border-radius:16px;border:1px solid var(--line);background:var(--chip);text-align:left}\n.raiz[aria-checked=\"true\"]{background:var(--card);border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}\n.raiz .dot{flex:0 0 auto;width:20px;height:20px;margin-top:6px;border-radius:50%;border:2px solid var(--fg-mute);box-sizing:border-box}\n.raiz[aria-checked=\"true\"] .dot{border-color:var(--accent);background:radial-gradient(circle,var(--accent) 0 42%,transparent 48%)}\n.raiz .rt{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:4px}\n.raiz .p{display:inline-block;padding:3px 10px 1px;border-radius:3px;background:#fffdf8;color:#33406e;font-family:var(--f-hand);font-weight:600;font-size:25px;line-height:1.05;box-shadow:0 2px 7px rgba(40,30,20,.14);transform:rotate(-1.2deg)}\n.raiz small{font-size:13px;line-height:1.4;color:var(--fg-soft)}\n.raiz .ev{display:block;margin-top:2px;padding-left:10px;border-left:2px solid var(--line)}\n.raiz .ev small{display:block;font-size:11.5px;color:var(--fg-mute)}\n.raiz .ev i{display:block;font-style:normal;font-family:var(--f-hand);font-weight:600;font-size:21px;line-height:1.1;color:var(--fg-soft);overflow-wrap:anywhere}\n.onb .fine{margin:0;font-size:12.5px;line-height:1.45;color:var(--fg-mute);max-width:34ch}\n@media (max-height:680px){\n  .onb h1{font-size:27px}\n  .hero{width:190px;height:134px}\n  .onb-step{gap:13px}\n  .onb-q{font-size:24px}\n  .onb-resp{min-height:76px}\n}\n@media (max-height:560px){.hero{display:none}}\n/* Pantallas bajas (móvil pequeño, o Safari con sus barras): se aprieta todo para que el vaso siga mandando */\n@media (max-height:680px){\n  .top{padding-top:4px;min-height:48px}\n  .menu-head{min-height:40px}\n  .m-days .n{font-size:48px}\n  .m-list button{min-height:54px;padding:10px 0}\n  .tour h3{font-size:20px}\n  .tour p{font-size:14px}\n  .scene{min-height:170px}\n  .dock{padding:10px 18px 12px;gap:8px}\n  .now h2{font-size:22px}\n  .hint{font-size:14px;margin-top:3px}\n  .now-acts,.skip{min-height:30px}\n  .now{min-height:124px}\n  .mantra-bar{min-height:48px;padding:6px 8px}\n  .mantra-bar .mini,.mantra-bar .play{width:34px;height:34px}\n  .intro{gap:13px;padding:18px 22px}\n  .intro h2{font-size:25px}\n  .intro-ico{width:42px;height:42px}\n  .intro ol{gap:9px}\n  .intro li{font-size:14px}\n}\n@media (max-width:350px){\n  .top{padding-left:12px;padding-right:4px}\n  .vt{width:30px}\n  .vasos-top{margin-left:-6px}\n  .dock{padding-left:14px;padding-right:14px}\n  .now h2{font-size:22px}\n}\n@media (max-height:560px){\n  .scene{min-height:150px}\n  .intro-ico{display:none}\n}";

const HTML = "<div class=\"app is-am\" id=\"app\">\n  <header class=\"top\">\n    <div class=\"top-l\">\n      <div class=\"vasos-top\" id=\"vasos-top\" role=\"group\" aria-label=\"Tus vasos\"></div>\n      <button class=\"back\" id=\"btn-hoy\" hidden><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m15 6-6 6 6 6\"/></svg>Hoy</button>\n    </div>\n    <div class=\"top-r\">\n      <button class=\"ic\" id=\"btn-sobre\" aria-label=\"Tu papel\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"5.5\" width=\"18\" height=\"13\" rx=\"2.5\"/><path d=\"m3.6 7.2 8.4 6.1 8.4-6.1\"/></svg><span class=\"badge\" id=\"sobre-badge\" hidden></span></button>\n      <button class=\"ic\" id=\"btn-menu\" aria-label=\"Menú\" aria-haspopup=\"dialog\" aria-expanded=\"false\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M4 7h16M4 12h16M4 17h16\"/></svg></button>\n    </div>\n  </header>\n\n  <main class=\"view\" id=\"view-hoy\" aria-label=\"Hoy\">\n\n    <section class=\"scene\" id=\"scene\">\n      <div class=\"stars\" aria-hidden=\"true\"></div>\n      <div class=\"sky-light\" aria-hidden=\"true\"></div>\n      <div class=\"surface\" aria-hidden=\"true\"></div>\n      <div class=\"paper\" id=\"paper\" aria-hidden=\"true\"><span class=\"pt\"><span id=\"paper-text\"></span>&nbsp;<svg class=\"pen\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 20l1-4.5L16.5 4a2 2 0 0 1 2.8 0l.7.7a2 2 0 0 1 0 2.8L8.5 19 4 20z\"/></svg></span></div>\n      <canvas id=\"cv\" role=\"img\" aria-label=\"Registro de tu vaso de agua. Después de cambiar el agua de tu vaso de verdad, repite el gesto aquí: arrastra este vaso hacia el desagüe para vaciarlo y mantén pulsado para llenarlo.\"></canvas>\n      <button class=\"paper-btn\" id=\"btn-papel\" aria-label=\"Tu papel: cambiar lo que has escrito\"></button>\n\n    </section>\n\n    <section class=\"dock\" id=\"dock\">\n      <div class=\"now\">\n        <div class=\"now-head\">\n          <h2 id=\"now-title\"></h2>\n          <button class=\"help\" id=\"btn-real\" aria-label=\"Cómo funciona\">?</button>\n        </div>\n        <p class=\"hint\" id=\"hint\" aria-live=\"polite\"></p>\n        <div class=\"now-acts\">\n          <button class=\"skip\" id=\"btn-skip\">Anotar sin gesto</button>\n          <button class=\"next\" id=\"btn-next\" hidden>Siguiente vaso</button>\n          <button class=\"skip\" id=\"btn-hora\" hidden>Cambiar hora</button>\n          <button class=\"next\" id=\"btn-reactivar\" hidden>Reactivar avisos</button>\n          <button class=\"next\" id=\"btn-crear\" hidden>Nuevo vaso</button>\n        </div>\n      </div>\n      <button class=\"mantra-bar\" id=\"btn-mantra\">\n        <span class=\"mini\" aria-hidden=\"true\"></span>\n        <span class=\"mb-txt\"><b>Gracias, Te Amo</b><small id=\"mantra-sub\">12 de 30 min hoy</small></span>\n        <span class=\"play\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M7 4.5v15l12-7.5z\"/></svg></span>\n      </button>\n    </section>\n  </main>\n\n  <div class=\"mantra-layer\" id=\"mantra-layer\" hidden>\n    <div class=\"formula\" id=\"formula\">\n      <p class=\"lbl\" style=\"margin:0\">Solo la primera vez del día</p>\n      <q id=\"formula-text\"></q>\n      <button class=\"btn\" id=\"btn-formula\">Ya la he dicho</button>\n    </div>\n    <div id=\"pulse-wrap\" hidden style=\"display:flex;flex-direction:column;align-items:center;gap:14px\">\n      <div class=\"pulse\">\n        <svg viewBox=\"0 0 200 200\" aria-hidden=\"true\"><circle cx=\"100\" cy=\"100\" r=\"92\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".16\" stroke-width=\"6\"/><circle id=\"pulse-ring\" cx=\"100\" cy=\"100\" r=\"92\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-dasharray=\"578.05\" stroke-dashoffset=\"578.05\" transform=\"rotate(-90 100 100)\"/></svg>\n        <div class=\"orb\"></div><b id=\"pulse-word\">Gracias</b>\n      </div>\n      <div class=\"mantra-time\"><span id=\"mantra-clock\">12:00</span><small>de 30 min de hoy</small></div>\n      <button class=\"btn ghost\" id=\"btn-parar\">Parar</button>\n    </div>\n  </div>\n\n  <div class=\"intro\" id=\"intro\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"intro-title\" tabindex=\"-1\" hidden>\n    <svg class=\"intro-ico\" viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M13 6h22l-3 34a2 2 0 0 1-2 1.8H18a2 2 0 0 1-2-1.8L13 6z\"/><path d=\"M14.3 19c3.2-2 6.4 2 9.7 0s6.5 2 9.7 0\" /><path d=\"M14.3 19 16 40a2 2 0 0 0 2 1.8h12a2 2 0 0 0 2-1.8l1.7-21\" fill=\"currentColor\" fill-opacity=\".14\" stroke=\"none\"/></svg>\n    <h2 id=\"intro-title\">El vaso que cuenta es el de agua</h2>\n    <ol>\n      <li><span id=\"intro-1\">Pon un vaso con agua hasta ¾ sobre el papel donde has escrito lo que quieres liberar.</span></li>\n      <li><span><b>Mañana y noche</b>, vacíalo en el desagüe y vuelve a llenarlo.</span></li>\n      <li><span><b>Anótalo aquí.</b> La app te avisa a su hora y lleva la cuenta.</span></li>\n    </ol>\n    <p class=\"fine\">El vaso de la pantalla solo lleva la cuenta. Sin el de agua, no hay práctica.</p>\n    <button class=\"btn\" id=\"btn-intro\">Entendido</button>\n  </div>\n\n  <div class=\"intro\" id=\"avisos\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"avisos-title\" tabindex=\"-1\" hidden>\n    <svg class=\"intro-ico\" viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M24 7a12 12 0 0 0-12 12v7.5L8.5 33h31L36 26.5V19A12 12 0 0 0 24 7z\"/><path d=\"M19.5 38a4.6 4.6 0 0 0 9 0\"/></svg>\n    <h2 id=\"avisos-title\">¿A qué hora te avisamos?</h2>\n    <p class=\"lead\" id=\"avisos-lead\"></p>\n    <button class=\"sw-row\" id=\"sw-avisos\" role=\"switch\" aria-checked=\"true\" hidden><span class=\"tl\"><b>Recibir avisos</b><small id=\"sw-avisos-s\"></small></span><i class=\"sw\" aria-hidden=\"true\"></i></button>\n    <div class=\"times\" id=\"times\">\n      <label for=\"t-am\"><span><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4\"/></svg><span class=\"tl\"><b>Mañana</b><small id=\"st-am\"></small></span></span><input type=\"time\" id=\"t-am\" value=\"08:00\"></label>\n      <label for=\"t-pm\"><span><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z\"/></svg><span class=\"tl\"><b>Noche</b><small id=\"st-pm\"></small></span></span><input type=\"time\" id=\"t-pm\" value=\"22:00\"></label>\n    </div>\n    <p class=\"fine\" id=\"avisos-fine\"></p>\n    <button class=\"btn\" id=\"btn-avisos-ok\">Activar avisos</button>\n  </div>\n\n  <div class=\"intro\" id=\"papel\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"papel-title\" tabindex=\"-1\" hidden>\n    <svg class=\"intro-ico\" viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 6h20l8 8v26a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z\"/><path d=\"M30 6v8h8M15 24h12M15 31h8\"/></svg>\n    <h2 id=\"papel-title\">Tu papel</h2>\n    <p class=\"lead\" id=\"papel-lead\"></p>\n    <div class=\"kinds\" role=\"radiogroup\" aria-label=\"Qué has escrito\">\n      <button role=\"radio\" id=\"k-creencia\" aria-checked=\"true\">Una creencia</button>\n      <button role=\"radio\" id=\"k-efecto\" aria-checked=\"false\">Un efecto</button>\n    </div>\n    <label class=\"field\" for=\"papel-txt\"><span>Lo que has escrito</span><input id=\"papel-txt\" type=\"text\" maxlength=\"40\" autocomplete=\"off\" enterkeyhint=\"done\"></label>\n    <button class=\"btn\" id=\"btn-papel-ok\">Guardar</button>\n    <div class=\"cerrar\" id=\"papel-cerrar\">\n      <button class=\"skip\" id=\"btn-papel-cerrar\" aria-expanded=\"false\">Cerrar este vaso</button>\n      <div class=\"motivos\" id=\"papel-motivos\" hidden>\n        <p class=\"fine\">Ciérralo cuando se cumpla una de estas:</p>\n        <button class=\"motivo\" data-r=\"mirror\">Ya veo el cambio</button>\n        <button class=\"motivo\" data-r=\"solved\">Se ha solucionado</button>\n        <button class=\"motivo\" data-r=\"indiff\">Ha dejado de importarme</button>\n      </div>\n    </div>\n    <button class=\"skip\" id=\"btn-papel-x\">Cancelar</button>\n  </div>\n\n  <div class=\"menu\" id=\"menu\" role=\"dialog\" aria-modal=\"true\" aria-label=\"Menú\" tabindex=\"-1\" hidden>\n    <div class=\"menu-head\"><button class=\"ic\" id=\"btn-menu-x\" aria-label=\"Cerrar el menú\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6 6 18\"/></svg></button></div>\n    <div class=\"m-days\"><span class=\"n\" id=\"m-streak\">0</span><b id=\"m-streak-txt\">días sostenidos</b></div>\n    <nav class=\"m-list\" aria-label=\"Opciones\">\n      <button id=\"m-camino\" class=\"hl\"><i class=\"mi\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"19\" r=\"2.2\"/><circle cx=\"18\" cy=\"5\" r=\"2.2\"/><path d=\"M8.2 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.8\"/></svg></i><span class=\"tx\"><b>Ver tu camino</b><small id=\"m-camino-s\"></small><span class=\"m-bar\"><i id=\"m-bar\"></i></span></span><svg class=\"chev\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m9 6 6 6-6 6\"/></svg></button>\n      <button id=\"m-avisos\"><i class=\"mi\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 16.5V11a6 6 0 0 1 12 0v5.5l1.6 2H4.4z\"/><path d=\"M10 21a2.2 2.2 0 0 0 4 0\"/></svg></i><span class=\"tx\"><b>Tus avisos</b><small id=\"m-avisos-sub\"></small></span><svg class=\"chev\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m9 6 6 6-6 6\"/></svg></button>\n      <button id=\"m-tour\"><i class=\"mi\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.7.3-1 .8-1 1.5v.5\"/><path d=\"M12 17.2v.1\"/></svg></i><span class=\"tx\"><b>Ver el tutorial</b><small>Dónde está cada cosa</small></span><svg class=\"chev\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m9 6 6 6-6 6\"/></svg></button>\n      <button id=\"m-pausa\"><i class=\"mi\" id=\"m-pausa-i\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><rect x=\"6.5\" y=\"5\" width=\"4\" height=\"14\" rx=\"1.2\"/><rect x=\"13.5\" y=\"5\" width=\"4\" height=\"14\" rx=\"1.2\"/></svg></i><span class=\"tx\"><b id=\"m-pausa-t\">Pausar la práctica</b><small id=\"m-pausa-s\"></small></span></button>\n      <button id=\"m-salir\" hidden><i class=\"mi\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 4.5h3.5a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H14\"/><path d=\"M10 8 6 12l4 4M6 12h9.5\"/></svg></i><span class=\"tx\"><b>Volver a la app</b><small>Tus cursos y tu panel</small></span></button>\n    </nav>\n  </div>\n\n  <div class=\"onb\" id=\"onb\" tabindex=\"-1\" hidden>\n    <section class=\"onb-step\" id=\"onb-hola\" aria-labelledby=\"onb-hola-t\">\n      <button class=\"ic onb-x\" id=\"onb-salir\" aria-label=\"Volver a la app\" hidden><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6 6 18\"/></svg></button>\n      <svg class=\"hero\" viewBox=\"0 0 240 170\" aria-hidden=\"true\"><path class=\"h-paper\" d=\"M28 133 148 112 214 141 92 165z\"/><path class=\"h-fold\" d=\"M88 122.5 153 153M60 149 181 126.5\"/><path class=\"h-ink\" d=\"M70 151c5-4 9 1 13-2s8-5 12-1 8 2 12-2\"/><ellipse class=\"h-shade\" cx=\"121\" cy=\"139\" rx=\"31\" ry=\"5\"/><path class=\"h-glass\" d=\"M88 30h64l-8 103q-1 5-6 5h-36q-5 0-6-5z\"/><path class=\"h-water\" d=\"M93 56h54l-5.4 75q-.6 4-4.6 4h-34q-4 0-4.6-4z\"/><ellipse class=\"h-surf\" cx=\"120\" cy=\"56\" rx=\"27\" ry=\"3.4\"/><ellipse class=\"h-rim\" cx=\"120\" cy=\"30\" rx=\"32\" ry=\"3.4\"/><path class=\"h-shine\" d=\"M95 42 101 120\"/></svg>\n      <h1 id=\"onb-hola-t\" tabindex=\"-1\">Reprograma tu subconsciente</h1>\n      <p class=\"lead\">Según el método, envejecer es acumular información que no va contigo. Aquí la liberas cada día con dos herramientas del Módulo 2: el vaso de agua y el mantra.</p>\n      <button class=\"btn\" id=\"onb-empezar\">Empezar el test</button>\n      <p class=\"when\">Son 6 frases y tardas unos 2 minutos.</p>\n      <button class=\"skip\" id=\"onb-ya\">Ya sé qué quiero liberar</button>\n      <p class=\"legal\">NeoRejuvenation no es una terapia para la prolongación de la vida ni la cura de ninguna enfermedad o afección física o psíquica. No sustituye tratamiento, terapia o consulta médica, farmacológica, psicológica o psiquiátrica en ningún caso.</p>\n    </section>\n    <section class=\"onb-step onb-test\" id=\"onb-test\" aria-label=\"Test de auto-observación\" hidden>\n      <div class=\"onb-top\"><button class=\"ic\" id=\"onb-atras\" aria-label=\"Atrás\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m15 6-6 6 6 6\"/></svg></button><div class=\"onb-prog\" id=\"onb-prog\" aria-hidden=\"true\"></div><span class=\"onb-n\" id=\"onb-n\"></span></div>\n      <p class=\"onb-help\" id=\"onb-help\">Escribe lo primero que te venga, sin cuestionarlo. Solo se guarda en tu cuenta. No eres mejor ni peor por lo que salga: son memorias que ni siquiera son tuyas.</p>\n      <div class=\"onb-anim\" id=\"onb-card\"><label class=\"onb-q\" id=\"onb-frase\" for=\"onb-resp\"></label></div>\n      <textarea class=\"onb-resp\" id=\"onb-resp\" rows=\"3\" maxlength=\"160\" autocomplete=\"off\" enterkeyhint=\"next\" placeholder=\"Lo primero que te venga…\"></textarea>\n      <button class=\"btn\" id=\"onb-sig\">Siguiente</button>\n    </section>\n    <section class=\"onb-step\" id=\"onb-mapa\" aria-labelledby=\"onb-mapa-t\" hidden>\n      <button class=\"ic onb-back\" id=\"mapa-atras\" aria-label=\"Volver al test\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m15 6-6 6 6 6\"/></svg></button>\n      <h1 id=\"onb-mapa-t\" tabindex=\"-1\">Tu mapa de memorias</h1>\n      <p class=\"lead\" id=\"mapa-lead\"></p>\n      <div class=\"raices\" id=\"raices\" role=\"radiogroup\" aria-labelledby=\"onb-mapa-t\"></div>\n      <p class=\"fine\">Pregúntate si se cumple siempre y en todas las personas. Si no, es una creencia, y se puede liberar.</p>\n      <button class=\"btn\" id=\"onb-elegir\" disabled>Empezar con esta</button>\n      <button class=\"skip\" id=\"onb-mia\">Prefiero escribir la mía</button>\n    </section>\n    <section class=\"onb-step\" id=\"onb-propia\" aria-labelledby=\"onb-propia-t\" hidden>\n      <h1 id=\"onb-propia-t\" tabindex=\"-1\">¿Qué quieres liberar?</h1>\n      <p class=\"lead\">Escríbelo tal como lo pondrás en tu papel.</p>\n      <div class=\"kinds\" role=\"radiogroup\" aria-label=\"Qué vas a escribir\">\n        <button role=\"radio\" id=\"pk-creencia\" aria-checked=\"true\">Una creencia</button>\n        <button role=\"radio\" id=\"pk-efecto\" aria-checked=\"false\">Un efecto</button>\n      </div>\n      <label class=\"field\" for=\"propia-txt\"><span>Lo que vas a escribir</span><input id=\"propia-txt\" type=\"text\" maxlength=\"40\" autocomplete=\"off\" enterkeyhint=\"done\"></label>\n      <button class=\"btn\" id=\"propia-ok\" disabled>Empezar con esta</button>\n      <button class=\"skip\" id=\"propia-x\">Atrás</button>\n    </section>\n  </div>\n\n  <div class=\"tour\" id=\"tour\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"tour-t\" hidden>\n    <div class=\"spot\" id=\"tour-spot\"></div>\n    <div class=\"bubble\" id=\"tour-bubble\">\n      <i class=\"arrow\" id=\"tour-arrow\" aria-hidden=\"true\"></i>\n      <h3 id=\"tour-t\"></h3>\n      <p id=\"tour-b\"></p>\n      <div class=\"t-acts\"><span class=\"t-step\" id=\"tour-n\"></span><span class=\"t-btns\"><button class=\"skip\" id=\"tour-skip\">Saltar</button><button class=\"next\" id=\"tour-next\">Siguiente</button></span></div>\n    </div>\n  </div>\n\n  <main class=\"view\" id=\"view-camino\" aria-label=\"Tu camino\" hidden>\n    <header class=\"camino-head\">\n      <h1><span id=\"c-days\">0</span> <span id=\"c-days-txt\">días sostenidos</span></h1>\n      <p class=\"count\"><b id=\"c-count\">0</b> vaciados hechos con tu vaso de agua</p>\n      <p>Cada día completo es un paso. Los plazos del mapa son orientativos y vienen del método: la constancia cuenta más que la intensidad.</p>\n    </header>\n    <div class=\"week\" id=\"week\" aria-label=\"Últimos 7 días\"></div>\n    <section class=\"vasos\" aria-label=\"Tus vasos\">\n      <h2>Tus vasos</h2>\n      <div class=\"vasos\" id=\"vasos-list\"></div>\n      <button class=\"nueva\" id=\"btn-nueva\">+ Nuevo vaso</button>\n    </section>\n    <svg id=\"path-svg\" viewBox=\"0 0 320 660\" role=\"img\" aria-label=\"Mapa del camino con los días sostenidos y los plazos orientativos del método\"></svg>\n    <div class=\"closed\" id=\"closed\" hidden>\n      <svg viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z\"/></svg>\n      <div><b id=\"closed-txt\"></b><small id=\"closed-last\"></small></div>\n    </div>\n    <nav class=\"links\" aria-label=\"Más\">\n      <button id=\"lnk-manage\">Gestionar liberaciones</button>\n      <button id=\"lnk-progress\">Tu progreso</button>\n      <button id=\"lnk-method\">El método</button>\n    </nav>\n  </main>\n</div>";

export function mountGame(host, api) {
  // Los colores del cielo y la mesa cambian con transición: hay que registrarlos en el documento
  try {
    if (!mountGame.reg && window.CSS && window.CSS.registerProperty) {
      mountGame.reg = true;
      [["--bg-a", "#d6e7f0"], ["--bg-b", "#fde8d2"], ["--surf-a", "#f3e3cb"], ["--surf-b", "#e7d1ae"]].forEach(function (p) {
        try { window.CSS.registerProperty({ name: p[0], syntax: "<color>", inherits: true, initialValue: p[1] }); } catch (e) {}
      });
    }
  } catch (e) {}
  var root = host.shadowRoot || host.attachShadow({ mode: "open" });
  root.innerHTML = "<style>" + CSS + "</style>" + HTML;

var $=function(id){return root.getElementById(id)};
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
var lerp=function(a,b,t){return a+(b-a)*t};
var app=$('app'),scene=$('scene'),cv=$('cv'),ctx=cv.getContext('2d');

/* ───────── Estado ─────────
   Lo que es del alumno (vasos, vaciados, racha, horas, pausa) llega de la app con update().
   Aquí solo vive lo del momento: el agua del vaso en pantalla, el gesto a medias y los vasos nuevos
   que aún no tienen nombre (no existen para la app hasta que se les pone). */
function dayKey(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
var S={scene:'am',sky:'day',current:0,mantraMin:0,streak:0,total:0,formulaSeen:false,dayCounted:false,introSeen:true,tourSeen:false,paused:false,avisosOff:false,notifOff:false,pushDenied:false,canExit:false,
  times:{am:'08:00',pm:'22:00'},glasses:[],hasMantra:false,activeCount:0,closed:0,closedLast:null,week:[]};
try{S.formulaSeen=localStorage.getItem('nrm-formula-day')===dayKey()}catch(e){}
try{S.tourSeen=localStorage.getItem('nrm-game-tour')==='1'}catch(e){}
var EMPTY={id:null,kind:'',text:'',days:0,count:0,am:true,pm:true,vol:.75,murk:0,phase:'done'};
var booted=false,decidido=false;
function total(){return S.total}
var G=function(){return S.glasses[S.current]||EMPTY};
function syncPhases(){S.glasses.forEach(function(g){var done=g[S.scene];g.phase=done?'done':'pending';g.vol=.75;g.murk=done?0:1})}
function drafts(){return S.glasses.filter(function(g){return g.draft}).length}

/* ───────── Textos ───────── */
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
function nextPending(){for(var i=0;i<S.glasses.length;i++)if(i!==S.current&&S.glasses[i].text&&!S.glasses[i][S.scene])return i;return -1}
// Qué toca ahora: el vaso, el mantra o nada más por hoy. Lo que toca es lo único que destaca.
function turn(){var all=S.glasses.every(function(g){return g[S.scene]}),m=S.mantraMin>=30,on=!S.paused&&!S.notifOff&&(S.glasses.length>0||S.hasMantra);if(!S.hasMantra)m=true;app.classList.toggle('is-paused',!!S.paused);app.classList.toggle('no-mantra',!S.hasMantra);
  app.classList.toggle('turn-glass',on&&!all);app.classList.toggle('turn-mantra',on&&all&&!m);app.classList.toggle('turn-done',on&&all&&m);renderBadge()}
function at(t){var h=parseInt(t,10);return(h===1?'a la ':'a las ')+h+':'+t.slice(3)}
/* ───────── Hora local: el vaciado que toca y la luz del cielo ─────────
   El vaciado (mañana o noche) va por tus horas de aviso: el de la mañana hasta medio camino entre las dos,
   y el de la noche desde ahí hasta las 4:00 (quien lo hace de madrugada aún está en su noche).
   La luz va por el sol: de día entre la salida y la puesta en tu zona horaria. */
// Coordenadas aproximadas por zona horaria; si la zona no está, se estima por el desfase horario
// Coordenadas aproximadas (grados enteros) de cada zona horaria, de la tabla oficial zone.tab,
// más los nombres antiguos que da Chrome (America/Buenos_Aires, Asia/Calcutta...)
var ZONAS={'Africa/Abidjan':[5,-4],'Africa/Accra':[6,0],'Africa/Addis_Ababa':[9,39],'Africa/Algiers':[37,3],'Africa/Asmara':[15,39],'Africa/Bamako':[13,-8],'Africa/Bangui':[4,19],'Africa/Banjul':[13,-17],'Africa/Bissau':[12,-16],'Africa/Blantyre':[-16,35],'Africa/Brazzaville':[-4,15],'Africa/Bujumbura':[-3,29],'Africa/Cairo':[30,31],'Africa/Casablanca':[34,-8],'Africa/Ceuta':[36,-5],'Africa/Conakry':[10,-14],'Africa/Dakar':[15,-17],'Africa/Dar_es_Salaam':[-7,39],'Africa/Djibouti':[12,43],'Africa/Douala':[4,10],'Africa/El_Aaiun':[27,-13],'Africa/Freetown':[8,-13],'Africa/Gaborone':[-25,26],'Africa/Harare':[-18,31],'Africa/Johannesburg':[-26,28],'Africa/Juba':[5,32],'Africa/Kampala':[0,32],'Africa/Khartoum':[16,33],'Africa/Kigali':[-2,30],'Africa/Kinshasa':[-4,15],'Africa/Lagos':[6,3],'Africa/Libreville':[0,9],'Africa/Lome':[6,1],'Africa/Luanda':[-9,13],'Africa/Lubumbashi':[-12,27],'Africa/Lusaka':[-15,28],'Africa/Malabo':[4,9],'Africa/Maputo':[-26,33],'Africa/Maseru':[-29,28],'Africa/Mbabane':[-26,31],'Africa/Mogadishu':[2,45],'Africa/Monrovia':[6,-11],'Africa/Nairobi':[-1,37],'Africa/Ndjamena':[12,15],'Africa/Niamey':[14,2],'Africa/Nouakchott':[18,-16],'Africa/Ouagadougou':[12,-2],'Africa/Porto-Novo':[6,3],'Africa/Sao_Tome':[0,7],'Africa/Tripoli':[33,13],'Africa/Tunis':[37,10],'Africa/Windhoek':[-23,17],'America/Adak':[52,-177],'America/Anchorage':[61,-150],'America/Anguilla':[18,-63],'America/Antigua':[17,-62],'America/Araguaina':[-7,-48],'America/Argentina/Buenos_Aires':[-35,-58],'America/Argentina/Catamarca':[-28,-66],'America/Argentina/Cordoba':[-31,-64],'America/Argentina/Jujuy':[-24,-65],'America/Argentina/La_Rioja':[-29,-67],'America/Argentina/Mendoza':[-33,-69],'America/Argentina/Rio_Gallegos':[-52,-69],'America/Argentina/Salta':[-25,-65],'America/Argentina/San_Juan':[-32,-69],'America/Argentina/San_Luis':[-33,-66],'America/Argentina/Tucuman':[-27,-65],'America/Argentina/Ushuaia':[-55,-68],'America/Aruba':[12,-70],'America/Asuncion':[-25,-58],'America/Atikokan':[49,-92],'America/Bahia':[-13,-39],'America/Bahia_Banderas':[21,-105],'America/Barbados':[13,-60],'America/Belem':[-1,-48],'America/Belize':[18,-88],'America/Blanc-Sablon':[51,-57],'America/Boa_Vista':[3,-61],'America/Bogota':[5,-74],'America/Boise':[44,-116],'America/Cambridge_Bay':[69,-105],'America/Campo_Grande':[-20,-55],'America/Cancun':[21,-87],'America/Caracas':[10,-67],'America/Cayenne':[5,-52],'America/Cayman':[19,-81],'America/Chicago':[42,-88],'America/Chihuahua':[29,-106],'America/Ciudad_Juarez':[32,-106],'America/Costa_Rica':[10,-84],'America/Coyhaique':[-46,-72],'America/Creston':[49,-117],'America/Cuiaba':[-16,-56],'America/Curacao':[12,-69],'America/Danmarkshavn':[77,-19],'America/Dawson':[64,-139],'America/Dawson_Creek':[56,-120],'America/Denver':[40,-105],'America/Detroit':[42,-83],'America/Dominica':[15,-61],'America/Edmonton':[54,-113],'America/Eirunepe':[-7,-70],'America/El_Salvador':[14,-89],'America/Fort_Nelson':[59,-123],'America/Fortaleza':[-4,-38],'America/Glace_Bay':[46,-60],'America/Goose_Bay':[53,-60],'America/Grand_Turk':[21,-71],'America/Grenada':[12,-62],'America/Guadeloupe':[16,-62],'America/Guatemala':[15,-91],'America/Guayaquil':[-2,-80],'America/Guyana':[7,-58],'America/Halifax':[45,-64],'America/Havana':[23,-82],'America/Hermosillo':[29,-111],'America/Indiana/Indianapolis':[40,-86],'America/Indiana/Knox':[41,-87],'America/Indiana/Marengo':[38,-86],'America/Indiana/Petersburg':[38,-87],'America/Indiana/Tell_City':[38,-87],'America/Indiana/Vevay':[39,-85],'America/Indiana/Vincennes':[39,-88],'America/Indiana/Winamac':[41,-87],'America/Inuvik':[68,-134],'America/Iqaluit':[64,-68],'America/Jamaica':[18,-77],'America/Juneau':[58,-134],'America/Kentucky/Louisville':[38,-86],'America/Kentucky/Monticello':[37,-85],'America/Kralendijk':[12,-68],'America/La_Paz':[-16,-68],'America/Lima':[-12,-77],'America/Los_Angeles':[34,-118],'America/Lower_Princes':[18,-63],'America/Maceio':[-10,-36],'America/Managua':[12,-86],'America/Manaus':[-3,-60],'America/Marigot':[18,-63],'America/Martinique':[15,-61],'America/Matamoros':[26,-98],'America/Mazatlan':[23,-106],'America/Menominee':[45,-88],'America/Merida':[21,-90],'America/Metlakatla':[55,-132],'America/Mexico_City':[19,-99],'America/Miquelon':[47,-56],'America/Moncton':[46,-65],'America/Monterrey':[26,-100],'America/Montevideo':[-35,-56],'America/Montserrat':[17,-62],'America/Nassau':[25,-77],'America/New_York':[41,-74],'America/Nome':[65,-165],'America/Noronha':[-4,-32],'America/North_Dakota/Beulah':[47,-102],'America/North_Dakota/Center':[47,-101],'America/North_Dakota/New_Salem':[47,-101],'America/Nuuk':[64,-52],'America/Ojinaga':[30,-104],'America/Panama':[9,-80],'America/Paramaribo':[6,-55],'America/Phoenix':[33,-112],'America/Port-au-Prince':[19,-72],'America/Port_of_Spain':[11,-62],'America/Porto_Velho':[-9,-64],'America/Puerto_Rico':[18,-66],'America/Punta_Arenas':[-53,-71],'America/Rankin_Inlet':[63,-92],'America/Recife':[-8,-35],'America/Regina':[50,-105],'America/Resolute':[75,-95],'America/Rio_Branco':[-10,-68],'America/Santarem':[-2,-55],'America/Santiago':[-33,-71],'America/Santo_Domingo':[18,-70],'America/Sao_Paulo':[-24,-47],'America/Scoresbysund':[70,-22],'America/Sitka':[57,-135],'America/St_Barthelemy':[18,-63],'America/St_Johns':[48,-53],'America/St_Kitts':[17,-63],'America/St_Lucia':[14,-61],'America/St_Thomas':[18,-65],'America/St_Vincent':[13,-61],'America/Swift_Current':[50,-108],'America/Tegucigalpa':[14,-87],'America/Thule':[77,-69],'America/Tijuana':[33,-117],'America/Toronto':[44,-79],'America/Tortola':[18,-65],'America/Vancouver':[49,-123],'America/Whitehorse':[61,-135],'America/Winnipeg':[50,-97],'America/Yakutat':[60,-140],'Antarctica/Casey':[-66,111],'Antarctica/Davis':[-69,78],'Antarctica/DumontDUrville':[-67,140],'Antarctica/Macquarie':[-54,159],'Antarctica/Mawson':[-68,63],'Antarctica/McMurdo':[-78,167],'Antarctica/Palmer':[-65,-64],'Antarctica/Rothera':[-68,-68],'Antarctica/Syowa':[-69,40],'Antarctica/Troll':[-72,3],'Antarctica/Vostok':[-78,107],'Arctic/Longyearbyen':[78,16],'Asia/Aden':[13,45],'Asia/Almaty':[43,77],'Asia/Amman':[32,36],'Asia/Anadyr':[65,177],'Asia/Aqtau':[45,50],'Asia/Aqtobe':[50,57],'Asia/Ashgabat':[38,58],'Asia/Atyrau':[47,52],'Asia/Baghdad':[33,44],'Asia/Bahrain':[26,51],'Asia/Baku':[40,50],'Asia/Bangkok':[14,101],'Asia/Barnaul':[53,84],'Asia/Beirut':[34,36],'Asia/Bishkek':[43,75],'Asia/Brunei':[5,115],'Asia/Chita':[52,113],'Asia/Colombo':[7,80],'Asia/Damascus':[34,36],'Asia/Dhaka':[24,90],'Asia/Dili':[-9,126],'Asia/Dubai':[25,55],'Asia/Dushanbe':[39,69],'Asia/Famagusta':[35,34],'Asia/Gaza':[32,34],'Asia/Hebron':[32,35],'Asia/Ho_Chi_Minh':[11,107],'Asia/Hong_Kong':[22,114],'Asia/Hovd':[48,92],'Asia/Irkutsk':[52,104],'Asia/Jakarta':[-6,107],'Asia/Jayapura':[-3,141],'Asia/Jerusalem':[32,35],'Asia/Kabul':[35,69],'Asia/Kamchatka':[53,159],'Asia/Karachi':[25,67],'Asia/Kathmandu':[28,85],'Asia/Khandyga':[63,136],'Asia/Kolkata':[23,88],'Asia/Krasnoyarsk':[56,93],'Asia/Kuala_Lumpur':[3,102],'Asia/Kuching':[2,110],'Asia/Kuwait':[29,48],'Asia/Macau':[22,114],'Asia/Magadan':[60,151],'Asia/Makassar':[-5,119],'Asia/Manila':[15,121],'Asia/Muscat':[24,59],'Asia/Nicosia':[35,33],'Asia/Novokuznetsk':[54,87],'Asia/Novosibirsk':[55,83],'Asia/Omsk':[55,73],'Asia/Oral':[51,51],'Asia/Phnom_Penh':[12,105],'Asia/Pontianak':[0,109],'Asia/Pyongyang':[39,126],'Asia/Qatar':[25,52],'Asia/Qostanay':[53,64],'Asia/Qyzylorda':[45,65],'Asia/Riyadh':[25,47],'Asia/Sakhalin':[47,143],'Asia/Samarkand':[40,67],'Asia/Seoul':[38,127],'Asia/Shanghai':[31,121],'Asia/Singapore':[1,104],'Asia/Srednekolymsk':[67,154],'Asia/Taipei':[25,122],'Asia/Tashkent':[41,69],'Asia/Tbilisi':[42,45],'Asia/Tehran':[36,51],'Asia/Thimphu':[27,90],'Asia/Tokyo':[36,140],'Asia/Tomsk':[56,85],'Asia/Ulaanbaatar':[48,107],'Asia/Urumqi':[44,88],'Asia/Ust-Nera':[65,143],'Asia/Vientiane':[18,103],'Asia/Vladivostok':[43,132],'Asia/Yakutsk':[62,130],'Asia/Yangon':[17,96],'Asia/Yekaterinburg':[57,61],'Asia/Yerevan':[40,44],'Atlantic/Azores':[38,-26],'Atlantic/Bermuda':[32,-65],'Atlantic/Canary':[28,-15],'Atlantic/Cape_Verde':[15,-24],'Atlantic/Faroe':[62,-7],'Atlantic/Madeira':[33,-17],'Atlantic/Reykjavik':[64,-22],'Atlantic/South_Georgia':[-54,-37],'Atlantic/St_Helena':[-16,-6],'Atlantic/Stanley':[-52,-58],'Australia/Adelaide':[-35,139],'Australia/Brisbane':[-27,153],'Australia/Broken_Hill':[-32,141],'Australia/Darwin':[-12,131],'Australia/Eucla':[-32,129],'Australia/Hobart':[-43,147],'Australia/Lindeman':[-20,149],'Australia/Lord_Howe':[-32,159],'Australia/Melbourne':[-38,145],'Australia/Perth':[-32,116],'Australia/Sydney':[-34,151],'Europe/Amsterdam':[52,5],'Europe/Andorra':[42,2],'Europe/Astrakhan':[46,48],'Europe/Athens':[38,24],'Europe/Belgrade':[45,20],'Europe/Berlin':[52,13],'Europe/Bratislava':[48,17],'Europe/Brussels':[51,4],'Europe/Bucharest':[44,26],'Europe/Budapest':[48,19],'Europe/Busingen':[48,9],'Europe/Chisinau':[47,29],'Europe/Copenhagen':[56,13],'Europe/Dublin':[53,-6],'Europe/Gibraltar':[36,-5],'Europe/Guernsey':[49,-3],'Europe/Helsinki':[60,25],'Europe/Isle_of_Man':[54,-4],'Europe/Istanbul':[41,29],'Europe/Jersey':[49,-2],'Europe/Kaliningrad':[55,20],'Europe/Kirov':[59,50],'Europe/Kyiv':[50,31],'Europe/Lisbon':[39,-9],'Europe/Ljubljana':[46,15],'Europe/London':[52,0],'Europe/Luxembourg':[50,6],'Europe/Madrid':[40,-4],'Europe/Malta':[36,15],'Europe/Mariehamn':[60,20],'Europe/Minsk':[54,28],'Europe/Monaco':[44,7],'Europe/Moscow':[56,38],'Europe/Oslo':[60,11],'Europe/Paris':[49,2],'Europe/Podgorica':[42,19],'Europe/Prague':[50,14],'Europe/Riga':[57,24],'Europe/Rome':[42,12],'Europe/Samara':[53,50],'Europe/San_Marino':[44,12],'Europe/Sarajevo':[44,18],'Europe/Saratov':[52,46],'Europe/Simferopol':[45,34],'Europe/Skopje':[42,21],'Europe/Sofia':[43,23],'Europe/Stockholm':[59,18],'Europe/Tallinn':[59,25],'Europe/Tirane':[41,20],'Europe/Ulyanovsk':[54,48],'Europe/Vaduz':[47,10],'Europe/Vatican':[42,12],'Europe/Vienna':[48,16],'Europe/Vilnius':[55,25],'Europe/Volgograd':[49,44],'Europe/Warsaw':[52,21],'Europe/Zagreb':[46,16],'Europe/Zurich':[47,9],'Indian/Antananarivo':[-19,48],'Indian/Chagos':[-7,72],'Indian/Christmas':[-10,106],'Indian/Cocos':[-12,97],'Indian/Comoro':[-12,43],'Indian/Kerguelen':[-49,70],'Indian/Mahe':[-5,55],'Indian/Maldives':[4,74],'Indian/Mauritius':[-20,58],'Indian/Mayotte':[-13,45],'Indian/Reunion':[-21,55],'Pacific/Apia':[-14,-172],'Pacific/Auckland':[-37,175],'Pacific/Bougainville':[-6,156],'Pacific/Chatham':[-44,-177],'Pacific/Chuuk':[7,152],'Pacific/Easter':[-27,-109],'Pacific/Efate':[-18,168],'Pacific/Fakaofo':[-9,-171],'Pacific/Fiji':[-18,178],'Pacific/Funafuti':[-9,179],'Pacific/Galapagos':[-1,-90],'Pacific/Gambier':[-23,-135],'Pacific/Guadalcanal':[-10,160],'Pacific/Guam':[13,145],'Pacific/Honolulu':[21,-158],'Pacific/Kanton':[-3,-172],'Pacific/Kiritimati':[2,-157],'Pacific/Kosrae':[5,163],'Pacific/Kwajalein':[9,167],'Pacific/Majuro':[7,171],'Pacific/Marquesas':[-9,-140],'Pacific/Midway':[28,-177],'Pacific/Nauru':[-1,167],'Pacific/Niue':[-19,-170],'Pacific/Norfolk':[-29,168],'Pacific/Noumea':[-22,166],'Pacific/Pago_Pago':[-14,-171],'Pacific/Palau':[7,134],'Pacific/Pitcairn':[-25,-130],'Pacific/Pohnpei':[7,158],'Pacific/Port_Moresby':[-10,147],'Pacific/Rarotonga':[-21,-160],'Pacific/Saipan':[15,146],'Pacific/Tahiti':[-18,-150],'Pacific/Tarawa':[1,173],'Pacific/Tongatapu':[-21,-175],'Pacific/Wake':[19,167],'Pacific/Wallis':[-13,-176],'Africa/Asmera':[15,39],'America/Buenos_Aires':[-35,-58],'America/Catamarca':[-28,-66],'America/Coral_Harbour':[49,-92],'America/Cordoba':[-31,-64],'America/Godthab':[64,-52],'America/Indianapolis':[40,-86],'America/Jujuy':[-24,-65],'America/Louisville':[38,-86],'America/Mendoza':[-33,-69],'Asia/Calcutta':[23,88],'Asia/Katmandu':[28,85],'Asia/Rangoon':[17,96],'Asia/Saigon':[11,107],'Atlantic/Faeroe':[62,-7],'Europe/Kiev':[50,31],'Pacific/Enderbury':[-3,-172],'Pacific/Ponape':[7,158],'Pacific/Truk':[7,152]};
function lugar(now){var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
  return ZONAS[tz]||[40,-now.getTimezoneOffset()/4]}
// Salida y puesta del sol en minutos de la hora local (fórmulas aproximadas de la NOAA)
function sol(now){var ll=lugar(now),rad=Math.PI/180,y0=new Date(now.getFullYear(),0,1),
  n=Math.round((new Date(now.getFullYear(),now.getMonth(),now.getDate())-y0)/864e5)+1,g=2*Math.PI/365*(n-1),
  eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)),
  de=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g),
  c=(Math.cos(90.833*rad)-Math.sin(ll[0]*rad)*Math.sin(de))/(Math.cos(ll[0]*rad)*Math.cos(de));
  if(c>1)return{up:-1,down:-1};if(c<-1)return{up:0,down:1440};
  var ha=Math.acos(c)/rad,noon=720-4*ll[1]-eq-now.getTimezoneOffset();return{up:noon-4*ha,down:noon+4*ha}}
function cielo(now){var s=sol(now),m=now.getHours()*60+now.getMinutes();return(m>=s.up&&m<s.down)?'day':'night'}
function hm(t){var x=/^(\d{1,2}):(\d{2})/.exec(t||'');return x?(+x[1])*60+(+x[2]):null}
function tramo(now){var m=now.getHours()*60+now.getMinutes(),a=hm(S.times.am),p=hm(S.times.pm);if(a==null)a=480;if(p==null)p=1320;if(p<=a)p+=1440;
  var mid=Math.round((a+p)/2)%1440,start=Math.max(0,Math.min(240,a-60));
  return mid>start?(m>=start&&m<mid?'am':'pm'):(m>=start||m<mid?'am':'pm')}
function setSky(k){S.sky=k;app.classList.toggle('is-pm',k==='night');app.classList.toggle('is-am',k!=='night')}
// Cada minuto (y al volver a la app) se comprueba la hora; en la demo se puede forzar desde el menú
function clock(){if(drag||mantra.open)return;var now=new Date(),sc=tramo(now),k=cielo(now);if(k!==S.sky)setSky(k);if(sc!==S.scene)setScene(sc)}
function nextAviso(){if(S.avisosOff)return S.scene==='am'?'Esta noche toca el de la noche.':'Mañana toca el de la mañana.';
  return S.scene==='am'?'Esta noche te avisamos '+at(S.times.pm)+'.':'Mañana te avisamos '+at(S.times.am)+'.'}
function hint(k){
  var g=G(),done=g.phase==='done',day=k==='dayDone',nx=nextPending(),sub=T[k]||k,hora=$('btn-hora');
  $('btn-reactivar').hidden=!S.notifOff||S.pushDenied;$('btn-crear').hidden=true;
  // Sin avisos en el móvil la práctica no puede seguir: es lo primero que se dice
  if(S.notifOff){$('now-title').textContent='Tus avisos están apagados';$('hint').textContent=S.pushDenied?'Están bloqueados en este móvil. Actívalos en sus ajustes para seguir.':'Sin avisos no podemos recordarte el cambio de agua.';
    $('btn-skip').hidden=true;$('btn-next').hidden=true;hora.hidden=true;turn();return}
  if(S.paused){$('now-title').textContent='Práctica en pausa';$('hint').textContent='Tu racha de '+(S.streak===1?'1 día':S.streak+' días')+' queda congelada. No te llegan avisos de Subconsciente.';
    $('btn-skip').hidden=true;$('btn-next').hidden=true;hora.hidden=false;hora.textContent='Retomar la práctica';turn();return}
  if(!S.glasses.length){$('now-title').textContent=S.hasMantra?'Hoy toca tu mantra':'Crea tu primer vaso';
    $('hint').textContent=S.hasMantra?'Gracias, Te Amo: 30 minutos repartidos a lo largo del día.':'Escribe en un papel lo que quieres liberar y pon encima un vaso con agua hasta ¾.';
    $('btn-skip').hidden=true;$('btn-next').hidden=true;hora.hidden=true;$('btn-crear').hidden=S.hasMantra;turn();return}
  if(!g.text){$('now-title').textContent='Ponle nombre a tu papel';$('hint').textContent='Toca el sobre de arriba y escribe lo que quieres liberar.';
    $('btn-skip').hidden=true;$('btn-next').hidden=true;hora.hidden=true;turn();return}
  if(done&&!day)sub=(g.count===1?'Va 1 vaciado. ':'Van '+g.count+' vaciados. ')+(nx>=0?'Te queda el vaso de «'+S.glasses[nx].text+'».':nextAviso());
  $('now-title').textContent=day?T.dayT:done?T.doneT:g.phase==='pending'?T.change:T.fillT;
  $('hint').textContent=sub;$('btn-skip').hidden=done;$('btn-next').hidden=!(done&&nx>=0)||day;
  hora.textContent='Cambiar hora';hora.hidden=!(done&&nx<0)||day;
  turn();
}
function baseHint(){var g=G();if(g.phase==='done')hint('done');else if(g.phase==='pending')hint('pending');else hint(g.vol>.81?'tooMuch':g.vol>.03?'more':'fill')}
function buzz(ms){try{if(navigator.vibrate)navigator.vibrate(ms)}catch(e){}}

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
  if(mantra.on)tickMantra();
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
  var g=G();if(!g.id||!g.text)return;g[S.scene]=true;g.count++;S.total++;g.phase='done';g.murk=0;sim.glow=1;buzz([14,40,22]);
  renderHUD();hint('done');api.onCheck(g.id,S.scene);
}
function celebrate(){app.classList.remove('celebrate');void app.offsetWidth;app.classList.add('celebrate');hint('dayDone');buzz([20,50,20,50,40])}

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
  if(sim.filling){var fg=ctx.createLinearGradient(0,0,0,L);fg.addColorStop(0,'rgba(255,255,255,0)');fg.addColorStop(.25,C.stream);fg.addColorStop(1,C.stream);
    ctx.strokeStyle=fg;ctx.lineWidth=5+Math.sin(t*40)*.8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sim.x+Math.sin(t*9)*.8,0);ctx.lineTo(sim.x,Math.min(L+3,sim.y-12));ctx.stroke()}
}

/* ───────── Gestos ───────── */
var drag=null,holdT=0;
function pos(e){var r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
cv.addEventListener('pointerdown',function(e){
  if(mantra.open||S.paused||S.notifOff||!G().text)return;var p=pos(e);
  if(Math.abs(p.x-sim.x)>tw+34||p.y<sim.y-GH-26||p.y>sim.y+40)return;
  e.preventDefault();var g=G();
  if(g.phase==='done'){sim.wob=1;hint('done');return}
  drag={id:e.pointerId,x0:p.x,mode:null};try{cv.setPointerCapture(e.pointerId)}catch(err){}
  clearTimeout(holdT);holdT=setTimeout(function(){if(!drag||drag.mode)return;var g2=G();
    if(g2.phase==='empty'||g2.phase==='adjust'){drag.mode='fill';sim.filling=true;buzz(8)}else{sim.wob=1;hint('needPour')}},170);
});
cv.addEventListener('pointermove',function(e){
  if(!drag||e.pointerId!==drag.id)return;var dx=pos(e).x-drag.x0;
  if(!drag.mode&&dx>10){drag.mode='tilt';clearTimeout(holdT)}
  if(drag.mode==='tilt'){var d=clamp(dx,0,maxDX),u=d/maxDX;sim.tx=rest.x+d;sim.ty=rest.y-GH*.3*clamp(d/34,0,1);sim.tang=MAXANG*Math.pow(u,1.15)}
});
function endDrag(e){
  if(!drag||(e&&e.pointerId!==drag.id))return;clearTimeout(holdT);
  if(drag.mode==='fill')sim.filling=false;
  sim.tx=rest.x;sim.ty=rest.y;sim.tang=0;if(drag.mode)sim.needSettle=true;drag=null;
}
cv.addEventListener('pointerup',endDrag);cv.addEventListener('pointercancel',endDrag);
$('btn-skip').addEventListener('click',function(){var g=G();if(g.phase==='done'){hint('done');return}g.vol=.75;complete()});
// El foco entra en la explicación y, si se abrió desde la tarjeta del vaso, vuelve a ella al cerrar.
var introFrom=null;
function openIntro(from){introFrom=from||null;var g0=G();
  $('intro-1').textContent=g0.text?'Escribe «'+g0.text+'» en un papel y pon encima un vaso con agua hasta ¾.':'Pon un vaso con agua hasta ¾ sobre el papel donde has escrito lo que quieres liberar.';
  $('btn-intro').textContent=S.introSeen?'Entendido':'Siguiente';$('intro').hidden=false;$('intro').focus()}
$('btn-real').addEventListener('click',function(){openIntro($('btn-real'))});
$('btn-intro').addEventListener('click',function(){$('intro').hidden=true;if(!S.introSeen)openAvisos(true);else if(introFrom)introFrom.focus()});

/* ───────── Avisos: el sobre de arriba ───────── */
// El aviso de un tramo ha llegado cuando pasa su hora; el día empieza donde empieza el vaciado de la mañana
function arrived(slot){var t=hm(S.times[slot]),a=hm(S.times.am),now=new Date();if(t==null)return true;if(a==null)a=480;
  var s=Math.max(0,Math.min(240,a-60)),L=function(x){return(x-s+1440)%1440};return L(now.getHours()*60+now.getMinutes())>=L(t)}
function unnamed(){var n=0;S.glasses.forEach(function(g){if(!g.text)n++});return n}
function renderBadge(){var b=$('sobre-badge'),n=unnamed();b.hidden=!n;b.textContent=String(n);
  $('btn-sobre').setAttribute('aria-label','Tu papel'+(n?(n===1?': 1 vaso sin nombre':': '+n+' vasos sin nombre'):''))}
function slotState(slot){
  if(S.paused)return['En pausa',''];
  var named=S.glasses.filter(function(g){return g.text});
  if(named.length&&named.every(function(g){return g[slot]}))return['Anotado','ok'];
  var prox=S.avisosOff?'Sin aviso':'Próximo aviso';
  if(slot===S.scene)return arrived(slot)?['Pendiente','pend']:[prox,''];
  return slot==='pm'?[prox,'']:['Sin anotar',''];
}
var avisosFrom=null,avisosSetup=false;
function openAvisos(setup,from){
  avisosSetup=!!setup;avisosFrom=from||null;pintaAvisos();
  $('t-am').value=S.times.am;$('t-pm').value=S.times.pm;$('avisos').hidden=false;$('avisos').focus();
}
// La primera vez se activan sí o sí; después se pueden parar (solo los de Subconsciente)
function pintaAvisos(){
  var setup=avisosSetup,off=S.avisosOff&&!setup;
  $('avisos-title').textContent=setup?'¿A qué hora te avisamos?':'Tus avisos';
  $('avisos-lead').textContent=setup?'Uno al levantarte y otro antes de acostarte, para cambiar el agua.':S.notifOff?'Están apagados en este móvil. Sin ellos no podemos recordarte el cambio de agua.':S.paused?'La práctica está en pausa: no te llegan avisos de Subconsciente.':off?'Están parados. Puedes seguir anotando tus vaciados igual.':'Te avisamos para cambiar el agua de tu vaso.';
  var sw=$('sw-avisos');sw.hidden=setup||S.notifOff||S.paused;sw.setAttribute('aria-checked',String(!off));$('sw-avisos-s').textContent=off?'Parados':'Mañana y noche, a tu hora';
  $('times').classList.toggle('off',off);
  ['am','pm'].forEach(function(sl){var st=slotState(sl),e=$('st-'+sl);e.textContent=st[0];e.className=st[1];e.hidden=!!setup});
  $('avisos-fine').textContent=setup?'Al activarlos, el móvil te pedirá permiso. Sin avisos no se puede empezar la práctica.':off?'Cuando quieras, vuelve a activarlos aquí.':'Si a esa hora no lo has anotado, te lo recordamos una vez más.';
  $('btn-avisos-ok').textContent=setup?'Activar avisos':S.notifOff?'Reactivar avisos':'Listo';
}
$('sw-avisos').addEventListener('click',function(){S.avisosOff=!S.avisosOff;api.onReminders(!S.avisosOff);pintaAvisos();renderHUD();baseHint()});
function closeAvisos(){
  S.times.am=$('t-am').value||S.times.am;S.times.pm=$('t-pm').value||S.times.pm;api.onTimes({am:S.times.am,pm:S.times.pm});
  var first=avisosSetup&&!S.introSeen;if(avisosSetup){S.introSeen=true;S.avisosOff=false;api.onIntroSeen();api.onReminders(true);api.onEnablePush()}
  else if(S.notifOff&&!S.pushDenied)api.onEnablePush();
  $('avisos').hidden=true;renderHUD();baseHint();clock();
  if(first&&!S.tourSeen)startTour();else if(avisosFrom)avisosFrom.focus();
}
$('btn-avisos-ok').addEventListener('click',closeAvisos);
// El sobre abre tu papel; si hay un vaso nuevo sin nombre, va directo a ese
$('btn-sobre').addEventListener('click',function(){
  if(!S.glasses.length){addGlass();return}
  if(G().text)for(var i=0;i<S.glasses.length;i++)if(!S.glasses[i].text){goGlass(i);break}
  openPapel($('btn-sobre'))});
$('btn-hora').addEventListener('click',function(){if(S.paused){S.paused=false;api.onPause(false);renderHUD();baseHint()}else openAvisos(false,$('btn-hora'))});
// Los avisos apagados los detecta la página de la app; reactivarlos pasa por ella
$('btn-reactivar').addEventListener('click',function(){api.onEnablePush()});
$('btn-crear').addEventListener('click',addGlass);

/* ───────── Vasos en pequeño, papel y escena ───────── */
var GLASS_SVG='<svg viewBox="0 0 22 28" aria-hidden="true"><path class="g" d="M2.5 2h17l-2.1 23a1.8 1.8 0 0 1-1.8 1.6H6.4a1.8 1.8 0 0 1-1.8-1.6z"/><path class="w" d="M4.3 9.5h13.4l-1.3 15.1a1 1 0 0 1-1 .9H6.6a1 1 0 0 1-1-.9z"/><g class="sp"><circle cx="9" cy="17" r=".95"/><circle cx="13.4" cy="21.2" r=".75"/><circle cx="12.2" cy="13.4" r=".65"/></g><path class="h" d="M5.6 4.6 6.8 20"/></svg>';
var ADD_SVG='<svg viewBox="0 0 22 28" aria-hidden="true"><path class="g" d="M2.5 2h17l-2.1 23a1.8 1.8 0 0 1-1.8 1.6H6.4a1.8 1.8 0 0 1-1.8-1.6z"/><path class="plus" d="M11 10.5v8M7 14.5h8"/></svg>';
function renderTop(){
  var box=$('vasos-top'),root=box.getRootNode?box.getRootNode():document,fi=[].indexOf.call(box.children,root.activeElement);
  box.textContent='';
  S.glasses.forEach(function(g,i){var b=document.createElement('button'),done=!!g[S.scene];b.className='vt'+(done?' done':'');
    if(i===S.current)b.setAttribute('aria-current','true');
    b.setAttribute('aria-label',(g.text||'Vaso sin nombre')+(g.text?(done?', anotado':', falta anotarlo'):''));b.innerHTML=GLASS_SVG;
    // Tocar el vaso que ya está a la vista abre su papel
    b.addEventListener('click',function(){if(i===S.current)openPapel(b);else goGlass(i)});box.appendChild(b)});
  if(S.activeCount+drafts()<5){var a=document.createElement('button');a.className='vt add';a.id='btn-add';
    a.setAttribute('aria-label','Añadir un vaso ('+(S.activeCount+drafts())+' de 5)');a.innerHTML=ADD_SVG;
    a.addEventListener('click',addGlass);box.appendChild(a)}
  if(fi>=0&&box.children[fi])box.children[fi].focus();
}
// Letra más pequeña cuanto más largo es lo escrito, para que quepa en el papel
function setPaper(t){var n=(t||'').length;$('paper-text').textContent=t||'Escribe aquí';$('paper').hidden=!S.glasses.length;$('paper').classList.toggle('blank',!t);
  $('paper').style.setProperty('--pf',(n<=20?.2:Math.max(.1,.2*20/n)).toFixed(3));
  $('btn-papel').setAttribute('aria-label',t?'Tu papel: '+t+'. Cambiar lo que has escrito':'Tu papel, aún sin nombre. Escribir lo que quieres liberar');placePaperBtn()}
function placePaperBtn(){var b=$('btn-papel'),s=scene.getBoundingClientRect(),r=$('paper-text').parentNode.getBoundingClientRect();
  if(!s.width||!r.width||!S.glasses.length){b.hidden=true;return}
  var top=Math.max(r.top-s.top-6,rest.y+6),bot=Math.min(r.bottom-s.top+8,H-2);
  b.hidden=bot-top<20;b.style.left=Math.max(0,r.left-s.left-8)+'px';b.style.width=Math.min(W,r.width+16)+'px';b.style.top=top+'px';b.style.height=Math.max(0,bot-top)+'px'}
function renderHUD(){
  var m=Math.min(30,S.mantraMin),txt=Math.floor(m)+' de 30 min';
  $('mantra-sub').textContent=m>=30?'30 min de hoy completados':txt+' hoy';
  $('btn-mantra').setAttribute('aria-label',(m>0?'Seguir con':'Empezar')+' el mantra Gracias, Te Amo. '+txt);
  setPaper(G().text);renderTop();turn();
}
function goGlass(i){if(drag||i<0)return;S.current=i;sim.parts.length=0;sim.filling=false;renderHUD();baseHint()}
$('btn-next').addEventListener('click',function(){goGlass(nextPending())});
function setScene(sc){
  S.scene=sc;
  syncPhases();renderHUD();baseHint();
}

/* ───────── Tu papel: cambiar lo escrito, añadir un vaso o cerrarlo ───────── */
var papel={kind:'Creencia',from:null,quit:false};
function setKind(k){papel.kind=k;$('k-creencia').setAttribute('aria-checked',String(k==='Creencia'));$('k-efecto').setAttribute('aria-checked',String(k==='Efecto'));
  $('papel-txt').placeholder=k==='Creencia'?'La edad me envejece':'Las canas'}
function okPapel(){$('btn-papel-ok').disabled=!$('papel-txt').value.trim()}
// Un vaso nuevo empieza sobre un papel en blanco: el sobre avisa de que le falta el nombre
function addGlass(){if(S.activeCount+drafts()>=5)return;
  S.glasses.push({id:'nuevo-'+Date.now().toString(36),draft:true,kind:'Creencia',text:'',days:1,count:0,am:false,pm:false,vol:.75,murk:1,phase:'pending'});
  if($('view-hoy').hidden)show('hoy');goGlass(S.glasses.length-1);buzz(10)}
function openPapel(from){
  var g=G();if(!g.id)return;papel.from=from||null;papel.quit=!g.text&&!g.count;
  $('papel-title').textContent='Tu papel';
  $('papel-lead').textContent=g.text?'Si cambias lo que pone en tu papel de verdad, cámbialo también aquí.':'Escribe lo mismo que en tu papel de verdad: lo que quieres liberar.';
  setKind(g.kind||'Creencia');$('papel-txt').value=g.text;$('btn-papel-ok').textContent='Guardar';
  $('btn-papel-cerrar').textContent=papel.quit?'Quitar este vaso':'Cerrar este vaso';
  $('papel-motivos').hidden=true;$('btn-papel-cerrar').setAttribute('aria-expanded','false');
  okPapel();$('papel').hidden=false;$('papel').focus();
}
function closePapel(){$('papel').hidden=true;var f=papel.from;if(f&&f.isConnected&&!f.hidden)f.focus()}
function savePapel(){var t=$('papel-txt').value.trim().replace(/\s+/g,' ');if(!t)return;
  var g=G(),k=papel.kind;
  if(g.draft){var id=api.onCreate({text:t,kind:k});if(!id)return;g.id=id;g.draft=false}
  else if(g.text!==t||g.kind!==k)api.onRename(g.id,{text:t,kind:k});
  g.text=t;g.kind=k;closePapel();renderHUD();baseHint();
}
// Cerrar un vaso: solo por las razones del método
function closeGlass(r){var g=G();if(!g.id)return;S.glasses.splice(S.current,1);if(!g.draft&&r)api.onClose(g.id,r);$('papel').hidden=true;
  S.current=0;for(var i=0;i<S.glasses.length;i++)if(!S.glasses[i][S.scene]){S.current=i;break}
  sim.parts.length=0;sim.filling=false;renderHUD();baseHint();var f=$('vasos-top').querySelector('[aria-current]')||$('btn-add');if(f)f.focus()}
$('k-creencia').addEventListener('click',function(){setKind('Creencia')});$('k-efecto').addEventListener('click',function(){setKind('Efecto')});
$('papel-txt').addEventListener('input',okPapel);
$('papel-txt').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();savePapel()}});
$('btn-papel-ok').addEventListener('click',savePapel);$('btn-papel-x').addEventListener('click',closePapel);
$('btn-papel').addEventListener('click',function(){openPapel($('btn-papel'))});
$('btn-papel-cerrar').addEventListener('click',function(){if(papel.quit){closeGlass(null);return}var m=$('papel-motivos'),o=m.hidden;m.hidden=!o;$('btn-papel-cerrar').setAttribute('aria-expanded',String(o))});
[].forEach.call($('papel-motivos').querySelectorAll('.motivo'),function(b){b.addEventListener('click',function(){closeGlass(b.getAttribute('data-r'))})});

/* ───────── Menú: días y camino, avisos, recorrido y pausa ───────── */
function renderMenu(){
  $('m-streak').textContent=S.streak;$('m-streak-txt').textContent=(S.streak===1?'día sostenido':'días sostenidos')+(S.paused?', en pausa':'');
  var left=Math.max(0,30-S.streak);$('m-camino-s').textContent=!left?'Primera etapa superada':left===1?'Te queda 1 día para la primera etapa':'Te quedan '+left+' días para la primera etapa';
  $('m-bar').style.width=Math.min(100,S.streak/30*100).toFixed(1)+'%';
  $('m-pausa-i').innerHTML=S.paused?PLAY_SVG:PAUSE_SVG;
  $('m-avisos-sub').textContent=S.notifOff?'Apagados en este móvil':S.paused?'En pausa':S.avisosOff?'Parados':'Mañana '+at(S.times.am)+' y noche '+at(S.times.pm);
  $('m-pausa-t').textContent=S.paused?'Retomar la práctica':'Pausar la práctica';
  $('m-pausa-s').textContent=S.paused?'Vuelven los avisos y tu racha sigue donde la dejaste.':'Dejan de llegarte sus avisos y tu racha se congela.';
  $('m-salir').hidden=!S.canExit;
}
var PAUSE_SVG='<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>',PLAY_SVG='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z"/></svg>';
function openMenu(){renderMenu();$('menu').hidden=false;$('btn-menu').setAttribute('aria-expanded','true');$('menu').focus()}
function closeMenu(focus){$('menu').hidden=true;$('btn-menu').setAttribute('aria-expanded','false');if(focus!==false)$('btn-menu').focus()}
$('btn-menu').addEventListener('click',openMenu);$('btn-menu-x').addEventListener('click',function(){closeMenu()});
$('m-camino').addEventListener('click',function(){closeMenu(false);show('camino')});
$('m-avisos').addEventListener('click',function(){closeMenu(false);openAvisos(false,$('btn-menu'))});
$('m-tour').addEventListener('click',function(){closeMenu(false);startTour()});
$('m-pausa').addEventListener('click',function(){S.paused=!S.paused;api.onPause(S.paused);closeMenu();renderHUD();baseHint()});
$('m-salir').addEventListener('click',function(){closeMenu(false);api.onExit()});

/* ───────── Tutorial de la primera vez ───────── */
var tour={on:false,i:0,steps:[]};
function tourSteps(){
  var st=[];
  if(S.glasses.length)st.push({k:'glass',t:'Tu vaso',b:'Cuando cambies el agua de tu vaso real, arrastra este hasta el desagüe para anotarlo.'});
  st.push({k:'btn-sobre',t:'Tu papel',b:'Aquí escribes lo que pone en tu papel de verdad. Si un vaso nuevo aún no tiene nombre, verás un número.',round:true});
  st.push({k:'vasos-top',t:'Tus vasos',b:'Toca uno para verlo. Con el punteado añades otro, hasta 5.'});
  st.push({k:'btn-menu',t:'Menú',b:'Tu camino, tus avisos, este tutorial y la pausa, por si te vas de viaje.',round:true});
  st.push({k:'btn-mantra',t:'Tu mantra',b:'Gracias, Te Amo: 30 minutos al día, repartidos como quieras.',pill:true});
  return st.filter(function(s){var e=s.k==='glass'?scene:$(s.k);return e&&!e.hidden&&e.getClientRects().length>0});
}
function tourRect(s){var A=app.getBoundingClientRect(),r,p;
  if(s.k==='glass'){var c=cv.getBoundingClientRect(),x0=Math.max(4,rest.x-tw-12),x1=Math.min(W-4,sink.x+sink.rx+10),y0=Math.max(4,rest.y-GH-14),y1=Math.min(H-2,Math.max(rest.y+10,sink.y+sink.ry+24));
    return{x:c.left-A.left+x0,y:c.top-A.top+y0,w:x1-x0,h:y1-y0}}
  r=$(s.k).getBoundingClientRect();p=s.round?2:6;return{x:r.left-A.left-p,y:r.top-A.top-p,w:r.width+2*p,h:r.height+2*p}}
function placeTour(){
  if(!tour.on)return;var s=tour.steps[tour.i],A=app.getBoundingClientRect(),r0=tourRect(s),sp=$('tour-spot'),bb=$('tour-bubble'),ar=$('tour-arrow');
  // El foco nunca sale de la pantalla (arriba del todo, la cabecera va muy pegada al borde)
  var x=Math.max(2,r0.x),y=Math.max(2,r0.y),r={x:x,y:y,w:Math.min(A.width-2,r0.x+r0.w)-x,h:Math.min(A.height-2,r0.y+r0.h)-y};
  sp.style.left=r.x+'px';sp.style.top=r.y+'px';sp.style.width=r.w+'px';sp.style.height=r.h+'px';sp.style.borderRadius=s.round?'50%':s.pill?'999px':'18px';
  $('tour-t').textContent=s.t;$('tour-b').textContent=s.b;$('tour-n').textContent=(tour.i+1)+' de '+tour.steps.length;
  var lastStep=tour.i===tour.steps.length-1;$('tour-next').textContent=lastStep?'Empezar':'Siguiente';$('tour-skip').hidden=lastStep;
  // El bocadillo va debajo si cabe; si no, encima; y si no cabe en ningún lado, abajo del todo
  var bh=bb.offsetHeight,below=r.y+r.h+14,above=r.y-14-bh,top,dir;
  if(below+bh<=A.height-10){top=below;dir='up'}else if(above>=10){top=above;dir='down'}else{top=A.height-bh-10;dir=''}
  bb.style.top=top+'px';ar.hidden=!dir;
  if(dir){ar.className='arrow '+dir;ar.style.left=Math.min(Math.max(r.x+r.w/2-bb.offsetLeft-7,18),bb.offsetWidth-32)+'px'}
}
function startTour(){if($('view-hoy').hidden)show('hoy');tour.steps=tourSteps();if(!tour.steps.length)return;tour.i=0;tour.on=true;$('tour').hidden=false;placeTour();$('tour-next').focus()}
function nextTour(){if(tour.i<tour.steps.length-1){tour.i++;placeTour();$('tour-next').focus()}else endTour()}
function endTour(){tour.on=false;$('tour').hidden=true;S.tourSeen=true;try{localStorage.setItem('nrm-game-tour','1')}catch(e){}api.onTourSeen();var f=$('btn-skip');if(f&&!f.hidden)f.focus()}
$('tour-next').addEventListener('click',nextTour);$('tour-skip').addEventListener('click',endTour);
function onKey(e){if(e.key!=='Escape')return;
  if(tour.on)endTour();else if(!$('menu').hidden)closeMenu();else if(!$('papel').hidden)closePapel();else if(!$('avisos').hidden&&!avisosSetup)closeAvisos()}
document.addEventListener('keydown',onKey);

/* ───────── Mantra ───────── */
var mantra={open:false,on:false,t0:0,el:0,cred:0},RING=578.05;
function openMantra(){
  if(!S.hasMantra)return;
  mantra.open=true;$('mantra-layer').hidden=false;
  if(!S.formulaSeen&&G().text){var g=G();$('formula-text').textContent='¿Qué memorias hay en mí que me hacen '+(g.kind==='Creencia'?'creer':'experimentar')+' «'+g.text.toLowerCase()+'»? Quiero liberarlas.';$('formula').hidden=false;$('pulse-wrap').hidden=true}
  else startPulse();
}
function startPulse(){S.formulaSeen=true;try{localStorage.setItem('nrm-formula-day',dayKey())}catch(e){}
  $('formula').hidden=true;$('pulse-wrap').hidden=false;mantra.on=true;mantra.t0=Date.now();mantra.el=0;mantra.cred=0;paintMantra()}
// Cuenta con el reloj, no con los fotogramas: si el móvil se bloquea, el tiempo sigue corriendo.
// Cada minuto completo se apunta en el historial.
function tickMantra(){
  mantra.el=(Date.now()-mantra.t0)/1000;var whole=Math.floor(mantra.el/60);
  if(whole>mantra.cred){var d=Math.min(whole-mantra.cred,Math.max(0,30-S.mantraMin));mantra.cred=whole;if(d>0){S.mantraMin+=d;api.onMantra(d)}}
  paintMantra();if(S.mantraMin>=30){buzz([16,40,16]);closeMantra()}
}
function paintMantra(){
  var m=Math.min(30,S.mantraMin+(mantra.on?mantra.el/60-mantra.cred:0)),mm=Math.floor(m),ss=Math.floor((m-mm)*60);$('mantra-clock').textContent=(mm<10?'0':'')+mm+':'+(ss<10?'0':'')+ss;
  $('pulse-ring').setAttribute('stroke-dashoffset',(RING*(1-m/30)).toFixed(1));
  $('pulse-word').textContent=Math.floor(mantra.el/4)%2===0?'Gracias':'Te amo';
}
function closeMantra(){mantra.on=false;mantra.open=false;$('mantra-layer').hidden=true;renderHUD();if(!S.dayCounted)baseHint()}
$('btn-mantra').addEventListener('click',openMantra);$('btn-formula').addEventListener('click',startPulse);$('btn-parar').addEventListener('click',closeMantra);

/* ───────── Camino ───────── */
var NS='http://www.w3.org/2000/svg';
function node(tag,attrs,txt){var n=document.createElementNS(NS,tag);for(var k in attrs)n.setAttribute(k,attrs[k]);if(txt!=null)n.textContent=txt;return n}
function renderCamino(){
  $('c-days').textContent=S.streak;$('c-days-txt').textContent=S.streak===1?'día sostenido':'días sostenidos';$('c-count').textContent=total();
  var vl=$('vasos-list');vl.textContent='';
  S.glasses.forEach(function(g,i){if(!g.text)return;var b=document.createElement('button');b.className='vaso-row';
    b.innerHTML='<span><b></b><small></small></span><i class="dots"><u class="'+(g.am?'on':'')+'"></u><u class="'+(g.pm?'on':'')+'"></u></i>';
    b.querySelector('b').textContent=g.text;b.querySelector('small').textContent=g.kind+': '+g.days+(g.days===1?' día, ':' días, ')+g.count+(g.count===1?' vaciado':' vaciados');
    b.addEventListener('click',function(){show('hoy');goGlass(i)});vl.appendChild(b)});
  var n=S.activeCount+drafts(),full=n>=5;$('btn-nueva').disabled=full;$('btn-nueva').textContent=full?'Ya tienes 5 vasos, el máximo':'+ Nuevo vaso ('+n+' de 5)';
  var R={mirror:'ya veo el cambio',solved:'se ha solucionado',indiff:'ha dejado de importarme'},lc=S.closedLast;$('closed').hidden=!(S.closed>0);
  $('closed-txt').textContent=S.closed===1?'1 vaso cerrado':S.closed+' vasos cerrados';$('closed-last').textContent=lc&&lc.text?'«'+lc.text+'»'+(R[lc.r]?': '+R[lc.r]:''):'';
  var wk=$('week');wk.textContent='';
  S.week.forEach(function(d){var e=document.createElement('div');if(d.today)e.className='today';
    e.innerHTML='<i><u class="'+(d.am?'s':'')+'"></u><u class="'+(d.pm?'m':'')+'"></u></i>';e.appendChild(document.createTextNode(d.today?'Hoy':d.label));wk.appendChild(e)});
  var svg=$('path-svg');svg.textContent='';var dstr='';
  for(var y=30;y<=630;y+=5){var x=160+86*Math.sin((y-30)/86);dstr+=(dstr?'L':'M')+x.toFixed(1)+' '+y}
  var all=node('path',{d:dstr,'class':'p-all'}),done=node('path',{d:dstr,'class':'p-done'});svg.appendChild(all);svg.appendChild(done);
  var len=all.getTotalLength(),F1=.34,fr=function(n){return F1*Math.min(n,30)/30};
  done.setAttribute('stroke-dasharray',(len*fr(S.streak)).toFixed(1)+' '+len.toFixed(1));
  for(var n=1;n<=29;n++){var p=all.getPointAtLength(len*fr(n));svg.appendChild(node('circle',{cx:p.x.toFixed(1),cy:p.y.toFixed(1),r:n<=S.streak?3.6:3,'class':'day'+(n<=S.streak?' on':'')}))}
  var st=[[F1,'≈ 1 mes','Epidermis'],[.57,'3 a 6 meses','Órganos'],[.79,'10 a 12 meses','Transformación global'],[.985,'10 a 20 meses','Cabello']];
  st.forEach(function(s,i){var p=all.getPointAtLength(len*s[0]),on=i===0&&S.streak>=30,left=p.x>160,tx=left?p.x-24:p.x+24;
    svg.appendChild(node('circle',{cx:p.x.toFixed(1),cy:p.y.toFixed(1),r:13,'class':'st'+(on?' on':'')}));
    svg.appendChild(node('text',{x:tx.toFixed(1),y:(p.y-1).toFixed(1),'text-anchor':left?'end':'start'},s[1]));
    svg.appendChild(node('text',{x:tx.toFixed(1),y:(p.y+15).toFixed(1),'text-anchor':left?'end':'start','class':'sub'},s[2]))});
  var p0=all.getPointAtLength(0);if(S.streak>=6)svg.appendChild(node('text',{x:(p0.x+16).toFixed(1),y:(p0.y+4).toFixed(1)},'Día 1'));
  var me=all.getPointAtLength(len*fr(S.streak));svg.appendChild(node('circle',{cx:me.x.toFixed(1),cy:me.y.toFixed(1),r:11,'class':'me'}));
  svg.appendChild(node('text',{x:(me.x>160?me.x-20:me.x+20).toFixed(1),y:(me.y+5).toFixed(1),'text-anchor':me.x>160?'end':'start'},'Hoy · día '+S.streak));
}

/* ───────── Inicio: bienvenida, test de auto-observación y mapa de memorias ─────────
   El test se queda en el móvil (nadie más lo lee): las frases se miran aquí mismo, sin enviarlas a ningún sitio. */
var FRASES=[
  {id:'espejo',t:'Cuando me miro en el espejo pienso…'},
  {id:'edad10',t:'Cuando tenga 10 años más que ahora, me veré…'},
  {id:'deterioro',t:'El deterioro físico lo provoca…'},
  {id:'otrojoven',t:'Cuando veo a alguien de mi edad que parece mucho más joven, pienso…'},
  {id:'belleza',t:'La belleza es…'},
  {id:'cuidarme',t:'Me gustaría cuidarme más, pero…'}
];
// Las tres creencias raíz del Módulo 2, con la frase corta que va al papel (cabe en él) y las pistas que las delatan
var RAICES=[
  {id:'tiempo',papel:'La edad me envejece',kind:'Creencia',sub:'El paso del tiempo es la causa del envejecimiento.',
    kw:['edad','años','tiempo','viej','mayor','cumpl','tarde','ya no','arrug','canas','canos','decrép','ancian','pasa factura','deterior','marchit','peor'],
    no:['no tengo tiempo','sin tiempo','falta de tiempo','tiempo libre','mi tiempo','tener tiempo','tengo tiempo','a tiempo','más tiempo','poco tiempo']},
  {id:'normal',papel:'Envejecer es lo natural',kind:'Creencia',sub:'Envejecer es lo normal, como le pasa a todo el mundo.',
    kw:['normal','natural','todos','todo el mundo','los demás','la gente','genétic','genes','herencia','hered','inevitable','ley de vida','es lo que hay','es así','suerte','hormon','menopaus']},
  {id:'espiritual',papel:'Cuidarme es superficial',kind:'Creencia',sub:'Lo físico y lo espiritual son opuestos; cuidarse es superficial.',
    kw:['superficial','vanidad','vanidos','interior','ego','espíritu','espiritual','frívol','aparentar','apariencia','lo de dentro','por dentro','lo que importa','banal','tontería','egoís','coquet','presumid','postureo']}
];
function norm(x){return String(x||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}
function tiene(t,k){return new RegExp('(^|[^a-z])'+norm(k).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(t)}
// Qué creencias aparecen y en qué frases (las que más aparecen, primero)
function analizar(resp){
  return RAICES.map(function(r){var ev=[];
    FRASES.forEach(function(f){var t=norm(resp[f.id]);if(!t)return;(r.no||[]).forEach(function(n){t=t.split(norm(n)).join(' ')});
      if(r.kw.some(function(k){return tiene(t,k)}))ev.push({f:f.t,r:resp[f.id]})});
    return{r:r,ev:ev}}).filter(function(x){return x.ev.length}).sort(function(a,b){return b.ev.length-a.ev.length})}
var onb={i:0,resp:{},elegida:-1,lista:[],det:[],desde:'hola'},propia={kind:'Creencia'};
function onbStep(k){['hola','test','mapa','propia'].forEach(function(x){$('onb-'+x).hidden=x!==k});$('onb').scrollTop=0;
  var f=k==='test'?null:$('onb-'+k+'-t');if(f)f.focus()}
// Inicio para quien aún no tiene vasos. Con respuestas guardadas (test hecho sin vaso), se retoma en el mapa.
function openOnb(answers){
  if(tour.on)endTour();['papel','avisos','intro'].forEach(function(x){$(x).hidden=true});
  onb={i:0,resp:answers||{},elegida:-1,lista:[],det:[],desde:'hola'};S.onbOpen=true;$('onb-salir').hidden=!S.canExit;
  $('onb').hidden=false;if(answers&&Object.keys(answers).length)pintaMapa();else onbStep('hola');
}
function pintaFrase(){
  var f=FRASES[onb.i],p=$('onb-prog'),c=$('onb-card');$('onb-frase').textContent=f.t;$('onb-resp').value=onb.resp[f.id]||'';
  $('onb-help').hidden=onb.i>0;$('onb-n').textContent=(onb.i+1)+' de '+FRASES.length;
  p.textContent='';FRASES.forEach(function(x,k){var e=document.createElement('i');if(k<=onb.i)e.className='on';p.appendChild(e)});
  c.classList.remove('onb-anim');void c.offsetWidth;c.classList.add('onb-anim');okFrase();$('onb-resp').focus();
}
function okFrase(){var v=$('onb-resp').value.trim(),last=onb.i===FRASES.length-1;
  $('onb-sig').textContent=v?(last?'Ver mi mapa':'Siguiente'):(last?'Saltar y ver mi mapa':'Saltar esta frase')}
function guardaFrase(){var f=FRASES[onb.i],v=$('onb-resp').value.trim().replace(/\s+/g,' ');if(v)onb.resp[f.id]=v;else delete onb.resp[f.id]}
function sigFrase(){guardaFrase();if(onb.i<FRASES.length-1){onb.i++;pintaFrase()}else pintaMapa()}
function atrasFrase(){guardaFrase();if(onb.i>0){onb.i--;pintaFrase()}else onbStep('hola')}
function pintaMapa(){
  var det=analizar(onb.resp),box=$('raices');onb.det=det;onb.lista=det.length?det:RAICES.map(function(r){return{r:r,ev:[]}});onb.elegida=det.length?0:-1;
  $('mapa-lead').textContent=det.length>1?'En lo que has escrito aparecen estas creencias. Antonio aconseja empezar por la que más te preocupe.':
    det.length?'En lo que has escrito aparece esta creencia. Puedes empezar por ella o escribir la tuya.':'No aparece ninguna de las tres creencias más comunes. Elige la que más te suene o escribe la tuya.';
  box.textContent='';
  onb.lista.forEach(function(x,i){var b=document.createElement('button');b.className='raiz';b.setAttribute('role','radio');
    b.innerHTML='<i class="dot" aria-hidden="true"></i><span class="rt"><span class="p"></span><small></small></span>';
    b.querySelector('.p').textContent=x.r.papel;b.querySelector('small').textContent=x.r.sub;
    x.ev.slice(0,2).forEach(function(e){var d=document.createElement('span');d.className='ev';d.innerHTML='<small></small><i></i>';
      d.querySelector('small').textContent=e.f;d.querySelector('i').textContent=e.r;b.querySelector('.rt').appendChild(d)});
    b.addEventListener('click',function(){onb.elegida=i;marcaRaiz()});box.appendChild(b)});
  marcaRaiz();onbStep('mapa');
}
function marcaRaiz(){[].forEach.call($('raices').children,function(b,i){b.setAttribute('aria-checked',String(i===onb.elegida))});$('onb-elegir').disabled=onb.elegida<0}
function setPropia(k){propia.kind=k;$('pk-creencia').setAttribute('aria-checked',String(k==='Creencia'));$('pk-efecto').setAttribute('aria-checked',String(k==='Efecto'));
  $('propia-txt').placeholder=k==='Creencia'?'La edad me envejece':'Las canas'}
function okPropia(){$('propia-ok').disabled=!$('propia-txt').value.trim()}
function abrePropia(desde){onb.desde=desde;setPropia(propia.kind);okPropia();onbStep('propia')}
// Con la frase elegida nace su primer vaso (la app guarda el test y lo crea); después, cómo funciona, sus horas y el tutorial
function finOnb(text,kind){
  var id=api.onOnboarded({answers:onb.resp,roots:onb.det.map(function(x){return x.r.id}),text:text,kind:kind});if(!id)return;
  S.glasses=[{id:id,kind:kind,text:text,days:1,count:0,am:false,pm:false,vol:.75,murk:1,phase:'pending'}];S.current=0;S.onbOpen=false;
  $('onb').hidden=true;syncPhases();renderHUD();baseHint();openIntro();
}
$('onb-salir').addEventListener('click',function(){api.onExit()});
$('onb-empezar').addEventListener('click',function(){onb.i=0;onbStep('test');pintaFrase()});
$('onb-ya').addEventListener('click',function(){abrePropia('hola')});
$('onb-atras').addEventListener('click',atrasFrase);$('onb-sig').addEventListener('click',sigFrase);
$('onb-resp').addEventListener('input',okFrase);
$('onb-resp').addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sigFrase()}});
$('onb-elegir').addEventListener('click',function(){var x=onb.lista[onb.elegida];if(x)finOnb(x.r.papel,x.r.kind)});
$('onb-mia').addEventListener('click',function(){abrePropia('mapa')});
$('mapa-atras').addEventListener('click',function(){onb.i=FRASES.length-1;onbStep('test');pintaFrase()});
$('pk-creencia').addEventListener('click',function(){setPropia('Creencia')});$('pk-efecto').addEventListener('click',function(){setPropia('Efecto')});
$('propia-txt').addEventListener('input',okPropia);
$('propia-txt').addEventListener('keydown',function(e){if(e.key==='Enter'&&!$('propia-ok').disabled){e.preventDefault();$('propia-ok').click()}});
$('propia-ok').addEventListener('click',function(){var t=$('propia-txt').value.trim().replace(/\s+/g,' ');if(t)finOnb(t,propia.kind)});
$('propia-x').addEventListener('click',function(){onbStep(onb.desde)});

/* ───────── Pestañas y arranque ───────── */
var raf=0,last=0;
function loop(now){var dt=Math.min(.034,(now-last)/1000||0);last=now;step(dt);draw(now/1000);raf=requestAnimationFrame(loop)}
function show(v){
  var hoy=v==='hoy';$('view-hoy').hidden=!hoy;$('view-camino').hidden=hoy;
  $('vasos-top').hidden=!hoy;$('btn-hoy').hidden=hoy;
  cancelAnimationFrame(raf);if(hoy){measure();last=performance.now();raf=requestAnimationFrame(loop)}else renderCamino();
}
$('btn-hoy').addEventListener('click',function(){show('hoy')});
$('btn-nueva').addEventListener('click',addGlass);
['manage','progress','method'].forEach(function(v){$('lnk-'+v).addEventListener('click',function(){api.onOpen(v)})});
function onResize(){if(!$('view-hoy').hidden)measure()}
window.addEventListener('resize',onResize);
var ro=window.ResizeObserver?new ResizeObserver(function(){if(!$('view-hoy').hidden&&!drag)measure()}):null;if(ro)ro.observe(scene);
// Cada 30 s (y al volver a la app) se mira la hora: el vaciado que toca y la luz del cielo
function onVisible(){if(document.visibilityState==='visible')clock()}
document.addEventListener('visibilitychange',onVisible);
var clockT=setInterval(clock,30000);

/* ───────── Datos de la app ───────── */
function update(m){
  var first=!booted,cur=G().id,prev={},nuevos=[];S.glasses.forEach(function(g){prev[g.id]=g;if(g.draft)nuevos.push(g)});
  S.streak=m.streak||0;S.total=m.total||0;S.paused=!!m.paused;S.avisosOff=!!m.remindersOff;S.notifOff=!!m.pushOff;S.pushDenied=!!m.pushDenied;S.introSeen=!!m.introSeen;S.canExit=!!m.canExit;
  if(m.tourSeen)S.tourSeen=true;   // visto en otro móvil (va con la cuenta)
  S.hasMantra=!!m.hasMantra;S.activeCount=m.activeCount||0;S.closed=m.closed||0;S.closedLast=m.closedLast||null;S.week=m.week||[];
  if(m.times&&$('avisos').hidden)S.times={am:m.times.am||'08:00',pm:m.times.pm||'22:00'};
  if(first){var now0=new Date();setSky(cielo(now0));S.scene=tramo(now0)}
  if(!mantra.on)S.mantraMin=Math.min(30,m.mantraMin||0);
  S.glasses=(m.glasses||[]).map(function(x){
    var o=prev[x.id],g={id:x.id,kind:x.kind,text:x.text,days:x.days,count:x.count,am:!!x.am,pm:!!x.pm,vol:.75,murk:0,phase:'pending'},done=g[S.scene];
    if(o&&!done&&o.phase!=='done'){g.vol=o.vol;g.murk=o.murk;g.phase=o.phase}   // gesto a medias: se respeta
    else{g.phase=done?'done':'pending';g.murk=done?0:1}
    return g}).concat(nuevos.slice(0,Math.max(0,5-S.activeCount)));
  var i=-1;S.glasses.forEach(function(g,k){if(g.id===cur)i=k});
  if(i<0){i=0;for(var k=0;k<S.glasses.length;k++)if(S.glasses[k].text&&!S.glasses[k][S.scene]){i=k;break}}   // el primero que falte
  S.current=i;
  var was=S.dayCounted;S.dayCounted=!!m.dayDone;
  renderHUD();
  if(S.dayCounted&&!was&&!first&&!S.paused)celebrate();else if(!mantra.open||first)baseHint();
  if(!$('view-camino').hidden)renderCamino();
  if(!$('menu').hidden)renderMenu();
  if(S.onbOpen&&!m.onboarding){S.onbOpen=false;$('onb').hidden=true}   // ya tiene vasos (de otro móvil): fuera el inicio
  if(first){booted=true;show('hoy');
    if(m.onboarding)openOnb(m.onbAnswers);
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(!$('view-hoy').hidden)measure()})}
  else clock();   // las horas pueden haber cambiado (en otro dispositivo o en la hoja de avisos)
  // La explicación y el tutorial se deciden una sola vez y con los datos de la cuenta delante (m.ready): si la app arranca
  // con lo guardado en este móvil, que puede ser antiguo, espera a lo de la cuenta para no repetírselos a quien ya los vio.
  if(!decidido&&m.ready&&!drag){decidido=true;if(!S.onbOpen&&!m.onboarding){if(!S.introSeen)openIntro();else if(!S.tourSeen)startTour()}}
}
function destroy(){cancelAnimationFrame(raf);clearInterval(clockT);window.removeEventListener('resize',onResize);document.removeEventListener('visibilitychange',onVisible);document.removeEventListener('keydown',onKey);if(ro)ro.disconnect()}
window.__nrGame={analizar:analizar,state:function(){return S},sim:sim,rest:rest,dims:function(){return{W:W,H:H,GH:GH,tw:tw,maxDX:maxDX,sink:sink}},mantra:mantra,tramo:tramo,cielo:cielo,sol:sol};
return{update:update,destroy:destroy};
}
