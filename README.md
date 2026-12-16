# ClaimLoops ⚡

A mobile-first web app where you claim real-world territory by walking or running. Strava-style activity tracking meets a turf-war game.

**Live demo:** [Live demo URL goes here](#) *(placeholder)*

Rivals in the demo are bots; there is no live multiplayer.

## Screenshots

| Map and territory | Run summary | Activity history |
| --- | --- | --- |
| Screenshot placeholder | Screenshot placeholder | Screenshot placeholder |

## What it does

ClaimLoops turns GPS walks and runs into a territory game. Your route claims map cells, rivals can take territory, and each completed run can be saved and exported as GPX.

## Features

- GPS tracking with a desktop walk simulator
- Territory claims, rival bots, shields, and collectible power-ups
- Run stats, activity history, leaderboard, audio, haptics, and voice coaching
- GPX exports and shareable run cards
- Local browser storage; no account or API key required

## How it works

ClaimLoops maps your location to a grid. As you move during a run, the game records your route and claims cells. Rival bots hold nearby territory and can contest your cells. Runs and territory are stored in your browser.

## Tech stack

- Next.js 14 with the App Router and React
- Tailwind CSS and Framer Motion
- React-Leaflet with OpenStreetMap tiles
- Browser geolocation, localStorage, Web Audio, vibration, and speech APIs

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To run the included grid checks, use `npm test`.

## Desktop simulator

Open the Bug icon in the top-right corner, enable **Simulate walk**, then start a run. The simulator provides a route for trying the game without GPS hardware.

## Deploy

Build with `npm run build`, then run with `npm start` on a Node.js host that supports Next.js. For phone GPS over a local network, use HTTPS; browsers restrict geolocation on insecure origins.

## Limitations

- Rivals are simulated bots, not other players.
- Location tracking requires browser permission and works best outdoors.
- Turf and run history are local to the current browser and device.
- The live demo link and screenshots above are placeholders until a public demo is prepared.

## License

MIT. See [LICENSE](LICENSE).
