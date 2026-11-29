/** Renderiza a cena tridimensional com WebGL2. */

import {
  COR_FUNDO,
  DISTANCIA_VISAO,
  NAVE_MAE,
  NEBLINA_FIM,
  NEBLINA_INICIO,
} from './config.js';

import {
  escala,
  multiplicar,
  normalizar,
  perspectiva,
  rotacaoX,
  rotacaoY,
  rotacaoZ,
  translacao,
} from './math3d.js';


// ---------- Corpos celestes ----------

// Os corpos celestes se aproximam conforme o progresso.
const SOL = {
  pos: [170, 70, -640],
  raio: 55,
  aproxima: 60,
};

// O tipo corresponde ao índice da textura.
const PLANETAS = [
  {
    tipo: 0,
    pos: [-35, 14, -700],
    raio: 55,
    aproxima: 300,
    inclinacao: 0.3,
    giro: 0.02,
  },

  {
    tipo: 1,
    pos: [-190, -45, -580],
    raio: 26,
    aproxima: 70,
    inclinacao: -0.4,
    giro: 0.05,
  },

  {
    tipo: 2,
    pos: [95, -55, -600],
    raio: 36,
    aproxima: 80,
    inclinacao: 0.15,
    giro: 0.04,
  },

  {
    tipo: 3,
    pos: [-175, 85, -650],
    raio: 22,
    aproxima: 60,
    inclinacao: 0.5,
    giro: 0.06,
  },
];


// ---------- Renderização da cena ----------

