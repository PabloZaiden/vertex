Poly Haven, CC0 (https://polyhaven.com/license)

- https://polyhaven.com/a/sunset_jhbcentral — 2K HDR, WebP with log2(1 + 16 × radiance) / 9 encoding
- https://polyhaven.com/a/asphalt_02
- https://polyhaven.com/a/concrete_floor_01
- https://polyhaven.com/a/brick_wall_005

The three diffuse maps were resized to 768 pixels and encoded as WebP for mobile.

## Vertex architectural atlases

`retail.webp` and `facades.webp` were generated with OpenAI ImageGen for this project and encoded as WebP. They are separate from the Poly Haven assets above. The retail texture uses four horizontal storefront strips. The upper floors use a two-by-two grid. The shader in `elevation.js` maps both by building dimensions and calculates the reflected light at runtime.

## Sound

The baked sound bank combines original wind, engine, servo, debris and HUD synthesis with layers from [Kenney's Impact Sounds 1.0](https://kenney.nl/assets/impact-sounds) under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The original files are distributed by Kenney. The source archive used here is also available in [this mirror](https://github.com/mge372585-png/kenney-audio-packs/blob/HEAD/kenney_impact-sounds.zip) with SHA-256 `029d734af1582474edf3a694d1b0cebc97c1c152f2f39fa34d4c2bafc5de77f8`.

The games and tests use the checked-in 24 kHz mono bank and its cue offsets. To change the source mix, install numpy, scipy and soundfile in a Python environment, then run `python tools/foley.py /path/to/kenney_impact-sounds.zip` followed by `npm run build`. The bank uses signed eight-bit logarithmic companding with μ = 255 and no codec headers. The game applies stereo placement, early reflections and dynamics during playback.

Run `node audio.test.cjs` for offline Web Audio tests. Set `VERTEX_AUDIO_DIR` to an existing directory to export the test mixes as raw interleaved stereo, signed 16-bit PCM at 44.1 kHz.

## Vertex app icon

`../logo.svg` is the original Vertex mark: an angular flight V in ice blue with a warm launch accent, on a dark rounded field. `../favicon.ico` embeds a 256 px PNG for browser tabs, and `../apple-touch-icon.png` is the 180 px iPhone home-screen icon. The HTML links these alongside the SVG favicon and declares Vertex's dark browser theme color. These are original project artwork, with no third-party assets.
