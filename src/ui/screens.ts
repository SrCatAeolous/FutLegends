import { LEGENDS, Legend } from '../data/legends';
import { createLegendCard, updateCardSelection } from './cards';

export type Screen = 'menu' | 'team-select' | 'game';
export type Difficulty = 'easy' | 'normal' | 'hard';

interface AppState {
  currentScreen: Screen;
  selectedPlayers: Legend[];
  difficulty: Difficulty;
  onStartGame: (players: Legend[], difficulty: Difficulty) => void;
}

const MAX_TEAM_SIZE = 3;

let state: AppState;

export function initUI(onStartGame: (players: Legend[], difficulty: Difficulty) => void): void {
  state = {
    currentScreen: 'menu',
    selectedPlayers: [],
    difficulty: 'normal',
    onStartGame,
  };

  const app = document.getElementById('app')!;
  app.innerHTML = '';

  app.appendChild(createMenuScreen());
  app.appendChild(createTeamSelectScreen());
  app.appendChild(createGameScreen());

  showScreen('menu');
}

function createMenuScreen(): HTMLElement {
  const screen = document.createElement('div');
  screen.className = 'screen menu-screen';
  screen.id = 'screen-menu';

  screen.innerHTML = `
    <div class="menu-logo">Fut Legends</div>
    <div class="gold-line"></div>
    <div class="menu-subtitle">Leyendas del F\u00FAtbol</div>
    <div class="menu-buttons">
      <button class="btn btn-primary" id="btn-quick-match">Partido R\u00E1pido</button>
      <button class="btn" id="btn-legends">Ver Leyendas</button>
    </div>
    <div class="difficulty-section">
      <div class="difficulty-label">Dificultad</div>
      <div class="difficulty-options">
        <button class="btn diff-btn" data-diff="easy">F\u00E1cil</button>
        <button class="btn diff-btn active" data-diff="normal">Normal</button>
        <button class="btn diff-btn" data-diff="hard">Dif\u00EDcil</button>
      </div>
    </div>
  `;

  screen.querySelector('#btn-quick-match')!.addEventListener('click', () => {
    showScreen('team-select');
  });

  screen.querySelector('#btn-legends')!.addEventListener('click', () => {
    showScreen('team-select');
  });

  screen.querySelectorAll('.diff-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      screen.querySelectorAll('.diff-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.difficulty = (btn as HTMLElement).dataset.diff as Difficulty;
    });
  });

  return screen;
}

function createTeamSelectScreen(): HTMLElement {
  const screen = document.createElement('div');
  screen.className = 'screen team-select-screen';
  screen.id = 'screen-team-select';

  const header = document.createElement('div');
  header.innerHTML = `
    <button class="back-btn" id="btn-back-menu">\u2190 Men\u00FA</button>
    <div class="team-select-header">Elige tu Equipo</div>
    <div class="team-select-sub">Selecciona ${MAX_TEAM_SIZE} leyendas para tu equipo</div>
  `;
  screen.appendChild(header);

  const grid = document.createElement('div');
  grid.className = 'cards-grid';
  grid.id = 'cards-grid';

  const cardElements: Map<string, HTMLElement> = new Map();

  LEGENDS.forEach((legend) => {
    const card = createLegendCard(legend, () => {
      togglePlayer(legend, cardElements);
    });
    cardElements.set(legend.id, card);
    grid.appendChild(card);
  });

  screen.appendChild(grid);

  const bar = document.createElement('div');
  bar.className = 'selected-team-bar';
  bar.id = 'selected-team-bar';
  bar.innerHTML = `
    <div class="selected-team-info">
      Equipo: <span id="team-count">0</span> / ${MAX_TEAM_SIZE}
    </div>
    <div class="selected-avatars" id="selected-avatars">
      ${Array(MAX_TEAM_SIZE).fill('<div class="selected-mini"></div>').join('')}
    </div>
    <button class="btn btn-primary" id="btn-start-match" style="padding:10px 20px;font-size:14px" disabled>
      \u00A1Jugar!
    </button>
  `;
  screen.appendChild(bar);

  screen.querySelector('#btn-back-menu')!.addEventListener('click', () => {
    showScreen('menu');
  });

  screen.querySelector('#btn-start-match')!.addEventListener('click', () => {
    if (state.selectedPlayers.length === MAX_TEAM_SIZE) {
      showScreen('game');
      state.onStartGame(state.selectedPlayers, state.difficulty);
    }
  });

  return screen;
}