/** Configura o quadro e renderiza os objetos da partida. */
export function desenharJogo(jogo, largura, altura) {
  if (altura === 0) return;

  const { gl, shader } = jogo;

  // Intensifica o vermelho do fundo quando a nave sofre dano.
  const f = jogo.flash * 0.6;

  const fundo = [
    COR_FUNDO[0] + (0.55 - COR_FUNDO[0]) * f,
    COR_FUNDO[1] + (0.05 - COR_FUNDO[1]) * f,
    COR_FUNDO[2] + (0.05 - COR_FUNDO[2]) * f,
    1.0,
  ];

  gl.viewport(0, 0, largura, altura);
  gl.clearColor(...fundo);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);


  // ---------- Câmera e projeção ----------

  // Desloca temporariamente o alvo para simular o tremor.
  const [px, py, pz] = jogo.nave.pos;

  const alvoCamera = [
    px + (Math.random() - 0.5) * jogo.tremor * 1.2,
    py + (Math.random() - 0.5) * jogo.tremor * 1.2,
    pz,
  ];

  const view = jogo.camera.matrizView(alvoCamera);

  const proj = perspectiva(
    60.0,
    largura / altura,
    0.1,
    DISTANCIA_VISAO
  );

  shader.usar();

  shader.setMat4('uView', view);
  shader.setMat4('uProj', proj);

  // Projeta os pontos utilizando as mesmas matrizes da cena.
  jogo.hud.mostrarPontos(jogo, view, proj);

  shader.setVec3('uCamPos', jogo.camera.olho);
  shader.setVec3('uFundo', fundo.slice(0, 3));

  shader.setFloat('uNeblinaIni', NEBLINA_INICIO);
  shader.setFloat('uNeblinaFim', NEBLINA_FIM);


  // ---------- Fontes de iluminação ----------

  const { holofote, sol, explosao } = jogo.luzes;

  shader.setVec3('uHoloPos', holofote.pos);
  shader.setVec3('uHoloDir', holofote.dir);
  shader.setVec3('uHoloCor', holofote.cor);

  // Define os limites interno e externo do cone de luz.
  shader.setFloat(
    'uHoloCosInt',
    Math.cos((14 * Math.PI) / 180)
  );

  shader.setFloat(
    'uHoloCosExt',
    Math.cos((30 * Math.PI) / 180)
  );

  shader.setVec3('uSolDir', sol.dir);
  shader.setVec3('uSolCor', sol.cor);

  const forcaExpl = explosao.forca * 2.5;

  shader.setVec3('uExplPos', explosao.pos);

  shader.setVec3('uExplCor', [
    1.0 * forcaExpl,
    0.55 * forcaExpl,
    0.2 * forcaExpl,
  ]);


  // ---------- Configuração inicial dos materiais ----------

  shader.setFloat('uSemLuz', 0);
  shader.setFloat('uAmbiente', 0.2);
  shader.setFloat('uUsaTextura', 0);
  shader.setFloat('uUsaNeblina', 1);
  shader.setInt('uTextura', 0);
  shader.setFloat('uUsaCorVertice', 0);
  shader.setFloat('uEmissaoMotor', 0);


  // ---------- Céu ----------

  desenharCeu(jogo);


  // ---------- Nave do jogador ----------

  // Alterna a visibilidade durante a invulnerabilidade.
  const piscaOculta =
    jogo.invulneravel > 0 &&
    Math.floor(jogo.invulneravel * 10) % 2 === 0;

  if (
    !jogo.fimDeJogo &&
    !piscaOculta &&
    jogo.modo !== 'menu'
  ) {
    // Alinha a frente do modelo X-wing ao eixo -Z.
    shader.setMat4('uModel', multiplicar(
      translacao(...jogo.nave.pos),
      rotacaoZ(jogo.nave.inclinacao),
      rotacaoY(Math.PI),
      escala(0.8, 0.8, 0.8),
    ));

    // Preserva as cores do material MTL.
    shader.setVec3('uCor', [1, 1, 1]);
    shader.setFloat('uUsaCorVertice', 1);

    // Reforça a iluminação da parte traseira da nave.
    shader.setFloat('uAmbiente', 0.32);

    shader.setFloat('uBrilho', 60);
    shader.setFloat('uKs', 0.8);

    // Reduz a emissão dos motores durante a frenagem.
    const pulsoMotor =
      (0.75 + 0.25 * Math.sin(jogo.tempo * 8)) *
      jogo.freio;

    shader.setFloat('uEmissaoMotor', pulsoMotor);

    jogo.malhaNave.desenhar();

    // Restaura os parâmetros para os próximos objetos.
    shader.setFloat('uEmissaoMotor', 0);
    shader.setFloat('uUsaCorVertice', 0);
    shader.setFloat('uAmbiente', 0.2);
  }


  // ---------- Asteroides ----------

  shader.setFloat('uBrilho', 10);
  shader.setFloat('uKs', 0.25);

  let tipoAnterior = -1;

  for (const a of jogo.asteroides) {
    if (a.ativo === false) continue;

    // Atualiza os uniformes somente quando o tipo muda.
    if (a.tipo !== tipoAnterior) {
      const possuiCristais = a.tipo === 2;

      if (possuiCristais) {
        // Preserva as cores dos cristais.
        shader.setFloat('uUsaCorVertice', 1);
        shader.setVec3('uCor', [1, 1, 1]);

      } else {
        shader.setFloat('uUsaCorVertice', 0);
        shader.setVec3('uCor', [0.7, 0.55, 0.4]);
      }

      tipoAnterior = a.tipo;
    }

    const t = a.tamanho * 2.0;

    shader.setMat4('uModel', multiplicar(
      translacao(...a.pos),
      rotacaoY(a.angulo[1]),
      rotacaoX(a.angulo[0]),
      escala(t, t, t),
    ));

    jogo.malhasAsteroides[a.tipo].desenhar();
  }

  shader.setFloat('uUsaCorVertice', 0);


  // ---------- Nave-mãe Aurora ----------

  const zNaveMae = -jogo.distRestante;
  const naveMaeNoAlcance = zNaveMae > -450;

  // Evita renderizar a Aurora quando está muito distante.
  if (naveMaeNoAlcance) {
    shader.setFloat('uBrilho', 30);
    shader.setFloat('uKs', 0.35);

    for (
      const [xa, xb, ya, yb, za, zb, cor]
      of caixasNaveMae(zNaveMae)
    ) {
      desenharCaixa(
        jogo,
        xa, xb,
        ya, yb,
        za, zb,
        cor
      );
    }
  }


  // ---------- Objetos emissivos ----------

  // Os próximos objetos não recebem iluminação de Phong.
  shader.setFloat('uSemLuz', 1);

  if (naveMaeNoAlcance) {
    desenharLuzesNaveMae(jogo, zNaveMae);
  }


  // ---------- Disparos ----------

  shader.setVec3('uCor', [0.4, 1.0, 0.85]);

  for (const b of jogo.tiros) {
    shader.setMat4('uModel', multiplicar(
      translacao(...b.pos),
      escala(0.14, 0.14, 1.4)
    ));

    jogo.malhaCubo.desenhar();
  }


  // ---------- Estrelas ----------

  shader.setVec3('uCor', [0.9, 0.92, 1.0]);

  for (const e of jogo.estrelas) {
    // Aumenta a escala para preservar a visibilidade à distância.
    const t = 0.12 + 0.004 * Math.max(0, -e.pos[2]);

    shader.setMat4('uModel', multiplicar(
      translacao(...e.pos),
      escala(t, t, t)
    ));

    jogo.malhaCubo.desenhar();
  }


  // ---------- Partículas ----------

  for (const p of jogo.particulas) {
    // Reduz o tamanho e a intensidade conforme a vida restante.
    const k = p.vida / p.vidaMax;
    const s = p.tamanho * (0.3 + 0.7 * k);

    const cor = p.cor
      ? p.cor.map((c) => c * (0.35 + 0.65 * k))
      : [1.0, 0.25 + 0.65 * k, 0.1];

    shader.setVec3('uCor', cor);

    shader.setMat4('uModel', multiplicar(
      translacao(...p.pos),
      escala(s, s, s)
    ));

    jogo.malhaCubo.desenhar();
  }
}


