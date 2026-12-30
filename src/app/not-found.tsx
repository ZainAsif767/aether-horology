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

export default function NotFound() {
  return (
    <div className={styles.sky}>
      <header className={styles.header}>
        <Brand href="/#overview" />
        <ChapterLabel>{brand.model}</ChapterLabel>
      </header>
      <main className={styles.main}>
        <div className={styles.code} aria-hidden="true">
          {notFound.code[0]}<span className={styles.moon} />{notFound.code[2]}
        </div>
        <h1><span className="sr-only">{notFound.code} </span>{notFound.title}</h1>
        <Link className="action-outline" href="/#overview">
          <ArrowLeft aria-hidden="true" />{notFound.back}
        </Link>
      </main>
    </div>
  );
}
