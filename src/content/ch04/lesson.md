# Equations and the inverse matrix

In the last chapter a {{matrix}} was a **motion** of the plane. Now the opposite question: if we know where a vector landed, how do we know where it came from? That is what solving a {{linearSystem}} means, and it is the inverse of the motion.

- See one equation as a **line**, and a system as the intersection of lines.
- Undo a map with the {{inverse}}, and know when that is impossible.
- Name what can be reached (the {{columnSpace}}), what collapses to zero (the {{nullSpace}}), and connect it all with {{rank}}.

> [!GRAPHICS]
> **For graphics.** A view matrix is an inverse: it undoes the camera placement. Rank and nullity also tell you when a camera or a projection has collapsed a dimension.

## An equation is a line
<!-- scene: line -->
<!-- scene-alt: A coordinate grid with the line 2x + y = 4 and a perpendicular arrow for the vector (2, 1). A point slides along the line as its coordinates change, and the equation stays satisfied the whole time. -->

The equation $2x + y = 4$ is not a number: it is a **condition**. Every point satisfying it lies on one line.

The vector $(2, 1)$ (in grey) is perpendicular to the line, and its entries are the numbers of the equation. Solving the equation means finding a point on the line.

> [!TIP]
> The familiar school method works fine: set $x = 0$ to get $y = 4$, and set $y = 0$ to get $x = 2$. Those are two points on the same line; any other pair you find is another point on it.

<!-- check: question -->
Which point satisfies $2x + y = 4$?

- [ ] $(2, 1)$
- [x] $(1, 2)$
- [ ] $(3, 1)$
- [ ] $(0, 1)$

> [!NOTE]
> $2(1) + 2 = 4$. Try the rest: $2(2)+1=5$, $2(3)+1=7$, $2(0)+1=1$.

> [!TIP]
> Substitute the pair in order: the first number is $x$ and the second is $y$, not the other way round.

## A system is an intersection
<!-- scene: intersection -->
<!-- scene-alt: A coordinate grid where two lines are drawn one after the other: x + y = 3 and x − y = 1. A marker appears at their intersection with the label Solution (2, 1). -->

Two equations mean two lines. A solution of the system is the point that belongs to both lines at once: their **intersection**.

$x + y = 3$ and $x - y = 1$ meet at $(2, 1)$: $2 + 1 = 3$ and $2 - 1 = 1$. That one point is the pair of unknowns at the same time.

The solution is unique because the lines meet at a single point. If they were the same line there would be infinitely many solutions; if they were parallel there would be none.

<!-- check: question -->
What is the solution of $x + y = 3$ and $x - y = 1$?

- [ ] $(1, 2)$
- [x] $(2, 1)$
- [ ] $(2, 2)$
- [ ] $(3, 0)$

> [!NOTE]
> Add the equations: $2x = 4$, so $x = 2$, and then $y = 1$ from the first.

> [!TIP]
> A solution is an ordered pair $(x, y)$: check it in both equations by substitution instead of trusting the picture.

## The inverse undoes the motion
<!-- scene: inverse -->
<!-- scene-alt: A grid moving from its original shape to a shape distorted by the matrix M, then gradually returning as if it were undone. The label changes from M to M⁻¹M while the determinant value is shown. -->

A matrix moves the plane. Can we put it back? The {{inverse}} does exactly that: apply $M$, then $M^{-1}$, and everything returns to where it started.

That is possible only when the map does not crush a dimension, that is, when the {{determinant}} is not zero. In the figure we go out and come back.

> [!TIP]
> Think of rewinding a video: $M^{-1}$ is the same motion in reverse. If the motion folded the plane onto a line, it cannot be rewound: that is exactly the role of the determinant.

<!-- check: question -->
What is the inverse of $\begin{pmatrix} 2 & 0 \\ 0 & 3 \end{pmatrix}$?

- [x] $\begin{pmatrix} \frac{1}{2} & 0 \\ 0 & \frac{1}{3} \end{pmatrix}$
- [ ] $\begin{pmatrix} 2 & 0 \\ 0 & 3 \end{pmatrix}$
- [ ] $\begin{pmatrix} \frac{1}{3} & 0 \\ 0 & \frac{1}{2} \end{pmatrix}$
- [ ] It has no inverse

> [!NOTE]
> The inverse undoes each direction by dividing by its factor: half horizontally and a third vertically. The determinant $6$ is not zero, so the inverse exists.

> [!TIP]
> Each axis is undone on its own: a large entry needs a small inverse, and a small entry needs a large one.

