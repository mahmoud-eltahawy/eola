# Barycentric coordinates and interpolation

Once a triangle is on the screen, every point inside it needs a weight for each corner: for colour, texture coordinates, normals, depth. {{barycentric}} are exactly those weights, and they turn affine interpolation into arithmetic.

- Write a point inside a triangle as a weighted mix of its corners.
- See the weights as area ratios.
- Interpolate any value attached to the corners.
- Understand why perspective needs a correction.

## Weights that sum to one
<!-- scene: bary -->
<!-- scene-alt: A triangle with vertices A, B and C and a point inside it controlled by two sliders. The point is joined to each vertex, and the three weights α, β, γ are printed and always sum to 1. -->

Take a triangle with corners $A, B, C$. Any point $P$ can be written as

$$
P = \alpha A + \beta B + \gamma C,
\qquad
\alpha + \beta + \gamma = 1.
$$

The numbers are the {{barycentric}} of $P$. Because they sum to 1, this is an {{affineCombination}}, not a linear one: the weights add up to a point, not to a direction. If all three weights are non-negative, $P$ is inside the triangle.

<!-- check: question -->
What are the barycentric coordinates of the centroid?

- [x] $(1/3, 1/3, 1/3)$
- [ ] $(1, 1, 1)$
- [ ] $(0, 1/2, 1/2)$
- [ ] $(1, 0, 0)$

> [!NOTE]
> The centroid averages the three corners equally, and $1/3 + 1/3 + 1/3 = 1$.

> [!TIP]
> Start from the centroid formula (average of the vertices) and read the three coefficients.

## The weights are area ratios
<!-- scene: baryarea -->
<!-- scene-alt: The same triangle split by an interior point into three sub-triangles, each shaded in a different colour. The printed weights match the ratio of each sub-triangle's area to the whole triangle. -->

The weight of a vertex is the area of the opposite sub-triangle divided by the whole area:

$$
\alpha = \frac{\text{area}(PBC)}{\text{area}(ABC)},
\quad
\beta = \frac{\text{area}(PCA)}{\text{area}(ABC)},
\quad
\gamma = \frac{\text{area}(PAB)}{\text{area}(ABC)}.
$$

So barycentric coordinates are not abstract: they are the areas you get from determinants (chapter 3), normalized to sum to 1. That is also why they are cheap to compute in a triangle.

<!-- check: question -->
If $P$ lies on the edge $BC$, what is $\alpha$?

- [x] $0$
- [ ] $1$
- [ ] $1/3$
- [ ] It can be negative

> [!NOTE]
> The triangle $PBC$ degenerates to a segment of area zero, so $\alpha = 0$.

> [!TIP]
> Use the area definition: what is the area of $PBC$ when $P$ is on $BC$?

## Interpolating a value
<!-- scene: interp -->
<!-- scene-alt: A triangle whose corners carry the values 0, 1 and 3, with a movable interior point. The interpolated value at the point is printed, and a bar below shows where it falls between 0 and 3. -->

If each corner carries a value (a colour channel, a texture coordinate, a normal), the natural value at $P$ is

$$
f(P) = \alpha f_A + \beta f_B + \gamma f_C.
$$

This is the unique affine function that matches the three corner values. It is what a rasterizer computes for every pixel: the barycentric weights of the pixel, applied to the attributes of the three vertices.

<!-- check: question -->
The corners carry $f_A = 0$, $f_B = 1$, $f_C = 3$. What is the value at the centroid?

- [x] $4/3$
- [ ] $2$
- [ ] $3$
- [ ] $1$

> [!NOTE]
> At the centroid all weights are $1/3$: $(0 + 1 + 3)/3 = 4/3$.

> [!TIP]
> Interpolate one corner at a time: the centroid value is the average of the three corner values.

## Perspective-correct interpolation
<!-- scene: persp -->
<!-- scene-alt: A graph with screen position on the horizontal axis and an attribute on the vertical axis. A straight line for screen-linear interpolation and a curve for perspective-correct interpolation are compared as the far depth changes. -->

A projected triangle is not an affine picture of the original. Interpolating an attribute linearly in **screen** space gives the wrong answer, and it visibly “swims” on tilted triangles.

The fix is one more homogeneous trick. Interpolate $f/w$ and $1/w$ linearly in screen space, then divide:

$$
f = \frac{\alpha\, f_A/w_A + \beta\, f_B/w_B + \gamma\, f_C/w_C}
         {\alpha/w_A + \beta/w_B + \gamma/w_C}.
$$

When all the depths $w$ are equal (an orthographic camera), the correction cancels and you get ordinary affine interpolation back.

> [!WARNING]
> Common misconception: you may interpolate UVs, normals or colours linearly in screen space. They will look wrong on any triangle that is not parallel to the screen; interpolate $f/w$ and $1/w$, then divide.

> [!THINK]
> Why is the perspective correction unnecessary for an orthographic camera?

<!-- check: question -->
Which quantities are interpolated linearly across a projected triangle before the divide?

- [x] $f/w$ and $1/w$
- [ ] $f$ and $w$
- [ ] Only $f$
- [ ] Only $w$

> [!NOTE]
> The projective map preserves ratios of the homogeneous quantities: interpolate $f/w$ and $1/w$, then divide one by the other.

> [!TIP]
> Look at the correction formula: which expressions appear linearly in the numerator and denominator?
