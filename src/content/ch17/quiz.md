<!-- threshold: 0.7 -->

## Which map is not linear?

- [ ] $(x, y) \mapsto (2x, y)$
- [x] $(x, y) \mapsto (x + 1, y)$
- [ ] $(x, y) \mapsto (y, x)$
- [ ] $(x, y) \mapsto (0, y)$

> [!NOTE]
> It moves the origin: $(0,0) \mapsto (1,0)$. A linear map fixes the origin.

## In homogeneous coordinates, how do we write a direction?

- [ ] $w = 1$
- [x] $w = 0$
- [ ] $w = -1$
- [ ] It has no third coordinate

> [!NOTE]
> A direction is a difference, so translation must not affect it: $w = 0$. A point has $w = 1$.

## What is $(2, 1, 1)$ after the affine map $\begin{pmatrix} 1 & 0 & 3 \\ 0 & 1 & -1 \\ 0 & 0 & 1 \end{pmatrix}$?

- [x] $(5, 0, 1)$
- [ ] $(2, 1, 1)$
- [ ] $(3, -1, 0)$
- [ ] $(5, 0, 0)$

> [!NOTE]
> Add the shift: $(2 + 3,\; 1 - 1,\; 1) = (5, 0, 1)$.

## What does the last row $(0\ 0\ 1)$ guarantee?

- [x] The last coordinate stays 1
- [ ] The determinant is 1
- [ ] The map is a rotation
- [ ] The origin never moves

> [!NOTE]
> It keeps the lifted point on the plane $w = 1$, which is what makes the map affine.

## Translate by $(1,0)$ and then rotate $90^\circ$ counter-clockwise. Which matrix product represents that?

- [x] $R\,T$
- [ ] $T\,R$
- [ ] $R + T$
- [ ] $T - R$

> [!NOTE]
> The map applied first is written closest to the vector: $R(Tv) = (RT)v$.

## A rotation about the point $(1, 0)$ is…

- [ ] Linear
- [x] Affine but not linear
- [ ] Not a transformation
- [ ] Always a translation

> [!NOTE]
> It moves the origin, so it is not linear; it is a rotation followed by a shift, hence affine.
