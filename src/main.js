/**
 * Jogo 3D - Shooter em trilhos (WebGL2)
 *
 * Controles:  WASD ou setas = mover a nave   |   ESPAÇO = atirar   |   ESC = pausar / continuar   |   N = música   |   R ou Enter = reiniciar (após o game over)   |   M = menu
 */
import { ajustarCanvas } from './canvas.js';
import { Jogo } from './jogo.js';
import { Menu } from './menu.js';
import { Musica } from './musica.js';
import { Teclado } from './input.js';
import { criarCubo, criarEsfera } from './mesh.js';
import { carregarObj } from './objLoader.js';
import { Shader } from './shader.js';
import { criarTexturaPlaneta, TIPOS_PLANETA } from './textura.js';
import { montarTeclado } from './instrucoes.js';

// URLs relativas a este arquivo (funcionam em qualquer pasta onde o projeto esteja)
const MODELOS = new URL('../assets/models/', import.meta.url);
const SHADERS = new URL('./shaders/', import.meta.url);

function mostrarErro(mensagem) {
  const el = document.getElementById('erro');
  el.textContent = mensagem;
  el.hidden = false;
  console.error(mensagem);
}

async function iniciar() {
  const canvas = document.getElementById('tela');
  const gl = canvas.getContext('webgl2');
  if (!gl) {
    mostrarErro('Este navegador não suporta WebGL2.');
    return;
  }
  gl.enable(gl.DEPTH_TEST);

  let recursos;
  try {
    const [shader, malhaNave, ...malhasAsteroides] = await Promise.all([
      Shader.carregar(gl, new URL('phong.vert', SHADERS), new URL('phong.frag', SHADERS)),
      // Modelos carregados pelo NOSSO leitor de OBJ
      carregarObj(gl, new URL('xwing.obj', MODELOS), { centralizar: true }),
      ...['meteor_detailed.obj', 'rock_largeA.obj', 'rock_crystals.obj'].map(
        (nome) => carregarObj(gl, new URL(nome, MODELOS), { centralizar: true })),
    ]);
    recursos = { shader, malhaNave, malhasAsteroides, malhaCubo: criarCubo(gl),
      malhaEsfera: criarEsfera(gl), texPlanetas: TIPOS_PLANETA.map((tipo) => criarTexturaPlaneta(gl, tipo)),
      texSol: criarTexturaPlaneta(gl, 'sol') };
  } catch (erro) {
    const aviso = location.protocol === 'file:'
      ? '\n\nVocê abriu o arquivo direto do disco. Rode um servidor local (veja o README), por ex.: python -m http.server'
      : '';
    mostrarErro(`Falha ao carregar o jogo: ${erro.message}${aviso}`);
    return;
  }

  const jogo = new Jogo(gl, recursos, new Teclado());
  const menu = new Menu(jogo);          // o jogo abre no menu (jogo.modo === 'menu')
  montarTeclado();



  // ---------- MÚSICA ----------

  const musica = new Musica();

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

  // O navegador libera o áudio após um gesto do jogador.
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


  // Atualiza o indicador visual da música.
  function mostrarMusica() {
    const ligada = !musica.mudo;

    iconeMusicaLigada.hidden = !ligada;
    iconeMusicaDesligada.hidden = ligada;

    avisoMusica.dataset.ligada = String(ligada);

    avisoMusica.setAttribute(
      'aria-label',
      ligada ? 'Música ligada' : 'Música desligada'
    );
  }


  // Liga ou desliga a música.
  function alternarMusica() {
    musica.alternar();
    mostrarMusica();
  }


  // ---------- TELA DE PAUSA ----------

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


  // Atualiza a opção selecionada.
  function selecionarOpcaoPausa(indice, focar = true) {
    const n = botoesPausa.length;

    // Navegação circular, assim como no menu principal.
    selecionadoPausa = (indice + n) % n;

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


  // Abre ou fecha as instruções durante a pausa.
  function mostrarInstrucoes(mostrar, focar = true) {
    telaInstrucoes.hidden = !mostrar;

    // As duas telas não aparecem simultaneamente.
    avisoPausa.hidden = !pausado || mostrar;

    if (focar) {
      if (mostrar) {
        btnVoltarInstrucoes.focus();
      } else if (pausado) {
        // Retorna à opção Instruções na pausa.
        selecionarOpcaoPausa(2);
      }
    }
  }


  // Pausa ou continua a partida.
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

    // Limpa as teclas pressionadas antes da pausa.
    jogo.teclado.pressionadas.clear();

    // Fecha as instruções.
    mostrarInstrucoes(false, false);

    if (pausado) {
      selecionarOpcaoPausa(0);
    }
  }


  // Retorna ao menu principal.
  function voltarAoMenu() {
    definirPausa(false);

    jogo.irParaMenu();
    menu.abrir();
  }


  // ---------- EVENTOS DOS BOTÕES ----------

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


  // Seleção pelo mouse e sincronização com o foco.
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


  // ---------- CONTROLES PELO TECLADO ----------

  window.addEventListener('keydown', (e) => {

    // Música: disponível em qualquer tela.
    if (e.code === 'KeyN' && !e.repeat) {
      alternarMusica();
      return;
    }

    // No menu, quem trata o teclado é a classe Menu.
    if (jogo.modo !== 'jogando') return;


    // ---------- JOGO PAUSADO ----------

    if (pausado) {

      // ESC fecha as instruções ou continua a partida.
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

      // Controles dentro da tela de instruções.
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

      // Seta para cima ou W.
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();

        selecionarOpcaoPausa(selecionadoPausa - 1);
        return;
      }

      // Seta para baixo ou S.
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();

        selecionarOpcaoPausa(selecionadoPausa + 1);
        return;
      }

      // Enter confirma a opção selecionada.
      if (e.code === 'Enter') {
        e.preventDefault();

        if (!e.repeat) {
          botoesPausa[selecionadoPausa].click();
        }

        return;
      }

      // Tab permanece como alternativa de acessibilidade.
      if (e.code === 'Tab') {
        e.preventDefault();

        selecionarOpcaoPausa(
          selecionadoPausa + (e.shiftKey ? -1 : 1)
        );

        return;
      }

      return;
    }


    // ---------- VITÓRIA OU DERROTA ----------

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


    // ---------- PARTIDA EM ANDAMENTO ----------

    if (e.code === 'Escape' && !e.repeat) {
      e.preventDefault();
      definirPausa(true);
    }
  });

  mostrarMusica();




  let ultimo = performance.now() / 1000;
  function quadro(agoraMs) {
    const agora = agoraMs / 1000;
    // limita o dt: ao voltar de outra aba, o tempo parado não vira um "pulo" gigante
    const dt = Math.min(agora - ultimo, 0.05);
    ultimo = agora;

    if (ajustarCanvas(canvas)) {
      if (!pausado) jogo.atualizar(dt);
      jogo.desenhar(canvas.width, canvas.height);
    }
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
}

iniciar();
