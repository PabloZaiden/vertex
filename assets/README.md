Poly Haven, CC0 (https://polyhaven.com/license)

- https://polyhaven.com/a/sunset_jhbcentral — 2K HDR, WebP with log2(1 + 16 × radiance) / 9 encoding
- https://polyhaven.com/a/asphalt_02
- https://polyhaven.com/a/concrete_floor_01
- https://polyhaven.com/a/brick_wall_005

The three diffuse maps were resized to 768 pixels and encoded as WebP for mobile.

## Vertex architectural atlases

`retail.webp` and `facades.webp` were generated with OpenAI ImageGen for this project and encoded as WebP. They are separate from the Poly Haven assets above. The retail texture uses four horizontal storefront strips. The upper floors use a two-by-two grid. The shader in `elevation.js` maps both by building dimensions and calculates the reflected light at runtime.
