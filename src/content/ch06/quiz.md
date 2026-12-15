<!-- threshold: 0.7 -->

## Which of these is an eigenvector of $\begin{pmatrix} 2 & 0 \\ 0 & 3 \end{pmatrix}$?

- [x] $\begin{pmatrix} 1 \\ 0 \end{pmatrix}$
- [ ] $\begin{pmatrix} 1 \\ 1 \end{pmatrix}$
- [ ] $\begin{pmatrix} 1 \\ 2 \end{pmatrix}$
- [ ] $\begin{pmatrix} 2 \\ 3 \end{pmatrix}$

> [!NOTE]
> $\begin{pmatrix} 2 & 0 \\ 0 & 3 \end{pmatrix}\begin{pmatrix} 1 \\ 0 \end{pmatrix} = \begin{pmatrix} 2 \\ 0 \end{pmatrix} = 2\begin{pmatrix} 1 \\ 0 \end{pmatrix}$: the direction did not change.

## What does a negative eigenvalue mean?

- [ ] There is no eigenvector
- [x] A stretch together with a direction flip
- [ ] Space collapsed onto a line
- [ ] The determinant is always positive

> [!NOTE]
> $A v = \lambda v$ with $\lambda < 0$: the same line, but on the opposite side.

## Why do we solve $\det(A - \lambda I) = 0$?

- [ ] Because the determinant is always zero
- [x] Because $A - \lambda I$ must collapse to have a non-zero solution
- [ ] Because eigenvalues are the diagonal entries
- [ ] Because the identity matrix solves everything

> [!NOTE]
> A non-zero $v$ in the null space of $A - \lambda I$ means its columns are dependent, that is, its determinant is zero.

## What are the eigenvalues of the shear $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$?

- [ ] 0 and 1
- [ ] 2 only
- [x] 1 (repeated)
- [ ] 1 and 2

> [!NOTE]
> $\det(A - \lambda I) = (1-\lambda)^2$: the root 1 is repeated, and the eigen-direction is the x-axis only.

## What is the trace of $\begin{pmatrix} 4 & 2 \\ 1 & 3 \end{pmatrix}$?

- [ ] 6
- [x] 7
- [ ] 10
- [ ] 12

> [!NOTE]
> The trace is the sum of the diagonal entries: $4 + 3 = 7$.

## If the two eigenvalues are 2 and 5, what is the determinant?

- [ ] 3
- [ ] 7
- [x] 10
- [ ] 25

> [!NOTE]
> The product of the eigenvalues is the determinant: $2 \times 5 = 10$.
