// `bun run doctor`: loads every build-time dependency on its own and then the Vite config,
// printing the REAL error. (Under `bunx --bun vite`, config-load failures are reported as just "undefined".)
export {};

const MODULES = ['vite', '@tailwindcss/vite', '@solidjs/vite-plugin', 'solid-js', '@solidjs/web', 'three'] as const;

function describe(e: unknown): string {
  if (e instanceof Error) return `${e.name}: ${e.message}\n${e.stack ?? ''}`;
  return String(e);
}

let failed = false;
for (const name of MODULES) {
  try {
    const m: unknown = await import(name);
    if (typeof m !== 'object' || m === null) {
      console.log(`FAIL  ${name}  (module exports are not an object)`);
      failed = true;
      continue;
    }
    console.log(`ok    ${name}  (${Object.keys(m).length} exports, default: ${'default' in m ? typeof m.default : 'undefined'})`);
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
