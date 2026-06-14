import { Legend } from '../data/legends';

const PLAYER_EMOJIS: Record<string, string> = {
  messi: '\u26BD',
  cristiano: '\u26BD',
  maradona: '\u26BD',
  pele: '\u26BD',
  yashin: '\uD83E\uDDE4',
  zidane: '\u26BD',
  ronaldinho: '\u26BD',
  beckenbauer: '\uD83D\uDEE1\uFE0F',
  ronaldo9: '\u26BD',
  cruyff: '\u26BD',
  maldini: '\uD83D\uDEE1\uFE0F',
  buffon: '\uD83E\uDDE4',
};

export function createLegendCard(legend: Legend, onClick: () => void): HTMLElement {
  const card = document.createElement('div');
  card.className = 'legend-card';
  card.dataset.id = legend.id;

  const emoji = PLAYER_EMOJIS[legend.id] || '\u26BD';

  card.innerHTML = `
    <div class="card-inner">
      <span class="card-tier-badge">${legend.tier}</span>
      <div class="card-rating">${legend.rating}</div>
      <div class="card-position">${legend.position}</div>
      <div class="card-avatar">${emoji}</div>
      <div class="card-name">${legend.shortName}</div>
      <div class="card-nationality">${legend.nationality}</div>
      <div class="card-stats">
        <div class="card-stat"><span class="stat-value">${legend.stats.pac}</span><span class="stat-label">PAC</span></div>
        <div class="card-stat"><span class="stat-value">${legend.stats.sho}</span><span class="stat-label">SHO</span></div>
        <div class="card-stat"><span class="stat-value">${legend.stats.pas}</span><span class="stat-label">PAS</span></div>
        <div class="card-stat"><span class="stat-value">${legend.stats.dri}</span><span class="stat-label">DRI</span></div>
        <div class="card-stat"><span class="stat-value">${legend.stats.def}</span><span class="stat-label">DEF</span></div>
        <div class="card-stat"><span class="stat-value">${legend.stats.phy}</span><span class="stat-label">PHY</span></div>
      </div>
    </div>
  `;

  card.addEventListener('click', onClick);
  return card;
}

export function updateCardSelection(cardEl: HTMLElement, selected: boolean): void {
  cardEl.classList.toggle('selected', selected);
}
