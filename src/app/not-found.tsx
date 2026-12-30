import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Brand, ChapterLabel } from '@/components/system';
import { brand, notFound } from '@/content';
import styles from './not-found.module.css';

export const metadata = {
  title: `${notFound.title} — ${brand.fullName}`,
  description: null,
  alternates: null,
  openGraph: null,
  twitter: null,
};

function Dial() {
  return (
    <svg viewBox="0 0 200 200" fill="none" stroke="currentColor">
      <circle cx="100" cy="100" r="99" />
      {Array.from({ length: 60 }, (_, i) => (
        <path
          key={i}
          d={i % 5 ? 'M100 4v6' : 'M100 4v18'}
          strokeWidth={i % 5 ? 1 : 4}
          transform={`rotate(${i * 6} 100 100)`}
        />
      ))}
      <path d="M100 100V52" transform="rotate(122 100 100)" strokeWidth="9" />
      <path d="M100 100V28" transform="rotate(24 100 100)" strokeWidth="5" />
      <g transform="rotate(252 100 100)">
        <path className={styles.hand} d="M100 122V7" strokeWidth="2" />
      </g>
      <circle cx="100" cy="100" r="5" fill="var(--accent)" strokeWidth="3" />
    </svg>
  );
}

export default function NotFound() {
  return (
    <>
      <header className={styles.header}>
        <Brand href="/#overview" />
        <ChapterLabel>{brand.model}</ChapterLabel>
      </header>
      <main className={styles.main}>
        <div className={styles.code} aria-hidden="true">
          {notFound.code[0]}<Dial />{notFound.code[2]}
        </div>
        <h1><span className="sr-only">{notFound.code} </span>{notFound.title}</h1>
        <Link className="action" href="/#overview">
          <ArrowLeft aria-hidden="true" />{notFound.back}
        </Link>
      </main>
    </>
  );
}
