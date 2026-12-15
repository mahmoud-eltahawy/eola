# Linear Algebra, Built Up — Solid 2.0 + three.js + TypeScript (strict) on Bun

```bash
bun install
bun run dev          # Vite dev server, run by Bun
bun run check        # typecheck + oxlint + bun test
bun run build
```

## Quality gates

| Command | Checks | Baseline |
|---|---|---|
| `bun run check` | typecheck, oxlint, unit tests, per-scene draw cost and label allocations | `tests/perf/baseline.ts` |
| `bun run build` | content compile + typecheck + Vite build | `dist/` |
| `bun run perf` (`perf:update`) | gzip size per chunk, draw cost, label allocations | `tests/perf/baseline.ts` |
| `bun run visual` (`visual:update`) | headless-Firefox screenshot of every scene at 3 timestamps × desktop/mobile | `tests/visual/baselines/*.webp` |
| `bun run e2e` | headless-Firefox reload test: pass a checkpoint, reload, the pass, active section and offline shell are restored | needs `firefox` |
| `bun run lighthouse` | Lighthouse ≥ 95 (median of 3 runs) for a11y, performance, best practices and SEO | needs Chromium: `bun run lighthouse:install` |
| `bun run a11y` | axe-core over the chapter page, the quiz dialog and the overview | needs Chromium |
| `bun run keyboard` | one checkpoint completed with Tab/Enter only | needs Chromium |
| `bun run accuracy` (`accuracy:update`) | content structure; regenerates the per-chapter sign-off checklist | `docs/content-accuracy-baseline.md` |

`bun run visual` needs Firefox and ImageMagick and is a local gate (it launches a browser per scene);
`bun run e2e` also needs Firefox: it drives one checkpoint pass through a reload in the built app.
The accessibility baseline and its Phase 2 backlog live in `docs/a11y-baseline.md`.

