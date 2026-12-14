# Vertex

**Continuing development?** Start with [the agent guide](AGENTS.md), [current state and next playtest](docs/HANDOFF.md) and [environment setup](docs/DEVELOPMENT.md). The [long-term production plan](docs/PLAN-AAA.md) describes the target experience.

**Skybreak** opens by default. Fight waves of moving enemies in a transforming aircraft. Switch from Jet for speed to Hybrid for camera-relative hover or Robot for close combat and landing.

| Action | Touch | Xbox / PlayStation | Keyboard |
| --- | --- | --- | --- |
| Cycle forms | Form | Y / △ or D-pad down | G |
| Gun in Hybrid and Robot, melee in Robot within 38 m | Gun / Punch | RB / R1 | F |
| Grab in airborne Robot within 42 m, release to throw | Grab | A / ✕ | H |
| Hold to lock, release to launch | Missiles | X / □ | E |
| Toggle auto focus | Focus | Right stick click | T |
| Dodge | Dodge | B / ○ | Q |
| Divert incoming missiles | Flares | D-pad up | R |

**Auto focus** tracks a visible enemy and searches again after losing it. While tracking, the touch stick reverses vertical input. Camera drag keeps its normal direction. Tap an enemy directly to concentrate a salvo on it.

Hold **Missiles** to spread up to 20 missiles in under three seconds across visible enemies, even during auto focus. Pulsing rings count the missiles assigned to each enemy. Release to fire in sequence. One missile reloads per second. Eight flare charges regenerate one at a time every 1.25 seconds. Each charge sends a flare after every unclaimed incoming missile. Flares need time to reach the target. Use Dodge if a warning flashes red.

Small diamonds above your aircraft show incoming locks. Amber means an enemy is locking on, red means a missile is airborne, and cyan means a flare is on its way. The diamond disappears when the threat is gone. Hold the stick with one thumb and Missiles with the other. Release Missiles to fire while you continue steering.

- **Jet** reaches 270 km/h, marks targets fastest and can outrun pursuit above three-quarter throttle. Use missiles for passing attacks.
- **Hybrid** reaches 160 km/h, strafes at up to 14 m/s and recovers from dodges fastest. Keep firing the gun even at close range.
- **Robot** reaches 90 km/h. Its faster gun switches to punches at close range. Hold to chain hits. While airborne, hold Grab and aim with a drag, either stick or WASD. Release to throw.

## Play

