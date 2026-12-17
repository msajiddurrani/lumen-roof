# Lumen Roof

Architectural real estate platform showcasing solar-integrated residences across Northern California, Central Coast, Arizona, and the Hudson Valley.

## Development

```bash
npm install
npm run dev
```

## Build & Verify

```bash
npm run lint
npm test
npm run build
```

## Optional Map Configuration

Copy `.env.example` to `.env.local` and set `VITE_GOOGLE_MAPS_API_KEY` to enable interactive Google Maps tiles in the regional footprint view. Without a key, the interactive regional directory is displayed automatically.
