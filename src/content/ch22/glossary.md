## {{bezier}}

A curve written as an affine combination of control points with Bernstein weights.

## {{controlPoint}}

One of the points that pull a Bézier curve; only the endpoints lie on it in general.

## {{bernstein}}

The polynomial weights $B_i^n(t) = \binom{n}{i} t^i (1-t)^{n-i}$; they are non-negative and sum to 1.

## {{deCasteljau}}

The evaluation algorithm based on repeated linear interpolation between control points.

## {{polynomial}}

A vector in the space spanned by $1, x, x^2, \dots$; curves can be added and scaled as vectors.

## {{affineCombination}}

A linear combination whose coefficients sum to 1; Bézier weights are an example.

## {{crossProduct}}

The operation returning a vector perpendicular to two vectors; used to get a surface normal from two tangents.