## Architecture
| Layer | Owns | Where |
|---|---|---|
| UI / layout | Solid 2.0 components, signals, async chapter loading (`<Loading>`) | `src/app` |
| Canvas | three.js, render loop, camera, pointer input | `src/engine/stage.ts` (`Stage`) |
| Scenes | typed `defineScene(...)` modules, pure functions of time; 2D content stays in the ±8 world box that is visible on every aspect ratio | `src/content/chNN/scenes` |
| Content | chapters = markdown compiled to `compiled.ts` at build time + a scene map bound at load | `src/content/chNN` |
| Core | `Result`, math, term dictionary, `Html` minting | `src/core` |
| Authoring toolchain | markdown + LaTeX compiler (marked + MathJax), compile CLI and parsers | `scripts/content` |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`), theme tokens in `src/styles/app.css` | components + `src/app/ui.ts` |

Solid never touches three.js and three.js never touches Solid: `Figure.tsx` creates a `Stage` and calls
`setScene` / `setParams` / `resize` / `dispose`.

## Styling (Tailwind v4)
* Utilities live in the TSX; the palette and fonts are `@theme` tokens (`bg-bg`, `text-accent`, `border-line`, `font-mono`…).
* LTR English UI; logical utilities (`ms-`, `border-s-`, `text-start/end`) stay so the layout is not tied to one direction. Math islands use `[direction:ltr]`.
* Conditional styles go through exhaustive `switch` helpers (`answerClass`, `answerKeyClass` in `app/ui.ts`), so a new state is a compile error.
* Conflicting utilities are never combined in one string (`BTN_GHOST` vs `BTN_SOLID`), because Tailwind decides precedence, not class order.
* Authored lesson HTML (`innerHTML`) cannot carry per-element utilities: it sits inside `.rich`, a small `@layer components`
  block in `app.css`. The term subtitles emitted by `core/markup.ts` carry utility classes in their strings
  (Tailwind's scanner reads them).

## Animation playback
Each scene plays **once** (no looping) and ends on its final frame. While it is playing, page scrolling is locked
(`overflow-hidden` on `<html>`, see `app/scrollLock.ts`) and a bar under the figure shows progress. Trying to scroll anyway
nudges the lesson like a rubber band (`rubberBandOffset`, damped and capped), it springs back, and a red “Skip animation”
button appears: it jumps to the final frame (after which the section checkpoint appears).
Click pauses / resumes (a paused animation unlocks scrolling); once finished, click or the "↻" button replays it. Scenes with
sliders are interactive and never lock; scenes you have already watched show their final frame when you scroll back;
`prefers-reduced-motion` skips straight to the final frame (and the bounce). The timing rules are the pure `engine/clock.ts`
(tested in `clock.test.ts`).

## Checkpoints (comprehension gate)
A section can end with a checkpoint, authored in `lesson.md` as `<!-- check: question -->` followed by a
question, 3+ task-list answers (exactly one `- [x]`) and a `> [!NOTE]` explanation. The loop is:
1. the animation plays (page locked, as above);
2. when it finishes, a green **“Got it, show the question”** button appears under the section text;
3. clicking it swaps the button for the question and hides the section text (so it cannot be answered by copying it);
4. a correct answer marks the section ✓, unlocks scrolling and moves to the next section;
   a wrong answer keeps the card up with the explanation and two ways forward: replay the animation, or
   review the section in a sheet (the sheet is scrollable; the gate stays hard). After two wrong attempts
   the checkpoint's authored `> [!TIP]` hint appears.

The gate is hard: while the confirmation, question, feedback or review is pending, scrolling stays locked
(the rubber band bounces and pulses the card). Passed checkpoints are persisted (`app/state.ts`). Scenes with sliders are
"hands-on": explore freely with the sliders, then the same checkpoint gate applies. The red skip button only
finishes the animation; it does not bypass the checkpoint.

## Strictness ("Rust style")
* `tsconfig`: `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noPropertyAccessFromIndexSignature`,
  `noImplicitReturns`, `noUnused*`, `verbatimModuleSyntax`, `erasableSyntaxOnly`.
* Oxlint + tsgolint (type-aware): no `any`, no `!`, no type assertions, no `throw` (return a `Result`),
  exhaustive `switch`, boolean-only conditions, explicit return types. Config: `.oxlintrc.json`.
* The only allowed assertions are audited and annotated (`Html` minting in `core/markup.ts`, parameter bag in `engine/scene.ts`).
* A scene's sliders are typed from its declaration: `controls: [control('a', …)]` makes `params.a: number` (a typo is a compile error).
* Glossary keys are `TermKey`s; `{{term}}` keys inside text are verified by `content.test.ts`.

## Authoring content

A chapter is three markdown files plus compiled scenes, all in `src/content/chNN/`. Markdown is compiled at
build time by `scripts/compile-content.ts` (marked + MathJax, devDependencies) into a committed
`compiled.ts` per chapter; the app never ships a markdown or math engine. Run
`bun run content:compile` after editing markdown (`bun run content:watch` recompiles on save while
`bun run dev` serves), and `bun run check` fails if `compiled.ts` is stale. `bun run content:diff`
regenerates in memory and prints a per-chapter review summary instead of the raw generated diff.
A structural mistake fails the
compile with a message naming the file and section. `{{term}}` / `{{term|alias}}` is expanded
everywhere (keys live in `core/terms.ts`; there is one English term per key).

**`lesson.md`** — `#` chapter title, the preamble is the chapter summary, then one `##` section per block.
The first line of a section is its scene directive:
```md
## A vector as an arrow
<!-- scene: physics -->
<!-- scene-alt: An arrow that grows and shrinks while a number under it changes -->

Prose in markdown, math in LaTeX: $\begin{pmatrix} 2 \\ 1 \end{pmatrix}$.

> [!TIP]
> GitHub alerts become styled boxes (`TIP`, `NOTE`, `IMPORTANT`, `WARNING`, `CAUTION`).
```
The scene name must exist in the chapter's `index.ts` scene map (`<!-- scene: span -->` may repeat).
The optional `<!-- scene-alt: ... -->` line right after the scene directive is the canvas description
for screen readers; without it the section title and the scene title are used. In a checkpoint, a
`> [!TIP]` block after the `> [!NOTE]` explanation is the hint shown after two failed attempts
(`quiz.md` has no hints).

**`quiz.md`** — an optional `<!-- threshold: 0.7 -->` line (default 0.7), then one `##` per question:
the heading is the question, task-list items are the answers (exactly one `- [x]`), and the explanation is
a `> [!NOTE]` blockquote after them. Add `<!-- type: boolean -->` under the heading for a true/false
question (answers must be `True` then `False`):
```md
## What is $\begin{pmatrix} 1 \\ 2 \end{pmatrix} + \begin{pmatrix} 3 \\ -1 \end{pmatrix}$?

- [x] $\begin{pmatrix} 4 \\ 1 \end{pmatrix}$
- [ ] $\begin{pmatrix} 4 \\ 3 \end{pmatrix}$

> [!NOTE]
> Add each component to its matching component.
```

**`glossary.md`** — one `## {{term}}` heading per entry, the definition is the body (markdown).

