'use client';

import { inView } from 'motion';
import { useEffect, useEffectEvent, useRef, type ReactNode } from 'react';
import styles from './system.module.css';

const reducedMotion = '(prefers-reduced-motion: reduce)';

export function IndexSweep({ onDone }: { onDone?: () => void }) {
  const strip = useRef<HTMLDivElement>(null);
  const finish = useEffectEvent(() => {
    document.documentElement.dataset.ready = '';
    window.dispatchEvent(new Event('aether:ready'));
    onDone?.();
  });

  useEffect(() => {
    const preference = matchMedia(reducedMotion);
    const sweep = !preference.matches && strip.current?.animate?.(
      [{ transform: 'translateX(-100%)' }, { transform: 'translateX(100vw)' }],
      { duration: 620, easing: 'cubic-bezier(.27,.65,.38,1)' },
    );
    // Defer even the instant path so the Strict Mode test mount can cancel it.
    const timer = window.setTimeout(() => finish(), sweep ? 620 : 0);
    function stop() {
      if (sweep) sweep.cancel();
    }
    preference.addEventListener('change', stop);
    return () => {
      window.clearTimeout(timer);
      stop();
      preference.removeEventListener('change', stop);
      delete document.documentElement.dataset.ready;
    };
  }, []);

  return <div className={styles.sweep} aria-hidden="true"><div ref={strip} /></div>;
}

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    const preference = matchMedia(reducedMotion);
    // Keep everything visible before hydration, including deep links.
    if (!element || preference.matches || element.getBoundingClientRect().top < innerHeight) return;
    let movement: Animation | undefined;
    const stop = inView(element, () => {
      if (preference.matches || element.matches(':focus-within')) return;
      movement = element.animate?.(
        [{ transform: 'translateY(18px)', opacity: .34 }, { transform: 'none', opacity: 1 }],
        { duration: 490, easing: 'cubic-bezier(.22,1,.36,1)', delay: delay * 1000, fill: 'backwards' },
      );
    });
    const cancel = () => movement?.cancel();
    preference.addEventListener('change', cancel);
    element.addEventListener('focusin', cancel);
    return () => {
      stop();
      cancel();
      preference.removeEventListener('change', cancel);
      element.removeEventListener('focusin', cancel);
    };
  }, [delay]);

  return <div ref={ref} className={className}>{children}</div>;
}
