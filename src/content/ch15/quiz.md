<!-- threshold: 0.7 -->

## Which tool from this book does PCA build on?

- [ ] The determinant alone
- [x] The SVD (after centring the data)
- [ ] Cramer's rule
- [ ] The inverse matrix only

> [!NOTE]
> The axes of the cloud are the singular vectors, and their lengths are the singular values.

## In what order are the PCA axes arranged?

- [x] Descending by variance (singular value)
- [ ] Ascending
- [ ] By the x axis, then y
- [ ] Randomly

> [!NOTE]
> The first axis has the largest variance, then the second.

## If the points lie on a straight line, what is $\sigma_2$?

- [ ] 1
- [ ] Equal to $\sigma_1$
- [x] Zero
- [ ] It cannot be determined

> [!NOTE]
> There is no spread perpendicular to the line.

## What does projecting onto the first axis mean?

- [x] The best one-dimensional approximation of the data
- [ ] Losing all information
- [ ] Rotating the data for no reason
- [ ] Doubling the dimensions

> [!NOTE]
> We keep the most important direction and drop the rest.

## What is $\sigma_1 \cdot \sigma_2$?

- [x] The $|\det|$ of the matrix
- [ ] Always 1
- [ ] The number of points
- [ ] $\sigma_1 + \sigma_2$

> [!NOTE]
> The product is $|\det|$: the area of the ellipse is $\pi$ times it.

## When $\sigma_1 = \sigma_2$, what shape is the cloud?

- [x] A circle (equal variance in every direction)
- [ ] A line
- [ ] A point
- [ ] A long ellipse

> [!NOTE]
> Two equal axes: no preferred direction.
