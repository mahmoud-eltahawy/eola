import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';
import * as THREE from 'three';
import { err, ok, type Result } from '~/core/result';
import type { Freeable, G, ParamValues, Scene } from '~/engine/types';
import { discoverScenes, ROOT, type SceneSource } from './scenes';

/**
 * Performance baseline: per-scene draw cost and label-texture allocations (measured in Bun with a
 * stub 2D canvas) plus gzip size of every built chunk. `bun run perf` compares against the recorded
 * baseline; `bun run perf:update` rewrites it (run `bun run build` first for bundle sizes).
 */

export interface SceneMeasurement {
  readonly source: string;
  readonly medianMs: number;
  readonly worstMs: number;
  readonly labelsPerFrame: number;
  readonly objects: number;
}

export interface BundleSnapshot {
  readonly mainGzip: number;
  readonly chapters: Readonly<Record<string, number>>;
  readonly sceneChunkGzip: number;
  readonly cssGzip: number;
}

export interface PerfBaseline {
  readonly scenes: Readonly<Record<string, SceneMeasurement>>;
  readonly bundles: BundleSnapshot;
}

/** Budgets from the roadmap: a chapter chunk ≤ 25 kB gzip; the main chunk ratchets down to 60 kB in Phase 1. */
export const BUDGETS = {
  chapterGzip: 25_000,
  mainGzipTarget: 60_000,
  drawFactor: 2.5,
  drawSlackMs: 1,
} as const;

export const BASELINE_FILE = join(ROOT, 'tests/perf/baseline.ts');
const SAMPLE_FRACTIONS = [0.1, 0.3, 0.5, 0.7, 0.9] as const;
const REPS = 3;

// ---- measurement -----------------------------------------------------------------------------

interface FakeContext2d {
  font: string;
  fillStyle: string;
  strokeStyle: string;
  textAlign: string;
  textBaseline: string;
  lineWidth: number;
  lineCap: string;
  fillText: () => void;
  beginPath: () => void;
  moveTo: () => void;
  lineTo: () => void;
  stroke: () => void;
  scale: () => void;
}

interface LabelCounter {
  canvases: number;
}

/** Bun has no DOM: labels get a stub canvas whose 2D context counts allocations instead of pixels. */
function installLabelStub(counter: LabelCounter): void {
  const ctx: FakeContext2d = {
    font: '', fillStyle: '', strokeStyle: '', textAlign: 'center', textBaseline: 'middle',
    lineWidth: 1, lineCap: 'butt',
    fillText: () => undefined,
    beginPath: () => undefined,
    moveTo: () => undefined,
    lineTo: () => undefined,
    stroke: () => undefined,
    scale: () => undefined,
  };
  const createElement = (): unknown => {
    counter.canvases += 1;
    return { width: 0, height: 0, getContext: (kind: string): FakeContext2d | null => (kind === '2d' ? ctx : null) };
  };
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { createElement } });
}

/** Install the stub for one measurement and restore the real global (other test files share the process). */
function withLabelStub<T>(f: (counter: LabelCounter) => T): T {
  const had = Reflect.has(globalThis, 'document');
  const previous: unknown = Reflect.get(globalThis, 'document');
  const counter: LabelCounter = { canvases: 0 };
  installLabelStub(counter);
  try {
    return f(counter);
  } finally {
    if (had) Object.defineProperty(globalThis, 'document', { configurable: true, value: previous });
    else Reflect.deleteProperty(globalThis, 'document');
  }
}

function defaults(scene: Scene): ParamValues {
  const params: Record<string, number> = {};
  for (const c of scene.controls) params[c.id] = c.value;
  return params;
}

const round = (n: number): number => Math.round(n * 1000) / 1000;

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid] ?? 0;
  return ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2;
}

interface DrawOutcome {
  readonly ms: number;
  readonly labels: number;
  readonly objects: number;
  readonly reports: readonly string[];
}

