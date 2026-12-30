'use client';

import { inView } from 'motion';
import { useEffect, useRef, type ReactNode } from 'react';

const reducedMotion = '(prefers-reduced-motion: reduce)';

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
        [{ transform: 'translateY(14px)', opacity: .28 }, { transform: 'none', opacity: 1 }],
        { duration: 720, easing: 'cubic-bezier(.2,.7,.24,1)', delay: delay * 1000, fill: 'backwards' },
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
