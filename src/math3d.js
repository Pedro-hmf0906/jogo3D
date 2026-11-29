/** 
 * Matrizes organizadas por linhas e vetores coluna.
 * paraWebGL() transpõe as matrizes antes do envio ao shader.
 */


export function identidade() {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
}


export function distancia(v1, v2) {
  const dx = v1[0] - v2[0];
  const dy = v1[1] - v2[1];
  const dz = v1[2] - v2[2];

  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}



// ---------- Transformações geométricas ----------

export function translacao(x, y, z) {
  const m = identidade();
  m[3] = x; m[7] = y; m[11] = z;
  return m;
}

export function escala(sx, sy, sz) {
  const m = identidade();
  m[0] = sx; m[5] = sy; m[10] = sz;
  return m;
}

export function rotacaoX(ang) {
  const c = Math.cos(ang), s = Math.sin(ang);
  const m = identidade();

  m[5] = c; m[6] = -s;
  m[9] = s; m[10] = c;

  return m;
}

export function rotacaoY(ang) {
  const c = Math.cos(ang), s = Math.sin(ang);
  const m = identidade();

  m[0] = c; m[2] = s;
  m[8] = -s; m[10] = c;

  return m;
}

export function rotacaoZ(ang) {
  const c = Math.cos(ang), s = Math.sin(ang);
  const m = identidade();

  m[0] = c; m[1] = -s;
  m[4] = s; m[5] = c;

  return m;
}



// ---------- Projeção perspectiva ----------

/** Gera a matriz de perspectiva: objetos distantes parecem menores. */
export function perspectiva(fovGraus, aspecto, perto, longe) {
  const f = 1.0 / Math.tan((fovGraus * Math.PI / 180) / 2.0);
  const m = new Float32Array(16);

  m[0] = f / aspecto;
  m[5] = f;
  m[10] = (longe + perto) / (perto - longe);
  m[11] = (2.0 * longe * perto) / (perto - longe);
  m[14] = -1.0;

  return m;
}



// ---------- Operações com matrizes ----------

/** Multiplica matrizes na ordem fornecida: A × B × C. */
export function multiplicar(...matrizes) {
  return matrizes.reduce((a, b) => {
    const r = new Float32Array(16);

    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        let soma = 0;

        for (let k = 0; k < 4; k++) {
          soma += a[i * 4 + k] * b[k * 4 + j];
        }

        r[i * 4 + j] = soma;
      }
    }

    return r;
  });
}

/** Transpõe a matriz para o formato por colunas do WebGL. */
export function paraWebGL(m) {
  const r = new Float32Array(16);

  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      r[j * 4 + i] = m[i * 4 + j];
    }
  }

  return r;
}



// ---------- Operações com vetores [x, y, z] ----------

export const subtrair = (a, b) => [
  a[0] - b[0],
  a[1] - b[1],
  a[2] - b[2],
];

export const produtoEscalar = (a, b) =>
  a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export const produtoVetorial = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

export function normalizar(v) {
  const tamanho = Math.hypot(v[0], v[1], v[2]);

  if (tamanho === 0) return [v[0], v[1], v[2]];

  return [
    v[0] / tamanho,
    v[1] / tamanho,
    v[2] / tamanho,
  ];
}



// ---------- Matriz de visualização ----------

/**
 * Posiciona a câmera em 'olho', orientada para 'alvo'.
 * O vetor 'cima' define a orientação vertical.
 */
export function lookAt(olho, alvo, cima) {
  const frente = normalizar(subtrair(alvo, olho));
  const direita = normalizar(produtoVetorial(frente, cima));
  const cimaReal = produtoVetorial(direita, frente);

  const m = identidade();

  m[0] = direita[0];  m[1] = direita[1];  m[2] = direita[2];
  m[4] = cimaReal[0]; m[5] = cimaReal[1]; m[6] = cimaReal[2];
  m[8] = -frente[0];  m[9] = -frente[1];  m[10] = -frente[2];

  m[3] = -produtoEscalar(direita, olho);
  m[7] = -produtoEscalar(cimaReal, olho);
  m[11] = produtoEscalar(frente, olho);

  return m;
}



// ---------- Funções auxiliares ----------

/** Sorteia um valor no intervalo [min, max). */
export const aleatorio = (min, max) =>
  min + Math.random() * (max - min);

/** Restringe um valor ao intervalo informado. */
export const limitar = (v, min, max) =>
  Math.min(max, Math.max(min, v));



// ---------- Projeção para coordenadas da tela ----------

/**
 * Projeta uma posição 3D em coordenadas percentuais do canvas.
 * A origem da tela está no canto superior esquerdo.
 */
export function projetarParaTela([x, y, z], viewProj) {
  const [cx, cy, cz, cw] = [0, 4, 8, 12].map((i) =>
    viewProj[i] * x +
    viewProj[i + 1] * y +
    viewProj[i + 2] * z +
    viewProj[i + 3]
  );

  // Descarta posições atrás da câmera ou inválidas.
  if (cw <= 0 || !Number.isFinite(cw)) return null;

  // Divisão perspectiva.
  const ndc = [cx / cw, cy / cw, cz / cw];

  // Descarta posições fora do volume de visualização.
  if (ndc.some((v) => !Number.isFinite(v) || Math.abs(v) > 1)) {
    return null;
  }

  return {x: (ndc[0] + 1) * 50, y: (1 - ndc[1]) * 50,};
}