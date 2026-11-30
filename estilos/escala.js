// Escala el lienzo de 402 x 874 para que quepa completo en la ventana
(function () {
  function ajustarEscala() {
    const reserva = document.body.dataset.reserva ? Number(document.body.dataset.reserva) : 0;
    const escala = Math.min(1, window.innerWidth / 402, (window.innerHeight - reserva) / 874);
    document.documentElement.style.setProperty('--escala', escala);
  }
  window.addEventListener('resize', ajustarEscala);
  ajustarEscala();
})();
