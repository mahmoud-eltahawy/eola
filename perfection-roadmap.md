# Perfection Roadmap — جوهر الجبر الخطي

Goal: take the site from "working series" to a polished, serious, long-lived learning product.
Principle: **correctness and comprehension first, then reliability, then performance, then cosmetics.**
No item ships without its gate passing. Items are sequenced by dependency, not by ease.

---

## Definition of "perfect" (quality bars)

| Axis | Bar |
|---|---|
| Correctness | Every formula, checkpoint answer, quiz answer, and scene claim independently verified; geometry never clipped on any viewport |
| Learning | Every section: bridge → imagination hook → animation → mandatory checkpoint; objectives + closing concept map per chapter |
| UX | Pause/resume exactly where left off (across reloads); no dead ends when stuck; fully keyboard-operable |
| Accessibility | WCAG 2.2 AA: keyboard-only completion possible, screen-reader text for every animation, focus visible, contrast ≥ 4.5:1, reduced-motion respected |
| Performance | Main bundle ≤ 60 kB gzip (app code); each chapter ≤ 25 kB gzip; ≥ 55 fps on a mid-range phone while a scene plays; LCP < 2.5 s on 4G |
| Reliability | 0 page errors across the full e2e sweep; chapter load failures degrade to a readable message, never a blank page |
| Maintainability | CI gates: typecheck, lint, unit tests, e2e, visual regression, bundle budgets, generated-content freshness — all green on every change |

---

## Phase 0 — Baseline and safety net (first)

Audit exists only in chat history today; make it mechanical.

1. **Visual regression**: screenshot every scene at 3 timestamps × desktop/mobile; store baselines; fail on diffs. This permanently replaces the manual overflow hunts.
2. **Performance baseline**: record per-scene frame-time (draw cost), label-texture allocations per frame, bundle sizes per chunk, and Lighthouse scores. Budgets become CI assertions.
3. **Accessibility baseline**: axe-core pass + manual keyboard walk; record violations as the Phase 2 backlog with priorities.
4. **Content accuracy baseline**: checklist per chapter (every numeric claim in lessons/checkpoints/quizzes recomputed; every scene claim checked against its code).

Exit gate: CI green on main; baselines recorded; no open P0 defects.

## Phase 1 — Code architecture hardening

