# UI rework plan (English-only product)

Status: implemented. Gates: `bun run check`, e2e (desktop/360/landscape), `bun run a11y`, `bun run lighthouse`.
Scope: English-only, no i18n layer. Every fix must hold at 360×640 portrait, 640×360
landscape, 390×844, 768×1024 and 1280×800.

## Principles

- Gate *understanding*, not reading: the reader may always scroll and review; only moving
  past an unpassed checkpoint is blocked (`canActivateSection` already enforces this).
- Manipulate first, animate second. Short, replayable motion; no video pacing.
- Text drawn on the canvas must be legible at the smallest viewport, not just on desktop.
- Math must never clip, overlap or overflow its answer button.
- Fix the layout model, not individual screenshots.

---

## Step 1 — Code audit (do this first)

Search the codebase for issues and bugs before trusting the reported list. Record each
finding with file, line and a reproduction or a geometric argument.

### Confirmed in the initial audit

- [x] **F1 · Canvas labels are fixed in world units.** `src/engine/draw/label.ts` places
      `addLabel` sprites at `[2, 0.5]` world units (167 call sites, default texture font 64).
      The world-to-pixel scale depends on the canvas height, so on a 40dvh canvas the same
      label is roughly 8 px tall while on a desktop figure it is ~25 px.
- [x] **F2 · The gate locks scrolling.** `figureMachine.ts` treats a pending checkpoint as
      `lock`, and `Figure.tsx` calls `lockScroll`, which traps the page in the rubber band
      while the checkpoint, feedback or review card is pending.
- [x] **F3 · The figure has a fixed height and an overlaid controls panel.**
      `Figure.tsx` uses `h-[40dvh]` (and `calc(100dvh - 76px)` on md) with absolute controls
      at the bottom; nothing reserves space for the controls on short screens.
- [x] **F4 · Answer math has no width or overflow constraints.** `QuizModal.tsx` renders
      answer HTML in `<span class="rich flex-1 …">`; `.math-inline` is `inline-block` with no
      `max-width`, and `.rich` never constrains `mjx-container`. Wide or tall matrices can
      overflow or be clipped.
- [x] **F5 · Answer buttons are one flex row with `items-center`.** A tall matrix, the
      answer key and the state icon share a row, so tall math is misaligned and squeezed.
- [x] **F6 · TopBar is dense at 360 px.** Brand, 16 episode pills, previous/next, progress
      and reset all compete for one row; it wraps to several rows and eats viewport height
      (the figure offset is measured, so it does not overlap, but it does shrink the stage).
- [x] **F7 · `addMatrixLabel` has the same viewport problem.** Its cell size, row height and
      font are fixed (`cellW 96`, `rowH 72`, `fontSize 46`) and only the row height is exposed.

### Still to sweep

- [x] Every chapter page at all five viewports: figure, checkpoint, feedback, review.
- [x] Quiz modal at 360 px and landscape, including matrix answers.
- [x] Overview page and TopBar at 360 px.
- [x] Controls overlay on slider-heavy chapters (ch03, ch07, ch12, ch15).
- [x] Focus order, live-region noise and keyboard traps after any lock change.
- [x] Dead code left by earlier phases (unused CSS tokens, scroll-lock helpers, stale comments).
- [x] Any further issues reported by the user.

Run `bun run a11y` and `bun run lighthouse` on the current build as the audit baseline.

---

## Step 2 — Figure viewport and scroll behaviour

- [x] Derive the figure height from the available space, not a bare `40dvh`:
      `min(40dvh, 100dvh - var(--topbar-h) - safe-area - text minimum)` with a sensible
      min/max, and `min-h-0` on the flex/grid chain so nothing overflows silently.
- [x] Reserve space for the controls instead of overlaying the canvas on short screens;
      collapse the controls into a disclosure when they would cover too much.
- [x] Stop locking the page while a checkpoint, feedback card or review sheet is pending.
      Keep the lock only while an animation is actually playing, or remove it entirely and
      rely on the section-activation gate. Delete the rubber-band code if it becomes unused.
- [x] Keep the checkpoint card reachable while scrolling; do not auto-scroll it under the
      sticky figure.
- [x] Update `figureMachine` lock semantics and its tests, plus the e2e expectations.

## Step 3 — Canvas label legibility

- [x] Compute the label sprite scale from `G.size` and the camera half-extents
      (`viewHalfExtents`) instead of a fixed `[2, 0.5]` world size.
- [x] Target a minimum on-screen text height (≈14–16 px) and clamp the resulting label width
      to the visible world box.
- [x] Tighten the offscreen texture bounds to the measured text and include the size in the
      texture cache key.
- [x] Apply the same treatment to `addMatrixLabel`.
- [x] Refresh the visual baselines and compare desktop vs. mobile frames.

## Step 4 — Math in answers

- [x] Constrain `.math-inline` / `mjx-container` inside `.rich`: `max-width: 100%`,
      horizontal overflow only when unavoidable, no clipping by the button.
- [x] Restructure the answer button as a grid: key, answer content (`min-w-0`), state icon.
      Matrix answers get a full-width row and `items-start` alignment.
- [x] Apply the same fix to checkpoint feedback and review-sheet answers.
- [x] Test with the matrix-heavy answers from ch03/ch04 at 360 px and desktop.

## Step 5 — Audit sweep and polish

- [x] TopBar density at 360 px (brand, episodes, prev/next, progress, reset).
- [x] Controls overlay on slider-heavy chapters.
- [x] Quiz modal on short and landscape screens.
- [x] Focus rings, live-region noise, checkpoint card under the sticky figure.
- [x] Remaining findings from Step 1.
- [x] Any further issues the user adds.

## Step 6 — Verification

For each workstream: `bun run check`, `bun run build`, `bun run e2e` (desktop, 360 px,
landscape), `bun run a11y`, `bun run lighthouse`. All gates are green for this rework.
