# Reddit launch draft

**Subreddit:** r/webdev (Show and tell)

**Title:** Show and Tell: ClaimLoops — I turned walks into a GPS territory game with Next.js and Leaflet

**Body:**

I built ClaimLoops, a mobile-first web app that turns walks and runs into a game. Your GPS route draws a thick line on the map. Every ~44m cell you cross joins your territory, and rivals draw their own routes around you. If a rival takes one of your cells, that part of your line changes to their color. Built for phones first.

The tech: Next.js 14, React, Tailwind CSS, React-Leaflet with OpenStreetMap tiles, browser geolocation, localStorage, Web Audio, and the Vibration and Speech APIs. No account, no backend, and no API keys. It is a small demo project, and everything runs in your browser.

Live demo: [live link here]

One honest note: the rivals are bots. There is no live multiplayer yet.

I would love feedback on the phone experience, the route line style, and whether the run summary and share card are clear.
