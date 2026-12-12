# Vértice

A third-person flight and combat game for WebGL 2 browsers. Survive waves of enemies over North Bay using touch or tilt controls.

## Play

The standalone `index.html` includes the game and its textures. To serve it locally, run `python3 -m http.server 8080` and open http://localhost:8080. For motion controls on a phone, use HTTPS and grant motion access when prompted.

Slide the right-hand throttle up to accelerate or down to brake. Release it to hold any speed from 0 to 270 km/h. On a keyboard, use ↑ and ↓ to adjust speed in 5 km/h steps, Space for full throttle, and Left Shift to hover.

Drag to steer and aim. Tap an enemy to lock on. Hold Punch to chain attacks. Dodge just before impact to open a counterattack window. Land hits to charge Nova.

## Development

Install Node.js and npm, then run `npm ci` and `npm run build` to rebuild `index.html` from `shell.html`, `game.js`, and the game modules.

- `npm test` runs controls, fullscreen, and combat tests in Chromium on Linux.
- `node bench.cjs index.html /tmp/vertice.png --turbo` measures rendering time and checks that the first acceleration uses preloaded graphics resources.

See [texture credits](assets/README.md) and [design direction](DESIGN.md).
