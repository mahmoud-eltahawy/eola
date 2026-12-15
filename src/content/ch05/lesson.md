# Dot and cross products

We added vectors and scaled them. What if we multiply a vector by a vector? Sometimes the result is a **number** (the dot product), sometimes a **vector** (the cross product), and each has a clear geometric meaning.

- See the {{dotProduct}} as projection and the {{crossProduct}} as area.
- Discover that every linear map from the plane to the number line is just a dot product with some vector.
- Connect area with the determinant from chapter 3.

> [!GRAPHICS]
> **For graphics.** The dot product decides facing and lighting; the cross product gives triangle area, barycentric coordinates and surface normals (ch19–ch20).

## Why multiply two vectors?
<!-- scene: projection -->
<!-- scene-alt: A coordinate grid with vector u fixed and vector v rotating. The shadow of v on u appears as a highlighted arrow with a dashed connector, and the projection length and dot product values update. -->

The {{dotProduct}} takes two vectors and returns **a number**. Its geometric meaning: the length of $u$ times the length of the projection of $v$ onto $u$. As $v$ moves in the figure, watch its shadow on $u$ and the resulting number.

Imagine $u$ is your walking direction and $v$ is a force pushing you: what helps you is the part of the force along your direction, not the whole force.

> [!WARNING]
> Common misconception: the dot product returns a number, not a vector. It is the cross product that returns a vector.

> [!TIP]
> Work is the classic example: work = (force along the displacement) × displacement, or $W = F \cdot d$.

<!-- check: question -->
What does $u \cdot v$ measure?

- [x] The product of the lengths times the cosine of the angle between them
- [ ] The area of a parallelogram
- [ ] The sum of the lengths
- [ ] The angle only

> [!NOTE]
> $u \cdot v = |u|\,|v|\cos\theta$: the length of $u$ times the length of the projection of $v$ onto it.

> [!TIP]
> The dot product is a number measuring how much one vector extends along the other; picture the shadow of one arrow on the other.

## Computationally
<!-- scene: dot -->
<!-- scene-alt: A coordinate grid with sliders for the components of u and v. The two vectors and the projection of v onto u are drawn, and the component-by-component dot product computation appears below them. -->

Component by component: $u \cdot v = u_x v_x + u_y v_y$. Move the sliders and check that the number matches the geometric meaning: it grows as the vectors align, and it is zero when they are perpendicular.

> [!TIP]
> This is the same “row times column” rule you used to solve systems in chapter 4: the row is the first vector and the column is the second.

<!-- check: question -->
What is $\begin{pmatrix} 1 \\ 2 \end{pmatrix} \cdot \begin{pmatrix} 3 \\ 4 \end{pmatrix}$?

- [x] $11$
- [ ] $7$
- [ ] $10$
- [ ] $5$

> [!NOTE]
> $1\times 3 + 2\times 4 = 3 + 8 = 11$.

> [!TIP]
> Multiply each component by its match, then add the two products; do not add the numbers first.

## Geometrically: projection and sign
<!-- scene: dotangle -->
<!-- scene-alt: A coordinate grid with u fixed and v rotating, so the angle between them widens to fully open and then closes again. The angle arc and its degree value appear, and the dot product changes from positive to zero to negative. -->

$u \cdot v = |u|\,|v|\cos\theta$. If the angle is $90^\circ$ the result is zero: the vectors are {{orthogonal}}. If the angle is more than $90^\circ$ the result is negative, because the projection points the opposite way.

> [!TIP]
> The sign tells you the relative direction: positive for acute angles, zero at a right angle, negative for obtuse ones.

<!-- check: question -->
When is $u \cdot v = 0$?

- [ ] Only when one of them is zero
- [x] When they are orthogonal (or one of them is zero)
- [ ] When they are parallel
- [ ] When their lengths are equal

> [!NOTE]
> $\cos 90^\circ = 0$, and any vector dotted with the zero vector is zero too.

> [!TIP]
> Do not confuse orthogonal with parallel: one gives a zero projection, the other the largest possible.

## Duality
<!-- scene: duality -->
<!-- scene-alt: A grid with a line in the direction w = (2, 1) carrying number-line tick marks. The vector p moves around it and its shadow on w appears, with a label for p and the dot product value. -->

Every linear map from the plane to the number line is really a dot product with some vector. The row $[2\ 1]$, which sends $(x,y)$ to $2x + y$, is the vector $(2,1)$ itself: “a machine that takes a vector and returns a number” and “a vector” are two views of one thing.

> [!TIP]
> Duality says: every number comes from a vector, and every vector gives a number. The descending arrow that outputs a number is really a vector lying on the number line.

<!-- check: question -->
The map $(x, y) \mapsto 4x - y$ is a dot product with which vector?

- [ ] $\begin{pmatrix} 4 \\ 1 \end{pmatrix}$
- [x] $\begin{pmatrix} 4 \\ -1 \end{pmatrix}$
- [ ] $\begin{pmatrix} -1 \\ 4 \end{pmatrix}$
- [ ] $\begin{pmatrix} 4x \\ -y \end{pmatrix}$

> [!NOTE]
> The coefficients are 4 for $x$ and $-1$ for $y$, and those are the components of the vector.

> [!TIP]
> The coefficient attached to each variable is the vector component in the same position: read the sign exactly as written.

## The cross product in 3D
<!-- scene: cross3d -->
<!-- scene-alt: A 3D space with axes and a grid. The vectors u and v appear with the parallelogram between them, then u × v appears perpendicular to both, with labels. -->

The {{crossProduct}} returns a **vector** perpendicular to both inputs, and its length equals the area of the parallelogram they span. The direction follows the right-hand rule: going from $u$ to $v$, the thumb points along $u \times v$.

Drag the figure to rotate it, and check that the yellow arrow is perpendicular to the plane of $u$ and $v$.

> [!TIP]
> Torque is the physics version: $\tau = r \times F$ uses the same right-hand rule to decide the direction of rotation.

<!-- check: question -->
What is $\hat{\imath} \times \hat{\jmath}$?

- [ ] $\hat{\imath}$
- [ ] $\hat{\jmath}$
- [x] $\hat{k}$
- [ ] The zero vector

> [!NOTE]
> Right hand: from the x-axis to the y-axis, the z-axis wins, which is $\hat{k}$.

> [!TIP]
> Use your right hand: fingers from the first vector to the second, thumb points to the third. Don't reverse the order.

## Area = |u×v|
<!-- scene: crossarea -->
<!-- scene-alt: A coordinate grid with u fixed and v changing horizontally. The parallelogram they span is drawn, and its area and the absolute determinant update beside the two values. -->

In the plane, the length of $u \times v$ (its z component) is the area of the parallelogram, which is exactly $|\det|$ from chapter 3: the determinant is area with a sign, and the cross product is area as a length. In 3D this extends to the area of a slanted surface.

> [!TIP]
> Try $(u \times v) \cdot w$ too: that is the volume of the parallelepiped, area × height.

> [!THINK]
> When is the dot product negative, and what does that mean geometrically?

<!-- check: question -->
If $u = (2, 0)$ and $v = (0, 3)$, what is the area of the parallelogram between them?

- [ ] $3$
- [ ] $5$
- [x] $6$
- [ ] $12$

> [!NOTE]
> $|u \times v| = |2\cdot 3 - 0\cdot 0| = 6$.

> [!TIP]
> Here the area is base × height, and the vectors are perpendicular, so it is easy. Don't add the two lengths.
