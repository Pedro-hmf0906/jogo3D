/** Atualiza a interface da partida sem alterar suas regras. */

import {
  multiplicar,
  projetarParaTela,
} from './math3d.js';


const RESULTADOS = {
  derrota: [
    'MISSÃO FRACASSADA',
    'Sinal da Falcão-1 perdido.',
  ],

  vitoria: [
    'MISSÃO CONCLUÍDA',
    'Falcão-1 a bordo da Aurora.<br>Bem-vindo de volta, piloto.',
  ],
};


export class Hud {
  constructor() {
    // Armazena as referências aos elementos da interface.
    const ids = [
      'hudCoracoes',
      'hudPontos',
      'fim',
      'vitoria',
      'carga',
      'cargaTxt',
      'cargaCheia',
      'barraCheia',
      'pct',
      'naveProgresso',
      'popupPontos',
    ];

    this.el = Object.fromEntries(
      ids.map((id) => [
        id,
        document.getElementById(id),
      ])
    );

    this.reiniciar();
  }


  /** Restaura o estado inicial da interface. */
  reiniciar() {
    this.chaveCarga = null;
    this.pctMostrado = -1;
    this.resultado = null;
    this.pontosPendentes = [];

    this.el.popupPontos.replaceChildren();
  }


  // ---------- Vidas e pontuação ----------

  /** Atualiza as vidas, a pontuação e o resultado da partida. */
  atualizar(jogo) {
    const { hudCoracoes, hudPontos } = this.el;

    // Recria os corações somente quando muda o máximo de vidas.
    if (hudCoracoes.childElementCount !== jogo.cfg.vidas) {
      hudCoracoes.replaceChildren(
        ...Array.from(
          { length: jogo.cfg.vidas },
          () => {
            const span = document.createElement('span');

            span.className = 'hud-coracao';
            span.textContent = '♥';

            return span;
          }
        )
      );
    }

    // Atualiza o estado dos corações existentes.
    Array.from(hudCoracoes.children).forEach((el, i) => {
      el.classList.toggle('ativo', i < jogo.vidas);
      el.classList.toggle('vazio', i >= jogo.vidas);
    });

    hudPontos.textContent = String(jogo.pontos)
      .padStart(4, '0');

    this.atualizarResultado(jogo);
  }


  // ---------- Telas de resultado ----------

  /** Exibe o resultado correspondente ao estado da partida. */
  atualizarResultado(jogo) {
    const estado = jogo.fimDeJogo
      ? 'derrota'
      : jogo.vitoria
        ? 'vitoria'
        : null;

    const { fim, vitoria } = this.el;

    fim.hidden = estado !== 'derrota';
    vitoria.hidden = estado !== 'vitoria';

    if (!estado) {
      this.resultado = null;
      return;
    }

    const caixa = estado === 'derrota'
      ? fim
      : vitoria;

    // Evita reconstruir a tela e reiniciar sua animação.
    if (
      this.resultado !== estado ||
      !caixa.querySelector('.resultado-score-valor')
    ) {
      const [titulo, subtitulo] = RESULTADOS[estado];

      caixa.innerHTML = `
        <span class="resultado-titulo">
          ${titulo}
        </span>

        <span class="resultado-subtitulo">
          ${subtitulo}
        </span>

        <span class="resultado-score-label">
          PONTOS
        </span>

        <strong class="resultado-score-valor"></strong>

        <small class="resultado-acao">
          Pressione R ou Enter para jogar de novo<br>
          M para voltar ao menu
        </small>
      `;
    }

    caixa.querySelector('.resultado-score-valor')
      .textContent = String(jogo.pontos).padStart(4, '0');

    this.resultado = estado;
  }


  // ---------- Bateria ----------

  /** Atualiza as cargas disponíveis e o progresso da recarga. */
  atualizarCarga(jogo) {
    const max = jogo.cfg.cargasMax;

    const prontas = Math.min(
      max,
      Math.floor(jogo.carga + 1e-9)
    );

    const pct = jogo.carga >= max
      ? 100
      : Math.max(
          0,
          Math.floor((jogo.carga - prontas) * 100)
        );

    // Evita atualizar a interface quando os valores não mudam.
    const chave = `${max}:${prontas}:${pct}`;

    if (chave === this.chaveCarga) return;

    this.chaveCarga = chave;

    this.el.cargaTxt.textContent =
      '●'.repeat(prontas) +
      '○'.repeat(max - prontas);

    this.el.cargaCheia.style.width = `${pct}%`;

    this.el.carga.className = prontas >= 1
      ? 'pronta'
      : 'recarregando';
  }


  // ---------- Progresso da missão ----------

  /** Atualiza a posição da nave na barra de progresso. */
  atualizarProgresso(jogo) {
    const pct = Math.max(
      0,
      Math.min(
        100,
        Math.round(jogo.progresso * 100)
      )
    );

    if (pct === this.pctMostrado) return;

    this.pctMostrado = pct;

    this.el.barraCheia.style.width = `${pct}%`;
    this.el.naveProgresso.style.left = `${pct}%`;

    this.el.pct.textContent = pct >= 100
      ? 'POUSANDO NA AURORA'
      : 'Rumo à Aurora';
  }


  // ---------- Pontuação flutuante ----------

  /** Registra os pontos e a posição do asteroide atingido. */
  registrarPontos(valor, pos) {
    // Copia a posição antes de o asteroide ser reciclado.
    this.pontosPendentes.push({
      valor,
      pos: [...pos],
    });
  }

  /** Projeta e exibe os pontos flutuantes na tela. */
  mostrarPontos(jogo, view, proj) {
    const camada = this.el.popupPontos;

    // Limpa os pontos fora de uma partida ativa.
    if (jogo.modo !== 'jogando' || jogo.terminou) {
      this.pontosPendentes.length = 0;

      if (camada.childElementCount) {
        camada.replaceChildren();
      }

      return;
    }

    if (!this.pontosPendentes.length) return;

    // Utiliza as mesmas matrizes da renderização.
    const viewProj = multiplicar(proj, view);

    for (const { valor, pos } of this.pontosPendentes) {
      const tela = projetarParaTela(pos, viewProj);

      if (!tela) continue;

      const span = document.createElement('span');

      span.className = 'popup-pontos';
      span.textContent = `+${valor}`;

      span.style.left = `${tela.x}%`;
      span.style.top = `${tela.y}%`;

      // Remove o elemento ao término da animação.
      span.addEventListener(
        'animationend',
        () => span.remove(),
        { once: true }
      );

      camada.appendChild(span);
    }

    this.pontosPendentes.length = 0;
  }
}