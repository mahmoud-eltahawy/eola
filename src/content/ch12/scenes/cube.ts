/** Unit-cube corners and the 12 edges between them (shared by the ch12 scenes). */
const corners: [number, number, number][] = [];
for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) corners.push([x, y, z]);

export const CORNERS: readonly (readonly [number, number, number])[] = corners;

const edges: [number, number][] = [];
for (let i = 0; i < corners.length; i++) {
  for (let j = i + 1; j < corners.length; j++) {
    const a = corners[i];
    const b = corners[j];
    if (a === undefined || b === undefined) continue;
    const distance = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
    if (distance === 1) edges.push([i, j]);
  }
}

export const EDGES: readonly (readonly [number, number])[] = edges;
