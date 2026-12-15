# Matrices as linear maps

A {{matrix}} is not a table of numbers: it is a **motion** that moves the whole {{coordPlane}}. You will meet {{row|rows}}, {{column|columns}} and the {{determinant}} again, but now with their geometric meaning.

- See what makes a map linear: a fixed origin and straight, evenly spaced grid lines.
- Read a matrix as the destination of the basis vectors.
- Compose maps by multiplying matrices, and measure area change with the determinant.

> [!GRAPHICS]
> **For graphics.** Graphics APIs hand matrices to the GPU in a memory layout (column-major or row-major). The layout changes how you read the entries, not the map; see ch11 for the order of composition.

## What does “transformation” mean?
<!-- scene: matrix -->
<!-- scene-alt: A square grid morphing smoothly through several matrices: rotation, shear, stretch, reflection, then back to the start. The grid shape changes together with two arrows for the images of î and ĵ and the matrix of numbers shown. -->

A {{linTransform}} is a function: it takes a vector and returns a vector. Picture the {{coordPlane}} as a rubber sheet: pin the {{origin}} and move the sheet (rotate it, stretch it, flip it).

A map is **linear** when two things hold: the **origin stays fixed**, and **grid lines stay straight, parallel and evenly spaced**. If the lines bend (as in a swirl), the map is not linear.

More precisely, in algebra: $T(u+v) = T(u) + T(v)$ and $T(cu) = cT(u)$ for all vectors $u, v$ and every number $c$. The two geometric conditions are the visible form of these two properties.

> [!TIP]
> Watch the grid after each motion and check that its lines stay straight.

<!-- check: question -->
A map sends the origin to $(1,0)$ and keeps every line straight. Is it linear?

- [x] No, because the origin did not stay fixed
- [ ] Yes, because the lines stayed straight
- [ ] Yes, because everything moved by one unit
- [ ] No, because areas changed

> [!NOTE]
> The first condition is a fixed origin: a uniform shift breaks it even when all lines stay straight.

> [!TIP]
> Apply the map to the zero vector: any shift moves it away from zero, but a linear map must leave it in place.

## Is it linear?
<!-- scene: nonlinear -->
<!-- scene-alt: A grid bending as two sliders change: one shifts everything horizontally and the other curves the lines. A distorted unit square appears, along with the vectors T(u) and T(v), and T(u + v) is compared with T(u) + T(v) through dashed lines. -->

Now test the two conditions one at a time.

Try it: the map $T(x, y) = (x + s + k\,y^2,\; y)$. The slider $s$ shifts everything horizontally and $k$ bends the lines.

Watch the conditions: is the origin fixed? Are the lines straight? The map is linear exactly when everything is straight again and the origin is back home.

The gold arrow is $T(u+v)$ and the dashed purple line is $T(u) + T(v)$: when they coincide, the map is linear.

<!-- check: question -->
With $s = 1$ and $k = 0$: is $T(u+v) = T(u) + T(v)$?

- [x] No, the two sides differ by $(1,0)$
- [ ] Yes, because the lines are straight
- [ ] Yes, always
- [ ] No, because the lines are curved

> [!NOTE]
> $T$ adds the shift once in $T(u+v)$ and twice in $T(u) + T(v)$.

> [!TIP]
> Test a small numerical example: compute both sides for simple $u$ and $v$ instead of judging from the picture.

## The columns are where the basis goes
<!-- scene: matrix -->
<!-- scene-alt: The same grid morphing through rotation, shear, stretch and reflection, with the two arrows for the images of î and ĵ and the current matrix shown. -->

So what makes a map linear? The surprising answer: its columns.

It is enough to know where $\hat{\imath}$ and $\hat{\jmath}$ go (the {{basisVectors}}), because every vector is a {{linComb}} of them: whatever happens to the two basis vectors happens to the whole combination.

By linearity, a vector $x\hat{\imath} + y\hat{\jmath}$ goes to $xT(\hat{\imath}) + yT(\hat{\jmath})$: we only need the destinations of the basis vectors.

So we write the new $\hat{\imath}$ in the {{column|first column}} and the new $\hat{\jmath}$ in the {{column|second column}}. The matrix $\begin{pmatrix} a & b \\ c & d \end{pmatrix}$ sends $\hat{\imath}$ to $(a, c)$ and $\hat{\jmath}$ to $(b, d)$.

> [!TIP]
> The green arrow is the first column and the red arrow is the second. The matrix shown above changes with them.

<!-- check: question -->
For the matrix $\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$: where does $\hat{\imath}$ go?

- [x] $(1, 3)$
- [ ] $(2, 4)$
- [ ] $(1, 2)$
- [ ] $(3, 4)$

> [!NOTE]
> The image of $\hat{\imath}$ is the first column: $(1, 3)$.

> [!TIP]
> $\hat{\imath}$ is the vector $(1,0)$; apply the matrix to it if you forget where to read the answer.

## Compute it yourself
<!-- scene: play -->
<!-- scene-alt: A grid transformed by a matrix controlled by four sliders, plus two sliders for the input vector. The image of the vector appears in purple, together with the matrix columns, the equation Mv = output, and the determinant value. -->

We know what a matrix means. Now let us compute with it.

{{matVec}}: multiply $x$ by the first column and $y$ by the second, then add:

