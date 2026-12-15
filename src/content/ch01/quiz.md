<!-- threshold: 0.7 -->

## From a physics point of view, what determines a vector?

- [ ] Its position in space
- [ ] Its coordinates only
- [x] Its length and direction only
- [ ] Its length only

> [!NOTE]
> A {{vectorQty}} is characterized by its **{{magnitude}}** and its **{{direction}}**.

## In computer science, what is a vector?

- [ ] An arrow in space
- [x] An ordered list of numbers
- [ ] A length and a direction
- [ ] A single number

> [!NOTE]
> In computer science a vector is an **ordered list**. The order is part of the data.

## What are the coordinates of the vector that walks 3 steps right and then 2 up?

- [ ] $\begin{pmatrix} 2 \\ 3 \end{pmatrix}$
- [ ] $\begin{pmatrix} -3 \\ 2 \end{pmatrix}$
- [ ] $\begin{pmatrix} 3 \\ -2 \end{pmatrix}$
- [x] $\begin{pmatrix} 3 \\ 2 \end{pmatrix}$

> [!NOTE]
> The first entry is the $x$ step and the second is the $y$ step.

## What is $\begin{pmatrix} 1 \\ 2 \end{pmatrix} + \begin{pmatrix} 3 \\ -1 \end{pmatrix}$?

- [ ] $\begin{pmatrix} 4 \\ 3 \end{pmatrix}$
- [ ] $\begin{pmatrix} -2 \\ 3 \end{pmatrix}$
- [x] $\begin{pmatrix} 4 \\ 1 \end{pmatrix}$
- [ ] $\begin{pmatrix} 3 \\ 1 \end{pmatrix}$

> [!NOTE]
> Add each {{component}} to its match: $1+3=4$ and $2+(-1)=1$.

## When you multiply a vector by the scalar $-1$, what happens?

- [ ] It becomes the zero vector
- [x] Its direction flips while its length stays the same
- [ ] Its length doubles
- [ ] Nothing changes

> [!NOTE]
> A negative scalar reverses the direction.

## Do $\begin{pmatrix} 1 \\ 2 \end{pmatrix}$ and $\begin{pmatrix} 2 \\ 4 \end{pmatrix}$ have the same direction?
<!-- type: boolean -->

- [x] True
- [ ] False

> [!NOTE]
> Yes: $\begin{pmatrix} 2 \\ 4 \end{pmatrix} = 2 \cdot \begin{pmatrix} 1 \\ 2 \end{pmatrix}$ has the same direction but is twice as long.

## What does the vector $\begin{pmatrix} 2 \\ 1 \\ 1.5 \end{pmatrix}$ mean in three-dimensional space?

- [ ] Walk 2 along x, then 1.5 along y, then 1 along z
- [ ] Walk 1.5 along x, then 1 along y, then 2 along z
- [ ] Walk 3.5 steps in any direction
- [x] Walk 2 along x, then 1 along y, then 1.5 along z

> [!NOTE]
> The order is always $(x, y, z)$.

## To add two vectors arithmetically, we add…

- [ ] Their lengths only
- [x] Each component to its matching component
- [ ] Their angles only
- [ ] Their length and their angle

> [!NOTE]
> {{vectorAdd}} works **component by component**.
