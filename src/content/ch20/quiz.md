<!-- threshold: 0.7 -->

## $v = (3, 4)$. Which vector is perpendicular to it?

- [x] $(-4, 3)$
- [ ] $(4, 3)$
- [ ] $(3, -4)$
- [ ] $(1, 1)$

> [!NOTE]
> $3\cdot(-4) + 4\cdot 3 = 0$. Swap the entries and negate one.

## What is the projection of $(3, 4)$ onto $u = (2, 1)$?

- [x] $(4, 2)$
- [ ] $(3, 4)$
- [ ] $(1, 2)$
- [ ] $(2, 1)$

> [!NOTE]
> $p\cdot u = 10$, $u\cdot u = 5$, so the coefficient is $2$ and the result is $2u = (4,2)$.

## For a rotation $M$, what is the normal matrix $(M^{-1})^T$?

- [x] $M$ itself
- [ ] $M^{-1}$
- [ ] The identity
- [ ] The zero matrix

> [!NOTE]
> $M^{-1} = M^T$ for a rotation, so $(M^{-1})^T = M$.

## What does Gram–Schmidt produce?

- [x] An orthonormal basis
- [ ] The original basis
- [ ] A single vector
- [ ] The inverse matrix

> [!NOTE]
> It removes projections and normalizes, giving perpendicular unit vectors.

## For a subspace $S$ of $\mathbb{R}^n$, what is $\dim S + \dim S^\perp$?

- [x] $n$
- [ ] $0$
- [ ] Always $2$
- [ ] It depends on the basis

> [!NOTE]
> Space splits into a part in $S$ and a part in $S^\perp$, and the dimensions add.

## Under a shear, does $M n$ stay perpendicular to $M t$?

- [ ] Yes, always
- [x] No, in general it does not
- [ ] Only when $n$ has length 1
- [ ] Only for rotations

> [!NOTE]
> A shear can tilt the naive normal away from perpendicularity; the inverse transpose is the correct matrix.
