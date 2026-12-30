'use client';

import { ArrowDown, Layers, Maximize, Moon, Sun, X } from 'lucide-react';
import { useRef, useState } from 'react';
import Orbit from '@/components/orbit/Orbit';
import { ChapterLabel } from '@/components/system';
import Watch from '@/components/watch/Watch';
import { brand, hero } from '@/content';
import Clock from './Clock';
import styles from './Hero.module.css';

function Inspection() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [night, setNight] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [gap, setGap] = useState(100);

  return (
    <>
      <button type="button" className={'micro ' + styles.inspect} aria-label={hero.inspect}
        aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <span className="tool"><Maximize aria-hidden /></span>
        <span>{hero.inspect}</span>
      </button>
      <dialog ref={dialog} className={styles.exhibit} data-night={night} aria-label={brand.model}>
        <button type="button" className={'tool ' + styles.close} aria-label={hero.close}
          onClick={() => dialog.current?.close()}>
          <X aria-hidden />
        </button>
        <div className={styles.watch}>
          <Watch expanded night={night} gap={exploded ? gap / 100 : 0} />
        </div>
        <div className={styles.tools} role="group" aria-label={hero.tools}>
          <span className="micro">{hero.drag}</span>
          <button type="button" className="micro" aria-label={hero.lume} aria-pressed={night}
            onClick={() => setNight(!night)}>
            <span className="tool">{night ? <Sun aria-hidden /> : <Moon aria-hidden />}</span>
            {night ? hero.day : hero.night}
          </button>
          <button type="button" className="micro" aria-controls="explode-panel"
            aria-expanded={exploded} onClick={() => {
              if (!gap) setGap(100);
              setExploded(!exploded);
            }}>
            <span className="tool"><Layers aria-hidden /></span>
            {exploded ? hero.assemble : hero.explode}
          </button>
          <label className={styles.panel} id="explode-panel" hidden={!exploded}>
            <input type="range" id="explode" value={gap} aria-label={hero.separation}
              style={{ backgroundSize: `${gap}% 1px, 100% 1px` }}
              onChange={event => setGap(event.currentTarget.valueAsNumber)} />
            <output htmlFor="explode">{gap}%</output>
          </label>
        </div>
      </dialog>
    </>
  );
}

export default function Hero() {
  return (
    <section id="overview" className={styles.hero} aria-labelledby="model">
      <Orbit />
      <div className={styles.copy}>
        <ChapterLabel className={styles.kicker}>{hero.kicker}</ChapterLabel>
        <h1 className={styles.model} id="model" aria-label={brand.model}>
          <span>{hero.title}</span>
        </h1>
        <p>{hero.subtitle}</p>
        <a className={'micro ' + styles.explore} href="#architecture">
          <span className="tool"><ArrowDown aria-hidden /></span>
          {hero.cta}
        </a>
      </div>
      <Clock />
      <Inspection />
    </section>
  );
}
