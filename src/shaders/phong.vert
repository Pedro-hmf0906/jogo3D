#version 300 es

// Atributos dos vértices.
layout (location = 0) in vec3 aPos;
layout (location = 1) in vec3 aNormal;
layout (location = 2) in vec2 aUV;
layout (location = 3) in vec3 aCor;

// Matrizes de transformação.
uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uProj;

// Atributos enviados ao Fragment Shader.
out vec3 vPosMundo;
out vec3 vNormal;
out vec2 vUV;
out vec3 vCor;

void main() {
    // Transforma a posição para o espaço do mundo.
    vec4 posMundo = uModel * vec4(aPos, 1.0);

    vPosMundo = posMundo.xyz;
    vUV = aUV;
    vCor = aCor;

    // Preserva a orientação das normais sob escalas não uniformes.
    vNormal = mat3(transpose(inverse(uModel))) * aNormal;

    // Transforma a posição para o espaço de recorte.
    gl_Position = uProj * uView * posMundo;
}