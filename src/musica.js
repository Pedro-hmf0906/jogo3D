/** Gera a trilha sonora procedural com a Web Audio API. */

/** Converte uma nota MIDI em frequência, medida em Hz. */
const midiParaHz = (n) =>
  440 * 2 ** ((n - 69) / 12);


// Progressão de acordes: Am, F, C e G.
const PROGRESSAO = [
  [45, 48, 52, 57],
  [41, 45, 48, 53],
  [48, 52, 55, 60],
  [43, 47, 50, 55],
];

const PADRAO_ARPEJO = [0, 2, 1, 3, 2, 1, 3, 2];

const VOLUME = 0.22;

// Intervalo de antecedência do agendamento das notas.
const ANTECEDENCIA = 1.2;


/** Recupera a preferência de áudio salva no navegador. */
function lerMudo() {
  try {
    return localStorage.getItem('musicaMudo') === '1';
  } catch {
    return false;
  }
}


export class Musica {
  constructor(
    Contexto = globalThis.AudioContext ??
      globalThis.webkitAudioContext
  ) {
    this.Contexto = Contexto;
    this.ctx = null;

    this.bpm = 66;
    this.estado = 'menu';
    this.intensidade = 0.3;

    this.mudo = lerMudo();

    this.passo = 0;
    this.proxima = 0;
    this.timer = null;
  }


  // ---------- Inicialização ----------

  /** Inicia o áudio após uma interação do jogador. */
  iniciar() {
    // Permite jogar sem música quando a API não está disponível.
    if (!this.Contexto) return;

    if (!this.ctx) {
      this.criar();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    if (!this.timer) {
      this.proxima = this.ctx.currentTime + 0.1;

      this.timer = setInterval(
        () => this.agendar(),
        100
      );
    }
  }


  /** Configura os canais de áudio e seus efeitos. */
  criar() {
    const ctx = new this.Contexto();

    this.ctx = ctx;

    // Controle geral do volume.
    this.mestre = ctx.createGain();
    this.mestre.gain.value = 0;
    this.mestre.connect(ctx.destination);

    // Reverberação.
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.impulso(3.2);

    const volumeReverb = ctx.createGain();

    volumeReverb.gain.value = 0.55;

    this.reverb.connect(volumeReverb);
    volumeReverb.connect(this.mestre);

    // Canal dos acordes.
    this.padGain = ctx.createGain();
    this.padGain.gain.value = 0.5;

    this.padGain.connect(this.mestre);
    this.padGain.connect(this.reverb);

    // Canal do arpejo.
    this.arpGain = ctx.createGain();
    this.arpGain.gain.value = 0;

    this.arpGain.connect(this.mestre);
    this.arpGain.connect(this.reverb);

    this.modo(this.estado);
  }


  // ---------- Reverberação ----------

  /** Gera ruído com decaimento para simular a reverberação. */
  impulso(segundos) {
    const taxa = this.ctx.sampleRate;
    const n = Math.floor(taxa * segundos);

    const buffer = this.ctx.createBuffer(
      2,
      n,
      taxa
    );

    for (let canal = 0; canal < 2; canal++) {
      const dados = buffer.getChannelData(canal);

      for (let i = 0; i < n; i++) {
        dados[i] =
          (Math.random() * 2 - 1) *
          (1 - i / n) ** 2.5;
      }
    }

    return buffer;
  }


  // ---------- Agendamento das notas ----------

  /** Duração de uma colcheia em segundos. */
  get colcheia() {
    return 30 / this.bpm;
  }


  /** Agenda as próximas notas da trilha sonora. */
  agendar() {
    while (
      this.proxima <
      this.ctx.currentTime + ANTECEDENCIA
    ) {
      this.tocarPasso(
        this.passo,
        this.proxima
      );

      this.proxima += this.colcheia;
      this.passo += 1;
    }
  }


  /** Determina as notas executadas em cada passo musical. */
  tocarPasso(passo, t) {
    // Alterna o acorde a cada dois compassos.
    const acorde = PROGRESSAO[
      Math.floor(passo / 16) % PROGRESSAO.length
    ];

    if (passo % 16 === 0) {
      this.pad(
        acorde,
        t,
        16 * this.colcheia
      );
    }

    if (passo % 2 === 0) {
      const indice = PADRAO_ARPEJO[
        (passo / 2) % PADRAO_ARPEJO.length
      ];

      this.sino(
        midiParaHz(acorde[indice] + 24),
        t,
        0.55
      );

    } else if (this.intensidade > 0.6) {
      // Acrescenta notas ao arpejo durante a partida.
      this.sino(
        midiParaHz(
          acorde[(passo >> 1) % acorde.length] + 36
        ),
        t,
        0.22
      );
    }
  }


  // ---------- Síntese sonora ----------

  /**
   * Sintetiza acordes com ondas dente de serra
   * levemente desafinadas e filtradas.
   */
  pad(acorde, t, duracao) {
    const ctx = this.ctx;

    for (const nota of acorde) {
      for (const desafino of [-7, 7]) {
        const osc = ctx.createOscillator();

        osc.type = 'sawtooth';
        osc.frequency.value = midiParaHz(nota);
        osc.detune.value = desafino;

        const filtro = ctx.createBiquadFilter();

        filtro.type = 'lowpass';
        filtro.frequency.value = 650;

        const env = ctx.createGain();

        // Suaviza a entrada e a saída do acorde.
        env.gain.setValueAtTime(0, t);

        env.gain.linearRampToValueAtTime(
          0.09,
          t + 2
        );

        env.gain.setValueAtTime(
          0.09,
          t + duracao
        );

        env.gain.linearRampToValueAtTime(
          0,
          t + duracao + 1.5
        );

        osc.connect(filtro);
        filtro.connect(env);
        env.connect(this.padGain);

        osc.start(t);
        osc.stop(t + duracao + 1.6);
      }
    }
  }


  /** Sintetiza uma nota com ataque rápido e decaimento gradual. */
  sino(hz, t, volume, destino = this.arpGain) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();

    osc.type = 'triangle';
    osc.frequency.value = hz;

    const env = ctx.createGain();

    env.gain.setValueAtTime(0, t);

    env.gain.linearRampToValueAtTime(
      volume,
      t + 0.01
    );

    env.gain.exponentialRampToValueAtTime(
      0.0001,
      t + 1.5
    );

    osc.connect(env);
    env.connect(destino);

    osc.start(t);
    osc.stop(t + 1.6);
  }


