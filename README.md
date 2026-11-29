# Last Drinks

Journey planner to use with mates when planning a Brisbane pub crawl. Live at
<https://samlianos.github.io/pub-crawl-planner/>.

## Running it

```bash
npm install
npm run dev       # local dev server with hot reload
npm test          # unit tests
npm run build     # production build into dist/
npm run preview   # serve the production build locally
```

Pushes to `main` are tested, built and published to GitHub Pages by
`.github/workflows/deploy.yml`. Pages must be set to deploy from **GitHub Actions**
(Settings > Pages > Build and deployment > Source).

## How the code is organised

```
index.html            page markup only
src/main.js           entry point: styles, wiring, boot
src/config.js         external services and constants in one place
src/data/             bundled venue data (OpenStreetMap) and mini game content
src/lib/              pure helpers: formatting, distance, DOM shortcuts
src/core/             app logic with no UI: state, storage, schedule, share links, games
src/services/         network calls: walking routes (OSRM), place lookup (Nominatim)
src/map/              the Leaflet map and what is drawn on it
src/app/actions.js    every change to a crawl goes through here
src/ui/render/        functions that draw each part of the screen
src/ui/controls/      event handlers for each part of the screen
tests/                Vitest unit tests, including old share link compatibility
```

## Compatibility promises

- Saved crawls live in `localStorage` under `lastdrinks.v3`. Changing that key would lose
  everyone's crawls.
- Share links (`#c1=` / `#c2=`) carry the whole crawl. Links already sent must keep opening;
  `tests/fixtures/legacy-link.json` holds one made by the original single-file version.

## Data and attribution

Venue data © OpenStreetMap contributors, ODbL. Basemap © CARTO. Walking routes by OSRM / FOSSGIS.
