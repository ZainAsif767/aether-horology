import { useEffect, useRef, useState } from 'react';
import { hero } from '@/content';
import styles from './Hero.module.css';

export default function Clock() {
  const label = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState('');

  useEffect(() => {
    let timer: number;
    function tick() {
      const now = new Date();
      setTime([now.getHours(), now.getMinutes(), now.getSeconds()]
        .map(n => String(n).padStart(2, '0')).join(':'));
      timer = window.setTimeout(tick, 1000 - now.getMilliseconds());
    }
    const observer = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (entry.isIntersecting) tick();
    });
    observer.observe(label.current!);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div className={'micro ' + styles.clock} ref={label}>
      <time dateTime={time || undefined}>{time}</time>
      {hero.localTime}
    </div>
  );
}
