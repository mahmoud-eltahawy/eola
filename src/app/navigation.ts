/**
 * Whether the reader may move from section `active` to section `target`.
 * Moving forward never skips a section whose checkpoint has not passed; moving back is always free.
 */
export function canActivateSection(active: number, target: number, passed: (index: number) => boolean): boolean {
  if (target <= active) return true;
  for (let j = active; j < target; j += 1) if (!passed(j)) return false;
  return true;
}
