export const OVERDRIVE_COST = 12;
export const OVERDRIVE_MS = 6200;
const CHAIN_MS = 2900;
const DASH_REFUND_MS = 70;

export const MODULES = [
  { name: "TWIN LANCE", description: "Double your fire.\nTwo bolts per trigger.", color: 0x67f5f2 },
  {
    name: "GRAVITY WELL",
    description: "Pull shards from farther\naway and reel them in faster.",
    color: 0xff82c5,
  },
  {
    name: "PHASE DRIVE",
    description: "Recharge your dash faster.\nDeal more ramming damage.",
    color: 0xffcb86,
  },
  {
    name: "REPAIR FOAM",
    description: "Recover one hull cell.\nMaximum hull stays at three.",
    color: 0xb1f1b8,
  },
  {
    name: "HOT LOAD",
    description: "Increase the damage and\nfire rate of your blaster.",
    color: 0xffa075,
  },
] as const;

export type Module = (typeof MODULES)[number];

export class RiftRun {
  wave = 1;
  hull = 3;
  score = 0;
  shards = 0;
  chain = 0;
  longestChain = 0;
  charge = 0;
  overdrive = 0;
  dashCooldown = 0;
  dashTime = 0;
  readonly modules = new Set<Module>();
  private chainTime = 0;

  get multiplier(): number {
    return Math.min(5, 1 + Math.floor(this.chain / 4));
  }

  get dashPeriod(): number {
    return this.modules.has(MODULES[2]) ? 950 : 1650;
  }

  get dashDamage(): number {
    return this.modules.has(MODULES[2]) ? 165 : 82;
  }

  tick(delta: number): void {
    this.dashCooldown = Math.max(0, this.dashCooldown - delta);
    this.dashTime = Math.max(0, this.dashTime - delta);
    this.overdrive = Math.max(0, this.overdrive - delta);
    this.chainTime = Math.max(0, this.chainTime - delta);
    if (!this.chainTime) this.chain = 0;
  }

  dash(): boolean {
    if (this.dashCooldown || !this.hull) return false;
    this.dashCooldown = this.dashPeriod;
    this.dashTime = 260;
    return true;
  }

  collect(value: number): { points: number; activated: boolean } {
    this.shards++;
    this.dashCooldown = Math.max(0, this.dashCooldown - DASH_REFUND_MS);
    this.chain++;
    this.longestChain = Math.max(this.longestChain, this.chain);
    this.chainTime = CHAIN_MS;
    const points = value * this.multiplier;
    this.score += points;

    if (this.overdrive) return { points, activated: false };

    this.charge++;
    if (this.charge < OVERDRIVE_COST) return { points, activated: false };

    this.charge = 0;
    this.overdrive = OVERDRIVE_MS;
    return { points, activated: true };
  }

  breakRock(value: number): void {
    this.score += value * this.multiplier;
  }

  hit(): void {
    this.hull = Math.max(0, this.hull - 1);
    this.chainTime = 0;
    this.chain = 0;
  }

  getOffer(): Module[] {
    const offset = this.wave === 1 ? 0 : (this.wave + 1) % MODULES.length;
    const ordered = [...MODULES.slice(offset), ...MODULES.slice(0, offset)];
    return ordered
      .filter((module) => module === MODULES[3] || !this.modules.has(module))
      .slice(0, 3);
  }

  equip(module: Module): void {
    if (module === MODULES[3]) {
      this.hull = Math.min(3, this.hull + 1);
    } else {
      this.modules.add(module);
    }
  }
}
