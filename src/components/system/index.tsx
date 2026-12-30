import type { ReactNode } from 'react';
import { brand } from '@/content';
import styles from './system.module.css';

export { SoundProvider, SoundToggle } from './Sound';
export { IndexSweep, Reveal } from './Motion';

type Styled = { className?: string };

export function Brand({ href = '#overview', className = '' }: Styled & { href?: string | null }) {
  const mark = (
    <>
      <svg viewBox="0 0 41 35" width="34" height="29" aria-hidden="true">
        <path fill="currentColor" d={brand.logo} />
      </svg>
      {brand.name}
    </>
  );
  const classes = `${styles.brand} ${className}`;
  return href ? (
    <a className={classes} href={href} aria-label={brand.home}>{mark}</a>
  ) : (
    <span className={classes}>{mark}</span>
  );
}

export function ChapterLabel({ children, className = '' }: Styled & { children: ReactNode }) {
  return <div className={`micro ${styles.label} ${className}`}>{children}</div>;
}

export function Rule({ className = '' }: Styled) {
  return <hr className={`${styles.rule} ${className}`} />;
}
