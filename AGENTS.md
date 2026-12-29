# AGENTS.md

This file applies to the repository root and all subdirectories unless a deeper `AGENTS.md` overrides it.
When working inside `frontend/core`, always read the closer Volto `AGENTS.md` files there first.

## Repository Overview

This repository is the `kitconcept.intranet` monorepo: a Plone distribution with backend, frontend, docs, and deployment support.
It is split into three main working areas plus project-wide tooling:

- `backend/` - Plone backend, policy/distribution package, Python toolchain, site creation/export helpers
- `frontend/` - Volto-based frontend workspace, including the `@kitconcept/intranet` package and acceptance tests
- `docs/` - project documentation
- `devops/`, `docker-compose*.yml`, root `Makefile` - deployment, local stack, CI, and orchestration

## Monorepo Rules

- Treat the repo as a coordinated backend/frontend distribution, not as a standalone Volto package.
- Prefer the root `Makefile` for cross-stack tasks and the local `backend/` or `frontend/` Makefiles for area-specific work.
- Use `pnpm`; do not introduce `npm` or top-level `yarn` workflows.
- Keep changes scoped to the relevant area. Do not touch both backend and frontend unless the feature or bug actually spans both.
- Preserve existing generated/example content workflows in `backend/`; exported content can be intentional product data, not disposable fixtures.

## Frontend Model

- `frontend/` is a pnpm workspace with a local Volto development setup.
- The main project package is `frontend/packages/kitconcept-intranet`.
- Most project-specific frontend work lives under `frontend/packages/kitconcept-intranet/src`.
- `frontend/core` is a vendored Volto core workspace. Do not touch it for normal repo work; treat it as upstream core Volto code that is out of scope unless the user explicitly asks for a core Volto change.
- Customizations, block configuration, theme styles, slots, and acceptance coverage are all part of the frontend package surface and often need coordinated updates.

## Default Validation Commands

Run the narrowest command set that matches the area you changed.

Whole repo:

```sh
make format
make lint
make test
```

Frontend only:

```sh
make -C frontend format
make -C frontend lint
make -C frontend test
```

Backend only:

```sh
make -C backend format
make -C backend lint
make -C backend test
```

## Post-Edit Rule

- After any code edit, run the linting and formatting pass for the affected area before finishing.
- For frontend changes, that means at minimum:

```sh
make -C frontend format
make -C frontend lint
```

- For backend changes, run the backend equivalents.
- If a change spans both stacks, run the root `make format` and `make lint`.

## Acceptance Tests

Acceptance and visual regression tests are Playwright tests. The repository has no Cypress tests anymore; do not add any.

Primary Playwright commands:

```sh
pnpm --dir frontend --filter @kitconcept/intranet test:acceptance
pnpm --dir frontend --filter @kitconcept/intranet test:acceptance:a11y
pnpm --dir frontend --filter @kitconcept/intranet test:acceptance:vlt
pnpm --dir frontend --filter @kitconcept/intranet test:acceptance:a11y-pages
```

`frontend/playwright.config.ts` has three projects. They run serially (`workers: 1`) because tests can conflict while creating and deleting content.

- `chromium`: the intranet's own tests, under `frontend/acceptance/tests`. Backend: `kitconcept.intranet.testing.ROBOT_TESTING` (`make acceptance-backend-dev-start`).
- `vlt`: volto-light-theme's Playwright suite, from the VLT checkout that mrs-developer makes in `frontend/packages/volto-light-theme`. Same backend as `chromium`. Every VLT test runs except the few that check VLT's own design choices (`VLT_ONLY` in `frontend/playwright.config.ts`). VLT's `common/` tests are the contract every VLT distribution passes: fix a failure there in VLT, don't skip it here, and do not copy VLT tests into this repository.
- `a11y`: accessibility of the intranet's example content (`frontend/acceptance/a11y`), for the blocks and content types that VLT's own accessibility tests do not cover. Backend: `kitconcept.intranet.testing.A11Y_TESTING` (`make -C backend acceptance-a11y-backend-start`).

`FRONTEND_URL` sets the frontend URL (default `http://localhost:3000`), and `API_PATH` the backend URL that VLT's helpers use (default `http://127.0.0.1:55001/plone`).

Fixtures for tests of the Plate editor live under `frontend/acceptance/fixtures`:

