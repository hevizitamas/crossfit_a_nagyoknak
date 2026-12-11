# CrossFit Training Platform

A lightweight, mobile-friendly weekly workout site.

## Public site
After enabling GitHub Pages with **Source: GitHub Actions**, the site is available at:

`https://hevizitamas.github.io/crossfit_a_nagyoknak/`

## Coach editing
Open `szerkesztes.html` on the public site, or edit `data/workouts.json` directly in GitHub:

`https://github.com/hevizitamas/crossfit_a_nagyoknak/edit/main/data/workouts.json`

Editing requires a GitHub account with write access to this repository. The public site is read-only.

## Update the workouts
Edit `data/workouts.json`. Keep the schema:
- `weeks[]`: one entry per training week.
- `id`: unique week identifier.
- `label`, `startDate`, `endDate`: visible week information.
- `isCurrent`: set true for the week shown by default (set false on all other weeks).
- `workouts[]`: workout cards.
- `blocks[]`: workout sections.
- `exercises[]`: movement rows, with optional `demoUrl`.

When adding a new week, retain older weeks in the array to preserve the archive. Commit the change to `main`; the Pages workflow deploys it automatically.

## Important
The current week is demonstration content, not a validated coaching prescription. Movement links currently open YouTube search results and should be curated into approved demonstration videos as the library is refined.

## GitHub Pages setup
In the repository, open **Settings → Pages**, then under **Build and deployment → Source**, select **GitHub Actions**. The workflow in `.github/workflows/pages.yml` handles deployment after that.