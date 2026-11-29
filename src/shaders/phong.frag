#version 300 es
precision highp float;

// Atributos recebidos do Vertex Shader.
in vec3 vPosMundo;
in vec3 vNormal;
in vec2 vUV;
in vec3 vCor;

// Material e iluminação.
uniform vec3 uCor;
uniform vec3 uCamPos;
uniform float uBrilho;
uniform float uKs;
uniform float uAmbiente;
uniform float uSemLuz;
uniform float uEmissaoMotor;

// Texturização e cores dos vértices.
uniform sampler2D uTextura;
uniform float uUsaCorVertice;
uniform float uUsaTextura;

// Neblina.
uniform float uNeblinaIni;
uniform float uNeblinaFim;
uniform vec3 uFundo;
uniform float uUsaNeblina;

// Holofote da nave: luz pontual limitada por um cone.
uniform vec3 uHoloPos;
uniform vec3 uHoloDir;
uniform vec3 uHoloCor;
uniform float uHoloCosInt;
uniform float uHoloCosExt;

// Sol: luz direcional.
uniform vec3 uSolDir;
uniform vec3 uSolCor;

// Explosão: luz pontual temporária.
uniform vec3 uExplPos;
uniform vec3 uExplCor;

// Cor final do fragmento.
out vec4 FragColor;


/**
 * Calcula as componentes difusa e especular de uma fonte de luz.
 * N: normal, V: direção da câmera, L: direção da luz.
 */
vec3 phong(vec3 N, vec3 V, vec3 L, vec3 luzCor, vec3 base) {
    // Componente difusa (Lambert).
    float dif = max(dot(N, L), 0.0);

    // Direção da reflexão.
    vec3 R = reflect(-L, N);

    // Componente especular.
    float esp = (dif > 0.0)
        ? pow(max(dot(R, V), 0.0), uBrilho)
        : 0.0;

    return dif * base * luzCor + esp * uKs * luzCor;
}


void main() {
    // Calcula a intensidade da neblina pela distância da câmera.
    float neblina = uUsaNeblina * smoothstep(
        uNeblinaIni,
        uNeblinaFim,
        length(uCamPos - vPosMundo)
    );


    // ---------- Objetos emissivos ----------

    // Objetos com luz própria não recebem iluminação de Phong.
    if (uSemLuz > 0.5) {
        vec3 emitida = (uUsaTextura > 0.5)
            ? texture(uTextura, vUV).rgb * uCor
            : uCor;

        FragColor = vec4(
            mix(emitida, uFundo, neblina),
            1.0
        );

        return;
    }


    // ---------- Material e luz ambiente ----------

    vec3 N = normalize(vNormal);
    vec3 V = normalize(uCamPos - vPosMundo);

    // Seleciona a cor da textura, do vértice ou do material.
    vec3 base = (uUsaTextura > 0.5)
        ? texture(uTextura, vUV).rgb
        : (uUsaCorVertice > 0.5)
            ? vCor * uCor
            : uCor;

    vec3 cor = uAmbiente * base;


    // ---------- Luz direcional do Sol ----------

    // A luz direcional não sofre atenuação pela distância.
    cor += phong(
        N,
        V,
        normalize(uSolDir),
        uSolCor,
        base
    );


    // ---------- Holofote da nave ----------

    vec3 Lh = uHoloPos - vPosMundo;
    float dh = length(Lh);

    // Evita divisão por zero.
    Lh = Lh / max(dh, 0.0001);

    // Calcula a intensidade dentro do cone de iluminação.
    float theta = dot(-Lh, normalize(uHoloDir));

    float cone = clamp(
        (theta - uHoloCosExt) /
        (uHoloCosInt - uHoloCosExt),
        0.0,
        1.0
    );

    // Atenuação pela distância ao holofote.
    float attH = 1.0 / (
        1.0 + 0.01 * dh + 0.0015 * dh * dh
    );

    cor += cone * attH * phong(
        N,
        V,
        Lh,
        uHoloCor,
        base
    );


    // ---------- Luz da explosão ----------

    vec3 Le = uExplPos - vPosMundo;
    float de = length(Le);

    Le = Le / max(de, 0.0001);

    // Atenuação pela distância à explosão.
    float attE = 1.0 / (1.0 + 0.05 * de * de);

    cor += attE * phong(
        N,
        V,
        Le,
        uExplCor,
        base
    );


    // ---------- Emissão dos motores ----------

    if (uEmissaoMotor > 0.0 && uUsaCorVertice > 0.5) {
        vec3 corMaterialMotor = vec3(0.83, 0.25, 0.32);

        // Identifica os motores pela cor do material.
        if (distance(vCor, corMaterialMotor) < 0.02) {
            vec3 emissao = vec3(0.70, 0.18, 0.10);

            cor += emissao * uEmissaoMotor;
        }
    }


    // ---------- Cor final ----------

    // Mistura a cor iluminada com a cor de fundo pela neblina.
    FragColor = vec4(
        mix(cor, uFundo, neblina),
        1.0
    );
}