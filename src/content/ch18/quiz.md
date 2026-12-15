<!-- threshold: 0.7 -->

## A projection satisfies $P^2 = P$. What does applying it twice do?

- [x] The same as applying it once
- [ ] Squares the coordinates
- [ ] Nothing at all
- [ ] Reverses the projection

> [!NOTE]
> Once a dimension is dropped, projecting again has nothing left to drop.

## What is the null space of the orthographic projection onto the $xy$-plane?

- [ ] The $xy$-plane
- [x] The $z$-axis
- [ ] Only the origin
- [ ] All of 3D space

> [!NOTE]
> Everything of the form $(0,0,z)$ is sent to zero.

## A point is at depth 4 and height 2. What is its screen height on $x=1$?

- [ ] $8$
- [x] $0.5$
- [ ] $2$
- [ ] $4$

> [!NOTE]
> Screen height is height over depth: $2/4 = 0.5$.

## What does the view matrix do?

- [x] Maps world coordinates to camera coordinates
- [ ] Maps camera coordinates to pixels
- [ ] Computes the determinant
- [ ] Rotates the object

> [!NOTE]
> The view matrix is the inverse of the camera frame: it moves the world so the camera sits at the origin.

## Is perspective projection linear on ordinary 3D vectors?

- [ ] Yes
- [x] No: it is linear on homogeneous coordinates, then divides by $w$
- [ ] Only when the camera is at the origin
- [ ] Only in 2D

> [!NOTE]
> The divide by depth is the non-linear-looking step; the matrix part is linear.

## Where does NDC $(0,0)$ land on the screen?

- [x] The centre
- [ ] The top-left corner
- [ ] The bottom-right corner
- [ ] The world origin

> [!NOTE]
> The viewport map sends $0$ to the middle of each axis.
