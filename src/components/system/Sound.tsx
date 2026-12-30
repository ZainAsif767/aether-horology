'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { MotionConfig, useInView } from 'motion/react';
import { controls } from '@/content';
import { IndexSweep } from './Motion';
import styles from './system.module.css';

// Two falling sine tones per half-swing, alternating the pitches from app.js.
function startEscapement(audio: AudioContext) {
  const output = audio.createGain();
  output.connect(audio.destination);
  let next = 0;
  let timer: number | undefined;

  function schedule() {
    const now = audio.currentTime;
    const wallTime = Date.now();
    if (next < now) next = now + (125 - wallTime % 125) / 1000;
    while (next < now + .14) {
      const high = Math.round(wallTime / 125 + (next - now) * 8) % 2;
      for (const hz of high ? [3900, 6250] : [3210, 5700]) {
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.frequency.setValueAtTime(hz, next);
        osc.frequency.exponentialRampToValueAtTime(hz * .63, next + .026);
        gain.gain.setValueAtTime(.038, next);
        gain.gain.exponentialRampToValueAtTime(.0001, next + .024);
        osc.connect(gain).connect(output);
        osc.start(next);
        osc.stop(next + .026);
      }
      next += .125;
    }
  }

  function sync() {
    window.clearInterval(timer);
    const quiet = document.hidden || audio.state !== 'running';
    output.gain.value = quiet ? 0 : 1;
    if (quiet) return;
    schedule();
    timer = window.setInterval(schedule, 50);
  }

  sync();
  document.addEventListener('visibilitychange', sync);
  audio.addEventListener('statechange', sync);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener('visibilitychange', sync);
    audio.removeEventListener('statechange', sync);
    output.disconnect();
  };
}

type Sound = { enabled: boolean; toggle: () => void };
const SoundContext = createContext<Sound | null>(null);

export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState(false);
  const stop = useRef<(() => void) | null>(null);

  useEffect(() => () => {
    stop.current?.();
    stop.current = null;
  }, []);

  useEffect(() => {
    if (!error) return;
    const timeout = window.setTimeout(() => setError(false), 3500);
    return () => window.clearTimeout(timeout);
  }, [error]);

  async function toggle() {
    if (stop.current) {
      stop.current();
      stop.current = null;
      setEnabled(false);
      return;
    }

    setError(false);
    let cancelled = false;
    try {
      // Create and resume in the activating user gesture, never on mount.
      const audio = new AudioContext();
      const close = () => {
        cancelled = true;
        void audio.close().catch(() => {});
      };
      stop.current = close;
      await audio.resume();
      if (cancelled) return;
      const disconnect = startEscapement(audio);
      stop.current = () => {
        disconnect();
        close();
      };
      setEnabled(true);
    } catch {
      if (cancelled) return;
      stop.current?.();
      stop.current = null;
      setError(true);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <SoundContext.Provider value={{ enabled, toggle }}>
        <IndexSweep />
        {children}
        <div role="status" className={styles.status}>{error && controls.soundError}</div>
      </SoundContext.Provider>
    </MotionConfig>
  );
}

export function SoundToggle({ compact, className = '' }: { compact?: boolean; className?: string }) {
  const sound = useContext(SoundContext);
  const ref = useRef<HTMLButtonElement>(null);
  const visible = useInView(ref);
  if (!sound) throw new Error('SoundToggle requires SoundProvider');

  return (
    <button
      type="button"
      ref={ref}
      className={`${compact ? 'tool' : styles.labeled} ${styles.sound} ${className}`}
      aria-label={controls.sound}
      aria-pressed={sound.enabled}
      onClick={sound.toggle}
    >
      <span aria-hidden="true" className={styles.meter} data-playing={visible && sound.enabled}>
        <i /><i /><i /><i /><i /><i />
      </span>
      {!compact && <span>{sound.enabled ? controls.soundOn : controls.soundOff}</span>}
    </button>
  );
}
