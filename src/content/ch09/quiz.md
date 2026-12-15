<!-- threshold: 0.7 -->

## When do we use Cramer's rule?

- [ ] Always, even if the determinant is zero
- [x] Only when the determinant is not zero
- [ ] Only for diagonal matrices
- [ ] Only in 3D space

> [!NOTE]
> We divide by the determinant: if it is zero there is no unique solution.

## $A = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$ and $b = \begin{pmatrix} 3 \\ 7 \end{pmatrix}$: what is the solution?

- [ ] $(2, 1)$
- [ ] $(1, 2)$
- [x] $(1, 1)$
- [ ] $(-1, -1)$

> [!NOTE]
> $\det(A) = -2$, and $x_1 = \det(b, a_2)/\det(A) = (3\cdot 4 - 7\cdot 2)/(-2) = 1$, $x_2 = \det(a_1, b)/\det(A) = (1\cdot 7 - 3\cdot 3)/(-2) = 1$.

## How do we compute $x_1$ with Cramer's rule?

- [x] $\dfrac{\det(b, a_2)}{\det(a_1, a_2)}$
- [ ] $\dfrac{\det(a_1, a_2)}{\det(b, a_2)}$
- [ ] $\det(b, a_2) \cdot \det(a_1, a_2)$
- [ ] $\det(a_1) + \det(a_2)$

> [!NOTE]
> Replace the first column with the target and divide by the determinant of the original columns.

## What does $\det(A) = 0$ mean for the system?

- [ ] There is always a unique solution
- [x] No unique solution: there may be none or infinitely many
- [ ] The solution is always the zero vector
- [ ] The equations make no sense

> [!NOTE]
> The columns are dependent, so some targets are reachable and others are not.

## Why divide by the determinant of the original matrix?

- [x] Because areas are measured in its units
- [ ] Because it is always positive
- [ ] Because it is the number of columns
- [ ] Because it equals 1 in the equation

> [!NOTE]
> A ratio of two areas is meaningless unless both are divided by the same reference area.

## We swap the two columns of the matrix. What happens to the determinant?

- [ ] Nothing
- [x] Its sign flips
- [ ] It doubles
- [ ] It always becomes zero

> [!NOTE]
> The determinant is signed area, and swapping columns reverses the orientation.
