---
myst:
  html_meta:
    description: "Contribution guidelines for the kitconcept Intranet Distribution."
    keywords: "contributing, guidelines, pull request, development, tests, Playwright, visual regression"
doc_type: how-to
audience: developer
status: draft
last_updated: 2026-12-08
---

# Contributing

:::{note}
This page is a stub. Contribution guidelines are pending.
:::

TODO: Add branching strategy, PR process, and coding standards.

## Tests

Every pull request runs the intranet's tests in GitHub Actions: backend tests with pytest, frontend unit tests, and the acceptance tests.
Add or update tests together with the change that needs them.

### Acceptance tests

The acceptance tests are Playwright tests in the `frontend` folder.
The repository has no Cypress tests anymore; don't add any.
`frontend/playwright.config.ts` has three projects:

`chromium`
:   The intranet's own tests, in `frontend/acceptance/tests`.
    The two Solr searches need the acceptance Solr, which `make acceptance-solr-start` starts.

`vlt`
:   The Playwright tests of {term}`VLT`, from the checkout that mrs-developer makes in `frontend/packages/volto-light-theme`.
    Every VLT distribution must pass VLT's `common/` tests unchanged.
    If one of them fails here, fix it in VLT, and don't skip or copy it in the intranet.

`a11y`
:   Accessibility checks of the intranet's example content, in `frontend/acceptance/a11y`.

In CI, the `chromium` and `vlt` projects run in three shards each.
To run them on your machine, start the acceptance backend and frontend, then run the tests in Playwright's UI mode:

```shell
make acceptance-backend-dev-start
make acceptance-frontend-dev-start
make acceptance-test
```

### Visual regression tests

The visual regression tests compare screenshots of the example content with approved baselines.
They don't run on pull requests, but every night on `main`.
If your change alters how pages look on purpose, update the baselines after merging it.

- {doc}`../concepts/visual-regression-testing` explains how the tests and their baselines are set up.
- {doc}`../how-to-guides/visual-regression-tests` shows how to run them, deal with a failing run, update the baselines, and add a page.
