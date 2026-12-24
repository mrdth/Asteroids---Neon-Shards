import * as Phaser from "phaser";
import { AMBER, CYAN, PINK } from "@/presentation/RiftArt";
import { Module, OVERDRIVE_COST, OVERDRIVE_MS, RiftRun } from "@/systems/RiftRun";

const INK = "#e8f6f8";
const MUTED = "#9ab3c8";
const MINT = "#83fff3";
const DISPLAY = "Arial Black, DejaVu Sans, sans-serif";
const MONO = "monospace";

export class RiftHud {
  private readonly frame: Phaser.GameObjects.Graphics;
  private readonly combat: Phaser.GameObjects.Container;
  private readonly panel: Phaser.GameObjects.Container;
  private readonly score: Phaser.GameObjects.Text;
  private readonly sector: Phaser.GameObjects.Text;
  private readonly chain: Phaser.GameObjects.Text;
  private readonly readout: Phaser.GameObjects.Text;
  private readonly engine: Phaser.GameObjects.Text;
  private readonly meters: Phaser.GameObjects.Graphics;
  private readonly banner: Phaser.GameObjects.Text;
  private bannerTween?: Phaser.Tweens.Tween;

  constructor(private readonly scene: Phaser.Scene) {
    this.frame = scene.add.graphics().setDepth(20);
    this.combat = scene.add.container(0, 0).setDepth(21);
    this.panel = scene.add.container(0, 0).setDepth(30);
    this.bar(22, 19, 980, 59);
    this.bar(22, 688, 980, 60);

    this.score = this.text(42, 43, "", 23, INK, true);
    this.sector = this.text(512, 42, "", 23, INK, true).setOrigin(0.5, 0);
    this.chain = this.text(981, 42, "", 23, "#ff99cb", true).setOrigin(1, 0);
    this.readout = this.text(42, 697, "", 12, MUTED);
    this.engine = this.text(982, 697, "", 12, MUTED).setOrigin(1, 0);
    this.meters = scene.add.graphics();
    this.combat.add([
      this.score,
      this.sector,
      this.chain,
      this.readout,
      this.engine,
      this.meters,
      this.text(42, 28, "SCORE", 11, MUTED).setLetterSpacing(3),
      this.text(512, 28, "SECTOR", 11, MUTED).setLetterSpacing(3).setOrigin(0.5, 0),
      this.text(980, 28, "STREAK", 11, MUTED).setLetterSpacing(3).setOrigin(1, 0),
      this.text(
        512,
        705,
        "TURN  A / D     THRUST  W     FIRE  SPACE     DASH  SHIFT",
        12,
        MUTED
      ).setOrigin(0.5, 0),
      this.text(512, 725, "P  PAUSE   /   M  SOUND", 10, MUTED).setOrigin(0.5, 0),
    ]);
    this.banner = this.text(512, 114, "", 19, MINT, true).setOrigin(0.5).setDepth(22).setAlpha(0);
  }

  private text(
    x: number,
    y: number,
    value: string,
    size: number,
    color = INK,
    display = false
  ): Phaser.GameObjects.Text {
    return this.scene.add.text(x, y, value, {
      fontFamily: display ? DISPLAY : MONO,
      fontSize: `${size}px`,
      fontStyle: display ? "bold" : "normal",
      color,
      lineSpacing: 5,
    });
  }

  private bar(x: number, y: number, width: number, height: number): void {
    this.frame.fillStyle(0x080c19, 0.79);
    this.frame.fillRoundedRect(x, y, width, height, 9);
    this.frame.lineStyle(1, 0x416073, 0.75);
    this.frame.strokeRoundedRect(x, y, width, height, 9);
    this.frame.lineStyle(2, CYAN, 0.64);
    this.frame.lineBetween(x + 13, y, x + 108, y);
    this.frame.lineBetween(x + width - 108, y + height, x + width - 13, y + height);
  }

  update(run: RiftRun, rocks: number): void {
    this.score.setText(String(run.score).padStart(7, "0"));
    this.sector.setText(
      `${String(run.wave).padStart(2, "0")}  /  ${rocks} ROCK${rocks === 1 ? "" : "S"}`
    );
    this.chain.setText(`×${run.multiplier}   ${run.chain}`);
    this.readout.setText(`HULL  ${run.hull}/3`);
    this.engine.setText(
      run.overdrive ? "OVERDRIVE ACTIVE" : `OVERDRIVE  ${run.charge}/${OVERDRIVE_COST}`
    );
    this.meters.clear();
    for (let i = 0; i < 3; i++) {
      this.meters.fillStyle(i < run.hull ? CYAN : 0x304153);
      this.meters.fillRoundedRect(42 + i * 28, 723, 22, 7, 2);
    }
    this.meters.fillStyle(0x304153);
    this.meters.fillRoundedRect(137, 723, 80, 7, 2);
    this.meters.fillStyle(AMBER);
    this.meters.fillRoundedRect(137, 723, 80 * (1 - run.dashCooldown / run.dashPeriod), 7, 2);
    this.readout.setText(
      `HULL  ${run.hull}/3     ${run.dashCooldown ? "RECHARGING" : "DASH READY"}`
    );
    this.meters.fillStyle(0x304153);
    this.meters.fillRoundedRect(826, 723, 156, 7, 2);
    this.meters.fillStyle(run.overdrive ? AMBER : PINK);
    const charge = run.overdrive ? run.overdrive / OVERDRIVE_MS : run.charge / OVERDRIVE_COST;
    if (charge > 0) this.meters.fillRoundedRect(826, 723, 156 * charge, 7, 2);
  }

