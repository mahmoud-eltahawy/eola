# Abstract vector spaces and the SVD

So far every “vector” we saw was an arrow or a list. The real definition is broader: anything obeying the rules we collected in chapter 1. This chapter gives that meaning its name, then views any matrix as rotation, stretch, rotation.

- See functions and polynomials as genuine vector spaces.
- Factor any matrix into rotation, stretch, rotation (SVD).
- Understand {{singularValue}} as the semi-axes of an ellipse.

> [!GRAPHICS]
> **For graphics.** The SVD decomposes any transform into rotate–stretch–rotate. Its singular-value ratio is the condition number that controls numerical error (ch24).

## What is a vector space?
<!-- scene: funcspace -->
<!-- scene-alt: A coordinate grid showing the curves of two functions f and g, then the curve of their sum f + g, and finally the dashed curve 2f. Each curve appears gradually to show point-by-point addition and scaling. -->

In chapter 1 we noticed that arrows and functions obey the same rules. Now we draw functions as vectors: add them point by point, scale them point by point.

A {{vectorSpace}} is a set whose elements obey those rules: addition, scalar multiplication, a zero vector, and an opposite for every element. Any subset that obeys the same rules is called a {{subspace}}.

> [!TIP]
> The eight rules from chapter 1 (commutativity, distributivity, zero, opposites…) are the axioms of a vector space: anything that obeys them is a vector.

The mental leap is big: what we add now is not numbers but functions. Yet the rules never mentioned the shape of the element, so they still apply.

<!-- check: question -->
Is the set of all polynomials of degree 2 or less a vector space?

- [x] Yes: the sum or scalar multiple of two of them stays of degree 2 or less
- [ ] No, because $x^2$ is not a vector
- [ ] Yes, but only if the coefficients are integers
- [ ] No, because it needs 3 dimensions

> [!NOTE]
> Closure under addition and scalar multiplication is the whole condition: the degree never exceeds 2.

> [!TIP]
> “Vector” here is not an arrow, so the test is not the shape but whether the set is closed under addition and scaling.

## Functions and polynomials
<!-- scene: poly -->
<!-- scene-alt: A coordinate grid with a parabola changing as three sliders control the coefficients of x², x and the constant term. Its equation and the coordinates (c, b, a) appear. -->

Every polynomial $a x^2 + b x + c$ is a vector with coordinates $(c, b, a)$ relative to the basis $1, x, x^2$: exactly as $\begin{pmatrix} 3 \\ 2 \end{pmatrix}$ was a recipe from $\hat{\imath}$ and $\hat{\jmath}$.

> [!TIP]
> The polynomials you added and scaled in school are vectors: add them term by term, and scaling multiplies every term.

Notice that the coefficients are the coordinates: the vector is hidden inside the shape you draw.

<!-- check: question -->
What are the coordinates of $2x^2 - x + 3$ relative to $\{1, x, x^2\}$?

- [x] $(3, -1, 2)$
- [ ] $(2, -1, 3)$
- [ ] $(-1, 2, 3)$
- [ ] $(2, 1, 3)$

> [!NOTE]
> The order is fixed: the constant term first (3), then the coefficient of $x$ ($-1$), then the coefficient of $x^2$ (2).

> [!TIP]
> Don't write the coefficients in the order you usually read the terms; the basis decides the order.

## Basis and dimension again
<!-- scene: polybasis -->
<!-- scene-alt: A coordinate grid where the curves 1, x and x² appear one after another, then a dashed curve for their combination. The dimension label 3 appears. -->

$1, x, x^2$ are independent (none is a combination of the others) and span every polynomial of degree 2 or less. So they are a {{basis}}, and the {{dimension}} is 3: the same ideas from chapter 2, in a space that does not look like arrows.

> [!TIP]
> Dimension is not “the number of digits”: degree ≤2 polynomials have three coefficients, so their dimension is 3, even though the function contains infinitely many values.

Why are $1, x$ not enough? They only draw straight lines, and $x^2$ cannot be made from them.

<!-- check: question -->
What is the dimension of the space of polynomials of degree 3 or less ($ax^3 + bx^2 + cx + d$)?

- [x] 4
- [ ] 3
- [ ] 5
- [ ] Infinite

