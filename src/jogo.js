/** Estado, regras e efeitos da partida. */

import {
  DISTANCIA_SPAWN,
  NAVE_MAE,
  QTD_ESTRELAS,
  TEMPO_INVULNERAVEL,
  VELOCIDADE_AVANCO,
  Z_DESPAWN,
  ALCANCE_TIRO,
  DIFICULDADES,
  INTERVALO_TIRO,
  PONTOS_ASTEROIDE,
  VELOCIDADE_TIRO,
} from './config.js';

import { CameraTerceiraPessoa } from './camera.js';
import { Hud } from './hud.js';
import { desenharJogo } from './renderizador.js';
import { TECLAS } from './input.js';
import { Nave, novoAsteroide } from './entidades.js';
import { aleatorio, distancia, normalizar } from './math3d.js';


/**
 * Converte um deslocamento relativo à nave em uma posição
 * no mundo, considerando sua inclinação.
 */
function pontoNaNave(nave, dx, dy, dz) {
  const c = Math.cos(nave.inclinacao);
  const s = Math.sin(nave.inclinacao);

  return [
    nave.pos[0] + dx * c - dy * s,
    nave.pos[1] + dx * s + dy * c,
    nave.pos[2] + dz,
  ];
}


const CORES_FOGOS = [
  [0.3, 1, 0.5],
  [0.3, 0.9, 1],
  [1, 0.9, 0.3],
  [1, 0.4, 0.9],
  [1, 1, 1],
];


/** Cria uma estrela para o cenário de fundo. */
function novaEstrela(z = aleatorio(DISTANCIA_SPAWN, 10)) {
  let x = aleatorio(-55, 55);
  const y = aleatorio(-35, 35);

  // Mantém as estrelas fora do corredor central.
  if (Math.abs(x) < 8 && Math.abs(y) < 5) {
    x = (x < 0 ? -1 : 1) * aleatorio(8, 38);
  }

  return { pos: [x, y, z] };
}


export class Jogo {
  constructor(
    gl,
    {
      shader,
      malhaNave,
      malhasAsteroides,
      malhaCubo,
      malhaEsfera,
      texPlanetas,
      texSol,
    },
    teclado
  ) {
    this.gl = gl;
    this.shader = shader;

    // Recursos gráficos.
    this.malhaNave = malhaNave;
    this.malhasAsteroides = malhasAsteroides;
    this.malhaCubo = malhaCubo;
    this.malhaEsfera = malhaEsfera;
    this.texPlanetas = texPlanetas;
    this.texSol = texSol;

    this.teclado = teclado;
    this.hud = new Hud();
    this.camera = new CameraTerceiraPessoa();

    this.tempo = 0;

    // Fontes de iluminação do cenário.
    this.luzes = {
      holofote: {
        pos: [0, 0, 0],
        dir: [0, 0, -1],
        cor: [0.75, 0.9, 1.0],
      },

      sol: {
        dir: normalizar([0.55, 0.65, 0.35]),
        cor: [0.6, 0.34, 0.16],
      },

      explosao: {
        pos: [0, 0, 0],
        forca: 0,
      },
    };

    this.estrelas = Array.from(
      { length: QTD_ESTRELAS },
      () => novaEstrela()
    );

    // Inicia no menu com o cenário em movimento.
    this.modo = 'menu';
    this.dificuldade = 'normal';
    this.cfg = DIFICULDADES.normal;

    this.reiniciar();
    this.aplicarModoNaPagina();
  }


  // ---------- Gerenciamento da partida ----------

  definirDificuldade(chave) {
    this.dificuldade = chave;
    this.cfg = DIFICULDADES[chave];
  }

  /** Inicia uma partida na dificuldade selecionada. */
  iniciar(chave = this.dificuldade) {
    this.definirDificuldade(chave);
    this.modo = 'jogando';

    this.reiniciar();
    this.aplicarModoNaPagina();
  }

  irParaMenu() {
    this.modo = 'menu';

    this.reiniciar();
    this.aplicarModoNaPagina();
  }

  /** Controla a exibição dos elementos exclusivos da partida. */
  aplicarModoNaPagina() {
    document.body.classList.toggle(
      'menu',
      this.modo === 'menu'
    );
  }

