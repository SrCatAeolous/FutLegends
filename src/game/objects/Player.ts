import Phaser from 'phaser';
import { Legend } from '../../data/legends';
import { PLAYER_CONFIG, FIELD, COLORS } from '../config';

export class PlayerSprite {
  body: Phaser.Physics.Arcade.Sprite;
  graphics: Phaser.GameObjects.Graphics;
  nameLabel: Phaser.GameObjects.Text;
  legend: Legend;
  isHome: boolean;
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene, x: number, y: number, legend: Legend, isHome: boolean) {
    this.scene = scene;
    this.legend = legend;
    this.isHome = isHome;

    this.graphics = scene.add.graphics();
    this.drawPlayer(x, y);

    this.body = scene.physics.add.sprite(x, y, '__DEFAULT');
    this.body.setVisible(false);
    this.body.setCircle(PLAYER_CONFIG.RADIUS);
    this.body.setOffset(-PLAYER_CONFIG.RADIUS, -PLAYER_CONFIG.RADIUS);
    this.body.setCollideWorldBounds(true);
    this.body.setDamping(true);
    this.body.setDrag(0.9);
    this.body.setDepth(4);
    this.body.setMaxVelocity(this.getSpeed() * PLAYER_CONFIG.SPRINT_MULTIPLIER);

    this.nameLabel = scene.add.text(x, y + PLAYER_CONFIG.RADIUS + 6, legend.shortName, {
      fontFamily: 'Oswald',
      fontSize: '10px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 2,
      align: 'center',
    });
    this.nameLabel.setOrigin(0.5, 0);
    this.nameLabel.setDepth(6);
  }

  private drawPlayer(x: number, y: number): void {
    this.graphics.clear();
    this.graphics.setDepth(4);

    const fillColor = this.isHome ? COLORS.HOME : COLORS.AWAY;
    const outlineColor = this.isHome ? COLORS.HOME_OUTLINE : COLORS.AWAY_OUTLINE;

    this.graphics.fillStyle(fillColor, 1);
    this.graphics.fillCircle(x, y, PLAYER_CONFIG.RADIUS);

    this.graphics.lineStyle(PLAYER_CONFIG.BORDER_WIDTH, outlineColor, 1);
    this.graphics.strokeCircle(x, y, PLAYER_CONFIG.RADIUS);

    const initial = this.legend.shortName.charAt(0);
    const text = this.scene.add.text(x, y, initial, {
      fontFamily: 'Oswald',
      fontSize: '14px',
      fontStyle: 'bold',
      color: this.isHome ? '#0A0A0F' : '#FFFFFF',
    });
    text.setOrigin(0.5, 0.5);
    text.setDepth(4);

    if (this._initialText) this._initialText.destroy();
    this._initialText = text;
  }

  private _initialText?: Phaser.GameObjects.Text;

  getSpeed(): number {
    return PLAYER_CONFIG.SPEED * (0.8 + (this.legend.stats.pac / 100) * 0.4);
  }

  update(): void {
    this.drawPlayer(this.body.x, this.body.y);
    this.nameLabel.setPosition(this.body.x, this.body.y + PLAYER_CONFIG.RADIUS + 6);
  }

  moveTo(x: number, y: number, speed?: number): void {
    const dx = x - this.body.x;
    const dy = y - this.body.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 4) {
      this.body.setVelocity(0, 0);
      return;
    }

    const s = speed ?? this.getSpeed();
    this.body.setVelocity((dx / dist) * s, (dy / dist) * s);
  }

  distanceTo(x: number, y: number): number {
    const dx = x - this.body.x;
    const dy = y - this.body.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  destroy(): void {
    this.body.destroy();
    this.graphics.destroy();
    this.nameLabel.destroy();
    this._initialText?.destroy();
  }
}
