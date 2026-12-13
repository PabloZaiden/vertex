# Vertex

Explore six districts in Free Roam, complete the Campaign or fight waves in Survival. Tap the radar for the map and hangar. Tap the gold objective to navigate. At zero throttle, strafe in hover or land on rooftops and streets. Campaign and Free Roam share upgrades saved in this browser.

## Play

[Play Vertex in your browser](https://pablozaiden.github.io/vertice/)

The standalone `index.html` includes the game and its textures. To serve it locally, run `python3 -m http.server 8080` and open http://localhost:8080. For motion controls on a phone, use HTTPS and grant motion access when prompted.

Slide the right-hand throttle up to accelerate or down to brake. Release it to hold any speed from 0 to 270 km/h. On a keyboard, use ↑ and ↓ to adjust speed in 5 km/h steps, Space for full throttle, and Left Shift to hover.

Tap the speed readout to brake into hover. At zero throttle, use the stick for translation even in tilt mode. Move a little for precision or push to the edge to run. Aim upward or downward as you move forward in hover to adjust altitude. Land from height for a shockwave. Jump on foot or walk off a ledge to hover.

Fire twice with a target locked to arm the shoulder pods. The next shot splits across up to three visible targets. A perfect dodge immediately arms the pods. Move clear of painted blast zones and evade a Hound when it crouches to pounce.

Drag to steer and aim. Tap an enemy to lock on. Hold Punch to chain attacks. Dodge just before impact to open a counterattack window. Land hits to charge Nova.

## Combat routes

- Land two missiles on the same fighter in quick succession (four against a commander). Tap **Rush** while its guard is open to cross up to 91 m and land a heavier strike. Breaking guard also interrupts an escort raid.
- Hold **Punch** to follow a straight punch with a hook and a spinning kick. After a melee kill in hover, tap **Chain** within 1.55 seconds to continue against the next visible target within 82 m. **Slam** grabs a nearby airborne opponent and drives it toward the street.
- Tap **Return** in the last 0.65 seconds of a homing warning to redirect the attack. Area blasts still require movement. Against a commander, interrupt the pulse during its windup, find cover or dodge as the expanding front reaches you.
- In escort missions, follow the orange line and stop the raider before the countdown expires. Three breaches restart the current objective. The convoy comes under attack again along the route. Couriers have a 20-second escape window once intercepted.
- In Free Roam, use the radar map to pick a district marked **Patrol** and tap **Intercept**. Clearing both fighters pays 35 XP and 55 credits. Break away at full speed to lose pursuit. Starting a contract clears roaming enemies.

## Development

Every push to `main` runs the Pages workflow. It builds the standalone game from source and publishes only `index.html`.

Install Node.js and npm, then run `npm ci` and `npm run build` to rebuild `index.html` from `shell.html`, `game.js`, and the game modules.

- `npm test` runs controls, fullscreen, combat and campaign tests in Chromium on Linux.
- `node bench.cjs index.html /tmp/vertice.png --turbo` measures rendering time and checks that the first acceleration uses preloaded graphics resources.

See [texture credits](assets/README.md) and [design direction](DESIGN.md).

## Rendering

The city uses instanced facade bays, separate street-level materials and a height field that updates as structures collapse. A local shadow camera follows the pilot. Wet road reflections use the current frame and depth buffer, so objects outside the camera view cannot appear in them. The harbor samples the sky environment and animated surface normals. The armor plates are built from cross-sections in `carapace.js` and merged by joint and finish before play.
