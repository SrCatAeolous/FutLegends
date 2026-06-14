import Phaser from 'phaser';
import { BALL_CONFIG, FIELD } from '../config';

export class Ball {
  body: Phaser.Physics.Arcade.Sprite;
  graphics: Phaser.GameObjects.Graphics;
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    this.graphics = scene.add.graphics();
    this.drawBall(FIELD.WIDTH / 2, FIELD.HEIGHT / 2);

    this.body = scene.physics.add.sprite(FIELD.WIDTH / 2, FIELD.HEIGHT / 2, '__DEFAULT');
    this.body.setVisible(false);
    this.body.setCircle(BALL_CONFIG.RADIUS);
    this.body.setOffset(-BALL_CONFIG.RADIUS, -BALL_CONFIG.RADIUS);
    this.body.setBounce(0.7, 0.7);
    this.body.setCollideWorldBounds(true);
    this.body.setDamping(true);
    this.body.setDrag(BALL_CONFIG.FRICTION);
    this.body.setMaxVelocity(BALL_CONFIG.MAX_SPEED);
    this.body.setDepth(5);
  }

  private drawBall(x: number, y: number): void {
    this.graphics.clear();
    this.graphics.setDepth(5);

    this.graphics.fillStyle(0xffffff, 1);
    this.graphics.fillCircle(x, y, BALL_CONFIG.RADIUS);

    this.graphics.lineStyle(1.5, 0x333333, 0.6);
    this.graphics.strokeCircle(x, y, BALL_CONFIG.RADIUS);

    this.graphics.fillStyle(0x333333, 0.15);
    const pentagons = [
      { angle: 0, dist: 3 },
      { angle: Math.PI * 0.6, dist: 4 },
      { angle: Math.PI * 1.2, dist: 3 },
      { angle: Math.PI * 1.8, dist: 4 },
    ];
    for (const p of pentagons) {
      const px = x + Math.cos(p.angle) * p.dist;
      const py = y + Math.sin(p.angle) * p.dist;
      this.graphics.fillCircle(px, py, 2);
    }
  }

  update(): void {
    const vel = this.body.body?.velocity;
    if (vel) {
      if (Math.abs(vel.x) < 2) vel.x = 0;
      if (Math.abs(vel.y) < 2) vel.y = 0;
    }
    this.drawBall(this.body.x, this.body.y);
  }

  reset(): void {
    this.body.setPosition(FIELD.WIDTH / 2, FIELD.HEIGHT / 2);
    this.body.setVelocity(0, 0);
  }

  kick(dirX: number, dirY: number, force: number): void {
    const len = Math.sqrt(dirX * dirX + dirY * dirY) || 1;
    this.body.setVelocity(
      (dirX / len) * force,
      (dirY / len) * force
    );
  }
}
