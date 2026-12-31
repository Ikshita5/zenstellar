# Zenstellar — Cosmic Explorer

An initial working frontend foundation for the Zenstellar vision discussed:
- Cinematic deep-space landing page with an interactive 3D solar-system scene.
- Clickable planets, zoom/orbit controls and planet information.
- Cosmic Viewpoint light-travel-time estimator.
- Live orbital-element retrieval for the CelesTrak `stations` group.
- Black-hole educational section.
- Rotating Cosmic Wonder facts.
- Cosmic Cinema and Soundscapes concept section.

## Run locally

Requires Node.js 18+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

To create the production build:

```bash
npm run build
```

The built static site is written to `dist/`.

## Scientific and implementation notes

This is a first functional foundation, not a precision astronomical simulator.

- The 3D solar-system display is deliberately **not to scale**. Planet sizes and orbital radii are compressed for legibility.
- The Cosmic Viewpoint calculator currently uses a simplified circular, coplanar orbit approximation. It is useful for illustrating light delay, not for precise ephemerides. Replace it with date-specific 3D planetary positions from a trusted ephemeris service before presenting exact values.
- Planet-to-Earth distances vary over time. The dossier currently shows distance from the Sun and the viewpoint panel calculates an approximate observer-target separation.
- Moon counts are stored as editable snapshot data and should be verified and date-stamped against a current authoritative source before release.
- CelesTrak retrieval is attempted from the browser. Network/CORS availability can vary. The current UI retrieves a station-group list of orbital elements; it does **not** yet calculate/render live satellite positions, ground tracks, or local pass predictions.
- A real satellite tracker should use fresh TLE/GP data with `satellite.js`, calculate ECI/ECEF positions and observer-relative azimuth/elevation, and display the epoch/source and data age.
- The black-hole illustration is conceptual, not a scientific rendering or direct image.
- Film scores and movies are not hosted. Use authorised links/embeds or licensed music only. Do not upload copyrighted tracks.
- External Google Fonts, Three.js dependencies and CelesTrak access require internet connectivity.

## Suggested next build stages

1. Replace the approximate planetary model with accurate date-based ephemerides.
2. Implement satellite position calculation and an interactive Earth globe; add observer location only with user permission.
3. Add reliable, sourced object dossiers for moons, stars, galaxies, black holes and exoplanets.
4. Add a continuous cosmic-scale journey (Earth → Solar System → Milky Way → observable universe) with explicit scale transitions.
5. Add a data-backed light-time/perspective experience for planets, stars and galaxies.
6. Add guided journeys and evidence labels: observation, scientific reconstruction, simulation, and artistic illustration.
7. Add licensed music/authorised soundtrack links and a science-behind-the-film catalogue.

## Existing Serverpod project integration

**Do not overwrite your existing Serverpod repository or server configuration.** First inspect the current repository layout and Serverpod version.

This frontend is a Vite static app. The output is `dist/`. A common integration approach is to copy the contents of `dist/` into the web asset directory configured by your Serverpod project and serve it through the appropriate SPA route/static web setup for your installed Serverpod version. The exact `SpaRoute` constructor and asset path can vary by Serverpod version, so follow the matching official documentation and inspect the existing `server.dart` before editing.

Recommended safe process:
1. Keep this frontend in a separate folder such as `zenstellar_web/` in the existing GitHub repository.
2. Run `npm install` and `npm run build` locally.
3. Inspect the existing Serverpod web/static asset configuration.
4. Add/copy the built `dist/` output to the correct configured web directory.
5. Configure SPA fallback routing without replacing existing API routes.
6. Test locally, then commit and push to GitHub.
7. Deploy the existing Serverpod project only after the local integration passes.

Never commit secrets, passwords or deployment credentials.
