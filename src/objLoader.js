import { Mesh, FLOATS_POR_VERTICE } from './mesh.js';

import {
  normalizar,
  produtoVetorial,
  subtrair,
} from './math3d.js';



// ---------- Interpretação dos índices ----------

/** Converte índices OBJ positivos e negativos em índices de array. */
function indice(valor, total) {
  return valor > 0 ? valor - 1 : total + valor;
}

function inteiro(texto) {
  const n = Number(texto);

  if (!Number.isInteger(n)) {
    throw new Error(`Inteiro inválido: ${texto}`);
  }

  return n;
}

function decimal(texto) {
  const n = Number(texto);

  if (texto === undefined || !Number.isFinite(n)) {
    throw new Error(`Número inválido: ${texto}`);
  }

  return n;
}

/** Interpreta os formatos v, v/vt, v//vn e v/vt/vn. */
function lerVerticeFace(texto, nPos, nTex, nNor) {
  const partes = texto.split('/');

  const vi = indice(inteiro(partes[0]), nPos);

  const vti = partes.length > 1 && partes[1]
    ? indice(inteiro(partes[1]), nTex)
    : null;

  const vni = partes.length > 2 && partes[2]
    ? indice(inteiro(partes[2]), nNor)
    : null;

  return [vi, vti, vni];
}



// ---------- Leitura dos materiais ----------

/** Extrai a cor difusa (Kd) de cada material do arquivo MTL. */
export function lerMtl(texto) {
  const materiais = {};
  let atual = null;

  for (const linhaBruta of texto.split('\n')) {
    const partes = linhaBruta.trim().split(/\s+/);

    if (partes[0] === 'newmtl') {
      atual = partes[1];
    } else if (partes[0] === 'Kd' && atual) {
      materiais[atual] = partes.slice(1, 4).map(decimal);
    }
  }

  return materiais;
}

/** Identifica o arquivo MTL associado ao modelo OBJ. */
export function nomeDoMtl(textoObj) {
  const linha = textoObj.split('\n').find(
    (l) => l.trim().startsWith('mtllib ')
  );

  return linha ? linha.trim().split(/\s+/)[1] : null;
}



// ---------- Leitura da geometria ----------

/** Converte o conteúdo OBJ em arrays de vértices e índices. */
export function lerObj(texto, nome = 'obj', materiais = {}) {
  const posicoes = [];
  const texturas = [];
  const normais = [];
  const vertices = [];
  const indices = [];

  let material = null;

  // Reutiliza vértices com os mesmos atributos e material.
  const cache = new Map();

  texto.split('\n').forEach((linhaBruta, i) => {
    const linha = linhaBruta.trim();

    if (!linha || linha.startsWith('#')) return;

    const partes = linha.split(/\s+/);
    const etiqueta = partes[0];

    try {
      if (etiqueta === 'v') {
        posicoes.push(partes.slice(1, 4).map(decimal));

      } else if (etiqueta === 'vt') {
        texturas.push(partes.slice(1, 3).map(decimal));

      } else if (etiqueta === 'vn') {
        normais.push(partes.slice(1, 4).map(decimal));

      } else if (etiqueta === 'usemtl') {
        material = partes[1];

      } else if (etiqueta === 'f') {
        const cantos = partes.slice(1).map((p) =>
          lerVerticeFace(
            p,
            posicoes.length,
            texturas.length,
            normais.length
          )
        );

        // Divide a face em triângulos pelo método do leque.
        for (let k = 1; k < cantos.length - 1; k++) {
          adicionarTriangulo(
            [cantos[0], cantos[k], cantos[k + 1]],
            posicoes,
            texturas,
            normais,
            vertices,
            indices,
            cache,
            material,
            materiais[material] || [1, 1, 1]
          );
        }
      }

      // Ignora atributos não utilizados pelo renderizador.

    } catch (erro) {
      throw new Error(
        `${nome}, linha ${i + 1}: não foi possível interpretar ` +
        `'${linha}' (${erro.message})`
      );
    }
  });

  if (indices.length === 0) {
    throw new Error(`${nome}: o arquivo não possui faces.`);
  }

  return {
    vertices: new Float32Array(vertices.flat()),
    indices: new Uint32Array(indices),
  };
}


