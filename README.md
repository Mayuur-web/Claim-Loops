# ClaimLoops ⚡

![ClaimLoops demo — route line growing on the map](docs/demo.gif)

A mobile-first web app where you claim real-world territory by walking or running. Strava-style activity tracking meets a turf-war game.

**Live demo:** [live link here](#) *(placeholder)*

Rivals in the demo are bots; there is no live multiplayer.

## Screenshots

| Map and route line | Claimed route | Run summary |
| --- | --- | --- |
| ![Live route line on the map](docs/screenshot-map.png) | ![Claimed route on the map](docs/screenshot-claim.png) | ![Run summary with route thumbnail](docs/screenshot-summary.png) |

## Pages and modes

- `/` — Landing page with the game pitch, How it works, How to play, and the 3 game modes. No location permission and no login are needed to load it.
- `/play` — The game screen. Pick a mode before each run.

### Modes

- **Free Run** — No timer. The original game loop.
- **Sprint** — 10 minute countdown. Score is the number of new cells you claim this run.
- **Raid** — 10 minute countdown. Rivals steal twice as fast and spawn close to you. Score is the number of cells you still own at the end.

The last mode you pick is remembered in browser storage. All modes share one game loop.

## What it does

ClaimLoops turns GPS walks and runs into a territory game. Your route is drawn as one connected line on the map, and cells still count in the background for area, stats, and the leaderboard. Rivals can take territory, and each completed run can be saved and exported as GPX.

## Features

- GPS tracking with a desktop walk simulator
- One route line that traces your walk or run
- Territory claims, rival bots, shields, and collectible power-ups
- Run stats, activity history, leaderboard, audio, haptics, and voice coaching
- GPX exports and shareable run cards
- Local browser storage; no account or API key required

## How it works

ClaimLoops maps your location to a grid. As you move during a run, the game records your route and claims cells. The map draws only your traced GPS path as a line. Rival bots hold nearby territory and can contest your cells, but their cells are not drawn as lines. Runs and territory are stored in your browser.

## Tech stack

- Next.js 14 with the App Router and React
- Tailwind CSS and Framer Motion
- React-Leaflet with OpenStreetMap tiles
- Vercel Analytics
- Browser geolocation, localStorage, Web Audio, vibration, and speech APIs

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the landing page, or [http://localhost:3000/play](http://localhost:3000/play) for the game. To run the included grid checks, use `npm test`.

## Desktop simulator

On `/play`, pick a mode, open the Bug icon in the top-right corner, enable **Simulate walk**, then start a run. The simulator provides a route for trying the game without GPS hardware.

## Deploy

1. Push this repository to GitHub.
2. Import the repository on Vercel.
3. Deploy. No environment variables are needed.

For phone GPS on a custom or local network host, use HTTPS. Browsers restrict geolocation on insecure origins.

## Limitations

- Rivals are simulated bots, not other players.
- Location tracking requires browser permission and works best outdoors.
- Turf and run history are local to the current browser and device.
- The live demo link above is a placeholder until a public demo is deployed.

## License

MIT. See [LICENSE](LICENSE).
