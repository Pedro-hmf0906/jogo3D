/** Controla o menu principal e suas telas secundárias. */

import {
  DIFICULDADES,
  ORDEM_DIFICULDADES,
} from './config.js';

import { indiceCircular } from './input.js';
import { renderizarDificuldade } from './painelDificuldade.js';


export class Menu {
  constructor(jogo) {
    this.jogo = jogo;
    this.sel = 0;
    this.tela = 'menu';

    // Elementos da interface.
    this.caixaMenu = document.getElementById('menu');
    this.caixaHistoria = document.getElementById('historia');
    this.caixaInstrucoes = document.getElementById('instrucoes');

    this.btnVoltarInstrucoes =
      document.getElementById('btnVoltarInstrucoes');

    this.itens = [...document.querySelectorAll('#opcoes li')];

    this.nomeDif = document.getElementById('difNome');
    this.infoDif = document.getElementById('difInfo');


    // Seleção e confirmação das opções pelo mouse.
    this.itens.forEach((li, i) => {
      li.addEventListener('mouseenter', () => {
        this.sel = i;
        this.desenhar();
      });

      li.addEventListener('click', () => {
        this.sel = i;
        this.ativar();
      });
    });


    // Setas laterais da seleção de dificuldade.
    document.querySelectorAll('.seta-dificuldade')
      .forEach((botao) => {
        botao.addEventListener('click', (e) => {
          // Evita acionar também o clique da opção.
          e.stopPropagation();

          if (
            this.jogo.modo !== 'menu' ||
            this.tela !== 'menu'
          ) {
            return;
          }

          this.sel = this.itens.findIndex(
            (li) => li.dataset.acao === 'dificuldade'
          );

          const passo = Number(botao.dataset.passo);

          this.mudarDificuldade(passo);
          this.desenhar();

          botao.blur();
        });
      });


    // Retorno da tela de história.
    const voltar = document.getElementById('voltarHistoria');

    if (voltar) {
      voltar.addEventListener('click', () =>
        this.mostrar('menu')
      );
    }


    // Retorno das instruções abertas pelo menu.
    this.btnVoltarInstrucoes.addEventListener('click', () => {
      if (
        this.jogo.modo === 'menu' &&
        this.tela === 'instrucoes'
      ) {
        this.mostrar('menu');
      }
    });


    window.addEventListener('keydown', (e) => this.tecla(e));

    this.desenhar();
  }


  /** Reabre o menu principal com a primeira opção selecionada. */
  abrir() {
    this.sel = 0;
    this.tela = 'menu';

    this.desenhar();
  }


  /** Alterna entre o menu, a história e as instruções. */
  mostrar(tela) {
    // Remove o foco ao sair das instruções.
    if (
      this.tela === 'instrucoes' &&
      tela !== 'instrucoes'
    ) {
      this.btnVoltarInstrucoes.blur();
    }

    this.tela = tela;

    this.desenhar();

    if (tela === 'instrucoes') {
      this.btnVoltarInstrucoes.focus();
    }
  }


  /** Retorna a ação correspondente à opção selecionada. */
  get acaoAtual() {
    return this.itens[this.sel].dataset.acao;
  }


  // ---------- Navegação pelo teclado ----------

  /** Processa os comandos de navegação do menu. */
  tecla(e) {
    // Os comandos da partida são tratados por outro módulo.
    if (this.jogo.modo !== 'menu') return;

    // Evita confirmações repetidas ao segurar Enter.
    if (e.code === 'Enter' && e.repeat) {
      e.preventDefault();
      return;
    }


    // Navegação nas telas secundárias.
    if (
      this.tela === 'historia' ||
      this.tela === 'instrucoes'
    ) {
      const voltar =
        e.code === 'Enter' ||
        e.code === 'Escape' ||
        (this.tela === 'historia' && e.code === 'Backspace');

      if (voltar) {
        e.preventDefault();

        if (!e.repeat) {
          this.mostrar('menu');
        }
      }

      return;
    }


    // Navegação no menu principal.
    const n = this.itens.length;

    switch (e.code) {
      case 'ArrowUp':
      case 'KeyW':
        this.sel = indiceCircular(this.sel - 1, n);
        break;

      case 'ArrowDown':
      case 'KeyS':
        this.sel = indiceCircular(this.sel + 1, n);
        break;

      case 'ArrowLeft':
      case 'KeyA':
        if (this.acaoAtual === 'dificuldade') {
          this.mudarDificuldade(-1);
        }
        break;

      case 'ArrowRight':
      case 'KeyD':
        if (this.acaoAtual === 'dificuldade') {
          this.mudarDificuldade(+1);
        }
        break;

      case 'Digit1':
        this.jogo.definirDificuldade('facil');
        break;

      case 'Digit2':
        this.jogo.definirDificuldade('normal');
        break;

      case 'Digit3':
        this.jogo.definirDificuldade('dificil');
        break;

      case 'Enter':
        e.preventDefault();
        this.ativar();
        return;

      default:
        return;
    }

    e.preventDefault();

    this.desenhar();
  }


  // ---------- Dificuldade ----------

  /** Alterna circularmente entre os níveis de dificuldade. */
  mudarDificuldade(passo) {
    const i = ORDEM_DIFICULDADES.indexOf(
      this.jogo.dificuldade
    );

    const n = ORDEM_DIFICULDADES.length;

    const proximo = indiceCircular(i + passo, n);

    this.jogo.definirDificuldade(
      ORDEM_DIFICULDADES[proximo]
    );
  }


  // ---------- Ações do menu ----------

  /** Executa a ação da opção selecionada. */
  ativar() {
    switch (this.acaoAtual) {
      case 'iniciar':
        this.jogo.iniciar(this.jogo.dificuldade);
        break;

      case 'dificuldade':
        this.mudarDificuldade(+1);
        break;

      case 'historia':
        this.tela = 'historia';
        break;

      case 'instrucoes':
        this.mostrar('instrucoes');
        return;

      default:
        break;
    }

    this.desenhar();
  }


  // ---------- Atualização da interface ----------

  /** Atualiza as telas, a seleção e as informações da dificuldade. */
  desenhar() {
    const noMenu = this.jogo.modo === 'menu';

    // Exibe somente a tela correspondente ao estado atual.
    this.caixaMenu.hidden =
      !(noMenu && this.tela === 'menu');

    this.caixaHistoria.hidden =
      !(noMenu && this.tela === 'historia');

    this.caixaInstrucoes.hidden =
      !(noMenu && this.tela === 'instrucoes');


    // Destaca a opção selecionada.
    this.itens.forEach((li, i) => {
      li.classList.toggle('sel', i === this.sel);
    });


    // Atualiza o nome e a cor da dificuldade.
    const d = DIFICULDADES[this.jogo.dificuldade];

    this.nomeDif.textContent = d.nome;
    this.nomeDif.dataset.nivel = this.jogo.dificuldade;


    // Exibe o painel somente quando a dificuldade está selecionada.
    const mostrarDetalhes =
      noMenu &&
      this.tela === 'menu' &&
      this.acaoAtual === 'dificuldade';

    this.infoDif.classList.toggle(
      'visivel',
      mostrarDetalhes
    );

    this.infoDif.setAttribute(
      'aria-hidden',
      String(!mostrarDetalhes)
    );


    // Reconstrói o painel somente quando a dificuldade muda.
    if (this.nivelMostrado !== this.jogo.dificuldade) {
      this.infoDif.innerHTML = renderizarDificuldade(d);
      this.nivelMostrado = this.jogo.dificuldade;
    }
  }
}