// ---------- Renderização dos corpos celestes ----------

/** Renderiza o Sol e os planetas texturizados, sem neblina. */
function desenharCeu(jogo) {
  const { gl, shader } = jogo;
  const p = jogo.progresso;

  shader.setFloat('uUsaNeblina', 0);

  gl.activeTexture(gl.TEXTURE0);


  // Sol emissivo com rotação gradual.
  const posSol = [
    SOL.pos[0],
    SOL.pos[1],
    SOL.pos[2] + SOL.aproxima * p,
  ];

  gl.bindTexture(gl.TEXTURE_2D, jogo.texSol);

  shader.setFloat('uSemLuz', 1);
  shader.setFloat('uUsaTextura', 1);
  shader.setVec3('uCor', [1.15, 1.15, 1.15]);

  shader.setMat4('uModel', multiplicar(
    translacao(...posSol),
    rotacaoY(jogo.tempo * 0.01),
    escala(SOL.raio, SOL.raio, SOL.raio),
  ));

  jogo.malhaEsfera.desenhar();


  // Planetas texturizados com iluminação de Phong.
  shader.setFloat('uSemLuz', 0);
  shader.setFloat('uAmbiente', 0.35);
  shader.setFloat('uBrilho', 25);
  shader.setFloat('uKs', 0.15);
  shader.setVec3('uSolCor', [1.0, 0.92, 0.8]);

  for (const pl of PLANETAS) {
    const pos = [
      pl.pos[0],
      pl.pos[1],
      pl.pos[2] + pl.aproxima * p,
    ];

    // Orienta a iluminação de cada planeta para o Sol.
    shader.setVec3(
      'uSolDir',
      normalizar(posSol.map((c, i) => c - pos[i]))
    );

    gl.bindTexture(
      gl.TEXTURE_2D,
      jogo.texPlanetas[pl.tipo]
    );

    shader.setMat4('uModel', multiplicar(
      translacao(...pos),
      rotacaoZ(pl.inclinacao),
      rotacaoY(jogo.tempo * pl.giro),
      escala(pl.raio, pl.raio, pl.raio),
    ));

    jogo.malhaEsfera.desenhar();
  }

  // Restaura os parâmetros de iluminação da partida.
  shader.setFloat('uUsaTextura', 0);
  shader.setFloat('uAmbiente', 0.2);
  shader.setFloat('uUsaNeblina', 1);

  shader.setVec3('uSolDir', jogo.luzes.sol.dir);
  shader.setVec3('uSolCor', jogo.luzes.sol.cor);
}


