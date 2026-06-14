import Phaser from 'phaser';
import { Legend } from '../../data/legends';
import { LEGENDS } from '../../data/legends';
import { Ball } from '../objects/Ball';
import { PlayerSprite } from '../objects/Player';
import { FIELD, GOAL, BALL_CONFIG, PLAYER_CONFIG, MATCH, COLORS } from '../config';
import { updateHUD, showResult, hideResult, showScreen } from '../../ui/screens';
import { Difficulty } from '../../ui/screens';

interface MatchData {
  players: Legend[];
  difficulty: Difficulty;
}

interface JoystickState {
  active: boolean;
  dx: number;
  dy: number;
}

export class MatchScene extends Phaser.Scene {
  private ball!: Ball;
  private homePlayers: PlayerSprite[] = [];
  private awayPlayers: PlayerSprite[] = [];
  private allPlayers: PlayerSprite[] = [];
  private controlledPlayer!: PlayerSprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private kickKey!: Phaser.Input.Keyboard.Key;
  private sprintKey!: Phaser.Input.Keyboard.Key;
  private homeScore = 0;
  private awayScore = 0;
  private matchTime = 0;
  private matchActive = false;
  private goalPause = false;
  private selectedLegends: Legend[] = [];
  private difficulty: Difficulty = 'normal';
  private joystick: JoystickState = { active: false, dx: 0, dy: 0 };
  private mobileKick = false;
  private mobileSprint = false;
  private fieldGraphics!: Phaser.GameObjects.Graphics;

  constructor() {
    super({ key: 'MatchScene' });
  }

  init(data: MatchData): void {
    this.selectedLegends = data.players;
    this.difficulty = data.difficulty;
    this.homeScore = 0;
    this.awayScore = 0;
    this.matchTime = 0;
    this.matchActive = false;
    this.goalPause = false;
    this.homePlayers = [];
    this.awayPlayers = [];
    this.allPlayers = [];
  }

  create(): void {
    this.physics.world.setBounds(
      FIELD.PADDING,
      FIELD.PADDING,
      FIELD.WIDTH - FIELD.PADDING * 2,
      FIELD.HEIGHT - FIELD.PADDING * 2
    );

    this.drawField();
    this.createGoalZones();

    this.ball = new Ball(this);

    this.spawnPlayers();

    this.controlledPlayer = this.homePlayers[0];

    this.allPlayers.forEach((p) => {
      this.physics.add.collider(p.body, this.ball.body);
      this.allPlayers.forEach((p2) => {
        if (p !== p2) {
          this.physics.add.collider(p.body, p2.body);
        }
      });
    });

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.kickKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.sprintKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
    }

    this.setupMobileControls();
    this.setupResultButtons();

