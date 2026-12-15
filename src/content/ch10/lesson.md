# Change of basis

So far the basis was $\hat{\imath}, \hat{\jmath}$. But any two independent vectors work, and the coordinates change with them. This chapter is about translating between the languages.

- See that the same vector has different coordinates in another basis.
- Understand the matrix that translates between the two languages.
- See that one map has different matrices depending on the basis.

> [!GRAPHICS]
> **For graphics.** World, view, object and tangent spaces are all bases for the same space; a camera is a choice of basis plus a translation (ch17–ch18).

## The same vector in another language
<!-- scene: changebasis -->
<!-- scene-alt: A coordinate grid with two bases: fixed v and w, and sliders that set the point p. The decomposition of p into a·v and b·w appears with a dashed path, along with the standard and new coordinate labels. -->

In chapter 2 we built a vector from basis vectors. Now the basis is $v$ and $w$ instead of $\hat{\imath}$ and $\hat{\jmath}$: the same point $p$ is written $p = a v + b w$, and the numbers $(a, b)$ are its new coordinates.

Imagine describing a house: “third alley on the right” means something different depending on the grid you use, while the house itself does not move.

<!-- check: question -->
What are the coordinates of $(1, 2)$ relative to $v = (2, 1)$ and $w = (-1, 1)$?

- [x] $(1, 1)$
- [ ] $(1, 2)$
- [ ] $(2, 1)$
- [ ] $(0, 0)$

> [!NOTE]
> $(2,1) + (-1,1) = (1,2)$: one copy of each basis vector.

> [!TIP]
> Look for two numbers with $a v + b w = (1,2)$; do not read the new coordinates off the old point.

## The matrix that translates
<!-- scene: changematrix -->
<!-- scene-alt: A grid transforming from its original shape to the shape represented by the matrix P, then gradually returning. The label changes between P and P⁻¹ while the determinant value is shown. -->

Stack the basis vectors into columns: $P = (v \; w)$. This matrix takes coordinates in the $\{v, w\}$ language and gives you standard coordinates. Its inverse $P^{-1}$ translates in the other direction.

> [!TIP]
> If $P$ is invertible (its determinant is not zero), every standard coordinate has exactly one description in the new basis.

<!-- check: question -->
What is the role of $P^{-1}$?

- [x] It translates standard coordinates into $\{v, w\}$ coordinates
- [ ] It translates $\{v, w\}$ coordinates into standard coordinates
- [ ] It stretches areas
- [ ] It is meaningless when $P$ is diagonal

> [!NOTE]
> $P$ takes $\{v,w\}$ to standard coordinates, so its inverse goes back: from standard to $\{v,w\}$.

> [!TIP]
> If $P$ takes one language to another, its inverse returns from that language. Think of translating from English and back.

## The same matrix in another language
<!-- scene: similar -->
<!-- scene-alt: A grid distorted by a fixed map A, with two dashed lines for the column directions of P. The matrix A appears, then the similar matrix A′ beside it, with the note that it is the same motion described differently. -->

The map $A$ moves vectors for real. But its numerical description depends on the language: in $\{v, w\}$ coordinates the matrix is $A' = P^{-1} A P$: translate to standard coordinates, apply $A$, then return to the new language.

This is similarity of matrices: $A$ and $A'$ are different matrices describing **the same motion**.

<!-- check: question -->
What does $A' = P^{-1} A P$ mean?

- [x] The same physical map written in the coordinates of another basis
- [ ] A completely different map
- [ ] The matrix multiplied by itself
- [ ] The inverse of $A$

> [!NOTE]
> All that changed is the language in which we describe the motion.

> [!TIP]
> Follow the trip: to standard coordinates, then the motion, then back to the first language. Did the motion change, or only its description?

## Why it matters
<!-- scene: similar -->
<!-- scene-alt: The same grid distorted by A with the two dashed directions of P: A and the similar matrix A′ side by side, described as one motion in two languages. -->

Choose $P$ so that its columns are eigenvectors! Then $A'$ becomes diagonal: the map is just stretching along each axis, because the eigen-directions are now the axes themselves. This is the first step toward the “splitting” that simplifies any matrix.

> [!TIP]
> This is the hidden meaning of a {{diagonalMatrix}}: a map that looks complicated in one language is very simple in another.

> [!WARNING]
> Common misconception: similar matrices are not “the same matrix”. They are the same map written in different bases. The entries change; the determinant, trace and eigenvalues do not.

> [!THINK]
> Why is the same map represented by different matrices?

<!-- check: question -->
If the columns of $P$ are eigenvectors of $A$, what is the shape of $A'$?

- [x] Diagonal (zeros off the diagonal)
- [ ] Always the identity matrix
- [ ] The inverse of $A$
- [ ] It cannot be determined

> [!NOTE]
> In the eigenvector basis every axis is only stretched: the matrix is diagonal, with the $\lambda$ values on the diagonal.

> [!TIP]
> What does $A$ do to an eigenvector? It writes the output as a number times the same vector, which is exactly what a column that does not mix with the others means.
