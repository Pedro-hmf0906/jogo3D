/**
 * Menu inicial: Iniciar, Dificuldade e História.
 *
 * É um HTML por cima do canvas. Ao fundo, o jogo roda em "modo demonstração"
 * (veja Jogo.atualizarDemo), então o menu aparece sobre o espaço em movimento.
 * Funciona com o teclado (setas/WASD + Enter) e com o mouse (clique).
 */
import { DIFICULDADES, ORDEM_DIFICULDADES } from './config.js';

export class Menu {
  constructor(jogo) {
    this.jogo = jogo;
    this.sel = 0;            // item destacado
    this.tela = 'menu';      // 'menu' ou 'historia'
    this.caixaMenu = document.getElementById('menu');
    this.caixaHistoria = document.getElementById('historia');
    this.caixaInstrucoes = document.getElementById('instrucoes');
    this.btnVoltarInstrucoes = document.getElementById('btnVoltarInstrucoes');
    this.itens = [...document.querySelectorAll('#opcoes li')];
    this.nomeDif = document.getElementById('difNome');
    this.infoDif = document.getElementById('difInfo');

    this.itens.forEach((li, i) => {
      li.addEventListener('mouseenter', () => { this.sel = i; this.desenhar(); });
      li.addEventListener('click', () => { this.sel = i; this.ativar(); });
    });
    // Setas laterais da seleção de dificuldade.
    document.querySelectorAll('.seta-dificuldade')
      .forEach((botao) => {
        botao.addEventListener('click', (e) => {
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
    const voltar = document.getElementById('voltarHistoria');
    if (voltar) voltar.addEventListener('click', () => this.mostrar('menu'));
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

  /** Reabre o menu principal (depois de voltar do jogo). */
  abrir() {
    this.sel = 0;
    this.tela = 'menu';
    this.desenhar();
  }

  mostrar(tela) {
    // Retira o foco do botão ao sair das instruções.
    if (this.tela === 'instrucoes' && tela !== 'instrucoes') {
      this.btnVoltarInstrucoes.blur();
    }

    this.tela = tela;
    this.desenhar();

    if (tela === 'instrucoes') {
      this.btnVoltarInstrucoes.focus();
    }
  }

  get acaoAtual() {
    return this.itens[this.sel].dataset.acao;
  }

  
  tecla(e) {
    // Fora do menu, as teclas são tratadas pelo jogo.
    if (this.jogo.modo !== 'menu') return;

    // Evita confirmar repetidamente ao segurar Enter.
    if (e.code === 'Enter' && e.repeat) {
      e.preventDefault();
      return;
    }

    // Telas secundárias do menu.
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

    const n = this.itens.length;

    switch (e.code) {
      case 'ArrowUp':
      case 'KeyW':
        this.sel = (this.sel + n - 1) % n;
        break;

      case 'ArrowDown':
      case 'KeyS':
        this.sel = (this.sel + 1) % n;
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
        this.ativar();
        break;

      default:
        return;
    }

    e.preventDefault();
    this.desenhar();
  }


  mudarDificuldade(passo) {
    const i = ORDEM_DIFICULDADES.indexOf(this.jogo.dificuldade);
    const n = ORDEM_DIFICULDADES.length;
    this.jogo.definirDificuldade(ORDEM_DIFICULDADES[(i + passo + n) % n]);
  }

  
  /** Executa o item selecionado. */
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


  /** Atualiza a página: qual tela aparece, item destacado e texto da dificuldade. */
  desenhar() {
    const noMenu = this.jogo.modo === 'menu';
    this.caixaMenu.hidden = !(noMenu && this.tela === 'menu');
    this.caixaHistoria.hidden = !(noMenu && this.tela === 'historia');
    this.caixaInstrucoes.hidden =
      !(noMenu && this.tela === 'instrucoes');
    this.itens.forEach((li, i) => { li.className = i === this.sel ? 'sel' : ''; });

    
    const d = DIFICULDADES[this.jogo.dificuldade];

    this.nomeDif.textContent = d.nome;
    this.nomeDif.dataset.nivel = this.jogo.dificuldade;


    // Exibe os detalhes somente na opção Dificuldade.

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


    // Informações da dificuldade.

    const informacoes = [
      {
        icone: `
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7
                  10.9 4.6a5.5 5.5 0 0 0-7.8 7.8
                  L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>
        `,
        valor: d.vidas,
        label: 'Vidas',
      },

      {
        icone: `
          <circle cx="12" cy="14" r="8"/>
          <path d="M12 14V9 M9 2h6 M12 2v4 M18 6l2-2"/>
        `,
        valor: `${d.duracao}s`,
        label: 'Travessia',
      },

      {
        icone: `
          <path d="M4 19a9 9 0 1 1 16 0"/>
          <path d="m12 14 5-6"/>
          <circle cx="12" cy="14" r="1"/>
        `,
        valor: d.ritmo === 'rápido' ? 'Rápido' : 'Normal',
        label: 'Ritmo',
      },

      {
        icone: `
          <path d="m8 3 8 1 5 7-3 8-8 2-7-7 1-7z"/>
          <path d="m8 3 3 7-8 4 M11 10l10 1 M11 10l-1 11"/>
        `,
        valor: d.asteroides,
        label: 'Asteroides',
      },

      {
        icone: `
          <rect x="2" y="6" width="18" height="12" rx="2"/>
          <path d="M23 10v4 M12 8l-3 4h4l-3 4"/>
        `,
        valor: `${d.cargasMax} cargas`,
        label: `Recarga: ${String(d.tempoRecarga).replace('.', ',')}s`,
      },

      {
        icone: `
          <path d="m12 2 3.1 6.3 7 .9-5 4.9
                  1.2 6.9-6.3-3.3-6.3 3.3
                  1.2-6.9-5-4.9 7-.9z"/>
        `,
        valor: `×${d.mult}`,
        label: 'Pontuação',
      },
    ];


    // Monta os elementos visuais.

    this.infoDif.innerHTML = informacoes.map((info) => `
      <div class="dif-item">

        <svg
          class="dif-icone"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          ${info.icone}
        </svg>

        <strong class="dif-valor">
          ${info.valor}
        </strong>

        <span class="dif-label">
          ${info.label}
        </span>

      </div>
    `).join('');

  }
}
