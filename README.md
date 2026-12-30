# Rathinam 3D Smart Campus

**Explore. Navigate. Discover.**

An interactive 3D campus navigation and exploration web application built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Three.js**.

## Key Features

- **Interactive 3D Campus (18 mapped locations)** modeled procedurally from the provided campus reference layout:
  - Campus Main Entrance (NH 948 / Madukkarai Road)
  - Rathinam College, Rathinam Global University, School of Law, Rathinam International Public School
  - Rathinam Tech Park & AIC RAISE Business Incubator
  - Rathinam College of Physiotherapy & Annai Meenakshi College of Nursing
  - Rathinam Grand Hall, Bus Parking, Campus Parking
  - Sports Ground, Sports Turf, Innovation & Labs Block
  - Liora Girls Hostels, Central Library & Cafeteria (Demo), Central Plaza Circle
  - Diagonal railway corridor with dual steel rails, instanced wooden sleepers, gravel ballast, and trees (**no pedestrian routes cross the tracks**)
- **2D / 3D Mode Toggle** with smooth top-down transitions, zoom/rotate controls, live compass rose, label visibility toggle, fullscreen mode, and PNG screenshot export
- **Dijkstra Route Planner** with searchable Start/Destination pickers, swap/reverse/recenter/clear controls, animated route tube, and approximate distance/walking time estimates
- **Virtual Walk Mode** (spline glide along an active route with Start, Pause, Resume, and Exit) plus free **WASD Walking Mode**
- **Explore Panel & Map Legend** with featured landmarks and live computed dataset counts
- **Favorites & Recent Locations** saved locally in `localStorage`, plus shareable `?loc=<id>` URLs
- **Bilingual UI & Voice Narration** (`English` / `தமிழ்`) via the Web Speech API
- **Day / Night Lighting** toggle with emissive windows and streetlamps
- **Custom `.GLB` / `.GLTF` Model Support** to swap placeholder buildings locally
- **Responsive Design** with desktop side panels, mobile slide-out directory, and mobile bottom-sheet details

## Editing Campus Data

- **Buildings & landmarks**: Edit `src/data/campusLocations.ts`
- **Walkway graph & routes**: Edit `src/data/campusRoutes.ts`
- **Guided tour stops**: Edit `src/data/tourStops.ts`

## Disclaimer (Illustrative Model)

All building footprints, heights, coordinates, road placements, walking distances, estimated times, and preview renders are **illustrative demonstration data** inspired by campus reference views — they are not surveyed GPS coordinates, verified institutional records, or official schedules.

## Development & Build

```bash
npm install
npm run dev
npm run build
```

For deployment on **Vercel** or **Netlify**, use `npm run build` as the build command and `dist` as the output directory.