  announce(message: string, color = MINT): void {
    this.bannerTween?.stop();
    this.banner.setText(message).setColor(color).setAlpha(1).setY(114);
    this.bannerTween = this.scene.tweens.add({
      targets: this.banner,
      alpha: 0,
      delay: 1600,
      duration: 450,
    });
  }

  private clearPanel(): void {
    this.panel.removeAll(true);
  }

  private tile(
    x: number,
    y: number,
    width: number,
    height: number,
    tint: number,
    callback: () => void
  ): void {
    const button = this.scene.add.rectangle(x, y, width, height, 0x101e2e, 0.99).setOrigin(0);
    button.setStrokeStyle(1, tint, 0.6).setInteractive({ useHandCursor: true });
    button.on("pointerover", () => button.setFillStyle(0x29394c).setStrokeStyle(2, tint));
    button.on("pointerout", () => button.setFillStyle(0x101e2e).setStrokeStyle(1, tint, 0.6));
    button.on("pointerdown", callback);
    this.panel.add(button);
  }

  title(best: number, start: () => void): void {
    this.clearPanel();
    this.frame.setVisible(false);
    this.combat.setVisible(false);
    const rule = this.scene.add.graphics();
    rule.lineStyle(1, 0x83abad, 0.45);
    rule.lineBetween(64, 67, 960, 67);
    rule.lineBetween(64, 697, 960, 697);
    rule.lineStyle(3, CYAN, 0.9);
    rule.lineBetween(64, 67, 131, 67);
    rule.lineBetween(893, 697, 960, 697);
    rule.lineStyle(1, 0xffb991, 0.56);
    rule.lineBetween(825, 190, 854, 144);
    rule.lineBetween(854, 144, 959, 144);
    this.panel.add([
      rule,
      this.text(64, 41, "NEON SHARDS  /  RIFT RUN", 13, MINT).setLetterSpacing(3),
      this.text(960, 41, `LOCAL BEST  ${String(best).padStart(7, "0")}`, 13, MUTED)
        .setOrigin(1, 0)
        .setLetterSpacing(2),
      this.text(959, 121, "THE VESPER RIFT", 13, "#ffc999").setOrigin(1, 0).setLetterSpacing(2),
      this.text(59, 179, "NEON", 107, "#f0fff7", true).setLetterSpacing(-7),
      this.text(59, 269, "SHARDS", 107, "#a5f9e8", true).setLetterSpacing(-7),
      this.text(67, 403, "Survive the asteroid field", 22, INK, true),
      this.text(
        68,
        449,
        "Ram asteroids with your phase drive.\nChain shards to kick into Overdrive.",
        16,
        MUTED
      ),
      this.text(
        64,
        716,
        "WASD / ARROWS  MOVE     SPACE  FIRE     SHIFT  PHASE DASH",
        12,
        "#cae2eb"
      ),
    ]);
    this.tile(67, 547, 257, 60, CYAN, start);
    this.panel.add([
      this.text(86, 563, "LAUNCH RUN", 23, MINT, true),
      this.text(305, 568, "ENTER", 12, MUTED).setOrigin(1, 0),
    ]);
  }

  hidePanel(): void {
    this.clearPanel();
    this.frame.setVisible(true);
    this.combat.setVisible(true);
  }

  private scrim(): void {
    this.clearPanel();
    this.panel.add(this.scene.add.rectangle(512, 384, 1024, 768, 0x060817, 0.87));
  }

  offer(modules: Module[], select: (module: Module) => void): void {
    this.scrim();
    this.panel.add([
      this.text(512, 193, "SECTOR CLEAR", 15, MINT).setOrigin(0.5).setLetterSpacing(6),
      this.text(512, 238, "Choose a module", 46, INK, true).setOrigin(0.5),
      this.text(512, 285, "Equip one before entering the next sector.", 14, MUTED).setOrigin(0.5),
    ]);
    const left = (1024 - (modules.length * 254 + (modules.length - 1) * 16)) / 2;
    modules.forEach((module, i) => {
      const x = left + i * 270;
      const color = `#${module.color.toString(16)}`;
      this.tile(x, 337, 254, 163, module.color, () => select(module));
      this.panel.add([
        this.text(x + 19, 354, `[${i + 1}]`, 13, color),
        this.text(x + 19, 387, module.name, 21, color, true),
        this.text(x + 19, 432, module.description, 13, INK),
      ]);
    });
  }

  intermission(title: string, message: string, button: string, action: () => void): void {
    this.scrim();
    this.panel.add([
      this.text(512, 264, title, 50, INK, true).setOrigin(0.5),
      this.text(512, 332, message, 15, MUTED).setOrigin(0.5).setAlign("center"),
    ]);
    this.tile(376, 395, 272, 61, CYAN, action);
    this.panel.add(this.text(512, 425, button, 18, MINT, true).setOrigin(0.5));
  }
}
