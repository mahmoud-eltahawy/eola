# What is a vector, really?

In this chapter you build one idea from three angles: the arrow, the list, and the abstract rule. Don't memorize a definition: imagine the motion first, then name it.

- See that a {{vector}} is a **displacement**: a magnitude and a direction.
- Add vectors and scale them, and discover that the same rules work in every context.
- Leave with one idea that serves the rest of the book: a vector is not its shape, it is **what it does**.

> [!GRAPHICS]
> **For graphics.** A position in a shader is usually a `vec4`, not a `vec3`: the fourth entry is what lets translation and projection act as linear maps (ch17).

## A step to the right
<!-- scene: numberLine -->
<!-- scene-alt: A horizontal number line with numbered tick marks. A displacement of 2 appears, then a second displacement of 5 from the tip of the first, then the direct resultant arrow of length 7 labelled 2 + 5 = 7. -->

Start with the simplest possible motion: one line.

On a number line, a number is not just a position: it is a **step**. The number 2 means “move 2 to the right”, and $-3$ means “move 3 to the left”. That is the simplest {{vector}}: a {{displacement}} on a line.

Notice what $2 + 5 = 7$ means here. It is not adding two positions. It is **performing two steps**: a displacement of 2, then a displacement of 5, ending at a displacement of 7. Adding numbers is adding steps.

This is the first {{dimension}}: one number is enough to describe the step.

> [!THINK]
> Before the animation resolves: if you walk 2 right and then 5 right, what single step would get you to the same place?

<!-- check: question -->
If you walk 3 to the right, then 2 to the left, what is your net displacement?

- [ ] $-5$
- [x] $1$
- [ ] $5$
- [ ] $-1$

> [!NOTE]
> Add the steps: $3 + (-2) = 1$, a single displacement of length 1 to the right.

> [!TIP]
> “2 to the left” is not a positive step: left is the opposite of right. Give every displacement its sign before you add them.

## The arrow in the plane
<!-- scene: physics -->
<!-- scene-alt: A coordinate grid with an arrow first drawn from the origin, then three copies of it at different positions. Every copy has the same length and direction, showing that a vector does not depend on where it is drawn. -->

A step on a line is a special case. Now let the motion point in any direction.

In physics we draw a {{vector}} as an arrow: a **force** pushing a box. The {{direction}} says where the push goes, and the length says how strong it is. Where you draw the arrow does not matter: the four arrows in the figure are **one vector** because they share a length and a direction.

This is what separates a {{vectorQty}} from a {{scalarQty}} such as mass or temperature: a scalar quantity has a size but no direction.

> [!WARNING]
> A vector is not a point. The point $(3, 1)$ is a location; the step from $(2, 0)$ to $(5, 1)$ is a displacement. They may share numbers, but they are different objects.

Imagine wind pushing a balloon: the arrow does not say where the wind comes from, it says where the push goes and how hard.

<!-- check: question -->
Are two arrows drawn in different places different vectors?

- [ ] Yes, every position is a new vector
- [ ] Yes, because one of them is longer
- [x] No, a vector is determined only by its length and direction
- [ ] No, because all vectors are always equal

> [!NOTE]
> A vector has no fixed home: it can be drawn from any point. Length and direction are its identity.

> [!TIP]
> Imagine carrying the arrow to a new place without rotating it or changing its length. Did the displacement it represents change?

## A list is a walking plan
<!-- scene: coords -->
<!-- scene-alt: A coordinate grid with an arrow from the origin to the point (2, 1). Axis labels appear, then a dashed path showing 2 horizontal and 1 vertical, then the column list of the two components. -->

But how do you give an arrow to a computer? You don't hand it a picture; you hand it numbers.

How do we **compute** with an arrow? Put its tail at the {{origin}} $(0,0)$ and it becomes a recipe: $\begin{pmatrix} 2 \\ 1 \end{pmatrix}$ means walk 2 along the {{xAxis}} and then 1 along the {{yAxis}}. These numbers are the {{component|components}} of the vector, also called its {{coordinates}}.

Keep the distinction clear: a vector is a **displacement** (a step), while a point is a **position**. Fixing the tail at the origin makes them easy to confuse, but the vector $\begin{pmatrix} 2 \\ 1 \end{pmatrix}$ may start anywhere.

You will also see the same object written horizontally as $\langle 2, 1 \rangle$. Same data, different layout; the column form is the one that will multiply cleanly by a matrix.

<!-- check: question -->
The vector $\begin{pmatrix} 2 \\ 1 \end{pmatrix}$ starts at the point $(5, 5)$. Where does it end?

