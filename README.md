# GitHub City
Serve dist/ as static files with python -m http.server 8000 --directory dist. Run node test.cjs for offline checks. No secrets or build steps required. The app requests public data directly from GitHub.
The landing town is an illustration. Enter up to five accounts to build a live map. Use Projects for a searchable index and Browse files for commit-specific source links. The labels for buildings are visual analogies derived from repository metadata. Connections samples public contributor lists. Replay uses creation dates of visible projects.

Choose Walk or open /#walk/octocat,torvalds directly. Tap a storefront or use A and D to walk and E to enter. Escape backs out. Travel switches between loaded accounts. Passport stamps reset on refresh. Choose Export on the map to record the build sequence in supported browsers. Leave the tab visible for the full 15 seconds.
Choose Take a tour on the street. Only currently visible repositories on that street qualify. See specs/001-city-trail and .specify for the adapted GitHub Spec Kit workflow. Run node trail.test.cjs and node test.cjs before shipping.
The map builds automatically after successful scans. Rebuild restarts the sequence. Skip build reveals all projects. Travel walks up to four doors and flies farther. Change avatar previews headwear, skin tone, jacket and cat. Preferences reset on reload.

## City stories
Open Tour from the map for all loaded cities, or Take a tour on a street for just that profile. The finale offers a PNG postcard and, where MediaRecorder is supported, a silent video recorded in real time. Stay on the tab. Exit during recording saves a partial film. Reduced motion uses manual chapters. The illustrated timeline samples up to 13 buildings. It represents creation dates of visible repositories and cannot reconstruct private or deleted work.

Journal contains discovery goals, latest pushes, museum, photo booth, sound, accessibility and local progress controls. Saving progress is optional and stores visited project names, quest progress and the day in browser local storage until reset. The README export is a static SVG of up to 60 projects. Team or class trip groups a pasted list into batches of five. This is a single-player experience. Connections checks up to three recent non-fork projects per city and the first 100 contributors per project. A shared contributor does not establish friendship.
Open Journal and choose TXT, PNG or SVG. Preview and confirm Download. The preview remains available for retries. Use Copy journal or Print / PDF where supported. Run node saves.test.cjs to test journal isolation and captions.
Start at /#tour/octocat or choose Tour octocat from the day pass. Stops opens the chapter list. Left and right move between chapters. Visit opens the project and stamps the Journal. Continue tour advances to the next chapter. Passport is under Journal. Counts and dates refer to the currently loaded projects.

## Living Worlds preview

Load a profile and choose **Explore**. Choose a project address or tap a building to walk to it. Move with WASD, arrow keys or the on-screen pad. Press E at an entrance to visit the project. Back to city returns to that door. Escape leaves Explore when walking. The city selector appears when multiple profiles have visible projects.

The 1 marker identifies the earliest visible project. The star marks a most-starred visible project. Addresses are assigned by language and repository ID and can change when the repository set changes. Run `node world.test.cjs` to verify routing and address assignment.
