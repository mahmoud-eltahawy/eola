export const COL = {
  bg: 0x0e1116,
  x: 0x83c167, y: 0xe06c75, z: 0x58a6ff,
  v: 0xf2c94c, scaled: 0xc678dd, sum: 0x58a6ff,
  grid: 0x1c232e, gridMajor: 0x27303f, gridMinorLine: 0x34425a, gridMajorLine: 0x586a86,
  accent: 0xd4a656, text: 0xe6edf3, muted: 0x8b98ad,
} as const;

/** 0xrrggbb -> "#rrggbb" (canvas text, CSS). */
export const css = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;
