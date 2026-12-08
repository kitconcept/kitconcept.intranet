---
doc_type: how-to
audience: developer
myst:
  html_meta:
    "description": "Run the visual regression tests of the kitconcept Intranet, deal with a failing nightly run, update the baselines, and add a page."
    "keywords": "visual regression, VRT, Playwright, screenshots, baselines, update"
last_updated: 2026-12-08
---

# Work with the visual regression tests

This guide shows how to run the visual regression tests, what to do when the nightly run fails, how to accept an intended change, and how to add a page.
For how the tests and their baselines are set up, see {doc}`../concepts/visual-regression-testing`.

## Run the tests on your machine

A local run tells you whether a page broke.
It can't tell whether a page changed by a few pixels, because the baselines are taken on Linux in CI.
That's why up to 5% of the pixels may differ locally.

1. Start the backend with the example content.
   It listens on port 55001.

   ```shell
   make acceptance-a11y-backend-dev-start
   ```

2. In a second terminal, build and start a production frontend against that backend.

   ```shell
   make acceptance-a11y-frontend-prod-start
   ```

   A production build is closer to CI than the development server, and renders the same page faster.
   While you change styles, `make acceptance-a11y-frontend-dev-start` starts the development server against the same backend instead.

3. In a third terminal, check out the baselines, or update them if you already have them.

   ```shell
   make visual-screenshots
   ```

4. Run the tests.

   ```shell
   make visual-test
   ```

   To pick tests and step through them, use Playwright's UI mode instead:

   ```shell
   make -C frontend visual-test-ui
   ```

5. Open the report, with the diff of every failing screenshot.

   ```shell
   make -C frontend visual-report
   ```

If your frontend doesn't run on `http://localhost:3000`, set `FRONTEND_URL`, for example `FRONTEND_URL=http://localhost:3001 make visual-test`.

To match CI as closely as possible, run the containers instead of the local servers: `make acceptance-a11y-images-build`, then `make acceptance-a11y-containers-start`.

## When the nightly run fails

The "Visual Regression Tests" workflow runs every night on `main`.
GitHub emails a failed scheduled run only to the person who last changed the workflow's `cron` line, so check the workflow in the Actions tab of the repository.

1. Open the failed run.
   Its summary lists the failing tests.
2. Download the `visual-regression-results` artifact.
   For each failing test, it has the expected screenshot, the actual one, and a diff that marks the changed pixels in red.
   The `visual-report` folder in it is the full HTML report.
3. Decide what the change is:

   An intended change
   :   A styling change or new content was merged on purpose.
       Update the baselines, as described in the next section.

   A bug
   :   Fix it in the intranet or in the package that caused it.
       The next nightly run passes again.

   A flaky page
   :   The same page gives different screenshots from one run to the next, without any change.
       Start the workflow again by hand to confirm.
       Then make the page stable in `frontend/acceptance/visual/pages/helpers.ts`, or mask the part that changes, or leave the page out of the tests with a comment that says why.

## Update the baselines

Update the baselines when a visual change is intended.

1. Make sure the "Main" workflow has built the container images of the commit you want to take screenshots of.
   The update uses those images.
2. In the Actions tab of the intranet repository, open "Update VRT Screenshots" and select **Run workflow**.
   Pick the branch, usually `main`.
   To update only some screenshots, enter a pattern in **grep**: only tests whose title matches it get new screenshots, for example `homepage` or `search-block`.
   You can also start it from the command line:

   ```shell
   gh workflow run update-visual-regression-screenshots.yml --ref main -f grep=homepage
   ```

3. The run waits for approval in the `visual-regression` environment.
   A member of the `frontend` team opens the run, selects **Review deployments**, selects `visual-regression`, and approves it.
4. The workflow takes the screenshots and pushes them to [kitconcept/kitconcept-intranet-visual-regression](https://github.com/kitconcept/kitconcept-intranet-visual-regression).
   The commit message names the intranet commit and branch.
   Look at a few of the new screenshots there to make sure they show what you expect.
5. Start "Visual Regression Tests" by hand on the same branch, to confirm that it passes against the new baselines.

:::{warning}
All branches share one set of baselines.
An update from a feature branch replaces the baselines that the nightly run on `main` compares against, so `main` fails until that branch is merged.
Run an update on a feature branch only right before you merge it, or run it on `main` after the merge.
:::

## Add a page

The tests of the example content are in `frontend/acceptance/visual/pages`.
Each test file calls `describePages`, which declares one test per page and viewport.

1. Add the page to the example content of the backend, if it isn't there yet.
2. Add its path to the list in the test file that fits, for example `blocks.test.ts` for a block:

   ```ts
   describePages(
     'Blocks',
     [
       '/qa/block/heading-block',
       // …
       '/qa/block/my-new-block',
     ],
     '/qa/block/',
     'block',
   );
   ```

   The screenshot is named after the path: `/qa/block/my-new-block` gets `block-my-new-block-desktop.png` and `block-my-new-block-mobile.png`.

3. Run the new tests on your machine, as described above, and check that the page is stable.
   They fail at first because they have no baselines.
   You can also run Playwright's repeat option, for example `pnpm exec playwright test --config playwright-visual.config.ts --project pages --repeat-each 3 -g my-new-block` in the `frontend` folder.
4. After merging, update the baselines with the pattern of the new page, for example `my-new-block`.

## Check an upgrade with the `wiki` project

The `wiki` project compares the wiki's native blocks and tables before and after an upgrade of `@plone/plate` or Plone Aurora.
Its baseline stays on your machine.
Run both steps on the same machine, against a running intranet.

1. Before the upgrade, take the baseline.

   ```shell
   make -C frontend visual-baseline
   ```

2. Upgrade, rebuild, and start the intranet again.
3. Compare.

   ```shell
   make -C frontend visual-compare
   ```

4. Open the report to see the diffs.

   ```shell
   make -C frontend visual-report
   ```
