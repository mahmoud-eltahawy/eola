# Linear combinations, span and basis

When you write $\begin{pmatrix} 3 \\ 2 \end{pmatrix}$ you are giving a **recipe** for building a {{vector}} from ready-made vectors. Picture a box of blocks: a few blocks, infinitely many combinations. This chapter is about vectors and what can be built from them.

- Build vectors from a basis.
- See when two vectors fill the plane or collapse to a line.
- Separate independence from the number of vectors, and arrive at basis and dimension.

> [!GRAPHICS]
> **For graphics.** A basis is a coordinate frame. Object space, world space, camera space and tangent space are all bases for the same underlying vectors; changing between them is ch10.

## Coordinates are a recipe
<!-- scene: lincomb -->
<!-- scene-alt: A coordinate grid with the unit vectors î and ĵ. Two coefficients move periodically, showing the vector aî + bĵ with its current numeric label. -->

In chapter 1 a vector was an arrow or a list. Now look at it as a **recipe**: ready-made vectors that we mix.

Take two vectors of length 1: $\hat{\imath}$ points along the {{xAxis}} and $\hat{\jmath}$ along the {{yAxis}}. They are the {{basisVectors}}.

The coordinates $\begin{pmatrix} 3 \\ 2 \end{pmatrix}$ mean: take **3** copies of $\hat{\imath}$ and **2** copies of $\hat{\jmath}$, place them tip to tail, that is $3\hat{\imath} + 2\hat{\jmath}$. The numbers 3 and 2 are {{scalar|scalars}} that stretch the basis vectors.

An expression like $a\hat{\imath} + b\hat{\jmath}$ is a {{linComb}}.

Nothing forces the basis to be $\hat{\imath}$ and $\hat{\jmath}$: any two independent vectors work, as we will see shortly.

> [!TIP]
> Other books write $\mathbf{i}$ and $\mathbf{j}$ without hats, or give a row of coefficients. They are the same object; the column form is the one that multiplies cleanly by a matrix.

<!-- check: question -->
What is the combination $2\hat{\imath} - \hat{\jmath}$?

- [ ] $\begin{pmatrix} 2 \\ 1 \end{pmatrix}$
- [ ] $\begin{pmatrix} -1 \\ 2 \end{pmatrix}$
- [x] $\begin{pmatrix} 2 \\ -1 \end{pmatrix}$
- [ ] $\begin{pmatrix} 1 \\ -2 \end{pmatrix}$

> [!NOTE]
> Each coefficient multiplies copies of its vector: $2$ copies of $\hat{\imath}$ and $-1$ copy of $\hat{\jmath}$, which is one copy reversed. The list is $(2, -1)$.

> [!TIP]
> The first coefficient belongs to the horizontal axis and the second to the vertical; the minus sign applies to $\hat{\jmath}$ alone.

## Try it yourself
<!-- scene: build -->
<!-- scene-alt: A coordinate grid with two sliders a and b. The vector is built from a copies of î and then b copies of ĵ, with the resulting (a, b) shown beside a dashed guide and the current values labelled. -->

Before changing the basis, try the recipe by hand.

Move the sliders $a$ and $b$. The green arrow is $a$ copies of $\hat{\imath}$, the red arrow is $b$ copies of $\hat{\jmath}$, and the gold arrow is the result. The list beside it is the resulting {{vector}} in numbers.

<!-- check: question -->
To reach $\begin{pmatrix} -2 \\ 1 \end{pmatrix}$, what should the sliders be?

- [ ] $a = 1,\; b = -2$
- [x] $a = -2,\; b = 1$
- [ ] $a = 2,\; b = 1$
- [ ] $a = -2,\; b = -1$

> [!NOTE]
> The list is $\begin{pmatrix} a \\ b \end{pmatrix}$ itself: $a$ is the first coordinate and $b$ the second.

> [!TIP]
> The slider $a$ multiplies the horizontal $\hat{\imath}$ and $b$ multiplies the vertical $\hat{\jmath}$; don't swap them.

## Span
<!-- scene: span -->
<!-- scene-alt: A coordinate grid with vectors v and w. The region first fills with golden dots representing every combination av + bw, then w slides until it is parallel to v and the dots collapse onto a single line. -->

What if we don't use $\hat{\imath}$ and $\hat{\jmath}$? Replace the basis with any two vectors $v$ and $w$ in the figure.

Every **gold dot** is the endpoint of a vector $a\cdot v + b\cdot w$ for some values of $a$ and $b$. Imagine colouring every place you can reach with every possible recipe.

The set of all these points is called the {{span}}. In most cases two vectors fill the whole {{coordPlane}}, unless one is a multiple of the other.

> [!THINK]
> Predict before you look: $w$ is about to move. What do you expect to happen to the gold dots when $w$ becomes parallel to $v$?

