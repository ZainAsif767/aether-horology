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
  ctx.fillStyle = token('paper');
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(96, 90);
  ctx.scale(2, 2);
  ctx.fillStyle = accent;
  ctx.fill(new Path2D(brand.logo));
  ctx.restore();
  const heading = token('heading'), mono = token('mono');
  write(brand.name, 202, 150, '700 70px ' + heading, ink, 2);
  write(certificate.title.toUpperCase(), 100, 278, '500 34px ' + mono, muted, 2);
  const [letter, number] = hero.title.split('-');
  const display = '400 544px ' + token('display');
  write(letter, 90, 817, display);
  ctx.fillStyle = accent;
  ctx.fillRect(350, 544, 162, 78);
  write(number, 534, 817, display, ink, -6);
  write(hero.subtitle.toUpperCase(), 100, 922, '500 36px ' + mono, ink, 2);
  rows(record).forEach(([key, value], i) => {
    const y = 986 + i * 94;
    ctx.fillStyle = token('rule');
    ctx.fillRect(100, y, 1030, 2);
    write(key.toUpperCase(), 100, y + 59, '500 32px ' + mono, muted, 2);
    write(value, 438, y + 61, '600 45px ' + heading, ink, -1);
  });
  write(record.id, 99, 1398, '500 47px ' + mono, token('accent-ink'), 2);
  ctx.restore();

  const watch = document.createElement('canvas');
  watch.width = 1500;
  watch.height = 1750;
  const portrait = watch.getContext('2d')!;
  portrait.setTransform(1.08, 0, 0, 1.08, 715, 875);
  Horology.render(portrait, { ...record, roll: 0.36, yaw: 0.32, pitch: 0.17 }, record.date);
  ctx.save();
  ctx.shadowColor = 'rgba(37, 27, 15, .42)';
  ctx.shadowOffsetX = 48;
  ctx.shadowOffsetY = 70;
  ctx.shadowBlur = 90;
  ctx.drawImage(watch, 1010, -125);
  ctx.restore();
}