**Math** uses GitHub's syntax, rendered by MathJax (`scripts/content/markdown.ts`): `$…$` or `` $`…`$ ``
inline, `$$…$$` or a ```` ```math ```` fence for display. Matrices use
`\begin{pmatrix} a & b \\ c & d \end{pmatrix}` and rows must all have the same number of cells; inline code
is for literal text only. Textbook macros (`\R`, `\N`, `\span`, `\rank`, `\proj`…) are predefined, and
`\newcommand` works. Natural-language prose stays outside math, and any TeX error fails the compile.

## Adding a chapter
1. `src/content/chNN/scenes/*.ts` with `defineScene({ id: 'chNN/name', … })`.
2. `lesson.md`, `quiz.md`, `glossary.md` (copy `ch01`), then `bun run content:compile`, and an
   `index.ts` binding `compiled.ts` to the scenes: `bindChapter(compiled, label, scenes)`.
3. Register the lazy loader in `src/content/curriculum.ts` and flip `ready: true`.

## Not yet verified in the authoring environment (no network, no Bun)
`bun install`, `vite build`, Oxlint and the `.tsx` files were not executed by the author.
Built for the stable Solid 2.0 line (`solid-js` / `@solidjs/web` ^2.0.0, released 2026-11-17) with `@solidjs/vite-plugin` ^3 (**requires Vite 8+**)
(it replaces `vite-plugin-solid`, and `babel-preset-solid` is no longer needed).

## Troubleshooting: `failed to load config … error when starting dev server: undefined`
That message is Bun hiding the real error thrown while Vite loads `vite.config.ts` (a known Bun/Vite behaviour).
1. `bun run doctor` imports each build dependency and the config one by one and prints the real error.
2. `bun run dev` uses `--configLoader native`, so Bun itself loads the config and reports failures properly.
3. Fallback: `bun run dev:node` runs Vite under Node (needs Node >= 20.19) while Bun still installs and runs the scripts.

**Cause seen in the wild:** `SyntaxError: Export named 'Visitor' not found in module '…/vite/dist/node/index.js'` means
Vite is too old: `@solidjs/vite-plugin` 3.x needs Vite 8 or newer. Fix: `rm -rf node_modules bun.lock && bun install`.

## Type safety: what actually catches mistakes
Vite (and `bun run dev`) **strips types and never checks them**, so a wrong Solid API shows up first in the browser.
TypeScript 7.0 is the only installed TypeScript; `tsc` comes directly from `typescript@7`. Oxlint's type-aware backend is `oxlint-tsgolint@7.0.2009`, which tracks TypeScript 7.0.2.
Mistakes are caught by the TypeScript language server in your editor and by `tsc`, so:
* keep `bun run dev:types` (tsc watch) running in a second terminal, or run `bun run check` before committing;
* `src/types-canary.ts` fails the type-check if Solid's types silently become `any` (which hides errors);
* the editor must use the workspace TypeScript and be started at the project root (the folder containing `tsconfig.json`);
  for Helix see below;
* Oxlint's `typescript/no-unsafe-*` rules are a second net: they flag calls on `any`.

## Helix
Requires a Helix build with LSP pull diagnostics; Arch's `helix` 25.07 stable is too old for TypeScript 7. This machine uses a local
source build at `~/.cargo/bin/helix` (`helix --version` shows `25.07.1 (ffcec2ed)`). On Arch the editor command is `helix`, not `hx`.
Current Helix only loads local `.helix/` config from trusted workspaces; this path is allowed in `~/.config/helix/config.toml`
(or run `:workspace-trust` once in another project).

`.helix/languages.toml` sets the workspace root to the folder containing `tsconfig.json` (so a missing `.git` does not matter)
and runs TypeScript 7's built-in LSP directly with `bunx tsc --lsp --stdio`, plus Oxlint and the Tailwind language server for
`.ts` / `.tsx` / `.css`. No wrapper is used. `typescript-language-server` is deliberately not used: TypeScript 7 removed `tsserver.js`,
so that server exits during initialization.
```bash
bun add -g vscode-langservers-extracted @tailwindcss/language-server
cd la-app && helix --health typescript tsx css   # every server should show ✓ and a path
helix src/app/Lesson.tsx                         # always launch from the project folder
```
* If hover / diagnostics look wrong: `:lsp-restart` (or restart Helix after changing `languages.toml`), then `:log-open` to read the server's stderr.
* The native TypeScript LSP reports errors for files you have open. For whole-project errors keep `bun run dev:types` running in a second
  terminal (or a Helix terminal pane), or run `bun run check`.
* `bunx tsc` resolves to this project's `typescript@7`, so the editor uses the same compiler as `bun run typecheck`.