> [!NOTE]
> Its basis is $1, x, x^2, x^3$: four independent vectors.

> [!TIP]
> Dimension is the number of independent coefficients, and degree 3 allows a constant term plus one for each power up to the third.

## From circle to ellipse
<!-- scene: svd -->
<!-- scene-alt: The unit circle and its image under a matrix moving from the identity to M. An ellipse forms from the circle, with labels for vᵀ and A. -->

Every matrix sends the unit circle to an {{ellipse}}. Its semi-axes are the {{singularValue|singular values}}, which tell you how much the matrix stretches in each direction. Even a matrix that does not look like a simple stretch does this along just two orthogonal directions.

> [!TIP]
> The circle becomes an ellipse for any matrix with a non-zero determinant; if the determinant is zero it is squeezed to a line.

The secret is that any matrix stretches just two orthogonal directions; everything else is rotation.

<!-- check: question -->
What do the singular values represent geometrically?

- [x] The semi-axis lengths of the ellipse produced from the unit circle
- [ ] The eigenvalues, always
- [ ] The determinant of the matrix
- [ ] The rotation angles only

> [!NOTE]
> The circle becomes an ellipse, and its longer and shorter axes are $\sigma_1$ and $\sigma_2$.

> [!TIP]
> Picture the unit circle deforming: the singular values are the lengths of its semi-axes in their directions, not the numbers on the diagonal of the matrix.

## Singular values
<!-- scene: svdexplorer -->
<!-- scene-alt: A coordinate grid with sliders for the matrix entries. The ellipse produced by mapping the unit circle is drawn, with two arrows on its longest and shortest semi-axes and the values σ₁ and σ₂. -->

Change the matrix entries and watch the ellipse and its axes. For any matrix, the product of the two singular values equals $|\det|$: if area shrinks, the values shrink; if the map collapses, one of them is zero.

> [!TIP]
> $\sigma_1$ and $\sigma_2$ are the maximum and minimum stretch: for any unit vector, the length of its image lies between them.

Move one entry at a time and watch which axis reacts most.

<!-- check: question -->
For the diagonal matrix $\begin{pmatrix} 3 & 0 \\ 0 & 2 \end{pmatrix}$, what are the singular values?

- [x] 3 and 2
- [ ] 6 and 6
- [ ] 5 and 1
- [ ] 1 and 1

> [!NOTE]
> A diagonal matrix stretches the axes by its diagonal entries, so the semi-axes are 3 and 2.

> [!TIP]
> A diagonal matrix stretches the axes directly; don't multiply or add the entries. Think about the semi-axes of the ellipse.

## A = UΣVᵀ
<!-- scene: decomposition -->
<!-- scene-alt: A circle transformed in three coloured stages: an initial rotation, then a horizontal stretch, then a final rotation. The current stage is labelled Vᵀ, Σ or U. -->

Any matrix can be factored into three steps: a rotation $V^T$, a stretch along the axes $\Sigma$, and another rotation $U$. In the figure the shape rotates, stretches, then rotates to its final position.

That is why the SVD is a universal tool: every map is “rotate, stretch, rotate”.

> [!TIP]
> $V$ chooses orthogonal directions in the input, $U$ chooses their orthogonal images in the output, and $\Sigma$ stretches along them. That is why the SVD works for any matrix, even a non-symmetric one.

The final shape may be flat or flipped: the SVD describes all of that with the same three steps.

> [!WARNING]
> Common misconception: singular values are not eigenvalues in general. They coincide for nice symmetric positive matrices, but in general they are the non-negative semi-axes of the ellipse.

> [!THINK]
> Why does the SVD need two rotations and one stretch, rather than just one rotation?

<!-- check: question -->
In the factorization $A = U\Sigma V^T$, what does $\Sigma$ do?

- [x] It stretches the axes by the singular values
- [ ] It rotates the plane
- [ ] It always reflects
- [ ] It computes the determinant

> [!NOTE]
> $\Sigma$ is diagonal with entries $\sigma_1, \sigma_2$: it stretches each axis by its factor, and the rotations are left to $U$ and $V^T$.

> [!TIP]
> $\Sigma$ is diagonal: what does a diagonal matrix do to a vector? Start there before attributing rotation to it.
