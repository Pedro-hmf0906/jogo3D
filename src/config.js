// Parâmetros da partida .
export const LIMITE_X = 4.5;            // até onde a nave pode ir
export const LIMITE_Y = 2.8;
export const DISTANCIA_SPAWN = -320.0;  // onde asteroides e estrelas nascem: bem longe, escondidos pela neblina
export const Z_DESPAWN = 8.0;           // passou da câmera: volta para o fundo
export const VELOCIDADE_NAVE = 6.0;
export const VELOCIDADE_AVANCO = 18.0;
export const COR_FUNDO = [0.02, 0.02, 0.07, 1.0];


// ---- efeitos ----
export const TEMPO_INVULNERAVEL = 1.5;   // segundos sem levar dano depois de uma batida
export const QTD_ESTRELAS = 160;


// ---- fase e linha de chegada ----
// A chegada corresponde à entrada do hangar da Aurora.
export const NAVE_MAE = {
  largura: 84, altura: 48,                 // tamanho da face da frente da nave-mãe
  hangarLargura: 24, hangarAltura: 13,     // abertura do hangar (a área de jogo é 9 x 5,6: dá para entrar sem errar)
  tunel: 52,                               // comprimento do hangar, da boca até a parede do fundo
  frenagem: 2.5,                           // segundos que o mundo leva para parar depois da vitória (o "pouso")
};


// ---- distância de visão e neblina ----
// A neblina mistura os objetos com o fundo entre INICIO e FIM (distância da câmera).
// Objetos distantes surgem gradualmente da neblina.
export const NEBLINA_INICIO = 140.0;
export const NEBLINA_FIM = 300.0;
export const DISTANCIA_VISAO = 800.0;      // plano distante da câmera (precisa cobrir o sol e os planetas do céu)


// ---- tiros e pontuação ----
export const VELOCIDADE_TIRO = 70.0;       // unidades por segundo, para frente (-Z)
export const INTERVALO_TIRO = 0.2;         // segundos entre um tiro e outro dentro de uma rajada
export const ALCANCE_TIRO = 170.0;         // Distância máxima do projétil.
export const PONTOS_ASTEROIDE = 100;


// ---- dificuldades (escolhidas no menu) ----
// Comprimento = duração × velocidade de avanço × ritmo. O BPM define o andamento da trilha.
const fase = (duracao, velocidade, bpm) => ({
  duracao, velocidade, bpm, ritmo: velocidade > 1 ? 'rápido' : 'normal',
  comprimento: duracao * VELOCIDADE_AVANCO * velocidade,
});


export const DIFICULDADES = {
  facil: {nome: 'Fácil', ...fase(45, 1.0, 72), vidas: 5, asteroides: 55, cargasMax: 4, tempoRecarga: 1.8, mult: 1},
  
  normal: {nome: 'Normal', ...fase(60, 1.0, 84), vidas: 3, asteroides: 90, cargasMax: 3, tempoRecarga: 2.5, mult: 2,},
  
  dificil: {nome: 'Difícil', ...fase(75, 1.4, 104), vidas: 2, asteroides: 100, cargasMax: 3, tempoRecarga: 3.2, mult: 3},
};


export const ORDEM_DIFICULDADES = ['facil', 'normal', 'dificil'];