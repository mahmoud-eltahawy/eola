<!-- threshold: 0.7 -->

## A $2\times 3$ matrix: how many columns does it have?

- [ ] 2
- [x] 3
- [ ] 6
- [ ] Depends on the input

> [!NOTE]
> $m \times n$ means $m$ rows and $n$ columns: here 3 columns, each in the plane.

## Where do the columns of a $2\times 3$ matrix live?

- [ ] In 3D space
- [x] In the plane
- [ ] Always on one line
- [ ] They have no meaning

> [!NOTE]
> It has 2 rows, so each column has two entries: a vector in the plane.

## What is the product of a $2\times 3$ matrix and a $3\times 2$ matrix?

- [ ] $3\times 3$
- [ ] $2\times 3$
- [x] $2\times 2$
- [ ] The product is impossible

> [!NOTE]
> The inner dimensions (3) match, so the outer dimensions remain: $2\times 2$.

## What is the rank of $\begin{pmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \end{pmatrix}$?

- [ ] 3
- [x] 2
- [ ] 1
- [ ] 0

> [!NOTE]
> Only two independent columns (the third is zero), and the rank cannot exceed the number of rows.

## Can a $3\times 2$ matrix have rank 3?

- [ ] Yes, always
- [ ] Yes, if its columns are independent
- [x] No, the maximum is 2
- [ ] Only if its determinant is zero

> [!NOTE]
> Rank ≤ the smaller dimension: with only two columns, the maximum is 2.

## Why do we use non-square matrices?

- [ ] Because they are easier to invert
- [x] To change dimensions and compress information
- [ ] Because square matrices do not work
- [ ] Because they may have full rank

> [!NOTE]
> Like a camera (3D → 2D) or projecting high-dimensional data onto the plane.
