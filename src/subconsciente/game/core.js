/* Subconsciente: pantalla de hoy (vaso, frase única, mantra, camino y avisos).
   Va dentro de un shadow root para que sus estilos no toquen el resto de la app.
   La app le pasa los datos con update(modelo) y recibe lo que hace el alumno por las funciones de api:
   onCheck(id, 'am'|'pm'), onMantra(minutos), onTimes({am,pm}), onPause(bool), onEnablePush(),
   onIntroSeen(), onNewRelease(), onOpen('manage'|'progress'|'method'), onExit(). */

const CSS = "/* Plan: el vaso es la pantalla. Arriba, los días y las tres marcas de hoy; abajo, una sola frase con lo que toca ahora, apoyada en la mesa. Dos luces: amanecer y noche. Tipos de la app: Oswald para titulares, Inter para el resto. */\n:host{display:block;height:100%;--brand:#0f6e56;--brand-2:#5DCAA5;--mind:#534ab7;--gold:#e8a93c;--f-display:'Oswald','Arial Narrow',sans-serif;--f-body:'Inter',system-ui,-apple-system,'Segoe UI',sans-serif;--f-hand:'Caveat','Bradley Hand','Segoe Print',cursive}\nbutton{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}\n[hidden]{display:none!important}\n:focus-visible{outline:2px solid var(--mind);outline-offset:3px;border-radius:8px}\n@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}\n.app{--bg-a:#d6e7f0;--bg-b:#fde8d2;--surf-a:#f3e3cb;--surf-b:#e7d1ae;--fg:rgba(0,19,35,.92);--fg-soft:#36424f;--fg-mute:#525d6c;--line:rgba(0,19,35,.16);--chip:rgba(255,255,255,.55);--chip-on:#fff;--accent:#0f6e56;--on-accent:#fff;--veil:rgba(240,246,249,.95);color-scheme:light;\n  position:relative;height:100%;max-width:520px;margin:0 auto;display:flex;flex-direction:column;color:var(--fg);\n  background:linear-gradient(180deg,var(--bg-a) 0%,var(--bg-b) 46%);\n  transition:--bg-a 1.3s ease,--bg-b 1.3s ease,--surf-a 1.3s ease,--surf-b 1.3s ease,color .8s ease;\n  padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);box-sizing:border-box}\n.app.is-pm{--bg-a:#141338;--bg-b:#2b2769;--surf-a:#242158;--surf-b:#16143c;--fg:#eeedfe;--fg-soft:#cbc7f1;--fg-mute:#938fc6;--line:rgba(238,237,254,.15);--chip:rgba(238,237,254,.08);--chip-on:rgba(238,237,254,.2);--accent:#8fe0c4;--on-accent:#12113a;--veil:rgba(22,20,60,.9);color-scheme:dark}\n.lbl{font-size:12.5px;font-weight:600;color:var(--fg-mute)}\n.top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 18px 2px;min-height:56px;box-sizing:border-box}\n.streak{display:flex;align-items:baseline;gap:8px;min-height:44px;text-align:left}\n.streak-num{font-family:var(--f-display);font-weight:600;font-size:40px;line-height:1;font-variant-numeric:tabular-nums}\n.streak-txt{display:flex;align-items:center;gap:1px;font-size:13.5px;font-weight:500;color:var(--fg-soft)}\n.streak-txt svg{width:15px;height:15px;opacity:.75}\n.app.celebrate .streak-num{animation:pop .7s cubic-bezier(.3,1.6,.5,1)}\n@keyframes pop{0%{transform:scale(1)}45%{transform:scale(1.28);color:var(--gold)}100%{transform:scale(1)}}\n.back{display:flex;align-items:center;gap:2px;min-height:44px;font-size:15px;font-weight:600}\n.back svg{width:19px;height:19px}\n.tokens{display:flex;gap:2px;list-style:none;margin:0 -4px 0 0;padding:0}\n.tok{position:relative}\n.tok button{display:grid;place-items:center;width:38px;height:44px}\n.tok i{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;border:1.5px solid var(--line);background:var(--chip);color:var(--fg-mute);transition:background .4s,color .4s,border-color .4s,transform .4s cubic-bezier(.3,1.6,.5,1)}\n.tok svg{width:16px;height:16px}\n.tok span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}\n.tok.on i{transform:scale(1.1);border-color:transparent;color:#fff}\n#tok-am.on i{background:var(--gold)} #tok-pm.on i{background:#7a70e0} #tok-mantra.on i{background:var(--brand)}\n#tok-mantra i{border-color:transparent;background:none;color:var(--accent)}\n#tok-mantra svg{width:30px;height:30px}\n#tok-mantra circle.prog{transition:stroke-dashoffset .3s linear}\n.view{flex:1;min-height:0;display:flex;flex-direction:column}\n#view-hoy{overflow-y:auto;overscroll-behavior:contain}\n#view-hoy>*{flex-shrink:0}\n.scene{position:relative;flex:1;min-height:200px;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}\n.sky-light{position:absolute;width:260px;height:260px;border-radius:50%;right:-84px;top:61%;transform:translateY(-50%);background:radial-gradient(circle,#fffaf0 0 11%,rgba(255,226,160,.9) 12% 19%,rgba(255,214,150,.36) 36%,transparent 68%);transition:all 1.3s ease}\n.is-pm .sky-light{top:25%;right:34px;width:96px;height:96px;background:radial-gradient(circle,#f1eeff 0 25%,rgba(200,192,255,.3) 44%,transparent 70%)}\n.stars{position:absolute;top:0;right:0;bottom:40%;left:0;opacity:0;transition:opacity 1.3s ease;background:radial-gradient(1.4px 1.4px at 12% 22%,#fff 99%,transparent),radial-gradient(1px 1px at 31% 9%,#fff 99%,transparent),radial-gradient(1.6px 1.6px at 47% 31%,#fff 99%,transparent),radial-gradient(1px 1px at 58% 14%,#fff 99%,transparent),radial-gradient(1.2px 1.2px at 22% 47%,#fff 99%,transparent),radial-gradient(1px 1px at 70% 41%,#fff 99%,transparent),radial-gradient(1.3px 1.3px at 8% 62%,#fff 99%,transparent)}\n.is-pm .stars{opacity:.75}\n.surface{position:absolute;left:0;right:0;bottom:0;height:38%;background:linear-gradient(180deg,var(--surf-a),var(--surf-b));box-shadow:inset 0 1px 0 rgba(255,255,255,.6);overflow:hidden}\n.surface::before{content:\"\";position:absolute;right:-12%;top:-40%;width:74%;height:130%;background:radial-gradient(closest-side,rgba(255,238,196,.7),transparent);transition:opacity 1.3s ease}\n.is-pm .surface{box-shadow:inset 0 1px 0 rgba(238,237,254,.14)}\n.is-pm .surface::before{opacity:.12}\n.paper{position:absolute;left:var(--px,40%);top:var(--py,78%);width:var(--pw,150px);height:var(--pw,150px);transform:translate(-50%,-50%) perspective(680px) rotateX(63deg) rotateZ(-5deg);\n  background:linear-gradient(90deg,transparent 49.5%,rgba(90,90,95,.13) 50%,transparent 50.5%),linear-gradient(0deg,transparent 49.5%,rgba(90,90,95,.13) 50%,transparent 50.5%),linear-gradient(160deg,#fff,#f4f2ea);\n  border:1px solid #e3e0d6;border-radius:3px;box-shadow:0 22px 28px rgba(40,30,20,.2);display:flex;align-items:flex-end;justify-content:center;transition:filter 1.3s ease}\n.is-pm .paper{filter:brightness(.78) saturate(.9)}\n.paper span{font-family:var(--f-hand);font-weight:600;color:#33406e;font-size:calc(var(--pw,150px)*.2);line-height:1;text-align:center;padding:0 8% 9%;transform:rotate(-2deg)}\n#cv{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;display:block;touch-action:none}\n.vaso-sw{position:absolute;left:18px;top:2px;display:flex;align-items:center;gap:1px;min-height:36px;font-size:13px;font-weight:600;color:var(--fg-soft)}\n.vaso-sw svg{width:14px;height:14px}\n\n.mantra-layer{position:absolute;top:0;right:0;bottom:0;left:0;z-index:4;background:var(--veil);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;flex-direction:column;align-items:center;gap:14px;padding:16px 24px;text-align:center;animation:fade .35s ease;overflow-y:auto}\n/* Centrado que no recorta: si no cabe, empieza arriba y se puede desplazar */\n.intro::before,.intro::after{content:\"\";flex:1 1 0;min-height:0;margin:-9px 0}\n.mantra-layer>*{margin-top:auto;margin-bottom:auto}\n@keyframes fade{from{opacity:0}to{opacity:1}}\n.formula{max-width:300px;display:flex;flex-direction:column;gap:14px;align-items:center}\n.formula q{font-family:var(--f-hand);font-size:27px;line-height:1.15;quotes:none;color:var(--fg)}\n.pulse{position:relative;width:min(46vw,190px);height:min(46vw,190px);flex:0 0 auto}\n.pulse svg{position:absolute;top:0;left:0;width:100%;height:100%}\n.pulse .orb{position:absolute;top:17%;right:17%;bottom:17%;left:17%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#b7efd9,var(--brand-2) 45%,var(--brand) 100%);box-shadow:0 0 44px rgba(93,202,165,.55);animation:breathe 8s ease-in-out infinite}\n.is-pm .pulse .orb{background:radial-gradient(circle at 35% 30%,#dcd8ff,#8f87e8 45%,#534ab7 100%);box-shadow:0 0 44px rgba(143,135,232,.6)}\n@keyframes breathe{0%,100%{transform:scale(.8)}50%{transform:scale(1)}}\n.pulse b{position:absolute;top:0;right:0;bottom:0;left:0;display:grid;place-items:center;font-family:var(--f-display);font-weight:600;font-size:22px;color:#fff;text-shadow:0 1px 8px rgba(0,0,0,.25)}\n.mantra-time{font-family:var(--f-display);font-size:30px;font-weight:500;font-variant-numeric:tabular-nums;line-height:1}\n.mantra-time small{display:block;font-family:var(--f-body);font-size:11px;color:var(--fg-mute);margin-top:6px;font-weight:500}\n.btn{font-size:15.5px;font-weight:700;padding:13px 28px;border-radius:14px;background:var(--accent);color:var(--on-accent);min-height:48px}\n.btn.ghost{background:transparent;color:var(--fg);border:1px solid var(--line)}\n/* La frase de abajo va apoyada en la mesa: mismo color que el final de la superficie */\n.dock{padding:12px 20px 16px;display:flex;flex-direction:column;gap:12px;background:var(--surf-b)}\n.now{display:flex;flex-direction:column;min-height:144px}\n.now-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}\n.now h2{margin:0;font-family:var(--f-display);font-weight:600;font-size:26px;line-height:1.14;text-wrap:balance}\n.help{flex:0 0 auto;width:32px;height:32px;border-radius:50%;border:1.5px solid var(--line);font-size:14px;font-weight:700;color:var(--fg-soft)}\n.hint{margin:5px 0 0;font-size:15px;line-height:1.4;color:var(--fg-soft);max-width:36ch}\n.now-acts{display:flex;align-items:center;gap:14px;min-height:36px}\n.skip{font-size:13px;color:var(--fg-soft);text-decoration:underline;text-underline-offset:3px;min-height:36px}\n.next{margin-top:6px;font-size:14px;font-weight:700;padding:9px 16px;border-radius:12px;background:var(--accent);color:var(--on-accent);min-height:40px}\n.mantra-bar{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;text-align:left;padding:8px 10px;border-radius:999px;background:var(--chip);border:1px solid var(--line);min-height:56px;transition:background .5s ease,color .5s ease,border-color .5s ease}\n.mantra-bar .mini{width:38px;height:38px;border-radius:50%;flex:0 0 auto;background:radial-gradient(circle at 35% 30%,#b7efd9,var(--brand-2) 45%,var(--brand));animation:breathe 8s ease-in-out infinite}\n.is-pm .mantra-bar .mini{background:radial-gradient(circle at 35% 30%,#dcd8ff,#8f87e8 45%,#534ab7)}\n.mantra-bar .mb-txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}\n.mantra-bar b{font-size:15px;font-weight:600}\n.mantra-bar small{font-size:12px;color:var(--fg-mute);font-variant-numeric:tabular-nums}\n.mantra-bar .play{flex:0 0 auto;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:var(--accent);color:var(--on-accent)}\n.mantra-bar .play svg{width:15px;height:15px;margin-left:2px}\n/* Cuando ya está el vaso, lo que toca es el mantra: la barra pasa a ser lo destacado */\n.app.turn-mantra .mantra-bar{background:var(--accent);color:var(--on-accent);border-color:transparent}\n.app.turn-mantra .mantra-bar small{color:inherit;opacity:.82}\n.app.turn-mantra .mantra-bar .play{background:var(--on-accent);color:var(--accent)}\n.app.turn-mantra .mantra-bar .mini{box-shadow:0 0 0 3px rgba(255,255,255,.25)}\n.intro{position:absolute;top:0;right:0;bottom:0;left:0;z-index:5;background:var(--veil);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:flex;flex-direction:column;align-items:center;gap:18px;padding:24px 26px;text-align:center;animation:fade .35s ease;overflow-y:auto}\n.intro:focus{outline:none}\n.intro h2{font-family:var(--f-display);font-weight:600;font-size:30px;line-height:1.1;margin:0;max-width:15ch;text-wrap:balance}\n.intro-ico{width:54px;height:54px;color:var(--accent);flex:0 0 auto}\n.intro ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px;max-width:310px;text-align:left;counter-reset:n}\n.intro li{display:flex;gap:12px;align-items:flex-start;font-size:15px;line-height:1.4;counter-increment:n}\n.intro li::before{content:counter(n);flex:0 0 auto;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--accent);color:var(--on-accent);font-size:13px;font-weight:700}\n.intro li b{font-weight:600}\n.intro .fine{margin:0;font-size:12px;line-height:1.45;color:var(--fg-mute);max-width:300px}\n.intro .lead{margin:-8px 0 0;font-size:15px;line-height:1.4;color:var(--fg-soft);max-width:30ch}\n.times{display:flex;flex-direction:column;gap:10px;width:100%;max-width:300px}\n.times label{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:60px;box-sizing:border-box;padding:8px 12px 8px 16px;border-radius:16px;background:var(--chip-on);border:1px solid var(--line);font-size:16px;font-weight:600}\n.times label span{display:flex;align-items:center;gap:10px}\n.times svg{width:22px;height:22px;color:var(--gold)}\n.times label+label svg{color:#7a70e0}\n.times input{font-family:var(--f-display);font-size:26px;font-weight:600;color:inherit;border:0;background:transparent;text-align:right;min-height:44px;padding:0;font-variant-numeric:tabular-nums;color-scheme:inherit}\n#view-camino{overflow-y:auto;-webkit-overflow-scrolling:touch;padding:8px 20px 28px;gap:18px}\n.camino-head h1{font-family:var(--f-display);font-weight:600;font-size:32px;line-height:1.1;margin:2px 0 8px;text-wrap:balance}\n.camino-head p{margin:0;font-size:13px;line-height:1.5;color:var(--fg-soft);max-width:46ch}\n.camino-head .count{margin:0 0 8px;font-size:14px;color:var(--fg)}\n.camino-head .count b{font-family:var(--f-display);font-size:20px;font-weight:600;font-variant-numeric:tabular-nums;margin-right:2px}\n.week{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}\n.week div{display:flex;flex-direction:column;align-items:center;gap:5px;padding:8px 0;border-radius:12px;background:var(--chip);border:1px solid var(--line);font-size:10px;color:var(--fg-mute);font-weight:600}\n.week i{display:flex;gap:3px}\n.week u{width:8px;height:8px;border-radius:50%;border:1.5px solid var(--fg-mute);text-decoration:none}\n.week u.s{background:var(--gold);border-color:var(--gold)} .week u.m{background:#7a70e0;border-color:#7a70e0}\n.week .today{border-color:var(--accent);color:var(--fg)}\n#path-svg{width:100%;max-width:360px;align-self:center;height:auto;overflow:visible}\n#path-svg .p-all{fill:none;stroke:var(--fg-mute);stroke-opacity:.45;stroke-width:3;stroke-dasharray:2 9;stroke-linecap:round}\n#path-svg .p-done{fill:none;stroke:var(--accent);stroke-width:4;stroke-linecap:round}\n#path-svg .day{fill:var(--bg-b);stroke:var(--fg-mute);stroke-opacity:.55;stroke-width:1.4}\n#path-svg .day.on{fill:var(--accent);stroke:var(--accent);stroke-opacity:1}\n#path-svg .st{fill:var(--bg-a);stroke:var(--fg-mute);stroke-width:1.6}\n#path-svg .st.on{fill:var(--accent);stroke:var(--accent)}\n#path-svg text{font-family:var(--f-display);font-weight:500;fill:var(--fg);font-size:15px}\n#path-svg text.sub{font-family:var(--f-body);font-size:11.5px;fill:var(--fg-mute);letter-spacing:0;text-transform:none}\n#path-svg .me{fill:var(--gold);stroke:#fff;stroke-width:2.5}\n.closed{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:16px;background:var(--chip);border:1px solid var(--line);font-size:13px;line-height:1.4}\n.closed svg{width:26px;height:26px;flex:0 0 auto;color:var(--gold)}\n.closed small{display:block;color:var(--fg-mute);font-size:11.5px}\n.vasos{display:flex;flex-direction:column;gap:8px}\n.vasos h2{margin:0 0 2px;font-family:var(--f-display);font-weight:600;font-size:20px}\n.vaso-row{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;box-sizing:border-box;text-align:left;padding:11px 14px;border-radius:16px;background:var(--chip);border:1px solid var(--line);min-height:56px}\n.vaso-row span{min-width:0;display:flex;flex-direction:column;gap:2px}\n.vaso-row b{font-size:15px;font-weight:600}\n.vaso-row small{font-size:12px;color:var(--fg-mute)}\n.dots{display:flex;gap:4px;flex:0 0 auto}\n.dots u{width:10px;height:10px;border-radius:50%;border:1.5px solid var(--fg-mute);text-decoration:none}\n.dots u.on:first-child{background:var(--gold);border-color:var(--gold)} .dots u.on:last-child{background:#7a70e0;border-color:#7a70e0}\n.nueva{align-self:flex-start;min-height:40px;padding:0 14px;border-radius:12px;border:1px dashed var(--line);font-size:13.5px;font-weight:600;color:var(--fg-soft)}\n.links{display:flex;flex-direction:column;align-items:flex-start;gap:0}\n.links button{min-height:44px;font-size:14.5px;font-weight:600;color:var(--fg-soft);text-decoration:underline;text-underline-offset:3px}\n/* Sin liberaciones con mantra, el mantra no forma parte del día */\n.no-mantra .mantra-bar,.no-mantra #tok-mantra{display:none}\n.top-l{display:flex;align-items:center;gap:8px;min-width:0}\n.salir{flex:0 0 auto;width:34px;height:44px;margin-left:-8px;display:grid;place-items:center;color:var(--fg-soft)}\n.salir svg{width:20px;height:20px}\n/* Pantallas bajas (móvil pequeño, o Safari con sus barras): se aprieta todo para que el vaso siga mandando */\n@media (max-height:680px){\n  .top{padding:6px 18px 0;min-height:48px}\n  .streak-num{font-size:34px}\n  .scene{min-height:170px}\n  .dock{padding:10px 18px 12px;gap:8px}\n  .now h2{font-size:22px}\n  .hint{font-size:14px;margin-top:3px}\n  .now-acts,.skip{min-height:30px}\n  .now{min-height:124px}\n  .mantra-bar{min-height:48px;padding:6px 8px}\n  .mantra-bar .mini,.mantra-bar .play{width:34px;height:34px}\n  .intro{gap:13px;padding:18px 22px}\n  .intro h2{font-size:25px}\n  .intro-ico{width:42px;height:42px}\n  .intro ol{gap:9px}\n  .intro li{font-size:14px}\n}\n@media (max-width:350px){\n  .top{padding-left:14px;padding-right:14px}\n  .app:not(.is-paused) .streak-txt .long{display:none}\n  .dock{padding-left:14px;padding-right:14px}\n  .now h2{font-size:22px}\n}\n@media (max-height:560px){\n  .scene{min-height:150px}\n  .intro-ico{display:none}\n}";