// ---------- Geometria da nave-mãe ----------

/** Renderiza um paralelepípedo definido por dois cantos opostos. */
function desenharCaixa(jogo, xa, xb, ya, yb, za, zb, cor) {
  jogo.shader.setVec3('uCor', cor);

  jogo.shader.setMat4('uModel', multiplicar(
    translacao(
      (xa + xb) / 2,
      (ya + yb) / 2,
      (za + zb) / 2
    ),

    escala(
      xb - xa,
      yb - ya,
      zb - za
    ),
  ));

  jogo.malhaCubo.desenhar();
}


/** Define a geometria da Aurora e de seu hangar. */
function caixasNaveMae(z0) {
  const {
    largura,
    altura,
    tunel,
    hangarLargura,
    hangarAltura,
  } = NAVE_MAE;

  const hx = largura / 2;
  const hy = altura / 2;

  const ox = hangarLargura / 2;
  const oy = hangarAltura / 2;

  const zf = z0;
  const zb = z0 - tunel;

  const casco = [0.55, 0.60, 0.70];
  const interno = [0.20, 0.22, 0.30];

  const placaA = [0.68, 0.72, 0.82];
  const placaB = [0.45, 0.50, 0.60];

  const e = 0.3; // Espessura do revestimento interno.

  // Cada caixa contém os limites dos três eixos e sua cor.
  const c = [
    // Estrutura do hangar.
    [-hx, -ox, -hy, hy, zb, zf, casco],
    [ox, hx, -hy, hy, zb, zf, casco],
    [-ox, ox, oy, hy, zb, zf, casco],
    [-ox, ox, -hy, -oy, zb, zf, casco],

    // Revestimento interno.
    [-ox, -ox + e, -oy, oy, zb, zf, interno],
    [ox - e, ox, -oy, oy, zb, zf, interno],
    [-ox, ox, oy - e, oy, zb, zf, interno],
    [-ox, ox, -oy, -oy + e, zb, zf, interno],

    // Parede do fundo.
    [-hx, hx, -hy, hy, zb - 4, zb, interno],

    // Torre de comando.
    [-10, 10, hy, hy + 14, z0 - 44, z0 - 12, casco],

    // Antenas.
    [-7.5, -6, hy + 14, hy + 30, z0 - 30, z0 - 28.5, placaB],
    [6, 7.5, hy + 14, hy + 30, z0 - 30, z0 - 28.5, placaB],

    // Aletas laterais.
    [hx, hx + 22, -3, 3, z0 - 64, z0 - 8, placaB],
    [-hx - 22, -hx, -3, 3, z0 - 64, z0 - 8, placaB],
  ];

  // Acrescenta placas em relevo ao casco frontal.
  for (const lado of [-1, 1]) {
    for (let r = 0; r < 3; r++) {
      const ya = -hy + 2 + r * 15;

      const xs = lado < 0
        ? [-hx + 2, -ox - 2]
        : [ox + 2, hx - 2];

      c.push([
        xs[0],
        xs[1],
        ya,
        ya + 13,
        zf,
        zf + 0.5,
        (r + (lado > 0 ? 1 : 0)) % 2
          ? placaA
          : placaB,
      ]);
    }
  }

  return c;
}


// ---------- Iluminação visual da nave-mãe ----------

