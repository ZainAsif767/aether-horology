'use client';

import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Brand, SoundToggle } from '@/components/system';
import { brand, controls, nav, type SectionId } from '@/content';
import styles from './Navigation.module.css';

const configure = nav[nav.length - 1];

export default function Navigation() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<SectionId>();
  const menu = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const sections = nav.map(({id}) => document.getElementById(id));
    function update() {
      let current: SectionId = nav[0].id;
      sections.forEach((section, index) => {
        if (section && section.getBoundingClientRect().top < innerHeight * .46) current = nav[index].id;
      });
      setActive(current);
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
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
    <header ref={header} className={styles.header} onClick={event => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    }}>
      <a className={styles.skip} href="#main">{brand.skip}</a>
      <Brand className={styles.brand} />
      <button type="button" ref={menu} aria-expanded={open} aria-controls="navigation"
        aria-label={open ? controls.closeMenu : controls.openMenu}
        className={styles.menu} onClick={() => setOpen(!open)}>
        {open ? <X aria-hidden /> : <Menu aria-hidden />}
      </button>
      <nav id="navigation" className={styles.links} aria-label={controls.navigation} data-open={open}>
        {nav.slice(0, -1).map(({ id, label }) => (
          <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>{label}</a>
        ))}
      </nav>
      <div className={styles.actions}>
        <SoundToggle className={styles.sound} />
        <a className={'action ' + styles.configure} href={'#' + configure.id}
          aria-current={active === configure.id ? 'location' : undefined}>
          {configure.label} <ArrowUpRight aria-hidden />
        </a>
      </div>
    </header>
  );
}