  /** Executa uma sequência comemorativa após a vitória. */
  fanfarra() {
    const t0 = this.ctx.currentTime + 0.05;

    [72, 76, 79, 84, 88, 91].forEach((nota, i) => {
      this.sino(
        midiParaHz(nota),
        t0 + i * 0.14,
        0.5,
        this.mestre
      );
    });
  }


  // ---------- Controle da trilha sonora ----------

  /** Adapta o andamento e a intensidade ao estado do jogo. */
  modo(estado, bpm) {
    this.estado = estado;

    if (bpm) {
      this.bpm = bpm;

    } else if (estado === 'menu') {
      this.bpm = 66;
    }

    this.intensidade = {
      menu: 0.3,
      jogo: 1,
      derrota: 0,
      vitoria: 0.6,
    }[estado] ?? 0.3;

    if (!this.ctx) return;

    const agora = this.ctx.currentTime;

    this.arpGain.gain.setTargetAtTime(
      this.intensidade * 0.5,
      agora,
      0.6
    );

    const volume = this.mudo
      ? 0
      : VOLUME * (estado === 'derrota' ? 0.35 : 1);

    this.mestre.gain.setTargetAtTime(
      volume,
      agora,
      estado === 'derrota' ? 1.2 : 0.5
    );

    if (estado === 'vitoria' && !this.mudo) {
      this.fanfarra();
    }
  }


  /** Alterna o áudio e salva a preferência no navegador. */
  alternar() {
    this.mudo = !this.mudo;

    try {
      localStorage.setItem(
        'musicaMudo',
        this.mudo ? '1' : '0'
      );

    } catch {
      // Mantém a preferência apenas durante a sessão.
    }

    if (this.ctx) {
      this.mestre.gain.setTargetAtTime(
        this.mudo ? 0 : VOLUME,
        this.ctx.currentTime,
        0.2
      );
    }
  }


  /** Suspende ou retoma o áudio junto com a partida. */
  pausar(sim) {
    if (!this.ctx) return;

    if (sim) {
      this.ctx.suspend();

    } else {
      this.ctx.resume();
    }
  }
}