  /** Restaura o estado inicial da partida. */
  reiniciar() {
    this.nave = new Nave();

    this.asteroides = Array.from(
      { length: this.cfg.asteroides },
      () => novoAsteroide()
    );

    this.vidas = this.cfg.vidas;
    this.pontos = 0;

    this.tiros = [];
    this.recarga = 0;
    this.carga = this.cfg.cargasMax;
    this.canhao = 1;

    this.distancia = 0;

    this.vitoria = false;
    this.tempoVitoria = 0;
    this.proximoFogo = 0;
    this.fimDeJogo = false;

    this.invulneravel = 0;
    this.tremor = 0;
    this.flash = 0;

    this.particulas = [];
    this.chamaAcc = 0;

    this.luzes.explosao.forca = 0;

    this.hud.reiniciar();

    this.atualizarHud();
    this.atualizarProgresso();
    this.atualizarCarga();

    this.anunciar(
      this.modo === 'menu' ? 'menu' : 'jogo'
    );
  }

  /** Notifica os módulos interessados na mudança de estado. */
  anunciar(estado) {
    if (this.aoMudarEstado) {
      this.aoMudarEstado(estado);
    }
  }


  // ---------- Propriedades calculadas ----------

  /** Velocidade de avanço do cenário em unidades por segundo. */
  get velocidade() {
    return VELOCIDADE_AVANCO *
      this.cfg.velocidade *
      this.freio;
  }

  /** Reduz gradualmente a velocidade após a vitória. */
  get freio() {
    return this.vitoria
      ? Math.max(
          0,
          1 - this.tempoVitoria / NAVE_MAE.frenagem
        )
      : 1;
  }

  get progresso() {
    return Math.min(
      1,
      this.distancia / this.cfg.comprimento
    );
  }

  get distRestante() {
    return this.cfg.comprimento - this.distancia;
  }

  get terminou() {
    return this.fimDeJogo || this.vitoria;
  }


  // ---------- Atualização da partida ----------

  /** Atualiza a partida; dt representa o intervalo em segundos. */
  atualizar(dt) {
    if (this.modo === 'menu') {
      this.atualizarDemo(dt);
      return;
    }

    if (this.fimDeJogo) {
      this.atualizarEfeitos(dt);
      return;
    }

    // Entrada do jogador.
    const t = this.teclado;

    const dx =
      Number(t.tecla(...TECLAS.direita)) -
      Number(t.tecla(...TECLAS.esquerda));

    const dy =
      Number(t.tecla(...TECLAS.cima)) -
      Number(t.tecla(...TECLAS.baixo));

    this.nave.atualizar(dx, dy, dt);
    this.emitirChama(dt);

    this.recarga -= dt;

    // Recupera gradualmente a energia da bateria.
    this.carga = Math.min(
      this.cfg.cargasMax,
      this.carga + dt / this.cfg.tempoRecarga
    );

    if (
      !this.vitoria &&
      t.tecla(...TECLAS.atirar) &&
      this.recarga <= 0 &&
      this.carga >= 1
    ) {
      this.atirar();
    }

    // Avanço do cenário e atualização dos objetos.
    this.distancia += this.velocidade * dt;

    this.atualizarAsteroides(dt);
    this.atualizarTiros(dt);

    if (!this.vitoria) {
      this.verificarColisoes();

      // Impede vitória e derrota simultâneas.
      if (
        !this.fimDeJogo &&
        this.distancia >= this.cfg.comprimento
      ) {
        this.vencer();
      }

    } else {
      this.tempoVitoria += dt;
      this.proximoFogo -= dt;

      // Efeito comemorativo após a chegada.
      if (
        this.tempoVitoria < 4 &&
        this.proximoFogo <= 0
      ) {
        this.proximoFogo = 0.3;

        const cor = CORES_FOGOS[
          Math.floor(Math.random() * CORES_FOGOS.length)
        ];

        this.explodir(
          [
            aleatorio(-9, 9),
            aleatorio(-3, 4),
            aleatorio(-30, -12),
          ],
          40,
          cor
        );
      }
    }

    this.atualizarEfeitos(dt);
    this.atualizarProgresso();
    this.atualizarCarga();
  }

