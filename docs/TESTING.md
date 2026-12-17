# Phone Test Checklist

Test ClaimLoops on a real Android phone and a real iPhone before launch.

> **HTTPS is required for GPS.** Browsers only give geolocation permission on secure pages (`https://` or `localhost`). A plain `http://` LAN address will not show the location prompt. Use the deployed Vercel HTTPS link, or run `npm run dev:https` for a local HTTPS test.

## Android phone

1. Open the site in Chrome over HTTPS.
2. Allow location when Chrome asks. Check that the status chip says **Ready**, and that the coordinates match your position.
3. Tap **Start run**.
4. Walk about 100 meters. Check that your GPS route grows as a thick green line, with no filled grid squares.
5. Check that nearby rival routes show as lines in their own colors, and that your line changes color where a rival takes one of your cells.
6. Tap the sheet handle to expand the controls, then tap **Finish**.
7. Check the run summary:
   - The thumbnail shows your route as a line, not a grid.
   - Distance is at least about 0.10 km.
   - Cells claimed and distance look correct.
8. Tap **Share Card**. Check that the downloaded image shows the route line and the run stats.
9. Tap **Save to History**, then open the history icon. Check that the run is listed.
10. Open the trophy icon. Check that the leaderboard loads and your cell count matches the map.
11. Install to the home screen: open the Chrome menu (**⋮**) and tap **Add to Home screen** / **Install app**. Open the installed app and check that it loads full screen.

## iPhone

1. Open the site in Safari over HTTPS.
2. Allow location when Safari asks. Check that the status chip says **Ready**, and that the coordinates match your position.
3. Tap **Start run**.
4. Walk about 100 meters. Check that your GPS route grows as a thick green line, with no filled grid squares.
5. Check that nearby rival routes show as lines in their own colors, and that your line changes color where a rival takes one of your cells.
6. Tap the sheet handle to expand the controls, then tap **Finish**.
7. Check the run summary:
   - The thumbnail shows your route as a line, not a grid.
   - Distance is at least about 0.10 km.
   - Cells claimed and distance look correct.
8. Tap **Share Card**. Check the downloaded or previewed image shows the route line and the run stats. Save it if Safari opens it in a new tab.
9. Tap **Save to History**, then open the history icon. Check that the run is listed.
10. Open the trophy icon. Check that the leaderboard loads and your cell count matches the map.
11. Install to the home screen: tap the Share button, then **Add to Home Screen**, then **Add**. Open the installed app and check that it loads full screen.

## Manual capture: screenshots and GIF

If the Playwright capture script cannot run, capture these files manually in a phone-sized browser window (for example 390 x 844):

1. Start the dev server with `npm run dev` and open `http://127.0.0.1:3000`.
2. Open the desktop simulator (Bug icon, **Simulate walk**) or use a fake GPS tool set to a park loop, such as Stow Lake in Golden Gate Park.
3. Start a run and wait until the route line has grown on the map.
4. Capture `docs/screenshot-map.png`: the map during the run, with the live route line and the stats sheet.
5. Finish the run and capture `docs/screenshot-summary.png`: the **Run Complete** summary with the route line thumbnail.
6. Save the run to history, collapse the bottom sheet, and capture `docs/screenshot-claim.png`: the map with your claimed route line.
7. For `docs/demo.gif`: take screenshots every 0.7 seconds while the line grows for 10 to 15 seconds, then combine them into a looping GIF at about 320 px wide. On Windows, ScreenToGif works; on macOS, use Kap; on Linux, use Peek.