const HTML = "<div class=\"app is-am\" id=\"app\">\n  <header class=\"top\">\n    <div class=\"top-l\">\n    <button class=\"salir\" id=\"btn-salir\" aria-label=\"Volver a la app\" hidden><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M18 6 6 18M6 6l12 12\"/></svg></button>\n    <button class=\"streak\" id=\"btn-camino\">\n      <span class=\"streak-num\" id=\"streak-num\">12</span>\n      <span class=\"streak-txt\">días<span class=\"long\" id=\"streak-long\">&nbsp;sostenidos</span><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m9 6 6 6-6 6\"/></svg></span>\n    </button>\n    <button class=\"back\" id=\"btn-hoy\" hidden><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m15 6-6 6 6 6\"/></svg>Hoy</button>\n    </div>\n    <ul class=\"tokens\" id=\"tokens\" aria-label=\"Lo de hoy\">\n      <li class=\"tok\" id=\"tok-am\"><button id=\"btn-tok-am\" aria-label=\"Aviso de la mañana\"><i><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4\"/></svg></i></button><span>Mañana</span></li>\n      <li class=\"tok\" id=\"tok-pm\"><button id=\"btn-tok-pm\" aria-label=\"Aviso de la noche\"><i><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z\"/></svg></i></button><span>Noche</span></li>\n      <li class=\"tok\" id=\"tok-mantra\"><button id=\"btn-tok-mantra\" aria-label=\"Mantra\"><i><svg viewBox=\"0 0 36 36\" aria-hidden=\"true\"><circle cx=\"18\" cy=\"18\" r=\"15\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".22\" stroke-width=\"3\"/><circle class=\"prog\" cx=\"18\" cy=\"18\" r=\"15\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-dasharray=\"94.25\" stroke-dashoffset=\"94.25\" transform=\"rotate(-90 18 18)\"/><circle cx=\"18\" cy=\"18\" r=\"5.5\" fill=\"currentColor\"/></svg></i></button><span id=\"tok-mantra-txt\">12 de 30 min</span></li>\n    </ul>\n  </header>\n\n  <main class=\"view\" id=\"view-hoy\" aria-label=\"Hoy\">\n\n    <section class=\"scene\" id=\"scene\">\n      <div class=\"stars\" aria-hidden=\"true\"></div>\n      <div class=\"sky-light\" aria-hidden=\"true\"></div>\n      <div class=\"surface\" aria-hidden=\"true\"></div>\n      <div class=\"paper\" aria-hidden=\"true\"><span id=\"paper-text\">La edad me envejece</span></div>\n      <canvas id=\"cv\" role=\"img\" aria-label=\"Registro de tu vaso de agua. Después de cambiar el agua de tu vaso de verdad, repite el gesto aquí: arrastra este vaso hacia el desagüe para vaciarlo y mantén pulsado para llenarlo.\"></canvas>\n      <button class=\"vaso-sw\" id=\"btn-vaso\" hidden><span id=\"vaso-txt\">Vaso 1 de 2</span><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m9 6 6 6-6 6\"/></svg></button>\n\n    </section>\n\n    <section class=\"dock\" id=\"dock\">\n      <div class=\"now\">\n        <div class=\"now-head\">\n          <h2 id=\"now-title\"></h2>\n          <button class=\"help\" id=\"btn-real\" aria-label=\"Cómo funciona\">?</button>\n        </div>\n        <p class=\"hint\" id=\"hint\" aria-live=\"polite\"></p>\n        <div class=\"now-acts\">\n          <button class=\"skip\" id=\"btn-skip\">Anotar sin gesto</button>\n          <button class=\"next\" id=\"btn-next\" hidden>Siguiente vaso</button>\n          <button class=\"skip\" id=\"btn-hora\" hidden>Cambiar hora</button>\n          <button class=\"next\" id=\"btn-reactivar\" hidden>Reactivar avisos</button>\n          <button class=\"next\" id=\"btn-crear\" hidden>Nueva liberación</button>\n        </div>\n      </div>\n      <button class=\"mantra-bar\" id=\"btn-mantra\">\n        <span class=\"mini\" aria-hidden=\"true\"></span>\n        <span class=\"mb-txt\"><b>Gracias, Te Amo</b><small id=\"mantra-sub\">12 de 30 min hoy</small></span>\n        <span class=\"play\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M7 4.5v15l12-7.5z\"/></svg></span>\n      </button>\n    </section>\n  </main>\n\n  <div class=\"mantra-layer\" id=\"mantra-layer\" hidden>\n    <div class=\"formula\" id=\"formula\">\n      <p class=\"lbl\" style=\"margin:0\">Solo la primera vez del día</p>\n      <q id=\"formula-text\"></q>\n      <button class=\"btn\" id=\"btn-formula\">Ya la he dicho</button>\n    </div>\n    <div id=\"pulse-wrap\" hidden style=\"display:flex;flex-direction:column;align-items:center;gap:14px\">\n      <div class=\"pulse\">\n        <svg viewBox=\"0 0 200 200\" aria-hidden=\"true\"><circle cx=\"100\" cy=\"100\" r=\"92\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\".16\" stroke-width=\"6\"/><circle id=\"pulse-ring\" cx=\"100\" cy=\"100\" r=\"92\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-dasharray=\"578.05\" stroke-dashoffset=\"578.05\" transform=\"rotate(-90 100 100)\"/></svg>\n        <div class=\"orb\"></div><b id=\"pulse-word\">Gracias</b>\n      </div>\n      <div class=\"mantra-time\"><span id=\"mantra-clock\">12:00</span><small>de 30 min de hoy</small></div>\n      <button class=\"btn ghost\" id=\"btn-parar\">Parar</button>\n    </div>\n  </div>\n\n  <div class=\"intro\" id=\"intro\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"intro-title\" tabindex=\"-1\" hidden>\n    <svg class=\"intro-ico\" viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M13 6h22l-3 34a2 2 0 0 1-2 1.8H18a2 2 0 0 1-2-1.8L13 6z\"/><path d=\"M14.3 19c3.2-2 6.4 2 9.7 0s6.5 2 9.7 0\" /><path d=\"M14.3 19 16 40a2 2 0 0 0 2 1.8h12a2 2 0 0 0 2-1.8l1.7-21\" fill=\"currentColor\" fill-opacity=\".14\" stroke=\"none\"/></svg>\n    <h2 id=\"intro-title\">El vaso que cuenta es el de agua</h2>\n    <ol>\n      <li><span>Pon un vaso con agua hasta ¾ sobre el papel donde has escrito lo que quieres liberar.</span></li>\n      <li><span><b>Mañana y noche</b>, vacíalo en el desagüe y vuelve a llenarlo.</span></li>\n      <li><span><b>Anótalo aquí.</b> La app te avisa a su hora y lleva la cuenta.</span></li>\n    </ol>\n    <p class=\"fine\">El vaso de la pantalla solo lleva la cuenta. Sin el de agua, no hay práctica.</p>\n    <button class=\"btn\" id=\"btn-intro\">Entendido</button>\n  </div>\n\n  <div class=\"intro\" id=\"avisos\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"avisos-title\" tabindex=\"-1\" hidden>\n    <svg class=\"intro-ico\" viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M24 7a12 12 0 0 0-12 12v7.5L8.5 33h31L36 26.5V19A12 12 0 0 0 24 7z\"/><path d=\"M19.5 38a4.6 4.6 0 0 0 9 0\"/></svg>\n    <h2 id=\"avisos-title\">¿A qué hora te avisamos?</h2>\n    <p class=\"lead\" id=\"avisos-lead\"></p>\n    <div class=\"times\">\n      <label for=\"t-am\"><span><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4\"/></svg>Mañana</span><input type=\"time\" id=\"t-am\" value=\"08:00\"></label>\n      <label for=\"t-pm\"><span><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z\"/></svg>Noche</span><input type=\"time\" id=\"t-pm\" value=\"22:00\"></label>\n    </div>\n    <p class=\"fine\" id=\"avisos-fine\"></p>\n    <button class=\"btn\" id=\"btn-avisos-ok\">Activar avisos</button>\n    <button class=\"skip\" id=\"btn-pausa\" hidden>Pausar la práctica</button>\n  </div>\n\n  <main class=\"view\" id=\"view-camino\" aria-label=\"Tu camino\" hidden>\n    <header class=\"camino-head\">\n      <h1><span id=\"c-days\">12</span> días sostenidos</h1>\n      <p class=\"count\"><b id=\"c-count\">35</b> vaciados hechos con tu vaso de agua</p>\n      <p>Cada día completo es un paso. Los plazos del mapa son orientativos y vienen del método: la constancia cuenta más que la intensidad.</p>\n    </header>\n    <div class=\"week\" id=\"week\" aria-label=\"Últimos 7 días\"></div>\n    <section class=\"vasos\" aria-label=\"Tus vasos\">\n      <h2>Tus vasos</h2>\n      <div class=\"vasos\" id=\"vasos-list\"></div>\n      <button class=\"nueva\" id=\"btn-nueva\">+ Nueva liberación</button>\n    </section>\n    <nav class=\"links\" aria-label=\"Más\">\n      <button id=\"lnk-manage\">Gestionar liberaciones</button>\n      <button id=\"lnk-progress\">Tu progreso</button>\n      <button id=\"lnk-method\">El método</button>\n    </nav>\n    <svg id=\"path-svg\" viewBox=\"0 0 320 660\" role=\"img\" aria-label=\"Mapa del camino con los días sostenidos y los plazos orientativos del método\"></svg>\n    <div class=\"closed\" id=\"closed\" hidden>\n      <svg viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z\"/></svg>\n      <div><b id=\"closed-txt\"></b></div>\n    </div>\n  </main>\n</div>";

