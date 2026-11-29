/** Inicializa os recursos e o loop de renderização WebGL2. */

import { ajustarCanvas } from './canvas.js';
import { Jogo } from './jogo.js';
import { Menu } from './menu.js';
import { criarControlePartida } from './controlePartida.js';
import { Teclado } from './input.js';
import { criarCubo, criarEsfera } from './mesh.js';
import { carregarObj } from './objLoader.js';
import { Shader } from './shader.js';
import { criarTexturaPlaneta, TIPOS_PLANETA } from './textura.js';
import { montarTeclado } from './instrucoes.js';


// Caminhos relativos à localização deste módulo.
const MODELOS = new URL('../assets/models/', import.meta.url);
const SHADERS = new URL('./shaders/', import.meta.url);


/** Exibe erros de inicialização na interface e no console. */
function mostrarErro(mensagem) {
  const el = document.getElementById('erro');

  el.textContent = mensagem;
  el.hidden = false;

  console.error(mensagem);
}


/** Inicializa o jogo e seus recursos. */
async function iniciar() {
  const canvas = document.getElementById('tela');
  const gl = canvas.getContext('webgl2');

  if (!gl) {
    mostrarErro('Este navegador não suporta WebGL2.');
    return;
  }

  // Habilita o teste de profundidade.
  gl.enable(gl.DEPTH_TEST);


  // ---------- Carregamento dos recursos ----------

  let recursos;

  try {
    const [shader, malhaNave, ...malhasAsteroides] =
      await Promise.all([

        Shader.carregar(
          gl,
          new URL('phong.vert', SHADERS),
          new URL('phong.frag', SHADERS)
        ),

        carregarObj(
          gl,
          new URL('xwing.obj', MODELOS),
          { centralizar: true }
        ),

        ...[
          'meteor_detailed.obj',
          'rock_largeA.obj',
          'rock_crystals.obj',
        ].map((nome) =>
          carregarObj(
            gl,
            new URL(nome, MODELOS),
            { centralizar: true }
          )
        ),
      ]);

    recursos = {
      shader,
      malhaNave,
      malhasAsteroides,

      malhaCubo: criarCubo(gl),
      malhaEsfera: criarEsfera(gl),

      texPlanetas: TIPOS_PLANETA.map((tipo) =>
        criarTexturaPlaneta(gl, tipo)
      ),

      texSol: criarTexturaPlaneta(gl, 'sol'),
    };

  } catch (erro) {
    const aviso = location.protocol === 'file:'
      ? '\n\nExecute o jogo por meio de um servidor local. ' +
        'Consulte as instruções no README.'
      : '';

    mostrarErro(
      `Falha ao carregar o jogo: ${erro.message}${aviso}`
    );

    return;
  }


  // ---------- Inicialização dos módulos ----------

  const jogo = new Jogo(gl, recursos, new Teclado());
  const menu = new Menu(jogo);

  montarTeclado();

  const controle = criarControlePartida(jogo, menu);


  // ---------- Loop principal ----------

  let ultimo = performance.now() / 1000;

  /** Atualiza e renderiza cada quadro do jogo. */
  function quadro(agoraMs) {
    const agora = agoraMs / 1000;

    // Limita o passo de simulação após uma interrupção.
    const dt = Math.min(agora - ultimo, 0.05);

    ultimo = agora;

    if (ajustarCanvas(canvas)) {

      // A pausa suspende a atualização, mas mantém o desenho.
      if (!controle.pausado) {
        jogo.atualizar(dt);
      }

      jogo.desenhar(canvas.width, canvas.height);
    }

    requestAnimationFrame(quadro);
  }

  requestAnimationFrame(quadro);
}

iniciar();