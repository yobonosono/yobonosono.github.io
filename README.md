# INDEX/01 — Project Hub

A monochrome, mobile-friendly project index with four projects:

- **Signal** tracks news that could move crypto, scored by event type and independent outlet coverage.
- **Forward** tracks positive crypto platform development, including open-source work, proposals, test clusters and shipped upgrades.
- **CV & Portfolio** is a personal-work template with placeholders for experience, selected projects, skills, and contact details.
- **Bulb Project** is an interactive reminder prototype. Tasks are saved in the browser; email reminders and nearby check-ins are simulated.

## Copyright and reuse

Original project text, design, and code are © 2026 Yobonosono. All rights reserved. No general licence to copy, adapt, redistribute, or use those materials is granted. Public access on GitHub still permits viewing and forking within GitHub under its [Terms of Service](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service); no broader reuse permission is offered. See the website’s [Rights & disclaimers](https://yobonosono.github.io/rights/) page.

## Publish on GitHub Pages

This project is ready to publish from a public GitHub repository. The included GitHub Actions workflow builds the static site, refreshes Signal, and publishes the site to GitHub Pages.

1. Create a public repository named `YOUR-USERNAME.github.io`.
2. Add the contents of this folder to the repository's `main` branch.
3. In the repository, open **Settings → Pages** and choose **GitHub Actions** as the build and deployment source.
4. Open **Actions** and run **Publish project index and refresh Signal** once, or wait for the first scheduled run.
5. Visit `https://YOUR-USERNAME.github.io` after the deployment finishes.

GitHub Pages is free for public repositories. Because the repository and site are public, keep private material out of it.

## Refresh behavior

The workflow fetches public RSS/Atom feeds and republishes `site/data/news.json` on a five-minute schedule. GitHub can delay scheduled workflows during periods of high load, so updates are near-real-time rather than guaranteed instant. The Signal page reports the last refresh and flags an old snapshot.

The Signal score is a transparent heuristic based on event category, headline direction, independent publisher count, source weight, and story age. Each publisher domain counts once. Read **Score details** on a story to see its inputs. It is not a forecast of price movement.

Forward's December 7, 2026 snapshot is a reviewed, source-linked selection. Its momentum score weights development stage, first-party evidence, a public code or proposal artifact, distinct independent publishers, and freshness. Scores recalculate as items age; outlet counts change when new coverage is verified and added. Drafts and prototypes are labelled so they are not mistaken for deployed upgrades.

## Add another project

Add its page under `site/`, then add a card to `site/index.html`. Keep links relative (for example, `project-name/`) so the site works both at a `username.github.io` address and under a repository path.

## Local preview

Open `site/index.html` directly to preview the project index. The Signal page expects `site/data/news.json`; to refresh it locally, run `ruby scripts/build_feed.rb` from this folder. The live RSS fetch needs network access. Forward reads its reviewed entries from `site/forward/data/updates.json`.
