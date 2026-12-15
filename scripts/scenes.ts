import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Scene } from '~/engine/types';

/** Project root (scripts/ lives directly under it). */
export const ROOT = fileURLToPath(new URL('..', import.meta.url));

export interface SceneSource {
  readonly source: string;
  readonly file: string;
  readonly scene: Scene;
}

function isSceneModule(mod: unknown): mod is { readonly default: Scene } {
  if (typeof mod !== 'object' || mod === null || !('default' in mod)) return false;
  const d: unknown = mod.default;
  return typeof d === 'object' && d !== null && 'id' in d && typeof d.id === 'string' && 'draw' in d && typeof d.draw === 'function';
}

/**
 * Every `defineScene` module under `src/content/chNN/scenes/`, keyed as `chNN/name`.
 * Helper modules in the same folder (shared geometry, math) have no default scene export and are skipped.
 */
export async function discoverScenes(): Promise<readonly SceneSource[]> {
  const glob = new Bun.Glob('src/content/ch*/scenes/*.ts');
  const out: SceneSource[] = [];
  for (const file of glob.scanSync({ cwd: ROOT })) {
    if (file.endsWith('.test.ts')) continue;
    const absolute = join(ROOT, file);
    const mod: unknown = await import(absolute);
    if (!isSceneModule(mod)) continue;
    const chapter = file.split('/')[2] ?? '';
    out.push({ source: `${chapter}/${basename(file, '.ts')}`, file: absolute, scene: mod.default });
  }
  return out.sort((a, b) => a.source.localeCompare(b.source));
}
