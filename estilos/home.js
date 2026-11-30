// Menú inferior flotante con el botón home general
// - Home (círculo verde):
//     · toque normal: va al home del MK actual (atributo data-home del <body>,
//       ruta relativa a la página, p. ej. "./" o "../").
//     · mantener presionado 3 segundos: va a Principal (la raíz de la app).
// - Principal, Patio de juegos y Atrás: accesos directos.
// Las rutas son relativas para que funcione igual en Vercel y en GitHub Pages,
// donde la app vive dentro de /App-Jugueter-a/.
(function () {
  const DURACION = 3000;
  // Este archivo está en <raíz>/estilos/home.js, así que la raíz es la carpeta de arriba
  const raiz = new URL('../', document.currentScript.src).href;
  const destinoMK = new URL(document.body.dataset.home || './', window.location.href).href;
  const destinoInicio = raiz;
  const destinoPatio = new URL('patio/', raiz).href;

  // El menú vive en #marco (no se desplaza con el contenido de #lienzo)
  const contenedor = document.getElementById('marco') || document.body;
  const lienzo = document.getElementById('lienzo');

  // Medidas del menú
  const ABAJO = 24;          // separación del borde inferior
  const ALTO = 64;           // alto de la píldora
  const CIRCULO = 52;        // diámetro del botón home
  // La barrera empieza a la mitad del círculo home
  const ZONA = ABAJO + ALTO / 2;

  const estilos = document.createElement('style');
  estilos.textContent = `
    /* Barrera inferior: el contenido termina en la mitad del círculo home */
    #lienzo.con-home { padding-bottom: ${ZONA + 24}px; }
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

    /* Píldora flotante oscura */
    .menu-inferior {
      position: fixed;
      left: 50%;
      bottom: ${ABAJO}px;
      z-index: 50;
      display: flex;
      align-items: center;
      gap: 4px;
      height: ${ALTO}px;
      padding: ${(ALTO - CIRCULO) / 2}px;
      border-radius: ${ALTO / 2}px;
      transform: translateX(-50%);
      background: rgba(18, 18, 18, .9);
      -webkit-backdrop-filter: blur(14px);
      backdrop-filter: blur(14px);
      box-shadow: 0 6px 0 0 rgba(0,0,0,.16), 0 2px 4px 0 rgba(0,0,0,.16), inset 0 0 0 1px rgba(255,255,255,.06);
    }

    .menu-inferior .item {
      position: relative;
      width: ${CIRCULO}px;
      height: ${CIRCULO}px;
      display: grid;
      place-items: center;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: rgba(255, 255, 255, .7);
      cursor: pointer;
      text-decoration: none;
      -webkit-tap-highlight-color: transparent;
      transition: color .15s ease, background .15s ease, transform .12s ease;
    }
    .menu-inferior .item:hover { color: #fff; background: rgba(255, 255, 255, .06); }
    .menu-inferior .item:active { transform: scale(.94); }
    .menu-inferior .item:focus-visible { outline: 3px solid #88A024; outline-offset: 2px; }
    .menu-inferior .item svg.icono-menu { width: 22px; height: 22px;
      fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    /* Sección actual: blanco con un punto verde debajo */
    .menu-inferior .item.actual { color: #fff; }
    .menu-inferior .item.actual::after {
      content: ""; position: absolute; bottom: 6px; left: 50%;
      width: 4px; height: 4px; margin-left: -2px; border-radius: 50%; background: #ADD010;
    }

    /* Botón home: círculo verde primario */
    .menu-inferior .home-general {
      background: #ADD010;
      color: #000;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
    }
    .menu-inferior .home-general:hover { background: #B8DA1E; color: #000; }
    .home-general.cargando { transform: scale(.94); }
    /* Anillo que se llena durante los 3 segundos, por fuera del círculo */
    .home-general .anillo { position: absolute; inset: -5px; width: ${CIRCULO + 10}px; height: ${CIRCULO + 10}px; transform: rotate(-90deg); pointer-events: none; }
    .home-general .anillo circle { fill: none; stroke-width: 3; }
    .home-general .anillo .progreso {
      stroke: #ADD010; stroke-linecap: round;
      stroke-dasharray: 182.2; stroke-dashoffset: 182.2;
    }
    .home-general.cargando .anillo .progreso { stroke-dashoffset: 0; transition: stroke-dashoffset ${DURACION}ms linear; }
    .menu-inferior .home-general.completo { background: #fff; }

    .home-aviso {
      position: fixed;
      left: 50%;
      bottom: ${ABAJO + ALTO + 12}px;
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

  const icono = (rutas) => `<svg class="icono-menu" viewBox="0 0 24 24" aria-hidden="true">${rutas}</svg>`;

  // ---- Menú ----
  const menu = document.createElement('nav');
  menu.className = 'menu-inferior';
  menu.setAttribute('aria-label', 'Menú inferior');

  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'item home-general';
  boton.setAttribute('aria-label', 'Home. Toca para ir al home del MK; mantén 3 segundos para ir a Principal');
  boton.innerHTML = `
    <svg class="anillo" viewBox="0 0 62 62" aria-hidden="true">
      <circle class="progreso" cx="31" cy="31" r="29" />
    </svg>
    ${icono('<path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />')}`;

  const enlace = (href, etiqueta, rutas, actual) => {
    const a = document.createElement('a');
    a.className = 'item' + (actual ? ' actual' : '');
    a.href = href;
    a.setAttribute('aria-label', etiqueta);
    a.title = etiqueta;
    if (actual) a.setAttribute('aria-current', 'page');
    a.innerHTML = icono(rutas);
    return a;
  };
  const enPatio = window.location.href.startsWith(destinoPatio);

  const principal = enlace(destinoInicio, 'Principal',
    '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />', false);
  const patio = enlace(destinoPatio, 'Patio de juegos',
    '<path d="M9 3h6M10 3v6.5L4.6 18.4A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.4-2.6L14 9.5V3" /><path d="M7.5 15h9" />', enPatio);

  const atras = document.createElement('button');
  atras.type = 'button';
  atras.className = 'item';
  atras.setAttribute('aria-label', 'Atrás');
  atras.title = 'Atrás';
  atras.innerHTML = icono('<path d="M19 12H5" /><path d="m12 19-7-7 7-7" />');
  atras.addEventListener('click', () => {
    if (window.history.length > 1) window.history.back();
    else window.location.href = destinoMK;
  });

  menu.append(boton, principal, patio, atras);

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

  contenedor.append(zona, aviso, menu);

  // ---- Toque / presión larga del botón home ----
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
