'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { hero } from '@/content';
import styles from './Orbit.module.css';

export default function Orbit() {
  const scene = useRef<HTMLDivElement>(null);
  const landscape = useRef<HTMLDivElement>(null);
  const watch = useRef<HTMLDivElement>(null);
  const reflection = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = scene.current!;
    const moon = landscape.current!;
    const casework = watch.current!;
    const light = reflection.current!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let frame = 0;
    let lastFrame = 0;
    let x = 0, y = 0, targetX = 0, targetY = 0;

    function draw(now: number) {
      frame = 0;
      const { top, height } = stage.getBoundingClientRect();
      const depth = Math.min(1, Math.max(0, -top / height));
      const elapsed = lastFrame ? now - lastFrame : 16;
      const ease = 1 - Math.exp(-elapsed / 220);
      x += (targetX - x) * ease;
      y += (targetY - y) * ease;

      moon.style.transform = `translate(${-5 * x}px,${height * depth * .35 - 4 * y}px) scale(${1 + depth * .085})`;
      casework.style.transform = `translate(${x * 13}px,${y * 10 + height * depth * .12}px)
        rotate(${x * 1.6 - depth * 7}deg) scale(${1 + depth * .2})`;
      stage.style.opacity = String(1 - depth ** 1.65);
      light.style.transform = `translate3d(${36 * x + 74 * depth}%,${18 * y}%,0)`;

      const moving = Math.abs(targetX - x) + Math.abs(targetY - y) > .001;
      lastFrame = moving ? now : 0;
      if (moving) requestDraw();
    }

    function requestDraw() {
      if (visible && !reduce.matches && !frame) frame = requestAnimationFrame(draw);
    }

    function point(event: PointerEvent) {
      if (event.pointerType === 'touch' || !visible || reduce.matches) return;
      targetX = event.clientX / window.innerWidth * 2 - 1;
      targetY = event.clientY / window.innerHeight * 2 - 1;
      requestDraw();
    }

    function release() {
      targetX = targetY = 0;
      requestDraw();
    }

    function update() {
      cancelAnimationFrame(frame);
      frame = lastFrame = 0;
      if (reduce.matches || !visible) {
        x = y = targetX = targetY = 0;
        if (reduce.matches) {
          for (const layer of [stage, moon, casework, light]) layer.removeAttribute('style');
        }
      } else requestDraw();
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(stage);
    reduce.addEventListener('change', update);
    window.addEventListener('scroll', requestDraw, { passive: true });
    window.addEventListener('resize', requestDraw);
    window.addEventListener('pointermove', point, { passive: true });
    document.addEventListener('pointerleave', release);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      reduce.removeEventListener('change', update);
      window.removeEventListener('scroll', requestDraw);
      window.removeEventListener('resize', requestDraw);
      window.removeEventListener('pointermove', point);
      document.removeEventListener('pointerleave', release);
    };
  }, []);

  return (
    <div className={styles.scene} ref={scene}>
      <div className={styles.landscape} ref={landscape}>
        <Image className={styles.terrain} src="/orbit.webp" width={1672} height={941}
          alt="" unoptimized loading="eager" />
      </div>
      <div className={styles.anchor}>
        <div className={styles.watch} ref={watch}>
          <div className={styles.arrival}>
            <Image className={styles.timepiece} src="/timepiece.webp" width={1086} height={1448}
              alt={hero.watchAlt} unoptimized fetchPriority="high" loading="eager" />
            <div className={styles.crystal}>
              <div className={styles.reflection} ref={reflection} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
