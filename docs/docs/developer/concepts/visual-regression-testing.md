---
doc_type: explanation
audience: developer
myst:
  html_meta:
    "description": "How the visual regression tests of the kitconcept Intranet work, where their baselines live, and why they are set up this way."
    "keywords": "visual regression, VRT, Playwright, screenshots, baselines, CI"
last_updated: 2026-12-08
---

# Visual regression testing

Visual regression tests (VRT) take screenshots of pages and compare them, pixel by pixel, with approved screenshots called baselines.
They catch what functional tests don't: a changed margin, a missing image, a font that didn't load, a block that renders at a different height.

The intranet's visual regression tests are Playwright tests in the `frontend` folder.
For how to run them, update their baselines, or add a page, see {doc}`../how-to-guides/visual-regression-tests`.

## What the tests cover

The configuration file `frontend/playwright-visual.config.ts` has two Playwright projects.

`pages`
:   Full-page screenshots of the intranet's example content: blocks, listings and search, content types, the homepage, typography, and vertical spacing.
    Every page is taken in a desktop viewport (1440 × 1000) and a mobile viewport (375 × 667), as an anonymous user.
    The tests are in `frontend/acceptance/visual/pages`.
    This is the project that runs in CI.

`wiki`
:   Screenshots of the wiki's native blocks and tables, in `frontend/acceptance/visual/*.visual.ts`.
    It's a local before-and-after check for upgrades of `@plone/plate` or Plone Aurora.
    Its baseline is taken on your machine before the upgrade and compared after it, and it never leaves your machine.

The Storybook stories of {term}`VLT` components aren't tested here: `volto-light-theme` has its own visual tests for them.

## Where the baselines live

The baselines of the `pages` project are in a separate repository, [kitconcept/kitconcept-intranet-visual-regression](https://github.com/kitconcept/kitconcept-intranet-visual-regression), laid out as `<test file>/<name>-<viewport>.png`.
The tests read them from `frontend/playwright/__screenshots__`, a folder that Git ignores in the intranet repository.

There are two reasons for a separate repository:

- The screenshots are large: some pages are tens of thousands of pixels tall, and the 64 baselines are well over 100 MB.
  Every change to them would otherwise grow the history of the main repository for good.
- Baseline changes become their own reviewable commits, separate from the code that caused them.
  Each commit says which intranet commit and branch it came from.

Plone Aurora uses the same setup.

## Baselines are only made in CI

A screenshot depends on the operating system, the installed fonts, and the browser build.
A baseline taken on macOS doesn't match a run on Linux, so baselines are only ever made by the "Update VRT Screenshots" workflow in GitHub Actions, never by hand.

For the same reason, the comparison is stricter in CI than on your machine:

- In CI, a screenshot may differ by at most 10 pixels, to allow for anti-aliasing noise. Any real visual change differs by far more.
- Locally, up to 5% of the pixels may differ, to allow for font rendering differences between platforms.
  A local run tells you whether a page broke, not whether it changed by a pixel.

## How CI runs the tests

The tests use the same container images that the "Main" workflow built for the commit, tagged `sha-<short sha>`, with the `a11y` profile of `docker-compose-dev.yml`.
That profile runs a backend with the example content and a production frontend.
Start a visual workflow on a commit whose "Main" run has built its images.

Two workflows run the tests:

"Visual Regression Tests" (`.github/workflows/visual-regression.yml`)
:   Compares the pages against the baselines.
    It runs nightly on `main`, and you can start it by hand on any branch, for example before merging styling work.
    It never changes the baselines.
    When it fails, its run summary lists the failing tests, and the `visual-regression-results` artifact holds the screenshots, the diffs and the HTML report for 15 days.

"Update VRT Screenshots" (`.github/workflows/update-visual-regression-screenshots.yml`)
:   Takes new screenshots and pushes them to the baseline repository.
    It only runs when started by hand, which needs write access to the intranet repository.
    It can be limited to the tests whose title matches a pattern.

The tests don't run on every pull request.
Screenshot diffs are often intended, and a required check would block pull requests until someone updates the baselines.
The nightly run reports changes the day after they're merged, and the update workflow accepts them.

## Who can change the baselines

Only the update workflow can write to the baseline repository, through a deploy key with write access to that repository alone.
The private half of the key is the secret `VRT_DEPLOY_KEY` of the `visual-regression` environment in the intranet repository.

That environment requires a reviewer's approval before a run gets the key.
The reviewers are the `frontend` team.
So starting an update isn't enough: someone has to look at the run and approve it.

The comparison workflow needs no key, because the baseline repository is public.

## Keeping the screenshots stable

A visual test is only useful if the same page gives the same screenshot every time.
The helper `expectPageScreenshot` in `frontend/acceptance/visual/pages/helpers.ts` does the following before it takes a screenshot:

- It waits until the page looks the same twice in a row, one second apart: the same height and the same images.
  Waiting until the network is idle isn't enough on a slow CI machine: after hydration, listing and search blocks query the catalog again and render their results, with new images.
- It loads every image eagerly.
  A full-page screenshot enlarges the viewport, which would otherwise start loading lazy images between the two shots that Playwright compares.
- It waits for the fonts, moves the pointer away so that no hover style shows, disables animations, and hides the text cursor.
- It masks embedded third-party content (videos and maps), which changes on its own.

Some pages can't be made stable and are left out.
`/qa/block/grid-block/listing` renders either 10 or about 500 images from one load to the next, and can then be up to 450,000 pixels tall.

## The test frontend's public URL

The test frontends in `docker-compose-dev.yml` set both `RAZZLE_INTERNAL_API_PATH` and `RAZZLE_API_PATH`:

- `RAZZLE_INTERNAL_API_PATH` is how the frontend server reaches the backend inside the compose network, for example `http://backend-a11y:8080/plone`.
- `RAZZLE_API_PATH` is the public URL, `http://localhost:3000`: the address the browser uses, and the one that links are made relative to.

Without `RAZZLE_API_PATH`, Volto's server takes the public URL from the `Host` header of each request and stores it in a configuration that all requests share.
In CI, some requests reach the frontend as `127.0.0.1:3000`, probably the container's health check.
When one of them arrives while a page for `localhost:3000` is rendering, that page gets the wrong public URL.
Its content links then stay absolute, open in a new tab, and show the external link icon.

This made the screenshots differ from one run to the next.
It can also change the result of the acceptance and accessibility tests, because they use the same frontends.
Setting `RAZZLE_API_PATH` turns the guessing off.

## History

The intranet's visual tests used to be Cypress specs in `frontend/cypress/tests/visual`.
No CI job ran them, and they couldn't have run: they imported helper files that didn't exist, and their screenshot command had no plugin behind it.

In December 2026, they were ported to Playwright, together with the rest of the intranet's acceptance tests, and moved to the setup described on this page.
The first nightly comparisons found the public URL problem above.
