'use client';

import Image from 'next/image';
import { RotateCw } from 'lucide-react';
import { useState } from 'react';
import { ChapterLabel } from '@/components/system';
import { materials, metrics, samples } from '@/content';
import styles from './Materials.module.css';

export default function Materials() {
  const [selected, select] = useState(0);
  const next = (selected + 1) % metrics.length;
  const current = metrics[selected];

  return (
    <section id="materials" className={styles.chapter} aria-labelledby="materials-title">
      <div className={styles.photo}>
        <Image src="/samples.webp" alt="" fill unoptimized />
      </div>
      <div className={styles.details}>
        <ChapterLabel>03 / {materials.kicker}</ChapterLabel>
        <h2 id="materials-title">{materials.title}</h2>
        <div className={styles.compare}>
          <p>{materials.intro}</p>
          <button
            type="button"
            className={styles.selector}
            aria-label={`${materials.compare} ${current.name}. ${materials.next} ${metrics[next].name}`}
            aria-controls="sample-list metric-note"
            onClick={() => select(next)}
          >
            <span className="sr-only">{materials.compare}</span>
            <span className={styles.metric}>
              {metrics.map(({ name }, index) => (
                <span key={name} data-current={index === selected}>{name}</span>
              ))}
            </span>
            <span className="tool"><RotateCw aria-hidden="true" /></span>
          </button>
        </div>

        <div id="sample-list" className={styles.list}>
          {samples.map(({ name, role, values, description }) => (
            <article key={name} className={styles.sample}>
              <div>
                <div className={`micro ${styles.role}`}>{role}</div>
                <h3>{name}</h3>
                <p>{description}</p>
              </div>
              <div className={styles.reading}>
                {metrics.map(({ name, unit }, index) => (
                  <div key={name} className={styles.measure} data-current={index === selected}>
                    <span className="sr-only">{name}</span>
                    <strong>{values[index]}</strong>
                    <small>{unit}</small>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>

        <p role="status" className="sr-only">
          {current.name}. {samples.map(({ name, values }) => `${name} ${values[selected]} ${current.unit}`).join(', ')}
        </p>
        <div id="metric-note" className={styles.notes}>
          {metrics.map(({ name, note }, index) => (
            <p key={name} data-current={index === selected}>
              <b>{name}. </b>{note} <span>{materials.note}</span>
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
