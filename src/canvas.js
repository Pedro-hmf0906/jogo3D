/** Ajusta a resolução interna do canvas à área exibida e à densidade de pixels. */

export function ajustarCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const largura = Math.floor(canvas.clientWidth * dpr);
  const altura = Math.floor(canvas.clientHeight * dpr);

  if (canvas.width !== largura || canvas.height !== altura) {
    canvas.width = largura;
    canvas.height = altura;
  }

  return largura > 0 && altura > 0;
}