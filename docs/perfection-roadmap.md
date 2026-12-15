# Graphics Track Roadmap — Linear Algebra for Graphics Programmers

Status: implemented. English-only product, no i18n layer.
The eight graphics chapters (ch17–ch24), the sixteen core bridges, the track metadata and the
`[!GRAPHICS]` callout are in place. Per-chapter accuracy sign-off remains a human review.
This replaces the earlier UI roadmap (which is implemented).

## Non-negotiables

- The subject is **linear algebra**. Graphics is the motivation, never the subject.
- No code, no GLSL, no APIs, no pipeline tutorials. Scenes are visual mathematics, not programs.
- Every chapter keeps the existing shape: English prose, one scene per section, a checkpoint with a
  hint, a quiz, and a glossary.
- The sixteen core chapters are the spine; graphics chapters are applications built on them.
- No chapter ships without `content:compile`, `check`, `build`, `perf`, `accuracy`, `visual` (if a
  scene changed), `e2e`, `a11y` and Lighthouse.

## Part 1 — The graphics track (ch17 → ch24)

| Chapter | Linear algebra core | Graphics motivation |
|---|---|---|
| **ch17 · Affine Geometry and Homogeneous Coordinates** | Affine maps, why translation is not linear, points vs. directions, projective coordinates | Moving objects in a scene |
| **ch18 · Projection and the Camera** | Projections, orthographic vs. perspective, the perspective divide, view and projection matrices | Seeing a 3D scene on a 2D screen |
| **ch19 · Barycentric Coordinates and Interpolation** | Affine combinations, triangle coordinates, interpolation under a projective map | Why a texture looks right on a tilted triangle |
| **ch20 · Normals, Orthogonality and the Normal Matrix** | Orthogonal complements, transpose, inverse transpose | Shading and facing |
| **ch21 · Rotations, Complex Numbers and Quaternions** | $SO(2)$, $SO(3)$, quaternion algebra, interpolation on a sphere | Orientation without gimbal lock |
| **ch22 · Polynomial Curves and Surfaces** | Spaces of polynomials, Bézier and B-spline bases, derivatives | Smooth shapes and normals |
| **ch23 · Rays, Linearity and Monte Carlo** | Intersections as linear systems, linearity of expectation, variance | Ray tracing and sampling |
| **ch24 · Conditioning and Numerical Stability** | Norms, condition numbers, floating-point behaviour | Why graphics code breaks at large coordinates |

Each chapter follows the same per-chapter loop:

1. Curriculum audit against Axler's *Linear Algebra Done Right* and *Discovering Linear Algebra*.
2. English rewrite of `lesson.md`, `quiz.md`, `glossary.md`.
3. Accuracy: every equation, checkpoint key, quiz key and numeric claim.
4. Terminology: one canonical English term per concept, synonyms in the glossary.
5. Pedagogy: objectives → concrete hook → prediction → worked example → checkpoint → concept map,
   plus a misconceptions box.
6. Checkpoint/quiz quality: one idea per checkpoint, explanations justify wrong options, keys shuffled.
7. Interaction craft: short replayable motion, manipulate first, no video pacing.
8. Sign-off and gates.

## Part 2 — Graphics bridges in the core chapters

One conceptual callout per core chapter, two or three sentences at most, pointing forward:

| Chapter | Bridge |
|---|---|
| ch01 Vectors | Vectors are typed data (`vec2`, `vec3`, `vec4`); positions often carry a fourth component. |
| ch02 Combinations and Basis | A basis is a coordinate frame: object, world, camera and tangent spaces. |
| ch03 Matrices and Maps | Column-major vs. row-major is a layout choice; the map is the same. |
| ch04 Equations and Inverse | Inverses for view matrices, ray parameters, rank and degenerate cameras. |
| ch05 Dot and Cross | Normals, backface culling, triangle area and barycentric coordinates. |
| ch06 Eigen | Covariance, principal axes and stable orientation. |
| ch07 Abstract Spaces and SVD | Transform decomposition, condition number, why normals use the inverse transpose. |
| ch08 Non-square Matrices | Projection $3D \to 2D$ is exactly a non-square map; frusta and rank. |
| ch09 Cramer's Rule | A caution: elegant on paper, elimination is what numerical code uses. |
| ch10 Change of Basis | World ↔ view ↔ object ↔ tangent space. |
| ch11 Composition | Model → world → view → clip is matrix composition, in that order. |
| ch12 3D Transforms | Handedness, winding and the sign of the determinant. |
| ch13 Duality | Normals and gradients as covectors. |
| ch14 Markov Chains | State transitions and sampling. |
| ch15 PCA from SVD | Point clouds, normal estimation and mesh simplification. |
| ch16 Elimination | Small-system solving and numerical stability. |

Bridges stay conceptual: no code, no API names as subject matter.

## Part 3 — Product changes

- Add `track: 'core' | 'graphics'` and optional `prerequisites` to `CurriculumEntry`; show them on the overview.
- Group the TopBar episode strip by track (it already scrolls horizontally).
- Add a distinct `[!GRAPHICS]` callout style (parser + CSS) so bridges are visually consistent.
- Extend the visual suite: eight chapters of roughly four scenes each will roughly double its runtime;
  plan baselines and thumbnail generation accordingly.
- Progress counts every ready chapter; the overview shows the two tracks without changing the saved schema.

## Part 4 — Sequencing

1. ch17 Homogeneous Coordinates and ch18 Projection and the Camera.
2. Graphics bridges in ch01, ch03, ch05, ch10, ch11 and ch12.
3. ch19 Barycentric Coordinates and ch20 Normals.
4. ch21 Rotations and Quaternions, ch22 Curves.
5. ch23 Sampling and ch24 Conditioning.

## Verification per chapter

`content:compile` → `check` → `accuracy:update` → `visual:update` (if a scene changed) →
`build` → `perf:update` → e2e desktop/360/landscape → `a11y` → `lighthouse` → commit.