/** Renderiza os elementos emissivos da Aurora e do hangar. */
function desenharLuzesNaveMae(jogo, z0) {
  const {
    altura,
    tunel,
    hangarLargura,
    hangarAltura,
  } = NAVE_MAE;

  const hy = altura / 2;
  const ox = hangarLargura / 2;
  const oy = hangarAltura / 2;

  const zb = z0 - tunel;

  // Converte centro e dimensões nos limites de uma caixa.
  const luz = (x, y, z, w, h, d, cor) =>
    desenharCaixa(
      jogo,
      x - w / 2, x + w / 2,
      y - h / 2, y + h / 2,
      z - d / 2, z + d / 2,
      cor
    );

  const pulso = 0.7 + 0.3 * Math.sin(jogo.tempo * 4);
  const pisca = Math.floor(jogo.tempo * 2) % 2;


  // Moldura luminosa da entrada do hangar.
  const laranja = [
    1.0 * pulso,
    0.55 * pulso,
    0.1 * pulso,
  ];

  luz(
    0, oy + 0.5, z0 + 0.6,
    hangarLargura + 2, 1, 0.5,
    laranja
  );

  luz(
    0, -oy - 0.5, z0 + 0.6,
    hangarLargura + 2, 1, 0.5,
    laranja
  );

  luz(
    -ox - 0.5, 0, z0 + 0.6,
    1, hangarAltura, 0.5,
    laranja
  );

  luz(
    ox + 0.5, 0, z0 + 0.6,
    1, hangarAltura, 0.5,
    laranja
  );


  // Faróis com alternância entre pares opostos.
  [[-1, 1], [1, -1], [-1, -1], [1, 1]]
    .forEach(([sx, sy], i) => {
      const ligado =
        (i < 2 ? pisca : 1 - pisca) === 1;

      luz(
        sx * (ox + 2),
        sy * (oy + 2),
        z0 + 0.8,
        1.4, 1.4, 1.0,
        ligado
          ? [1, 0.2, 0.2]
          : [0.25, 0.05, 0.05]
      );
    });


  // Janelas distribuídas pelo casco frontal.
  for (const lado of [-1, 1]) {
    for (let r = 0; r < 3; r++) {
      for (let k = 0; k < 6; k++) {
        const apagada =
          (r * 6 + k + (lado > 0 ? 3 : 0)) % 4 === 0;

        luz(
          lado * (ox + 4 + k * 3.8),
          -hy + 8.5 + r * 15,
          z0 + 0.7,
          2.2, 1.2, 0.3,
          apagada
            ? [0.25, 0.22, 0.12]
            : [1.0, 0.88, 0.5]
        );
      }
    }
  }


  // Luzes de orientação no piso do hangar.
  for (let k = 0; k < Math.floor((tunel - 3) / 4); k++) {
    const b =
      0.3 + 0.7 *
      (0.5 + 0.5 * Math.sin(jogo.tempo * 6 - k * 0.7));

    for (const lado of [-1, 1]) {
      luz(
        lado * (ox - 0.8),
        -oy + 0.45,
        z0 - 3 - k * 4,
        0.5, 0.3, 1.4,
        [0.2 * b, 1.0 * b, 0.75 * b]
      );
    }
  }


  // Luzes do teto.
  for (
    let k = 0;
    k < Math.floor((tunel - 8) / 9) + 1;
    k++
  ) {
    luz(
      0,
      oy - 0.45,
      z0 - 8 - k * 9,
      3.5, 0.25, 1.1,
      [0.75, 0.82, 1.0]
    );
  }


  // Painel e plataforma de pouso.
  luz(
    0, 0, zb + 0.15,
    14, 7, 0.3,
    [0.25 * pulso, 0.7 * pulso, 1.0 * pulso]
  );

  luz(
    0, -oy + 0.35, z0 - 27,
    12, 0.1, 12,
    [0.1 * pulso, 0.4 * pulso, 0.9 * pulso]
  );


  // Sinalização luminosa das antenas.
  for (const sx of [-1, 1]) {
    luz(
      sx * 6.5,
      hy + 30.5,
      z0 - 29.5,
      1.2, 1.2, 1.2,
      pisca
        ? [1, 0.2, 0.2]
        : [0.3, 0.05, 0.05]
    );
  }
}