- [ ] $(5, 5)$
- [x] $(7, 6)$
- [ ] $(2, 1)$
- [ ] $(3, 4)$

> [!NOTE]
> The displacement is added to the starting point: $(5+2,\; 5+1) = (7, 6)$.

> [!TIP]
> $(5,5)$ is where you start, not where you finish. The two components tell you how far to move horizontally and vertically.

## Lists in other contexts
<!-- scene: cs -->
<!-- scene-alt: A simple panel with a column list containing 80 and 1200. Labels “area (m²)” and “price (thousands)” appear beside it, turning the list into meaningful data. -->

These numbers are not special to geometry: any description with several slots is a list.

A vector is not always geometric. In computer science it is an **ordered list**. Describe a flat by its area and price: $\begin{pmatrix} 80 \\ 1200 \end{pmatrix}$ might mean 80 square metres for 1200 thousand. The number of entries is the {{dimension}}.

Order is part of the meaning: $\begin{pmatrix} 80 \\ 1200 \end{pmatrix}$ and $\begin{pmatrix} 1200 \\ 80 \end{pmatrix}$ are completely different descriptions. A list with two entries is also a **point in the {{coordPlane}}**: one slot per axis.

<!-- check: question -->
A student's marks are recorded in the order mathematics, then physics: 90 and 80. Which list is the right one?

- [ ] $90$
- [x] $\begin{pmatrix} 90 \\ 80 \end{pmatrix}$
- [ ] $\begin{pmatrix} 80 \\ 90 \end{pmatrix}$
- [ ] $\begin{pmatrix} 90 & 80 \end{pmatrix}$

> [!NOTE]
> A column list with one slot per subject. The agreed order decides which slot is which: mathematics first.

> [!TIP]
> Watch the position of each number: the first slot belongs to the first subject mentioned. A column list stacks the numbers; it does not put them side by side.

## Add the steps
<!-- scene: addition -->
<!-- scene-alt: A coordinate grid with u fixed and v controlled by two sliders. The red arrow starts at the tip of u, and the gold arrow from the origin is the sum u + v, labelled with its coordinates. -->

We can describe one motion. What if we perform two motions in a row?

Name the vectors $u$ and $v$ (names are arbitrary). To add them, put the tail of $v$ at the tip of $u$; the arrow from start to finish is the {{resultant}} $u + v$ (the {{triangleRule}}).

Picture walking to the market and then from the market to your home: the net result is the same as walking straight from your starting point to home.

And with numbers? $\begin{pmatrix} 1 \\ 2 \end{pmatrix} + \begin{pmatrix} 3 \\ -1 \end{pmatrix} = \begin{pmatrix} 4 \\ 1 \end{pmatrix}$: add each {{component}} to its matching component. The picture and the arithmetic agree.

Order does not matter: $u + v = v + u$, which is why the parallelogram picture works too.

Move the sliders for $v_x$ and $v_y$: the red step and the gold sum update immediately. Try making $v$ point opposite to $u$.

> [!THINK]
> Before reading on: predict the end point of $\begin{pmatrix} 1 \\ 2 \end{pmatrix} + \begin{pmatrix} 3 \\ -1 \end{pmatrix}$ by walking the two steps in your head.

<!-- check: question -->
What is $\begin{pmatrix} 2 \\ -1 \end{pmatrix} + \begin{pmatrix} -3 \\ 4 \end{pmatrix}$?

- [ ] $\begin{pmatrix} 1 \\ 3 \end{pmatrix}$
- [x] $\begin{pmatrix} -1 \\ 3 \end{pmatrix}$
- [ ] $\begin{pmatrix} -1 \\ -3 \end{pmatrix}$
- [ ] $\begin{pmatrix} 5 \\ 3 \end{pmatrix}$

> [!NOTE]
> Component by component: $2 + (-3) = -1$ and $-1 + 4 = 3$.

> [!TIP]
> This is not subtraction: adding $-3$ means adding a negative. Check the sign of the first component before choosing.

## Repeat or reverse a step
<!-- scene: scaling -->
<!-- scene-alt: A coordinate grid with a fixed vector v and a second arrow extending from it. The multiplier changes over time from 1 to 2 to one third to a negative value, so the arrow shrinks or flips while the current multiplier is shown. -->

Addition combines two motions. There is an even simpler operation: repeat a motion, or reverse it.

{{scalarMult}}: multiplying by 2 stretches the vector, by ½ shrinks it, and by $-1$ flips it. The {{scalar}} never changes the line the vector lies on, and it changes the direction only when it is negative.

