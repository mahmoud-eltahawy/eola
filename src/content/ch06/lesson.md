# Eigenvalues and eigenvectors

Some maps have special directions: they stretch them without twisting. These directions reveal the “skeleton” of the map, and they are the key to chapter 7.

- See an {{eigenvector}} as a direction that stays on its line after the map.
- Give the {{eigenvalue}} the meaning of a stretch (or a flip).
- Compute them from the characteristic equation, and shortcut with trace and determinant.

> [!GRAPHICS]
> **For graphics.** Eigen-directions are the stable directions of a map. In graphics they appear in covariance matrices, principal axes and repeated transforms (ch15).

## Vectors whose direction does not change
<!-- scene: eigen -->
<!-- scene-alt: A grid distorted by a fixed map, with an arrow rotating around the origin and a copy of it after the map. When the copy stays on the original arrow's line, it changes colour and the label Av = λv appears. -->

In the figure an arrow sweeps through every direction, with its copy after the map. Usually the arrow is twisted, but at certain moments it stays on its line: that is an {{eigenvector}}, and its stretch factor is the {{eigenvalue}}.

In one formula: $A v = \lambda v$: the map does not change the direction, it multiplies the length by $\lambda$.

Why care? Because an eigen-direction reveals what the map really does: along it, the map is just multiplication by a number, with no twisting at all.

Picture stretching a sheet of paper: some lines only lengthen, others also turn. The lines that only lengthen are the eigen-directions.

> [!TIP]
> An eigen-direction is “the line that does not bend”: every other direction turns, this one stays on its line.

<!-- check: question -->
What is the definition of an eigenvector?

- [x] A vector whose direction does not change under the map (its length or sign may change)
- [ ] A vector of length 1
- [ ] A vector perpendicular to the columns of the matrix
- [ ] Any vector in a diagonal matrix

> [!NOTE]
> The condition is $A v = \lambda v$: the output lies on the same line as $v$, and that is all we need.

> [!TIP]
> What matters is the line that survives, not the length or the orientation: the vector may stretch or flip and still be an eigenvector.

## Try it yourself
<!-- scene: eigenplay -->
<!-- scene-alt: A grid distorted by a matrix whose entries can be changed with sliders, with eight arrows for different directions and their images. Arrows that stay on their line are highlighted, and the values of λ, the trace and the determinant appear. -->

Move the entries $a, b, c, d$ and watch the eight arrows. The gold arrow is the one that stayed on its line. The two displayed values are the roots computed from the trace and the determinant.

> [!TIP]
> A symmetric matrix ($b = c$) always has two real eigenvalues and orthogonal eigen-directions. Try a non-symmetric matrix and watch the difference.

If the displayed eigenvalues are complex, the matrix rotates with no fixed direction at all: a pure rotation is the example.

<!-- check: question -->
For the diagonal matrix $\begin{pmatrix} 2 & 0 \\ 0 & 3 \end{pmatrix}$, what are its eigenvalues?

- [x] 2 and 3
- [ ] 0 and 0
- [ ] 5 and 6
- [ ] 1 and 1

> [!NOTE]
> In a diagonal matrix every axis is an eigen-direction, and the eigenvalue is the diagonal entry: the stretch is 2 in x and 3 in y.

> [!TIP]
> This is a diagonal matrix: no characteristic equation needed. Read what each axis does on its own.

## The eigenvalue is a scaling factor
<!-- scene: eigenstretch -->
<!-- scene-alt: A dashed eigen-direction line with a faint fixed vector v. The vector stretches, shrinks or flips as the changing value of λ changes, with labels for λ and the coordinates of λv. -->

Along an eigen-direction, the map does nothing but multiply the length by the {{eigenvalue}}. If $\lambda = 2$ the length doubles, if $\lambda = \frac{1}{2}$ it shrinks, and if it is negative the direction flips first.

> [!TIP]
> $\lambda$ is not a magic number: it is the final length for every unit of length along the eigen-direction.

Note that a negative $\lambda$ means the vector crosses to the other side of the origin; it does not mean the map is “inverse”.

<!-- check: question -->
If $\lambda = -1$, what happens to the eigenvector?

- [x] Its length stays the same and its direction reverses
- [ ] It becomes zero
- [ ] Its length doubles
- [ ] Nothing changes

> [!NOTE]
> Multiplying by $-1$ keeps the length and flips the direction: the vector goes to the opposite point on the same line.

> [!TIP]
> Multiplying by $-1$ does not erase the vector: where does the arrow go if you flip it along the same line?

## Computing them
<!-- scene: eigencalc -->
<!-- scene-alt: A coordinate grid where the polynomial curve λ² − 5λ + 6 appears on the λ axis. Its roots 2 and 3 appear gradually as points on the axis. -->

How do we find $\lambda$? The equation $A v = \lambda v$ means $(A - \lambda I) v = 0$: that is, $v$ lies in the {{nullSpace}} of $A - \lambda I$. Since we want $v \neq 0$, the matrix must collapse:

$$
\det(A - \lambda I) = 0
$$

This is the {{characteristicPoly}}, and its roots are the eigenvalues. In the figure, for $\begin{pmatrix} 3 & 1 \\ 0 & 2 \end{pmatrix}$ we get $\lambda^2 - 5\lambda + 6$, whose roots are 2 and 3.

> [!TIP]
> You have solved quadratic equations before; this is exactly the same thing: $\lambda^2 - 5\lambda + 6 = 0$ has roots 2 and 3.

The characteristic equation turns finding $\lambda$ into ordinary algebra: a quadratic in the plane, and a degree-$n$ polynomial in $n$ dimensions.

<!-- check: question -->
What are the eigenvalues of $\begin{pmatrix} 3 & 0 \\ 0 & -1 \end{pmatrix}$?

- [x] 3 and $-1$
- [ ] 3 and 1
- [ ] $-3$ and 1
- [ ] 0 and 0

> [!NOTE]
> The matrix is diagonal: the values are on the diagonal, and the eigen-directions are the axes.

> [!TIP]
> The sign is part of the number: the $-1$ on the diagonal gives a negative eigenvalue, not a positive one.

## The trace–determinant shortcut
<!-- scene: trace -->
<!-- scene-alt: A grid transforming through several different matrices. The trace and determinant appear on one side, the two eigenvalues computed from them on the other, and all of them update as the motion changes. -->

For a $2\times 2$ matrix: the sum of the two eigenvalues is the {{trace}} (the sum of the diagonal entries), and their product is the determinant. So two numbers are enough to know $\lambda_1, \lambda_2$: they must add to $\operatorname{tr}$ and multiply to $\det$.

> [!TIP]
> If no real pair has that sum and product, what remains is a rotation: $\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$ rotates the plane $90^\circ$ with no fixed direction.

> [!WARNING]
> Common misconception: a real matrix does not always have real eigenvalues. A rotation has complex ones; “no real eigenvector” does not mean the matrix is broken.

This is not a memorization trick: the eigenvalues are the roots of the characteristic polynomial, and its coefficients are the trace and determinant directly.

> [!THINK]
> A matrix rotates the plane $90^\circ$: does it have an eigenvector?

<!-- check: question -->
A matrix has trace 5 and determinant 6. What are its eigenvalues?

- [x] 2 and 3
- [ ] 5 and 6
- [ ] 1 and 6
- [ ] $-2$ and $-3$

> [!NOTE]
> Look for two numbers that add to 5 and multiply to 6: they are 2 and 3.

> [!TIP]
> Look for two numbers satisfying both conditions at once, not for the trace and determinant themselves. Try factoring 6 into a pair.