  /** Atualiza o avanço e a rotação dos asteroides. */
  atualizarAsteroides(dt) {
    for (const a of this.asteroides) {
      if (a.ativo === false) continue;

      a.pos[2] += this.velocidade * dt;

      a.angulo[0] += a.giro[0] * dt;
      a.angulo[1] += a.giro[1] * dt;

      if (a.pos[2] > Z_DESPAWN) {
        this.reciclar(a);
      }
    }
  }

  /** Move o cenário no menu, sem interação ou progresso. */
  atualizarDemo(dt) {
    this.atualizarAsteroides(dt);
    this.atualizarEfeitos(dt);
  }

  /** Recicla asteroides enquanto houver distância suficiente. */
  reciclar(a) {
    if (this.distRestante > -DISTANCIA_SPAWN + 80) {
      Object.assign(
        a,
        novoAsteroide(DISTANCIA_SPAWN),
        { ativo: true }
      );

    } else {
      a.ativo = false;
    }
  }


  // ---------- Disparos e pontuação ----------

  /** Alterna os disparos entre os dois canhões superiores. */
  atirar() {
    this.canhao = -this.canhao;

    const pos = pontoNaNave(
      this.nave,
      this.canhao * 1.06,
      0.38,
      -1.30
    );

    this.tiros.push({
      pos,
      morto: false,
    });

    this.recarga = INTERVALO_TIRO;
    this.carga -= 1;
  }

  /** Atualiza os projéteis e verifica os acertos nos asteroides. */
  atualizarTiros(dt) {
    for (const b of this.tiros) {
      const z0 = b.pos[2];

      b.pos[2] -= VELOCIDADE_TIRO * dt;

      for (const a of this.asteroides) {
        if (a.ativo === false) continue;

        // Testa três posições ao longo do deslocamento.
        const acertou = [0, 0.5, 1].some((f) =>
          distancia(
            [
              b.pos[0],
              b.pos[1],
              z0 + (b.pos[2] - z0) * f,
            ],
            a.pos
          ) < a.raio + 0.35
        );

        if (!acertou) continue;

        const ganho = PONTOS_ASTEROIDE * this.cfg.mult;

        this.pontos += ganho;

        // Registra a posição antes de reciclar o asteroide.
        this.hud.registrarPontos(ganho, a.pos);

        this.tremor = Math.max(this.tremor, 0.15);

        this.explodir(
          a.pos,
          16,
          [1.0, 0.75, 0.3]
        );

        this.reciclar(a);

        b.morto = true;

        this.atualizarHud();

        break;
      }
    }

    // Remove projéteis consumidos ou fora do alcance.
    this.tiros = this.tiros.filter(
      (b) =>
        !b.morto &&
        b.pos[2] > this.nave.pos[2] - ALCANCE_TIRO
    );
  }


  // ---------- Colisões e resultados ----------

  vencer() {
    this.vitoria = true;
    this.tiros = [];

    this.anunciar('vitoria');

    this.tempoVitoria = 0;
    this.proximoFogo = 0;

    this.atualizarHud();
  }

  /** Testa colisões entre as esferas delimitadoras. */
  verificarColisoes() {
    if (
      this.invulneravel > 0 ||
      this.vitoria ||
      this.fimDeJogo
    ) {
      return;
    }

    for (const a of this.asteroides) {
      if (a.ativo === false) continue;

      if (
        distancia(this.nave.pos, a.pos) >=
        this.nave.raio + a.raio
      ) {
        continue;
      }

      this.vidas -= 1;
      this.invulneravel = TEMPO_INVULNERAVEL;

      this.tremor = 1;
      this.flash = 1;

      this.explodir(a.pos, 22);
      this.reciclar(a);

      if (this.vidas <= 0) {
        this.fimDeJogo = true;

        this.anunciar('derrota');
        this.explodir(this.nave.pos, 60);
      }

      this.atualizarHud();

      // Processa apenas uma colisão por atualização.
      return;
    }
  }


  // ---------- Efeitos e partículas ----------