1. **Split the main bundle.** three.js currently ships in the initial chunk (~165 kB gzip main). Lazy-load `Figure`/`Stage` (dynamic import from `ChapterView`, like chapters) so first paint is app shell + text only. Budget: main ≤ 60 kB gzip.
2. **Figure state machine rewrite.** The imperative signal-mirror logic in `Figure.tsx` (~356 lines, site of the stale-read lock bug and the IO-guard patch) becomes an explicit pure reducer: `events (status, sceneChanged, confirm, pick, pass, replay) → state (phase, lock, revealed)` with unit tests for every transition, including fail→replay and scene-switch mid-gate. No read-after-write on signals, ever.
3. **Stage performance.** (a) Label texture cache keyed by text+style+DPR (today every label redraws its offscreen canvas every frame). (b) Skip redraws when params/camera are unchanged for slider scenes. (c) Adaptive pixel ratio under sustained frame time. (d) Dispose audit: zero leaked geometries/textures after 60 s of any scene (test).
4. **Scene bounds test harness.** Generalize the `numberLine` test: every scene's `draw` runs at sampled times and slider extremes against a stubbed G; assert no throw and all geometry within the guaranteed ±8 view box.
5. **Persistence layer.** Versioned `localStorage` for: passed checkpoints, active section per chapter, slider positions, best quiz scores. Schema version + migration + reset-progress UI. (Replaces today's session-only state.)
6. **Robustness.** `ErrorBoundary` around figure and chapter view; WebGL-unavailable fallback showing the section text and a notice; failed chunk load → retry button; `tryAsync` around dynamic imports consistently.
7. **Generated-content hygiene.** `compiled.ts` files total ~970 KB of committed source. Add a CI diff-summary (regenerate and show changed chapters) so content PRs are reviewable; keep the freshness test.

Exit gate: main-bundle budget met, reducer tests cover all transitions, zero leaked resources in the 60 s soak test, progress survives reload in e2e.

## Phase 2 — UX perfection

1. **Orientation**: TopBar gains per-chapter completion (✓ when all checkpoints passed), overall progress %, prev/next chapter buttons, and a chapters overview page (objectives + scene thumbnails per chapter). Resume-where-you-left-off on reload (Phase 1.5).
2. **Checkpoint UX**: after 2 failed attempts show a targeted hint (authored per checkpoint — extends the grammar with an optional hint paragraph); a «راجع هذا القسم» escape that scrolls to the section top and replays; attempts are never punished beyond the replay loop.
3. **Keyboard & focus**: full keyboard completion (already mostly buttons/sliders — audit tab order), visible focus rings, focus moves to the checkpoint card on reveal and back sensibly on pass, QuizModal focus trap + Esc + return-focus.
4. **Screen readers**: `role="img"` + `aria-label` on the canvas with a per-scene text description (authored in `lesson.md` as alt text, compiled alongside); `aria-live` announcements for checkpoint reveal/pass/fail; slider outputs labelled; MathJax SVG already carries alttext.
5. **Motion & contrast**: reduced-motion pass over *all* motion (not just the bounce: progress bar, panel transitions, chapter transitions); contrast audit of muted text on panel backgrounds; success never conveyed by color alone (✓ text already — keep).
6. **Mobile**: layout pass at 360 px (figure height, checkpoint card placement vs. sticky figure, slider touch targets ≥ 44 px, safe-area insets), landscape behaviour, small-height handling for the overlay.
7. **Typography**: self-hosted Arabic webfont (subset, e.g. Noto Kufi Arabic or IBM Plex Sans Arabic) with `font-display: swap` and metric-matched fallbacks; fluid type scale; serif display face for epigraphs if quotes return.

Exit gate: axe clean, keyboard-only completion of one full chapter, Lighthouse a11y ≥ 95, mobile e2e green.

## Phase 3 — Content perfection (the heart of it)

Per chapter, in order 01→16, with a sign-off checklist per chapter:

1. **Fidelity audit vs. Essence**: for each chapter, compare against the official 3b1b lesson page (structure, examples, animation beats, closing question) and Axler for rigor gaps (definitions before computation, counterexamples). Apply deltas as original Arabic — never copied text.
2. **Accuracy verification**: recompute every equation, checkpoint answer, and quiz key (scripted where numeric). Fix any wrong constants (the class of bug found in the fast-written chapters).
3. **Terminology alignment**: audit `TERMS` against the Egyptian high-school material once a copy is available; until then, flag every term without a school counterpart as "univ" (already the convention) and never invent vocabulary silently (the «قطع» incident is the cautionary tale).
4. **Pedagogy uniform pass**: objectives → bridge first-line → imagination hook → prediction prompt → worked example → checkpoint (fresh numbers, application level) → closing concept map. Common-misconceptions box per chapter (Axler's counterexample habit: offset line, shear with det 1, 3 vectors in the plane…).
5. **Checkpoint/quiz quality**: each checkpoint tests the section's *one* idea (not recall of the worked example); explanations justify why wrong options fail; quizzes span recall → apply → justify → counterexample; correct-answer positions stay shuffled.
6. **Scene craft**: choreography vs. Essence beats, label clutter, bilingual consistency (Arabic labels, math symbols only where they belong), color semantics consistent across chapters, camera framing screenshots at desktop+mobile in the visual suite.
7. **Quotes decision gate**: either (a) ship verified classical quotes — each with a source locator, professionally checked, never paraphrase-as-quote — or (b) delete the unused epigraph machinery (parser field, types, Lesson rendering, CSS) so dead code doesn't rot. No third option of leaving it dormant.
8. **Hands-on coverage**: where a concept is *done* by manipulating (systems, eigen hunt, SVD explorer), ensure a slider scene exists; where exploration is passive, add prediction prompts so the learner commits before the morph resolves.

Exit gate per chapter: fidelity checklist signed, numbers verified, visual baselines updated, checkpoint loop exercised end-to-end in the browser.

## Phase 4 — Platform and reach

1. **Sharing/SEO**: meta description, Open Graph tags + generated OG image, favicon set, `theme-color`, canonical URLs. Evaluate pretty paths (`/ch04`) with SPA fallback vs. keeping `?chapter=` (only if SEO matters — decide with data, not fashion).
2. **PWA**: manifest, service worker caching app shell + chapter chunks + fonts (offline reading), installability criteria met.
3. **Performance budgets in CI**: main/chapter gzip budgets, font payload budget, build-time budget for the content compiler.
4. **Release engineering**: semantic versioning + CHANGELOG, preview deployments per PR, rollback procedure.
5. **Feedback channel**: in-app "بلّغ عن خطأ" link (mailto/GitHub issue template) on every chapter footer — errors in content are inevitable; make reporting one tap.

Exit gate: Lighthouse ≥ 95 across categories on a mid phone over 4G throttling; offline reload of a visited chapter works.

## Phase 5 — Continuous perfection loop

1. **Quarterly content audit**: re-run accuracy + fidelity checklists; rotate one chapter per month through the full Phase-3 treatment (they will not all stay at day-one quality otherwise).
2. **Learning analytics (local-first)**: checkpoint attempt counts and quiz scores stay on-device; an opt-in, privacy-respecting aggregate could later show which sections trip learners — content fixes driven by evidence.
3. **Regression suite growth**: every bug found in production becomes a test (the stale-lock bug and the IO-guard bug are the first entries).
4. **Dependency hygiene**: pinned versions, quarterly `bun update` with full check + visual sweep, deprecation watch (three.js, marked, mathjax-full).

---

## Sequencing and dependencies

```
Phase 0 (baseline) ──► Phase 1 (architecture) ──► Phase 2 (UX)
        │                      │
        └──► Phase 3 (content, chapter by chapter, can overlap 1–2) ──► Phase 4 (platform) ──► Phase 5 (loop)
```

- Phase 0 gates everything: without CI/e2e/visual baselines, later polish is unverifiable.
- Phase 1.2 (Figure reducer) before 1.5 (persistence) and before any new checkpoint UX in Phase 2.
- Phase 3 quotes decision (gate 3.7) can run in parallel with everything — it's research, not code.
- Phase 4 SEO/PWA last: they amplify whatever quality exists; polishing reach before content would market flaws.

## Risks and honest trade-offs

- **Scope**: this is weeks of work, not days. The phase gates exist so each phase is shippable alone.
- **Persistence + hard gate**: resuming mid-section must restore the exact gate state (animation finished? checkpoint revealed?) — the reducer (1.2) makes this definable; ad-hoc state would not survive it.
- **Visual baselines churn**: scene polish (Phase 3.6) invalidates screenshots; accept baseline updates only alongside reviewed diffs.
- **Quote research cost**: verified classical quotes are the slowest item per line of output. The gate (3.7) exists so the series is never blocked on it.

## Definition of done (whole program)

The site is "perfect" when: a new learner can finish all 16 chapters on a mid-range phone, offline after first visit, entirely by keyboard if they wish, never meeting a clipped scene, a wrong number, an unexplained jump, or an unverifiable claim — and every one of those properties is enforced by an automated gate, not by memory.
