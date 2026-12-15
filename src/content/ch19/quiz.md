<!-- threshold: 0.7 -->

## What do the barycentric weights of a point sum to?

- [x] 1
- [ ] 0
- [ ] The area of the triangle
- [ ] It depends on the triangle

> [!NOTE]
> They form an affine combination: the total weight is one.

## A point has a negative barycentric weight. Where is it?

- [ ] Inside the triangle
- [x] Outside the triangle
- [ ] On an edge
- [ ] At a vertex

> [!NOTE]
> Inside means all three weights are non-negative.

## Which formula interpolates the corner values $f_A, f_B, f_C$?

- [x] $\alpha f_A + \beta f_B + \gamma f_C$
- [ ] $f_A + f_B + f_C$
- [ ] $\alpha f_A \cdot \beta f_B \cdot \gamma f_C$
- [ ] $(f_A + f_B + f_C)/3$ always

> [!NOTE]
> The weights sum to 1, so the result is the affine interpolation of the three values.

## Why do we need perspective-correct interpolation?

- [x] Screen-space affine interpolation does not match the 3D affine interpolation on a projected triangle
- [ ] Because colours are non-linear
- [ ] Because the triangle is always parallel to the screen
- [ ] Because barycentric coordinates are negative

> [!NOTE]
> Projection is projective, not affine; interpolating $f/w$ and $1/w$ and dividing restores the correct result.

## What do we interpolate linearly in screen space before dividing?

- [x] $f/w$ and $1/w$
- [ ] $f$ and $w$
- [ ] Only $f$
- [ ] Only $w$

> [!NOTE]
> The ratio $(f/w)/(1/w)$ is the perspective-correct attribute.

## If all three vertices have the same depth $w$, perspective-correct interpolation…

- [x] Reduces to ordinary linear interpolation
- [ ] Is undefined
- [ ] Doubles the value
- [ ] Needs a determinant

> [!NOTE]
> Equal depths cancel out of the correction formula.
