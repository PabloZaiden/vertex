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

## Skybreak

The articulated airframe, armour, fleet vanes, projectile meshes and combustion shader are original procedural work for Vertex. The game builds their geometry locally. The stereo engine, airflow, transformation, pressure and interface layers in `turbine.js` are generated at the audio device's sample rate and mixed with the bank above. The burst variations reuse its impact and latch samples.

### Combat recordings

`combat.pcm` is a separate signed 16-bit little-endian mono bank at 32 kHz. We cropped, filtered and repitched these recordings and layered them with Kenney Impact Sounds 1.0 (credited above).

- [RHumphries, rbh-thunder-storm](https://commons.wikimedia.org/wiki/File:Rhumphries_-_rbh-thunder-storm.ogg), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). SHA-256 `40df6d0abe5fd270fd036091817077076c0b42458b8afb3780b24de4799f12d7`.
- [Stephan, Fireworks, PDSounds](https://commons.wikimedia.org/wiki/File:Fireworks.ogg), public domain. SHA-256 `57ef5943e3cd0a119b4feb310353f95cdb8708267441cc4140d8102e30be763b`.

To regenerate, put both original Ogg files in the same folder as the extracted Kenney `Audio` directory. With FFmpeg on PATH, run `node tools/combat-sound.cjs /path/to/folder` and `npm run build`. The game uses the checked-in PCM and cue offsets without network access.

The fuselage and limb fairings, canopy, bearings, hinged wings, and articulated dorsal struts are original Vertex meshes built from profiles in `skybreak.js`, `fleet.js` and `plating.js`. The 1024×1024 panel texture is generated from a fixed seed in memory. Its linear RGB channels encode cavity shading, height and roughness. The shader projects it in local coordinates so it follows each moving part.

### Surface wear

`patina.webp` derives from [Blue Metal Plate by Rob Tuytel, Poly Haven](https://polyhaven.com/a/blue_metal_plate), [CC0](https://polyhaven.com/license). We packed the 1K diffuse, displacement and roughness JPEGs into one linear texture. For each input we used its green channel (0–255). The output RGB channels are respectively `4*(diffuse-61)+122`, `8*(displacement-133)+52` and `3*(roughness-72)+102`, clamped to byte range and encoded as WebP at quality 93. The shader uses the result to vary paint exposure, relief and reflection. Serial markings and maintenance transfers are original drawings in `plating.js`.

Breakwater concept art — six original PNGs generated for Vertex with OpenAI image generation on 2026-12-15. Art direction references only, kept outside the game bundle. See [Breakwater](../docs/breakwater/README.md).

### Breakwater Bay

- `breakwater.glb` — original Vertex bridge and spire meshes built with Blender 4.0.2 from `tools/build-bay.py`. Regenerate from the project root with `blender -b --factory-startup -t 4 -P tools/build-bay.py`. Set `BAY_BLEND` to an absolute output filename to save the editable scene too.
- `breakwater-sky.webp` — original storm panorama generated with OpenAI ImageGen for Vertex and encoded with cwebp. The landscape, water, skyline, vessels and traffic are rendered in real time.
- `basalt.webp` — original cliff albedo generated for Vertex with OpenAI ImageGen and encoded with cwebp. Applied with three-axis projection to terrain and as a bump texture on rocks. Branches, gardens, breakwater mist, cascades, birds, cargo, road vehicles and wave normals are generated by the project. No third-party models or stock photographs were used for the bay.
- `bay-surfaces.webp` — original four-material atlas generated with OpenAI ImageGen for Vertex (cast concrete, asphalt, weathered marine paint, service panels). Encoded with cwebp. Projection, scale, bump and roughness variation are calculated in `bayFinishes.js`.
- `bay-offices.webp` — original 4 × 4 illuminated window atlas generated with OpenAI ImageGen and encoded with cwebp. The facade material varies the view and light per bay. Interior furniture is part of the texture.
- Container labels and foliage textures are generated by the project in Canvas. Bridge expansion joints, drains and handrails are part of the Blender source above.

### Kestrel

Original Vertex mechanical assemblies, authored in Blender from `tools/forge-kestrel.py`. No external models or textures. From the repository root with Blender 4.0.2, regenerate both assets and rebuild the game.

```sh
blender -b --factory-startup -t 4 -P tools/forge-kestrel.py
blender -b --factory-startup -t 4 -P tools/forge-kestrel.py -- --lite
npm run build
```

The Lite export omits bevels while keeping the same socket coordinates and animation hierarchy. The flight renderer uses the existing panel finish for both variants.

### Skybreak fleet

Original Vertex creatures authored in Blender 4.0.2 using smooth parametric sweeps, vertex pigmentation and a local WebGPU skin shader. Manta, Reaper, Wasp, Sentinel and Eclipse share articulation points for their wings, carapace, feeding appendages and tails. The game loads the reduced surfaces for distance or Lite and the full surfaces for close range on standard devices. No external assets were added.

```sh
blender -b --factory-startup -t 4 -P tools/forge-fleet.py
blender -b --factory-startup -t 4 -P tools/forge-fleet.py -- --lite
npm run build
node tools/fleet-review.cjs balanced
node tools/fleet-review.cjs lite
```

The review script loads the built game, switches aircraft with touch input and saves five PNGs per quality setting in /tmp.

### Bay ambience

`bay.pcm` and `bay.json` are original effects generated for Vertex with OpenAI Sound, edited to mono signed 16-bit little-endian PCM at 24 kHz. The index records offsets and lengths in samples. The wash uses a 300 ms equal-power loop crossfade. The harbor call has a 50 ms attack and 600 ms fade. Both ship inside the same package as the combat bank. The engine, Overdrive harmonics, reflections and Doppler modulation are generated locally in turbine.js.

## Whiteout

- `whiteout.glb` — original Blender geometry for Vertex. Run `blender -b -t 4 -P tools/whiteout.py` from the repository root to rebuild the polar crane, glazing, module frames, pier fenders, reflector truss, radome, bearing and four glacier meshes. The deck, antenna panels, service buildings and utility runs use the project's architectural materials.
- `docs/whiteout/concept.png` — original image generated with OpenAI for art direction. The game renders the 3D scene independently of the reference.

## Ember Caldera and ATLAS

- Original Vertex industrial assemblies in `redline.glb`, generated from `tools/redline.py` with Blender. The Redline reference in `docs/redline/concept.png` was generated for Vertex with OpenAI ImageGen.
- `atlas.pcm` contains original English dialogue generated for Vertex with OpenAI Sound, filtered and levelled for radio playback. Signed little-endian 16-bit PCM, 24000 Hz mono, with offsets and lengths in samples in `atlas.json`. The Black Tide supply order uses captions only.

### Aftershock and flight music

The original Meridian Strait reference in `docs/meridian/concept.png` was generated with OpenAI ImageGen for Vertex. The comparison images are Chromium WebGPU captures. The turbines, substations and command crowns are procedural Vertex geometry.

`flight-score.mp3` is an original instrumental score generated for Vertex with OpenAI Sound. The game embeds a 32 kHz stereo MP3 at 112 kb/s. The exploration, encounter and boss sections start at 0, 28 and 56 seconds. The ending starts at 84 seconds. The player decodes once at 24 kHz in Balanced or 16 kHz in Lite, blends loop seams and lowers the level under ATLAS.