function drawFrame(
  scene: Scene, t: number, params: ParamValues, counter: LabelCounter, textures: Map<string, THREE.CanvasTexture>,
): DrawOutcome {
  const scene3 = new THREE.Scene();
  const tracked: Freeable[] = [];
  const reports: string[] = [];
  const g: G = {
    scene: scene3,
    camera: scene.camera,
    size: { width: 1280, height: 800 },
    dpr: 1,
    track: (...resources) => {
      for (const r of resources) tracked.push(r);
    },
    // Same contract as the stage: a texture is drawn once per key and reused across frames.
    texture: (key, make) => {
      const hit = textures.get(key);
      if (hit !== undefined) return hit;
      const made = make();
      if (made !== undefined) textures.set(key, made);
      return made;
    },
    report: (message) => reports.push(message),
  };
  const before = counter.canvases;
  const started = performance.now();
  try {
    scene.draw(g, { t, duration: scene.duration, params });
  } catch (e: unknown) {
    reports.push(e instanceof Error ? e.message : String(e));
  }
  const ms = performance.now() - started;
  const labels = counter.canvases - before;
  const objects = scene3.children.length;
  scene3.clear();
  for (const r of tracked) r.dispose();
  return { ms, labels, objects, reports };
}

export function measureScenes(scenes: readonly SceneSource[]): readonly SceneMeasurement[] {
  return withLabelStub((counter) => scenes.map(({ source, scene }) => {
    const base = defaults(scene);
    const medians: number[] = [];
    const textures = new Map<string, THREE.CanvasTexture>();
    let labels = 0;
    let objects = 0;
    const sample = (t: number, params: ParamValues): void => {
      const runs = Array.from({ length: REPS }, () => drawFrame(scene, t, params, counter, textures));
      medians.push(median(runs.map((r) => r.ms)));
      labels = Math.max(labels, ...runs.map((r) => r.labels));
      objects = Math.max(objects, ...runs.map((r) => r.objects));
    };
    for (const f of SAMPLE_FRACTIONS) sample(f * scene.duration, base);
    for (const c of scene.controls) {
      for (const value of [c.min, c.max]) sample(scene.duration * 0.5, { ...base, [c.id]: value });
    }
    for (const tex of textures.values()) tex.dispose();
    return {
      source,
      medianMs: round(median(medians)),
      worstMs: round(Math.max(...medians, 0)),
      labelsPerFrame: labels,
      objects,
    };
  }));
}

export function bundleSizes(dist: string): Result<BundleSnapshot, string> {
  const assets = join(dist, 'assets');
  if (!existsSync(assets)) return err(`no build output at ${assets}: run bun run build first`);
  let mainGzip: number | undefined;
  let sceneChunkGzip = 0;
  let cssGzip = 0;
  const chapters: Record<string, number> = {};
  for (const name of readdirSync(assets)) {
    const gz = gzipSync(readFileSync(join(assets, name)), { level: 9 }).length;
    const chapter = /^(ch\d\d)-.+\.js$/.exec(name)?.[1];
    if (chapter !== undefined) {
      chapters[chapter] = gz;
      continue;
    }
    if (name.startsWith('scene-') && name.endsWith('.js')) {
      sceneChunkGzip += gz;
      continue;
    }
    if (name.startsWith('index-') && name.endsWith('.js')) {
      mainGzip = gz;
      continue;
    }
    if (name.startsWith('index-') && name.endsWith('.css')) cssGzip = gz;
  }
  if (mainGzip === undefined) return err('no main index chunk in dist/assets');
  return ok({ mainGzip, chapters, sceneChunkGzip, cssGzip });
}

// ---- comparison ------------------------------------------------------------------------------

