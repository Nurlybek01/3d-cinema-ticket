# Project: 3D Cinema Seat View Booking MVP

## Tech Stack & Rules
- Framework: React 19 + Vite (JavaScript ONLY, no TypeScript).
- Styling: Tailwind CSS v4 (`@import "tailwindcss";` in `src/index.css`).
- 3D Engine: Three.js + `@react-three/fiber` + `@react-three/drei`.
- Animations: GSAP.
- Architecture: Keep 3D components inside `src/components/3d/`, UI overlays inside `src/components/ui/`, and hall geometry math inside `src/data/`.

## Hall Proportions (10 rows, ~258 seats, in meters)
- Screen at `z = 0`: curved cylinder segment, width `14.5m`, height `6.1m`, bottom edge at `y = 1.5m`, curve depth `0.7m`.
- Row 1 distance from screen: `z = 7.0m`.
- Row step (amplitude): `+0.30m` height per row starting from Row 2.
- Rows 1–4: 26 standard seats each (`width: 0.58m`, `row pitch: 1.10m`).
- Cross-aisle between Row 4 & 5: `1.50m` gap + `0.85m` tall safety barrier in front of Row 5.
- Row 5 (VIP): 17 wide seats (`width: 0.88m`, `row pitch: 1.50m`).
- Rows 6–9: 26 standard seats each (`width: 0.58m`, `row pitch: 1.10m`).
- Row 10: 30 standard seats (`width: 0.58m`).