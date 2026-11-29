import { paraWebGL } from './math3d.js';


/** Compila um shader GLSL e verifica possíveis erros. */
function compilar(gl, tipo, codigo) {
  const shader = gl.createShader(tipo);

  // Garante que a diretiva #version esteja no início do código.
  gl.shaderSource(shader, codigo.trim());
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);

    const nome = tipo === gl.VERTEX_SHADER
      ? 'vertex'
      : 'fragment';

    throw new Error(
      `Erro ao compilar o ${nome} shader:\n${log}`
    );
  }

  return shader;
}



/** Gerencia um programa gráfico e seus uniformes. */
export class Shader {
  constructor(gl, codigoVert, codigoFrag) {
    this.gl = gl;

    const vs = compilar(gl, gl.VERTEX_SHADER, codigoVert);
    const fs = compilar(gl, gl.FRAGMENT_SHADER, codigoFrag);

    // Vincula os shaders ao programa gráfico.
    this.programa = gl.createProgram();

    gl.attachShader(this.programa, vs);
    gl.attachShader(this.programa, fs);
    gl.linkProgram(this.programa);

    if (!gl.getProgramParameter(this.programa, gl.LINK_STATUS)) {
      throw new Error(
        `Erro ao vincular o programa:\n` +
        gl.getProgramInfoLog(this.programa)
      );
    }

    // Libera os shaders após a vinculação.
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    // Armazena as localizações dos uniformes.
    this.locais = new Map();
  }


  /** Carrega os arquivos dos shaders e cria o programa gráfico. */
  static async carregar(gl, urlVert, urlFrag) {
    const [vert, frag] = await Promise.all(
      [urlVert, urlFrag].map(async (url) => {
        const resposta = await fetch(url);

        if (!resposta.ok) {
          throw new Error(
            `Não foi possível carregar ${url} (${resposta.status})`
          );
        }

        return resposta.text();
      })
    );

    return new Shader(gl, vert, frag);
  }


  /** Ativa o programa gráfico para a renderização. */
  usar() {
    this.gl.useProgram(this.programa);
  }


  /** Consulta e reutiliza a localização de um uniforme. */
  local(nome) {
    if (!this.locais.has(nome)) {
      this.locais.set(
        nome,
        this.gl.getUniformLocation(this.programa, nome)
      );
    }

    return this.locais.get(nome);
  }


  // ---------- Envio de uniformes ----------

  setMat4(nome, matriz) {
    // Converte a matriz para o formato por colunas do WebGL.
    this.gl.uniformMatrix4fv(
      this.local(nome),
      false,
      paraWebGL(matriz)
    );
  }

  setVec3(nome, v) {
    this.gl.uniform3f(
      this.local(nome),
      v[0],
      v[1],
      v[2]
    );
  }

  setFloat(nome, valor) {
    this.gl.uniform1f(this.local(nome), valor);
  }

  setInt(nome, valor) {
    this.gl.uniform1i(this.local(nome), valor);
  }
}