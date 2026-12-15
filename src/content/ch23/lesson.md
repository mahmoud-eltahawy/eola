# Rays, linearity and Monte Carlo

A ray is a line with a direction and a starting point; finding what it hits is solving a small linear system. Doing that millions of times, with randomness, is how ray tracing works. This chapter is the linear algebra underneath both.

- Write a ray as a parametric line and intersect it by solving equations.
- Get the quadratic for a ray–circle intersection from a dot product.
- Reflect a direction across a normal.
- See why Monte Carlo error shrinks like $1/\sqrt{N}$.

## Rays are parametric lines
<!-- scene: ray -->
<!-- scene-alt: A 2D grid with a vertical line x = 1 and a ray from the origin controlled by two sliders. The intersection point and the parameter t are marked on the line. -->

A {{ray}} is

$$
r(t) = o + t d, \qquad t \geq 0,
$$

where $o$ is the origin of the ray and $d$ its direction. Intersecting it with a line or plane is just solving a scalar equation. For the plane $n \cdot (x - p_0) = 0$:

$$
n \cdot (o + t d - p_0) = 0
\quad\Longrightarrow\quad
t = \frac{n \cdot (p_0 - o)}{n \cdot d}.
$$

One linear equation, one unknown. If $n \cdot d = 0$ the ray is parallel to the plane.

<!-- check: question -->
The ray starts at $(0,0)$ with direction $(2,1)$. Where does it hit the line $x = 1$?

- [x] $(1, 0.5)$
- [ ] $(1, 1)$
- [ ] $(2, 1)$
- [ ] It never hits

> [!NOTE]
> Solve $2t = 1$, so $t = 0.5$ and the point is $(2\cdot0.5,\; 1\cdot0.5) = (1, 0.5)$.

> [!TIP]
> Set the x coordinate of $o + td$ equal to 1 and solve for $t$; then substitute $t$ into the y coordinate.

## Ray–circle: a quadratic
<!-- scene: raycircle -->
<!-- scene-alt: A circle and a ray from the left with two sliders. Intersection points are marked when the discriminant is non-negative, and the discriminant value is printed. -->

A circle (or sphere) is $|x - c|^2 = r^2$. Substitute the ray:

$$
|o + td - c|^2 = r^2
\;\Longrightarrow\;
(d\cdot d)t^2 + 2(o-c)\cdot d\,t + |o-c|^2 - r^2 = 0.
$$

A quadratic $at^2 + bt + c = 0$ with $a = d\cdot d$. The discriminant $b^2 - 4ac$ decides: negative means no hit, zero means tangent, positive means two hits. The dot product does all the geometry.

<!-- check: question -->
The discriminant is negative. What does that mean?

- [x] The ray misses the circle
- [ ] The ray hits twice
- [ ] The ray is tangent
- [ ] The circle is a line

> [!NOTE]
> A quadratic with no real roots has no real intersection time.

> [!TIP]
> The roots are the times $t$; a negative discriminant means there is no real time at which the ray is on the circle.

## Reflection
<!-- scene: reflect -->
<!-- scene-alt: An incoming ray hitting a horizontal surface, with the surface normal drawn upward. The reflected ray leaves at the mirror angle. -->

Mirror the direction across the surface normal. For a unit normal $n$:

$$
d' = d - 2(d\cdot n)n.
$$

This is a linear map in $d$ (a {{reflection}}), it preserves length, and it reverses orientation. The component of $d$ along the surface stays; the component along $n$ flips. That is exactly the law “angle in = angle out”.

<!-- check: question -->
Reflect $d = (1, -1)$ across the normal $n = (0, 1)$. What is the result?

- [x] $(1, 1)$
- [ ] $(-1, -1)$
- [ ] $(0, -1)$
- [ ] $(-1, 1)$

> [!NOTE]
> $d\cdot n = -1$, so $d' = (1,-1) - 2(-1)(0,1) = (1,1)$.

> [!TIP]
> Only the component along the normal changes sign; the horizontal component stays.

## Monte Carlo and linearity
<!-- scene: mc -->
<!-- scene-alt: A square containing a circle, filled with sampled points. Points inside the circle and outside it have different colours, and the estimate of π and the hit count are printed as the sample slider changes. -->

A {{monteCarlo}} estimate samples randomly and averages. To estimate the area of a shape inside a box, take random points and count the fraction that land inside:

$$
\text{area} \approx \frac{\text{hits}}{N}\times\text{area of the box}.
$$

For a circle of radius $r$ in a square of side $2r$ this estimates $\pi r^2 / 4r^2 = \pi/4$, so multiply by 4.

The key law is **linearity of expectation**:

$$
\mathbb{E}[X + Y] = \mathbb{E}[X] + \mathbb{E}[Y],
$$

which holds whether or not $X$ and $Y$ are independent. For $N$ independent samples the variance of the average is $\operatorname{Var}(X)/N$, so the error shrinks like $1/\sqrt{N}$: four times the samples for half the error.

> [!WARNING]
> Common misconception: more samples reduce error linearly. The standard error goes down as $1/\sqrt{N}$, and the estimate stays random: it is not a guaranteed bound.

> [!THINK]
> Why does linearity of expectation not require independence, while the variance of a sum does?

<!-- check: question -->
How does the typical Monte Carlo error shrink with the number of samples $N$?

- [x] Like $1/\sqrt{N}$
- [ ] Like $1/N$
- [ ] Like $N$
- [ ] It does not shrink

> [!NOTE]
> The variance of the average is $\operatorname{Var}(X)/N$, so its square root is the standard error, proportional to $1/\sqrt{N}$.

> [!TIP]
> Start from the variance of an average of independent samples: $\operatorname{Var}(\bar X) = \operatorname{Var}(X)/N$, then take the square root.
