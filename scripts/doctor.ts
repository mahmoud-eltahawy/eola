// `bun run doctor`: loads every build-time dependency on its own and then the Vite config,
// printing the REAL error. (Under `bunx --bun vite`, config-load failures are reported as just "undefined".)
const MODULES = ['vite', '@tailwindcss/vite', '@solidjs/vite-plugin', 'solid-js', '@solidjs/web', 'three'] as const;

function describe(e: unknown): string {
  if (e instanceof Error) return `${e.name}: ${e.message}\n${e.stack ?? ''}`;
  return String(e);
}

let failed = false;
for (const name of MODULES) {
  try {
    const m: Record<string, unknown> = await import(name);
    console.log(`ok    ${name}  (${Object.keys(m).length} exports, default: ${typeof m['default']})`);
  } catch (e: unknown) {
    failed = true;
    console.log(`FAIL  ${name}\n${describe(e)}\n`);
  }
}

try {
  await import('../vite.config.ts');
  console.log('ok    vite.config.ts');
} catch (e: unknown) {
  failed = true;
  console.log(`FAIL  vite.config.ts\n${describe(e)}\n`);
}

console.log(`bun ${Bun.version} · ${failed ? 'problems found (see FAIL above)' : 'everything loads'}`);
process.exitCode = failed ? 1 : 0;