[Play Vertex in your browser](https://pablozaiden.github.io/vertex/)

In the main or pause menu, choose **Full Game** for Skybreak, Free Roam, Survival or Legacy (the previous campaign), or **Practice** for Movement, Target Focus or Air Grab. Pick a mode, then start with Tilt controls, Joystick or Play on a gamepad. Switching modes ends the current run and keeps saved campaign checkpoints. Each section remembers your last choice until you reload.

The standalone `index.html` includes the game and its textures. After installing dependencies, run `npm start` and open the local URL printed in the terminal. For motion controls on a phone, use HTTPS and grant motion access when prompted.

Movement controls and Focus are on the left. Form and combat actions are on the right. Slide the left-hand throttle up to accelerate or down to brake. Release it to hold any speed from 0 to 270 km/h. On a keyboard, use ↑ and ↓ to adjust speed in 5 km/h steps, Space for full throttle, and Left Shift to hover.

In tilt mode, the left stick stays visible in flight. Hold it to steer without tilting your phone. Release it to resume tilt steering.

Try the [movement drill](http://localhost:8080/?practice=movement) or append `?practice=movement` to the game URL. You start above an avenue without enemies. Tap **Land** to descend or **Abort** to pull up. On foot, push forward to walk or run, pull back to reverse and steer left or right to turn. Looking around and Focus leave your heading alone. Tap **Launch** to hover or raise the throttle while running to fly out of your stride. Tap **Repeat drill** to reset.

Tap the speed readout to brake into hover. In hover, push forward to move where you look, including up or down. Pull back to reverse and move sideways relative to the camera. Stick travel controls hover speed up to 7 m/s (14 m/s in Hybrid). Return the stick or calibrated phone to neutral to stop. Use the throttle to leave hover and steer into a climb or dive. Land from height for a shockwave. Jump on foot or walk off a ledge to hover.

**Outside Skybreak**, fire twice with a target locked to arm the shoulder pods. The next shot splits across up to three visible targets. A perfect dodge immediately arms the pods. Move clear of painted blast zones and evade a Hound when it crouches to pounce.

Outside Skybreak auto focus, push the touch stick up to climb and down to dive. Small movements give finer control. On a gamepad, by default, pull the left stick down to climb and push up to dive. On a keyboard, S climbs and W dives in flight. Under **Pad & keys · Pull to climb**, toggle **Focus** and **Free flight** separately in the start or pause menu. The browser remembers both settings. In hover, push up to move forward and pull down to back up. On foot, the stick and W/S move forward and back. Tilt uses **Invert pitch** in calibration.

Drag to look around while flying with the left stick or tilt. Drag up to look up. Camera controls keep their normal axes regardless of flight preferences. The camera stays on a focused enemy until you release focus. Tap an enemy to lock on. Outside Skybreak, hold Punch to chain attacks. Dodge just before impact to open a counterattack window. Land hits to charge Nova.

## Controller

Open **Controller** from the title or pause screen to see the live Xbox or PlayStation layout. Press a button on a standard browser gamepad to activate it. Moving a stick or pressing a button hides the touch controls. Touch the screen or disconnect to bring them back.

- Use the D-pad to move through menus and A / ✕ to select. Menu / Options starts, pauses or resumes play. View / Create opens the map outside practice. Use the right stick to scroll the map and pilot handbook.
- The left stick steers in flight, in hover and on foot. The right stick controls the camera. Push it up to look up. Pull the left stick down to climb by default. In flight, releasing the right stick holds your view. Releasing the left stick holds your course. Click the left stick to reverse, the right stick to focus. Switch targets with D-pad left and right.
- Hold RT / R2 to accelerate or LT / L2 to brake. Release to keep your speed. A / ✕ jumps on foot or navigates to your objective in the air. LB / L1 lands or launches.
- Outside Skybreak, B / ○ dodges and RB / R1 fires missiles. X / □ punches or returns a missile. Hold Y / △ to grab, aim with either stick and release to throw. D-pad up activates Nova and down scans.

## Legacy combat routes

- Land two missiles on the same fighter in quick succession (four against a commander). Tap **Rush** while its guard is open to cross up to 91 m and land a heavier strike. Breaking guard also interrupts an escort raid.
- Hold **Punch** to follow a straight punch with a hook and a spinning kick. After a melee kill in hover, tap **Chain** within 1.55 seconds to continue against the next visible target within 82 m. **Grab** captures a nearby airborne opponent. Tap for a quick slam or drag to direct a throw.
- Tap **Return** in the last 0.65 seconds of a homing warning to redirect the attack. Area blasts still require movement. Against a commander, interrupt the pulse during its windup, find cover or dodge as the expanding front reaches you.
- In escort missions, follow the orange line and stop the raider before the countdown expires. Three breaches restart the current objective. The convoy comes under attack again along the route. Couriers have a 20-second escape window once intercepted.
- In Free Roam, use the radar map to pick a district marked **Patrol** and tap **Intercept**. Clearing both fighters pays 35 XP and 55 credits. Break away at full speed to lose pursuit. Starting a contract clears roaming enemies.

## Focus drill

Open [the three-target drill](http://localhost:8080/?practice=focus) or append `?practice=focus` to the game URL. Press **Focus**, **T** or **R3** on a standard gamepad. Tap a specific enemy to switch. Tap **Free**, tap the same enemy again or toggle with T or R3 to release the camera. Focus tracks the enemy with the camera. The cyan radar arrow shows where your suit points. Steering, accelerating, dodging and turning 180° keep the camera on your target. Releasing focus returns the camera behind you without changing course. The camera holds through brief obstructions, then switches to another clear target after 1.1 seconds out of sight, on a kill or beyond 245 m. If none is available, it returns to free look. The practice targets move without attacking and do not award campaign progress.

## Air grab drill

Open [the local drill](http://localhost:8080/?practice=grip) with the local server running, or append `?practice=grip` to this build’s URL. Choose touch or motion controls. A single Reaper moves above the avenue without firing. Tap the top objective to repeat. The drill does not award progression or change your campaign checkpoint.

- Get within 42 m in flight or hover. Tap **Grab** for a downward slam. Hold the button and drag that same finger left or right to turn, up or down to change the arc. On a keyboard hold **G**, steer with **WASD** and release **G**.
- Incoming speed gives you more starting power. The cyan bar fills as you hold. Release to commit the throw or tap **Dodge** to disengage before release. The amber timer limits the hold to 3.2 seconds. Pausing cancels the grip.
- The marked point predicts the first surface or enemy along the arc. Moving enemies can get out of the way. A direct collision hits both units. You regain flight control as soon as you throw.

Run `node grapple.test.cjs` for the simulated touch and keyboard sequence, including hand placement, impact prediction, cancellation and screenshots at two landscape sizes.

## Development

Use Node.js 24 and npm. From a fresh checkout run the following commands.

```sh
npm ci
npm run build
npm start
```

Reload after rebuilding. Run `npm test` on Linux to check the current sources and the compiled HTML. See the [development guide](docs/DEVELOPMENT.md) for individual tests, mobile access, optional audio tools and release verification. Every push to `main` builds the game and publishes only `index.html` to GitHub Pages.

See [asset credits](assets/README.md) and [design direction](DESIGN.md).

## Rendering

The city uses instanced facade bays, separate street-level materials and a height field that updates as structures collapse. A local shadow camera follows the pilot. Wet road reflections use the current frame and depth buffer, so objects outside the camera view cannot appear in them. The harbor samples the sky environment and animated surface normals. The armor plates are built from cross-sections in `carapace.js` and merged by joint and finish before play.
