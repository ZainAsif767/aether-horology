import { useEffect, useState } from 'react';
import { hero, specs } from '@/content';
import styles from './Hero.module.css';

const icons = [
  <g key="frequency">
    <path d="M1 20h8l5-13 9 26 5-13h11"/>
    <path stroke="var(--accent)" d="M17 7h3m0 26h-3"/>
  </g>,
  <g key="reserve">
    <path d="M6.5 30a17 17 0 1 1 27 0M20 3v5M5.3 11.5 9 13.6m25.7-2.1L31 13.6M14 33h12"/>
    <path stroke="var(--accent)" strokeWidth="2.3" d="m21.5 19 6-8"/>
    <circle cx="20" cy="21" r="3"/>
  </g>,
  <g key="water">
    <path d="M2 12q4.5 4 9 0t9 0 9 0 9 0M2 20q4.5 4 9 0t9 0 9 0 9 0M2 28q4.5 4 9 0t9 0 9 0"/>
    <path stroke="var(--accent)" d="M29 28q4.5 -4 9 0"/>
  </g>,
];

function Clock() {
  const [time, setTime] = useState('');
  useEffect(() => {
    let timer: number;
    function tick() {
      const now = new Date();
      setTime([now.getHours(), now.getMinutes(), now.getSeconds()]
        .map(n => String(n).padStart(2, '0')).join(':'));
      timer = window.setTimeout(tick, 1000 - now.getMilliseconds());
    }
    tick();
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className={styles.clock}>
      <dt className="micro">{hero.localTime}</dt>
      <dd>
        <svg width="108" height="36" viewBox="0 0 108 36" fill="none" stroke="var(--accent)" aria-hidden>
          <path key={time} strokeWidth="1.65" d="M0 18h10l4-6 6 12 8-20 8 28 6-21 5 11 3-4h10l4-6 6 12 8-20 8 28 6-21 5 11 3-4h8"/>
        </svg>
        <time dateTime={time || undefined}>{time}</time>
      </dd>
    </div>
  );
}

export default function Specifications() {
  return (
    <dl className={styles.specs}>
      {specs.map(({label, value, unit}, index) => (
        <div key={label}>
          <dt className="micro">{label}</dt>
          <dd>
            <svg aria-hidden viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.8">{icons[index]}</svg>
            {value} {unit}
          </dd>
        </div>
      ))}
      <Clock />
    </dl>
  );
}
