'use client';

import { useState, type PointerEvent } from 'react';
import { ChapterLabel } from '@/components/system';
import { materials, metrics, samples } from '@/content';
import styles from './Materials.module.css';

function reflect(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return;
  const element = event.currentTarget;
  const bounds = element.getBoundingClientRect();
  element.style.setProperty('--light', `${event.clientX - bounds.left}px ${event.clientY - bounds.top}px`);
}

export default function Materials() {
  const [selected, select] = useState(0);

  return (
    <section id="materials" className={styles.chapter} aria-labelledby="materials-title">
      <div className={styles.header}>
        <div>
          <ChapterLabel>03 / {materials.kicker}</ChapterLabel>
          <h2 id="materials-title">{materials.title}</h2>
          <p>{materials.intro}</p>
        </div>
        <div className={styles.selector} role="group" aria-label={materials.compare}>
          {metrics.map(({ name }, index) => (
            <button
              type="button"
              key={name}
              aria-pressed={selected === index}
              onClick={() => select(index)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.strip}>
        {samples.map(({ name, role, values, description }) => (
          <article key={name} className={styles.sample} onPointerMove={reflect}>
            <div className={styles.texture} aria-hidden="true" />
            <div className={styles.details}>
              <div className="micro">{role}</div>
              <h3>{name}</h3>
              <p>{description}</p>
              <div className={styles.reading}>
                {metrics.map((metric, index) => (
                  <div key={metric.name} className={styles.measure} data-current={index === selected}>
                    <span>{metric.name}</span>
                    <strong>{values[index]}</strong>
                    <small>{metric.unit}</small>
                  </div>
                ))}
                <div className={styles.track} aria-hidden="true">
                  <div style={{ transform: `scaleX(${values[selected] / metrics[selected].max})` }} />
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
      <p role="status" className="sr-only">
        {samples.map(({ name, values }) => `${name} ${values[selected]} ${metrics[selected].unit}`).join(', ')}
      </p>
      <div className={styles.notes} id="metric-note">
        {metrics.map(({ name, note }, index) => (
          <p key={name} data-current={index === selected}><b>{name}. </b>{note}</p>
        ))}
        <p>{materials.note}</p>
      </div>
    </section>
  );
}
