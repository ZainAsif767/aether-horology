'use client';

import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Brand, SoundToggle } from '@/components/system';
import { brand, controls, nav, type SectionId } from '@/content';
import styles from './Navigation.module.css';

const configure = nav[nav.length - 1];

export default function Navigation() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<SectionId>(nav[0].id);
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const sections = nav.map(({ id }) => document.getElementById(id));
    let frame = 0;
    function update() {
      frame = 0;
      let current: SectionId = nav[0].id;
      sections.forEach((section, index) => {
        if (section && section.getBoundingClientRect().top < innerHeight * .46) current = nav[index].id;
      });
      setActive(current);
      setScrolled(scrollY > 16);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const { signal } = controller;
    function outside(event: Event) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    const desktop = window.matchMedia('(width >= 1090px)');
    desktop.addEventListener('change', () => setOpen(false), { signal });
    window.addEventListener('hashchange', () => setOpen(false), { signal });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        menu.current?.focus();
      }
    }, { signal });
    document.addEventListener('focusin', outside, { signal });
    document.addEventListener('pointerdown', outside, { signal });
    return () => controller.abort();
  }, [open]);

  return (
    <header
      ref={header}
      data-scrolled={scrolled}
      data-open={open}
      className={styles.header}
      onClick={event => {
        if (open && event.target === event.currentTarget) {
          setOpen(false);
          menu.current?.focus();
        }
        if ((event.target as Element).closest('a')) setOpen(false);
      }}
    >
      <a className={styles.skip} href="#main">{brand.skip}</a>
      <Brand className={styles.brand} />
      <button
        type="button"
        ref={menu}
        aria-expanded={open}
        aria-controls="navigation"
        aria-label={open ? controls.closeMenu : controls.openMenu}
        className={styles.menu}
        onClick={() => setOpen(!open)}
      />
      <nav id="navigation" className={styles.links} aria-label={controls.navigation}>
        {nav.slice(0, -1).map(({ id, label }) => (
          <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>
            {label}
          </a>
        ))}
      </nav>
      <div className={styles.actions}>
        <SoundToggle className={styles.sound} />
        <a
          className={'action-outline ' + styles.configure}
          href={'#' + configure.id}
          aria-current={active === configure.id ? 'location' : undefined}
        >
          {configure.label} <ArrowUpRight aria-hidden />
        </a>
      </div>
    </header>
  );
}
