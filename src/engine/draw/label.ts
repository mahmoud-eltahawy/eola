import * as THREE from 'three';
import type { G, Pt } from '../types';

export interface LabelOpts {
  readonly fontSize?: number;
  readonly scale?: readonly [number, number];
}

function canvas2d(g: G, w: number, h: number): { readonly canvas: HTMLCanvasElement; readonly ctx: CanvasRenderingContext2D } | undefined {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx === null) {
    g.report('2D canvas context unavailable: labels are hidden');
    return undefined;
  }
  return { canvas, ctx };
}

function place(g: G, canvas: HTMLCanvasElement, pos: Pt, sx: number, sy: number): void {
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(sx, sy, 1);
  sprite.position.set(pos[0], pos[1], pos[2] ?? 0);
  g.scene.add(sprite);
  g.track(tex, mat);
}

export function addLabel(g: G, text: string, pos: Pt, color: string, opts: LabelOpts = {}): void {
  const surface = canvas2d(g, 512, 128);
  if (surface === undefined) return;
  const { canvas, ctx } = surface;
  ctx.font = `600 ${opts.fontSize ?? 64}px "Georgia", serif`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 64);
  const [sx, sy] = opts.scale ?? [2, 0.5];
  place(g, canvas, pos, sx, sy);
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
  const pad = 22;
  const bx = 12;
  const W = C * cw + 2 * (pad + bx);
  const H = R * rh + 2 * pad;
  const surface = canvas2d(g, W, H);
  if (surface === undefined) return;
  const { canvas, ctx } = surface;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 5;
  ctx.lineCap = 'square';
  ctx.font = `600 ${opts.fontSize ?? 46}px "Georgia", serif`;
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
  const k = (opts.rowHeight ?? 0.9) / rh;
  place(g, canvas, pos, W * k, H * k);
}
