// Código QR ficticio (solo visual, no se puede leer): 25 × 25 módulos con los tres
// patrones de esquina y las líneas de sincronía, el resto con un patrón pseudoaleatorio fijo.
window.qrFicticio = function (semilla = 11) {
  const N = 25;
  let s = semilla;
  const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const m = Array.from({ length: N }, () => Array(N).fill(false));
  const reservado = Array.from({ length: N }, () => Array(N).fill(false));

  // Patrón de esquina 7 × 7 (más su margen blanco)
  function esquina(f0, c0) {
    for (let f = -1; f <= 7; f++) for (let c = -1; c <= 7; c++) {
      const y = f0 + f, x = c0 + c;
      if (y < 0 || x < 0 || y >= N || x >= N) continue;
      reservado[y][x] = true;
      const borde = f === 0 || f === 6 || c === 0 || c === 6;
      const centro = f >= 2 && f <= 4 && c >= 2 && c <= 4;
      m[y][x] = f >= 0 && f <= 6 && c >= 0 && c <= 6 && (borde || centro);
    }
  }
  esquina(0, 0); esquina(0, N - 7); esquina(N - 7, 0);

  // Patrón de alineación pequeño
  for (let f = -2; f <= 2; f++) for (let c = -2; c <= 2; c++) {
    const y = 18 + f, x = 18 + c;
    reservado[y][x] = true;
    m[y][x] = Math.max(Math.abs(f), Math.abs(c)) !== 1;
  }

  // Líneas de sincronía
  for (let i = 8; i < N - 8; i++) {
    reservado[6][i] = reservado[i][6] = true;
    m[6][i] = m[i][6] = i % 2 === 0;
  }

  // Datos "falsos"
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!reservado[y][x]) m[y][x] = azar() > 0.52;
  }

  let rects = '';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (m[y][x]) rects += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`;
  }
  return `<svg viewBox="-2 -2 ${N + 4} ${N + 4}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" aria-hidden="true">` +
    `<rect x="-2" y="-2" width="${N + 4}" height="${N + 4}" fill="#fff"/><g fill="#000">${rects}</g></svg>`;
};
