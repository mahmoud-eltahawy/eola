# Changelog

All notable changes are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/)
and the project uses semantic versioning.

## [0.3.0]

### Changed
- The product is English-only: `lang="en" dir="ltr"`, English UI and content, English-only terminology,
  no locale layer or language switch.
- All sixteen chapters rewritten in English around web-native interaction (manipulate first, short
  replayable motion, prediction prompts, misconception boxes, concept maps).
- Chapter content now follows Axler-style terminology (`linear map`, `null space`, `range`,
  `inner product`) with synonyms recorded in the glossary.
- Non-square matrices, 3D transforms, duality, Markov chains, PCA and elimination are all available.

### Added
- Checkpoint feedback loop: a wrong answer keeps the card up with the explanation, a replay action,
  and a review sheet; hints appear after two attempts.
- Per-chapter completion, overall progress, previous/next chapter, and a chapters overview page.
- Accessible canvas descriptions, live-region announcements, focus management, quiz dialog semantics,
  labelled sliders, and a progress bar.
- PWA manifest, service worker for offline reading, icons, Open Graph metadata and a feedback link.
- CI workflow for check, build, perf and accuracy; release and maintenance docs.

### Fixed
- Section activation can no longer skip a section with an unpassed checkpoint.
- Math is exposed to screen readers through assistive MathML while the visual SVG is hidden.

## [0.2.0]
- Phase 0–2 groundwork: visual/perf/a11y/accuracy baselines, bundle splitting, the figure reducer,
  persistence, accessibility and mobile passes.

## [0.1.0]
- Initial sixteen-chapter course skeleton.
