'use client';

import { ArrowRight } from 'lucide-react';
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { ChapterLabel, Reveal } from '@/components/system';
import Watch from '@/components/watch/Watch';
import { architecture, layers } from '@/content';
import styles from './Architecture.module.css';

// Fixed marker in a 600 × 600 print, followed by its pivot in movement coordinates.
const pivots = [
  [48, 100, -310, -292, 0],
  [552, 177, 212, -53, 18],
  [48, 288, -72, 180, 35],
  [552, 393, 230, 89, 55],
  [48, 500, -300, 230, 107],
];

function leader(index: number, gap: number) {
  const [sx, sy, x, y, z] = pivots[index];
  const tilt = gap * 1.18;
  const px = 300 + 0.435 * x;
  const py = 300 + 0.435 * (y * Math.cos(tilt) + (z - 42) * Math.sin(tilt) + (index - 2) * 218 * gap);
  return { d: `M${sx} ${sy}H${(sx + px) / 2}L${px} ${py}`, px, py };
}

const number = (index: number) => String(index + 1).padStart(2, '0');

function Diagram({ active, select }: { active: number; select: (index: number) => void }) {
  const [distance, setDistance] = useState(100);
  const lines = useRef<SVGSVGElement>(null);

  // Follow the physical layers on the renderer's clock, including the final settle.
  function align(gap: number) {
    if (!lines.current) return;
    Array.from(lines.current.children).forEach((line, i) => {
      const { d, py } = leader(i, gap);
      line.firstElementChild?.setAttribute('d', d);
      line.lastElementChild?.setAttribute('cy', String(py));
    });
  }

  return (
    <div className={styles.assembly}>
      <div className={styles.diagram}>
        <Watch mode="architecture" gap={distance / 100} onGapChange={align} />
        <svg ref={lines} className={styles.leaders} viewBox="0 0 600 600" aria-hidden>
          {layers.map(({ name }, i) => {
            const { d, px, py } = leader(i, 1);
            return (
              <g key={name} data-active={active === i}>
                <path d={d} pathLength="1" />
                <circle cx={px} cy={py} r="5" onClick={() => select(i)} onPointerEnter={hover(i, select)} />
              </g>
            );
          })}
        </svg>
        {layers.map(({ name }, i) => (
          <button className={'tool ' + styles.marker} type="button" key={name}
            style={{ left: pivots[i][0] / 6 + '%', top: pivots[i][1] / 6 + '%' }}
            aria-label={number(i) + ' ' + name} aria-pressed={active === i} aria-controls="explanation"
            onClick={() => select(i)} onFocus={() => select(i)} onPointerEnter={hover(i, select)}>
            {number(i)}
          </button>
        ))}
      </div>
      <div className={styles.separation}>
        <button type="button" className="micro" onClick={() => setDistance(0)}>{architecture.assembled}</button>
        <input type="range" id="distance" aria-label={architecture.separation} value={distance}
          style={{ '--progress': distance + '%' } as CSSProperties}
          onChange={event => setDistance(event.currentTarget.valueAsNumber)} />
        <button type="button" className="micro" onClick={() => setDistance(100)}>{architecture.exploded}</button>
      </div>
    </div>
  );
}

function hover(index: number, select: (index: number) => void) {
  return (event: PointerEvent) => {
    if (event.pointerType === 'mouse') select(index);
  };
}

export default function Architecture() {
  const [active, select] = useState(2);

  return (
    <section id="architecture" aria-labelledby="arch-title" className={styles.chapter}>
      <Reveal className={styles.heading}>
        <ChapterLabel>01 / {architecture.kicker}</ChapterLabel>
        <h2 id="arch-title">{architecture.title}</h2>
        <p>{architecture.intro}</p>
      </Reveal>
      <Diagram active={active} select={select} />
      <Reveal className={styles.index} delay={.06}>
        <div className={styles.layers} role="group" aria-label={architecture.components}>
          {layers.map(({ name }, i) => (
            <button type="button" key={name} aria-pressed={active === i} aria-controls="explanation"
              onClick={() => select(i)} onFocus={() => select(i)} onPointerEnter={hover(i, select)}>
              <span className="micro">{number(i)}</span>
              {name}
              <ArrowRight aria-hidden />
            </button>
          ))}
        </div>
        <div id="explanation" className={styles.explanation} aria-live="polite" aria-atomic="true">
          {layers.map(({ name, title, description }, i) => (
            <div key={name} data-active={active === i}>
              <span className="micro">{number(i)} / {name}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