export function mountGame(host, api) {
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
   Aquí solo se guarda lo del momento: el agua del vaso en pantalla y el gesto a medias. */
function sceneNow(){return new Date().getHours()<15?'am':'pm'}
function dayKey(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
var S={scene:sceneNow(),current:0,mantraMin:0,streak:0,total:0,formulaSeen:false,dayCounted:false,introSeen:true,paused:false,notifOff:false,pushDenied:false,
  times:{am:'08:00',pm:'22:00'},glasses:[],hasGlass:false,hasMantra:false,activeCount:0,closed:0,week:[]};
try{S.formulaSeen=localStorage.getItem('nrm-formula-day')===dayKey()}catch(e){}
var EMPTY={id:null,kind:'',text:'',days:0,count:0,am:true,pm:true,vol:.75,murk:0,phase:'done'};
var booted=false;
function total(){return S.total}
var G=function(){return S.glasses[S.current]||EMPTY};
function syncPhases(){S.glasses.forEach(function(g){var done=g[S.scene];g.phase=done?'done':'pending';g.vol=.75;g.murk=done?0:1})}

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
function nextPending(){for(var i=0;i<S.glasses.length;i++)if(i!==S.current&&!S.glasses[i][S.scene])return i;return -1}
// Qué toca ahora: el vaso, el mantra o nada más por hoy. Lo que toca es lo único que destaca.
function turn(){var all=S.glasses.every(function(g){return g[S.scene]}),m=S.mantraMin>=30,on=!S.paused&&!S.notifOff&&(S.hasGlass||S.hasMantra);if(!S.hasMantra)m=true;app.classList.toggle('is-paused',!!S.paused);app.classList.toggle('no-mantra',!S.hasMantra);
  app.classList.toggle('turn-glass',on&&!all);app.classList.toggle('turn-mantra',on&&all&&!m);app.classList.toggle('turn-done',on&&all&&m)}
function at(t){var h=parseInt(t,10);return(h===1?'a la ':'a las ')+h+':'+t.slice(3)}
function nextAviso(){return S.scene==='am'?'Esta noche te avisamos '+at(S.times.pm)+'.':'Mañana te avisamos '+at(S.times.am)+'.'}
function hint(k){
  var g=G(),done=g.phase==='done',day=k==='dayDone',nx=nextPending(),sub=T[k]||k,hora=$('btn-hora');
  $('btn-reactivar').hidden=!S.notifOff||S.pushDenied;$('btn-crear').hidden=true;
  // Sin avisos en el móvil la práctica no puede seguir: es lo primero que se dice
  if(S.notifOff){$('now-title').textContent='Tus avisos están apagados';$('hint').textContent=S.pushDenied?'Están bloqueados en este móvil. Actívalos en sus ajustes para seguir.':'Sin avisos no podemos recordarte el cambio de agua.';
    $('btn-skip').hidden=true;$('btn-next').hidden=true;hora.hidden=true;turn();return}
  if(S.paused){$('now-title').textContent='Práctica en pausa';$('hint').textContent='Tu racha de '+S.streak+' días queda congelada. No te llegan avisos de Subconsciente.';
    $('btn-skip').hidden=true;$('btn-next').hidden=true;hora.hidden=false;hora.textContent='Retomar la práctica';turn();return}
  // Sin vasos: o toca solo el mantra, o todavía no hay ninguna liberación
  if(!S.hasGlass){$('now-title').textContent=S.hasMantra?'Hoy toca tu mantra':'Crea tu primera liberación';
    $('hint').textContent=S.hasMantra?'Gracias, Te Amo: 30 minutos repartidos a lo largo del día.':'Escribe en un papel lo que quieres liberar y pon encima un vaso con agua.';
    $('btn-skip').hidden=true;$('btn-next').hidden=true;hora.hidden=true;$('btn-crear').hidden=S.hasMantra;turn();return}
  if(done&&!day)sub='Van '+g.count+' vaciados. '+(nx>=0?'Te queda el vaso de «'+S.glasses[nx].text+'».':nextAviso());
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
  scene.style.setProperty('--px',rest.x+'px');scene.style.setProperty('--py',rest.y+'px');scene.style.setProperty('--pw',Math.round(bw*4.2)+'px');
  // altura a la que el vaso (un trapecio) contiene tres cuartos de su volumen
  var lo=0,hi=1,b=bw-3,t=tw-3;for(var i=0;i<30;i++){var m=(lo+hi)/2;var f=m*(b+(t-b)*m/2)/((b+t)/2);if(f<.75)lo=m;else hi=m}markH=(lo+hi)/2;
  if(!sim.ready||!drag){sim.x=sim.tx=rest.x;sim.y=sim.ty=rest.y;sim.ang=sim.tang=0;sim.ready=true}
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
  var g=G();if(!g.id)return;g[S.scene]=true;g.count++;S.total++;g.phase='done';g.murk=0;sim.glow=1;buzz([14,40,22]);
  renderHUD();hint('done');api.onCheck(g.id,S.scene);
}
// El día completo lo decide la app con el historial; aquí solo se celebra cuando llega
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
  var g=G(),C=PAL[S.scene],lift=clamp((rest.y-sim.y)/(GH*.3),0,1);
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
  // desagüe (aparece al levantar el vaso)
  var sa=clamp(Math.max(lift*1.4,g.phase==='done'?0:.5),0,1);
  if(sa>.01){ctx.globalAlpha=sa;var sg=ctx.createLinearGradient(0,sink.y-sink.ry,0,sink.y+sink.ry);sg.addColorStop(0,C.sB);sg.addColorStop(1,C.sA);
    ell(sink.x,sink.y,sink.rx,sink.ry);ctx.fillStyle=sg;ctx.fill();ctx.strokeStyle=C.line;ctx.lineWidth=1;ctx.stroke();
    ell(sink.x,sink.y+1,sink.rx*.3,sink.ry*.34);ctx.fillStyle=C.hole;ctx.fill();
    sim.rips.forEach(function(r){ctx.globalAlpha=sa*(1-r.t)*.7;ell(r.x,sink.y,6+r.t*sink.rx*.5,(6+r.t*sink.rx*.5)*.3);ctx.strokeStyle=C.stream;ctx.lineWidth=1.4;ctx.stroke()});
    ctx.globalAlpha=sa*.9;ctx.fillStyle=C.txt;ctx.font='500 11.5px Inter, system-ui, sans-serif';ctx.textAlign='center';ctx.fillText('desagüe',sink.x,sink.y+sink.ry+16);ctx.globalAlpha=1}
  if(!drag&&!mantra.open&&!S.paused&&!S.notifOff&&S.hasGlass){
    if(g.phase==='pending'||(g.phase==='adjust'&&g.vol>.81)){var x0=sim.x+tw+16,x1=sink.x-sink.rx*.55,yy0=rest.y-GH*.5;ctx.strokeStyle=C.txt;ctx.lineWidth=2;ctx.lineCap='round';ctx.lineJoin='round';
      for(var c=0;c<3;c++){var ph=((t*.9+c*.22)%1),xx=lerp(x0,x1,ph);ctx.globalAlpha=Math.sin(ph*Math.PI)*.8;ctx.beginPath();ctx.moveTo(xx-5,yy0-6);ctx.lineTo(xx+1,yy0);ctx.lineTo(xx-5,yy0+6);ctx.stroke()}ctx.globalAlpha=1}
    else if(g.phase==='empty'||(g.phase==='adjust'&&g.vol<.69)){var pr=tw*(.62+.16*Math.sin(t*3.2));ctx.globalAlpha=.3+.25*Math.sin(t*3.2);ell(sim.x,sim.y-GH*.45,pr,pr);ctx.strokeStyle=C.ok;ctx.lineWidth=2;ctx.stroke();ctx.globalAlpha=1}
  }
  // la luz atraviesa el agua y tiñe la mesa del color que tenga: gris si está turbia, verde agua si está limpia
  if(g.vol>.05){var cl=(1-lift)*Math.min(1,g.vol/.75),lx=sim.x+(S.scene==='am'?-bw*1.25:bw*1.1),ly=rest.y+bw*.16,cr=bw*1.9,wc=mix(C.wB,C.mB,g.murk).replace(/[\d.]+\)$/,'');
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
  ctx.beginPath();ctx.moveTo(-bw+1.5,GH/2-9);ctx.lineTo(bw-1.5,GH/2-9);ctx.lineTo(bw,GH/2);ctx.lineTo(-bw,GH/2);ctx.closePath();ctx.fillStyle=S.scene==='am'?'rgba(255,255,255,.62)':'rgba(238,237,254,.2)';ctx.fill();
  ctx.beginPath();ctx.moveTo(-tw,-GH/2);ctx.lineTo(-bw,GH/2);ctx.ellipse(0,GH/2,bw,bw*.13,0,Math.PI,0,true);ctx.lineTo(tw,-GH/2);ctx.strokeStyle=C.line;ctx.lineWidth=2.4;ctx.stroke();
  ctx.beginPath();ctx.ellipse(0,-GH/2,tw,tw*.11,0,0,6.2832);ctx.fillStyle=S.scene==='am'?'rgba(255,255,255,.22)':'rgba(238,237,254,.06)';ctx.fill();ctx.lineWidth=1.6;ctx.stroke();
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
  if(mantra.open||S.paused||S.notifOff||!S.hasGlass)return;var p=pos(e);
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
function openIntro(from){introFrom=from||null;$('btn-intro').textContent=S.introSeen?'Entendido':'Siguiente';$('intro').hidden=false;$('intro').focus()}
$('btn-real').addEventListener('click',function(){openIntro($('btn-real'))});
$('btn-intro').addEventListener('click',function(){$('intro').hidden=true;if(!S.introSeen)openAvisos(true);else if(introFrom)introFrom.focus()});

/* ───────── Avisos: dos horas y, si hace falta, pausa ───────── */
var avisosFrom=null,avisosSetup=false;
function openAvisos(setup,from){
  avisosSetup=!!setup;avisosFrom=from||null;
  $('avisos-title').textContent=setup?'¿A qué hora te avisamos?':'Tus avisos';
  $('avisos-lead').textContent=setup?'Uno al levantarte y otro antes de acostarte, para cambiar el agua.':'Te avisamos para cambiar el agua de tu vaso.';
  $('avisos-fine').textContent=setup?'Al activarlos, el móvil te pedirá permiso. Sin avisos no se puede empezar la práctica.':'Si a esa hora no lo has anotado, te lo recordamos una vez más. La pausa solo detiene los avisos de Subconsciente: los demás se gestionan en tu panel.';
  $('btn-avisos-ok').textContent=setup?'Activar avisos':'Listo';
  $('btn-pausa').hidden=!!setup;$('btn-pausa').textContent=S.paused?'Retomar la práctica':'Pausar la práctica';
  $('t-am').value=S.times.am;$('t-pm').value=S.times.pm;$('avisos').hidden=false;$('avisos').focus();
}
function closeAvisos(){
  S.times.am=$('t-am').value||S.times.am;S.times.pm=$('t-pm').value||S.times.pm;api.onTimes({am:S.times.am,pm:S.times.pm});
  if(avisosSetup){S.introSeen=true;api.onIntroSeen();api.onEnablePush()}
  $('avisos').hidden=true;renderHUD();baseHint();if(avisosFrom)avisosFrom.focus();
}
$('btn-avisos-ok').addEventListener('click',closeAvisos);
$('btn-pausa').addEventListener('click',function(){S.paused=!S.paused;api.onPause(S.paused);closeAvisos()});
$('btn-tok-am').addEventListener('click',function(){openAvisos(false,$('btn-tok-am'))});
$('btn-tok-pm').addEventListener('click',function(){openAvisos(false,$('btn-tok-pm'))});
$('btn-hora').addEventListener('click',function(){if(S.paused){S.paused=false;api.onPause(false);renderHUD();baseHint()}else openAvisos(false,$('btn-hora'))});
// Los avisos apagados los detecta la página de la app; reactivarlos pasa por ella
$('btn-reactivar').addEventListener('click',function(){api.onEnablePush()});
$('btn-crear').addEventListener('click',function(){api.onNewRelease()});
$('btn-salir').addEventListener('click',function(){api.onExit()});

/* ───────── Marcador, vasos y escena ───────── */
function renderHUD(){
  $('streak-num').textContent=S.streak;$('streak-long').textContent='\u00a0'+(S.paused?'en pausa':'sostenidos');
  $('btn-camino').setAttribute('aria-label',S.streak+' días sostenidos'+(S.paused?', en pausa':'')+'. Ver tu camino');
  $('tok-am').classList.toggle('on',S.glasses.every(function(g){return g.am}));
  $('tok-pm').classList.toggle('on',S.glasses.every(function(g){return g.pm}));
  var m=Math.min(30,S.mantraMin),f=m/30;$('tok-mantra').classList.toggle('on',m>=30);
  $('tok-mantra').querySelector('.prog').setAttribute('stroke-dashoffset',(94.25*(1-f)).toFixed(2));
  var txt=Math.floor(m)+' de 30 min';$('tok-mantra-txt').textContent=txt;$('mantra-sub').textContent=m>=30?'30 min de hoy completados':txt+' hoy';
  $('btn-mantra').setAttribute('aria-label',(m>0?'Seguir con':'Empezar')+' el mantra Gracias, Te Amo. '+txt);
  var n=S.glasses.length;$('paper-text').textContent=G().text;$('btn-vaso').hidden=n<2;$('vaso-txt').textContent='Vaso '+(S.current+1)+' de '+n;
  turn();
}
// Con más de una liberación, los vasos van de uno en uno
function goGlass(i){if(drag||i<0)return;S.current=i;sim.parts.length=0;sim.filling=false;renderHUD();baseHint()}
$('btn-vaso').addEventListener('click',function(){goGlass((S.current+1)%S.glasses.length)});
$('btn-next').addEventListener('click',function(){goGlass(nextPending())});
function setScene(sc){
  S.scene=sc;app.classList.toggle('is-pm',sc==='pm');app.classList.toggle('is-am',sc==='am');
  syncPhases();renderHUD();baseHint();
}

/* ───────── Mantra ───────── */
var mantra={open:false,on:false,t0:0,el:0,cred:0},RING=578.05;
function openMantra(){
  if(!S.hasMantra)return;
  mantra.open=true;$('mantra-layer').hidden=false;
  if(!S.formulaSeen&&G().id){var g=G();$('formula-text').textContent='¿Qué memorias hay en mí que me hacen '+(g.kind==='Creencia'?'creer':'experimentar')+' «'+g.text.toLowerCase()+'»? Quiero liberarlas.';$('formula').hidden=false;$('pulse-wrap').hidden=true}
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
$('btn-mantra').addEventListener('click',openMantra);$('btn-tok-mantra').addEventListener('click',openMantra);$('btn-formula').addEventListener('click',startPulse);$('btn-parar').addEventListener('click',closeMantra);

/* ───────── Camino ───────── */
var NS='http://www.w3.org/2000/svg';
function node(tag,attrs,txt){var n=document.createElementNS(NS,tag);for(var k in attrs)n.setAttribute(k,attrs[k]);if(txt!=null)n.textContent=txt;return n}
function renderCamino(){
  $('c-days').textContent=S.streak;$('c-count').textContent=total();
  var vl=$('vasos-list');vl.textContent='';
  S.glasses.forEach(function(g,i){var b=document.createElement('button');b.className='vaso-row';
    b.innerHTML='<span><b></b><small></small></span><i class="dots"><u class="'+(g.am?'on':'')+'"></u><u class="'+(g.pm?'on':'')+'"></u></i>';
    b.querySelector('b').textContent=g.text;b.querySelector('small').textContent=g.kind+': '+g.days+(g.days===1?' día, ':' días, ')+g.count+(g.count===1?' vaciado':' vaciados');
    b.addEventListener('click',function(){show('hoy');goGlass(i)});vl.appendChild(b)});
  $('btn-nueva').textContent='+ Nueva liberación ('+S.activeCount+' de 5)';
  $('closed').hidden=!(S.closed>0);$('closed-txt').textContent=S.closed===1?'1 liberación cerrada':S.closed+' liberaciones cerradas';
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

/* ───────── Pestañas y arranque ───────── */
var raf=0,last=0;
function loop(now){var dt=Math.min(.034,(now-last)/1000||0);last=now;step(dt);draw(now/1000);raf=requestAnimationFrame(loop)}
function show(v){
  var hoy=v==='hoy';$('view-hoy').hidden=!hoy;$('view-camino').hidden=hoy;
  $('btn-camino').hidden=!hoy;$('tokens').hidden=!hoy;$('btn-hoy').hidden=hoy;
  cancelAnimationFrame(raf);if(hoy){measure();last=performance.now();raf=requestAnimationFrame(loop)}else renderCamino();
}
$('btn-camino').addEventListener('click',function(){show('camino')});$('btn-hoy').addEventListener('click',function(){show('hoy')});
$('btn-nueva').addEventListener('click',function(){api.onNewRelease()});
['manage','progress','method'].forEach(function(v){$('lnk-'+v).addEventListener('click',function(){api.onOpen(v)})});
function onResize(){if(!$('view-hoy').hidden)measure()}
window.addEventListener('resize',onResize);
var ro=window.ResizeObserver?new ResizeObserver(function(){if(!$('view-hoy').hidden&&!drag)measure()}):null;if(ro)ro.observe(scene);
// La escena la marca la hora: mañana hasta las 15:00, noche después
function clock(){var sc=sceneNow();if(sc!==S.scene&&!drag&&!mantra.open)setScene(sc)}
function onVisible(){if(document.visibilityState==='visible')clock()}
document.addEventListener('visibilitychange',onVisible);
var clockT=setInterval(clock,60000);

/* ───────── Datos de la app ───────── */
function update(m){
  var first=!booted,cur=G().id,prev={};S.glasses.forEach(function(g){prev[g.id]=g});
  S.streak=m.streak||0;S.total=m.total||0;S.paused=!!m.paused;S.notifOff=!!m.pushOff;S.pushDenied=!!m.pushDenied;S.introSeen=!!m.introSeen;
  S.hasMantra=!!m.hasMantra;S.activeCount=m.activeCount||0;S.closed=m.closed||0;S.week=m.week||[];$('btn-salir').hidden=!m.canExit;
  if(m.times&&$('avisos').hidden)S.times={am:m.times.am||'08:00',pm:m.times.pm||'22:00'};
  if(!mantra.on)S.mantraMin=Math.min(30,m.mantraMin||0);
  S.glasses=(m.glasses||[]).map(function(x){
    var o=prev[x.id],g={id:x.id,kind:x.kind,text:x.text,days:x.days,count:x.count,am:!!x.am,pm:!!x.pm,vol:.75,murk:0,phase:'pending'},done=g[S.scene];
    if(o&&!done&&o.phase!=='done'){g.vol=o.vol;g.murk=o.murk;g.phase=o.phase}   // gesto a medias: se respeta
    else{g.phase=done?'done':'pending';g.murk=done?0:1}
    return g});
  S.hasGlass=S.glasses.length>0;
  var i=-1;S.glasses.forEach(function(g,k){if(g.id===cur)i=k});
  if(i<0){i=0;for(var k=0;k<S.glasses.length;k++)if(!S.glasses[k][S.scene]){i=k;break}}   // el primero que falte
  S.current=i;
  var was=S.dayCounted;S.dayCounted=!!m.dayDone;
  renderHUD();
  if(S.dayCounted&&!was&&!first&&!S.paused)celebrate();else if(!mantra.open||first)baseHint();
  if(!$('view-camino').hidden)renderCamino();
  if(first){booted=true;app.classList.toggle('is-pm',S.scene==='pm');app.classList.toggle('is-am',S.scene==='am');show('hoy');
    if(!S.introSeen)openIntro();
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(!$('view-hoy').hidden)measure()})}
}
function destroy(){cancelAnimationFrame(raf);clearInterval(clockT);window.removeEventListener('resize',onResize);document.removeEventListener('visibilitychange',onVisible);if(ro)ro.disconnect()}
window.__nrGame={state:function(){return S},sim:sim,rest:rest,dims:function(){return{W:W,H:H,GH:GH,tw:tw,maxDX:maxDX,sink:sink}},mantra:mantra};
return{update:update,destroy:destroy};
}
