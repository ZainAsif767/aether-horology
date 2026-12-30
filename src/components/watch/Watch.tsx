"use client";

import { useEffect, useRef } from "react";
import { architecture, configure, hero } from "@/content";
import { Horology } from "./movement.js";
import styles from "./Watch.module.css";

export type WatchProps = {
  mode?: "hero" | "architecture" | "configure";
  className?: string;
  label?: string;
  gap?: number;
  expanded?: boolean;
  night?: boolean;
  finish?: number;
  strap?: number;
  onGapChange?: (value: number) => void;
};

const cameras = {
  hero: { yaw: 0.46, pitch: 0.205, roll: 0.52 },
  architecture: { yaw: 0, pitch: 0, roll: 0 },
  configure: { yaw: 0.12, pitch: 0.03, roll: -0.12 },
};
const { clamp } = Horology;
const ease = (from: number, to: number, mix: number) =>
  Math.abs(to - from) < 0.0005 ? to : from + mix * (to - from);

function ChapterRing() {
  return (
    <svg className={styles.ring} viewBox="-700 -700 1400 1400" aria-hidden="true" fill="none" stroke="currentColor">
      <circle r="591" opacity=".42" strokeWidth="1.4"/>
      <circle r="538" opacity=".5" strokeDasharray="3 9" strokeWidth="1.3"/>
      <g transform="rotate(-90)">
        <circle r="574" pathLength="240" strokeDasharray=".08 .92" strokeWidth="10" opacity=".6"/>
        <circle r="569" pathLength="60" strokeDasharray=".032 .968" strokeWidth="20"/>
        <circle r="565" pathLength="12" strokeDasharray=".009 .991" strokeWidth="38"/>
      </g>
      {[0, 90, 180, 270].map(angle => (
        <path key={angle} transform={`rotate(${angle})`} strokeWidth="1.6" d="M-591 0h-61m16 -10v20M-475 -440h28m-14 -14v28"/>
      ))}
      {[5,10,20,25,35,40,50,55].map(n => (
        <text key={n} fill="currentColor" stroke="none" textAnchor="middle" dominantBaseline="central"
          transform={`rotate(${n * 6}) translate(0 -620) rotate(${-n * 6})`}>{String(n).padStart(2, "0")}</text>
      ))}
      <g data-hand="" transform="rotate(-111.86)" stroke="var(--accent)">
        <path strokeWidth="4" d="M-540 -240 A591 591 0 0 1 0 -591"/>
        <path fill="var(--accent)" d="M-10 -604H10L0 -579Z"/>
        <path strokeWidth="4" d="M0 -608v65"/>
      </g>
    </svg>
  );
}

// Cache a low-resolution contact shadow. Only the silhouette matters, so the
// moving gear train never forces a new blur while the camera is stationary.
function shadow(ctx: CanvasRenderingContext2D, source: HTMLCanvasElement, size: number) {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);
  const unit = size * width / source.width;
  for (const [x, y, blur, alpha] of [[0.055, 0.086, 0.09, 0.46], [0.016, 0.018, 0.022, 0.47]]) {
    ctx.shadowBlur = unit * blur;
    ctx.shadowColor = `rgba(32, 25, 14, ${alpha})`;
    ctx.shadowOffsetX = width + x * unit;
    ctx.shadowOffsetY = y * unit;
    ctx.drawImage(source, -width, 0, width, height);
  }
}

