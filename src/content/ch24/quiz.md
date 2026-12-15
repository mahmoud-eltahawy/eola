<!-- threshold: 0.7 -->

## What is $\lVert(3, 4)\rVert_2$?

- [ ] 7
- [x] 5
- [ ] 12
- [ ] 25

> [!NOTE]
> $\sqrt{3^2 + 4^2} = 5$.

## What is the $L^2$ condition number of $\begin{pmatrix} 4 & 0 \\ 0 & 0.5 \end{pmatrix}$?

- [ ] 4
- [ ] 0.5
- [x] 8
- [ ] 2

> [!NOTE]
> Singular values 4 and 0.5, so $\kappa = 4/0.5 = 8$.

## A matrix has a very large condition number. What does that mean?

- [ ] The matrix is close to the identity
- [ ] The solution is always wrong
- [ ] The determinant is large
- [x] A small input error can produce a large output error

> [!NOTE]
> The relative error can be amplified by $\kappa$.

## In double precision, what is $1 - (1 - 10^{-16})$?

- [ ] $10^{-16}$
- [x] 0
- [ ] 1
- [ ] $-10^{-16}$

> [!NOTE]
> $1 - 10^{-16}$ rounds to 1, so the difference is zero.

## What is the condition number of a rotation matrix (in the $L^2$ norm)?

- [ ] 0
- [x] 1
- [ ] The angle
- [ ] Infinite

> [!NOTE]
> Both singular values are 1: rotations neither stretch nor squash.

## Which is usually more numerically stable?

- [ ] Computing the inverse and multiplying
- [x] Solving with a factorization (QR or SVD)
- [ ] Taking the determinant and using Cramer's rule
- [ ] Rounding to integers

> [!NOTE]
> Forming the inverse adds error; factorizations solve the same system with better stability.
