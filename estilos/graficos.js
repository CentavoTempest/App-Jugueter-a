// Utilidades compartidas por las visualizaciones
window.Graficos = (function () {
  const NS = 'http://www.w3.org/2000/svg';
  const lienzo = document.getElementById('lienzo');
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Crea un elemento SVG con atributos
  function el(tag, attrs = {}, padre) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (padre) padre.appendChild(n);
    return n;
  }

  // Convierte la posición del puntero a coordenadas del SVG (respeta la escala del lienzo)
  function puntoSvg(svg, e) {
    const p = svg.createSVGPoint();
    p.x = e.clientX; p.y = e.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  }

  // ---- Tooltip que vive dentro del lienzo ----
  const tip = document.createElement('div');
  tip.className = 'tooltip body-12';
  tip.setAttribute('role', 'status');
  lienzo.appendChild(tip);

  function mostrar(html, e) {
    tip.innerHTML = html;
    tip.classList.add('visible');
    // Coordenadas dentro del lienzo, que puede estar desplazado (scroll)
    const r = lienzo.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top + lienzo.scrollTop;
    let x = px + 14;
    let y = py - tip.offsetHeight - 14;
    if (x + tip.offsetWidth > lienzo.clientWidth - 10) x = px - tip.offsetWidth - 14;
    if (y < lienzo.scrollTop + 10) y = py + 18;
    tip.style.left = Math.max(10, x) + 'px';
    tip.style.top = y + 'px';
  }
  function ocultar() { tip.classList.remove('visible'); }

  // ---- Vista de tabla ----
  function alternarTabla(boton, contenedor) {
    boton.addEventListener('click', () => {
      const tabla = contenedor.classList.toggle('ver-tabla');
      boton.textContent = tabla ? 'Ver gráfico' : 'Ver tabla';
      boton.setAttribute('aria-pressed', String(tabla));
      ocultar();
    });
  }

  // ---- Animación ----
  const curvas = {
    salida: (t) => 1 - Math.pow(1 - t, 3),
    // Se pasa un poco y regresa: sensación de rebote físico
    rebote: (t) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  };

  // Llama a paso(v) con v de 0 a 1. `vigente` permite cancelar si el gráfico se vuelve a dibujar.
  function animar({ duracion = 600, retraso = 0, curva = curvas.salida, paso, vigente = () => true }) {
    return new Promise((listo) => {
      if (reducido) { if (vigente()) paso(1); listo(); return; }
      const t0 = performance.now() + retraso;
      function cuadro(ahora) {
        if (!vigente()) { listo(); return; }
        const t = Math.min(1, Math.max(0, (ahora - t0) / duracion));
        paso(curva(t));
        if (t < 1) requestAnimationFrame(cuadro); else listo();
      }
      requestAnimationFrame(cuadro);
    });
  }

  // ---- Filtros tipo chip, con selección múltiple ----
  // opciones: [{ valor, texto, color? }]
  // todos: texto del chip que muestra todo (p. ej. "Global"). Reglas:
  //  - Con todo visible, tocar una categoría deja solo esa.
  //  - Después, cada toque suma o quita categorías (p. ej. Motores + Compresores).
  //  - Si se quitan todas, o se toca "todos", vuelve a mostrarse todo.
  // alCambiar recibe un Set con las categorías elegidas.
  function filtros(contenedor, { etiqueta, opciones, todos = 'Todos', alCambiar }) {
    const todas = opciones.map(o => o.valor);
    let elegidos = new Set(todas);
    const esTodo = () => elegidos.size === todas.length;

    contenedor.classList.add('filtros');
    contenedor.innerHTML = `<span class="filtros-etiqueta body-12-semi">${etiqueta} <span class="filtros-ayuda">· puedes elegir varios</span></span><div class="chips" role="group" aria-label="${etiqueta}"></div>`;
    const caja = contenedor.querySelector('.chips');

    function crear(texto, color, alTocar) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip body-12-semi';
      b.innerHTML = (color ? `<i style="background:${color}"></i>` : '') + texto;
      b.addEventListener('click', () => { alTocar(); pintar(); alCambiar(new Set(elegidos)); });
      caja.appendChild(b);
      return b;
    }

    const botonTodos = crear(todos, null, () => { elegidos = new Set(todas); });
    const botones = opciones.map((o) => ({
      o,
      b: crear(o.texto, o.color, () => {
        if (esTodo()) elegidos = new Set([o.valor]);
        else if (elegidos.has(o.valor)) elegidos.delete(o.valor);
        else elegidos.add(o.valor);
        if (elegidos.size === 0) elegidos = new Set(todas);
      }),
    }));

    function pintar() {
      const todo = esTodo();
      botonTodos.classList.toggle('activo', todo);
      botonTodos.setAttribute('aria-pressed', String(todo));
      botones.forEach(({ b, o }) => {
        const activo = !todo && elegidos.has(o.valor);
        b.classList.toggle('activo', activo);
        b.setAttribute('aria-pressed', String(activo));
      });
    }
    pintar();
  }

  // Ancho disponible de un contenedor (para dibujar el SVG a su tamaño real)
  function ancho(nodo) { return Math.round(nodo.getBoundingClientRect().width); }

  // Llama a fn cuando cambia el ancho del contenedor (girar el teléfono, redimensionar la ventana)
  function alCambiarAncho(nodo, fn) {
    let ultimo = ancho(nodo);
    let espera = null;
    new ResizeObserver(() => {
      const a = ancho(nodo);
      if (!a || a === ultimo) return;
      ultimo = a;
      clearTimeout(espera);
      espera = setTimeout(fn, 150);
    }).observe(nodo);
  }

  const numero = (v) => v.toLocaleString('es-CR');

  return { el, puntoSvg, mostrar, ocultar, alternarTabla, animar, curvas, filtros, numero, reducido, ancho, alCambiarAncho };
})();
