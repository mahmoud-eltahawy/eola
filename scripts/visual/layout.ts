/** Shared layout of the visual-regression composite: used by the browser harness and the runner. */
export interface Viewport {
  readonly name: string;
  readonly width: number;
  readonly height: number;
  /** Rendered frame is scaled by this factor when composited (the aspect ratio is unchanged). */
  readonly scale: number;
}

export const TIMESTAMPS = [0.25, 0.5, 0.85] as const;
export const DESKTOP: Viewport = { name: 'desktop', width: 1280, height: 800, scale: 0.4 };
export const MOBILE: Viewport = { name: 'mobile', width: 390, height: 844, scale: 0.5 };
export const VIEWPORTS: readonly Viewport[] = [DESKTOP, MOBILE];
export const HEADER = 34;
export const CAPTION = 18;
export const GAP = 8;

export const cellWidth = (v: Viewport): number => Math.round(v.width * v.scale);
export const cellHeight = (v: Viewport): number => Math.round(v.height * v.scale);

export const columnWidth = (v: Viewport): number => cellWidth(v) * TIMESTAMPS.length + GAP * (TIMESTAMPS.length - 1);

export function compositeSize(): { readonly width: number; readonly height: number } {
  const tall = Math.max(...VIEWPORTS.map((v) => (cellHeight(v) + CAPTION) * TIMESTAMPS.length));
  return { width: columnWidth(DESKTOP) + GAP + columnWidth(MOBILE), height: HEADER + tall };
}