export default function Watch(props: WatchProps) {
  const { mode = "hero", className, label, expanded, night } = props;
  const root = useRef<HTMLDivElement>(null);
  const current = useRef(props);
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    current.current = props;
    redraw.current();
  }, [props]);

  useEffect(() => {
    const frame = root.current!;
    const face = frame.querySelector<HTMLCanvasElement>("[data-face]")!;
    const ctx = face.getContext("2d");
    const backing = frame.querySelector<HTMLCanvasElement>("[data-shadow]")!;
    const shade = backing.getContext("2d");
    if (!ctx || !shade) return;
    const scale = frame.querySelector<HTMLElement>("[data-scale]")!;
    const hand = frame.querySelector<SVGGElement>("[data-hand]");
    const home = cameras[mode];
    const diagram = mode === "architecture";
    const target = { ...home };
    const view = { ...home, gap: current.current.gap ?? (diagram ? 1 : 0), orbitExploded: mode === "hero" };
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const controller = new AbortController();
    const { signal } = controller;

    let visible = false, dirty = true, raf = 0, timer = 0, last = 0, size = 0, silhouette = "";
    let start: { id: number; x: number; y: number; yaw: number; pitch: number } | undefined;
    const draw = (stamp: number) => {
      raf = 0;
      if (!visible || document.hidden || !size) return;
      const dt = stamp - last;
      const still = reduced.matches;
      const { expanded, gap, finish, strap, night, onGapChange } = current.current;
      if (dirty || dt >= 15) {
        dirty = false;
        last = stamp;
        const mix = still ? 1 : 1 - Math.exp(-Math.min(dt, 100) / 60);
        const scroll = mode === "hero" && gap == null && !expanded && !still
          ? clamp((innerHeight * 0.08 - frame.getBoundingClientRect().top) / frame.clientHeight)
          : 0;
        const before = view.gap;
        view.gap = ease(before, gap ?? (diagram ? 1 : clamp((scroll - 0.14) * 1.6)), mix);
        view.pitch = ease(view.pitch, clamp(target.pitch + scroll * 0.56, -0.95, 1.08), mix);
        view.yaw = ease(view.yaw, target.yaw, mix);
        // The canvas extends 10% beyond each vertical edge. Let the separated
        // layers fill a portrait screen while retaining clearance for the crown.
        const separated = expanded ? Math.min(size * 0.92, face.height * 0.45) : size * 0.65;
        const diameter = mode === "hero" ? size + (separated - size) * view.gap : size;
        const ratio = diameter / 920;
        ctx.setTransform(ratio, 0, 0, ratio, face.width / 2, face.height / 2);
        const angle = Horology.render(ctx, { ...view, finish, strap, night }, Date.now(), true);
        const key = [diameter, view.pitch, view.yaw, view.gap, strap].join();
        if (key !== silhouette) {
          shadow(shade, face, diameter);
          scale.style.opacity = String(clamp(1 - 2.6 * view.gap));
          silhouette = key;
        }
        if (hand) hand.setAttribute("transform", `rotate(${angle * 180 / Math.PI})`);
        if (!frame.hasAttribute("data-live")) frame.setAttribute("data-live", "");
        if (before !== view.gap) onGapChange?.(view.gap);
      }
      if (still) timer = window.setTimeout(schedule, 1000 - Date.now() % 1000);
      else raf = requestAnimationFrame(draw);
    };
    function schedule() {
      clearTimeout(timer);
      dirty = true;
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(draw);
    }
    redraw.current = schedule;
    const resize = new ResizeObserver(() => {
      const w = face.clientWidth, h = face.clientHeight;
      if (!w || !h) return;
      const minimum = diagram && w < 520 ? 2 : 1.6;
      const ratio = Math.min(2, Math.max(devicePixelRatio, minimum), 2048 / Math.max(w, h));
      face.width = Math.round(w * ratio);
      face.height = Math.round(h * ratio);
      if (diagram) ctx.imageSmoothingQuality = "medium";
      backing.width = Math.round(w * 0.45);
      backing.height = Math.round(h * 0.45);
      size = scale.getBoundingClientRect().width * ratio;
      silhouette = "";
      schedule();
    });
    resize.observe(face);
    resize.observe(scale);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(frame);
    document.addEventListener("visibilitychange", schedule, { signal });
    reduced.addEventListener("change", schedule, { signal });

    if (!diagram) {
      const orient = (yaw: number, pitch: number) => {
        target.yaw = clamp(yaw, -1.08, 1.08);
        target.pitch = clamp(pitch, -0.95, 0.95);
        schedule();
      };
      face.addEventListener("pointerdown", event => {
        if (start || !event.isPrimary || event.button !== 0) return;
        face.setPointerCapture(event.pointerId);
        start = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw: target.yaw, pitch: target.pitch };
      }, { signal });
      face.addEventListener("pointermove", event => {
        if (!start || start.id !== event.pointerId) return;
        const speed = 3.6 / Math.min(face.clientWidth, face.clientHeight);
        orient(start.yaw - (event.clientX - start.x) * speed, start.pitch - (event.clientY - start.y) * speed);
        view.yaw = target.yaw;
        view.pitch = target.pitch;
      }, { signal });
      face.addEventListener("lostpointercapture", () => { start = undefined; }, { signal });
      face.addEventListener("dblclick", () => orient(home.yaw, home.pitch), { signal });
      face.addEventListener("keydown", event => {
        switch (event.key) {
          case "Home": orient(home.yaw, home.pitch); break;
          case "ArrowLeft": orient(target.yaw + 0.13, target.pitch); break;
          case "ArrowRight": orient(target.yaw - 0.13, target.pitch); break;
          case "ArrowUp": orient(target.yaw, target.pitch + 0.13); break;
          case "ArrowDown": orient(target.yaw, target.pitch - 0.13); break;
          default: return;
        }
        event.preventDefault();
      }, { signal });
    }
    return () => {
      controller.abort();
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      observer.disconnect();
      resize.disconnect();
      frame.removeAttribute("data-live");
    };
  }, [mode]);

  return (
    <div ref={root} className={`${styles.frame} ${className ?? ""}`} data-mode={mode} data-night={night} data-expanded={expanded}>
      <div data-scale="" className={styles.scale}>{mode === "hero" && <ChapterRing/>}</div>
      <div aria-hidden="true" className={styles.poster}/>
      <canvas data-shadow="" className={styles.shadow} aria-hidden="true"/>
      <canvas data-face="" role="img" className={styles.face} tabIndex={mode === "architecture" ? undefined : 0}
        aria-label={label ?? { hero, architecture, configure }[mode].watchLabel}/>
    </div>
  );
}