  /** Emite partículas dos quatro motores da nave. */
  emitirChama(dt) {
    this.chamaAcc +=
      dt * 55 * (0.35 + 0.65 * this.freio);

    const motores = [
      [-0.33,  0.20], // Superior esquerdo.
      [ 0.33,  0.20], // Superior direito.
      [-0.33, -0.20], // Inferior esquerdo.
      [ 0.33, -0.20], // Inferior direito.
    ];

    // Limita a emissão para controlar a quantidade de partículas.
    while (
      this.chamaAcc >= 1 &&
      this.particulas.length < 700
    ) {
      this.chamaAcc -= 1;

      for (const [mx, my] of motores) {
        const origem = pontoNaNave(
          this.nave,
          mx,
          my,
          1.10
        );

        const vida = aleatorio(0.25, 0.45);

        this.particulas.push({
          pos: [
            origem[0] + aleatorio(-0.025, 0.025),
            origem[1] + aleatorio(-0.025, 0.025),
            origem[2],
          ],

          vel: [
            aleatorio(-0.4, 0.4),
            aleatorio(-0.4, 0.4),
            aleatorio(5, 9),
          ],

          vida,
          vidaMax: vida,
          tamanho: aleatorio(0.08, 0.14),
          cor: null,
        });
      }
    }

    if (this.chamaAcc > 5) {
      this.chamaAcc = 0;
    }
  }

  /**
   * Cria partículas em direções aleatórias.
   * Sem cor definida, ativa também a luz da explosão.
   */
  explodir(centro, quantidade, cor = null) {
    if (!cor) {
      this.luzes.explosao.pos = [...centro];

      this.luzes.explosao.forca =
        quantidade >= 60 ? 1.6 : 1;
    }

    for (let i = 0; i < quantidade; i++) {
      let d;

      // Sorteia uma direção válida dentro da esfera unitária.
      do {
        d = [
          aleatorio(-1, 1),
          aleatorio(-1, 1),
          aleatorio(-1, 1),
        ];

      } while (
        d[0] ** 2 + d[1] ** 2 + d[2] ** 2 > 1 ||
        d[0] ** 2 + d[1] ** 2 + d[2] ** 2 < 0.01
      );

      const v = aleatorio(3, 9) / Math.hypot(...d);
      const vida = aleatorio(0.5, 1.1);

      this.particulas.push({
        pos: [...centro],

        vel: [
          d[0] * v,
          d[1] * v,
          d[2] * v,
        ],

        vida,
        vidaMax: vida,
        tamanho: aleatorio(0.1, 0.28),
        cor,
      });
    }
  }

  /** Atualiza luzes, partículas, estrelas e efeitos temporários. */
  atualizarEfeitos(dt) {
    this.tempo += dt;

    const { holofote, explosao } = this.luzes;

    // O holofote acompanha a posição e a inclinação da nave.
    const [nx, ny, nz] = this.nave.pos;

    holofote.pos = [
      nx,
      ny + 0.3,
      nz - 0.8,
    ];

    const giro = -this.nave.inclinacao * 0.5;
    const tam = Math.hypot(giro, 1);

    holofote.dir = [
      giro / tam,
      0,
      -1 / tam,
    ];

    // Reduz gradualmente a intensidade dos efeitos.
    explosao.forca = Math.max(
      0,
      explosao.forca - 2.2 * dt
    );

    this.invulneravel = Math.max(
      0,
      this.invulneravel - dt
    );

    this.tremor = Math.max(
      0,
      this.tremor - 2.5 * dt
    );

    this.flash = Math.max(
      0,
      this.flash - 3 * dt
    );

    // Atualiza o movimento e a duração das partículas.
    const freio = Math.max(0, 1 - 1.5 * dt);
    for (const p of this.particulas) {
      p.vida -= dt;

      p.vel = p.vel.map((c) => c * freio);

      p.pos = p.pos.map(
        (c, i) => c + p.vel[i] * dt
      );
    }

    this.particulas = this.particulas.filter(
      (p) => p.vida > 0
    );

    // Recicla as estrelas que ultrapassam a câmera.
    for (const e of this.estrelas) {
      e.pos[2] += this.velocidade * dt;

      if (e.pos[2] > 10) {
        Object.assign(
          e,
          novaEstrela(DISTANCIA_SPAWN)
        );
      }
    }
  }


  // ---------- Interface ----------

  atualizarHud() {
    this.hud.atualizar(this);
  }

  atualizarCarga() {
    this.hud.atualizarCarga(this);
  }

  atualizarProgresso() {
    this.hud.atualizarProgresso(this);
  }


  // ---------- Renderização ----------

  desenhar(largura, altura) {
    desenharJogo(this, largura, altura);
  }
}