    hideResult();
    this.matchActive = true;
    updateHUD(0, 0, 0);
  }

  private drawField(): void {
    this.fieldGraphics = this.add.graphics();
    const g = this.fieldGraphics;
    g.setDepth(0);

    g.fillStyle(FIELD.GRASS_COLOR, 1);
    g.fillRect(0, 0, FIELD.WIDTH, FIELD.HEIGHT);

    const stripeW = (FIELD.WIDTH - FIELD.PADDING * 2) / 10;
    for (let i = 0; i < 10; i++) {
      if (i % 2 === 0) {
        g.fillStyle(FIELD.GRASS_DARK, 0.3);
        g.fillRect(FIELD.PADDING + i * stripeW, FIELD.PADDING, stripeW, FIELD.HEIGHT - FIELD.PADDING * 2);
      }
    }

    const lw = 2;
    g.lineStyle(lw, FIELD.LINE_COLOR, 0.8);
    g.strokeRect(FIELD.PADDING, FIELD.PADDING, FIELD.WIDTH - FIELD.PADDING * 2, FIELD.HEIGHT - FIELD.PADDING * 2);

    g.beginPath();
    g.moveTo(FIELD.WIDTH / 2, FIELD.PADDING);
    g.lineTo(FIELD.WIDTH / 2, FIELD.HEIGHT - FIELD.PADDING);
    g.strokePath();

    g.strokeCircle(FIELD.WIDTH / 2, FIELD.HEIGHT / 2, 50);

    g.fillStyle(FIELD.LINE_COLOR, 0.8);
    g.fillCircle(FIELD.WIDTH / 2, FIELD.HEIGHT / 2, 4);

    const penaltyW = 100;
    const penaltyH = 200;
    const cy = FIELD.HEIGHT / 2;
    g.strokeRect(FIELD.PADDING, cy - penaltyH / 2, penaltyW, penaltyH);
    g.strokeRect(FIELD.WIDTH - FIELD.PADDING - penaltyW, cy - penaltyH / 2, penaltyW, penaltyH);

    const smallW = 40;
    const smallH = 100;
    g.strokeRect(FIELD.PADDING, cy - smallH / 2, smallW, smallH);
    g.strokeRect(FIELD.WIDTH - FIELD.PADDING - smallW, cy - smallH / 2, smallW, smallH);

    g.lineStyle(3, FIELD.BORDER_COLOR, 1);
    g.strokeRect(0, 0, FIELD.WIDTH, FIELD.HEIGHT);

    this.drawGoalNets(g);
  }

  private drawGoalNets(g: Phaser.GameObjects.Graphics): void {
    const cy = FIELD.HEIGHT / 2;

    g.fillStyle(GOAL.COLOR, 0.9);
    g.fillRect(FIELD.PADDING - GOAL.WIDTH, cy - GOAL.HEIGHT / 2, GOAL.WIDTH, GOAL.HEIGHT);
    g.fillRect(FIELD.WIDTH - FIELD.PADDING, cy - GOAL.HEIGHT / 2, GOAL.WIDTH, GOAL.HEIGHT);

    g.lineStyle(1, GOAL.NET_COLOR, 0.4);
    for (let i = 0; i < GOAL.HEIGHT; i += 8) {
      g.beginPath();
      g.moveTo(FIELD.PADDING - GOAL.WIDTH, cy - GOAL.HEIGHT / 2 + i);
      g.lineTo(FIELD.PADDING, cy - GOAL.HEIGHT / 2 + i);
      g.strokePath();

      g.beginPath();
      g.moveTo(FIELD.WIDTH - FIELD.PADDING, cy - GOAL.HEIGHT / 2 + i);
      g.lineTo(FIELD.WIDTH - FIELD.PADDING + GOAL.WIDTH, cy - GOAL.HEIGHT / 2 + i);
      g.strokePath();
    }
  }

  private createGoalZones(): void {
    const cy = FIELD.HEIGHT / 2;

    const leftGoal = this.add.zone(FIELD.PADDING - GOAL.WIDTH / 2, cy, GOAL.WIDTH, GOAL.HEIGHT);
    this.physics.add.existing(leftGoal, true);

    const rightGoal = this.add.zone(FIELD.WIDTH - FIELD.PADDING + GOAL.WIDTH / 2, cy, GOAL.WIDTH, GOAL.HEIGHT);
    this.physics.add.existing(rightGoal, true);

    this.physics.add.overlap(this.ball?.body || leftGoal, leftGoal, () => {
      if (!this.goalPause && this.matchActive) this.onGoal('away');
    });

    this.physics.add.overlap(this.ball?.body || rightGoal, rightGoal, () => {
      if (!this.goalPause && this.matchActive) this.onGoal('home');
    });
  }

  private spawnPlayers(): void {
    const cy = FIELD.HEIGHT / 2;
    const homePositions = [
      { x: FIELD.PADDING + 60, y: cy },
      { x: FIELD.WIDTH * 0.3, y: cy - 80 },
      { x: FIELD.WIDTH * 0.3, y: cy + 80 },
    ];

    this.selectedLegends.forEach((legend, i) => {
      const pos = homePositions[i];
      const player = new PlayerSprite(this, pos.x, pos.y, legend, true);
      this.homePlayers.push(player);
      this.allPlayers.push(player);
    });

    const awayLegends = this.pickAwayTeam();
    const awayPositions = [
      { x: FIELD.WIDTH - FIELD.PADDING - 60, y: cy },
      { x: FIELD.WIDTH * 0.7, y: cy - 80 },
      { x: FIELD.WIDTH * 0.7, y: cy + 80 },
    ];

    awayLegends.forEach((legend, i) => {
      const pos = awayPositions[i];
      const player = new PlayerSprite(this, pos.x, pos.y, legend, false);
      this.awayPlayers.push(player);
      this.allPlayers.push(player);
    });
  }

  private pickAwayTeam(): Legend[] {
    const selectedIds = new Set(this.selectedLegends.map((l) => l.id));
    const available = LEGENDS.filter((l) => !selectedIds.has(l.id) && l.position !== 'GK');
    const shuffled = [...available].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 3);
  }

  update(_time: number, delta: number): void {
    if (!this.matchActive) return;

    this.matchTime += delta / 1000;
    updateHUD(this.homeScore, this.awayScore, this.matchTime);

    if (this.matchTime >= MATCH.DURATION) {
      this.endMatch();
      return;
    }

    this.handleInput();
    this.updateAI(delta);
    this.autoSwitchPlayer();

    this.ball.update();
    this.allPlayers.forEach((p) => p.update());

    this.checkGoalOverlap();
  }

  private handleInput(): void {
    if (!this.controlledPlayer) return;

    let dx = 0;
    let dy = 0;

    if (this.joystick.active) {
      dx = this.joystick.dx;
      dy = this.joystick.dy;
    } else if (this.cursors) {
      if (this.cursors.left.isDown) dx = -1;
      if (this.cursors.right.isDown) dx = 1;
      if (this.cursors.up.isDown) dy = -1;
      if (this.cursors.down.isDown) dy = 1;
    }

    const isSprinting = this.mobileSprint || (this.sprintKey && this.sprintKey.isDown);
    const speed = this.controlledPlayer.getSpeed() * (isSprinting ? PLAYER_CONFIG.SPRINT_MULTIPLIER : 1);

    if (dx !== 0 || dy !== 0) {
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      this.controlledPlayer.body.setVelocity(
        (dx / len) * speed,
        (dy / len) * speed
      );
    } else {
      this.controlledPlayer.body.setVelocity(0, 0);
    }

    const shouldKick = this.mobileKick || (this.kickKey && Phaser.Input.Keyboard.JustDown(this.kickKey));
    if (shouldKick) {
      this.tryKick(this.controlledPlayer);
      this.mobileKick = false;
    }
  }

  private tryKick(player: PlayerSprite): void {
    const dist = player.distanceTo(this.ball.body.x, this.ball.body.y);
    if (dist <= PLAYER_CONFIG.KICK_RANGE + PLAYER_CONFIG.RADIUS + BALL_CONFIG.RADIUS) {
      const dirX = this.ball.body.x - player.body.x;
      const dirY = this.ball.body.y - player.body.y;
      const kickPower = BALL_CONFIG.KICK_FORCE * (0.7 + (player.legend.stats.sho / 100) * 0.6);
      this.ball.kick(dirX, dirY, kickPower);
    }
  }

  private updateAI(delta: number): void {
    const diffMultiplier = this.difficulty === 'easy' ? 0.6 : this.difficulty === 'hard' ? 1.2 : 0.85;
    const ballX = this.ball.body.x;
    const ballY = this.ball.body.y;
    const cy = FIELD.HEIGHT / 2;

    this.awayPlayers.forEach((player, idx) => {
      const speed = player.getSpeed() * diffMultiplier;
      const distToBall = player.distanceTo(ballX, ballY);

      if (idx === 0) {
        if (ballX > FIELD.WIDTH * 0.5) {
          player.moveTo(ballX + 20, ballY, speed);
          if (distToBall < PLAYER_CONFIG.KICK_RANGE + PLAYER_CONFIG.RADIUS + BALL_CONFIG.RADIUS + 10) {
            const targetX = FIELD.PADDING + 50;
            const targetY = cy + (Math.random() - 0.5) * GOAL.HEIGHT;
            this.ball.kick(targetX - ballX, targetY - ballY, BALL_CONFIG.KICK_FORCE * diffMultiplier);
          }
        } else {
          player.moveTo(ballX + 15, ballY, speed);
          if (distToBall < PLAYER_CONFIG.KICK_RANGE + PLAYER_CONFIG.RADIUS + BALL_CONFIG.RADIUS + 5) {
            this.ball.kick(-(FIELD.WIDTH * 0.4), (Math.random() - 0.5) * 100, BALL_CONFIG.KICK_FORCE * diffMultiplier);
          }
        }
      } else if (idx === 1) {
        const defX = FIELD.WIDTH * 0.65;
        const defY = ballY > cy ? cy - 60 : cy + 60;
        if (ballX > FIELD.WIDTH * 0.55) {
          player.moveTo(ballX, ballY, speed * 0.9);
          if (distToBall < PLAYER_CONFIG.KICK_RANGE + PLAYER_CONFIG.RADIUS + BALL_CONFIG.RADIUS + 5) {
            this.ball.kick(-200, (Math.random() - 0.5) * 150, BALL_CONFIG.KICK_FORCE * 0.7 * diffMultiplier);
          }
        } else {
          player.moveTo(defX, defY, speed * 0.7);
        }
      } else {
        const atkX = FIELD.WIDTH * 0.35;
        const atkY = cy + (idx === 2 ? -70 : 70);
        if (ballX < FIELD.WIDTH * 0.45 && distToBall < 180) {
          player.moveTo(ballX, ballY, speed);
          if (distToBall < PLAYER_CONFIG.KICK_RANGE + PLAYER_CONFIG.RADIUS + BALL_CONFIG.RADIUS + 5) {
            const goalX = FIELD.PADDING;
            const goalY = cy + (Math.random() - 0.5) * GOAL.HEIGHT * 0.6;
            this.ball.kick(goalX - ballX, goalY - ballY, BALL_CONFIG.KICK_FORCE * diffMultiplier);
          }
        } else {
          player.moveTo(atkX, atkY, speed * 0.6);
        }
      }
    });

    this.homePlayers.forEach((player, idx) => {
      if (player === this.controlledPlayer) return;

      const teamSpeed = player.getSpeed() * 0.75;
      const distToBall = player.distanceTo(ballX, ballY);

      if (idx === 0) {
        const defX = FIELD.WIDTH * 0.2;
        const defY = Phaser.Math.Clamp(ballY, cy - 80, cy + 80);
        player.moveTo(defX, defY, teamSpeed);
      } else {
        const supportX = Phaser.Math.Clamp(ballX - 80, FIELD.PADDING + 40, FIELD.WIDTH * 0.5);
        const supportY = idx === 1 ? ballY - 60 : ballY + 60;
        player.moveTo(supportX, Phaser.Math.Clamp(supportY, FIELD.PADDING + 20, FIELD.HEIGHT - FIELD.PADDING - 20), teamSpeed);
      }

      if (distToBall < PLAYER_CONFIG.KICK_RANGE + PLAYER_CONFIG.RADIUS + BALL_CONFIG.RADIUS) {
        const goalX = FIELD.WIDTH - FIELD.PADDING;
        const goalY = cy + (Math.random() - 0.5) * GOAL.HEIGHT * 0.6;
        this.ball.kick(goalX - ballX, goalY - ballY, BALL_CONFIG.KICK_FORCE * 0.6);
      }
    });
  }

  private autoSwitchPlayer(): void {
    let closest = this.controlledPlayer;
    let minDist = closest.distanceTo(this.ball.body.x, this.ball.body.y);

    for (const p of this.homePlayers) {
      const d = p.distanceTo(this.ball.body.x, this.ball.body.y);
      if (d < minDist) {
        minDist = d;
        closest = p;
      }
    }

    if (closest !== this.controlledPlayer && minDist < 100) {
      this.controlledPlayer = closest;
    }
  }

  private checkGoalOverlap(): void {
    const bx = this.ball.body.x;
    const by = this.ball.body.y;
    const cy = FIELD.HEIGHT / 2;
    const goalTop = cy - GOAL.HEIGHT / 2;
    const goalBottom = cy + GOAL.HEIGHT / 2;

    if (bx <= FIELD.PADDING && by >= goalTop && by <= goalBottom) {
      if (!this.goalPause && this.matchActive) this.onGoal('away');
    } else if (bx >= FIELD.WIDTH - FIELD.PADDING && by >= goalTop && by <= goalBottom) {
      if (!this.goalPause && this.matchActive) this.onGoal('home');
    }
  }

  private onGoal(scorer: 'home' | 'away'): void {
    if (this.goalPause) return;
    this.goalPause = true;

    if (scorer === 'home') {
      this.homeScore++;
    } else {
      this.awayScore++;
    }

    updateHUD(this.homeScore, this.awayScore, this.matchTime);

    this.showGoalText(scorer);

    this.time.delayedCall(MATCH.GOAL_PAUSE, () => {
      this.resetPositions();
      this.goalPause = false;
    });
  }

  private showGoalText(scorer: 'home' | 'away'): void {
    const text = this.add.text(FIELD.WIDTH / 2, FIELD.HEIGHT / 2, '\u00A1GOL!', {
      fontFamily: 'Oswald',
      fontSize: '64px',
      fontStyle: 'bold',
      color: scorer === 'home' ? '#FFD700' : '#4A90D9',
      stroke: '#000000',
      strokeThickness: 6,
    });
    text.setOrigin(0.5, 0.5);
    text.setDepth(20);

    this.tweens.add({
      targets: text,
      scaleX: 1.5,
      scaleY: 1.5,
      alpha: 0,
      duration: MATCH.GOAL_PAUSE,
      ease: 'Power2',
      onComplete: () => text.destroy(),
    });
  }

  private resetPositions(): void {
    this.ball.reset();

    const cy = FIELD.HEIGHT / 2;
    const homePositions = [
      { x: FIELD.PADDING + 60, y: cy },
      { x: FIELD.WIDTH * 0.3, y: cy - 80 },
      { x: FIELD.WIDTH * 0.3, y: cy + 80 },
    ];
    const awayPositions = [
      { x: FIELD.WIDTH - FIELD.PADDING - 60, y: cy },
      { x: FIELD.WIDTH * 0.7, y: cy - 80 },
      { x: FIELD.WIDTH * 0.7, y: cy + 80 },
    ];

    this.homePlayers.forEach((p, i) => {
      p.body.setPosition(homePositions[i].x, homePositions[i].y);
      p.body.setVelocity(0, 0);
    });

    this.awayPlayers.forEach((p, i) => {
      p.body.setPosition(awayPositions[i].x, awayPositions[i].y);
      p.body.setVelocity(0, 0);
    });
  }

  private endMatch(): void {
    this.matchActive = false;
    showResult(this.homeScore, this.awayScore);
  }

  private setupMobileControls(): void {
    const joystickEl = document.getElementById('joystick');
    const knobEl = document.getElementById('joystick-knob');
    const kickBtn = document.getElementById('kick-btn');
    const sprintBtn = document.getElementById('sprint-btn');

    if (!joystickEl || !knobEl) return;

    const maxDist = 38;
    let originX = 0;
    let originY = 0;

    const handleJoystickStart = (e: TouchEvent) => {
      e.preventDefault();
      const touch = e.touches[0];
      const rect = joystickEl.getBoundingClientRect();
      originX = rect.left + rect.width / 2;
      originY = rect.top + rect.height / 2;
      this.joystick.active = true;
    };

    const handleJoystickMove = (e: TouchEvent) => {
      e.preventDefault();
      if (!this.joystick.active) return;
      const touch = e.touches[0];
      let dx = touch.clientX - originX;
      let dy = touch.clientY - originY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > maxDist) {
        dx = (dx / dist) * maxDist;
        dy = (dy / dist) * maxDist;
      }

      knobEl.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      this.joystick.dx = dx / maxDist;
      this.joystick.dy = dy / maxDist;
    };

    const handleJoystickEnd = () => {
      this.joystick.active = false;
      this.joystick.dx = 0;
      this.joystick.dy = 0;
      knobEl.style.transform = 'translate(-50%, -50%)';
    };

    joystickEl.addEventListener('touchstart', handleJoystickStart, { passive: false });
    joystickEl.addEventListener('touchmove', handleJoystickMove, { passive: false });
    joystickEl.addEventListener('touchend', handleJoystickEnd);
    joystickEl.addEventListener('touchcancel', handleJoystickEnd);

    kickBtn?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.mobileKick = true;
    });

    sprintBtn?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.mobileSprint = true;
    });
    sprintBtn?.addEventListener('touchend', () => {
      this.mobileSprint = false;
    });
    sprintBtn?.addEventListener('touchcancel', () => {
      this.mobileSprint = false;
    });
  }

  private setupResultButtons(): void {
    document.getElementById('btn-rematch')?.addEventListener('click', () => {
      hideResult();
      this.scene.restart({
        players: this.selectedLegends,
        difficulty: this.difficulty,
      });
    });

    document.getElementById('btn-back-select')?.addEventListener('click', () => {
      hideResult();
      this.scene.stop();
      showScreen('team-select');
    });
  }

  shutdown(): void {
    this.allPlayers.forEach((p) => p.destroy());
    this.homePlayers = [];
    this.awayPlayers = [];
    this.allPlayers = [];
  }
}
