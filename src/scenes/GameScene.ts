import * as Phaser from "phaser";
import {
  ASTEROID_CONFIGS,
  AsteroidSize,
  PLAYER_CONFIG,
  SHARD_CONFIG,
  WEAPON_CONFIG,
} from "@/config/balance";
import { Asteroid } from "@/gameobjects/Asteroid";
import { PlayerShip } from "@/gameobjects/PlayerShip";
import { AsteroidManager } from "@/systems/AsteroidManager";
import { AsteroidSpawner } from "@/systems/AsteroidSpawner";
import { BulletManager } from "@/systems/BulletManager";
import { Module, MODULES, RiftRun } from "@/systems/RiftRun";
import { ShardManager } from "@/systems/ShardManager";
import { WeaponSystem } from "@/systems/WeaponSystem";
import { AMBER, createRiftArt, CYAN, PINK } from "@/presentation/RiftArt";
import { RiftEffects } from "@/presentation/RiftEffects";
import { RiftHud } from "@/presentation/RiftHud";

interface Point {
  x: number;
  y: number;
}
type Phase = "title" | "combat" | "salvage" | "module" | "paused" | "lost";
interface Rift {
  coordinate: number;
  horizontal: boolean;
  remaining: number;
  hit: boolean;
}
const WIDTH = 1024;
const HEIGHT = 768;
const BEST_KEY = "neon-shards-rift-best";
const WARNING_MS = 1050;
const BEAM_MS = 320;

export class GameScene extends Phaser.Scene {
  private playerShip!: PlayerShip;
  private asteroidManager!: AsteroidManager;
  private asteroidSpawner!: AsteroidSpawner;
  private bulletManager!: BulletManager;
  private weaponSystem!: WeaponSystem;
  private shardManager!: ShardManager;
  private effects!: RiftEffects;
  private hud!: RiftHud;
  private beam!: Phaser.GameObjects.Graphics;
  private run = new RiftRun();
  private phase: Phase = "title";
  private resumePhase: "combat" | "salvage" = "combat";
  private best = 0;
  private invulnerable = 0;
  private salvageTime = 0;
  private nextRift = 0;
  private rift?: Rift;
  private offer: Module[] = [];
  private readonly rammed = new Set<Asteroid>();
  private readonly volatile = new Set<Asteroid>();
  private lastExhaust = 0;
  private lastPickupSound = 0;
  private readonly shardTuning = { ...SHARD_CONFIG };

  constructor() {
    super({ key: "GameScene" });
  }

  preload(): void {
    this.load.audio(
      "laser-shot",
      new URL("../../assets/audio/laser-shot.ogg", import.meta.url).href
    );
    this.load.audio(
      "shard-collect",
      new URL("../../assets/audio/shard-collect.ogg", import.meta.url).href
    );
  }

