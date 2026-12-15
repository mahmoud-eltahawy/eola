# Normals, orthogonality and the normal matrix

Orthogonality is the quiet workhorse of graphics: facing, lighting, camera frames, tangent spaces. This chapter collects the linear algebra behind it, including the one place where the obvious matrix is the wrong one: {{normal}} vectors.

- Split a vector into a part along a subspace and a part perpendicular to it.
- Derive the projection formula and read it as a rank-1 matrix.
- See why normals transform by the inverse transpose.
- Build an orthonormal basis with Gram–Schmidt.

## Orthogonal complements
<!-- scene: orthocomp -->
<!-- scene-alt: A coordinate grid with a vector v and its perpendicular n = (−vy, vx). Both lines are extended, and the dot product v · n is printed as zero. -->

For a subspace $S$, its {{orthogonalComplement}} is the set of vectors perpendicular to everything in $S$:

$$
S^\perp = \{x \mid x \cdot s = 0 \text{ for every } s \in S\}.
$$

In the plane, the complement of a line is another line. In 3D, the complement of a plane is a line: that line is what we call the normal direction. Dimensions add up: $\dim S + \dim S^\perp = n$.

Every vector splits uniquely:

$$
p = \underbrace{\operatorname{proj}_S p}_{\in S} + \underbrace{(p - \operatorname{proj}_S p)}_{\in S^\perp}.
$$

<!-- check: question -->
$v = (3, 4)$. Which vector is perpendicular to it?

- [x] $(-4, 3)$
- [ ] $(4, 3)$
- [ ] $(3, -4)$
- [ ] $(1, 1)$

> [!NOTE]
> $3\cdot(-4) + 4\cdot 3 = 0$, so the dot product vanishes. Swapping the entries and negating one always gives a perpendicular vector in the plane.

> [!TIP]
> Compute the dot product of each candidate with $(3,4)$; only one of them is zero.

## Projection onto a line
<!-- scene: proj -->
<!-- scene-alt: A grid with a fixed direction u, a movable vector p, its projection onto u, and a dashed residual from p to the projection. The value (p·u)/(u·u) is printed. -->

The projection of $p$ onto the line through $u$ is

$$
\operatorname{proj}_u p = \frac{p \cdot u}{u \cdot u}\,u.
$$

The scalar $(p\cdot u)/(u\cdot u)$ says how many copies of $u$ you need. The residual $p - \operatorname{proj}_u p$ is perpendicular to $u$, which is exactly the decomposition from the previous section.

As a matrix, this projection is $\dfrac{u u^T}{u^T u}$: symmetric, rank 1, and equal to its own square. It is a special case of the $P^2 = P$ from chapter 18.

<!-- check: question -->
What is the projection of $(3, 4)$ onto $u = (2, 1)$?

- [x] $(4, 2)$
- [ ] $(3, 4)$
- [ ] $(1, 2)$
- [ ] $(2, 1)$

> [!NOTE]
> $p\cdot u = 10$ and $u\cdot u = 5$, so the coefficient is 2 and the projection is $2u = (4,2)$.

> [!TIP]
> Compute the two dot products first, then multiply the coefficient by $u$.

## Normals under a map
<!-- scene: normalmatrix -->
<!-- scene-alt: A horizontal tangent line with its normal, then the same pair after a shear. The sheared normal M n is shown in one colour and the correct inverse-transpose normal in another; only the second is perpendicular to the sheared line. -->

If a map $M$ transforms the geometry, **normals do not transform by $M$**. A normal is defined by being perpendicular to every tangent, and a shear can tilt a normal into the tangent line itself.

For a tangent $t$ and normal $n$ with $n \cdot t = 0$, we want a new normal $n'$ satisfying $n' \cdot (Mt) = 0$. Choose

$$
n' = (M^{-1})^T n.
$$

Then $n' \cdot (Mt) = ((M^{-1})^T n)^T Mt = n^T M^{-1} M t = n \cdot t = 0$. This matrix is the {{normalMatrix}}.

> [!WARNING]
> Common misconception: normals are not vectors that move with the surface. Under a non-uniform scale or a shear they transform by the inverse transpose, and they must be renormalized afterwards.

<!-- check: question -->
$M$ is a rotation. What is its normal matrix $(M^{-1})^T$?

- [x] $M$ itself
- [ ] $M^{-1}$
- [ ] The identity
- [ ] The zero matrix

> [!NOTE]
> For a rotation, $M^{-1} = M^T$, so $(M^{-1})^T = M$.

> [!TIP]
> Rotations preserve lengths and angles, so they should act on normals the same way they act on the surface.

## Gram–Schmidt
<!-- scene: gramschmidt -->
<!-- scene-alt: Two arbitrary vectors v₁ and v₂ with sliders. Their projection relationship is drawn, and an orthonormal pair e₁, e₂ is produced, one from v₁ and one from the residual of v₂ after subtracting its projection. -->

Sometimes you have a basis but want an **orthonormal** one: perpendicular vectors of length 1. The {{gramSchmidt}} process builds it one vector at a time:

$$
e_1 = \frac{v_1}{\lVert v_1 \rVert},
\qquad
e_2 = \frac{v_2 - (v_2 \cdot e_1)e_1}{\lVert v_2 - (v_2 \cdot e_1)e_1 \rVert}.
$$

Each step subtracts the projection on the vectors already chosen, so the remainder is perpendicular to all of them, then normalizes.

This is how camera frames, tangent spaces and stable bases are built in practice.

> [!THINK]
> Why does subtracting the projection make the remainder perpendicular to the earlier vector?

<!-- check: question -->
After Gram–Schmidt, the resulting vectors are…

- [x] Orthonormal: perpendicular and of length 1
- [ ] Still the original vectors
- [ ] Linearly dependent
- [ ] Always eigenvectors

> [!NOTE]
> Each new vector is made perpendicular to the previous ones and then divided by its length.

> [!TIP]
> Check both properties: dot each pair (should be zero) and measure each length (should be one).
