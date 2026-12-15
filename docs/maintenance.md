# Maintenance loop

## Quarterly content audit

- Re-run `bun run accuracy:update` and work through the generated checklist for one chapter.
- Rotate one chapter per month through the full signed-off pass so no chapter stays at day-one quality.
- Re-read a chapter against Axler and Discovering Linear Algebra when a new edition appears.

## Regression policy

Every production bug becomes a test. The first entries:

- the stale-read lock bug in the checkpoint machine (covered in `figureMachine.test.ts`);
- the IO-guard bug that let a layout shift activate a later section (`navigation.test.ts`);
- the boolean-question parser accepting only one spelling.

## Dependency hygiene

- Versions stay pinned in `bun.lock`; run `bun update` deliberately, then `bun run check`, `bun run build`,
  `bun run perf` and `bun run visual`.
- Watch three.js, marked and mathjax-full for deprecations.

## Local-first learning data

Progress (passed checkpoints, active section, slider positions, best quiz scores) stays in
`localStorage` under a versioned schema. Nothing is sent anywhere. A future opt-in aggregate would
need a privacy review before it is added; do not add tracking silently.

## Accessibility

`axe-core` runs inside the Firefox e2e driver. Re-check the quiz modal and the overview page
explicitly when they change; Lighthouse still needs a Chrome runner.
