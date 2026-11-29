import { lookAt } from './math3d.js';


/** Câmera em terceira pessoa com acompanhamento parcial da nave. */
export class CameraTerceiraPessoa {
  constructor({deslocamento = [0, 2, 7], distanciaOlhar = 15, seguir = 0.6,} = {}) {
    this.deslocamento = deslocamento;
    this.distanciaOlhar = distanciaOlhar;
    this.seguir = seguir;
    this.olho = [0, 0, 0];
  }


  /** Calcula a matriz de visualização a partir da posição do alvo. */
  matrizView(posicaoAlvo) {
    
    const base = [
      posicaoAlvo[0] * this.seguir,
      posicaoAlvo[1] * this.seguir,
      posicaoAlvo[2],
    ];

    // Posiciona a câmera em relação ao alvo.
    this.olho = [
      base[0] + this.deslocamento[0],
      base[1] + this.deslocamento[1],
      base[2] + this.deslocamento[2],
    ];

    // Orienta a câmera para a frente, no sentido -Z.
    const pontoOlhado = [
      base[0],
      base[1],
      base[2] - this.distanciaOlhar,
    ];

    return lookAt(this.olho, pontoOlhado, [0, 1, 0]);
  }
}