# Non-square matrices

Until now every matrix was square: a vector in the plane went into a vector in the plane. But a matrix can change the number of dimensions, and these {{nonsquare}} matrices are useful in data and graphics.

- See a $3\times 2$ matrix lift the plane into space, and a $2\times 3$ matrix project space onto the plane.
- Understand that rank never exceeds the smaller dimension.
- Know why there is no inverse in the usual sense.

> [!GRAPHICS]
> **For graphics.** A projection from 3D to 2D is exactly a non-square map: fewer rows than columns. Rank tells you how much of the scene survives (ch18).

## From the plane to space
<!-- scene: to3d -->
<!-- scene-alt: A 3D space with axes and a grid. The two column vectors u and v appear with sliders controlling each column's height, and the plane they span inside the space is labelled with the images of î and ĵ. -->

A $3\times 2$ matrix has two columns, each a vector in space. The input comes from the plane (two entries) and the output lives in space (three). The image is a plane (or a line) inside space; it never fills the space.

Picture a flat sheet lifted into a room: it stays flat however you tilt it. Try the sliders to tilt that plane.

<!-- check: question -->
A $3\times 2$ matrix takes a vector from where and gives it where?

- [x] From the plane to space
- [ ] From space to the plane
- [ ] From the plane to the plane
- [ ] From space to space

> [!NOTE]
> Two columns = two input entries, and each column lives in 3D = three output entries.

> [!TIP]
> The input dimension is the number of columns and the output dimension is the number of rows; do not read $3\times2$ in the order that feels natural.

## From space to the plane
<!-- scene: to2d -->
<!-- scene-alt: A flat grid where the three columns of a 2×3 matrix appear one after another. The text shows that the matrix has three inputs and two outputs, and that its image is the span of the columns. -->

A $2\times 3$ matrix: three columns, all in the plane. The input is in space and the output is in the plane. The image is the span of the three columns.

> [!TIP]
> This is exactly what a camera does: the world is three-dimensional and the picture is flat, with two entries.

<!-- check: question -->
What is the largest possible dimension of the image of a $2\times 3$ matrix?

- [ ] 3
- [x] 2
- [ ] 1
- [ ] 0

> [!NOTE]
> The output has only two entries, so it can never exceed the plane.

> [!TIP]
> The image lives in the output, not the input. However large the input, the image cannot outgrow where it lands.

## Rank decides what survives
<!-- scene: rankns -->
<!-- scene-alt: A coordinate grid with one fixed first column and two more columns moving until they line up with it. The rank drops from 2 to 1 and a dashed line appears at that moment. -->

The {{rank}} never exceeds the smaller dimension. In the figure the three columns line up, so the rank drops from 2 to 1.

> [!TIP]
> For an $m \times n$ matrix, the largest possible image dimension is $\min(m, n)$. Anything beyond that is redundant.

<!-- check: question -->
What is the largest possible rank of a $3\times 2$ matrix?

- [x] 2
- [ ] 3
- [ ] 6
- [ ] No limit

> [!NOTE]
> Rank ≤ the smaller of the two dimensions = 2.

> [!TIP]
> You have only two columns, so how many independent directions can they give?

## Dimensions are not equal
<!-- scene: to2d -->
<!-- scene-alt: The same flat grid with the three columns of a 2×3 matrix appearing one by one, showing that there are three inputs and two outputs and that the image is their span. -->

A non-square matrix has no inverse in the usual sense: information may be lost and cannot be recovered. That is why we use them where we want controlled loss: image compression, projecting 3D data onto the plane, or mapping world coordinates to the screen.

> [!WARNING]
> Common misconception: full rank does not make a non-square matrix invertible. Only square matrices can have a two-sided inverse.

> [!THINK]
> What is lost when you project the world onto a picture?

<!-- check: question -->
Does a $3\times 2$ matrix have an inverse?

- [x] No: its image is a plane inside space and does not cover all of space
- [ ] Yes, always
- [ ] Yes, if its rank is 2
- [ ] Only if its columns are equal

> [!NOTE]
> You cannot return to every point of space, because the map never reaches them in the first place.

> [!TIP]
> An inverse needs to cover the whole output; a plane inside a room does not fill the room. Having full rank does not change that.
