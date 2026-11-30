// Botón home general
// - Toque normal: va al home del MK actual (atributo data-home del <body>,
//   ruta relativa a la página, p. ej. "./" o "../").
// - Mantener presionado 3 segundos: va a Principal (la raíz de la app).
// Las rutas son relativas para que funcione igual en Vercel y en GitHub Pages,
// donde la app vive dentro de /App-Jugueter-a/.
(function () {
  const DURACION = 3000;
  // Este archivo está en <raíz>/estilos/home.js, así que la raíz es la carpeta de arriba
  const raiz = new URL('../', document.currentScript.src).href;
  const destinoMK = new URL(document.body.dataset.home || './', window.location.href).href;
  const destinoInicio = raiz;
  // El botón vive en #marco (no se desplaza con el contenido de #lienzo)
  const contenedor = document.getElementById('marco') || document.body;
  const lienzo = document.getElementById('lienzo');
  const ZONA = 116;   // alto de la barrera inferior: unos píxeles por encima del botón

  const estilos = document.createElement('style');
  estilos.textContent = `
    /* Barrera inferior: el contenido termina aquí y nunca queda detrás del botón */
    #lienzo.con-home { padding-bottom: ${ZONA + 16}px; }
    .home-zona {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 45;
      height: ${ZONA}px;
      background: var(--fondo-zona, #fff);
      border-top: 1px solid var(--gray-100, #EBEBEB);
      box-shadow: 0 -4px 8px 0 rgba(170, 175, 182, .25);   /* shadow 01 hacia arriba */
    }

    .home-general {
      position: fixed;
      left: 50%;
      bottom: 28px;
      z-index: 50;
      width: 64px;
      height: 64px;
      margin-left: -32px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: #000;
      color: #ADD010;
      box-shadow: 0 6px 0 0 rgba(0,0,0,.16), 0 2px 4px 0 rgba(0,0,0,.16);
      cursor: pointer;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
      -webkit-tap-highlight-color: transparent;
      transition: transform .12s ease, box-shadow .12s ease;
    }
    .home-general:active, .home-general.cargando { transform: translateY(3px) scale(.96); box-shadow: 0 2px 0 0 rgba(0,0,0,.16); }
    .home-general:focus-visible { outline: 3px solid #88A024; outline-offset: 3px; }
    .home-general .casa { position: absolute; inset: 0; margin: auto; width: 26px; height: 26px;
      fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    /* Anillo que se llena durante los 3 segundos */
    .home-general .anillo { position: absolute; inset: 0; width: 64px; height: 64px; transform: rotate(-90deg); }
    .home-general .anillo circle { fill: none; stroke-width: 4; }
    .home-general .anillo .pista { stroke: rgba(173,208,16,.18); }
    .home-general .anillo .progreso {
      stroke: #ADD010; stroke-linecap: round;
      stroke-dasharray: 182.2; stroke-dashoffset: 182.2;
    }
    .home-general.cargando .anillo .progreso { stroke-dashoffset: 0; transition: stroke-dashoffset ${DURACION}ms linear; }
    .home-general.completo { background: #ADD010; color: #000; }

    .home-aviso {
      position: fixed;
      left: 50%;
      bottom: ${ZONA + 12}px;
      z-index: 50;
      transform: translate(-50%, 8px);
      padding: 8px 12px;
      border-radius: 8px;
      background: rgba(0,0,0,.8);
      color: #fff;
      font: 400 12px/16px "Roboto", system-ui, sans-serif;
      white-space: nowrap;
      opacity: 0;
      pointer-events: none;
      transition: opacity .2s ease, transform .2s ease;
    }
    .home-aviso.visible { opacity: 1; transform: translate(-50%, 0); }
  `;
  document.head.appendChild(estilos);

  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'home-general';
  boton.setAttribute('aria-label', 'Home. Toca para ir al home del MK; mantén 3 segundos para ir a Principal');
  boton.innerHTML = `
    <svg class="anillo" viewBox="0 0 64 64" aria-hidden="true">
      <circle class="pista" cx="32" cy="32" r="29" />
      <circle class="progreso" cx="32" cy="32" r="29" />
    </svg>
    <svg class="casa" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
    </svg>`;

  const aviso = document.createElement('div');
  aviso.className = 'home-aviso';
  aviso.setAttribute('aria-hidden', 'true');

  // La barrera toma el color de fondo de la página (o --fondo-inferior si la página lo define)
  const zona = document.createElement('div');
  zona.className = 'home-zona';
  zona.setAttribute('aria-hidden', 'true');
  if (lienzo) {
    const estilo = getComputedStyle(lienzo);
    const fondo = estilo.getPropertyValue('--fondo-inferior').trim() || estilo.backgroundColor;
    zona.style.setProperty('--fondo-zona', fondo);
    lienzo.classList.add('con-home');
  }

  contenedor.appendChild(zona);
  contenedor.appendChild(aviso);
  contenedor.appendChild(boton);

  let temporizador = null;
  let temporizadorAviso = null;
  let presionado = false;
  let completado = false;

  function reiniciar() {
    clearTimeout(temporizador);
    clearTimeout(temporizadorAviso);
    presionado = false;
    boton.classList.remove('cargando');
    aviso.classList.remove('visible');
  }

  boton.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    try { boton.setPointerCapture(e.pointerId); } catch (_) {}
    presionado = true;
    completado = false;
    void boton.offsetWidth;            // reinicia la transición del anillo
    boton.classList.add('cargando');

    // Si sigue presionado un momento, se explica qué está pasando
    temporizadorAviso = setTimeout(() => {
      aviso.textContent = 'Mantén 3 s para ir a Principal';
      aviso.classList.add('visible');
    }, 400);

    temporizador = setTimeout(() => {
      completado = true;
      boton.classList.add('completo');
      aviso.textContent = 'Yendo a Principal…';
      if (navigator.vibrate) navigator.vibrate(40);
      window.location.href = destinoInicio;
    }, DURACION);
  });

  boton.addEventListener('pointerup', () => {
    if (!presionado) return;
    reiniciar();
    if (!completado) window.location.href = destinoMK;   // toque normal
  });

  boton.addEventListener('pointercancel', reiniciar);
  boton.addEventListener('contextmenu', (e) => e.preventDefault());

  // Teclado (Enter / Espacio): actúa como toque normal
  boton.addEventListener('click', (e) => {
    if (e.detail === 0) window.location.href = destinoMK;
  });

  // Al volver con el botón "atrás" del navegador, deja el botón limpio
  window.addEventListener('pageshow', () => {
    reiniciar();
    boton.classList.remove('completo');
  });
})();
