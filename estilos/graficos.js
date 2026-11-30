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
    const r = lienzo.getBoundingClientRect();
    const esc = r.width / 402;
    let x = (e.clientX - r.left) / esc + 14;
    let y = (e.clientY - r.top) / esc - tip.offsetHeight - 14;
    if (x + tip.offsetWidth > 392) x = (e.clientX - r.left) / esc - tip.offsetWidth - 14;
    if (y < 10) y = (e.clientY - r.top) / esc + 18;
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

  // ---- Filtros tipo chip ----
  // opciones: [{ valor, texto, color? }]; multiple: varios a la vez (siempre queda al menos uno)
  function filtros(contenedor, { etiqueta, opciones, multiple = false, seleccion, alCambiar }) {
    let elegidos = new Set(multiple ? seleccion : [seleccion]);
    contenedor.classList.add('filtros');
    contenedor.innerHTML = `<span class="filtros-etiqueta body-12-semi">${etiqueta}</span><div class="chips" role="group" aria-label="${etiqueta}"></div>`;
    const caja = contenedor.querySelector('.chips');
    const botones = opciones.map((o) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip body-12-semi';
      b.innerHTML = (o.color ? `<i style="background:${o.color}"></i>` : '') + o.texto;
      b.addEventListener('click', () => {
        if (multiple) {
          if (elegidos.has(o.valor)) { if (elegidos.size > 1) elegidos.delete(o.valor); }
          else elegidos.add(o.valor);
        } else {
          elegidos = new Set([o.valor]);
        }
        pintar();
        alCambiar(multiple ? new Set(elegidos) : o.valor);
      });
      caja.appendChild(b);
      return { b, o };
    });
    function pintar() {
      botones.forEach(({ b, o }) => {
        const activo = elegidos.has(o.valor);
        b.classList.toggle('activo', activo);
        b.setAttribute('aria-pressed', String(activo));
      });
    }
    pintar();
  }

  const numero = (v) => v.toLocaleString('es-CR');

  return { el, puntoSvg, mostrar, ocultar, alternarTabla, animar, curvas, filtros, numero, reducido };
})();
