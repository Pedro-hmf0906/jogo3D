/** Gera o painel de informações da dificuldade selecionada. */
export function renderizarDificuldade(d) {
  const informacoes = [
    {
      icone: `
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7
                 10.9 4.6a5.5 5.5 0 0 0-7.8 7.8
                 L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>
      `,
      valor: d.vidas,
      label: 'Vidas',
    },

    {
      icone: `
        <circle cx="12" cy="14" r="8"/>
        <path d="M12 14V9 M9 2h6 M12 2v4 M18 6l2-2"/>
      `,
      valor: `${d.duracao}s`,
      label: 'Travessia',
    },

    {
      icone: `
        <path d="M4 19a9 9 0 1 1 16 0"/>
        <path d="m12 14 5-6"/>
        <circle cx="12" cy="14" r="1"/>
      `,
      valor: d.ritmo === 'rápido' ? 'Rápido' : 'Normal',
      label: 'Ritmo',
    },

    {
      icone: `
        <path d="m8 3 8 1 5 7-3 8-8 2-7-7 1-7z"/>
        <path d="m8 3 3 7-8 4 M11 10l10 1 M11 10l-1 11"/>
      `,
      valor: d.asteroides,
      label: 'Asteroides',
    },

    {
      icone: `
        <rect x="2" y="6" width="18" height="12" rx="2"/>
        <path d="M23 10v4 M12 8l-3 4h4l-3 4"/>
      `,
      valor: `${d.cargasMax} cargas`,
      label: `Recarga: ${String(d.tempoRecarga).replace('.', ',')}s`,
    },

    {
      icone: `
        <path d="m12 2 3.1 6.3 7 .9-5 4.9
                 1.2 6.9-6.3-3.3-6.3 3.3
                 1.2-6.9-5-4.9 7-.9z"/>
      `,
      valor: `×${d.mult}`,
      label: 'Pontuação',
    },
  ];

  // Reutiliza a mesma estrutura HTML para todas as informações.
  return informacoes.map((info) => `
    <div class="dif-item">

      <svg
        class="dif-icone"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        ${info.icone}
      </svg>

      <strong class="dif-valor">
        ${info.valor}
      </strong>

      <span class="dif-label">
        ${info.label}
      </span>

    </div>
  `).join('');
}