<!-- check: question -->
If $w$ is parallel to $v$, what is the span of the two vectors?

- [ ] The whole plane
- [x] A straight line
- [ ] A single point
- [ ] Three-dimensional space

> [!NOTE]
> With no new direction, every combination $a v + b w$ lies on one line: $w$ adds no dimension.

> [!TIP]
> The number of vectors is not the dimension: you can have two vectors that open only a line.

## When a dimension is lost
<!-- scene: span -->
<!-- scene-alt: The same sliding w vector: once w is parallel to v, the golden cloud of all combinations is a single line instead of the plane. -->

If the animation has ended, press **Replay** in the figure and watch: $w$ moves until it lies along $v$.

### First: linear dependence

All the dots collapse onto **one line**, because $w$ adds no new direction: it can be built from $v$ alone. We say the vectors are {{dependent}}; otherwise they are {{independent}}.

More precisely: a set of vectors is {{independent}} if the only way to get the zero vector is to take zero copies of every vector (the “trivial recipe”). If any other recipe exists, the set is {{dependent}}.

### Second: the practical test

Assume $a\begin{pmatrix} 1 \\ 2 \end{pmatrix} + b\begin{pmatrix} 2 \\ 4 \end{pmatrix} = \begin{pmatrix} 0 \\ 0 \end{pmatrix}$. The first slot gives $a + 2b = 0$ and the second gives $2a + 4b = 0$ — the same equation. A non-trivial solution is $a = 2,\; b = -1$, so the pair is {{dependent}}. For $\begin{pmatrix} 1 \\ 2 \end{pmatrix}$ and $\begin{pmatrix} 2 \\ 0 \end{pmatrix}$, only $a = b = 0$ works, so they are {{independent}}.

### Third: basis and dimension

A {{basis}} of a space is a linearly independent set that spans the whole space. In the plane a basis has **exactly two** vectors: one is too few (it cannot span the plane), and three is too many (one is always redundant, because any extra vector can be written from two independent ones). This fixed number is the {{dimension}}.

> [!WARNING]
> Common misconception: three vectors in the plane are not a basis just because there are more of them. One of them is always redundant.

<!-- check: question -->
Which of these sets is a basis for the plane?

- [ ] $\left\{\hat{\imath}\right\}$
- [ ] $\left\{\hat{\imath},\, 2\hat{\imath}\right\}$
- [ ] $\left\{\begin{pmatrix} 1 \\ 2 \end{pmatrix},\, \begin{pmatrix} 2 \\ 4 \end{pmatrix}\right\}$
- [x] $\left\{\hat{\imath},\, \hat{\jmath}\right\}$

> [!NOTE]
> $\hat{\imath}$ and $\hat{\jmath}$ are independent and span the whole plane. $\left\{\hat{\imath}\right\}$ spans only a line; $\left\{\hat{\imath},\, 2\hat{\imath}\right\}$ are both on one line; and so are the last pair, since $\begin{pmatrix} 2 \\ 4 \end{pmatrix}$ is a multiple of $\begin{pmatrix} 1 \\ 2 \end{pmatrix}$ and adds no direction.

> [!TIP]
> A basis needs both independence and full coverage of the plane, not the largest possible number of vectors.

## Another basis
<!-- scene: skewed -->
<!-- scene-alt: A coordinate grid with another basis v and w and a fixed target marked. The sliders a and b change the combination av + bw step by step, showing the resulting vector and the current recipe. -->

Everything so far was built with $\hat{\imath}$ and $\hat{\jmath}$. But the recipe depends on the choice of basis: imagine reaching the same house from two different streets.

Coordinates are not a property of the vector alone, but of the vector **together with the chosen basis**. The same target $(5, 1)$ can be reached by a recipe in $v$ and $w$ instead of $\hat{\imath}$ and $\hat{\jmath}$, but the numbers will be different.

This is the lesson you carry into matrices: everything we write as numbers depends on the basis we chose.

> [!THINK]
> Is there a recipe for every target, whatever the basis?

<!-- check: question -->
The target $(5, 1)$ is reached by the recipe $2v - w$. What are its coordinates relative to the basis $\{v, w\}$?

- [x] $\begin{pmatrix} 2 \\ -1 \end{pmatrix}$
- [ ] $\begin{pmatrix} 5 \\ 1 \end{pmatrix}$
- [ ] $\begin{pmatrix} -1 \\ 2 \end{pmatrix}$
- [ ] $\begin{pmatrix} 1 \\ 1 \end{pmatrix}$

> [!NOTE]
> Coordinates relative to another basis are the **coefficients** of the combination, $(2, -1)$, not the numbers of the point itself, $(5, 1)$.

> [!TIP]
> Imagine explaining the recipe to someone who knows only $v$ and $w$: what do you tell them?
