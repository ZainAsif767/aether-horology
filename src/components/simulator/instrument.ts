import { Horology } from '@/components/watch/movement.js';
import { specs } from '@/content';

const tau = Math.PI * 2;
const moonRadius = 132;
const powerHours = Number(specs[1].value);
type Context = CanvasRenderingContext2D;

function circle(ctx: Context, radius: number, x = 0, y = 0) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, tau);
}

function ring(ctx: Context, radius: number, color: string | CanvasGradient, width: number) {
  circle(ctx, radius);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function randomSource(seed: number) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}

// Layer granular highlands, smoother lowlands and foreshortened impact scars.
// Only the shadow line needs to be recalculated when the crown moves.
function lunarSurface() {
  const random = randomSource(100);
  const surface = document.createElement('canvas');
  const size = 600;
  surface.width = surface.height = size;
  const ctx = surface.getContext('2d')!;
  const image = ctx.createImageData(size, size);
  const grain = Float32Array.from({ length: 256 * 256 }, () => random() - .5);
  function noise(x: number, y: number) {
    const a = x | 0, b = y | 0;
    const dx = x - a, dy = y - b;
    const p = ((b & 255) << 8) + (a & 255);
    const q = (p + 256) & 65535;
    return (grain[p] * (1 - dx) + grain[(p + 1) & 65535] * dx) * (1 - dy)
      + (grain[q] * (1 - dx) + grain[(q + 1) & 65535] * dx) * dy;
  }
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const x = col / size * 2 - 1, y = row / size * 2 - 1;
      if (x * x + y * y > 1) continue;
      const z = Math.sqrt(1 - x * x - y * y);
      const u = 4 + 4 * x / (1 + z), v = 4 + 4 * y / (1 + z);
      const terrain = noise(u, v) + .55 * noise(u * 2, v * 2)
        + .32 * noise(u * 4, v * 4) + .19 * noise(u * 8, v * 8)
        + .14 * noise(u * 16, v * 16) + .10 * noise(u * 32, v * 32);
      const sea = Horology.clamp((-terrain - y * .25 - .05) * 7);
      const dust = noise(u * 55, v * 55) * 58 + noise(u * 103, v * 103) * 50 + random() * 48;
      const value = (181 - 52 * sea + 62 * terrain + dust) * (.59 + .45 * z - .11 * (x + y));
      const p = 4 * (row * size + col);
      image.data[p] = value;
      image.data[p + 1] = value + 2;
      image.data[p + 2] = value + 6;
      image.data[p + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  ctx.translate(size / 2, size / 2);
  circle(ctx, size / 2);
  ctx.clip();
  for (let i = 0; i < 1900; i++) {
    const angle = random() * tau;
    const distance = Math.sqrt(random());
    const r = 1 + random() ** 8 * 12;
    const x = Math.cos(angle) * distance * size / 2, y = Math.sin(angle) * distance * size / 2;
    ctx.save();
    ctx.translate(x, y);
    const light = ctx.createLinearGradient(-r * .64, -r * .7, r * .64, r * .7);
    light.addColorStop(0, '#fff9');
    light.addColorStop(.18, '#0d1121b5');
    light.addColorStop(.5, '#17203410');
    light.addColorStop(.85, '#fff8');
    light.addColorStop(1, '#0d112170');
    ctx.rotate(angle);
    ctx.scale(Math.sqrt(1 - distance * distance), 1);
    circle(ctx, r);
    ctx.fillStyle = light;
    ctx.globalAlpha = .3 + random() * .5;
    ctx.fill();
    ctx.restore();
  }
  return surface;
}

function moon(ctx: Context, texture: HTMLCanvasElement, phase: number) {
  const r = moonRadius;
  ctx.save();
  circle(ctx, r);
  ctx.clip();
  ctx.drawImage(texture, -r, -r, 2 * r, 2 * r);
  const k = Math.cos(phase * tau) * (phase > .5 ? -1 : 1);
  ctx.beginPath();
  ctx.arc(0, 0, r, tau / 4, -tau / 4, phase > .5);
  ctx.ellipse(0, 0, Math.abs(k) * r, r, 0, -tau / 4, tau / 4, k < 0);
  const shade = ctx.createRadialGradient(-55, -72, 0, -55, -72, r * 1.68);
  shade.addColorStop(0, '#1b242ed1');
  shade.addColorStop(.65, '#080c14e8');
  shade.addColorStop(1, '#020409fa');
  ctx.fillStyle = shade;
  ctx.shadowColor = '#04091550';
  ctx.shadowBlur = 13;
  ctx.fill();
  ctx.restore();
  ring(ctx, r, '#e6edff57', .9);
}

// The chapter ring is marked in hours of remaining power, in six-hour divisions.
function makePlate(pixels: number) {
  const plate = document.createElement('canvas');
  plate.height = plate.width = pixels;
  const ctx = plate.getContext('2d')!;
  ctx.setTransform(pixels / 660, 0, 0, pixels / 660, pixels / 2, pixels / 2);
  const steel = ctx.createConicGradient(-.5, 0, 0);
  ['#292b30', '#96979a', '#1e2227', '#d5d5d2', '#2f3136', '#737985', '#24292d',
    '#e1e1de', '#464b51', '#26282c', '#c5c9cf', '#6b7075', '#292b30']
    .forEach((color, index) => steel.addColorStop(index / 12, color));
  ring(ctx, 291, '#0d1014', 72);
  ring(ctx, 314, steel, 21);
  ring(ctx, 323, '#111318', 2);
  ring(ctx, 305, '#15181a', 3);
  ring(ctx, 302.5, '#888b8f', 1);
  ring(ctx, 255.5, steel, 1.4);
  const random = randomSource(72);
  for (let i = 0; i < 45; i++) ring(ctx, 306 + i / 2.8, random() > .55 ? '#fff3' : '#090c1152', .35);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '500 15px "JetBrains Mono", monospace';
  for (let i = 0; i < powerHours * 2; i++) {
    const angle = tau * i / (powerHours * 2);
    const main = i % 12 === 0;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = main ? '#f5f3ee' : i % 2 ? '#6c7178' : '#a4a9b0';
    ctx.fillRect(main ? -1.1 : -.7, -299, main ? 2.2 : 1.4, main ? 12 : i % 2 ? 4 : 7);
    ctx.restore();
    if (main) {
      ctx.fillStyle = '#ecebe7';
      ctx.fillText(String(i ? i / 2 : powerHours).padStart(2, '0'), Math.sin(angle) * 276, -Math.cos(angle) * 276);
    }
  }
  return plate;
}

export function createInstrument(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const accent = getComputedStyle(canvas).getPropertyValue('--accent').trim();
  let surface: HTMLCanvasElement | undefined;
  let plate: HTMLCanvasElement | undefined;
  return (time: number, reserve: number) => {
    const pixels = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio, 2));
    if (!pixels) return;
    if (pixels !== canvas.width || !plate) {
      canvas.width = canvas.height = pixels;
      plate = makePlate(pixels);
    }
    surface ??= lunarSurface();
    const scale = pixels / 660;
    ctx.setTransform(scale, 0, 0, scale, pixels / 2, pixels / 2);
    ctx.clearRect(-330, -330, 660, 660);
    Horology.simulate(ctx, time, reserve);
    ctx.drawImage(plate, -330, -330, 660, 660);
    ring(ctx, 262, '#363c43', 4);
    ctx.beginPath();
    ctx.arc(0, 0, 262, -tau / 4, tau * (reserve - .25));
    ctx.lineWidth = 4;
    ctx.strokeStyle = accent;
    ctx.stroke();
    const phase = Horology.phase(time);
    moon(ctx, surface, phase);
    const x = 222 * Math.sin(tau * phase), y = -222 * Math.cos(tau * phase);
    const orb = ctx.createRadialGradient(x - 5, y - 6, 1, x - 5, y - 6, 20);
    orb.addColorStop(0, '#fff');
    orb.addColorStop(.45, '#c3c9ce');
    orb.addColorStop(1, '#343940');
    circle(ctx, 12, x, y);
    ctx.fillStyle = orb;
    ctx.fill();
    canvas.dataset.drawn = '';
  };
}
