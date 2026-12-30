# Boreal Drift — 3D Winter Night Rally & Drift Simulator

A static, zero-build **3D winter night rally and drift simulator** built with Three.js and Web Audio, designed to run straight off GitHub Pages with desktop keyboard and mobile touch controls.

## Features
- **5 Original Classic Rally Cars**: *Valkyrie 30*, *Kestrel 34*, *Tundra 46*, *Nordic V8*, and *Boreal RS* — each with distinct proportions, colorways, grip/drift balance, torque curve, and engine pitch.
- **2 Game Modes**:
  - **Sprint Stages**: *Pine Valley* (2.2 km), *Black Ice Ridge* (2.6 km), and *Aurora Pass* (3.0 km) with Silver/Gold medal times saved in `localStorage`.
  - **Endless Rally**: Infinite streaming spline road with escalating corner tightness and combo drift scoring.
- **3 Camera Views (`C`)**: Chase, Hood, and **3D Cockpit** with rotating steering wheel and glowing amber dash.
- **Night Atmosphere**: Dynamic dual headlights + toggleable rally roof light bar (`L`), volumetric light cones, shimmering aurora borealis sky, snow-dusted pine forest, reflective corner chevrons, falling snow particles, and rear-wheel snow spray.
- **Procedural Web Audio**: RPM-mapped engine synth, filtered snow/ice tire slide hiss, collision thuds, and countdown/finish chimes.
- **Pace Notes**: Live corner direction & grade indicator (`1`–`5`) scanning upcoming road curvature.

## Controls
| Key | Action |
|---|---|
| `W` / `A` / `S` / `D` or Arrows | Drive & Steer |
| `Space` | Handbrake (kick out the tail) |
| `C` | Cycle Camera (Chase / Hood / Cockpit) |
| `L` | Toggle Rally Roof Light Bar |
| `R` | Reset to Road Center |
| `M` | Mute / Unmute Audio |
| `Esc` | Pause |

On touch devices, on-screen controls appear automatically.

## Running Locally
Open `index.html` directly in any modern browser, or serve it with:
```bash
python3 -m http.server 8000
```
No bundler or build step required.