function createGameScreen(): HTMLElement {
  const screen = document.createElement('div');
  screen.className = 'screen game-screen';
  screen.id = 'screen-game';

  screen.innerHTML = `
    <div id="game-container"></div>
    <div class="game-hud">
      <div class="hud-score">
        <span class="gold" id="hud-home">0</span> - <span id="hud-away">0</span>
      </div>
      <div class="hud-timer" id="hud-timer">00:00</div>
    </div>
    <div class="mobile-controls" id="mobile-controls">
      <div class="joystick-area" id="joystick">
        <div class="joystick-knob" id="joystick-knob"></div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:8px">
        <div class="sprint-btn" id="sprint-btn">SPRINT</div>
        <div class="kick-btn" id="kick-btn">KICK</div>
      </div>
    </div>
    <div class="result-overlay" id="result-overlay">
      <div class="result-title" id="result-title"></div>
      <div class="result-score" id="result-score"></div>
      <div class="result-buttons">
        <button class="btn" id="btn-rematch">Revancha</button>
        <button class="btn btn-primary" id="btn-back-select">Cambiar Equipo</button>
      </div>
    </div>
  `;

  return screen;
}

function togglePlayer(legend: Legend, cardElements: Map<string, HTMLElement>): void {
  const idx = state.selectedPlayers.findIndex((p) => p.id === legend.id);
  if (idx >= 0) {
    state.selectedPlayers.splice(idx, 1);
    updateCardSelection(cardElements.get(legend.id)!, false);
  } else if (state.selectedPlayers.length < MAX_TEAM_SIZE) {
    state.selectedPlayers.push(legend);
    updateCardSelection(cardElements.get(legend.id)!, true);
  }
  updateTeamBar();
}

function updateTeamBar(): void {
  const countEl = document.getElementById('team-count')!;
  const avatarsEl = document.getElementById('selected-avatars')!;
  const startBtn = document.getElementById('btn-start-match') as HTMLButtonElement;

  countEl.textContent = String(state.selectedPlayers.length);
  startBtn.disabled = state.selectedPlayers.length !== MAX_TEAM_SIZE;

  const minis = avatarsEl.querySelectorAll('.selected-mini');
  minis.forEach((mini, i) => {
    if (i < state.selectedPlayers.length) {
      mini.classList.add('filled');
      mini.textContent = state.selectedPlayers[i].shortName.charAt(0);
    } else {
      mini.classList.remove('filled');
      mini.textContent = '';
    }
  });
}

export function showScreen(screen: Screen): void {
  state.currentScreen = screen;
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  document.getElementById(`screen-${screen}`)?.classList.add('active');
}

export function updateHUD(homeScore: number, awayScore: number, timeSeconds: number): void {
  const homeEl = document.getElementById('hud-home');
  const awayEl = document.getElementById('hud-away');
  const timerEl = document.getElementById('hud-timer');
  if (homeEl) homeEl.textContent = String(homeScore);
  if (awayEl) awayEl.textContent = String(awayScore);
  if (timerEl) {
    const min = Math.floor(timeSeconds / 60);
    const sec = Math.floor(timeSeconds % 60);
    timerEl.textContent = `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }
}

export function showResult(homeScore: number, awayScore: number): void {
  const overlay = document.getElementById('result-overlay')!;
  const titleEl = document.getElementById('result-title')!;
  const scoreEl = document.getElementById('result-score')!;

  scoreEl.textContent = `${homeScore} - ${awayScore}`;

  if (homeScore > awayScore) {
    titleEl.textContent = '\u00A1Victoria!';
    titleEl.className = 'result-title win';
  } else if (homeScore < awayScore) {
    titleEl.textContent = 'Derrota';
    titleEl.className = 'result-title lose';
  } else {
    titleEl.textContent = 'Empate';
    titleEl.className = 'result-title draw';
  }

  overlay.classList.add('active');
}

export function hideResult(): void {
  document.getElementById('result-overlay')?.classList.remove('active');
}
