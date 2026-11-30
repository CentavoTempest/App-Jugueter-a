// Utilidades compartidas por las visualizaciones
window.Graficos = (function () {
  const NS = 'http://www.w3.org/2000/svg';
  const lienzo = document.getElementById('lienzo');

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

  // Tooltip que vive dentro del lienzo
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

  // Botón que alterna entre gráfico y tabla
  function alternarTabla(boton, contenedor) {
    boton.addEventListener('click', () => {
      const tabla = contenedor.classList.toggle('ver-tabla');
      boton.textContent = tabla ? 'Ver gráfico' : 'Ver tabla';
      boton.setAttribute('aria-pressed', String(tabla));
      ocultar();
    });
  }

  const numero = (v) => v.toLocaleString('es-CR');

  return { el, puntoSvg, mostrar, ocultar, alternarTabla, numero };
})();
