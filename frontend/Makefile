### Defensive settings for make:
#     https://tech.davis-hansson.com/p/make/
SHELL:=bash
.ONESHELL:
.SHELLFLAGS:=-eu -o pipefail -c
.SILENT:
.DELETE_ON_ERROR:
MAKEFLAGS+=--warn-undefined-variables
MAKEFLAGS+=--no-builtin-rules

CURRENT_DIR:=$(shell dirname $(realpath $(lastword $(MAKEFILE_LIST))))

# Recipe snippets for reuse

# We like colors
# From: https://coderwall.com/p/izxssa/colored-makefile-for-golang-projects
RED=`tput setaf 1`
GREEN=`tput setaf 2`
RESET=`tput sgr0`
YELLOW=`tput setaf 3`

ADDON_NAME='@kitconcept/intranet'
IMAGE_NAME=ghcr.io/kitconcept/kitconcept-intranet-frontend
IMAGE_TAG=latest
VOLTO_VERSION = $(shell cat ./mrs.developer.json | python -c "import sys, json; print(json.load(sys.stdin)['core']['tag'])")

.PHONY: help
help: ## Show this help
	@echo -e "$$(grep -hE '^\S+:.*##' $(MAKEFILE_LIST) | sed -e 's/:.*##\s*/:/' -e 's/^\(.\+\):\(.*\)/\\x1b[36m\1\\x1b[m:\2/' | column -c2 -t -s :)"

# Dev Helpers
.PHONY: clean
clean: ## Clean up environment
	rm -Rf core node_modules packages/volto-light-theme packages/kitconcept-intranet/node_modules

.PHONY: install
install: ## Installs the add-on in a development environment
	pnpm dlx mrs-developer missdev --no-config --fetch-https
	pnpm i
	pnpm build:deps

.PHONY: upgrade
upgrade: ## Force upgrade of @kitconcept/volto-light-theme
	@echo "$(GREEN)==> Update @kitconcept/volto-light-theme tag in mrs.developer.json$(RESET)"
	node ./scripts/update_volto_light_theme_tag.js

.PHONY: status
status:  ## Show status
	@echo "Show status"
	python3 ../dirty.py

.PHONY: list-packages
list-packages: ## List frontend packages and their tags from mrs.developer.json
	@python3 -c 'import json; f = open("mrs.developer.json"); data = json.load(f); f.close(); result = {v["package"]: v.get("tag", None) for v in data.values() if isinstance(v, dict) and "package" in v and "tag" in v}; print(json.dumps(result, indent=2))'

.PHONY: start
start: ## Starts Volto, allowing reloading of the add-on during development
	pnpm start

.PHONY: build
build: ## Build a production bundle for distribution of the project with the add-on
	pnpm build

core/packages/registry/dist: $(shell find core/packages/registry/src -type f)
	pnpm --filter @plone/registry build

core/packages/components/dist: $(shell find core/packages/components/src -type f)
	pnpm --filter @plone/components build

.PHONY: build-deps
build-deps: core/packages/registry/dist core/packages/components/dist ## Build dependencies

.PHONY: i18n
i18n: ## Sync i18n
	pnpm --filter $(ADDON_NAME) i18n

.PHONY: ci-i18n
ci-i18n: ## Check if i18n is not synced
	pnpm --filter $(ADDON_NAME) i18n && git diff  --exit-code -- packages '*.pot' '*.po'

.PHONY: format
format: ## Format codebase
	pnpm lint:fix
	pnpm prettier:fix
	pnpm stylelint:fix

.PHONY: lint
lint: ## Lint, or catch and remove problems, in code base
	pnpm lint
	pnpm prettier
	pnpm stylelint --allow-empty-input

.PHONY: release
release: ## Release the add-on on npmjs.org
	pnpm release

.PHONY: release-dry-run
release-dry-run: ## Dry-run the release of the add-on on npmjs.org
	pnpm dry-release

.PHONY: test
test: ## Run unit tests
	pnpm test

.PHONY: test-ci
ci-test: ## Run unit tests in CI
	# Unit Tests need the i18n to be built
	pnpm --filter @kitconcept/intranet i18n && VOLTOCONFIG=$(pwd)/volto.config.js pnpm --filter @plone/volto i18n
	CI=1 pnpm --filter @kitconcept/intranet exec vitest --passWithNoTests

## Storybook
.PHONY: storybook-start
storybook-start: ## Start Storybook server on port 6006
	@echo "$(GREEN)==> Start Storybook$(RESET)"
	pnpm run storybook

