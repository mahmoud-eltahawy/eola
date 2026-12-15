# Solving systems by elimination

We solved systems geometrically: two lines crossing. But how do we solve quickly by hand, for any number of equations? An old algorithm always works: elimination. Its beauty is that each step **does not change the solution**.

- See that row operations move the lines around the solution without moving the solution.
- Reach an echelon form from which one unknown is read off.
- Finish with back-substitution.

> [!GRAPHICS]
> **For graphics.** Elimination is how small systems are actually solved; pivoting and conditioning are the difference between a stable renderer and a broken one (ch24).

## Row operations
<!-- scene: rowops -->
<!-- scene-alt: A coordinate grid with the line x + y = 3 and a second line changing with a slider k. Their intersection stays marked at the solution (2, 1), labelled with the second row equation after the operation R2 − k·R1. -->

Three operations preserve the solution: add a multiple of one row to another, swap two rows, and multiply a row by a non-zero number. In the figure, $R_2 - k R_1$ rotates the second line around the intersection, so the point itself does not move.

Imagine a balance scale: adding the same true statement to both sides does not tip it.

<!-- check: question -->
Which operation preserves the solution of a system?

- [x] Adding a multiple of one row to another
- [ ] Multiplying a row by zero
- [ ] Deleting a row
- [ ] Adding 1 to both sides of one equation

> [!NOTE]
> The allowed row operations are: add a multiple of a row, swap two rows, and multiply a row by a non-zero number.

> [!TIP]
> The operation must be reversible: if you erase information you cannot get it back. Add the same thing to both sides of an equation, not to one side.

## Elimination to echelon form
<!-- scene: eliminate -->
<!-- scene-alt: A coordinate grid with two lines, one fixed and one rotating until it becomes horizontal at k = 1. The changing coefficient matrix appears, then the labels y = 1 and x + y = 3. -->

Choose $k = 1$: the second row becomes $0x - 2y = -2$, that is $y = 1$: a horizontal line. Now we know $y$ without needing $x$: this is the triangular (echelon) form.

<!-- check: question -->
After elimination we have $y = 1$. How do we find $x$?

- [x] Substitute $y$ into the first equation $x + y = 3$
- [ ] Divide the second row by $x$
- [ ] Eliminate again from scratch
- [ ] $x$ cannot be found

> [!NOTE]
> Triangular means: the last equation has one unknown, then substitute upward.

> [!TIP]
> You now have an equation with one unknown; use its value in an older equation that still contains $x$.

## Back-substitution
<!-- scene: backsub -->
<!-- scene-alt: A coordinate grid with a slanted line and a horizontal line and their intersection. Dashed lines run from the solution to the axes, labelled x = 2 and y = 1, then the solution (2, 1). -->

From the bottom up: $y$ is known, then $x = 3 - y = 2$. The solution is $(2, 1)$.

That is the whole algorithm: eliminate to echelon form, then back-substitute. It works for any number of equations and unknowns.

> [!WARNING]
> Common misconception: a triangular shape is not automatically a solution. A row $(0\ 0 \mid 5)$ means $0 = 5$, which is impossible: there is no solution. A row $(0\ 0 \mid 0)$ adds no information. Read those rows before you finish.

> [!THINK]
> Why do row operations never change the set of solutions?

<!-- check: question -->
If $y = 2$ and $x + y = 5$, what is $x$?

- [x] $3$
- [ ] $2$
- [ ] $5$
- [ ] $7$

> [!NOTE]
> $x = 5 - 2 = 3$.

> [!TIP]
> Substitute and subtract, don't add: $x$ is what remains when you take $y$ out of the sum.
