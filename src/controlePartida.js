/** Integra pausa, música, instruções e atalhos da partida. */

import { Musica } from './musica.js';
import { indiceCircular } from './input.js';


export function criarControlePartida(jogo, menu) {
  const musica = new Musica();


  // ---------- Música ----------

  const avisoMusica = document.getElementById('musica');

  const iconeMusicaLigada =
    document.getElementById('iconeMusicaLigada');

  const iconeMusicaDesligada =
    document.getElementById('iconeMusicaDesligada');

  jogo.aoMudarEstado = (estado) =>
    musica.modo(
      estado,
      estado === 'jogo' ? jogo.cfg.bpm : undefined
    );


  // O navegador libera o áudio após uma interação do jogador.
  const primeiroGesto = () => {
    musica.iniciar();

    musica.modo(
      jogo.modo === 'menu' ? 'menu' : 'jogo',
      jogo.modo === 'menu' ? undefined : jogo.cfg.bpm
    );

    window.removeEventListener('keydown', primeiroGesto);
    window.removeEventListener('pointerdown', primeiroGesto);
  };

  window.addEventListener('keydown', primeiroGesto);
  window.addEventListener('pointerdown', primeiroGesto);


  /** Atualiza o indicador visual da música. */
  function mostrarMusica() {
    const ligada = !musica.mudo;

    iconeMusicaLigada.toggleAttribute('hidden', !ligada);
    iconeMusicaDesligada.toggleAttribute('hidden', ligada);

    avisoMusica.dataset.ligada = String(ligada);

    avisoMusica.setAttribute(
      'aria-label',
      ligada ? 'Música ligada' : 'Música desligada'
    );
  }


  /** Alterna a música e atualiza seu indicador. */
  function alternarMusica() {
    musica.alternar();
    mostrarMusica();
  }


  // ---------- Tela de pausa ----------

  let pausado = false;
  let selecionadoPausa = 0;

  const avisoPausa = document.getElementById('pausa');

  const btnContinuar =
    document.getElementById('btnContinuar');

  const btnMenuPausa =
    document.getElementById('btnMenuPausa');

  const btnInstrucoesPausa =
    document.getElementById('btnInstrucoesPausa');

  const btnVoltarInstrucoes =
    document.getElementById('btnVoltarInstrucoes');

  const telaInstrucoes =
    document.getElementById('instrucoes');


  // Opções na ordem em que aparecem na tela.
  const botoesPausa = [
    btnContinuar,
    btnMenuPausa,
    btnInstrucoesPausa,
  ];


  /** Atualiza a seleção circular das opções da pausa. */
  function selecionarOpcaoPausa(indice, focar = true) {
    const n = botoesPausa.length;

    selecionadoPausa = indiceCircular(indice, n);

    botoesPausa.forEach((botao, i) => {
      botao.classList.toggle(
        'selecionado',
        i === selecionadoPausa
      );
    });

    if (focar) {
      botoesPausa[selecionadoPausa].focus();
    }
  }


  /** Alterna entre a pausa e a tela de instruções. */
  function mostrarInstrucoes(mostrar, focar = true) {
    telaInstrucoes.hidden = !mostrar;

    // Impede a exibição simultânea das duas telas.
    avisoPausa.hidden = !pausado || mostrar;

    if (focar) {
      if (mostrar) {
        btnVoltarInstrucoes.focus();

      } else if (pausado) {
        selecionarOpcaoPausa(
          botoesPausa.indexOf(btnInstrucoesPausa)
        );
      }
    }
  }


  /** Pausa ou retoma a partida e sua trilha sonora. */
  function definirPausa(sim) {
    if (
      sim &&
      (jogo.modo !== 'jogando' || jogo.terminou)
    ) {
      return;
    }

    if (!sim) {
      const foco = document.activeElement;

      if (
        avisoPausa.contains(foco) ||
        telaInstrucoes.contains(foco)
      ) {
        foco.blur();
      }
    }

    pausado = sim;

    musica.pausar(pausado);

    // Evita manter comandos pressionados após a pausa.
    jogo.teclado.limpar();

    mostrarInstrucoes(false, false);

    if (pausado) {
      selecionarOpcaoPausa(0);
    }
  }


  /** Encerra a partida atual e retorna ao menu principal. */
  function voltarAoMenu() {
    definirPausa(false);

    jogo.irParaMenu();
    menu.abrir();
  }


  // ---------- Eventos dos botões ----------

  btnContinuar.addEventListener('click', () => {
    definirPausa(false);
  });

  btnMenuPausa.addEventListener('click', voltarAoMenu);

  btnInstrucoesPausa.addEventListener('click', () => {
    mostrarInstrucoes(true);
  });

  btnVoltarInstrucoes.addEventListener('click', () => {
    if (pausado && jogo.modo === 'jogando') {
      mostrarInstrucoes(false);
    }
  });


  // Sincroniza a seleção pelo mouse e pelo teclado.
  botoesPausa.forEach((botao, i) => {
    botao.addEventListener('mouseenter', () => {
      if (pausado && telaInstrucoes.hidden) {
        selecionarOpcaoPausa(i);
      }
    });

    botao.addEventListener('focus', () => {
      selecionarOpcaoPausa(i, false);
    });
  });


  // ---------- Controles pelo teclado ----------

  window.addEventListener('keydown', (e) => {

    // A música pode ser alternada em qualquer tela.
    if (e.code === 'KeyN' && !e.repeat) {
      alternarMusica();
      return;
    }

    // Evita processar uma confirmação já tratada pelo menu.
    if (e.defaultPrevented && e.code === 'Enter') return;

    if (jogo.modo !== 'jogando') return;


    // ---------- Jogo pausado ----------

    if (pausado) {

      // Esc fecha as instruções ou retoma a partida.
      if (e.code === 'Escape' && !e.repeat) {
        e.preventDefault();

        if (!telaInstrucoes.hidden) {
          mostrarInstrucoes(false);

        } else {
          definirPausa(false);
        }

        return;
      }

      // M retorna diretamente ao menu.
      if (e.code === 'KeyM' && !e.repeat) {
        voltarAoMenu();
        return;
      }


      // Controles da tela de instruções.
      if (!telaInstrucoes.hidden) {
        if (e.code === 'Enter') {
          e.preventDefault();

          if (!e.repeat) {
            mostrarInstrucoes(false);
          }
        }

        if (e.code === 'Tab') {
          e.preventDefault();
          btnVoltarInstrucoes.focus();
        }

        return;
      }


      // Navegação pelas opções da pausa.
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();

        selecionarOpcaoPausa(selecionadoPausa - 1);
        return;
      }

      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();

        selecionarOpcaoPausa(selecionadoPausa + 1);
        return;
      }


      // Confirma a opção selecionada.
      if (e.code === 'Enter') {
        e.preventDefault();

        if (!e.repeat) {
          botoesPausa[selecionadoPausa].click();
        }

        return;
      }


      // Permite navegar também com Tab e Shift + Tab.
      if (e.code === 'Tab') {
        e.preventDefault();

        selecionarOpcaoPausa(
          selecionadoPausa + (e.shiftKey ? -1 : 1)
        );

        return;
      }

      return;
    }


    // ---------- Vitória ou derrota ----------

    if (jogo.terminou) {
      if (
        (e.code === 'KeyR' || e.code === 'Enter') &&
        !e.repeat
      ) {
        e.preventDefault();
        jogo.reiniciar();
      }

      if (e.code === 'KeyM' && !e.repeat) {
        voltarAoMenu();
      }

      return;
    }


    // ---------- Partida em andamento ----------

    if (e.code === 'Escape' && !e.repeat) {
      e.preventDefault();
      definirPausa(true);
    }
  });


  mostrarMusica();

  // Disponibiliza o estado da pausa sem permitir sua alteração direta.
  return {
    get pausado() {
      return pausado;
    },
  };
}