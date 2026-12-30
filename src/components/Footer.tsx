import { ArrowUp } from 'lucide-react';
import { Brand } from '@/components/system';
import { brand, nav } from '@/content';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <Brand className={styles.brand} />
      <span className={`micro ${styles.caption}`}>
        {brand.concept} <span aria-hidden="true">/</span> {brand.model}
      </span>
      <a href={'#' + nav[0].id} className={styles.back}>
        {brand.back} <ArrowUp size={19} strokeWidth={1.8} aria-hidden />
      </a>
    </footer>
  );
}