## When there is no solution
<!-- scene: nosolution -->
<!-- scene-alt: A grid transforming until its two columns almost line up and the image squashes onto a line. The target arrow stays fixed, a dashed line marks the collapsed range, and a label says the target is outside the range as the determinant approaches zero. -->

What if the determinant is zero? The columns line up on one line and the whole plane is squeezed onto it. Then either the target lies on that line (infinitely many solutions) or it does not (no solution at all).

There can never be exactly one solution.

This is the same idea you saw with the determinant: when area collapses to zero, information is lost and cannot be recovered.

> [!WARNING]
> Common misconception: a zero determinant does not always mean “no solution”. It means “no unique solution”: either none, or infinitely many.

<!-- check: question -->
If the determinant of a system's matrix is zero, what are its solutions?

- [ ] Always exactly one
- [x] Either none, or infinitely many
- [ ] Always infinitely many
- [ ] The system makes no sense

> [!NOTE]
> The columns collapse onto a line: if the target is on that line every point of it is a solution, and if not there is no solution.

> [!TIP]
> Collapsing the plane onto a line does not by itself decide whether the target lies on that line. Do not rush to a single answer.

## Column space
<!-- scene: colspace -->
<!-- scene-alt: A fixed grid with sliders for four matrix entries. The two columns and a fixed target are drawn, and the target changes colour and label between “Reachable” and “Outside the range” depending on whether it lies in the span of the columns, with the determinant shown. -->

Everything the map can produce is called the {{columnSpace}}: it is the {{span}} of the matrix's columns. A target is reachable exactly when it lies there.

Move the columns in the figure and watch when the target $\begin{pmatrix} 3 \\ 1 \end{pmatrix}$ enters and leaves the range.

> [!TIP]
> The column space is “everything that can happen”: imagine a lamp casting the shadow of every possible shape. The set of shadows is the range, and a reachable target is a shadow with a source.

<!-- check: question -->
Is $\begin{pmatrix} 3 \\ 1 \end{pmatrix}$ in the column space of $\begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}$?

- [x] Yes
- [ ] No
- [ ] Only if the determinant is zero
- [ ] It cannot be determined

> [!NOTE]
> Solve $\begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} 3 \\ 1 \end{pmatrix}$: $y = 1$, then $x + 2 = 3$, so $x = 1$.

> [!TIP]
> The column space is not the list of columns itself, but everything their span can reach.

## Null space
<!-- scene: nullspace -->
<!-- scene-alt: A grid transforming through matrices that reach a lower rank. A dashed direction line appears, and two points with their images slide toward the origin as the determinant vanishes, with the label “Null space: a whole line”. -->

On the other side: some vectors go to **zero**. Their set is the {{nullSpace}}. When the determinant vanishes, a whole line collapses to the origin: the null space becomes a line, not just $\begin{pmatrix} 0 \\ 0 \end{pmatrix}$.

> [!TIP]
> The null space is “what gets lost”: every vector in it goes to the zero vector, not somewhere else.

<!-- check: question -->
What is the null space of the identity matrix $\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$?

- [x] Only the zero vector
- [ ] The whole plane
- [ ] A straight line
- [ ] It does not exist

> [!NOTE]
> The identity does not move anything: nothing except zero goes to zero.

> [!TIP]
> The null space collects what goes to zero, not what stays the same. Ask: which vector comes out as zero?

## Rank and dimension
<!-- scene: rank -->
<!-- scene-alt: A coordinate grid with a fixed first column and a second column swinging until it is parallel to it. The rank and nullity labels update, and a dashed line shows the image when the rank becomes 1. -->

The {{rank}} is the dimension of the column space: the number of independent columns. The dimension of the null space is called the nullity. For a $2\times 2$ matrix we always have

$$
\operatorname{rank}(A) + \operatorname{nullity}(A) = 2
$$

In the figure: when the columns are apart, the rank is 2 and the nullity is 0; when they line up, the rank drops to 1 and the nullity rises to 1.

> [!TIP]
> Rank measures how many dimensions **remain** after the map; nullity measures how many are **lost**. Their sum is always the size of the input.

> [!THINK]
> When does a system have more than one correct solution?

<!-- check: question -->
What is the rank of $\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$?

- [ ] 2
- [x] 1
- [ ] 0
- [ ] It cannot be determined

> [!NOTE]
> The second column is twice the first, so there is only one independent column: rank 1 (and nullity 1).

> [!TIP]
> Rank counts independent directions, not non-zero columns. Does the second column add a new direction?
