<!-- threshold: 0.7 -->

## What do the columns of a Markov transition matrix represent?

- [x] Probability distributions, each summing to 1
- [ ] Vectors of length 1
- [ ] Columns of the identity matrix
- [ ] Any positive numbers

> [!NOTE]
> A column describes where the mass goes: probabilities that add to 1.

## A Markov steady state is an eigenvector for which value?

- [ ] $\lambda = 0$
- [x] $\lambda = 1$
- [ ] $\lambda = -1$
- [ ] It has nothing to do with eigenvalues

> [!NOTE]
> $A v = v$ means $\lambda = 1$.

## Why does the mass not explode in a Markov chain?

- [x] Because the columns preserve the sum (each sums to 1)
- [ ] Because the matrix is diagonal
- [ ] Because all eigenvalues are zero
- [ ] Because the state is always 1

> [!NOTE]
> The total stays constant at every step.

## If an iteration has eigenvalue $0.2$, what happens to its component after $n$ steps?

- [x] It shrinks like $0.2^n$
- [ ] It doubles
- [ ] It stays constant
- [ ] Its sign flips each time

> [!NOTE]
> Each step multiplies by $0.2$, so it tends to zero.

## What does the state look like after many steps?

- [x] It approaches the eigenvector for 1
- [ ] It spins forever
- [ ] It collapses to zero
- [ ] It always returns to the start

> [!NOTE]
> The other components fade, and the eigen-direction for 1 survives with the total mass.

## $A = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ (swap the two states): what are its steady states?

- [x] Every $v$ with $x = y$ (such as $(1,1)$)
- [ ] Only $(1, 0)$
- [ ] Only $(0, 1)$
- [ ] There are none

> [!NOTE]
> $A$ swaps the two entries, so being steady means the entries are equal.
