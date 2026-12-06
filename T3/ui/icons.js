// Ícones SVG em linha (sem arquivos externos, herdam a cor do texto via currentColor).
// fill: true = preenchido; false = só contorno.
const ICONS = {
  heart: { fill: true, body: '<path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.9 4.5 6.6 4.5c2 0 3.5 1.1 5.4 3 1.9-1.9 3.4-3 5.4-3 3.7 0 5.7 3.9 4.2 7.3C19.5 16.4 12 21 12 21z"/>' },
  shield: { fill: true, body: '<path d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5l8-3z"/>' },
  key: {
    fill: true,
    body: '<circle cx="7" cy="12" r="4.4"/><rect x="10" y="10.9" width="12" height="2.4" rx="1"/>' +
      '<rect x="18" y="13" width="2.2" height="3.4"/><rect x="14" y="13" width="2.2" height="2.6"/>' +
      '<circle cx="7" cy="12" r="1.5" fill="#000" fill-opacity="0.55"/>'
  },
  music: {
    fill: true,
    body: '<path d="M9 17V5l11-2v12" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="6.5" cy="17.5" r="3"/><circle cx="17.5" cy="15.5" r="3"/>'
  },
  musicOff: {
    fill: true,
    body: '<path d="M9 17V5l11-2v12" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="6.5" cy="17.5" r="3"/><circle cx="17.5" cy="15.5" r="3"/>' +
      '<path d="M3 3l18 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'
  },
  volume: {
    fill: true,
    body: '<path d="M3 9.5h4l5-4v13l-5-4H3z"/><path d="M15.5 8.5a5 5 0 010 7M18 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  },
  volumeOff: {
    fill: true,
    body: '<path d="M3 9.5h4l5-4v13l-5-4H3z"/><path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'
  },
  star: { fill: true, body: '<path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.1 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8L12 2z"/>' },
  sun: {
    fill: false,
    body: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.9 1.9M16.8 16.8l1.9 1.9M18.7 5.3l-1.9 1.9M7.2 16.8l-1.9 1.9"/>'
  },
  moon: { fill: true, body: '<path d="M20.5 14.5A8.5 8.5 0 119.5 3.5a7 7 0 0011 11z"/>' },
  portal: {
    fill: false,
    body: '<ellipse cx="12" cy="12" rx="9" ry="9"/><ellipse cx="12" cy="12" rx="5.6" ry="5.6"/><ellipse cx="12" cy="12" rx="2.2" ry="2.2"/>'
  },
  check: { fill: false, body: '<path d="M4.5 12.8l5 5L19.5 7"/>' },
  warning: {
    fill: true,
    body: '<path d="M12 2.8l10 17.4H2L12 2.8z"/><path d="M12 9.5v5M12 17.2v.1" stroke="#000" stroke-opacity="0.65" stroke-width="2" stroke-linecap="round"/>'
  },
  info: {
    fill: false,
    body: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.5v.1"/>'
  },
  skull: {
    fill: true,
    body: '<path d="M12 2.5c-4.7 0-8 3.2-8 7.6 0 2.6 1.2 4.4 3 5.5V19h3v-2h4v2h3v-3.4c1.8-1.1 3-2.9 3-5.5 0-4.4-3.3-7.6-8-7.6z"/>' +
      '<circle cx="8.8" cy="10.8" r="1.9" fill="#000" fill-opacity="0.7"/><circle cx="15.2" cy="10.8" r="1.9" fill="#000" fill-opacity="0.7"/>'
  },
  crosshair: { fill: false, body: '<circle cx="12" cy="12" r="6"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>' }
};

// Retorna o HTML do ícone. color: qualquer cor CSS (padrão: a cor do texto).
export function icon(name, { size = 18, color = "currentColor" } = {}) {
  const definition = ICONS[name] ?? ICONS.info;
  const paint = definition.fill
    ? `fill="${color}"`
    : `fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
  return `<svg class="ui-icon" viewBox="0 0 24 24" width="${size}" height="${size}" ${paint} aria-hidden="true">${definition.body}</svg>`;
}
