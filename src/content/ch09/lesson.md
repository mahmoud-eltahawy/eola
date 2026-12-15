# Cramer's rule

Solving $A x = b$ means finding the vector that lands on $b$ after the map. When the determinant is not zero, there is a neat formula that writes each unknown as a ratio of two areas.

- See the unknown $x_1$ as a ratio of two parallelogram areas.
- Understand why division works geometrically.
- See why the sign is part of the answer.

> [!GRAPHICS]
> **For graphics.** Cramer's rule is elegant but expensive and fragile near a zero determinant. Graphics code almost always solves systems by elimination or factorization (ch16, ch24).

## Solve with two areas
<!-- scene: cramer -->
<!-- scene-alt: A coordinate grid with the parallelogram built from the two columns of the matrix and the target b. Cramer’s solutions x₁ and x₂ appear as faint arrows when the determinant is non-zero, or a message that there is no unique solution when it is zero, with the determinant value. -->

For the {{linearSystem}} $A x = b$: the two columns $a_1, a_2$ build a parallelogram, and the target $b$ is a point inside it. The first unknown is

$$
x_1 = \frac{\det(b, a_2)}{\det(a_1, a_2)}
$$

that is, the area of the parallelogram made by $b$ and the second column, divided by the original area. Similarly, $x_2$ replaces the second column with $b$. Try the sliders and watch $x_1, x_2$ change.

<!-- check: question -->
What happens to Cramer's rule when $\det(A) = 0$?

- [x] It gives no unique solution (we divide by zero)
- [ ] It always gives the correct solution
- [ ] It always gives infinitely many solutions
- [ ] It becomes 1

> [!NOTE]
> If the area collapses to zero there is no unique solution: either none or infinitely many.

> [!TIP]
> Remember that Cramer's rule is a division: what happens to a division when the denominator becomes zero?

## Why does division work?
<!-- scene: cramerwhy -->
<!-- scene-alt: A coordinate grid with two parallelograms sharing the base a₂, one fixed and one whose side b changes length. The value x₁ and the ratio of the two areas appear and change together. -->

The two parallelograms in the figure share the base $a_2$; the only difference is the height. When $b = x_1 a_1$, the height of the second parallelogram is $x_1$ times the height of the first, so its area is $x_1$ times the original area. Therefore $x_1$ is exactly the ratio of the two areas.

> [!TIP]
> It is the same idea as any percentage: “how much of the whole?” Here: how much of the original area?

<!-- check: question -->
Two parallelograms share a base. If the height of the second doubles, what happens to $x_1$?

- [x] It doubles
- [ ] It halves
- [ ] It does not change
- [ ] It becomes zero

> [!NOTE]
> Area is proportional to height, and the base is fixed.

> [!TIP]
> Area grows with height while the base stays fixed; if the numerator's height grows, what happens to the ratio?

## The sign matters
<!-- scene: cramerwhy -->
<!-- scene-alt: The same two parallelograms sharing base a₂, with the second side b changing length. x₁ and the area ratio update together. -->

Area here is **signed** (it knows the orientation): swapping the two columns flips the sign. That is why the division gives $x_1$ with its correct sign, even when it is negative. And if the determinant is zero, the division is by zero.

> [!WARNING]
> Common misconception: Cramer's rule is not a shortcut for every system. It needs a non-zero determinant and costs one determinant per unknown; elimination is usually cheaper.

> [!THINK]
> Why does a negative determinant give a “negative area”?

<!-- check: question -->
If $x_1$ is negative, what does that mean?

- [x] We move in the direction opposite to the first column
- [ ] There is no solution
- [ ] The area is always negative
- [ ] There is a calculation error

> [!NOTE]
> A negative sign means a negative coefficient: we walk opposite to $a_1$.

> [!TIP]
> A negative sign is information, not an error: a negative coefficient reverses the direction. Do not confuse it with having no solution.
