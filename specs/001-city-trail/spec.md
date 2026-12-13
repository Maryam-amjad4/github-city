# Guided street tour
## User scenarios and testing
US1 (P1) As a first-time visitor I can take a short tour without knowing how to navigate GitHub. Given a loaded street, starting the tour opens a project with its owner's description and a reason for visiting. Next advances one stop and Finish returns to walking.
US2 (P1) As a visitor I can change profiles or leave midway without stale directions or a saved history.
## Requirements
FR1 Select the earliest visible creation, highest positive star count and latest valid push for the current profile. Combine overlapping stops. Resolve ties by first appearance.
FR2 Show progress and explain dates and stars in ordinary language. Skip missing signals. Never imply a push was made by the owner.
FR3 Keep file access and keyboard exit. Support touch without forcing animation.
## Success criteria
At most three unique stops and zero additional requests for tour selection. One-project streets remain useful. An empty selection has no tour.
## Assumptions
The map's filters and date slider define the available repositories. Forks count.
