/**
 * Malhas WebGL2 com 11 valores por vértice:
 * posição (3), normal (3), textura (2) e cor (3).
 */

export const FLOATS_POR_VERTICE = 11;


/** Armazena e renderiza uma malha geométrica na GPU. */
export class Mesh {
  constructor(gl, vertices, indices) {
    this.gl = gl;

    vertices = new Float32Array(vertices);
    indices = new Uint32Array(indices);

    this.nIndices = indices.length;

    this.vao = gl.createVertexArray();
    this.vbo = gl.createBuffer();
    this.ebo = gl.createBuffer();

    gl.bindVertexArray(this.vao);

    // Armazena os vértices.
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    // Armazena os índices dos triângulos.
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ebo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    const tam = Float32Array.BYTES_PER_ELEMENT;
    const passo = FLOATS_POR_VERTICE * tam;

    // Atributo 0: posição.
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, passo, 0);
    gl.enableVertexAttribArray(0);

    // Atributo 1: normal.
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, passo, 3 * tam);
    gl.enableVertexAttribArray(1);

    // Atributo 2: coordenadas de textura.
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, passo, 6 * tam);
    gl.enableVertexAttribArray(2);

    // Atributo 3: cor do vértice.
    gl.vertexAttribPointer(3, 3, gl.FLOAT, false, passo, 8 * tam);
    gl.enableVertexAttribArray(3);

    gl.bindVertexArray(null);
  }


  /** Renderiza a malha utilizando os índices dos triângulos. */
  desenhar() {
    const gl = this.gl;

    gl.bindVertexArray(this.vao);
    gl.drawElements(gl.TRIANGLES, this.nIndices, gl.UNSIGNED_INT, 0);
    gl.bindVertexArray(null);
  }
}



// ---------- Geração procedural de malhas ----------

/**
 * Cria um cubo unitário centrado na origem.
 * Cada face possui quatro vértices com sua própria normal.
 */

export function criarCubo(gl) {
  // Normal e eixos locais u e v de cada face.
  const faces = [
    [[1, 0, 0], [0, 1, 0], [0, 0, 1]],     // +X
    [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],    // -X
    [[0, 1, 0], [0, 0, 1], [1, 0, 0]],     // +Y
    [[0, -1, 0], [1, 0, 0], [0, 0, 1]],    // -Y
    [[0, 0, 1], [1, 0, 0], [0, 1, 0]],     // +Z
    [[0, 0, -1], [0, 1, 0], [1, 0, 0]],    // -Z
  ];

  const uvs = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];

  // Calcula um vértice a partir dos eixos locais da face.
  const canto = (centro, u, v, a, b) =>
    centro.map((c, i) => c + a * u[i] + b * v[i]);

  const vertices = [];
  const indices = [];

  faces.forEach(([n, u, v], i) => {
    const centro = n.map((x) => x * 0.5);

    const cantos = [
      canto(centro, u, v, -0.5, -0.5),
      canto(centro, u, v, +0.5, -0.5),
      canto(centro, u, v, +0.5, +0.5),
      canto(centro, u, v, -0.5, +0.5),
    ];

    // A cor branca preserva a cor definida pelo material.
    cantos.forEach((c, k) =>
      vertices.push(...c, ...n, ...uvs[k], 1, 1, 1)
    );

    // Divide cada face em dois triângulos.
    const base = i * 4;

    indices.push(
      base, base + 1, base + 2,
      base + 2, base + 3, base
    );
  });

  return new Mesh(gl, vertices, indices);
}



/**
 * Cria uma esfera unitária com normais e coordenadas UV.
 * Duplica os vértices da emenda para preservar a continuidade da textura.
 */

export function criarEsfera(gl, setores = 48, aneis = 24) {
  const vertices = [];
  const indices = [];

  // Gera os vértices por latitude e longitude.
  for (let j = 0; j <= aneis; j++) {
    const theta = (j / aneis) * Math.PI;

    for (let i = 0; i <= setores; i++) {
      const phi = (i / setores) * 2 * Math.PI;

      const x = Math.sin(theta) * Math.cos(phi);
      const y = Math.cos(theta);
      const z = Math.sin(theta) * Math.sin(phi);

      // Na esfera unitária, a posição também representa a normal.
      vertices.push(
        x, y, z,
        x, y, z,
        i / setores, j / aneis,
        1, 1, 1
      );
    }
  }

  // Conecta os vértices formando triângulos.
  for (let j = 0; j < aneis; j++) {
    for (let i = 0; i < setores; i++) {
      const a = j * (setores + 1) + i;
      const b = a + setores + 1;

      indices.push(
        a, a + 1, b,
        a + 1, b + 1, b
      );
    }
  }

  return new Mesh(gl, vertices, indices);
}