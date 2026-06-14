import './styles/main.css';
import { initUI } from './ui/screens';
import { startGame } from './game/GameManager';
import { Legend } from './data/legends';
import { Difficulty } from './ui/screens';

function onStartGame(players: Legend[], difficulty: Difficulty): void {
  startGame(players, difficulty);
}

document.addEventListener('DOMContentLoaded', () => {
  initUI(onStartGame);
});
