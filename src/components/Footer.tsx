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
      <a href={'#' + nav[0].id} className={`micro ${styles.back}`}>
        {brand.back} <span className="tool"><ArrowUp aria-hidden /></span>
      </a>
    </footer>
  );
}
