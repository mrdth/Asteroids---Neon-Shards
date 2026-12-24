export interface PlayerConfig {
  thrust: number; // acceleration force
  turnSpeed: number; // angular velocity degrees/sec
  friction: number; // velocity damping coefficient
  maxSpeed: number; // velocity clamp
}

export const PLAYER_CONFIG: PlayerConfig = {
  thrust: 435,
  turnSpeed: 280,
  friction: 0.98, // per frame - gradual momentum loss, maintains "space physics" feel
  maxSpeed: 600, // units/sec - prevents uncontrollable high-speed situations
};

export enum AsteroidSize {
  LARGE = "large",
  MEDIUM = "medium",
  SMALL = "small",
}

export interface AsteroidConfig {
  health: number;
  speed: number;
  splitCount: [number, number]; // min/max splits
  scale: number;
  spinRange: [number, number]; // degrees/sec min/max
}

export const ASTEROID_CONFIGS: Record<AsteroidSize, AsteroidConfig> = {
  [AsteroidSize.LARGE]: {
    health: 100,
    speed: 60,
    splitCount: [2, 3],
    scale: 1.0,
    spinRange: [-60, 60],
  },
  [AsteroidSize.MEDIUM]: {
    health: 50,
    speed: 90,
    splitCount: [2, 3],
    scale: 0.65,
    spinRange: [-60, 60],
  },
  [AsteroidSize.SMALL]: {
    health: 20,
    speed: 130,
    splitCount: [0, 0], // small asteroids don't split
    scale: 0.35,
    spinRange: [-60, 60],
  },
};

export const ASTEROID_SYSTEM_CONFIG = {
  maxActiveCount: 20,
  safeSpawnRadius: 150,
  crackThresholds: [0.25, 0.5, 0.75], // damage percentages when cracks appear
};

export interface WeaponConfig {
  fireRateHz: number; // shots per second
  bulletSpeed: number; // pixels per second
  bulletDamage: number; // damage per shot
  bulletLifetimeMs: number; // bullet lifetime in milliseconds
  maxActiveBullets: number; // maximum concurrent bullets
  muzzleOffset: number; // distance from ship center to muzzle
}

export const WEAPON_CONFIG: WeaponConfig = {
  fireRateHz: 6.5,
  bulletSpeed: 725,
  bulletDamage: 25,
  bulletLifetimeMs: 1350,
  maxActiveBullets: 42,
  muzzleOffset: 22,
};

export interface ShardConfig {
  baseYield: Record<AsteroidSize, number>; // shards dropped per asteroid size
  value: number; // score value per shard
  lifespanMs: number; // how long shards exist before disappearing
  magnetRadius: number; // radius within which shards are attracted to player
  magnetForce: number; // force of magnetic attraction
  collectRadius: number; // radius for collection collision
  maxActiveShards: number; // performance limit
}

export const SHARD_CONFIG: ShardConfig = {
  baseYield: {
    [AsteroidSize.LARGE]: 5, // large asteroids drop 5 shards
    [AsteroidSize.MEDIUM]: 3, // medium asteroids drop 3 shards
    [AsteroidSize.SMALL]: 1, // small asteroids drop 1 shard
  },
  value: 10, // 10 points per shard collected
  lifespanMs: 6000,
  magnetRadius: 160, // attraction radius as per architecture
  magnetForce: 200, // force applied toward player
  collectRadius: 20, // collection detection radius
  maxActiveShards: 50, // performance limit on active shards
};
