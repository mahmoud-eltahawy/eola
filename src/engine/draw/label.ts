import * as THREE from 'three';
import { clamp } from '~/core/math';
import type { G, Pt } from '../types';
import { HALF_HEIGHT, worldPerPixel } from '../view';

/** Smallest on-screen text height we accept before growing a label (short canvases need more). */
const MIN_TEXT_PX_SHORT = 14;
const MIN_TEXT_PX_TALL = 11;
const SHORT_CANVAS_PX = 500;
/** Labels may not grow wider than this (the visible box is at least ±8). */
const MAX_LABEL_WIDTH = 10;

const minTextPx = (g: G): number => (g.size.height < SHORT_CANVAS_PX ? MIN_TEXT_PX_SHORT : MIN_TEXT_PX_TALL);

export interface LabelOpts {
  readonly fontSize?: number;
  readonly scale?: readonly [number, number];
  /** Minimum on-screen text height; 0 keeps the authored scale for decorative labels. */
  readonly minPx?: number;
}

interface Surface {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
}

/** Offscreen canvas at the stage's DPR (drawn in CSS pixels: the context is pre-scaled). */
function canvas2d(g: G, w: number, h: number): Surface | undefined {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(w * g.dpr));
  canvas.height = Math.max(1, Math.ceil(h * g.dpr));
  const ctx = canvas.getContext('2d');
  if (ctx === null) {
    g.report('2D canvas context unavailable: labels are hidden');
    return undefined;
  }
  ctx.scale(g.dpr, g.dpr);
  return { canvas, ctx };
}

/** Texture for `key`, drawn once and reused across frames by the stage's cache. */
function texture(g: G, key: string, w: number, h: number, draw: (surface: Surface) => void): THREE.CanvasTexture | undefined {
  return g.texture(key, () => {
    const surface = canvas2d(g, w, h);
    if (surface === undefined) return undefined;
    draw(surface);
    const tex = new THREE.CanvasTexture(surface.canvas);
    tex.minFilter = THREE.LinearFilter;
    return tex;
  });
}

function place(g: G, tex: THREE.CanvasTexture, pos: Pt, sx: number, sy: number): void {
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(sx, sy, 1);
  sprite.position.set(pos[0], pos[1], pos[2] ?? 0);
  g.scene.add(sprite);
  g.track(mat);
}

/** Keep a 2D label's sprite inside the guaranteed ±8 box (3D has a perspective view). */
function insideBox(g: G, pos: Pt, sx: number, sy: number): Pt {
  if (g.camera !== '2d') return pos;
  const x = clamp(pos[0], -HALF_HEIGHT + sx / 2, HALF_HEIGHT - sx / 2);
  const y = clamp(pos[1], -HALF_HEIGHT + sy / 2, HALF_HEIGHT - sy / 2);
  return pos[2] === undefined ? [x, y] : [x, y, pos[2]];
}

export function addLabel(g: G, text: string, pos: Pt, color: string, opts: LabelOpts = {}): void {
  const fontSize = opts.fontSize ?? 64;
  const tex = texture(g, `label|${g.dpr}|${color}|${fontSize}|${text}`, 512, 128, ({ ctx }) => {
    ctx.font = `600 ${fontSize}px "Georgia", serif`;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 64);
  });
  if (tex === undefined) return;
  const [baseX, baseY] = opts.scale ?? [2, 0.5];
  const wpp = worldPerPixel(g.size.width, g.size.height);
  // Grow the sprite until the text is readable; the texture is 128 tall and the text em is fontSize.
  const minPx = opts.minPx ?? minTextPx(g);
  let sy = Math.max(baseY, (minPx * wpp * 128) / fontSize);
  let sx = baseX * (sy / baseY);
  if (sx > MAX_LABEL_WIDTH) {
    const shrink = MAX_LABEL_WIDTH / sx;
    sx *= shrink;
    sy *= shrink;
  }
  place(g, tex, insideBox(g, pos, sx, sy), sx, sy);
}

export interface MatrixLabelOpts {
  readonly cellW?: number;
  readonly rowH?: number;
  readonly fontSize?: number;
  /** World units per matrix row. */
  readonly rowHeight?: number;
}

/** Bracketed column vector / matrix drawn on the canvas. */
export function addMatrixLabel(
  g: G, rows: readonly (readonly (string | number)[])[], pos: Pt, color: string, opts: MatrixLabelOpts = {},
): void {
  const R = rows.length;
  const C = rows[0]?.length ?? 0;
  if (R === 0 || C === 0) return;
  const cw = opts.cellW ?? 96;
  const rh = opts.rowH ?? 72;
  const fontSize = opts.fontSize ?? 46;
  const pad = 22;
  const bx = 12;
  const W = C * cw + 2 * (pad + bx);
  const H = R * rh + 2 * pad;
  const key = `matrix|${g.dpr}|${color}|${fontSize}|${cw}|${rh}|${rows.map((r) => r.join(',')).join(';')}`;
  const tex = texture(g, key, W, H, ({ ctx }) => {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 5;
    ctx.lineCap = 'square';
    ctx.font = `600 ${fontSize}px "Georgia", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    rows.forEach((row, i) => {
      row.forEach((v, j) => {
        ctx.fillText(String(v).replace(/^-/, '\u2212'), pad + bx + cw * (j + 0.5), pad + rh * (i + 0.5));
      });
    });
    const arm = 16;
    ctx.beginPath();
    ctx.moveTo(bx + arm, 8); ctx.lineTo(bx, 8); ctx.lineTo(bx, H - 8); ctx.lineTo(bx + arm, H - 8);
    ctx.moveTo(W - bx - arm, 8); ctx.lineTo(W - bx, 8); ctx.lineTo(W - bx, H - 8); ctx.lineTo(W - bx - arm, H - 8);
    ctx.stroke();
  });
  if (tex === undefined) return;
  const wpp = worldPerPixel(g.size.width, g.size.height);
  const minK = (minTextPx(g) * wpp) / fontSize;
  const k = Math.min(MAX_LABEL_WIDTH / W, Math.max((opts.rowHeight ?? 0.9) / rh, minK));
  place(g, tex, insideBox(g, pos, W * k, H * k), W * k, H * k);
}
