import * as Phaser from "phaser";

export const CYAN = 0x6ff8ef;
export const PINK = 0xff74bc;
export const AMBER = 0xffc47c;

function randomSource(seed: number): () => number {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function paintTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  paint: (ctx: CanvasRenderingContext2D) => void
): void {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, width, height);
  if (!texture) throw new Error(`Unable to create texture "${key}"`);
  paint(texture.context);
  texture.refresh();
}

function glow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string
): void {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "transparent");
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function polygon(
  ctx: CanvasRenderingContext2D,
  points: number[][],
  fill: string,
  stroke?: string
): void {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function paintSky(ctx: CanvasRenderingContext2D): void {
  const random = randomSource(921225);
  const bg = ctx.createLinearGradient(0, 0, 1024, 768);
  bg.addColorStop(0, "#070b18");
  bg.addColorStop(0.56, "#111127");
  bg.addColorStop(1, "#070819");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 768);

  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < 95; i++) {
    const x = random() * 1140 - 40;
    const y = 575 - x * 0.37 + Math.sin(x / 150) * 54 + (random() - 0.5) * 155;
    glow(ctx, x, y, 25 + random() * 120, i % 3 ? "#39165020" : "#137d8e1d");
  }
  for (let i = 0; i < 7200; i++) {
    const x = random() * 1024;
    const y = 575 - x * 0.37 + Math.sin(x / 150) * 54 + (random() - 0.5) * 210;
    ctx.fillStyle = i % 2 ? "#c17eb518" : "#6ebec518";
    ctx.fillRect(x, y, random() * 1.8, 0.7);
  }
  ctx.globalCompositeOperation = "source-over";
  for (let i = 0; i < 430; i++) {
    const x = random() * 1024;
    const y = random() * 768;
    const size = random() ** 3 * 2 + 0.35;
    ctx.fillStyle = i % 4 ? "#b6bfe2" : "#f1b4c7";
    ctx.globalAlpha = 0.15 + random() * 0.65;
    ctx.fillRect(x, y, size, size);
  }
  ctx.globalAlpha = 1;
}