/** Adiciona os vértices e índices de um triângulo à malha. */
function adicionarTriangulo(
  cantos,
  posicoes,
  texturas,
  normais,
  vertices,
  indices,
  cache,
  material,
  cor
) {
  let normalFace = null;

  // Calcula a normal da face quando ela não está definida.
  if (cantos.some(([, , vni]) => vni === null)) {
    const [p0, p1, p2] = cantos.map(
      ([vi]) => posicoes[vi]
    );

    const n = produtoVetorial(
      subtrair(p1, p0),
      subtrair(p2, p0)
    );

    const tamanho = Math.hypot(n[0], n[1], n[2]);

    normalFace = tamanho > 0
      ? normalizar(n)
      : [0, 1, 0];
  }

  for (const [vi, vti, vni] of cantos) {
    // Inclui o material para preservar as cores de cada face.
    const chave = `${vi}/${vti}/${vni}/${material}`;

    if (vni !== null && cache.has(chave)) {
      indices.push(cache.get(chave));
      continue;
    }

    const pos = posicoes[vi];
    const nor = vni !== null ? normais[vni] : normalFace;
    const uv = vti !== null ? texturas[vti] : [0, 0];

    if (!pos || !nor || !uv) {
      throw new Error('Índice fora da lista.');
    }

    indices.push(vertices.length);

    if (vni !== null) {
      cache.set(chave, vertices.length);
    }

    vertices.push([
      ...pos,
      ...nor,
      ...uv,
      ...cor,
    ]);
  }
}



// ---------- Centralização do modelo ----------

/** Desloca o centro da caixa delimitadora do modelo para a origem. */
export function centralizar(vertices) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];

  // Determina os limites do modelo em cada eixo.
  for (let i = 0; i < vertices.length; i += FLOATS_POR_VERTICE) {
    for (let k = 0; k < 3; k++) {
      min[k] = Math.min(min[k], vertices[i + k]);
      max[k] = Math.max(max[k], vertices[i + k]);
    }
  }

  const centro = min.map((m, k) => (m + max[k]) / 2);

  // Translada os vértices para centralizar a geometria.
  for (let i = 0; i < vertices.length; i += FLOATS_POR_VERTICE) {
    for (let k = 0; k < 3; k++) {
      vertices[i + k] -= centro[k];
    }
  }
}



// ---------- Carregamento dos arquivos ----------

/** Carrega um modelo OBJ e seus materiais, retornando uma malha. */
export async function carregarObj(gl, url, { centralizar: deveCentralizar = false } = {}) {
  const resposta = await fetch(url);

  if (!resposta.ok) {
    throw new Error(
      `Não foi possível carregar ${url} (${resposta.status})`
    );
  }

  const texto = await resposta.text();

  let materiais = {};
  const arquivoMtl = nomeDoMtl(texto);

  // Utiliza a cor branca quando o material não está disponível.
  if (arquivoMtl) {
    try {
      const respostaMtl = await fetch(
        new URL(arquivoMtl, url)
      );

      if (!respostaMtl.ok) {
        throw new Error(
          `Falha no carregamento do MTL (${respostaMtl.status})`
        );
      }

      materiais = lerMtl(await respostaMtl.text());

    } catch (erro) {
      console.warn(
        `[OBJ] Não foi possível carregar ${arquivoMtl}. ` +
        'O modelo utilizará a cor padrão.',
        erro
      );
    }
  }

  const { vertices, indices } = lerObj(texto, String(url), materiais);

  if (deveCentralizar) {
    centralizar(vertices);
  }

  console.log(
    `[OBJ] ${url}: ` +
    `${vertices.length / FLOATS_POR_VERTICE} vértices, ` +
    `${indices.length / 3} triângulos`
  );

  return new Mesh(gl, vertices, indices);
}