.PHONY: storybook-build
storybook-build: ## Build Storybook
	@echo "$(GREEN)==> Build Storybook$(RESET)"
	mkdir -p $(CURRENT_DIR)/.storybook-build
	pnpm run build-storybook -o $(CURRENT_DIR)/.storybook-build

## Acceptance
.PHONY: acceptance-frontend-dev-start
acceptance-frontend-dev-start: ## Start acceptance frontend in development mode
	RAZZLE_INTERNAL_API_PATH=http://127.0.0.1:55001/plone SITE_DEFAULT_LANGUAGE=en NODE_OPTIONS=--dns-result-order=ipv4first pnpm start

.PHONY: acceptance-frontend-prod-start
acceptance-frontend-prod-start: ## Start acceptance frontend in production mode
	RAZZLE_INTERNAL_API_PATH=http://127.0.0.1:55001/plone SITE_DEFAULT_LANGUAGE=en pnpm build && pnpm start:prod

.PHONY: acceptance-test
acceptance-test: ## Start the Playwright acceptance tests (intranet and VLT) in UI mode
	pnpm exec playwright test --project chromium --project vlt --ui

.PHONY: ci-acceptance-test
ci-acceptance-test: ## Run the Playwright acceptance tests (intranet and VLT) headless
	pnpm exec playwright test --project chromium --project vlt

## Visual regression
## Set FRONTEND_URL if the frontend doesn't run on http://localhost:3000.
VISUAL_REPOSITORY ?= https://github.com/kitconcept/kitconcept-intranet-visual-regression.git
VISUAL_CONFIG = playwright-visual.config.ts

.PHONY: visual-screenshots
visual-screenshots: ## Check out (or update) the baseline screenshots of the example content
	@if [ -d playwright/__screenshots__/.git ]; then \
		git -C playwright/__screenshots__ pull --ff-only; \
	else \
		git clone --depth 1 $(VISUAL_REPOSITORY) playwright/__screenshots__; \
	fi

.PHONY: visual-test
visual-test: ## Compare the example content against the baseline screenshots (A11Y_TESTING backend)
	pnpm exec playwright test --config $(VISUAL_CONFIG) --project pages

.PHONY: visual-test-ui
visual-test-ui: ## Open the visual tests of the example content in Playwright's UI mode
	pnpm exec playwright test --config $(VISUAL_CONFIG) --project pages --ui

.PHONY: visual-baseline
visual-baseline: ## Take the local baseline screenshots of the wiki blocks and tables (before an upgrade)
	pnpm exec playwright test --config $(VISUAL_CONFIG) --project wiki --update-snapshots=all

.PHONY: visual-compare
visual-compare: ## Compare the wiki blocks and tables against the local baseline screenshots (after an upgrade)
	pnpm exec playwright test --config $(VISUAL_CONFIG) --project wiki

.PHONY: visual-report
visual-report: ## Open the report of the last visual test run, with the diffs
	pnpm exec playwright show-report playwright/visual-report

## A11y tests
.PHONY: acceptance-a11y-frontend-dev-start
acceptance-a11y-backend-dev-start: ## Start a11y acceptance frontend in prod mode
	$(MAKE) -C "../backend/" start

# The a11y acceptance backend (make -C backend acceptance-a11y-backend-start).
A11Y_INTERNAL_API_PATH ?= http://127.0.0.1:55001/plone

.PHONY: acceptance-a11y-frontend-dev-start
acceptance-a11y-frontend-dev-start: ## Start a11y acceptance frontend in dev mode
	RAZZLE_INTERNAL_API_PATH=$(A11Y_INTERNAL_API_PATH) NODE_OPTIONS=--dns-result-order=ipv4first pnpm start

.PHONY: acceptance-a11y-frontend-prod-start
acceptance-a11y-frontend-prod-start: ## Start a11y acceptance frontend in prod mode
	RAZZLE_INTERNAL_API_PATH=$(A11Y_INTERNAL_API_PATH) pnpm build && RAZZLE_INTERNAL_API_PATH=$(A11Y_INTERNAL_API_PATH) pnpm start:prod

.PHONY: acceptance-a11y-test
acceptance-a11y-test: ## Open the a11y Playwright tests of the example content (UI mode)
	pnpm exec playwright test --project a11y --ui

.PHONY: ci-acceptance-a11y-test
ci-acceptance-a11y-test: ## Run the a11y Playwright tests of the example content
	pnpm exec playwright test --project a11y


## Image Build
.PHONY: build-image
build-image:  ## Build Docker Image
	@DOCKER_BUILDKIT=1 docker build . -t $(IMAGE_NAME):$(IMAGE_TAG) -f Dockerfile --build-arg VOLTO_VERSION=$(VOLTO_VERSION)
