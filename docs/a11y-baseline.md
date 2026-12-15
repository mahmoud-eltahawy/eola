# Accessibility baseline (Phase 0)

Recorded by the night-shift pass from the source tree; this is the input to Phase 2, not a fix.
Environment: Bun 1.4.5, Firefox 161 available, no axe-core / Lighthouse / DOM-automation package installed.

## What was run

| Check | Status | Notes |
|---|---|---|
| axe-core scan | **blocked** | `axe-core` is not installed and cannot be added in this environment; there is also no DOM driver to read the report back from headless Firefox. |
| Manual keyboard walk | **source-level** | Every interactive element was followed through the TSX; browser confirmation is still owed (marked "needs browser" below). |
| Contrast audit | **done** | Computed from the theme tokens in `src/styles/app.css` (WCAG 2.2 relative luminance). |
| Reduced motion | **source-level** | Audited every `transition` / `animation` / JS motion path. |

## Contrast (AA needs 4.5:1 for normal text, 3:1 for large text / UI)

| Foreground | Background | Ratio | Verdict |
|---|---|---|---|
| `fg` #e6edf3 | `bg` #0b0f14 | 16.27 | ✓ |
| `fg` #e6edf3 | `panel` #131a24 | 14.80 | ✓ |
| `muted` #8b98ad | `bg` #0b0f14 | 6.58 | ✓ |
| `muted` #8b98ad | `panel` #131a24 | 5.99 | ✓ |
| `accent` #d4a656 | `bg` #0b0f14 | 8.59 | ✓ |
| `ok` #83c167 | `bg` #0b0f14 | 8.96 | ✓ |
| `bad` #e06c75 | `bg` #0b0f14 | 6.01 | ✓ |
| body text #c9d3df | `bg` #0b0f14 | 12.69 | ✓ |
| `bg` #0b0f14 | `ok` #83c167 (solid button) | 8.96 | ✓ |
| `bg` #0b0f14 | `accent` #d4a656 (solid button) | 8.59 | ✓ |
| `muted` at 45 % opacity (unready episodes) | `bg` #0b0f14 | 2.25 | ✗ (decorative/disabled text; see A11Y-12) |
| `muted` at 60 % opacity | `panel` #131a24 | 3.00 | ✗ for normal text; only used for non-essential chrome (see A11Y-12) |

The core palette is comfortably above AA. The failures are opacity-modified muted text, not theme tokens.

## Keyboard walk (source-level)

1. **TopBar** (`TopBar.tsx`): brand link and episode links are native `<a>`; the strip scrolls with the wheel but also with native horizontal scrolling / Tab. Active episode is not exposed with `aria-current` (A11Y-11). Unready episodes are plain text, not focusable ✓.
2. **Figure** (`Figure.tsx`): replay and skip are native `<button>`s ✓. The skip button only appears after a scroll attempt, and `scrollLock.ts` treats arrow/Page/Space keys as scroll attempts, so keyboard users can surface it ✓. The canvas itself is mouse-only for pan/orbit/zoom (A11Y-08).
3. **Sliders** (`Figure.tsx` `Controls`): native `<input type="range">` inside a `<label>` ✓; the `<output>` is not associated with the input (A11Y-07).
4. **Checkpoint confirm → question**: native `<button>`s ✓, but focus is not moved to the card when it appears (A11Y-03) and nothing is announced (A11Y-02). On a wrong answer the question unmounts and the animation replays: focus falls back to `<body>` (A11Y-03).
5. **Quiz modal** (`QuizModal.tsx`): Esc closes ✓, 1–9 / Enter / arrows answer ✓, but there is no `role="dialog"`, no `aria-modal`, no focus trap, no initial focus, no focus restore, and the page behind stays tabbable (A11Y-04).
6. **Glossary**: native `<details>/<summary>` ✓. **Next chapter**: native link ✓.
7. **Scroll lock** (`scrollLock.ts`): while locked, focus can still move to off-screen elements; no focus management accompanies the lock (A11Y-03).

## Backlog for Phase 2 (prioritised)

| ID | Finding | Evidence | Priority |
|---|---|---|---|
| A11Y-01 | Canvas has no `role="img"`, no `aria-label`, no per-scene text description. | `Figure.tsx` line 277 | **P1** |
| A11Y-02 | Checkpoint reveal / pass / fail are not announced (no `aria-live`). | `Figure.tsx` checkpoint card | **P1** |
| A11Y-03 | Focus is not moved to the checkpoint card on reveal, and is lost to `<body>` when the question unmounts (fail, pass, section change). | `Figure.tsx` `startTask` / `fail` / `pass` | **P1** |
| A11Y-04 | Quiz modal lacks dialog semantics, focus trap, initial focus and focus restore. | `QuizModal.tsx` | **P1** |
| A11Y-05 | Correct/wrong answer state is conveyed by colour plus a ✓/✗ glyph that is not exposed as state text; the explanation is not announced. | `ui.ts` `answerIcon`, `QuizModal.tsx`, `Figure.tsx` | **P1** |
| A11Y-06 | The animation progress bar is a styled `<div>` with no `role="progressbar"` / `aria-valuenow`. | `Figure.tsx` line 348 | P2 |
| A11Y-07 | Slider `<output>` is not associated with its input; no `aria-valuetext`; slider hit area is below 44 px on mobile. | `Figure.tsx` `Controls` | P2 |
| A11Y-08 | Canvas pan/orbit/zoom has no keyboard equivalent. | `stage.ts` pointer/wheel handlers | P2 |
| A11Y-09 | No explicit `:focus-visible` styling; relies on browser defaults, which are weak on the dark palette. | `app.css` | P2 |
| A11Y-10 | Reduced motion does not cover every transition (section opacity, button transitions); only the bounce, skip pop-in and scroll behaviour are handled. | `app.css`, `Lesson.tsx` | P2 |
| A11Y-11 | Active episode link has no `aria-current="page"`. | `TopBar.tsx` line 36 | P3 |
| A11Y-12 | Opacity-modified muted text drops below 4.5:1 (unready episodes at 45 %, chrome at 60 %). | contrast table above | P3 |
| A11Y-13 | Quiz keyboard shortcuts (1–9) fire even when focus is in a text context and are not documented for assistive tech. | `QuizModal.tsx` `onKey` | P3 |

## Verified good

* `index.html` declares `lang="en" dir="ltr"` (English-only product); layout still uses logical properties (`ms-`, `border-s-`, `start/end`).
* Landmarks and headings: `header > nav`, `main`, `article`, `section` with `h1`/`h2` hierarchy; the glossary uses native `details`.
* Interactive checkpoint/replay/skip controls are native `<button>`s; sliders are native range inputs with labels.
* The quiz can be completed with the keyboard, and Esc always closes it.
* `prefers-reduced-motion` is honoured by the stage (final frame), the rubber-band bounce and `scroll-behavior`.
* The only mouse-only interactions are canvas pan/orbit/zoom (A11Y-08).
