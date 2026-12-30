import { brand, certificate, finishes, hero, straps } from '@/content';
import { Horology } from '@/components/watch/movement.js';

export type RecordOfIssue = { finish: number; strap: number; id: string; date: number };
const key = 'aether-x01';
const format = new Intl.DateTimeFormat('en-GB', { month: 'short', day: 'numeric', year: 'numeric' });

export function readRecord() {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function parseRecord(value: string | null): RecordOfIssue | undefined {
  if (!value) return;
  try {
    const saved = JSON.parse(value);
    if (saved && typeof saved.id === 'string' && /^AX01-(?:[A-F0-9]{4}-){3}[A-F0-9]{4}$/.test(saved.id) &&
        Number.isFinite(saved.date) && Number.isFinite(new Date(saved.date).valueOf()) &&
        Number.isInteger(saved.finish) && finishes[saved.finish] &&
        Number.isInteger(saved.strap) && straps[saved.strap]) {
      return saved;
    }
  } catch {
    // Ignore invalid JSON from a previous visit.
  }
}

export function issue(finish: number, strap: number, previous?: RecordOfIssue) {
  let record = previous;
  if (!record || record.finish !== finish || record.strap !== strap) {
    const groups = crypto.getRandomValues(new Uint16Array(4));
    const id = 'AX01-' + Array.from(groups, n => n.toString(16).padStart(4, '0')).join('-').toUpperCase();
    record = { finish, strap, id, date: Date.now() };
  }
  try {
    localStorage.setItem(key, JSON.stringify(record));
    return { record, saved: true };
  } catch {
    return { record, saved: false };
  }
}

export function rows(record: RecordOfIssue) {
  return [
    [certificate.finish, finishes[record.finish]],
    [certificate.strap, straps[record.strap]],
    [certificate.issued, format.format(record.date)],
  ];
}

export async function downloadProof(canvas: HTMLCanvasElement, serial: string) {
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error(certificate.error);
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = serial + '.png';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

export function drawProof(canvas: HTMLCanvasElement, record: RecordOfIssue) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const tokens = getComputedStyle(document.documentElement);
  const token = (key: string) => tokens.getPropertyValue('--' + key).trim();
  const ink = token('ink'), accent = token('accent'), muted = token('muted');
  function write(text: string, x: number, y: number, font: string, color = ink, tracking = 0) {
    ctx!.font = font;
    ctx!.letterSpacing = tracking + 'px';
    ctx!.fillStyle = color;
    ctx!.fillText(text, x, y);
  }

  ctx.save();
  const ground = ctx.createLinearGradient(1080, 0, 2480, 1500);
  ground.addColorStop(0, token('paper'));
  ground.addColorStop(1, token('stock'));
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(126, 112);
  ctx.scale(2, 2);
  ctx.fillStyle = ink;
  ctx.fill(new Path2D(brand.logo));
  ctx.restore();
  const body = token('body'), display = token('display');
  write(brand.name, 246, 165, '570 52px ' + body, ink, 14);
  ctx.fillStyle = accent;
  ctx.fillRect(130, 335, 94, 3);
  write(certificate.title.toUpperCase(), 265, 348, '600 32px ' + body, ink, 4.5);
  write(hero.title, 111, 705, '400 366px ' + display, ink, -16);
  write(hero.subtitle, 128, 813, '400 51px ' + body, muted);
  rows(record).forEach(([key, value], i) => {
    const y = 914 + i * 112;
    ctx.fillStyle = token('rule');
    ctx.fillRect(130, y, 990, 2);
    write(key.toUpperCase(), 130, y + 70, '600 30px ' + body, muted, 4.5);
    ctx.textAlign = 'right';
    write(value, 1120, y + 73, '400 47px ' + display, ink, -1);
    ctx.textAlign = 'left';
  });
  write(record.id, 127, 1380, '400 43px ' + token('mono'), token('accent-ink'), 2);
  ctx.restore();

  const watch = document.createElement('canvas');
  watch.width = 1500;
  watch.height = 1750;
  const portrait = watch.getContext('2d')!;
  portrait.setTransform(1.08, 0, 0, 1.08, 715, 875);
  Horology.render(portrait, { ...record, roll: 0.36, yaw: 0.32, pitch: 0.17 }, record.date);
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, .78)';
  ctx.shadowOffsetX = 48;
  ctx.shadowOffsetY = 70;
  ctx.shadowBlur = 90;
  ctx.drawImage(watch, 1010, -125);
  ctx.restore();
}
