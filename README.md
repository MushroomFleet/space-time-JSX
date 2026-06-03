# Spacetime Invariance

> An interactive visualization of why ordinary distance and the spacetime interval are the *same idea* — separated by a single minus sign.

![React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white)
![SVG](https://img.shields.io/badge/SVG-animated-ff2e88)
![License](https://img.shields.io/badge/license-MIT-black)

---

## ✦ What is this?

**Spacetime Invariance** is a single React component that puts two pictures side by side and lets you drag a slider to feel the connection between them:

| Ordinary space | Spacetime |
| --- | --- |
| `S² = y² + x²` | `S² = t² − x²` |
| A **rotation** of your axes | A **boost** (change of velocity) |
| Components trade off along a **circle** | Components trade off along a **hyperbola** |

In both worlds the *components* you measure (the green "space" leg and the gold "time/forward" leg) keep changing as you change perspective — but the **invariant** never moves. On the left, every point on the circle is the same distance away. On the right, every point on the hyperbola is the same spacetime interval away.

The entire structural difference between the two is **the sign between the squares**. That one minus sign is the whole substance of special relativity: it's why moving clocks run slow, why fast objects contract, and why the speed of light is the same for everyone.

## ✦ Why it exists

Static textbook diagrams show the formulas `y² + x²` and `t² − x²` next to each other and ask you to trust that they're analogous. That analogy is much easier to *believe* when you can grab a perspective slider and watch the invariant refuse to budge while the components dance around it.

This project is meant as:

- **A teaching aid** for special relativity, Minkowski geometry, and the concept of invariance.
- **A reference implementation** of drawing circles (Euclidean loci) and hyperbolae (Minkowski loci) in plain SVG with no plotting dependencies.
- **A drop-in artifact** you can embed in lecture notes, blog posts, or explainer pages.

## ✦ Features

- 🎚️ **One slider, two worlds.** A single "change of perspective" control acts as a rotation on the left and a boost (rapidity) on the right, making the parallel explicit.
- 🔢 **Live equations.** The readout under each panel recomputes `y² + x²` and `t² − x²` in real time and always resolves to the same constant `S²`.
- 💡 **The light cone.** The yellow 45° lines mark where `t² − x² = 0` — the path light travels and the boundary the hyperbola can never cross.
- 📏 **Adjustable invariant.** A second slider sets the magnitude `S`, fed identically into both panels so the same `S²` appears on both sides.
- ▶️ **Auto-sweep.** Hands-free animation that oscillates the perspective so the geometry breathes.
- 🪶 **Zero plotting libraries.** Pure React + hand-built SVG; the only runtime dependency is React itself.

## ✦ Getting started

```bash
# clone
git clone https://github.com/MushroomFleet/spacetime-invariance.git
cd spacetime-invariance

# install (any React toolchain works — Vite shown here)
npm install

# run
npm run dev
```

### Use the component

```jsx
import SpacetimeInvariance from "./SpacetimeInvariance.jsx";

export default function App() {
  return <SpacetimeInvariance />;
}
```

The component is self-contained: it ships its own styles, fonts, and animation loop, and takes no required props.

## ✦ How to read the picture

- **Gold leg** — the *forward* direction `y` (left) / *time* `t` (right).
- **Green leg** — the *sideways* direction `x` (both panels).
- **Magenta curve** — the invariant locus: the set of all points the same `S` away. Circle on the left, hyperbola on the right.
- **Yellow lines** — light, at 45°, where the interval is exactly zero.
- **Pink dot** — the event/observer you're tracking as you change perspective.

## ✦ A note on the analogy

A rotation is *periodic* — you can spin all the way around. A boost is *not* — you can never reach or cross the light line, no matter how hard you accelerate. So the slider is a **qualitative** stand-in for "changing your frame," not a claim that a given angle equals a specific velocity. That asymmetry between circle and hyperbola is precisely the minus sign making itself felt.

## ✦ Tech

- **React 18** (hooks: `useState`, `useEffect`, `useRef`)
- **SVG** for all geometry (circles via parametric arcs, hyperbolae via `sinh`/`cosh`)
- **CSS** for the neon glow, grain texture, and typography (Newsreader + IBM Plex Mono)

## ✦ Contributing

Issues and pull requests are welcome — extra observers for a direct time-dilation demo, a length-contraction overlay, or accessibility improvements would all be great additions.

---

## 📚 Citation

### Academic Citation

If you use this codebase in your research or project, please cite:

```bibtex
@software{spacetime_invariance,
  title = {Spacetime Invariance: an interactive visualization of Euclidean rotation versus the Minkowski boost},
  author = {Drift Johnson},
  year = {2026},
  url = {https://github.com/MushroomFleet/spacetime-invariance},
  version = {1.0.0}
}
```

### Donate

[![Ko-Fi](https://cdn.ko-fi.com/cdn/kofi3.png?v=3)](https://ko-fi.com/driftjohnson)
