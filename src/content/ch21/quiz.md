<!-- threshold: 0.7 -->

## Multiplying by $i$ rotates the plane by…

- [ ] $180^\circ$
- [ ] $45^\circ$
- [x] $90^\circ$
- [ ] $0^\circ$

> [!NOTE]
> $i = \cos 90^\circ + i\sin 90^\circ$: a quarter turn.

## What is the determinant of a rotation matrix?

- [ ] 0
- [x] 1
- [ ] $-1$
- [ ] It depends on the angle

> [!NOTE]
> Rotation preserves area and orientation.

## What does a unit quaternion represent?

- [ ] A translation
- [ ] A scale
- [x] A rotation
- [ ] A projection

> [!NOTE]
> Unit quaternions encode axis–angle rotations; the double cover maps both $q$ and $-q$ to the same rotation.

## What do $q$ and $-q$ represent?

- [ ] Opposite rotations
- [x] The same rotation
- [ ] No rotation
- [ ] Different axes always

> [!NOTE]
> The signs cancel in $q\,v\,q^{-1}$.

## Why use SLERP instead of a plain lerp for quaternions?

- [ ] It is faster
- [x] It stays on the unit sphere and moves at constant angular speed
- [ ] It avoids complex numbers
- [ ] It produces a matrix

> [!NOTE]
> Lerp cuts through the sphere; SLERP follows the arc.

## Averaging two rotation matrices entry by entry generally gives…

- [ ] Always a rotation
- [ ] The identity
- [ ] A reflection
- [x] A matrix that is not a rotation

> [!NOTE]
> The average does not preserve orthonormality or determinant 1.
