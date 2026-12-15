# Transformations in 3D

We have lived in the plane for a long time. Now add the third axis: everything we learned still works, but the matrix becomes $3\times 3$ and the determinant measures volume instead of area.

- See the three columns as the images of the basis vectors.
- Understand the determinant as a volume-change factor.
- Recognize rotation matrices.

> [!GRAPHICS]
> **For graphics.** 3D rotations, handedness and winding order are all signs of the determinant. A negative determinant means a mirror.

## The 3×3 matrix
<!-- scene: mat3d -->
<!-- scene-alt: A 3D space with axes and a grid, and a unit cube deformed by two sliders: one shears and the other stretches the z axis. The three edges from the origin appear as the columns of the matrix, with labels. -->

Three columns, each a vector in space: the images of $\hat{\imath}$, $\hat{\jmath}$ and $\hat{k}$. Move the sliders: the cube deforms, and the columns are the edges leaving the origin.

> [!TIP]
> Nothing is new: column $j$ is always where slot $j$ goes. The space is three-dimensional, so there are three columns.

<!-- check: question -->
A $3\times 3$ matrix takes a vector from where and gives it where?

- [x] From space to the same space
- [ ] From the plane to space
- [ ] From space to the plane
- [ ] From the plane to the plane

> [!NOTE]
> Three inputs and three outputs.

> [!TIP]
> Both the input and the output have three entries; do not rely on the non-square matrices from the previous chapter.

## The determinant is volume
<!-- scene: volume -->
<!-- scene-alt: A 3D space with a faint unit cube and a copy of it gradually transformed by a matrix. The matrix columns appear together with the absolute determinant, which is the volume of the image. -->

The unit cube has volume 1, and the volume of its image is $|\det|$. Zero means collapse onto a plane, a line or a point; a negative value means orientation flipped (like a mirror).

<!-- check: question -->
The determinant of a map is zero: what does that mean?

- [x] Space collapsed onto a plane, a line or a point
- [ ] The map does nothing
- [ ] Volume doubled
- [ ] The map is a rotation

> [!NOTE]
> Volume zero: the image has no dimension left.

> [!TIP]
> The determinant measures volume; zero volume means at least one dimension was lost, though the shape may be a flat plane rather than a point.

## Rotation in space
<!-- scene: rotation -->
<!-- scene-alt: A 3D space with axes and a grid, and a cube rotating about the z axis by an angle set by a slider. The columns of the rotation matrix and the angle value appear. -->

The rotation matrix about the z axis:

$$
\begin{pmatrix}
\cos\theta & -\sin\theta & 0 \\
\sin\theta & \cos\theta & 0 \\
0 & 0 & 1
\end{pmatrix}
$$

Its determinant is 1 because volume does not change. Try the angle, and drag the figure to rotate it yourself.

> [!WARNING]
> Common misconception: a $3\times 3$ determinant is not an area. In 2D the determinant measured area; in 3D it measures signed volume.

> [!THINK]
> What is the determinant of a map that sends all of space onto one plane?

<!-- check: question -->
What is the determinant of a rotation matrix?

- [x] 1
- [ ] 0
- [ ] It depends on the angle
- [ ] $-1$

> [!NOTE]
> A rotation preserves volume and does not flip orientation.

> [!TIP]
> Rotation keeps distances and volume and reflects nothing; the angle only changes the orientation.
