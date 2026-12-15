# Projection and the camera

A 3D scene is a lot of data; a screen is flat. Projection is the linear-algebra bridge between them: first choose a camera frame, then project, then map the result to pixels. The surprising part is that perspective is linear only one dimension up.

- See a {{projection}} as a linear map that drops a dimension.
- Derive the pinhole formula from similar triangles.
- Read the {{viewMatrix}} as a change of basis and the {{viewport}} as an affine rescale.

## Projection drops a dimension
<!-- scene: ortho -->
<!-- scene-alt: A 3D grid with a point above the xy-plane, its shadow on the plane, and a dashed vertical drop. The arrow to the point and the arrow to its projection are drawn in different colours. -->

The simplest {{orthographicProjection}} keeps the first two coordinates and throws the third away:

$$
P\begin{pmatrix} x \\ y \\ z \end{pmatrix} = \begin{pmatrix} x \\ y \\ 0 \end{pmatrix}
$$

It is linear, and applying it twice does nothing new: $P^2 = P$. Everything whose only entry is $z$ is sent to zero: the null space is the $z$-axis. What survives is the $xy$-plane, so the rank is 2 and the nullity is 1: exactly rank–nullity from chapter 4.

<!-- check: question -->
For $P(x, y, z) = (x, y, 0)$, what is the null space?

- [x] The $z$-axis
- [ ] The $xy$-plane
- [ ] Only the origin
- [ ] All of space

> [!NOTE]
> A vector goes to zero exactly when $x = y = 0$: only $z$ is free, so the null space is the $z$-axis.

> [!TIP]
> Solve $P(v) = 0$ entry by entry, then ask which space survived in the image.

## Perspective: divide by depth
<!-- scene: pinhole -->
<!-- scene-alt: A side view of a pinhole camera at the origin, a vertical screen at x = 1, and a point at depth d and height h. The ray from the camera to the point crosses the screen at height h/d. -->

A real camera does not keep sizes: far things look smaller. Look at the side view. Similar triangles give

$$
\frac{\text{screen height}}{1} = \frac{h}{d}
$$

so the screen coordinate is $h/d$. This map is **not linear** on ordinary vectors: doubling both $h$ and $d$ does not double the screen height.

But it becomes linear if we keep the depth in a spare coordinate:

$$
\begin{pmatrix} d \\ h \end{pmatrix}
\;\longmapsto\;
\begin{pmatrix} d \\ h \\ d \end{pmatrix}
\;\xrightarrow{\;\div w\;}\;
\begin{pmatrix} 1 \\ h/d \end{pmatrix}
$$

That last division is the {{perspectiveDivide}}. It is why {{homogeneous}} coordinates are not a curiosity: they let one matrix do the {{perspectiveProjection}}.

> [!WARNING]
> Common misconception: perspective projection is not linear on ordinary 3D vectors. It is linear on homogeneous coordinates followed by a division by $w$. Do not try to represent it as a plain $3\times 3$ matrix.

<!-- check: question -->
A point is at depth 2 and height 3. What is its screen height on $x = 1$?

- [x] $1.5$
- [ ] $6$
- [ ] $2/3$
- [ ] $3$

> [!NOTE]
> $h/d = 3/2 = 1.5$.

> [!TIP]
> Keep the ratio straight: height over depth. A farther point (larger $d$) must land lower.

## The view matrix is a change of basis
<!-- scene: view -->
<!-- scene-alt: A 2D grid with a camera at (cx, cy) and two camera axes controlled by an angle. A fixed world point is drawn, and its coordinates in the camera frame are printed. -->

Before projecting, put the camera at the origin looking along your favourite axis. The camera has a position $C$ and an orientation: two axes, right and up.

Coordinates of a world point $P$ in the camera frame are just its components along those axes:

$$
x_{\text{cam}} = (P - C)\cdot \text{right},
\qquad
y_{\text{cam}} = (P - C)\cdot \text{up}
$$

That is the {{viewMatrix}}: the inverse of the camera's own frame matrix, mapping **world → camera**. It is a {{changeBasis}} (chapter 10) plus a translation (chapter 17). In 3D there is a third axis, forward or backward, and the same idea applies.

<!-- check: question -->
The camera is at $(2,1)$ looking along $x$, so right $=(1,0)$ and up $=(0,1)$. Where is the world point $(5,1)$ in camera coordinates?

- [x] $(3, 0)$
- [ ] $(7, 2)$
- [ ] $(5, 1)$
- [ ] $(-3, 0)$

> [!NOTE]
> Subtract the camera position: $(5,1) - (2,1) = (3,0)$, then dot with the two axes: $(3,0)$.

> [!TIP]
> Move the world so the camera sits at the origin first; then read the coordinates along its axes.

## Clip space to the screen
<!-- scene: ndc -->
<!-- scene-alt: A rectangle representing the screen, with a point placed inside it by two normalized sliders. The normalized coordinates and the corresponding screen coordinates are printed. -->

After the projection matrix and the divide by $w$, we are in {{clipSpace}}, and then in {{ndc}}: each coordinate is in $[-1, 1]$. The last step is the {{viewport}} map:

$$
u = \frac{x + 1}{2}\,W,
\qquad
v = \frac{1 - y}{2}\,H
$$

where $W \times H$ is the pixel size of the screen and $v$ grows downward. So NDC $(0,0)$ is the centre, $(-1,1)$ is the top-left corner and $(1,-1)$ the bottom-right.

The whole chain is now one story: model → world → view → clip → NDC → screen. Almost all of it is matrix composition; only the perspective divide is not.

> [!THINK]
> Why does the perspective divide make distant objects smaller, while a projection matrix alone cannot?

<!-- check: question -->
Where does NDC $(0,0)$ land on the screen?

- [x] At the centre
- [ ] At the top-left corner
- [ ] At the bottom-right corner
- [ ] At the origin of the world

> [!NOTE]
> $u = (0+1)/2\,W = W/2$ and $v = (1-0)/2\,H = H/2$: the centre.

> [!TIP]
> Substitute the point into the viewport formula before looking at the picture.