  create(): void {
    this.run = new RiftRun();
    this.phase = "title";
    this.rift = undefined;
    this.invulnerable = 0;
    this.lastExhaust = 0;
    this.lastPickupSound = -100;
    this.rammed.clear();
    this.volatile.clear();
    Object.assign(this.shardTuning, SHARD_CONFIG);

    createRiftArt(this);
    this.effects = new RiftEffects(this);
    this.hud = new RiftHud(this);
    this.beam = this.add.graphics().setDepth(9).setBlendMode(Phaser.BlendModes.ADD);
    this.bulletManager = new BulletManager(this, WEAPON_CONFIG.maxActiveBullets);
    this.weaponSystem = new WeaponSystem(this, this.bulletManager, WEAPON_CONFIG);
    this.playerShip = new PlayerShip(this, WIDTH / 2, HEIGHT / 2, PLAYER_CONFIG);
    this.playerShip.setWeaponSystem(this.weaponSystem);
    this.playerShip.setDepth(10).setVisible(false);
    this.asteroidManager = new AsteroidManager(this);
    this.asteroidSpawner = new AsteroidSpawner(this, this.asteroidManager);
    this.shardManager = new ShardManager(this, this.shardTuning);

    this.events.on("ship-thrust", this.onThrust, this);
    this.events.on("weapon-fired", this.onShot, this);
    this.events.on("bullet-asteroid-collision", this.onImpact, this);
    this.asteroidManager.on("asteroid-destroyed", this.onRockDestroyed, this);
    this.shardManager.on("shard-collected", this.onShard, this);
    this.physics.add.overlap(
      this.playerShip,
      this.asteroidManager.getPhysicsGroup(),
      (_ship, rock) => {
        this.onShipCollision(rock as Asteroid);
      }
    );

    this.input.keyboard?.on("keydown", this.onKey, this);
    this.input.keyboard?.addCapture(["SHIFT", "ENTER"]);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.shardManager.detach();
      this.bulletManager.detach();
      this.events.off("ship-thrust", this.onThrust, this);
      this.events.off("weapon-fired", this.onShot, this);
      this.events.off("bullet-asteroid-collision", this.onImpact, this);
      this.input.keyboard?.off("keydown", this.onKey, this);
    });
    try {
      this.best = Number(localStorage.getItem(BEST_KEY)) || 0;
    } catch {
      // The run can continue when storage is disabled.
    }
    this.freeze();
    this.hud.title(this.best, () => this.launch());
  }

  update(time: number, delta: number): void {
    this.effects.update(time, delta, this.playerShip.x, this.playerShip.y, this.phase === "title");
    if (this.phase !== "combat" && this.phase !== "salvage") return;

    const wasDashing = this.run.dashTime > 0;
    const wasOverdrive = this.run.overdrive > 0;
    this.run.tick(delta);
    if (wasDashing && !this.run.dashTime) this.playerShip.endDash();
    if (wasOverdrive && !this.run.overdrive) this.tuneWeapon();

    this.invulnerable = Math.max(0, this.invulnerable - delta);
    this.playerShip.setAlpha(
      this.invulnerable ? 0.47 + 0.38 * Math.abs(Math.sin(time * 0.015)) : 1
    );
    if (this.run.dashTime || this.run.overdrive) {
      this.effects.shield(this.playerShip.x, this.playerShip.y, this.run.dashTime ? CYAN : AMBER);
    }
    if (this.run.dashTime) this.emitExhaust(time, true);

    this.bulletManager.update(delta);
    this.asteroidManager.update();
    for (const core of this.volatile) {
      this.effects.coreHalo(core.x, core.y, core.displayWidth * 0.53, time);
    }
    this.bulletManager.checkCollisions(this.asteroidManager.getAllActiveAsteroids());
    this.shardManager.update(delta, this.playerShip);
    this.shardManager.checkCollisions(this.playerShip);

    if (this.phase === "combat" && this.asteroidManager.getActiveCount() === 0) {
      this.phase = "salvage";
      this.salvageTime = 2550;
      this.rift = undefined;
      this.beam.clear();
      this.hud.announce("FIELD CLEAR  /  COLLECT REMAINING SHARDS");
    } else if (this.phase === "combat" && this.run.wave >= 2) {
      this.updateRift(delta);
    }

    if (this.phase === "salvage") {
      this.salvageTime -= delta;
      if (this.salvageTime <= 0 || this.shardManager.getActiveCount() === 0) this.showOffer();
    }
    this.hud.update(this.run, this.asteroidManager.getActiveCount());
  }

  private onKey(event: KeyboardEvent): void {
    if (event.repeat) return;
    if (event.code === "KeyM") this.sound.setMute(!this.sound.mute);
    if (event.code === "Enter") {
      if (this.phase === "title") this.launch();
      else if (this.phase === "lost") this.scene.restart();
      else if (this.phase === "paused") this.togglePause();
    }
    if (event.code === "KeyP" || event.code === "Escape") this.togglePause();
    if (event.code === "KeyR" && this.phase === "lost") this.scene.restart();
    if (event.code.startsWith("Shift") && (this.phase === "combat" || this.phase === "salvage"))
      this.dash();
    if (this.phase === "module" && /^[1-3]$/.test(event.key)) {
      const module = this.offer[Number(event.key) - 1];
      if (module) this.equip(module);
    }
  }

  private freeze(): void {
    this.playerShip.setActive(false);
    this.physics.pause();
  }

  private unfreeze(): void {
    this.playerShip.setActive(true);
    this.physics.resume();
  }

  private togglePause(): void {
    if (this.phase === "paused") {
      this.phase = this.resumePhase;
      this.hud.hidePanel();
      this.unfreeze();
    } else if (this.phase === "combat" || this.phase === "salvage") {
      this.resumePhase = this.phase;
      this.phase = "paused";
      this.freeze();
      this.hud.intermission("Flight paused", "Press P or Enter to resume.", "RESUME FLIGHT", () =>
        this.togglePause()
      );
    }
  }

  private launch(): void {
    if (this.phase !== "title") return;
    this.hud.hidePanel();
    this.playerShip.setVisible(true);
    this.startWave();
  }

  private startWave(): void {
    this.phase = "combat";
    this.nextRift = 3700;
    this.invulnerable = 800;
    this.unfreeze();

    if (this.run.wave === 1) {
      // Give new pilots a clear opening shot, then pull them around the field.
      this.asteroidManager.getAsteroid(AsteroidSize.MEDIUM, 512, 172, { x: 5, y: 56 });
      this.asteroidManager.getAsteroid(AsteroidSize.LARGE, 236, 360, { x: 61, y: -14 });
      this.asteroidManager.getAsteroid(AsteroidSize.SMALL, 815, 566, { x: -72, y: -83 });
    } else {
      const asteroids = this.asteroidSpawner.spawnWaveByLevel(this.run.wave, this.playerShip);
      const pace = 1 + Math.min(0.65, (this.run.wave - 1) * 0.055);
      for (const rock of asteroids) rock.body!.velocity.scale(pace);
      if (this.run.wave >= 3) {
        const cores = asteroids.filter((rock) => rock.getSize() !== AsteroidSize.SMALL);
        for (const core of cores.slice(0, this.run.wave >= 6 ? 2 : 1)) this.volatile.add(core);
      }
    }
    const greeting =
      this.run.wave === 1
        ? "SECTOR 01  /  BREAK THE FIELD"
        : this.run.wave === 3
          ? "VOLATILE CORES  /  SHOOT GOLD ROCKS TO TRIGGER A BLAST"
          : "RIFT BEAMS INBOUND  /  WATCH THE WARNING LANES";
    this.hud.announce(greeting);
    this.hud.update(this.run, this.asteroidManager.getActiveCount());
  }

  private showOffer(): void {
    this.phase = "module";
    this.freeze();
    this.playerShip.endDash();
    this.run.dashTime = 0;
    this.bulletManager.clearAllBullets();
    this.shardManager.clearAllShards();
    this.offer = this.run.getOffer();
    this.hud.offer(this.offer, (module) => this.equip(module));
  }

  private equip(module: Module): void {
    if (this.phase !== "module" || !this.offer.includes(module)) return;
    this.run.equip(module);
    if (module === MODULES[1]) {
      this.shardTuning.magnetRadius = 265;
      this.shardTuning.magnetForce = 595;
    }
    this.tuneWeapon();
    this.run.wave++;
    this.hud.hidePanel();
    this.startWave();
  }

  private tuneWeapon(): void {
    const hot = this.run.modules.has(MODULES[4]);
    const boosted = this.run.overdrive > 0;
    this.weaponSystem.setTwin(this.run.modules.has(MODULES[0]));
    this.weaponSystem.updateConfig({
      bulletDamage: WEAPON_CONFIG.bulletDamage + (hot ? 12 : 0) + (boosted ? 10 : 0),
      fireRateHz: WEAPON_CONFIG.fireRateHz + (hot ? 1.5 : 0) + (boosted ? 5 : 0),
    });
  }

  private dash(): void {
    if (!this.run.dash()) return;
    this.rammed.clear();
    this.playerShip.beginDash();
    const { x, y, rotation } = this.playerShip;
    this.effects.ring(x, y, CYAN, 54);
    this.effects.burst(x, y, CYAN, 24, 280, rotation + Math.PI);
  }

  private onThrust(): void {
    this.emitExhaust(this.time.now, false);
  }

  private emitExhaust(time: number, dashing: boolean): void {
    if (time - this.lastExhaust < 24) return;
    this.lastExhaust = time;
    const { x, y, rotation } = this.playerShip;
    const dx = Math.cos(rotation);
    const dy = Math.sin(rotation);
    this.effects.burst(
      x - dx * 17,
      y - dy * 17,
      dashing ? AMBER : CYAN,
      dashing ? 7 : 3,
      205,
      rotation + Math.PI
    );
  }

  private onShot(event: { position: Point; angle: number }): void {
    this.effects.burst(
      event.position.x,
      event.position.y,
      this.run.overdrive ? AMBER : CYAN,
      5,
      170,
      event.angle
    );
  }

  private onImpact(event: { asteroid: Asteroid; damage: number; position: Point }): void {
    this.effects.burst(event.position.x, event.position.y, PINK, 7, 150);
    this.asteroidManager.damageAsteroid(event.asteroid, event.damage);
  }

  private onRockDestroyed(rock: Asteroid): void {
    this.rammed.delete(rock);
    const core = this.volatile.delete(rock);
    const color = core || rock.getSize() === AsteroidSize.SMALL ? AMBER : PINK;
    const big = rock.getSize() === AsteroidSize.LARGE;
    const { x, y } = rock;
    this.run.breakRock(ASTEROID_CONFIGS[rock.getSize()].health);
    this.shardManager.spawnShardsFromAsteroid(rock.getSize(), x, y);
    this.effects.burst(x, y, color, big ? 34 : 17, big ? 260 : 170);
    this.effects.ring(x, y, color, big ? 90 : 46);
    if (big) this.cameras.main.shake(130, 0.003);
    if (core) this.detonate(x, y);
  }

  private detonate(x: number, y: number): void {
    const radius = 152;
    this.effects.ring(x, y, AMBER, radius);
    this.effects.ring(x, y, 0xfff0bd, radius * 0.55);
    this.effects.burst(x, y, AMBER, 45, 375);
    this.effects.label(x, y - 18, "CORE BURST", "#ffd895");
    this.cameras.main.shake(190, 0.005);
    for (const neighbor of this.asteroidManager.getAllActiveAsteroids()) {
      if (Phaser.Math.Distance.Squared(x, y, neighbor.x, neighbor.y) < radius * radius) {
        this.asteroidManager.damageAsteroid(neighbor, 60);
      }
    }
  }

  private onShard(event: { value: number; position: Point }): void {
    const { points, activated } = this.run.collect(event.value);
    const { x, y } = event.position;
    this.effects.burst(x, y, CYAN, 5, 130);
    if (this.time.now - this.lastPickupSound > 70) {
      this.lastPickupSound = this.time.now;
      this.sound.play("shard-collect", { volume: 0.32, rate: 1 + this.run.multiplier * 0.06 });
      this.effects.label(x, y - 12, `+${points}`, "#a7fff3");
    }
    if (activated) {
      this.tuneWeapon();
      this.effects.ring(this.playerShip.x, this.playerShip.y, AMBER, 127);
      this.hud.announce("OVERDRIVE  /  RAPID FIRE", "#ffc980");
    }
  }

  private onShipCollision(rock: Asteroid): void {
    if (this.phase !== "combat" || !rock.getIsActive()) return;
    if (this.run.dashTime) {
      if (!this.rammed.has(rock)) {
        this.rammed.add(rock);
        this.effects.burst(this.playerShip.x, this.playerShip.y, AMBER, 16, 220);
        this.asteroidManager.damageAsteroid(rock, this.run.dashDamage);
      }
    } else if (!this.invulnerable) {
      this.asteroidManager.damageAsteroid(rock, 24);
      this.damageShip();
    }
  }

  private updateRift(delta: number): void {
    this.beam.clear();
    if (!this.rift) {
      this.nextRift -= delta;
      if (this.nextRift > 0) return;
      const horizontal = Math.random() < 0.5;
      this.rift = {
        horizontal,
        coordinate: horizontal ? this.playerShip.y : this.playerShip.x,
        remaining: WARNING_MS + BEAM_MS,
        hit: false,
      };
      this.hud.announce("RIFT BEAM  /  CLEAR THE MARKED LANE", "#ffb57e");
    }
    const rift = this.rift;
    rift.remaining -= delta;
    if (rift.remaining <= 0) {
      this.rift = undefined;
      this.nextRift = Math.max(2650, 6250 - this.run.wave * 375);
      return;
    }
    const live = rift.remaining <= BEAM_MS;
    const alpha = live
      ? 0.42 + (0.49 * rift.remaining) / BEAM_MS
      : 0.13 + 0.08 * Math.cos(rift.remaining * 0.037);
    this.beam.fillStyle(live ? PINK : AMBER, alpha);
    const line = (width: number) => {
      if (rift.horizontal) this.beam.fillRect(0, rift.coordinate - width / 2, WIDTH, width);
      else this.beam.fillRect(rift.coordinate - width / 2, 0, width, HEIGHT);
    };
    line(56);
    this.beam.fillStyle(live ? 0xffedda : AMBER, live ? alpha : 0.54);
    line(live ? 10 : 2);
    const position = rift.horizontal ? this.playerShip.y : this.playerShip.x;
    if (
      live &&
      !rift.hit &&
      !this.run.dashTime &&
      !this.invulnerable &&
      Math.abs(position - rift.coordinate) < 39
    ) {
      rift.hit = true;
      this.damageShip();
    }
  }

  private damageShip(): void {
    const { x, y } = this.playerShip;
    this.effects.burst(x, y, AMBER, 40, 330);
    this.effects.ring(x, y, AMBER, 85);
    this.cameras.main.shake(180, 0.006);
    this.run.hit();
    if (this.run.hull > 0) {
      this.invulnerable = 1750;
      this.hud.announce("HULL HIT  /  STREAK LOST", "#ffc980");
      return;
    }

    this.phase = "lost";
    this.freeze();
    this.beam.clear();
    this.playerShip.setVisible(false);
    this.best = Math.max(this.best, this.run.score);
    try {
      localStorage.setItem(BEST_KEY, String(this.best));
    } catch {
      // Best score stays in memory if storage is unavailable.
    }
    this.hud.update(this.run, this.asteroidManager.getActiveCount());
    this.hud.intermission(
      "Signal lost",
      `SCORE  ${this.run.score}     BEST  ${this.best}\nSECTOR  ${this.run.wave}     SHARDS  ${this.run.shards}     LONGEST STREAK  ${this.run.longestChain}`,
      "RETRY  /  ENTER",
      () => this.scene.restart()
    );
  }

  public getPlayerShip(): PlayerShip {
    return this.playerShip;
  }
  public getAsteroidManager(): AsteroidManager {
    return this.asteroidManager;
  }
  public getAsteroidSpawner(): AsteroidSpawner {
    return this.asteroidSpawner;
  }
  public getBulletManager(): BulletManager {
    return this.bulletManager;
  }
  public getWeaponSystem(): WeaponSystem {
    return this.weaponSystem;
  }
  public getShardManager(): ShardManager {
    return this.shardManager;
  }
}
