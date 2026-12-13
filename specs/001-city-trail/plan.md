# Implementation plan
## Summary
Compute stops locally on demand. Use the existing room and street instead of another page.
## Technical context
Static HTML, JavaScript canvas and native controls. Test the pure selector with Node and the controls in Chrome.
## Constitution check
Use current street records only. Render escaped descriptions. Keep all state in memory and move focus to the next action.
## Project structure
dist/trail.js selects stops. dist/street.js owns navigation. dist/street.css lays out the ticket. trail.test.cjs covers edge cases.