function paintEclipse(ctx: CanvasRenderingContext2D): void {
  const random = randomSource(7738);
  const x = 300;
  const y = 284;
  const radius = 141;
  glow(ctx, x, y, 285, "#a03b7d46");
  glow(ctx, x + 50, y - 28, 230, "#ff8f7637");
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.36);
  for (let i = 0; i < 40; i++) {
    ctx.strokeStyle = i % 3 ? "#aa6eac44" : "#ffb98758";
    ctx.globalAlpha = random() * 0.6 + 0.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 181 + i * 2.6, 37 + i * 0.56, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.clip();
  const sphere = ctx.createLinearGradient(x - 70, y + 150, x + 95, y - 130);
  sphere.addColorStop(0, "#0a0c21");
  sphere.addColorStop(0.45, "#17122c");
  sphere.addColorStop(0.79, "#4c2447");
  sphere.addColorStop(1, "#fcb19a");
  ctx.fillStyle = sphere;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.translate(x, y);
  ctx.rotate(-0.36);
  for (let i = 0; i < 150; i++) {
    const offset = random() * 290 - 145;
    ctx.strokeStyle = i % 3 === 2 ? "#ffc6b32c" : "#130a2f55";
    ctx.lineWidth = random() * 2.7 + 0.4;
    ctx.beginPath();
    ctx.moveTo(-147, offset);
    ctx.bezierCurveTo(-40, offset + 42, 52, offset + 65, 149, offset - 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.lineWidth = 2;
  const rim = ctx.createLinearGradient(x - radius, y + radius, x + radius, y - radius);
  rim.addColorStop(0.27, "#442b5622");
  rim.addColorStop(0.68, "#c970a299");
  rim.addColorStop(1, "#ffe0ae");
  ctx.strokeStyle = rim;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.36);
  for (let i = 0; i < 49; i++) {
    const distance = 165 + i * 2.5;
    ctx.strokeStyle = i % 5 ? "#f99dba56" : "#ffd59b96";
    ctx.globalAlpha = random() * 0.56 + 0.22;
    ctx.lineWidth = i % 5 ? 1 : 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, distance, 33 + i * 0.57, 0, 0, Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

function paintShip(ctx: CanvasRenderingContext2D): void {
  glow(ctx, 21, 28, 25, "#42fff376");
  ctx.lineWidth = 1.3;
  polygon(
    ctx,
    [
      [53, 28],
      [30, 20],
      [14, 7],
      [17, 23],
      [8, 28],
      [17, 33],
      [14, 49],
      [30, 36],
    ],
    "#20344e",
    "#78fff3"
  );
  polygon(
    ctx,
    [
      [53, 28],
      [30, 20],
      [23, 23],
      [13, 28],
      [23, 33],
      [30, 36],
    ],
    "#eaf7f6",
    "#d6ffff"
  );
  polygon(
    ctx,
    [
      [36, 28],
      [27, 24],
      [21, 28],
      [27, 32],
    ],
    "#06576e",
    "#60ecfc"
  );
  polygon(
    ctx,
    [
      [17, 24],
      [7, 21],
      [7, 25],
      [13, 27],
    ],
    "#89fff7"
  );
  polygon(
    ctx,
    [
      [17, 32],
      [7, 35],
      [7, 31],
      [13, 29],
    ],
    "#89fff7"
  );
}

function paintRocks(ctx: CanvasRenderingContext2D, variant: number): void {
  const random = randomSource(1921 + variant * 613);
  const colors = ["#e786fc", "#76bafc", "#ffbd7e"];
  const shadow = ["#482459", "#172a55", "#48273c"];
  const light = colors[variant];
  const rim = Array.from({ length: 9 }, (_, i) => {
    const angle = (i * Math.PI * 2) / 9 + random() * 0.3;
    const radius = 32 + random() * 9;
    return [48 + Math.cos(angle) * radius, 48 + Math.sin(angle) * radius];
  });
  const inner = rim.map(([x, y]) => [43 + (x - 48) * 0.48, 43 + (y - 48) * 0.54]);
  for (let frame = 0; frame < 5; frame++) {
    ctx.save();
    ctx.translate(frame * 96, 0);
    // Prevent glow from bleeding into adjacent atlas frames.
    ctx.beginPath();
    ctx.rect(0, 0, 96, 96);
    ctx.clip();
    glow(ctx, 48, 48, 48, light + "46");
    ctx.lineWidth = 1.2;
    polygon(ctx, rim, "#121027", light);
    rim.forEach((point, i) => {
      const j = (i + 1) % rim.length;
      polygon(ctx, [point, rim[j], inner[j]], i % 3 ? shadow[variant] : light + "74", light + "57");
      polygon(ctx, [point, inner[j], inner[i]], i % 2 ? "#12162a" : shadow[variant], light + "45");
      polygon(
        ctx,
        [inner[i], inner[j], [40, 49]],
        i % 3 ? shadow[variant] : light + "5f",
        light + "48"
      );
    });
    for (let i = 0; i < frame + 1; i++) {
      const [x, y] = rim[(i * 2) % rim.length];
      const [tx, ty] = inner[(i * 2) % rim.length];
      ctx.lineWidth = 1.2 + frame * 0.26;
      ctx.strokeStyle = i === 0 ? "#fff4ed" : light;
      ctx.shadowColor = light;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(tx, ty);
      ctx.lineTo(tx + 6, ty - 4);
      ctx.lineTo(40, 49);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function createRiftArt(scene: Phaser.Scene): void {
  paintTexture(scene, "rift-sky", 1024, 768, paintSky);
  paintTexture(scene, "rift-eclipse", 600, 568, paintEclipse);
  paintTexture(scene, "ship", 56, 56, paintShip);
  if (!scene.textures.exists("asteroids-large")) {
    ["large", "medium", "small"].forEach((size, index) => {
      const key = `rift-rock-${size}`;
      paintTexture(scene, key, 480, 96, (ctx) => paintRocks(ctx, index));
      scene.textures.addSpriteSheetFromAtlas(`asteroids-${size}`, {
        atlas: key,
        frame: "__BASE",
        frameWidth: 96,
        frameHeight: 96,
      });
    });
  }
  paintTexture(scene, "bullet-neon", 48, 24, (ctx) => {
    ctx.scale(1, 0.55);
    glow(ctx, 30, 21, 22, "#58ffecb8");
    polygon(
      ctx,
      [
        [3, 21],
        [30, 16],
        [44, 21],
        [30, 26],
      ],
      "#67fff3"
    );
    polygon(
      ctx,
      [
        [17, 21],
        [35, 19],
        [43, 21],
        [35, 23],
      ],
      "#ffffff"
    );
  });
  paintTexture(scene, "shard-neon", 48, 48, (ctx) => {
    glow(ctx, 24, 24, 23, "#72fff7b2");
    ctx.lineWidth = 2;
    polygon(
      ctx,
      [
        [24, 8],
        [36, 24],
        [24, 40],
        [12, 24],
      ],
      "#1683a0",
      "#9dfff7"
    );
    polygon(
      ctx,
      [
        [24, 8],
        [24, 24],
        [12, 24],
      ],
      "#ecfff7"
    );
    polygon(
      ctx,
      [
        [24, 24],
        [36, 24],
        [24, 40],
      ],
      "#5af5e6"
    );
  });
}
