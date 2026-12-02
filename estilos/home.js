// Botón home general (menú inferior)
// - Toque corto: va al home del MK actual (atributo data-home del <body>,
//   ruta relativa a la página, p. ej. "./" o "../").
// - Mantener presionado 1,5 segundos: va a Principal (la raíz de la app).
//   Mientras se mantiene, una barra de carga muestra el avance.
// - Si se mantiene y se suelta antes de completar: se cancela y NO navega
//   (así un toque largo por error no saca de la pantalla actual).
// Las rutas son relativas para que funcione igual en Vercel y en GitHub Pages,
// donde la app vive dentro de /App-Jugueter-a/.
(function () {
  const DURACION = 1500;   // ms de presión para ir a Principal
  const TOQUE = 300;       // hasta aquí cuenta como toque corto; más que esto ya es "mantener"

  // Este archivo está en <raíz>/estilos/home.js, así que la raíz es la carpeta de arriba
  const raiz = new URL('../', document.currentScript.src).href;
  const destinoMK = new URL(document.body.dataset.home || './', window.location.href).href;
  const destinoInicio = raiz;

  // El botón vive en #marco (no se desplaza con el contenido de #lienzo)
  const contenedor = document.getElementById('marco') || document.body;
  const lienzo = document.getElementById('lienzo');

  // Medidas
  const ABAJO = 30;          // separación del borde inferior
  const CIRCULO = 56;        // diámetro del botón home
  // La barrera empieza a la mitad del círculo home
  const ZONA = ABAJO + CIRCULO / 2;

  const estilos = document.createElement('style');
  estilos.textContent = `
    /* Barrera inferior: el contenido termina en la mitad del círculo home */
    /* El contenido termina 40 px por encima del botón home (no solo de la barrera),
       para que al tocar lo último de la página no se active el home por error */
    #lienzo.con-home { padding-bottom: ${ABAJO + CIRCULO + 40}px; }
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

    /* Botón home: círculo verde primario, sin borde */
    .home-general {
      position: fixed;
      left: 50%;
      bottom: ${ABAJO}px;
      z-index: 50;
      width: ${CIRCULO}px;
      height: ${CIRCULO}px;
      margin-left: -${CIRCULO / 2}px;
      display: grid;
      place-items: center;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: #ADD010;       /* el home es el único botón en verde; sin sombra */
      color: #000;
      cursor: pointer;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
      -webkit-tap-highlight-color: transparent;
      transition: transform .12s ease, background .12s ease;
    }
    .home-general:hover { background: #B9DA2A; }
    .home-general:active, .home-general.presionado { transform: translateY(2px) scale(.96); }
    .home-general:focus-visible { outline: 3px solid #000; outline-offset: 3px; }
    /* Casa rellena con puerta en arco */
    .home-general svg { width: 26px; height: 26px; fill: currentColor; }

    /* Aviso con barra de carga, encima del botón */
    .home-aviso {
      position: fixed;
      left: 50%;
      bottom: ${ABAJO + CIRCULO + 16}px;
      z-index: 50;
      width: 220px;
      padding: 10px 12px 12px;
      border-radius: 12px;
      transform: translate(-50%, 8px);
      background: rgba(0, 0, 0, .85);
      color: #fff;
      font: 400 12px/16px "Roboto", system-ui, sans-serif;
      text-align: center;
      opacity: 0;
      pointer-events: none;
      transition: opacity .15s ease, transform .15s ease;
    }
    .home-aviso.visible { opacity: 1; transform: translate(-50%, 0); }
    .home-aviso .texto { display: block; margin-bottom: 8px; }
    .home-aviso .pista {
      display: block;
      height: 6px;
      border-radius: 3px;
      background: rgba(255, 255, 255, .2);
      overflow: hidden;
    }
    .home-aviso .relleno {
      display: block;
      width: 100%;
      height: 100%;
      border-radius: 3px;
      background: #ADD010;
      transform: scaleX(0);
      transform-origin: left center;
    }
  `;
  document.head.appendChild(estilos);

  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'home-general';
  boton.setAttribute('aria-label', 'Home. Toca para ir al home del MK; mantén 1,5 segundos para ir a Principal');
  boton.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.4c.6 0 1.2.2 1.7.6l6.4 5.6c.8.7 1.2 1.6 1.2 2.6V19a2.4 2.4 0 0 1-2.4 2.4h-2.7a1.5 1.5 0 0 1-1.5-1.5V16a2.7 2.7 0 0 0-5.4 0v3.9a1.5 1.5 0 0 1-1.5 1.5H5.1A2.4 2.4 0 0 1 2.7 19v-7.8c0-1 .4-1.9 1.2-2.6L10.3 3c.5-.4 1.1-.6 1.7-.6z" />
    </svg>`;

  const aviso = document.createElement('div');
  aviso.className = 'home-aviso';
  aviso.setAttribute('role', 'status');
  aviso.innerHTML = `<span class="texto"></span><span class="pista"><span class="relleno"></span></span>`;
  const avisoTexto = aviso.querySelector('.texto');
  const relleno = aviso.querySelector('.relleno');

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

  contenedor.append(zona, aviso, boton);

  // ---- Toque / presión larga ----
  let inicio = 0;
  let cuadro = null;
  let presionado = false;
  let completado = false;
  let ocultarAviso = null;

  function mostrarAviso(texto) {
    clearTimeout(ocultarAviso);
    avisoTexto.textContent = texto;
    aviso.classList.add('visible');
  }

  function detener() {
    cancelAnimationFrame(cuadro);
    presionado = false;
    boton.classList.remove('presionado');
  }

  // Avanza la barra de carga mientras se mantiene presionado
  function avanzar(ahora) {
    if (!presionado) return;
    const t = Math.min(1, (ahora - inicio) / DURACION);
    relleno.style.transform = `scaleX(${t})`;
    if (ahora - inicio > TOQUE && !aviso.classList.contains('visible')) {
      mostrarAviso('Mantén para ir a Principal');
    }
    if (t >= 1) {
      completado = true;
      detener();
      avisoTexto.textContent = 'Yendo a Principal…';
      if (navigator.vibrate) navigator.vibrate(40);
      window.location.href = destinoInicio;
      return;
    }
    cuadro = requestAnimationFrame(avanzar);
  }

  boton.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    try { boton.setPointerCapture(e.pointerId); } catch (_) {}
    presionado = true;
    completado = false;
    inicio = performance.now();
    relleno.style.transform = 'scaleX(0)';
    boton.classList.add('presionado');
    cuadro = requestAnimationFrame(avanzar);
  });

  boton.addEventListener('pointerup', () => {
    if (!presionado) return;
    const duro = performance.now() - inicio;
    detener();
    if (completado) return;
    if (duro <= TOQUE) {
      // Toque corto: home del MK
      aviso.classList.remove('visible');
      window.location.href = destinoMK;
    } else {
      // Se mantuvo y se soltó antes de tiempo: se cancela y se queda en la pantalla
      mostrarAviso('Cancelado');
      relleno.style.transform = 'scaleX(0)';
      ocultarAviso = setTimeout(() => aviso.classList.remove('visible'), 700);
    }
  });

  boton.addEventListener('pointercancel', () => {
    detener();
    aviso.classList.remove('visible');
  });
  boton.addEventListener('contextmenu', (e) => e.preventDefault());

  // Teclado (Enter / Espacio): actúa como toque corto
  boton.addEventListener('click', (e) => {
    if (e.detail === 0) window.location.href = destinoMK;
  });

  // Al volver con el botón "atrás" del navegador, deja todo limpio
  window.addEventListener('pageshow', () => {
    detener();
    completado = false;
    aviso.classList.remove('visible');
    relleno.style.transform = 'scaleX(0)';
  });
})();
