'use client';

import { ArrowRight } from 'lucide-react';
import { animate } from 'motion';
import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { ChapterLabel, Reveal } from '@/components/system';
import Watch from '@/components/watch/Watch';
import { architecture, layers, specs } from '@/content';
import styles from './Architecture.module.css';

function Closeup() {
  return (
    <div className={styles.closeup}>
      <div className={styles.photo}>
        <Image src="/calibre.webp" alt="" fill unoptimized />
      </div>
      <Reveal className={styles.heading}>
        <ChapterLabel>01 / {architecture.kicker}</ChapterLabel>
        <h2 id="arch-title">{architecture.title}</h2>
      </Reveal>
      <Reveal className={styles.specs} delay={.08}>
        <dl>
          {specs.map(({ label, value, unit }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value} <span>{unit}</span></dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </div>
  );
}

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
  const diagram = useRef<HTMLDivElement>(null);
  const lines = useRef<SVGSVGElement>(null);
  const cancel = useRef<() => void>(() => {});

  // Arm only below the fold, so a direct visit opens at the finished cutaway.
  useEffect(() => {
    const frame = diagram.current!;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    if (preference.matches || location.hash === '#cutaway' || frame.getBoundingClientRect().top < innerHeight) return;
    let opening: ReturnType<typeof animate> | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        if (opening) finish();
        else setDistance(0);
      } else if (!opening && entry.intersectionRatio >= .42) {
        opening = animate(0, 100, {
          duration: 1.15,
          ease: [.38, 0, .2, 1],
          onUpdate: value => setDistance(Math.round(value)),
          onComplete: stop,
        });
      }
    }, { threshold: [0, .42] });
    function stop() {
      observer.disconnect();
      preference.removeEventListener('change', finish);
      opening?.stop();
    }
    function finish() {
      stop();
      setDistance(100);
    }
    cancel.current = stop;
    preference.addEventListener('change', finish);
    observer.observe(frame);
    return stop;
  }, []);

  function separate(value: number) {
    cancel.current();
    setDistance(value);
  }

  // Follow the physical layers on the renderer's clock, including the final settle.
  function align(gap: number) {
    if (!lines.current) return;
    diagram.current?.style.setProperty('--fade', Math.max(0, 12 - gap * 18) + '%');
    Array.from(lines.current.children).forEach((line, i) => {
      const { d, py } = leader(i, gap);
      line.firstElementChild?.setAttribute('d', d);
      line.lastElementChild?.setAttribute('cy', String(py));
    });
  }

  return (
    <div className={styles.assembly}>
      <p className={styles.guide}>{architecture.intro}</p>
      <div className={styles.diagram} ref={diagram}>
        <Watch className={styles.watch} mode="architecture" gap={distance / 100} onGapChange={align} />
        <svg ref={lines} className={styles.leaders} viewBox="0 0 600 600" aria-hidden>
          {layers.map(({ name }, i) => {
            const { d, px, py } = leader(i, 1);
            return (
              <g key={name} data-active={active === i}>
                <path d={d} pathLength="1" />
                <circle cx={px} cy={py} r="4" onClick={() => select(i)} onPointerEnter={hover(i, select)} />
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
      <div className={styles.separation} onPointerDown={() => cancel.current()}>
        <button type="button" className="micro" onClick={() => separate(0)}>{architecture.assembled}</button>
        <input type="range" id="distance" aria-label={architecture.separation} value={distance}
          style={{ '--progress': distance + '%' } as CSSProperties}
          onChange={event => separate(event.currentTarget.valueAsNumber)} />
        <button type="button" className="micro" onClick={() => separate(100)}>{architecture.exploded}</button>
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
      <Closeup />
      <div id="cutaway" className={styles.cutaway}>
        <Diagram active={active} select={select} />
        <Reveal className={styles.index}>
          <div className={styles.layers} role="group" aria-label={architecture.components}>
            <p>{architecture.intro}</p>
            {layers.map(({ name }, i) => (
              <button type="button" key={name} aria-pressed={active === i} aria-controls="explanation"
                onClick={() => select(i)} onFocus={() => select(i)} onPointerEnter={hover(i, select)}>
                <span>{number(i)}</span>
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
      </div>
    </section>
  );
}
