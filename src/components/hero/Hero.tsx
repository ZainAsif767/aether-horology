'use client';

import { ArrowDown, Layers, Maximize, Moon, Sun, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ChapterLabel } from '@/components/system';
import Watch from '@/components/watch/Watch';
import { brand, hero } from '@/content';
import Specifications from './Specifications';
import styles from './Hero.module.css';

const [series, number] = hero.title.split('-');

function OverviewWatch() {
  const [night, setNight] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [gap, setGap] = useState(100);
  const layersButton = useRef<HTMLButtonElement>(null);
  const expandButton = useRef<HTMLButtonElement>(null);
  const exhibit = useRef<HTMLDivElement>(null);

  // Keep the live canvas and its current camera in place when expanding.
  useEffect(() => {
    if (!expanded) return;
    const siblings: HTMLElement[] = [];
    let parent: HTMLElement | null = exhibit.current;
    while (parent && parent !== document.body) {
      for (const node of parent.parentElement!.children) {
        if (node instanceof HTMLElement && node !== parent && !node.inert) {
          node.inert = true;
          siblings.push(node);
        }
      }
      parent = parent.parentElement;
    }
    const button = expandButton.current;
    button?.focus({ preventScroll: true });
    return () => {
      siblings.forEach(node => { node.inert = false; });
      button?.focus({ preventScroll: true });
    };
  }, [expanded]);

  useEffect(() => {
    if (!expanded && !exploded) return;
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (expanded) setExpanded(false);
      else if (exhibit.current!.getBoundingClientRect().bottom > 0) {
        setExploded(false);
        layersButton.current?.focus({ preventScroll: true });
      }
    }
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [expanded, exploded]);

  return (
    <div className={styles.exhibit} data-expanded={expanded} data-night={night} ref={exhibit}
      role={expanded ? 'dialog' : undefined} aria-modal={expanded || undefined} aria-label={expanded ? brand.model : undefined}>
      <div className={styles.watch}>
        <Watch expanded={expanded} night={night} gap={exploded ? gap / 100 : undefined} />
      </div>
      <div className={styles.tools} role="group" aria-label={hero.tools}>
        <button type="button" className="tool" aria-label={hero.lume} aria-pressed={night} onClick={() => setNight(!night)}>
          {night ? <Sun aria-hidden /> : <Moon aria-hidden />}
          <span aria-hidden>{night ? hero.day : hero.night}</span>
        </button>
        <button type="button" className="tool" ref={layersButton} aria-controls="explode-panel"
          aria-label={hero.explode} aria-expanded={exploded} onClick={() => {
            if (!gap) setGap(100);
            setExploded(!exploded);
          }}>
          <Layers aria-hidden />
          <span aria-hidden>{exploded ? hero.assemble : hero.explode}</span>
        </button>
        <label className={styles.panel} id="explode-panel" hidden={!exploded}>
          {hero.explode}
          <output htmlFor="explode" className="micro">{gap}%</output>
          <input type="range" id="explode" value={gap} aria-label={hero.separation}
            onChange={event => setGap(event.currentTarget.valueAsNumber)} />
        </label>
        <button type="button" className="tool" ref={expandButton} aria-label={expanded ? hero.close : hero.expand}
          aria-pressed={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? <X aria-hidden /> : <Maximize aria-hidden />}
          <span aria-hidden>{expanded ? hero.close : hero.expand}</span>
        </button>
      </div>
      {!exploded && (
        <div aria-hidden className={'micro ' + styles.hint}>
          <svg viewBox="0 0 30 24" width="27" height="22" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M23 8c3 1 5 2 5 4 0 3-6 5-13 5S2 15 2 12c0-2 3-4 7-4M19 14l-4 3 4 3"/>
            <path d="M15 3v8" strokeDasharray="2 2"/>
          </svg>
          {hero.drag}
        </div>
      )}
    </div>
  );
}

export default function Hero() {
  return (
    <section id="overview" className={styles.hero} aria-labelledby="model">
      <div className={styles.frame}>
        <div className={styles.copy}>
          <ChapterLabel className={styles.kicker}>{hero.kicker}</ChapterLabel>
          <h1 className={styles.model} id="model" aria-label={brand.model}>
            {series}<span>-</span>{number}
          </h1>
          <p>{hero.subtitle}</p>
          <a className={'action ' + styles.explore} href="#architecture">
            {hero.cta} <ArrowDown aria-hidden />
          </a>
        </div>
        <OverviewWatch />
      </div>
      <Specifications />
    </section>
  );
}
