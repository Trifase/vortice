# Vortice

Interactive 3D ceiling fan sandbox simulator built with React, Three.js (`@react-three/fiber`), and Web Audio API. Designed as a zero-objective, touch-first sensory toy for kids on tablets, smartphones, and desktop browsers.

## Features

- **Customizable 3D Ceiling Fan**:
  - Power toggle, 5 speed levels with realistic spin-up/coast-down inertia, subtle high-speed wobble, and Summer/Winter rotation reversal.
  - 2 to 6 blades, 5 custom 3D blade profiles (*Classic*, *Modern*, *Leaf*, *Propeller*, *Paddle*), and 10 colors including **Rainbow** mode.
  - Telescoping downrod height adjustment and 4 motor finishes (*Warm Brass*, *Brushed Steel*, *Matte White*, *Matte Black*).
  - Integrated frosted LED light kit with brightness slider, 10 colors, and smooth **RGB Rainbow** cycle illuminating the room.
  - Two interactive 3D beaded pull chains (fan speed & light toggle) with spring bounce physics.
- **Cozy 3D Bedroom**:
  - Day/Night mode with animated clouds/sun and starry moonlit window.
  - Visible swirling wind airflow particles and wind-reactive hanging pennant garland & mobile.
  - One-tap camera presets (Room, Underneath looking up, Close-up) plus full touch orbit & pinch-zoom.
- **Procedural Web Audio**:
  - Synthesized motor hum, rhythmic blade-pass air whoosh, and mechanical pull-chain clicks with zero external audio assets.

## Development

```bash
npm install
npm run dev -- --host
```

## Docker Deployment

```bash
docker compose up -d --build
```

Exposed on port `8066` (`8066:80`).
