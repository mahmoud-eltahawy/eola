/** Shared 2D view geometry: the stage camera, pointer mapping and canvas labels all use it. */

/** Half-height of the authoring box that is visible on every aspect ratio. */
export const HALF_HEIGHT = 8;

/** Half-extents of the 2D ortho view for an aspect ratio (the ±8 box always fits). */
export function viewHalfExtents(aspect: number): { readonly halfW: number; readonly halfH: number } {
  if (!(aspect > 0)) return { halfW: HALF_HEIGHT, halfH: HALF_HEIGHT };
  const halfW = Math.max(HALF_HEIGHT, HALF_HEIGHT * aspect);
  return { halfW, halfH: halfW / aspect };
}

/** World units per CSS pixel on the vertical axis (the scale pointer drags and labels need). */
export function worldPerPixel(width: number, height: number): number {
  if (!(width > 0) || !(height > 0)) return 1;
  const { halfH } = viewHalfExtents(width / height);
  return (2 * halfH) / height;
}
