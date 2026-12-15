# Applications: PCA from the SVD

When you have a cloud of data, the first question is: in which direction does it spread most? The answer is the same as the ellipse axes from the SVD chapter, and statistics gives it a name: principal component analysis.

- See data as points with natural axes.
- See that those axes are the stretch lengths (singular values) and their directions.
- Understand why projecting onto them is the best lower-dimensional approximation.

> [!GRAPHICS]
> **For graphics.** PCA on a point cloud gives its main axes; the same SVD gives normals and mesh simplification.

## Data as a cloud
<!-- scene: data -->
<!-- scene-alt: A cloud of data points appearing gradually on the plane. When it is complete, its two principal axes appear as dashed lines, one along the largest spread and one perpendicular to it, with the values σ₁ and σ₂. -->

The points in the figure come from a circle distorted by a matrix: exactly as the circle became an {{ellipse}} in the SVD chapter. The axes of the cloud are the directions of largest and smallest variance, and their lengths are the {{singularValue|singular values}}.

Imagine describing a city by its traffic: the most important axis is the street where most of the movement happens.

<!-- check: question -->
What does the first (longest) axis of the cloud represent?

- [x] The direction of largest variance (spread) in the data
- [ ] The average of the points
- [ ] The direction of smallest variance
- [ ] The number of points

> [!NOTE]
> The longest axis is the direction in which the data spreads the most.

> [!TIP]
> Longest means largest spread, not the centre the points cluster around. Distinguish where the cloud is from how wide it is.

## Try it yourself
<!-- scene: pcaplay -->
<!-- scene-alt: Points distributed on an ellipse whose rotation and stretch change with two sliders. The axes of the cloud follow the shape, and their lengths σ₁ and σ₂ update. -->

Rotate and stretch the cloud: the axes rotate and lengthen with it. Notice that $\sigma_1 \geq \sigma_2$ always, and their product equals $|\det|$ (the area of the ellipse is $\pi$ times that).

<!-- check: question -->
If every point is squeezed onto one line, what is $\sigma_2$?

- [x] Zero
- [ ] 1
- [ ] Infinite
- [ ] Equal to $\sigma_1$

> [!NOTE]
> There is no spread in the second direction: the second axis has length zero.

> [!TIP]
> The second singular value measures stretching in the second direction; if nothing spreads there, what is left?

## Compressing a dimension
<!-- scene: pcaplay -->
<!-- scene-alt: The same ellipse-shaped cloud with sliders for rotation and stretch, its two axes and the values σ₁ and σ₂ updating as it changes. -->

The best way to reduce the data to one dimension is to project it onto the first axis. Because that axis carries the largest variance, projecting onto it loses as little information as possible.

That is what image compression and data analysis do: keep the strong directions (large singular values) and drop the weak ones.

> [!WARNING]
> Common misconception: PCA is not just picking the longest coordinate axis. After centring the data, it finds new directions: the singular vectors, not the original x/y columns.

> [!THINK]
> What if we kept the second axis instead of the first?

<!-- check: question -->
Projecting onto the first axis preserves what?

- [x] As much variance as possible
- [ ] Every point unchanged
- [ ] The least variance
- [ ] The original number of dimensions

> [!NOTE]
> The first axis is the direction of largest variance, so projecting onto it loses the least information.

> [!TIP]
> A projection always loses something; the question is which axis makes the loss smallest. Compare the two axis lengths.
