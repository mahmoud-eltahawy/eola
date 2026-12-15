<!-- threshold: 0.7 -->

## When does a matrix have an inverse?

- [ ] Always
- [x] When its determinant is not zero
- [ ] When it is square
- [ ] When its two columns are equal

> [!NOTE]
> If the plane collapses onto a line, the motion cannot be undone: an inverse needs a map that loses no dimension.

## What is the solution of $\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} 3 \\ 1 \end{pmatrix}$?

- [ ] $(1, 2)$
- [ ] $(2, 2)$
- [x] $(2, 1)$
- [ ] $(3, 0)$

> [!NOTE]
> Two equations: $x + y = 3$ and $x - y = 1$; adding them gives $2x = 4$, then $y = 1$.

## What is the rank of the $2\times 2$ identity matrix?

- [ ] 0
- [ ] 1
- [x] 2
- [ ] It depends on the vector

> [!NOTE]
> Its columns are independent and span the whole plane.

## What is the column space of a matrix whose determinant is zero?

- [ ] The whole plane
- [x] A line or a point only
- [ ] Always a single point
- [ ] It cannot be defined

> [!NOTE]
> A collapsed dimension means the image is smaller than the plane.

## What is the null space of $\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$?

- [ ] Only the zero vector
- [x] A line in the direction $\begin{pmatrix} -2 \\ 1 \end{pmatrix}$
- [ ] The whole plane
- [ ] A line in the direction $\begin{pmatrix} 1 \\ 2 \end{pmatrix}$

> [!NOTE]
> The first row gives $x + 2y = 0$, so $x = -2y$: every solution is a multiple of $\begin{pmatrix} -2 \\ 1 \end{pmatrix}$.

## A $2\times 2$ matrix has rank 1. What is its nullity?

- [ ] 0
- [x] 1
- [ ] 2
- [ ] 3

> [!NOTE]
> $\operatorname{rank} + \operatorname{nullity} = 2$, so the nullity is $2 - 1 = 1$.
