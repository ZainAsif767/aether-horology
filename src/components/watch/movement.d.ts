export interface Camera {
  gap?: number;
  night?: boolean;
  strap?: number;
  finish?: number;
  pitch?: number;
  roll?: number;
  yaw?: number;
  orbitExploded?: boolean;
}

export declare const Horology: {
  render(ctx: CanvasRenderingContext2D, view: Camera, ms: number, incremental?: boolean): number;
  phase(ms: number): number;
  month: number;
  simulate(ctx: CanvasRenderingContext2D, ms: number, reserve: number): void;
  specimen(ctx: CanvasRenderingContext2D, kind: number): void;
  clamp(value: number, min?: number, max?: number): number;
};
