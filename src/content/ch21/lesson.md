# Rotations, complex numbers and quaternions

Rotations are the first place where the “obvious” representation stops being the best one. Complex numbers explain 2D rotations perfectly; matrices generalize them to 3D; quaternions make them cheap and interpolatable.

- See complex multiplication as a rotation matrix.
- Read the properties of rotation matrices.
- Represent a 3D rotation by a unit {{quaternion}}.
- Interpolate orientations with {{slerp}} without leaving the rotation group.

## Complex numbers are rotations
<!-- scene: complex -->
<!-- scene-alt: The unit circle with a complex number z and its image after multiplication by e^{iθ}. The 2×2 rotation matrix for the current angle is shown. -->

Write a {{complexNumber}} as $z = x + iy$. Multiplying by $a + bi$ gives

$$
(a + bi)(x + iy) = (ax - by) + (ay + bx)i,
$$

which is exactly the matrix product

$$
\begin{pmatrix} a & -b \\ b & a \end{pmatrix}
\begin{pmatrix} x \\ y \end{pmatrix}.
$$

When $a^2 + b^2 = 1$ this is a rotation. With $a = \cos\theta$ and $b = \sin\theta$ it is Euler's formula $e^{i\theta} = \cos\theta + i\sin\theta$: the unit complex numbers **are** the rotations of the plane.

<!-- check: question -->
Multiplying by $i$ rotates the plane by how much?

- [x] $90^\circ$
- [ ] $180^\circ$
- [ ] $45^\circ$
- [ ] $0^\circ$

> [!NOTE]
> $i = \cos 90^\circ + i\sin 90^\circ$, so it is a quarter turn.

> [!TIP]
> Write $i$ in the form $\cos\theta + i\sin\theta$ and read the angle.

## Rotation matrices
<!-- scene: rotmat -->
<!-- scene-alt: A square rotating on a grid as the angle slider moves. The faint original square and the 2×2 rotation matrix are shown, with the determinant printed as 1. -->

In 2D the rotation by $\theta$ is

$$
R(\theta) =
\begin{pmatrix}
\cos\theta & -\sin\theta \\
\sin\theta & \cos\theta
\end{pmatrix}.
$$

Its columns are orthonormal, its determinant is 1, and $R(\theta)^{-1} = R(-\theta) = R(\theta)^T$. In 3D, a {{rotationMatrix}} turns space about an axis. Rotations form a group: combining two rotations is a rotation, but adding two rotation matrices is usually not one, and the order matters.

<!-- check: question -->
What is the determinant of a rotation matrix?

- [x] $1$
- [ ] $0$
- [ ] $-1$
- [ ] It depends on the angle

> [!NOTE]
> Rotation preserves area and volume and does not flip orientation.

> [!TIP]
> The determinant measures the area scale; a rotation changes no area.

## Quaternions
<!-- scene: quat -->
<!-- scene-alt: A 3D space with a fixed axis and a vector before and after a rotation about it. The axis, the rotated vector and the four components of the corresponding unit quaternion are shown. -->

A {{quaternion}} is

$$
q = w + xi + yj + zk,
\qquad
i^2 = j^2 = k^2 = ijk = -1.
$$

A **unit** quaternion represents a rotation. For a {{rotationAxis}} $\hat{k}$ and angle $\theta$,

$$
q = \cos\frac{\theta}{2} + \sin\frac{\theta}{2}\,\hat{k}.
$$

The half-angle is why $q$ and $-q$ give the same rotation: the quaternion group covers the rotation group twice. Applying the rotation to a vector is the conjugation $v' = q\,v\,q^{-1}$, where $v$ is treated as a pure quaternion.

<!-- check: question -->
What rotation do $q$ and $-q$ represent?

- [x] The same rotation
- [ ] Opposite rotations
- [ ] No rotation
- [ ] It depends on the axis

> [!NOTE]
> Both give the same $q\,v\,q^{-1}$, because the two minus signs cancel.

> [!TIP]
> Substitute $-q$ into the conjugation formula and watch the signs cancel.

## SLERP
<!-- scene: slerp -->
<!-- scene-alt: The unit circle with two unit vectors and their chord. A slider moves a point along the chord (lerp) and another point along the circle (slerp), showing that only the second stays on the circle. -->

Interpolating orientations is trickier than interpolating numbers. Averaging rotation matrices does not give a rotation, and {{eulerAngles}} can lock up ({{gimbalLock}}).

The quaternion fix is {{slerp}}: interpolate along the shortest arc of the unit sphere,

$$
q(t) = \frac{\sin((1-t)\Omega)}{\sin\Omega}\,q_0
       + \frac{\sin(t\Omega)}{\sin\Omega}\,q_1,
$$

where $\Omega$ is the angle between the two quaternions. If their dot product is negative, flip one sign first so you take the shorter arc.

> [!WARNING]
> Common misconception: a plain component-wise average of quaternions is not a rotation unless you renormalize, and even then it does not move at constant angular speed. Choose the shortest arc and use SLERP for orientation.

> [!THINK]
> Why do $q$ and $-q$ describe the same rotation, and why does that double cover not cause trouble?

<!-- check: question -->
What do you get if you average two rotation matrices entry by entry?

- [x] Generally a matrix that is not a rotation
- [ ] Always a rotation
- [ ] Always the identity
- [ ] Always a reflection

> [!NOTE]
> Averaging entries does not preserve orthonormality or determinant 1, so the result leaves the rotation group.

> [!TIP]
> Check the columns: are the averaged columns still perpendicular and of length 1?
