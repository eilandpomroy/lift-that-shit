# Lift That Shit

A pixel-art dashboard for our lifting league. Everyone's logged volume adds up toward lifting a massive object, one object at a time.

## How it works

- Workouts are logged in the shared Google Sheet, one tab per lifter.
- The sheet's **Group** tab totals everything and ranks everyone.
- This site reads the Group tab every 5 minutes and draws the scene, progress bar and leaderboard.

## Settings

`js/config.js` holds the sheet ID and which cells the site reads. The sheet must be viewable by anyone with the link, or the site shows demo data with a red banner.

## Files

- `index.html`: the page
- `css/style.css`: the look
- `js/sprites.js`: the pixel characters and their animations
- `js/scene.js`: the group scene and object art
- `js/app.js`: loads the sheet and fills in the page
