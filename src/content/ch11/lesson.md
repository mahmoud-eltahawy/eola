# Composition and matrix multiplication

Every map so far was one map. What if we apply two in a row? The result is one map, and its matrix is the **product**. This is why matrix multiplication looks strange: it is not ordinary multiplication, it is composing motions.

- See that $BA$ means: apply $A$ first, then $B$.
- Know where “row times column” comes from.
- See that order matters while grouping does not.

> [!GRAPHICS]
> **For graphics.** The model → world → view → clip chain is matrix composition. Order matters, and the matrix closest to the vector acts first.

## Two maps in a row
<!-- scene: compose2 -->
<!-- scene-alt: A square and grid first transformed by rotation A, then sheared by B. The label changes from A to B·A, and the final shape after both maps appears. -->

The first map is $A$ (a rotation), then the second is $B$ (a shear). The whole result is one map named $BA$: we write $B$ first because we read left to right, but $A$ is applied first because it is closest to the vector.

Imagine putting on a sock and then a shoe: the order is part of the operation, and the result is not “sock + shoe” but one composed action.

<!-- check: question -->
What does $BA$ mean?

- [x] Apply $A$ first, then $B$
- [ ] Apply $B$ first, then $A$
- [ ] Add the two matrices
- [ ] The inverse of $A$

> [!NOTE]
> Closeness to the vector: $(BA)v = B(Av)$, so $A$ acts first.

> [!TIP]
> Read outward from the vector: the vector meets $A$ first. Try it on a specific vector if the order is confusing.

## Row meets column
<!-- scene: matmul -->
<!-- scene-alt: A screen showing matrices B and A, then their product BA, while each entry is computed below by multiplying a row of the left matrix by a column of the right one. -->

Why is entry $(i, j)$ of $BA$ computed by multiplying **row $i$ of $B$** by **column $j$ of $A$**? Because row $i$ of $B$ is “what $B$ does to slot $i$”, and column $j$ of $A$ is “where slot $j$ goes”. Their meeting is a dot product.

This is the rule you memorized at school; now you know where it comes from.

<!-- check: question -->
If $B = \begin{pmatrix} 0 & 1 \\ -1 & 1 \end{pmatrix}$ and $A = \begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}$, what is entry $P_{21}$ (second row, first column) of $P = BA$?

- [ ] $0$
- [ ] $1$
- [x] $-1$
- [ ] $2$

> [!NOTE]
> The second row of $B$ is $(-1, 1)$ and the first column of $A$ is $(1, 0)$; their dot product is $(-1)(1) + (1)(0) = -1$.

> [!TIP]
> Entry $(2,1)$ uses the second row of the left matrix and the first column of the right one; do not swap them.

## Order matters
<!-- scene: order -->
<!-- scene-alt: Two squares forming at the same time: one after shear then rotation, the other after rotation then shear. The two shapes differ, labelled “R after H” and “H after R”. -->

In the figure there are two squares: one after “rotation then shear” and one after “shear then rotation”. They are different! Matrix multiplication is not commutative except in special cases (such as diagonal matrices with each other).

<!-- check: question -->
Is $AB = BA$ always true?

- [x] No, only in special cases
- [ ] Yes, always
- [ ] Yes, only if both are diagonal
- [ ] Matrix multiplication does not exist

> [!NOTE]
> The order changes the composed motion, as you saw in the figure.

> [!TIP]
> Like the order of sock and shoe: the result changes if you swap them. Numbers spoil you with commutativity.

## Grouping does not matter
<!-- scene: order -->
<!-- scene-alt: The two squares after the two different orders, labelled “R after H” and “H after R”, showing that swapping composition changes the figure. -->

With three maps, it does not matter which two you combine first: $(AB)C = A(BC)$. The final motion is the same; grouping is only bookkeeping.

> [!WARNING]
> Common misconception: matrix multiplication is not entry-by-entry multiplication. $BA$ composes the maps; it does not multiply matching entries.

> [!THINK]
> If order matters, why is regrouping still allowed?

<!-- check: question -->
Is $(AB)C = A(BC)$?

- [x] Yes, always
- [ ] No, the order is different
- [ ] Only if the matrices are diagonal
- [ ] The expression is meaningless

> [!NOTE]
> Both sides mean: apply $C$, then $B$, then $A$.

> [!TIP]
> The parentheses are about the order of computation, not the order of the motions: apply the same sequence to a vector and you get the same result.
