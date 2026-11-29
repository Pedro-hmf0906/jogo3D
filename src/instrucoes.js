
/**
 * Desenha o teclado da tela de instruções.
 * Utiliza SVG nativo, sem bibliotecas externas.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

const TECLAS_DESTACADAS = new Set([
  'Esc',
  '1', '2', '3',
  'W', 'A', 'S', 'D',
  'R', 'N', 'M',
  'Espaço', 'Enter', 'Backspace',
  '↑', '↓', '←', '→',
]);

// Nome da tecla e sua largura relativa.
const LINHAS = [
  [
    ['Esc', 1],
    ['F1', 1], ['F2', 1], ['F3', 1], ['F4', 1],
    ['F5', 1], ['F6', 1], ['F7', 1], ['F8', 1],
    ['F9', 1], ['F10', 1], ['F11', 1], ['F12', 1],
  ],

  [
    ['`', 1],
    ['1', 1], ['2', 1], ['3', 1], ['4', 1],
    ['5', 1], ['6', 1], ['7', 1], ['8', 1],
    ['9', 1], ['0', 1],
    ['-', 1], ['=', 1], ['Backspace', 2],
  ],

  [
    ['Tab', 1.5],
    ['Q', 1], ['W', 1], ['E', 1], ['R', 1],
    ['T', 1], ['Y', 1], ['U', 1], ['I', 1],
    ['O', 1], ['P', 1],
    ['[', 1], [']', 1], ['\\', 1.5],
  ],

  [
    ['Caps', 1.75],
    ['A', 1], ['S', 1], ['D', 1], ['F', 1],
    ['G', 1], ['H', 1], ['J', 1], ['K', 1],
    ['L', 1], [';', 1], ["'", 1],
    ['Enter', 2.25],
  ],

  [
    ['Shift', 2.25],
    ['Z', 1], ['X', 1], ['C', 1], ['V', 1],
    ['B', 1], ['N', 1], ['M', 1],
    [',', 1], ['.', 1], ['/', 1],
    ['Shift', 2.75],
  ],

  [
    ['Ctrl', 1.25], ['Win', 1.25], ['Alt', 1.25],
    ['Espaço', 6.25],
    ['Alt', 1.25], ['Fn', 1.25],
    ['Menu', 1.25], ['Ctrl', 1.25],
  ],
];


/** Cria um elemento SVG e configura seus atributos. */
function elementoSvg(nome, atributos = {}, texto = '') {
  const elemento = document.createElementNS(SVG_NS, nome);

  for (const [chave, valor] of Object.entries(atributos)) {
    elemento.setAttribute(chave, valor);
  }

  if (texto) {
    elemento.textContent = texto;
  }

  return elemento;
}


