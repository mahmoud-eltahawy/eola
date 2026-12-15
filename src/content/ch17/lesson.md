# Affine geometry and homogeneous coordinates

A linear map always keeps the origin fixed. But most of the moves we want in a scene also **shift** things: place an object somewhere, move a camera, put a character on the ground. This chapter adds that shift without leaving the linear-algebra toolkit.

- See why translation is not linear, but is affine.
- Separate a {{point}} from a direction.
- Represent affine maps as ordinary linear maps one dimension higher.

## Translation is not linear
<!-- scene: translate -->
<!-- scene-alt: A square at the origin and a shifted copy controlled by two sliders. An arrow from the origin to the shift shows that the origin itself has moved. -->

A translation is the map $T(p) = p + t$: every point moves by the same vector $t$. It keeps lines straight and parallel, so it looks harmless. But a linear map must send the zero vector to zero, and $T(0) = t$.

Unless $t = 0$, translation is **not linear**. It is {{affineMap}}: a linear map followed by a shift.

> [!WARNING]
> Common misconception: “it keeps lines straight” does not make a map linear. A shift keeps every line straight and still moves the origin.

<!-- check: question -->
Which of these maps is not linear?

- [ ] $(x, y) \mapsto (2x, 2y)$
- [ ] $(x, y) \mapsto (-y, x)$
- [x] $(x, y) \mapsto (x + 1, y)$
- [ ] $(x, y) \mapsto (x, 0)$

> [!NOTE]
> The third map sends $(0,0)$ to $(1,0)$, but a linear map must send the zero vector to itself.

> [!TIP]
> Test the zero vector first. If it moves, the map cannot be linear, no matter how straight the lines look.

## Points and directions
<!-- scene: pointdir -->
<!-- scene-alt: A point with a direction arrow attached, then the same configuration shifted by (2, 1). The point has moved, while the two direction arrows remain equal. -->

A {{point}} is a place. A direction is a **difference** between places. If both points are translated by $t$, the difference does not change:

$$
(b + t) - (a + t) = b - a
$$

So points move under translation, but directions do not. {{homogeneous}} encode the difference with one extra coordinate: a point is $(x, y, 1)$ and a direction is $(x, y, 0)$. The last coordinate says whether the object is a position or a difference.

<!-- check: question -->
Which vector represents a direction in homogeneous coordinates?

- [ ] $(2, 3, 1)$
- [x] $(2, 3, 0)$
- [ ] $(0, 0, 1)$
- [ ] $(2, 3)$

> [!NOTE]
> A direction has $w = 0$: it is a difference, so translating it changes nothing. A point has $w = 1$.

> [!TIP]
> Ask whether the object should move when the whole scene is translated. A place moves; a difference does not.

## Lift the plane to w = 1
<!-- scene: lift -->
<!-- scene-alt: A point p and its translated image p + t on a grid, with three matrix labels: the 3×3 affine matrix, the lifted vector (x, y, 1), and the result (x + tx, y + ty, 1). -->

Put the 2D plane at height $w = 1$. Then a 2D affine map becomes an ordinary 3D **linear** map on that plane:

$$
\begin{pmatrix}
a & b & t_x \\
c & d & t_y \\
0 & 0 & 1
\end{pmatrix}
\begin{pmatrix} x \\ y \\ 1 \end{pmatrix}
=
\begin{pmatrix} ax + by + t_x \\ cx + dy + t_y \\ 1 \end{pmatrix}
$$

Translation is now a **shear**: it changes $x$ and $y$ but leaves $w = 1$. The last row $(0\ 0\ 1)$ is what keeps us on the plane, so composing affine maps is just multiplying these $3\times 3$ matrices.

<!-- check: question -->
What does the last row $(0\ 0\ 1)$ guarantee?

- [x] The last coordinate stays 1, so affine maps stay affine
- [ ] The determinant is always 1
- [ ] The map is a rotation
- [ ] The origin never moves

> [!NOTE]
> $0x + 0y + 1\cdot 1 = 1$: the lifted point stays on the plane $w = 1$. The origin can still move in $x$ and $y$.

> [!TIP]
> Multiply the last row by the vector $(x, y, 1)$ and see what the third coordinate becomes.

## The order of affine maps matters
<!-- scene: compose -->
<!-- scene-alt: The same square transformed two ways: translated then rotated, and rotated then translated. The two results are different shapes in different places. -->

Affine maps compose like matrices, and the order matters. Translating and then rotating is not the same as rotating and then translating:

$$
R\,T \neq T\,R
$$

The reason is visible: a rotation also rotates the translation vector. In a graphics pipeline this is why the order of model, view and projection matrices must be explicit. Matrix multiplication is associative, so grouping is free; the order of the factors is not.

> [!THINK]
> Is a rotation about a point other than the origin linear? How would you build it from maps you already have?

<!-- check: question -->
Translate by $(2, 0)$, then rotate $90^\circ$ counter-clockwise. Where does $(0,0)$ end up?

- [x] $(0, 2)$
- [ ] $(2, 0)$
- [ ] $(-2, 0)$
- [ ] $(0, -2)$

> [!NOTE]
> First the translation sends $(0,0)$ to $(2,0)$; then the rotation sends $(2,0)$ to $(0,2)$.

> [!TIP]
> Apply the maps to the point one at a time, in the written order. Do not swap the two steps.