What about zero? $0 \cdot v$ crushes the vector to a single point: the {{zeroVector}}. It has no direction, it sits at the origin, and it is necessary: it is “the step that does nothing”.

You have already met these rules in this chapter:

- $u + v = v + u$: the same finish if you take the two steps in the opposite order (the parallelogram).
- $(u + v) + w = u + (v + w)$: three steps, grouped however you like.
- $v + 0 = v$: the zero step changes nothing.
- $v + (-v) = 0$: a step and its reverse bring you back.
- $1v = v$ and $a(bv) = (ab)v$: scaling twice is scaling once by the product.
- $a(u + v) = au + av$: scaling distributes over addition.

These rules, not the shape of the arrow, are what will define a vector later: anything that obeys them is a vector.

> [!THINK]
> Before the negative multiplier appears: what should multiplying by $-1$ do to the length? To the direction?

<!-- check: question -->
What is $(-2) \cdot \begin{pmatrix} 1 \\ -2 \end{pmatrix}$?

- [ ] $\begin{pmatrix} 2 \\ -4 \end{pmatrix}$
- [x] $\begin{pmatrix} -2 \\ 4 \end{pmatrix}$
- [ ] $\begin{pmatrix} -2 \\ -4 \end{pmatrix}$
- [ ] $\begin{pmatrix} 2 \\ 4 \end{pmatrix}$

> [!NOTE]
> A negative scalar flips the direction and doubles the length: $-2\cdot 1 = -2$ and $-2\cdot(-2) = 4$.

> [!TIP]
> A negative scalar changes the sign of every component, not just the first; and a negative times a negative is positive.

## The same game elsewhere
<!-- scene: math -->
<!-- scene-alt: A text panel appearing line by line with four examples: arrows, lists, functions, and polynomials, each with an addition and a scalar-multiplication example. A final line says they all obey the same two rules. -->

Now try something strange: is there anything else that obeys these rules?

Arrows and lists are not the end. Functions do too: $f + g$ is a new function, and $2f$ is a scaled function. Polynomials work the same way.

Check it yourself: if $f(x) = 2x$ and $g(x) = 1$, then $(f + g)(3) = f(3) + g(3) = 6 + 1 = 7$: we add point by point, exactly as we add vectors component by component.

That is the abstract meaning: “vector” is not a particular shape, it is **anything that obeys the rules of the game**. Linear algebra studies the rules once, so they apply to arrows, functions, lists, and anything else that plays by them.

> [!NOTE]
> In this book we work over the real numbers $\mathbb{R}$ only: every scalar is a real number.

<!-- check: question -->
If $f(x) = x$ and $g(x) = x^2$, what is $(f + g)(2)$?

- [ ] $2$
- [ ] $4$
- [x] $6$
- [ ] $8$

> [!NOTE]
> $(f+g)(2) = f(2) + g(2) = 2 + 4 = 6$.

> [!TIP]
> The sign between the functions is addition, not composition or multiplication: evaluate each function at 2, then add the results.

## The third dimension
<!-- scene: threeD -->
<!-- scene-alt: A 3D coordinate space with x, y and z axes and a ground grid. An arrow from the origin to (2, 1, 1.5) appears, then a dashed path decomposes it into 2 across, 1 up and 1.5 into depth. -->

Everything so far lived in a plane: two entries. Add a third entry and the idea does not change.

$\begin{pmatrix} 2 \\ 1 \\ 1.5 \end{pmatrix}$ means 2 along the {{xAxis}}, then 1 along the {{yAxis}}, then 1.5 along the {{zAxis}}. One slot per axis, and everything you learned about addition and scaling still works.

Drag the figure to rotate it.

Concept map: a vector is a displacement, a list, or a function; the operations are addition and scalar multiplication; the rules are the same eight axioms; the dimension is the number of independent directions.

> [!THINK]
> Can you add two functions that you cannot draw?

<!-- check: question -->
Which list represents the point $(1, 3, 0)$?

- [ ] $\begin{pmatrix} 0 \\ 1 \\ 3 \end{pmatrix}$
- [x] $\begin{pmatrix} 1 \\ 3 \\ 0 \end{pmatrix}$
- [ ] $\begin{pmatrix} 3 \\ 1 \\ 0 \end{pmatrix}$
- [ ] $\begin{pmatrix} 1 \\ 0 \\ 3 \end{pmatrix}$

> [!NOTE]
> The order is always $(x, y, z)$: 1, then 3, then 0.

> [!TIP]
> The axes have a fixed order $(x, y, z)$; match each coordinate to its axis instead of sorting the numbers.
