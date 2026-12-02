// Desplegables de navegación: el botón abre/cierra su panel de opciones.
// Si la dirección termina en #<id del desplegable> (p. ej. al volver de una opción), empieza abierto.
document.querySelectorAll('.desplegable').forEach((desplegable) => {
  const boton = desplegable.querySelector(':scope > button');
  const enlaces = desplegable.querySelectorAll('.opcion');
  function abrir(abierto) {
    desplegable.classList.toggle('abierto', abierto);
    boton.setAttribute('aria-expanded', String(abierto));
    enlaces.forEach(a => a.tabIndex = abierto ? 0 : -1);   // cerrado: fuera del orden de tabulación
  }
  boton.addEventListener('click', () => abrir(!desplegable.classList.contains('abierto')));
  abrir(location.hash === '#' + desplegable.id);
});
