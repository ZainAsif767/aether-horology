'use client';

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { RotateCcw } from 'lucide-react';
import { ChapterLabel, Reveal, SoundToggle } from '@/components/system';
import { Horology } from '@/components/watch/movement.js';
import { simulator, layers, specs } from '@/content';
import { createInstrument } from './instrument';
import styles from './Simulator.module.css';

const limit = Horology.month * 1440;
const increments: Record<string, number> = {
  ArrowLeft: -60, ArrowRight: 60, ArrowDown: -60, ArrowUp: 60, PageUp: 1440, PageDown: -1440,
};
const date = new Intl.DateTimeFormat('en-GB', { month: 'short', day: 'numeric', year: 'numeric' });
const counter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const pad = (n: number) => String(n).padStart(2, '0');

function Instrument({ time, reserve }: { time: number; reserve: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const draw = useRef<ReturnType<typeof createInstrument> | null>(null);

  useEffect(() => {
    const canvas = ref.current!;
    draw.current = createInstrument(canvas);
    return () => { draw.current = null; };
  }, []);

  useEffect(() => {
    if (time) draw.current?.(time, reserve);
  }, [time, reserve]);

  return (
    <div className={styles.instrument} role="img" aria-label={simulator.watchLabel}>
      <canvas id="sim" ref={ref} aria-hidden />
      <svg viewBox="-330 -330 660 660" className={styles.fallback} aria-hidden>
        <defs>
          <radialGradient id="lunar-light" cx=".3" cy=".3" r=".76">
            <stop stopColor="#faf8f0"/>
            <stop offset=".68" stopColor="#adafb5"/>
            <stop offset="1" stopColor="#353a41"/>
          </radialGradient>
          <filter id="lunar-dust">
            <feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="6" seed="3" />
            <feColorMatrix type="saturate" values="0" />
            <feComposite in2="SourceGraphic" operator="atop"/>
            <feBlend in2="SourceGraphic" mode="multiply" />
          </filter>
        </defs>
        <circle r="320" fill="#101116" stroke="#777a7e" strokeWidth="2" />
        <circle r="290" fill="none" stroke="currentColor" strokeDasharray="2 13.18" strokeWidth="14"/>
        <circle r="262" fill="none" stroke="var(--accent)" strokeWidth="7" />
        <circle r="222" fill="none" stroke="#acb2b9"/>
        <circle cx="-222" r="10" fill="currentColor" />
        <circle r="175" fill="none" stroke="#55575c" strokeWidth="24" strokeDasharray="6 7.74" />
        <circle r="132" fill="url(#lunar-light)" filter="url(#lunar-dust)" />
        <path d="M0 -132a132 132 0 0 1 0 264z" fill="#0c0f17" opacity=".8"/>
      </svg>
    </div>
  );
}

const impulse = Array.from({ length: 64 }, (_, i) => {
  const t = i / 64;
  const swing = Math.sin(t * 39) * Math.exp(-t * 8) + .33 * Math.sin(88 * t) * Math.exp(-t * 9);
  return `L${i} ${(24 - swing * 26).toFixed(1)}`;
}).join('');

function Escapement() {
  return (
    <div className={styles.escapement}>
      <div className={styles.trace}>
        <div>
          <div className="micro">{simulator.escapement}</div>
          <strong>{simulator.rate}</strong>
        </div>
        <svg viewBox="0 0 512 48" preserveAspectRatio="none" aria-hidden>
          <defs>
            <path id="half-swing" d={`M0 24${impulse}L64 24`} fill="none" stroke="var(--accent)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          </defs>
          <g>{Array.from({ length: 9 }, (_, i) => <use key={i} href="#half-swing" x={64 * i} />)}</g>
        </svg>
        <SoundToggle compact />
      </div>
      <p>{simulator.beat}</p>
    </div>
  );
}

export default function Simulator() {
  const section = useRef<HTMLElement>(null);
  const [time, setTime] = useState(0);
  const [minutes, setMinutes] = useState(0);

  useEffect(() => {
    let timer: number;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    function tick() {
      const now = Date.now();
      const interval = preference.matches ? 1000 : 125;
      setTime(now);
      timer = window.setTimeout(tick, interval - now % interval);
    }
    const observer = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (entry.isIntersecting) tick();
    }, { rootMargin: '120px' });
    observer.observe(section.current!);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  function adjust(event: KeyboardEvent<HTMLInputElement>) {
    const step = increments[event.key];
    if (step) {
      event.preventDefault();
      setMinutes(current => Horology.clamp(current + step, 0, limit));
    }
  }

  const future = time ? time + minutes * 60000 : 0;
  const current = new Date(future);
  const phase = Horology.phase(future);
  const illumination = Math.round(50 - 50 * Math.cos(phase * Math.PI * 2));
  const reserve = minutes && minutes % 4320 === 0 ? 0 : 1 - (minutes % 4320) / 4320;
  const offset = `+${Math.floor(minutes / 1440)} d ${pad(Math.floor(minutes / 60) % 24)} h ${pad(Math.floor(minutes) % 60)} min`;
  const clock = future ? [current.getHours(), current.getMinutes(), current.getSeconds()].map(pad).join(':') : '––:––:––';

  return (
    <section id="simulator" ref={section} aria-labelledby="sim-title" className={styles.section}>
      <Reveal className={styles.intro}>
        <ChapterLabel>02 / {simulator.kicker}</ChapterLabel>
        <h2 id="sim-title">{simulator.title}</h2>
        <p>{simulator.intro}</p>
      </Reveal>

      <Instrument time={future} reserve={reserve} />

      <div className={styles.panel}>
        <div className={styles.controls}>
          <div className={styles.time}>
            <div>
              <time dateTime={future ? current.toISOString() : undefined}>{clock}</time>
              <div className="micro">{future ? date.format(current) : '—'}</div>
            </div>
            <button type="button" className="action-outline" onClick={() => setMinutes(0)}>
              <RotateCcw aria-hidden /> {simulator.now}
            </button>
          </div>
          <div className={styles.track} style={{ '--offset': minutes / limit } as CSSProperties}>
            <input
              type="range" id="crown" aria-label={simulator.crown} aria-valuetext={offset}
              aria-describedby="crown-instructions" value={minutes} min="0" max={limit} step="any"
              onChange={event => setMinutes(event.target.valueAsNumber)} onKeyDown={adjust}
            />
          </div>
          <span id="crown-instructions" className="sr-only">{simulator.instructions}</span>
          <div className={`micro ${styles.scale}`}>
            <span>{simulator.now}</span>
            <output htmlFor="crown">{offset}</output>
            <span>{simulator.end}</span>
          </div>
        </div>
        <dl className={styles.readings}>
          <div>
            <dt className="micro">{simulator.phase}</dt>
            <dd>{future ? `${simulator.phases[Math.round(phase * 8) % 8]} · ${illumination}%` : '—'}</dd>
          </div>
          <div>
            <dt className="micro">{simulator.reserve}</dt>
            <dd>{(reserve * Number(specs[1].value)).toFixed(1)} h</dd>
          </div>
          <div className={styles.wheels}>
            <dt className="micro">{simulator.turns}</dt>
            <dd>{simulator.wheels.map((wheel, i) => (
              <span key={wheel}>{wheel} <b>{counter.format(minutes * [1 / 60, 8 / 60, 1][i])}</b></span>
            ))}</dd>
          </div>
        </dl>
        <p className={styles.static}>{layers[1].description} {layers[3].description}</p>
        <p className={styles.note}>{simulator.note}</p>
      </div>
      <Escapement />
    </section>
  );
}
