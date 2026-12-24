import * as Phaser from "phaser";
import { AMBER, CYAN } from "@/presentation/RiftArt";

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  duration: number;
  color: number;
  width: number;
}

export class RiftEffects {
  private readonly light: Phaser.GameObjects.Graphics;
  private readonly skyMarks: Phaser.GameObjects.Graphics;
  private readonly eclipse: Phaser.GameObjects.Image;
  private readonly sparks: Spark[] = [];

  constructor(private readonly scene: Phaser.Scene) {
    scene.add.image(512, 384, "rift-sky").setDepth(-30);
    this.eclipse = scene.add.image(749, 329, "rift-eclipse").setDepth(-29);
    this.skyMarks = scene.add.graphics().setDepth(-28);
    this.light = scene.add.graphics().setDepth(12).setBlendMode(Phaser.BlendModes.ADD);
  }

  burst(
    x: number,
    y: number,
    color: number,
    count: number,
    speed: number,
    direction?: number
  ): void {
    for (let i = 0; i < count && this.sparks.length < 290; i++) {
      const angle =
        direction === undefined
          ? Math.random() * Math.PI * 2
          : direction + (Math.random() - 0.5) * 0.8;
      const velocity = speed * (0.25 + Math.random() * 0.75);
      const life = 170 + Math.random() * 420;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        life,
        duration: life,
        color,
        width: 1 + Math.random() * 1.6,
      });
    }
  }

  ring(x: number, y: number, color: number, size: number): void {
    const ring = this.scene.add
      .circle(x, y, size)
      .setScale(8 / size)
      .setStrokeStyle(2, color, 0.85)
      .setDepth(11);
    this.scene.tweens.add({
      targets: ring,
      scale: 1,
      alpha: 0,
      duration: 430,
      ease: "Cubic.Out",
      onComplete: () => ring.destroy(),
    });
  }

  label(x: number, y: number, label: string, color: string): void {
    const text = this.scene.add
      .text(x, y, label, {
        fontFamily: "monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color,
        shadow: { blur: 6, fill: true },
      })
      .setOrigin(0.5)
      .setDepth(13);
    this.scene.tweens.add({
      targets: text,
      y: y - 38,
      alpha: 0,
      duration: 720,
      ease: "Cubic.Out",
      onComplete: () => text.destroy(),
    });
  }

  update(time: number, delta: number, x: number, y: number, splash: boolean): void {
    this.eclipse.setPosition(753 - (x - 512) * 0.022, 351 - (y - 384) * 0.018);
    this.eclipse.setScale(splash ? 1.38 : 1.23).setAlpha(splash ? 1 : 0.64);
    this.skyMarks.clear();
    const drift = time * 0.012;
    for (let i = 0; i < 42; i++) {
      const sx = (((i * 237.17 - drift - x * 0.05) % 1024) + 1024) % 1024;
      const sy = (((i * 187.9 + drift * 0.2 - y * 0.05) % 768) + 768) % 768;
      this.skyMarks.fillStyle(i % 4 ? 0xa7d1ef : AMBER, 0.25 + 0.24 * Math.sin(i + time * 0.002));
      this.skyMarks.fillCircle(sx, sy, i % 4 ? 1 : 1.6);
    }

    this.light.clear();
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.life -= delta;
      if (p.life <= 0) {
        this.sparks[i] = this.sparks[this.sparks.length - 1];
        this.sparks.pop();
        continue;
      }
      p.x += (p.vx * delta) / 1000;
      p.y += (p.vy * delta) / 1000;
      const alpha = p.life / p.duration;
      this.light.lineStyle(p.width * 3, p.color, alpha * 0.15);
      this.light.lineBetween(p.x, p.y, p.x - p.vx * 0.039, p.y - p.vy * 0.039);
      this.light.lineStyle(p.width, p.color, alpha);
      this.light.lineBetween(p.x, p.y, p.x - p.vx * 0.027, p.y - p.vy * 0.027);
    }
  }

  coreHalo(x: number, y: number, radius: number, time: number): void {
    const rotation = time * 0.003;
    for (let i = 0; i < 3; i++) {
      const angle = rotation + (i * Math.PI * 2) / 3;
      this.light.lineStyle(2, AMBER, 0.8);
      this.light.beginPath();
      this.light.arc(x, y, radius, angle, angle + 0.86);
      this.light.strokePath();
    }
  }

  shield(x: number, y: number, color = CYAN): void {
    this.light.lineStyle(2, color, 0.8);
    this.light.strokeCircle(x, y, 24);
    this.light.lineStyle(6, color, 0.14);
    this.light.strokeCircle(x, y, 24);
  }
}