- `editor.ts`, `pages.ts`, `native-blocks.ts`: copied unchanged from `@kitconcept/volto-plate` (`frontend/acceptance/fixtures/` there). Editor value and selection helpers, the slash menu, paste through `editor.tf.insertData`, `openInEditor` / `openInView`, and Plate values for each native block. Keep them in sync with volto-plate; do not edit them here.
- `table.ts`, `table-editor.ts`, `table-clipboard.ts`, `wiki-pages.ts`: intranet-specific helpers for wiki tables and the history diff.
- `language.ts`: the languages of a test. Wiki tables calculate and sort in the content language (the language of the page, or the site's default language for a page without one); the test site is English. `setSiteLanguage`, `setPageLanguage`, and `useInterfaceLanguage`, which sets the interface language of the test; a page with a language is still shown in that language when the interface has it.
- `table-language.ts`: the table demo pages in German and in English notation, and the sites and pages they are tested on (`TABLE_LANGUAGES`, `SITE_LANGUAGES`). Tests of calculations and sorting run over them; the English numbers and dates live here, not in the demo content.
- `wiki-tables.json`, `wiki-diff.json`: the wiki demo content, exported with `backend/scripts/export_acceptance_fixtures.py`. Re-run the script after changing the demo content.

The backend is reset around every test, so each test creates the page it needs through the REST API.
Shared helpers of the `chromium` tests: `content.ts` (`createContent`), `login.ts`, `backend.ts` (setup through the REST API: registry, users, images, persons, Solr, mail settings) and `editor.ts` (steps in the edit form: block chooser, object browser, select widgets, `save`).
The Solr search tests need the acceptance Solr on `localhost:8983` (`make acceptance-solr-start`; in CI the `acceptance` compose profile starts it).
Use `createWikiPageWithValue` or `createTablePage` for pages that a test saves in the editor: a page made by volto-plate's `createNativeBlocksPage` cannot be saved.
Wait for the expected state (`expect.poll`, locator assertions) instead of fixed waits; tests must not be flaky.

### Visual regression tests

`frontend/playwright-visual.config.ts` has two projects:

- `pages`: full-page screenshots of the intranet's example content (`frontend/acceptance/visual/pages`: blocks, listings and search, content types, homepage, typography, vertical spacing), in a desktop and a mobile viewport, as an anonymous user. Backend: `kitconcept.intranet.testing.A11Y_TESTING`, as for the `a11y` project. The baselines live in the [kitconcept/kitconcept-intranet-visual-regression](https://github.com/kitconcept/kitconcept-intranet-visual-regression) repository, checked out into `frontend/playwright/__screenshots__` (gitignored).
- `wiki`: the wiki's native blocks and tables (`frontend/acceptance/visual/*.visual.ts`), a local before/after check around upgrades of volto-plate or Plone Aurora. Its baseline is local and machine-specific: `make -C frontend visual-baseline` before the upgrade, `make -C frontend visual-compare` after it.

```sh
make -C frontend visual-screenshots   # clone or update the baselines
make -C frontend visual-test          # compare the example content
make -C frontend visual-test-ui       # same, in Playwright's UI mode
make -C frontend visual-report        # open the report, with the diffs
```

Baselines of the `pages` project are only made in CI, never locally: screenshots depend on the OS, fonts and browser build. Local runs allow 5% of the pixels to differ, CI 10 pixels.
In CI, the "Visual Regression Tests" workflow (`.github/workflows/visual-regression.yml`) compares them nightly on `main`, or on any branch when started by hand, with the container images that the "Main" workflow built for that commit. A failing run lists the failing tests in its summary and keeps the screenshots and diffs as the `visual-regression-results` artifact.
To accept an intended change, run the "Update VRT Screenshots" workflow (`.github/workflows/update-visual-regression-screenshots.yml`) on the branch, optionally limited to tests matching a `grep` pattern; it commits the new baselines to the baseline repository.
Do not add the Storybook visual tests here: volto-light-theme has them for its components.

## Editing Rules

- Read the nearest `AGENTS.md` before editing.
- Preserve the existing `Makefile`-driven workflows; do not replace them with ad hoc commands in docs or automation without a reason.
- Be careful with `mrs.developer.json`, local workspace overrides, and the vendored/frontend core relationship.
- When changing frontend behavior, consider whether the change belongs in `frontend/packages/kitconcept-intranet` or in the vendored Volto core area.
- When changing exported backend content or distribution setup, verify whether the change affects demo data, installation defaults, or test fixtures.

## Component Shadowing

Every shadowed Volto/add-on component committed under `frontend/packages/*/src/customizations/` MUST start with the mandatory OVERRIDE documentation header. This is enforced in CI by the `shadow-headers` job in `.github/workflows/frontend.yml` (script: `.github/scripts/check-shadow-headers.mjs`), which fails the build if the header or any required label is missing.

Required labels in the leading block comment: `OVERRIDE`, `REASON`, `FILE`, `FILE VERSION`, `DATE`. Optional: `PULL REQUEST`, `TICKET`, `CHANGELOG`, `DEVELOPER`.

Template:

```jsx
/**
 * OVERRIDE ComponentName.jsx
 * REASON: Short explanation of why this component is shadowed.
 * FILE: https://github.com/plone/volto/blob/<version>/packages/volto/src/.../ComponentName.jsx
 * FILE VERSION: Volto 19.3.1
 * DATE: 2026-09-10
 * DEVELOPER: @your-handle
 */
```

Run the check locally from `frontend/`: `pnpm check:shadow` (or `node ../.github/scripts/check-shadow-headers.mjs packages`). Asset files (`.svg`, images) cannot carry the header and are skipped automatically.

## Changelog Fragments

This repo checks for towncrier fragments in CI.

- Backend changes need a fragment under `backend/news/`
- Frontend add-on changes need a fragment under `frontend/packages/kitconcept-intranet/news/`
- Repo-level (not related to `backend` or `frontend`) changes may need a fragment under the root `news/`

## PR Guidance

- Create a PR only when you are told to
- After creating a PR, make sure that a Towncrier fragment is present for the change, and that it is in the correct location. Create it/them if needed following the Changelog Fragments guidance section.