export function sceneRegressions(baseline: PerfBaseline, measured: readonly SceneMeasurement[]): readonly string[] {
  const out: string[] = [];
  const seen = new Set(measured.map((m) => m.source));
  for (const key of Object.keys(baseline.scenes)) {
    if (!seen.has(key)) out.push(`${key}: stale baseline entry (run bun run perf:update)`);
  }
  for (const m of measured) {    const b = baseline.scenes[m.source];
    if (b === undefined) {
      out.push(`${m.source}: missing baseline (run bun run perf:update)`);
      continue;
    }
    if (m.labelsPerFrame > b.labelsPerFrame) out.push(`${m.source}: label allocations ${m.labelsPerFrame} > ${b.labelsPerFrame}`);
    const medianBudget = b.medianMs * BUDGETS.drawFactor + BUDGETS.drawSlackMs;
    if (m.medianMs > medianBudget) out.push(`${m.source}: median draw ${m.medianMs}ms > ${round(medianBudget)}ms`);
    const worstBudget = b.worstMs * BUDGETS.drawFactor + BUDGETS.drawSlackMs;
    if (m.worstMs > worstBudget) out.push(`${m.source}: worst draw ${m.worstMs}ms > ${round(worstBudget)}ms`);
  }
  return out;
}

export function bundleRegressions(baseline: PerfBaseline, current: BundleSnapshot): readonly string[] {
  const out: string[] = [];
  if (current.mainGzip > BUDGETS.mainGzipTarget) {
    out.push(`main chunk ${current.mainGzip} B gzip > budget ${BUDGETS.mainGzipTarget} B`);
  }
  if (current.mainGzip > baseline.bundles.mainGzip) {
    out.push(`main chunk ${current.mainGzip} B gzip > baseline ${baseline.bundles.mainGzip} B`);
  }
  for (const [id, size] of Object.entries(current.chapters)) {
    if (size > BUDGETS.chapterGzip) out.push(`${id} chunk ${size} B gzip > budget ${BUDGETS.chapterGzip} B`);
    const b = baseline.bundles.chapters[id];
    if (b !== undefined && size > b) out.push(`${id} chunk ${size} B gzip > baseline ${b} B`);
  }
  return out;
}

// ---- baseline file ---------------------------------------------------------------------------

function serialize(b: PerfBaseline): string {
  return [
    '// Generated by `bun run perf:update` (after `bun run build`); do not edit by hand.',
    "import type { PerfBaseline } from '../../scripts/perf';",
    '',
    `export const BASELINE: PerfBaseline = ${JSON.stringify(b, null, 2)};`,
    '',
  ].join('\n');
}

function isBaselineModule(mod: unknown): mod is { readonly BASELINE: PerfBaseline } {
  if (typeof mod !== 'object' || mod === null || !('BASELINE' in mod)) return false;
  const b: unknown = mod.BASELINE;
  return typeof b === 'object' && b !== null && 'scenes' in b && 'bundles' in b;
}

function print(problems: readonly string[]): void {
  if (problems.length === 0) {
    console.log('perf: within budget');
    return;
  }
  console.error(`perf: ${problems.length} regression(s)`);
  for (const p of problems) console.error(`  ✗ ${p}`);
  console.error('  if the change is intended: bun run perf:update');
  process.exitCode = 1;
}

async function main(): Promise<void> {
  const update = process.argv.includes('--update');
  const scenes = await discoverScenes();
  const measured = measureScenes(scenes);
  const bundles = bundleSizes(join(ROOT, 'dist'));
  if (!bundles.ok) {
    console.error(`perf: ${bundles.error}`);
    process.exitCode = 1;
    return;
  }
  if (update) {
    const baseline: PerfBaseline = {
      scenes: Object.fromEntries(measured.map((m) => [m.source, m])),
      bundles: bundles.value,
    };
    mkdirSync(dirname(BASELINE_FILE), { recursive: true });
    writeFileSync(BASELINE_FILE, serialize(baseline));
    console.log(`perf: wrote ${relative(ROOT, BASELINE_FILE)} · ${measured.length} scenes · main ${bundles.value.mainGzip} B gzip`);
    return;
  }
  const loaded: unknown = await import(BASELINE_FILE);
  if (!isBaselineModule(loaded)) {
    console.error('perf: baseline missing or invalid; run bun run perf:update');
    process.exitCode = 1;
    return;
  }
  print([...sceneRegressions(loaded.BASELINE, measured), ...bundleRegressions(loaded.BASELINE, bundles.value)]);
}

if (import.meta.main) await main();
