# Vertex

**Continuing development?** Start with [the agent guide](AGENTS.md), [current state and next playtest](docs/HANDOFF.md) and [environment setup](docs/DEVELOPMENT.md). The [long-term production plan](docs/PLAN-AAA.md) describes the target experience.

**WebGPU Balanced** is the default for Skybreak, practice and Breakwater Bay. Open the [game](http://localhost:8080/) on localhost or use HTTPS with a WebGPU-capable browser. Switching between the bay and the city loads the selected environment.

**Balanced WebGPU** · [Start at the towers](http://localhost:8080/?explore=bay&perf=1&quality=balanced&start=towers) or [fly from the bay](http://localhost:8080/?explore=bay&perf=1&quality=balanced). On touch devices Balanced Bay caps the 3D canvas at 2.1 megapixels and holds the HDR target size steady during flight. On desktop the HDR scene starts at native resolution and can step down to 92%, 84% and 76% under sustained load. The HUD stays at native resolution. This profile uses distance detail, mobile shadow updates on touch devices, single-sample rendering, 16 reflection steps, eight contact samples and three bloom taps.

**Tower pass** · Compare [Ultra](http://localhost:8080/?explore=bay&perf=1&quality=ultra&start=towers) and [Native](http://localhost:8080/?explore=bay&perf=1&quality=native&start=towers). Fly straight under the skybridge in Jet at the starting throttle. Both use fixed native resolution. Ultra adds 4× MSAA, 4096² live shadows, full distant meshes, anisotropic filtering, longer reflection searches, contact shading and HDR bloom. Remove `&start=towers` for the usual approach from the water. Use **Save debug** after the pass.

**Skybreak** opens by default. Fight waves of moving enemies in a transforming aircraft. Switch from Jet for speed to Hybrid for level hover or Robot for close combat and landing.

### Campaign

Select any operation directly. Each one opens with a live flyover and an English briefing. **Skip**, Enter, Space or gamepad A cuts to flight. **Voice** plays ATLAS from the game package. The freighter order and Aftershock use captions only. Radio captions remain on with Voice off. **Free flight** opens the selected map without campaign events or enemies.

1. [Black Tide • Breakwater Bay](http://localhost:8080/?explore=bay&launch=1) — Break through the bridge patrol. Follow the amber marker to the moving freighter and two depots. Expect a counterattack. Destroy both shield relays on Vesper, then hit the exposed core.
2. [Whiteout • Kestrel Sound](http://localhost:8080/?explore=bay&sector=ice&launch=1) — Clear the interceptors and take out all three radar dishes. Watch the sweep countdown. Stay at or below 55 m when it reaches zero to avoid reinforcements. Evade every sweep to earn 500 bonus points. Hunt Boreal at the head of the fjord. Dive to 55 m or lower during its seven-second scans to stun it and open its guard. Finish the last transmitters.
3. [Redline • Ember Caldera](http://localhost:8080/?explore=bay&sector=fire&launch=1) — Enter between the steam mains. Destroy each cooling tower directly or rupture its striped, illuminated feed. Break all four feeds to earn 500 points and shut down Cinder’s hangars. Destroy the shields. Expect a close-range surge as soon as the core opens.
4. [Aftershock • Meridian Strait](http://localhost:8080/?explore=bay&sector=storm&launch=1) — Intercept the scouts in the wind farm, sever three substations and destroy both Echoes. The Warden accelerates as soon as the second escort falls. [Compare the live environment with its concept](docs/meridian/index.html).

**Threat** sets incoming damage for a new sortie. Choose Cadet, Standard or Ace. A first mission clear unlocks Iron, which disables kill repairs. Clear three distinct missions for Blitz, which doubles incoming and outgoing combat damage. On a controller, focus Threat with the D-pad and press A to cycle available settings. Checkpoints preserve the original threat. **Music** switches the adaptive instrumental mix on or off independently of **Voice**.

**Rank** reflects flight time and remaining health. Finish with at least 70 health within 3:00 in Black Tide, 3:20 in Whiteout, 3:45 in Redline or 3:30 in Aftershock for S. Rank A requires 35 health and a time within 140% of par. Other full runs earn B. A checkpoint clear earns C. A star marks a full Ace clear.

**Retry checkpoint** appears at the start of the installation strike and the final engagement. It restores the stage, sabotage, elapsed flight time and score with a fresh aircraft and a rebuilt encounter. Returning to the same mission menu on this device also offers the saved checkpoint when browser storage is available. After victory, select the next mission or replay a map. Only uninterrupted runs from the opening count toward the fastest time. Pauses and cinematics are excluded. Skybreak survival remains independent.

**Destruction** persists for the run. Aim at a structure with Focus off, fire directly, throw an enemy at it or line up a Warp pass. Nova damages structures within its blast radius. A fallen support takes adjacent bridge sections with it. Watch your altitude when a landing surface collapses.

**Empty bay** (`?explore=bay&free=1`) keeps weapons and destructible scenery enabled. Check **Free flight** and choose **Black Tide**. Enable **Debug** for the inspection tools. Use **Camera** (B) to leave the aircraft and **Pilot** (B) to resume. Drag to look and use WASD to move, Shift to accelerate, Space to rise and left Ctrl to descend. On touch, drag on the left to move and on the right to look. Both controller sticks work in free camera. **View** (P) cycles twelve viewpoints. After the first six, inspect the quay, cargo stacks, warehouse, roofs, tower gardens and waterfalls up close. **Hide UI** (U) clears the frame. Double tap or press U to restore it.

Use [city diagnostics](http://localhost:8080/?perf=1) or [bay diagnostics](http://localhost:8080/?explore=bay&perf=1). **Late** counts shader modules and pipelines requested after loading. **Save debug** exports up to two minutes of active flight.

| Action | Touch | Xbox / PlayStation | Keyboard |
| --- | --- | --- | --- |
| Choose another form | Tap its name | D-pad left / right | 1 Jet, 2 Hybrid, 3 Robot, G cycles |
| Afterburner in Jet, gun in Hybrid and Robot | Burn / Gun | A / ✕ | F |
| Hold Warp in Jet, aim Nova in Hybrid, release to fire | Warp / Nova | X / □ | H |
| Jam nearby enemies and break missile locks | EMP | Y / △ | V |
| Next target (D-pad down prioritizes an available Grab) | Next | D-pad down | N |
| Land, abort or launch | Land / Abort / Launch | D-pad up | L |
| Grab in airborne Robot within 42 m, release to throw | Grab | D-pad down | J |
| Hold to lock, release to launch in Jet or Hybrid | Missiles | RB / R1 | E |
| Hold Overdrive in airborne Robot, release to chain strikes | Drive | X / □ | H |
| Rush one rival in airborne Robot | Rush | RB / R1 | E |
| Cycle camera distance | Camera icon | View / Create or Share | Z |
| Toggle auto focus | Focus | Right stick click | T |
| Dodge | Dodge | B / ○ | Q |
| Intercept incoming missiles | Anti | LB / L1 | R |

**Camera distance** cycles through Near, Medium (default) and Far. The setting is saved in this browser and applies to all forms. Free camera in Explore stays independent.

**Auto focus** starts on and tracks enemies within 1,200 m in every direction. It keeps tracking behind you and through cover, and finds another enemy if the current one dies or leaves the radius. Tap an enemy directly to concentrate a salvo on it. Missile acquisition still requires a clear view within 220 m.

Release **Missiles** without a lock to fire a single unguided shot at the reticle. Hold **Missiles** to spread up to 10 missiles in Hybrid or 5 in Jet across visible enemies, even during auto focus. Pulsing rings count the missiles assigned to each enemy. Release to fire in sequence. Attack and defense share a rack. It refills in four seconds from empty. Switching forms preserves the charge percentage, including partial reloads. Spending two of five in Jet leaves six of ten when you switch to Hybrid. **Anti** spends one missile per incoming threat, starting with the most urgent. It can use missiles you are still marking for attack. Dodge if you run out or intercept too late.

Listen for the accelerating pulse and watch the directional arc. Amber signals an incoming threat. The tone jumps up and the arc turns red when your form can evade. **DODGE** appears beside the diamonds when the move is available. Additional locks add a higher chirp. Anti silences threats it can intercept.

Each diamond above your aircraft counts down a three-second threat. Tap **Anti** as soon as the dashed amber diamond appears. It reserves an interceptor that fires at launch, one second after lock. The missile accelerates over the next two seconds. Small brackets track it in view. Cyan means covered. Red marks the dodge window for your current form. **Dodge** during that window to break its lock. A successful dodge slows time for one second and briefly zooms in unless reduced motion is enabled. An early roll leaves the lock active. Each threat has its own timer. Hold the stick with one thumb and Missiles with the other. Release Missiles to fire while you continue steering.

| Form | Max speed | Shared rack | Dodge window | Recovery |
| --- | ---: | --- | ---: | ---: |
| Jet | 270 km/h | 5 | 1.5 s | 0.78 s |
| Hybrid | 75 km/h | 10 | 1 s | 1.48 s |
| Robot | 180 km/h | 6 Anti only | 1.4 s | 0.94 s |

Approach in **Jet**, switch to **Hybrid** for a full salvo, then switch back to escape. Hybrid turns more slowly and can hover. Hybrid and Robot both carry a gun. Six hits cost one health point. Robot keeps its faster gun even at close range. Its camera sits closest to the pilot, Hybrid uses a medium view and Jet gets the widest chase view.

**Rush** closes distance in airborne Robot. Hold to mark one visible rival within 110 m, then release to ram it for 3 damage. Rush is free and takes 1.5 seconds to recover. You can use Grab immediately after contact.

**Grab** costs 24% CORE and requires a rival within 42 m. Tap for a downward slam. Hold still for half a second after contact to target a second visible rival within 110 m of the first. Release to throw one into the other. Drag, use either stick or press WASD to override the assist and aim manually. Cover can interrupt the throw. Eclipse can be the second target only.

### Shared CORE

Start with 50% in Skybreak and 100% in Practice. The upper gold bar tracks CORE. Recharge from empty takes 90 seconds of simulation time. Each kill or successful dodge adds two percentage points, up to 100%. Switching forms preserves CORE. The missile rack recharges separately.

| Action | CORE cost | Timing and effect |
| --- | ---: | --- |
| Jet Afterburner | 10% per second | Hold Burn for up to 400 km/h with wider turns. Release to resume cruise. |
| Jet Warp | 100% | Charging and slow motion start on press. Release before 0.5 seconds to cancel for free. With Auto Focus tracking, tap either side of the view, slide across Warp or flick either stick left or right (A/D on keyboard) to cycle targets. Release to dash toward the selected position at 1,200 km/h for 1.5 seconds. Without a tracked Auto Focus target, steer manually. Break locks and sweep a 7.3 m radius around the flight path. The blue-violet wake marks the pass. Each enemy or module can take one hit per pass. Destructible towers caught by the wake collapse. |
| Hybrid Nova | 100% | Hold to preview a 100 m blast around a visible target within 220 m. Red means you are in range of your own blast. Release to launch. Damage falls with distance. |
| Robot Overdrive | 100% | Hold Drive to mark up to eight visible mobile enemies within 240 m. Time slows for the first two seconds. Release to strike each marked enemy once for 24 damage. Cover breaks the route. Releasing without a lock costs nothing. |
| Robot Rush | 0% | Close in and hit one rival. |
| Robot Grab | 24% | Slam, throw manually or hold for an assisted throw. |
| EMP in any form | 75% | Within 120 m, silence enemy weapons and slow enemies to one third speed for five seconds. Incoming missiles caught in the pulse lose their lock. |

## Play

[Play Vertex in your browser](https://pablozaiden.github.io/vertex/)

Choose a campaign operation or **Skybreak** for city combat. Check **Free flight** before choosing a level to fly without enemies. Weapons remain available in every level. The pause menu lets you resume the current mode or switch to a new run.

On first launch, **Lite (auto)** indicates that browser memory or CPU hints triggered a lighter preset. You can override it by toggling Lite. Check **Lite** before choosing a level to reduce graphics memory usage. Lite limits 3D rendering to 520,000 pixels, uses smaller textures and disables dynamic shadows. Bay also uses simpler scenery, sky reflections on water and reduced post-processing. The interface stays at screen resolution. If the device disconnects before the menu opens, use [Start in Lite](https://pablozaiden.github.io/vertex/?quality=lite) or **Retry with lower memory**. Uncheck Lite and choose a level to switch back to Balanced. Graphics changes reload the selected level.

The browser remembers Lite, Free flight, Debug, Gyro, tilt settings, camera distance and flight pitch preferences on this device when local storage is available. Explicit level links can override the saved flight mode.

**Debug** enables diagnostics, log export, camera tools in the bay and manual drill selection. With Debug enabled, pick a mode and confirm with Play, Joystick or Tilt controls. Select Skybreak to see the five practice drills.

Run `npm run build` after installing dependencies to generate `index.html`, `vertex-pack/` and `vertex-gpu.bundle.js`. Run `npm start` and open the local URL printed in the terminal. For motion controls on a phone, use HTTPS and grant motion access when prompted.

Movement controls and Focus are on the left. Form and combat actions are on the right. Slide the left-hand throttle up to accelerate or down to brake. Release it to hold speed. Jet has a minimum of 35 km/h. Hybrid and Robot can brake to zero. On a keyboard, use ↑ and ↓ for 5 km/h steps, Space for full throttle and Left Shift to brake.

On phones and tablets, check **Gyro** before choosing a level to enable tilt steering. Tilt steering pauses while Focus tracks a rival. The left stick still works. Releasing focus uses the current phone position as neutral. Tilt starts immediately using the first phone position as neutral. Tap **Recenter** in flight to reset it. In tilt mode, the left stick stays visible in flight. Hold it to steer without tilting your phone. Release it to hold your new heading and nose angle. Tilt steering resumes from the phone position at release.

In Flight, tap **Land** to descend or **Abort** to pull up. On foot, push forward to walk or run, pull back to reverse and steer left or right to turn. Looking around and Focus leave your heading alone. Tap **Launch** to hover or raise the throttle while running to fly out of your stride. Tap **Repeat drill** to reset.

Tap the speed readout to brake. In Hybrid and Robot, hover works like walking in the air. Push up to advance, pull back to reverse and steer left or right to turn. Altitude stays level. Return the stick to neutral to stop. Use the throttle to fly again.

By default in powered flight, pull the touch stick down to climb and push up to dive in all three forms. Release to hold your heading and pitch. Dragging the camera keeps its normal axes. Small movements give finer control. On a gamepad, by default, pull the left stick down to climb and push up to dive. On a keyboard, S climbs and W dives in flight. In the start or pause menu, uncheck **Invert Y-axis** to push up to climb. The setting is shared by touch, gamepad and keyboard and saved on this device. With a gamepad, push up to move forward. On foot, the stick and W/S move forward and back. Tilt uses **Invert pitch** under **Tilt settings** in the menu.

Drag to look around while flying with the left stick or tilt. Drag up to look up. Camera controls keep their normal axes regardless of flight preferences. The camera stays on a focused enemy until you release focus. Tap an enemy to lock on.

## Controller

Open **Controller** from the title or pause screen to see the live Xbox or PlayStation layout. Press a button on a standard browser gamepad to activate it. Moving a stick or pressing a button hides the touch controls. Touch the screen or disconnect to bring them back.

- Use the D-pad to move through menus and A / ✕ to select. Menu / Options starts, pauses or resumes play.
- The left stick steers in flight, in hover and on foot. The right stick controls the camera. Push it up to look up. Pull the left stick down to climb by default. In flight, releasing the right stick holds your view. Releasing the left stick holds your course. Click the left stick to reverse, the right stick to focus. Use D-pad down to select the next target. Left and right switch forms in the order Jet → Hybrid → Robot → Jet.
- Hold RT / R2 to accelerate or LT / L2 to brake. Release to keep your speed. LB / L1 deploys Anti. D-pad up toggles landing and launch.

## Practice

All five drills support Jet, Hybrid and Robot. Tap one of the two other forms to switch directly. The button at the top restarts the current drill.

- [Airframe inspection](?inspect=1) opens the playable model. Drag to orbit, select a form or scrub the transformation, and use Zoom to inspect the joints.
- [Fleet inspection](?inspect=fleet) lets you rotate and zoom in on Manta, Reaper, Wasp, Sentinel and Eclipse. Toggle Attack to compare their idle and launch poses. Try Defense for live incoming missiles.
- [Flight](https://pablozaiden.github.io/vertex/?practice=flight) starts in Jet with no enemies. Try a high-speed pass, transform into Hybrid to hover, then land in Robot.
- [Combat](https://pablozaiden.github.io/vertex/?practice=combat) starts in Hybrid with three moving targets that do not shoot back. Choose Robot, tap Rush, then hold Grab until the second target appears and release.
- [Defense](https://pablozaiden.github.io/vertex/?practice=defense) starts in Hybrid. Nearby attackers take turns firing volleys of one, two and three missiles. Stay within range, watch the diamonds and practice Anti and Dodge.
- **Squad** starts in Hybrid against Reaper, Wasp, Sentinel, Manta and Eclipse together. Watch for a split, pincer and cover. Take out Eclipse for a 3.6-second regroup window. Losing another wingmate disrupts the formation for 1.8 seconds.
- **[Vesper](http://localhost:8080/?practice=capital)** takes you straight to the carrier encounter that appears every fourth wave in Skybreak. Break both cyan shield relays to expose the core. Knock out the drives to stop the carrier, the bays to stop launches or the turrets to silence their attacks. Switch to Robot above the marked deck and tap Land to ride it. Launch before the reactor fails or the game will lift you off.

### Vesper attack windows

1. **Shields.** Use Hybrid Nova from range against a cluster of modules. Each loss permanently weakens the carrier for this fight.
2. **Last shield.** Lance tracks you, then holds its line for the last 0.72 seconds. Cross the beam in Jet before discharge or put solid cover between you and the emitter.
3. **Core.** The ship accelerates if it still has propulsion. Below half health, the core sends out Surge at close range. Dodge as the expanding front reaches you. At long range watch for Lance.

An airborne Robot can Rush a relay or the exposed core for 10 damage without spending Core. Hit the active emitter during windup to cancel the attack and buy four seconds. EMP can also disable it. The carrier's health bar combines both relays and the reactor.

## Reading the enemy

Reaper swings its curved shoulder blades outward and cuts across your path. Wasp beats its wings and climbs away after firing. Sentinel spreads its teal panels, holds position and then backs off. Manta banks across your flight path. Eclipse tilts its ring during the windup and accelerates at half health.

Watch which side takes the hit. A wing strike rolls the craft, tears away the cover and exposes a smoking joint. A damaged thruster sputters and pulls the craft off course. Guided missiles still aim at the body, but the wing can take the hit on the way in. Falling wrecks cannot hurt you.

In [Squad](http://localhost:8080/?practice=squad), break sight with every fighter to force a search. They share sightings and investigate gunfire. Reaper and Manta lead your flight path, Wasp screens a wounded ally and a second attacker favors the opposite side. Use the pause after a pair of attacks to close in. Blowing away a piece of cover also opens the route to your pursuers.

In Robot form, line up a rival with a wall before releasing Rush. A collision damages the structure and leaves the rival open to a follow-up. In Skybreak, sustained cannon fire can also bring down a tower.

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

[Whiteout art review](docs/whiteout/index.html) compares the concept with six WebGPU captures, including close views of the array and service deck.
