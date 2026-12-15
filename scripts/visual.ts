import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { err, ok, tryAsync, type Result } from '~/core/result';
import { discoverScenes, ROOT } from './scenes';
import { compositeSize } from './visual/layout';

/**
 * Visual regression: every scene is rendered by `scripts/visual/harness.ts` in headless Firefox at
 * three timestamps in a desktop and a mobile viewport, and the screenshot is compared with the
 * committed baseline. `bun run visual` fails on a diff; `bun run visual:update` rewrites baselines.
 */

const BASELINES = join(ROOT, 'tests/visual/baselines');
const DIFFS = join(ROOT, 'tests/visual/diffs');
const FUZZ = '1%';

function registrySource(scenes: readonly { readonly source: string; readonly file: string }[]): string {
  const lines: string[] = [
    `import { run } from ${JSON.stringify(join(ROOT, 'scripts/visual/harness.ts'))};`,
  ];
  const entries: string[] = [];
  scenes.forEach((s, i) => {
    lines.push(`import s${i} from ${JSON.stringify(s.file)};`);
    entries.push(`{ source: ${JSON.stringify(s.source)}, scene: s${i} }`);
  });
  lines.push(`run([${entries.join(', ')}]);`);
  return lines.join('\n');
}

async function commandExit(cmd: readonly string[]): Promise<Result<string, string>> {
  const proc = Bun.spawn([...cmd], { cwd: ROOT, stdout: 'ignore', stderr: 'pipe' });
  const code = await proc.exited;
  const stderr = await new Response(proc.stderr).text();
  if (code !== 0) return err(`${cmd[0] ?? 'command'} exited ${code}: ${stderr.trim()}`);
  return ok(stderr);
}

/** Pixel count that differs between the baseline and the current screenshot (exit 1 means "differs"). */
async function compareImages(baseline: string, current: string, diff: string): Promise<Result<number, string>> {
  const proc = Bun.spawn(['magick', 'compare', '-metric', 'AE', '-fuzz', FUZZ, baseline, current, diff], {
    cwd: ROOT,
    stdout: 'ignore',
    stderr: 'pipe',
  });
  const code = await proc.exited;
  const text = (await new Response(proc.stderr).text()).trim();
  const count = Number.parseInt(text.split(/\s+/)[0] ?? '', 10);
  if (Number.isNaN(count)) return err(`compare produced no metric (exit ${code}): ${text}`);
  return ok(count);
}

async function screenshot(url: string, out: string, profile: string): Promise<Result<void, string>> {
  const { width, height } = compositeSize();
  const proc = Bun.spawn([
    'firefox', '--headless', '--no-remote', '--profile', profile,
    `--window-size=${width},${height}`, '--screenshot', out, url,
  ], { stdout: 'ignore', stderr: 'ignore' });
  const code = await proc.exited;
  if (code !== 0) return err(`firefox exited ${code}`);
  if (!existsSync(out)) return err(`firefox produced no screenshot for ${url}`);
  return ok(undefined);
}

interface Options {
  readonly update: boolean;
  readonly only: string | undefined;
}

function options(argv: readonly string[]): Options {
  const only = argv.find((a) => a.startsWith('--only='))?.slice('--only='.length);
  return { update: argv.includes('--update'), only };
}

