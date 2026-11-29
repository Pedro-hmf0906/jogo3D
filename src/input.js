// Teclas associadas aos comandos da partida.

export const TECLAS = {
  esquerda: ['KeyA', 'ArrowLeft'],
  direita: ['KeyD', 'ArrowRight'],
  cima: ['KeyW', 'ArrowUp'],
  baixo: ['KeyS', 'ArrowDown'],
  atirar: ['Space'],
};


const TECLAS_DO_JOGO = new Set(Object.values(TECLAS).flat());


/** Gerencia as teclas pressionadas pela sua posição física. */
export class Teclado {
  
  constructor(alvo = window) {
    this.pressionadas = new Set();

    alvo.addEventListener('keydown', (e) => {
      // Preserva a ativação dos botões pela tecla Espaço.
      if (
        e.code === 'Space' &&
        e.target instanceof HTMLButtonElement
      ) {
        return;
      }

      // Impede o comportamento padrão das teclas do jogo.
      if (TECLAS_DO_JOGO.has(e.code)) {
        e.preventDefault();
        this.pressionadas.add(e.code);
      }

    });

    alvo.addEventListener('keyup', (e) => {this.pressionadas.delete(e.code);});

    // Evita teclas presas quando a janela perde o foco.
    alvo.addEventListener('blur', () => this.limpar());
  }


  /** Limpa o conjunto de teclas pressionadas. */
  limpar() {
    this.pressionadas.clear();
  }

  
  /** Verifica se pelo menos uma das teclas está pressionada. */
  tecla(...codigos) {
    return codigos.some((c) => this.pressionadas.has(c));
  }
}


/** Calcula um índice circular dentro do total de opções. */
export const indiceCircular = (indice, total) =>
  ((indice % total) + total) % total;