/** Monta a representação visual do teclado. */
export function montarTeclado() {
  const svg = document.getElementById('tecladoInstrucoes');

  if (!svg) return;

  svg.replaceChildren();

  const unidade = 44;
  const alturaTecla = 35;
  const posicoes = new Map();

  const base = elementoSvg('g');
  const linhas = elementoSvg('g');
  const teclas = elementoSvg('g');
  const legendas = elementoSvg('g');

  svg.append(base, linhas, teclas, legendas);


  // ---------- CARCAÇA DO TECLADO ----------

  base.appendChild(elementoSvg('rect', {
    x: 114,
    y: 96,
    width: 834,
    height: 284,
    rx: 10,
    class: 'teclado-base',
  }));


  // ---------- DESENHO DAS TECLAS ----------

  function desenharTecla(nome, x, y, largura) {
    const ativa = TECLAS_DESTACADAS.has(nome);
    const w = largura - 4;

    const grupo = elementoSvg('g', {
      class: ativa
        ? 'tecla-svg tecla-destacada'
        : 'tecla-svg',
    });

    grupo.appendChild(elementoSvg('rect', {
      x,
      y,
      width: w,
      height: alturaTecla,
      rx: 4,
    }));

    grupo.appendChild(elementoSvg('text', {
      x: x + w / 2,
      y: y + alturaTecla / 2 + 1,
      'text-anchor': 'middle',
      'dominant-baseline': 'middle',
    }, nome === 'Backspace' ? '⌫' : nome));

    teclas.appendChild(grupo);

    posicoes.set(nome, {
      x: x + w / 2,
      superior: y,
      inferior: y + alturaTecla,
    });
  }


  // Teclas principais.
  LINHAS.forEach((linha, indice) => {
    let x = 128;
    const y = 108 + indice * 44;

    for (const [nome, largura] of linha) {
      desenharTecla(nome, x, y, largura * unidade);

      x += largura * unidade;
    }
  });


  // Setas direcionais.
  desenharTecla('↑', 856, 284, unidade);
  desenharTecla('←', 812, 328, unidade);
  desenharTecla('↓', 856, 328, unidade);
  desenharTecla('→', 900, 328, unidade);


  // ---------- LINHAS E LEGENDAS ----------

  function adicionarLegenda({
    tecla,
    x,
    titulo,
    descricao,
    superior = true,
    via,
  }) {
    const pos = posicoes.get(tecla);

    if (!pos) return;

    const inicioY = superior ? 54 : 399;

    const destinoY = superior
      ? pos.superior
      : pos.inferior;

    const intermediarioY = via ??
      (superior ? 80 : 391);


    // Linha entre a descrição e a tecla.
    linhas.appendChild(elementoSvg('path', {
      d: `
        M ${x} ${inicioY}
        V ${intermediarioY}
        H ${pos.x}
        V ${destinoY}
      `,
      class: 'teclado-conexao',
    }));


    // Ponto na origem da linha.
    legendas.appendChild(elementoSvg('circle', {
      cx: x,
      cy: inicioY,
      r: 2.5,
      class: 'teclado-ponto',
    }));


    // Nome da ação.
    legendas.appendChild(elementoSvg('text', {
      x,
      y: superior ? 24 : 421,
      'text-anchor': 'middle',
      class: 'teclado-acao',
    }, titulo));


    // Descrição complementar.
    legendas.appendChild(elementoSvg('text', {
      x,
      y: superior ? 43 : 441,
      'text-anchor': 'middle',
      class: 'teclado-descricao',
    }, descricao));
  }


  // ---------- COMANDOS DO JOGO ----------

  const comandos = [

    // Legendas superiores.

    {
      tecla: 'Esc',
      x: 115,
      titulo: 'Pausar / Continuar',
      descricao: 'Também retorna',
    },

    {
      tecla: '2',
      x: 305,
      titulo: 'Dificuldade',
      descricao: '1 · 2 · 3 no menu',
      via: 86,
    },

    {
      tecla: 'R',
      x: 465,
      titulo: 'Jogar novamente',
      descricao: 'Após o fim da missão',
      via: 76,
    },

    {
      tecla: 'Enter',
      x: 680,
      titulo: 'Confirmar / Reiniciar',
      descricao: 'Enter',
      via: 70,
    },

    {
      tecla: 'Backspace',
      x: 895,
      titulo: 'Voltar',
      descricao: 'Na tela de história',
      via: 90,
    },


    // Legendas inferiores.

    {
      tecla: 'A',
      x: 125,
      titulo: 'Movimentação',
      descricao: 'W · A · S · D',
      superior: false,
      via: 388,
    },

    {
      tecla: 'Espaço',
      x: 325,
      titulo: 'Disparar',
      descricao: 'Barra de espaço',
      superior: false,
      via: 385,
    },

    {
      tecla: 'N',
      x: 520,
      titulo: 'Música',
      descricao: 'Ligar / Desligar',
      superior: false,
      via: 390,
    },

    {
      tecla: 'M',
      x: 700,
      titulo: 'Menu principal',
      descricao: 'Pausa ou fim',
      superior: false,
      via: 384,
    },

    {
      tecla: '↓',
      x: 885,
      titulo: 'Movimentação',
      descricao: 'Setas direcionais',
      superior: false,
      via: 391,
    },
  ];

  comandos.forEach(adicionarLegenda);
}
