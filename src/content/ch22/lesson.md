# Polynomial curves and surfaces

A curve is not just a drawing: it is a vector in a space of functions. That viewpoint gives us a clean basis, stable algorithms, and the tangent and normal vectors a renderer needs.

- See polynomials of bounded degree as a finite-dimensional vector space.
- Build a {{bezier}} as an affine combination of {{controlPoint|control points}}.
- Evaluate it with the {{deCasteljau}} algorithm.
- Differentiate curves and surfaces to get tangents and normals.

## Polynomials form a vector space
<!-- scene: polyspace -->
<!-- scene-alt: A grid with a cubic polynomial curve controlled by four coefficient sliders. The coefficient vector is printed beside the curve. -->

Polynomials of degree at most $n$ add and scale coefficient by coefficient, so they form a vector space of dimension $n + 1$, with basis $1, x, x^2, \dots, x^n$. A curve is one vector in that space.

That is the whole trick: the shape you see is a linear combination of the basis curves, and the coefficients are its coordinates.

<!-- check: question -->
What is the dimension of the space of polynomials of degree 3 or less?

- [x] 4
- [ ] 3
- [ ] 5
- [ ] Infinite

> [!NOTE]
> Basis $1, x, x^2, x^3$: four independent vectors.

> [!TIP]
> Count the coefficients, including the constant term.

## Bézier curves
<!-- scene: bezier -->
<!-- scene-alt: Four control points joined by a dashed control polygon, with the smooth cubic curve they define. A slider moves a point along the curve, and the Bernstein weights are printed. -->

A cubic {{bezier}} uses four control points $P_0, P_1, P_2, P_3$ and the {{bernstein}} weights

$$
B(t) = (1-t)^3 P_0 + 3(1-t)^2 t\, P_1 + 3(1-t)t^2\, P_2 + t^3 P_3.
$$

The four weights are non-negative and sum to 1 for every $t$: this is an {{affineCombination}}, so the curve lies inside the convex hull of the control points. Also $B(0) = P_0$ and $B(1) = P_3$: the endpoints are interpolated.

> [!WARNING]
> Common misconception: a Bézier curve does not generally pass through its interior control points. They pull the curve; only the endpoints are on it.

<!-- check: question -->
Where is the curve at $t = 0$?

- [x] $P_0$
- [ ] $P_1$
- [ ] The midpoint of $P_0P_1$
- [ ] $P_3$

> [!NOTE]
> At $t=0$ the weights are $(1,0,0,0)$, so only the first control point contributes.

> [!TIP]
> Substitute $t=0$ into the four Bernstein weights.

## de Casteljau
<!-- scene: casteljau -->
<!-- scene-alt: A cubic control polygon with a slider t. Points on each edge are interpolated, then points between those, then the final curve point, drawn as three shrinking levels. -->

The {{deCasteljau}} algorithm evaluates the curve with nothing but repeated linear interpolation:

1. Interpolate each edge: $Q_0 = (1-t)P_0 + tP_1$, and likewise $Q_1, Q_2$.
2. Interpolate those: $R_0 = (1-t)Q_0 + tQ_1$, $R_1 = (1-t)Q_1 + tQ_2$.
3. Interpolate once more: $B(t) = (1-t)R_0 + tR_1$.

Each level is an affine combination of the previous one. This is numerically stable and shows why the curve is “smooth”: it is built from lerps.

<!-- check: question -->
What building block does de Casteljau use?

- [x] Repeated affine interpolation
- [ ] Matrix inversion
- [ ] Determinants
- [ ] Cross products

> [!NOTE]
> Every level is a weighted average of two points from the level before.

> [!TIP]
> Look at the figure: what operation connects each pair of points to the next level?

## Derivatives, tangents and surfaces
<!-- scene: derivative -->
<!-- scene-alt: A cubic Bézier curve with a point at parameter t, its tangent arrow and its perpendicular normal arrow. -->

Differentiate the curve to get its tangent:

$$
B'(t) = 3(1-t)^2(P_1 - P_0) + 6(1-t)t(P_2 - P_1) + 3t^2(P_3 - P_2).
$$

The tangent direction is $B'(t)$; rotating it by $90^\circ$ gives the normal in the plane.

Surfaces are the two-parameter version: $S(u, v) = \sum_i \sum_j B_i(u)B_j(v)P_{ij}$. The partial derivatives $S_u$ and $S_v$ are tangent to the surface, and their {{crossProduct}} is a normal:

$$
N = S_u \times S_v.
$$

This is exactly the normal vector from chapter 20, now produced from a parametric surface.

> [!THINK]
> Why do the Bernstein weights sum to 1 for every $t$?

<!-- check: question -->
A normal to the parametric surface $S(u, v)$ is…

- [x] $S_u \times S_v$
- [ ] $S_u + S_v$
- [ ] $S_u \cdot S_v$
- [ ] $S(u, v)$ itself

> [!NOTE]
> The partial derivatives span the tangent plane; their cross product is perpendicular to it.

> [!TIP]
> In 3D, what operation takes two tangent directions and returns a perpendicular vector?
