# 🎆 Canvas Fireworks

An interactive fireworks simulation built entirely with HTML Canvas and vanilla JavaScript. Click anywhere to launch rockets, or use the controls for automated bursts.

**No frameworks, no dependencies — just a canvas and a particle engine.**

---

## ✨ Features

- 🚀 **Click to launch** — click anywhere on the canvas to fire a rocket to that spot
- 🎨 **10 colour palettes** — each explosion picks a random vibrant palette
- 💥 **4 explosion types** — ring, willow, double ring, and crackle bursts
- 🪄 **Auto-launch mode** — fireworks launch automatically every ~2 seconds
- 🌃 **Night sky backdrop** — stars, distant city silhouette with lit windows
- 📊 **Particle counter** — see how many particles are active

## 🖱️ Controls

| Action | Description |
|--------|-------------|
| Click canvas | Launch a firework at that position |
| 🎆 Launch button | Fire a single rocket at a random position |
| 💥 Burst button | Fire 5 rockets in quick succession |

## 🛠️ Installation

```bash
# Clone the repository
git clone https://github.com/DevCode01/canvas-fireworks.git

# Open in your browser
cd canvas-fireworks
open index.html
```

Or serve locally with any HTTP server:

```bash
# Python 3
python3 -m http.server 8080
# Then visit http://localhost:8080
```

## 📁 Project Structure

```
canvas-fireworks/
├── index.html            # Entry point
├── src/
│   ├── fireworks.js      # Particle engine (Canvas-based)
│   └── styles.css        # UI styles
└── README.md
```

## 🧠 How It Works

The engine simulates three layers of physics:

1. **Rockets** — rise from below the screen with slight wind drift and gravity, leaving a spark trail
2. **Explosions** — when a rocket reaches its peak, it bursts into 80–160 particles with randomised velocity, colour, and lifespan
3. **Particles** — subject to gravity and drag, each particle leaves a fading trail and emits a radial glow

Particle life is tracked per-particle, so older particles fade out naturally. The glow effect uses radial gradients for a soft, realistic bloom.

## 🔧 Customisation

You can tweak the constants at the top of `src/fireworks.js`:

| Constant | Default | Effect |
|----------|---------|--------|
| `ROCKET_SPEED` | 6 | Launch speed of rockets |
| `PARTICLE_COUNT_MIN` | 80 | Minimum particles per explosion |
| `PARTICLE_COUNT_MAX` | 160 | Maximum particles per explosion |
| `PARTICLE_LIFE` | 100 | Base lifespan of particles (frames) |
| `AUTO_LAUNCH_INTERVAL` | 2200 | Milliseconds between auto-launches |
| `GRAVITY` | 0.05 | Downward acceleration per frame |

## 📜 License

MIT
