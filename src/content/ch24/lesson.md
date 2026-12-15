# Conditioning and numerical stability

Linear algebra on paper uses exact numbers. In a renderer it uses 32- or 64-bit floats, and some matrices amplify tiny errors enormously. This chapter gives you the vocabulary to see it coming: norms, condition numbers and cancellation.

- Measure vectors and errors with a {{norm}}.
- Read the {{conditionNumber}} as the worst-case error amplification.
- See nearly parallel lines move their intersection wildly.
- Recognize {{cancellation}} in floating point.

## Norms measure size
<!-- scene: norms -->
<!-- scene-alt: The unit balls of three norms drawn together (a diamond for L1, a circle for L2, a square for L∞), with a vector controlled by two sliders and the three norm values printed. -->

A {{norm}} is a length function with three properties:

$$
\lVert v \rVert \geq 0,\qquad
\lVert cv \rVert = |c|\,\lVert v \rVert,\qquad
\lVert u + v \rVert \leq \lVert u \rVert + \lVert v \rVert.
$$

The usual length is the Euclidean or $L^2$ norm, and it comes from the dot product: $\lVert v \rVert_2^2 = v\cdot v$. Two other useful choices are

$$
\lVert v \rVert_1 = |x| + |y|,
\qquad
\lVert v \rVert_\infty = \max(|x|, |y|).
$$

Their unit balls are a diamond, a circle and a square. Norms are how we say “the error is small” in a proof or a test.

<!-- check: question -->
What is $\lVert(3, 4)\rVert_2$?

- [x] $5$
- [ ] $7$
- [ ] $12$
- [ ] $25$

> [!NOTE]
> $\sqrt{3^2 + 4^2} = 5$.

> [!TIP]
> The $L^2$ norm is the Pythagorean length; square the entries, add, take the root.

## Condition number
<!-- scene: cond -->
<!-- scene-alt: The unit circle mapped by a diagonal matrix into an ellipse, controlled by two sliders for σ₁ and σ₂. The semi-axes and the condition number κ are printed. -->

For an invertible matrix $A$, the {{conditionNumber}} is

$$
\kappa(A) = \lVert A \rVert\,\lVert A^{-1} \rVert
= \frac{\sigma_{\max}}{\sigma_{\min}}
$$

(the second form is for the $L^2$ norm). It measures how much a relative error can be amplified:

$$
\frac{\lVert \delta x \rVert}{\lVert x \rVert}
\leq
\kappa(A)\,
\frac{\lVert \delta b \rVert}{\lVert b \rVert}.
$$

A rotation has $\kappa = 1$: no amplification. A matrix that squashes one direction almost to zero has a huge $\kappa$. Geometrically it is the ratio of the ellipse axes from chapter 7.

<!-- check: question -->
What is the $L^2$ condition number of $\begin{pmatrix} 4 & 0 \\ 0 & 0.5 \end{pmatrix}$?

- [x] $8$
- [ ] $4$
- [ ] $0.5$
- [ ] $2$

> [!NOTE]
> The singular values are 4 and 0.5, so $\kappa = 4/0.5 = 8$.

> [!TIP]
> For a diagonal matrix the singular values are the absolute diagonal entries; take the largest over the smallest.

## Ill-conditioned systems
<!-- scene: illcond -->
<!-- scene-alt: Two nearly parallel lines crossing somewhere in the plane, with a slider for the slope gap. The intersection coordinates are printed and move far away as the gap shrinks. -->

Two nearly parallel lines meet at a point that is extremely sensitive. Change one line by a tiny amount and the intersection jumps. That is a large condition number in action: the determinant is nearly zero.

Row operations with pivoting control rounding errors, but they cannot fix a large $\kappa$: the problem itself amplifies the error. In geometry code this is the reason to avoid inverting near-singular matrices and to prefer solving or factorizing.

<!-- check: question -->
A matrix has a very large condition number. What does that mean?

- [x] A small input error can produce a large output error
- [ ] The matrix is close to the identity
- [ ] The solution is always wrong
- [ ] The determinant is large

> [!NOTE]
> The bound $\lVert\delta x\rVert/\lVert x\rVert \leq \kappa\,\lVert\delta b\rVert/\lVert b\rVert$ allows the error to be multiplied by $\kappa$.

> [!TIP]
> Look at the ellipse: a very thin one has a large ratio between its longest and shortest axes.

## Floating point and cancellation
<!-- scene: cancel -->
<!-- scene-alt: A number line from 0 to 1 with two markers that coincide visually as the exponent slider grows. The exact difference 10^−e and the remaining digits are printed. -->

Real numbers are stored with a finite number of digits (about 16 for a double). {{machineEpsilon}} is the smallest gap that still changes 1 when added.

Subtracting two nearly equal numbers destroys relative precision: the leading digits cancel and only the noisy tail remains. This is {{cancellation}}. In double precision,

$$
1 - (1 - 10^{-16}) = 0
$$

because $10^{-16}$ is smaller than half the machine epsilon of 1, so $1 - 10^{-16}$ rounds back to $1$. The absolute error looks tiny, but the relative error of the difference is 100%.

Practical rules: avoid computing $A^{-1}$ or a determinant when a factorization will do, prefer pivoting, QR or the SVD for hard problems, and compare floats with a tolerance scaled by their magnitude, never with `==`.

> [!WARNING]
> Common misconception: “more digits” fixes cancellation. It only postpones it: the lost digits are gone once the subtraction happens. Restructure the formula instead.

> [!THINK]
> Why is solving $A x = b$ with a stable factorization usually better than computing $A^{-1} b$?

<!-- check: question -->
In double precision, what is $1 - (1 - 10^{-16})$?

- [x] $0$
- [ ] $10^{-16}$
- [ ] $1$
- [ ] $-10^{-16}$

> [!NOTE]
> $1 - 10^{-16}$ rounds to $1$, so the difference is exactly zero in double precision.

> [!TIP]
> Compare $10^{-16}$ with the machine epsilon of 1 (about $2.2\times10^{-16}$): it is smaller than half of it.
