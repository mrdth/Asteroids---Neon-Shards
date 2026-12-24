import { describe, expect, it } from "vitest";
import { MODULES, OVERDRIVE_COST, OVERDRIVE_MS, RiftRun } from "@/systems/RiftRun";

describe("Rift Run", () => {
  it("rewards a sustained collection streak and caps the multiplier", () => {
    const run = new RiftRun();
    for (let i = 0; i < 3; i++) expect(run.collect(10).points).toBe(10);
    expect(run.collect(10).points).toBe(20);
    run.breakRock(50);
    expect(run.score).toBe(150);
    for (let i = 0; i < 21; i++) run.collect(10);
    expect(run.multiplier).toBe(5);
    run.tick(2900);
    expect(run.multiplier).toBe(1);
    expect(run.longestChain).toBe(25);
  });

  it("resets a hit streak while preserving earned charge and the run record", () => {
    const run = new RiftRun();
    for (let i = 0; i < 5; i++) run.collect(10);
    run.hit();
    expect(run.hull).toBe(2);
    expect(run.chain).toBe(0);
    expect(run.charge).toBe(5);
    expect(run.longestChain).toBe(5);
  });

  it("activates Overdrive once per charge and resumes charging after it ends", () => {
    const run = new RiftRun();
    for (let i = 1; i < OVERDRIVE_COST; i++) expect(run.collect(10).activated).toBe(false);
    expect(run.collect(10).activated).toBe(true);
    expect(run.overdrive).toBe(OVERDRIVE_MS);
    expect(run.collect(10).activated).toBe(false);
    expect(run.charge).toBe(0);
    run.tick(OVERDRIVE_MS);
    expect(run.overdrive).toBe(0);
    run.collect(10);
    expect(run.charge).toBe(1);
  });

  it("separates dash protection from recharge and applies the equipped phase module", () => {
    const run = new RiftRun();
    expect(run.dash()).toBe(true);
    run.tick(260);
    expect(run.dashTime).toBe(0);
    expect(run.dash()).toBe(false);
    const remaining = run.dashCooldown;
    run.collect(10);
    expect(run.dashCooldown).toBe(remaining - 70);
    run.tick(run.dashPeriod);
    const basePeriod = run.dashPeriod;
    const baseDamage = run.dashDamage;
    run.equip(MODULES[2]);
    expect(run.dash()).toBe(true);
    expect(run.dashCooldown).toBeLessThan(basePeriod);
    expect(run.dashDamage).toBeGreaterThan(baseDamage);
  });

  it("offers a first choice of three builds and leaves hull repair available", () => {
    const run = new RiftRun();
    expect(run.getOffer()).toEqual(MODULES.slice(0, 3));
    run.equip(MODULES[0]);
    run.wave++;
    expect(run.getOffer()).not.toContain(MODULES[0]);
    expect(run.getOffer()).toContain(MODULES[3]);
    run.hit();
    run.equip(MODULES[3]);
    run.equip(MODULES[3]);
    expect(run.hull).toBe(3);
    expect(run.modules.has(MODULES[3])).toBe(false);
  });
});
