import {
  DISTANCIA_SPAWN,
  LIMITE_X,
  LIMITE_Y,
  VELOCIDADE_NAVE,
} from './config.js';

import { aleatorio, limitar } from './math3d.js';



/** Nave do jogador, com movimento nos eixos X e Y. */
export class Nave {
  constructor() {
    this.pos = [0, 0, 0];
    this.inclinacao = 0;
    this.raio = 0.8;
  }

  /** Atualiza a posição e a inclinação da nave. */
  atualizar(dx, dy, dt) {
    this.pos[0] = limitar(
      this.pos[0] + dx * VELOCIDADE_NAVE * dt,
      -LIMITE_X,
      LIMITE_X
    );

    this.pos[1] = limitar(
      this.pos[1] + dy * VELOCIDADE_NAVE * dt,
      -LIMITE_Y,
      LIMITE_Y
    );

    // Suaviza a inclinação durante o movimento lateral.
    const alvo = -dx * 0.5;
    this.inclinacao += (alvo - this.inclinacao) * Math.min(1, 8 * dt);
  }
}



/** Cria um asteroide com características aleatórias. */
export function novoAsteroide(z = null) {
  const tam = aleatorio(0.6, 1.5);

  return {
    pos: [
      aleatorio(-7, 7),
      aleatorio(-4, 4),
      z === null ? aleatorio(DISTANCIA_SPAWN, -10) : z,
    ],

    tipo: Math.floor(Math.random() * 3),
    tamanho: tam,

    // Raio de colisão proporcional ao tamanho.
    raio: tam * 0.9,

    giro: [aleatorio(-2, 2), aleatorio(-2, 2), ],
    angulo: [0, 0],
  };
}