async function main(): Promise<void> {
  const opts = options(process.argv);
  const all = await discoverScenes();
  const scenes = opts.only === undefined ? all : all.filter((s) => s.source.startsWith(opts.only ?? ''));
  if (scenes.length === 0) {
    console.error(`visual: no scenes match${opts.only === undefined ? '' : ` ${opts.only}`}`);
    process.exitCode = 1;
    return;
  }
  const firefox = Bun.which('firefox');
  const magick = Bun.which('magick');
  if (firefox === null || magick === null) {
    console.error(`visual: needs firefox and ImageMagick (firefox: ${firefox ?? 'missing'}, magick: ${magick ?? 'missing'})`);
    process.exitCode = 1;
    return;
  }

  const work = mkdtempSync(join(tmpdir(), 'la-visual-'));
  const serve = join(work, 'serve');
  mkdirSync(serve, { recursive: true });
  mkdirSync(BASELINES, { recursive: true });
  mkdirSync(DIFFS, { recursive: true });
  writeFileSync(join(work, 'harness.ts'), registrySource(scenes));

  const built = await tryAsync(() => Bun.build({
    entrypoints: [join(work, 'harness.ts')],
    outdir: serve,
    target: 'browser',
    naming: 'harness.js',
  }));
  if (!built.ok) {
    console.error(`visual: bundle failed: ${built.error}`);
    process.exitCode = 1;
    return;
  }
  if (!built.value.success) {
    console.error(`visual: bundle failed: ${built.value.logs.map((m) => m.message).join('\n')}`);
    process.exitCode = 1;
    return;
  }
  writeFileSync(join(serve, 'index.html'), [
    '<!doctype html><html><head><meta charset="utf-8"><title>visual</title>',
    '<style>html,body{margin:0;padding:0;background:#0e1116;overflow:hidden}canvas{display:block}</style>',
    '</head><body><script type="module" src="./harness.js"></script></body></html>',
  ].join(''));

  const server = Bun.serve({
    port: 0,
    fetch(req): Response {
      const path = new URL(req.url).pathname;
      return new Response(Bun.file(join(serve, path === '/' ? 'index.html' : path)));
    },
  });
  const profile = mkdtempSync(join(tmpdir(), 'la-firefox-'));
  const { width, height } = compositeSize();

  let passed = 0;
  let created = 0;
  const failed: string[] = [];
  for (const scene of scenes) {
    const slug = scene.source.replace('/', '-');
    const raw = join(work, `${slug}-raw.png`);
    const current = join(work, `${slug}.png`);
    const shot = await screenshot(
      `http://127.0.0.1:${server.port}/?scene=${encodeURIComponent(scene.source)}`,
      raw,
      profile,
    );
    if (!shot.ok) {
      failed.push(`${scene.source} (${shot.error})`);
      continue;
    }
    const cropped = await commandExit(['magick', raw, '-crop', `${width}x${height}+0+0`, '+repage', current]);
    if (!cropped.ok) {
      failed.push(`${scene.source} (crop: ${cropped.error})`);
      continue;
    }
    const baseline = join(BASELINES, `${slug}.webp`);
    if (opts.update || !existsSync(baseline)) {
      const saved = await commandExit(['magick', current, '-define', 'webp:lossless=true', baseline]);
      if (!saved.ok) {
        failed.push(`${scene.source} (save: ${saved.error})`);
        continue;
      }
      created += 1;
      continue;
    }
    const diff = join(work, `${slug}-diff.png`);
    const compared = await compareImages(baseline, current, diff);
    if (!compared.ok) {
      failed.push(`${scene.source} (${compared.error})`);
      continue;
    }
    if (compared.value > 0) {
      copyFileSync(diff, join(DIFFS, `${slug}.png`));
      failed.push(`${scene.source} (${compared.value} px differ)`);
      continue;
    }
    passed += 1;
  }
  await server.stop(true);
  // Each run writes ~25 MB of frames plus a Firefox profile: clean them up.
  rmSync(work, { recursive: true, force: true });
  rmSync(profile, { recursive: true, force: true });

  console.log(
    `visual: ${scenes.length} scenes · ${passed} passed · ${created} ${opts.update ? 'updated' : 'created'} · ${failed.length} failed`,
  );
  for (const f of failed) console.log(`  ✗ ${f}`);
  if (failed.length > 0) {
    console.log(`  diffs: tests/visual/diffs/ · update: bun run visual:update`);
    process.exitCode = 1;
  }
}

if (import.meta.main) await main();
