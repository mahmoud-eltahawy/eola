# Duality

Every linear map from the plane to the numbers looks like a strange object, but it is really a vector in disguise: a row of numbers. That is duality: an exact match between “machines that output numbers” and “vectors”.

- See the map to numbers drawn as a number line inside the plane.
- Discover that the row $[a\ b]$ is the vector $(a, b)$.
- See that adding two maps is adding their vectors.

> [!GRAPHICS]
> **For graphics.** Normals and gradients are covectors: they eat a direction and return a number. That is why the normal matrix is an inverse transpose (ch20).

## From vector to number
<!-- scene: functional -->
<!-- scene-alt: A line in the direction w = (2, 1) with number-line tick marks along it. The vector v rotates and its shadow on the line appears, with the value T(v) = 2x + y. -->

The map $T(x, y) = 2x + y$ takes a vector and returns a number. Draw it: a slanted number line inside the plane, with tick marks chosen so that a point $p$ sits exactly at the number $T(p)$.

Because $T$ is linear, it preserves addition: $T(v + u) = T(v) + T(u)$.

<!-- check: question -->
If $T(x, y) = 3x - 2y$, what is $T(1, 2)$?

- [x] $-1$
- [ ] $1$
- [ ] $5$
- [ ] $-5$

> [!NOTE]
> $3(1) - 2(2) = 3 - 4 = -1$.

> [!TIP]
> Substitute in order and keep the minus sign: the term $-2y$ lowers the result.

## The row is the vector
<!-- scene: rowvec -->
<!-- scene-alt: A coordinate grid with sliders for a, b and the vector p. The vector w = (a, b) and the line it determines with tick marks are drawn, and the projection of p onto it appears with the values [a b]·p and w·p. -->

Now the key: the row $[a\ b]$ can be drawn as the arrow $(a, b)$! Applying it to $p$ equals $w \cdot p$: project onto $w$, then multiply the lengths. Every linear map to the numbers is a dot product with a vector, and every vector defines such a map.

> [!WARNING]
> Common misconception: the row $[a\ b]$ and the column $\begin{pmatrix} a \\ b \end{pmatrix}$ are not different mathematical objects here. The row is just the dot product written as a matrix; both encode the same vector $(a,b)$.

<!-- check: question -->
The map $T(x, y) = -x + 3y$ is a dot product with which vector?

- [ ] $\begin{pmatrix} 1 \\ 3 \end{pmatrix}$
- [x] $\begin{pmatrix} -1 \\ 3 \end{pmatrix}$
- [ ] $\begin{pmatrix} 3 \\ -1 \end{pmatrix}$
- [ ] $\begin{pmatrix} -3 \\ 1 \end{pmatrix}$

> [!NOTE]
> The two coefficients are the components of the vector: $-1$ for $x$ and $3$ for $y$.

> [!TIP]
> The coefficient of $x$ is the first component with its sign, and the coefficient of $y$ is the second; do not sort the numbers by size.

## Adding rows is adding vectors
<!-- scene: rowvec -->
<!-- scene-alt: The same grid with sliders for a, b and p, showing w = (a, b), its number line and the projection of p, with the values [a b]·p and w·p. -->

Adding two linear maps means adding their rows, which is exactly adding the corresponding vectors. So the “dual space” (the space of these machines) is itself an ordinary vector space.

> [!THINK]
> If every map to the numbers is a vector, which map does the zero vector represent?

<!-- check: question -->
If $T_1 = [1\ 2]$ and $T_2 = [3\ -1]$, what is the row of $T_1 + T_2$?

- [ ] $(2, 3)$
- [x] $(4, 1)$
- [ ] $(3, -2)$
- [ ] $(1, -2)$

> [!NOTE]
> Add component by component: $(1+3,\ 2-1) = (4, 1)$.

> [!TIP]
> Add each position to its match, and remember that subtracting 1 from 2 is still adding a negative number.
