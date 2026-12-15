## {{projection}}

A linear map with $P^2 = P$: it keeps some directions and drops the rest.

## {{orthographicProjection}}

Projection along parallel lines, as when the $z$ coordinate is simply discarded.

## {{perspectiveProjection}}

Projection through a viewpoint, where size shrinks with depth; linear in homogeneous coordinates, then divided by $w$.

## {{perspectiveDivide}}

Dividing a homogeneous vector by its last coordinate to return to ordinary space.

## {{viewMatrix}}

The matrix mapping world coordinates into the camera's frame: the inverse of the camera frame.

## {{clipSpace}}

The space after the projection matrix, before the divide by $w$.

## {{ndc}}

Normalized device coordinates: after the divide, each coordinate lies in $[-1, 1]$.

## {{viewport}}

The pixel rectangle of the screen, entered by an affine rescale from NDC.