$$
\begin{pmatrix} a & b \\ c & d \end{pmatrix}
\begin{pmatrix} x \\ y \end{pmatrix}
= x\begin{pmatrix} a \\ c \end{pmatrix} + y\begin{pmatrix} b \\ d \end{pmatrix}
= \begin{pmatrix} ax + by \\ cx + dy \end{pmatrix}
$$

**Example:** the matrix $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$ applied to $\begin{pmatrix} 1 \\ 1 \end{pmatrix}$ gives $1\cdot\begin{pmatrix} 1 \\ 0 \end{pmatrix} + 1\cdot\begin{pmatrix} 1 \\ 1 \end{pmatrix} = \begin{pmatrix} 2 \\ 1 \end{pmatrix}$.

The set of all possible outputs is called the {{image}}. Since every output is $x(\text{column } 1) + y(\text{column } 2)$, the {{image}} is the {{span}} of the matrix's columns. If both columns collapse onto a line, the image collapses to a line too (remember “when a dimension is lost” from chapter 2).

> [!TIP]
> “Row times column” is the same computation you may have seen before; the column picture explains *why* it works: every output is a {{linComb}} of the columns.

<!-- check: question -->
Is $\begin{pmatrix} 3 \\ 1 \end{pmatrix}$ in the image of $\begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}$?

- [x] Yes, because $\begin{pmatrix} 1 \\ 1 \end{pmatrix}$ is one possible input
- [ ] No, it is not in the image
- [ ] Yes, because $\begin{pmatrix} 3 \\ 0 \end{pmatrix}$ is one possible output
- [ ] Yes only if the determinant is zero

> [!NOTE]
> Solve $\begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} 3 \\ 1 \end{pmatrix}$: the second row gives $y = 1$, then the first gives $x + 2 = 3$, so $x = 1$. Thus $\begin{pmatrix} 1 \\ 1 \end{pmatrix}$ is an input that produces it.

> [!TIP]
> Being in the image means some input produces the target; try to find that input instead of judging by eye.

## Composition
<!-- scene: compose -->
<!-- scene-alt: A grid transformed by a shear followed by a rotation, controlled by two sliders. An original square, its image after the shear only in a faint line, and its final image after both maps appear, with the composed matrix and the label B(A(□)). -->

What if we apply two maps in a row?

Apply a map $A$ and then a map $B$: the result is one new map, the {{composition}} $B \circ A$. Picture taking a photo and then enlarging it: the result is like taking it with one different lens. Try it: the shear changes the square first (the faint frame), then the rotation bends everything.

The matrix of the composition is the **product** of the two matrices, $BA$ (in application order, right to left). And note that $AB$ is not necessarily $BA$: order matters.

<!-- check: question -->
We apply the $90^\circ$ counter-clockwise rotation $\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$ to $\begin{pmatrix} 1 \\ 0 \end{pmatrix}$. What is the result?

- [x] $\begin{pmatrix} 0 \\ 1 \end{pmatrix}$
- [ ] $\begin{pmatrix} 1 \\ 0 \end{pmatrix}$
- [ ] $\begin{pmatrix} -1 \\ 0 \end{pmatrix}$
- [ ] $\begin{pmatrix} 0 \\ -1 \end{pmatrix}$

> [!NOTE]
> $1 \cdot \begin{pmatrix} 0 \\ 1 \end{pmatrix} + 0 \cdot \begin{pmatrix} -1 \\ 0 \end{pmatrix} = \begin{pmatrix} 0 \\ 1 \end{pmatrix}$: the arrow that pointed right now points up.

> [!TIP]
> Picture the arrow on the positive horizontal axis: where does it go after a quarter turn counter-clockwise?

## The determinant
<!-- scene: det -->
<!-- scene-alt: A grid and unit square transforming through matrices that stretch, then collapse, then reflect. The determinant value and matrix appear; along the collapse direction, two points and their images crawl toward the origin as the determinant approaches zero. -->

One question remains: can a whole map be summarized by a single number?

A map stretches or compresses every area by the **same factor**. Picture every shape in the plane growing or shrinking by that one factor. The {{unitSquare}} has area 1, so the area of its image is exactly that factor: the {{determinant}}.

Example: $\begin{pmatrix} 3 & 0 \\ 0 & 2 \end{pmatrix}$ stretches the square into a $3\times 2$ rectangle, so the determinant is 6. With the familiar formula: $\det = ad - bc = 3\cdot 2 - 0 = 6$.

**Zero** means the plane collapsed onto a line (a dimension was lost, as in “when a dimension is lost”) and the matrix has **no inverse**. A **negative** determinant means orientation flipped, like a mirror.

In the figure, the dashed line is the collapsing direction: every point on it crawls toward the origin and reaches it exactly when the determinant is zero.

This is only a preview: we will define the determinant precisely later, with the inverse. For now try the shear $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$: the shape changes completely, but its area? The determinant is 1.

> [!WARNING]
> Common misconception: a determinant of 1 does not mean the map does nothing. A shear has determinant 1 and moves almost every point.

> [!THINK]
> Is there a linear map that sends every vector to the zero vector?

<!-- check: question -->
The determinant of the shear $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$ is 1. What does that mean?

- [x] Area is unchanged, but the square becomes a parallelogram
- [ ] The map does nothing
- [ ] Areas double
- [ ] The plane collapsed onto a line

> [!NOTE]
> The determinant measures area change only: a shear changes the shape without changing the area.

> [!TIP]
> Picture pushing a stack of papers sideways: the stack leans, but the amount of paper stays the same. The determinant tracks the paper, not the lean.
