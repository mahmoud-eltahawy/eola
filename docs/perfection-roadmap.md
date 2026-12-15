# Perfection Roadmap — Linear Algebra, Built Up

Goal: take the site from "working series" to a polished, serious, long-lived learning product.
Principle: **correctness and comprehension first, then reliability, then performance, then cosmetics.**
No item ships without its gate passing. Items are sequenced by dependency, not by ease.

---

## Definition of "perfect" ( DONE )
---

## Phase 0 — Baseline and safety net ( DONE )

## Phase 1 — Code architecture hardening ( DONE )

## Phase 2 — UX perfection ( DONE )

1. **Orientation**: TopBar gains per-chapter completion (✓ when all checkpoints passed), overall progress %, prev/next chapter buttons, and a chapters overview page (objectives + scene thumbnails per chapter). Resume-where-you-left-off on reload (Phase 1.5).
2. **Checkpoint UX**: after 2 failed attempts show a targeted hint (authored per checkpoint — extends the grammar with an optional hint paragraph); a “Review this section” escape that opens the section text without weakening the gate; attempts are never punished beyond the replay loop.
3. **Keyboard & focus**: full keyboard completion (already mostly buttons/sliders — audit tab order), visible focus rings, focus moves to the checkpoint card on reveal and back sensibly on pass, QuizModal focus trap + Esc + return-focus.
4. **Screen readers**: `role="img"` + `aria-label` on the canvas with a per-scene text description (authored in `lesson.md` as alt text, compiled alongside); `aria-live` announcements for checkpoint reveal/pass/fail; slider outputs labelled; MathJax SVG already carries alttext.
5. **Motion & contrast**: reduced-motion pass over *all* motion (not just the bounce: progress bar, panel transitions, chapter transitions); contrast audit of muted text on panel backgrounds; success never conveyed by color alone (✓ text already — keep).
6. **Mobile**: layout pass at 360 px (figure height, checkpoint card placement vs. sticky figure, slider touch targets ≥ 44 px, safe-area insets), landscape behaviour, small-height handling for the overlay.
7. **Typography**: self-hosted Arabic webfont (subset, e.g. Noto Kufi Arabic or IBM Plex Sans Arabic) with `font-display: swap` and metric-matched fallbacks; fluid type scale; serif display face for epigraphs if quotes return.

Exit gate: axe clean, keyboard-only completion of one full chapter, Lighthouse a11y ≥ 95, mobile e2e green.

## Phase 3 — Content perfection (the heart of it)

Per chapter, in order 01→16, with a sign-off checklist per chapter:

1. **Curriculum audit**: for each chapter, compare against Axler's *Linear Algebra Done Right* for rigor (definitions before computation, counterexamples) and *Discovering Linear Algebra* for intuition and examples. Treat the sequence as a web course, not as a video series. Apply deltas as original English prose — never copied text.
2. **Accuracy verification**: recompute every equation, checkpoint answer, and quiz key (scripted where numeric). Fix any wrong constants (the class of bug found in the fast-written chapters).
3. **Terminology alignment**: audit `TERMS` against Axler's *Linear Algebra Done Right* (primary) and *Discovering Linear Algebra*; one canonical term per concept, synonyms recorded in the glossary, never invent vocabulary silently. The product is English-only: no second language, no locale layer.
4. **Pedagogy uniform pass**: objectives → bridge first-line → imagination hook → prediction prompt → worked example → checkpoint (fresh numbers, application level) → closing concept map. Common-misconceptions box per chapter (Axler's counterexample habit: offset line, shear with det 1, 3 vectors in the plane…).
5. **Checkpoint/quiz quality**: each checkpoint tests the section's *one* idea (not recall of the worked example); explanations justify why wrong options fail; quizzes span recall → apply → justify → counterexample; correct-answer positions stay shuffled.
6. **Interaction craft**: short replayable motion where motion explains the idea, manipulable figures where manipulation explains it, no label clutter, English-only labels, math symbols only where they belong, colour semantics consistent across chapters, camera framing checked at desktop and mobile in the visual suite.
7. **Quotes decision gate (resolved)**: no quotes. The unused epigraph machinery (parser field, types, Lesson rendering, CSS) was deleted; nothing is left dormant.
8. **Hands-on coverage**: where a concept is *done* by manipulating (systems, eigen hunt, SVD explorer), ensure a slider scene exists; where exploration is passive, add prediction prompts so the learner commits before the morph resolves.

Exit gate per chapter: content checklist signed, numbers verified, visual baselines updated, checkpoint loop exercised end-to-end in the browser.

## Phase 4 — Platform and reach ( DONE )

1. **Sharing/SEO**: meta description, Open Graph tags + generated OG image, favicon set, `theme-color`, canonical URLs. Evaluate pretty paths (`/ch04`) with SPA fallback vs. keeping `?chapter=` (only if SEO matters — decide with data, not fashion).
2. **PWA**: manifest, service worker caching app shell + chapter chunks + fonts (offline reading), installability criteria met.
3. **Performance budgets in CI**: main/chapter gzip budgets, font payload budget, build-time budget for the content compiler.
4. **Release engineering**: semantic versioning + CHANGELOG, preview deployments per PR, rollback procedure.
5. **Feedback channel**: in-app “Report an error” link (mailto/GitHub issue template) on every chapter footer — errors in content are inevitable; make reporting one tap.

Exit gate: Lighthouse ≥ 95 across categories on a mid phone over 4G throttling; offline reload of a visited chapter works.

Status: SEO metadata, icons, manifest, service worker (offline shell verified in e2e), release docs, CI budgets and the feedback link are in place. Lighthouse (median of 3 runs, Playwright Chromium) scores 96 performance / 100 accessibility / 96 best practices / 100 SEO, and the keyboard-only e2e passes. Canonical and absolute OG URLs wait for the public deployment URL.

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
