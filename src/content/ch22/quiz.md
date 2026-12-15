<!-- threshold: 0.7 -->

## How many control points does a cubic Bézier curve have?

- [ ] 2
- [ ] 3
- [x] 4
- [ ] 5

> [!NOTE]
> Cubic means degree 3, and a degree-$n$ Bézier has $n+1$ control points.

## What do the Bernstein weights sum to for every $t$?

- [x] 1
- [ ] 0
- [ ] $t$
- [ ] It depends on the control points

> [!NOTE]
> They form an affine combination, which is why the curve stays in the convex hull.

## Where is a cubic Bézier at $t = 1$?

- [ ] $P_0$
- [ ] $P_1$
- [ ] $P_2$
- [x] $P_3$

> [!NOTE]
> At $t=1$ only the last weight is non-zero.

## de Casteljau evaluates a curve using…

- [x] Repeated linear interpolation
- [ ] Matrix inversion
- [ ] Determinants
- [ ] Cross products

> [!NOTE]
> Each level is a weighted average of the previous one.

## A normal to the surface $S(u, v)$ is…

- [x] $S_u \times S_v$
- [ ] $S_u + S_v$
- [ ] $S_u \cdot S_v$
- [ ] $S(u, v)$

> [!NOTE]
> The partial derivatives span the tangent plane; their cross product is perpendicular to it.

## What is the dimension of the space of polynomials of degree 3 or less?

- [ ] 3
- [x] 4
- [ ] 5
- [ ] Infinite

> [!NOTE]
> The basis is $1, x, x^2, x^3$.
