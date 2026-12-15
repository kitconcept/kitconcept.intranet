# Changelog

<!-- towncrier release notes start -->

## 3.13.3 (2026-12-15)

No significant changes.


## 3.13.2 (2026-12-15)


### Bugfix

- Update to kitconcept.core 2.2.2 and Plone 6.2.4. Includes security fixes. @davisagli 

## 3.13.1 (2026-12-10)


### Bugfix

- Show a clear error when the website sender address is missing. @iRohitSingh 

## 3.13.0 (2026-12-10)


### Feature

- Added a private Dashboard content type with its own one-state workflow and a `@dashboard` service that creates it inside the user's Person. @iFlameing 
- Added notifications for due reviews, delegated reviews and feedback. @iFlameing 
- Added the `last_change_note` catalog metadata column with the newest change note. @iFlameing 


### Bugfix

- Allow Site Administrators to create, update and delete taxonomies through the `@taxonomy` endpoints, which required the Manager role. @sneridagh [#881](https://github.com/kitconcept/kitconcept.intranet/issue/881)
- Clicking a keyword lists only the pages with that keyword again, also after changing the sort order: update kitconcept.solr and the Solr image to 3.0.0a4. https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/885 @reekitconcept [#885](https://github.com/kitconcept/kitconcept.intranet/issue/885)
- Fixed saving a content type layout in the types control panel. @iFlameing 
- Inline tasks, the example content and the demo content helpers use the `main` region of wiki pages (`@type: plate`), and still read the legacy `__somersault__` block of pages not migrated yet. Without it, the tasks of pages saved by the new editor or migrated by the kitconcept.plate upgrade step were no longer indexed. @sneridagh 
- Show a specific feedback error when no mail server is configured. @iRohitSingh 
- Use cataloged timestamps when creation, effective, or modification date metadata is missing from content listings. 


### Internal

- Updated kitconcept.plate to 1.0.0a44. Its 1.0.0a43 upgrade step moves the Plate document of wiki pages to the `main` region with `@type: plate`. @sneridagh 
- Updated kitconcept.plate to 1.0.0a45. @sneridagh 
- Updated kitconcept.plate to 1.0.0a47. @sneridagh 
- Updated kitconcept.voltolighttheme to 8.3.0, whose demo content has the Infobox block page that VLT's shared acceptance tests check. @sneridagh 

## 3.12.1 (2026-11-25)


### Bugfix

- On restricted sites, Managers and Site Administrators get access to the site root again, and content created under a role adopted by a logged-in user is recorded with that user as the workflow actor. Sites are upgraded automatically, and the upgrade only changes restricted sites. @ericof 


### Internal

- Add example content pages created by users without portraits @iRohitSingh 

## 3.12.0 (2026-11-24)


### Internal

- Update kitconcept.core to 2.2.1, kitconcept.voltolighttheme to 8.1.5, pas.plugins.oidc to 2.1.0 and pas.plugins.authomatic to 3.1.0. @sneridagh 

## 3.11.0 (2026-11-20)


### Feature

- Watch content: watch emails now go through the MailHost's transactional queue instead of being sent after commit with `immediate=True`, the notifier keeps a reference to the changed object instead of looking it up again by UID, and `notifications_paused()` now also stops watch emails, so batch jobs don't email the watchers. https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/854 @sneridagh 


### Bugfix

- Pin plone.restapi to 10.3.0. @sneridagh 
- Update `collective.taxonomy` to 4.1.1: changing the field prefix no longer leaves a listing criterion that returns all content, saving the taxonomy settings no longer empties the index, content is reindexed when terms are deleted or moved, and the taxonomy description is stored instead of showing the site description. @sneridagh 


### Internal

- Add example content of users without the portrait image @iRohitSingh [#602](https://github.com/kitconcept/kitconcept.intranet/issue/602)

## 3.10.0 (2026-11-17)


### Feature

- Example content: the Wiki Page "Tabellenbreiten" in the GreenCat workspace shows every width a wiki table can have, one table per case (text width, Medium, Wide, Full width, a custom width set by the resize handle, a centred table, a table wider than the page) and links to the other table demo pages; created by the distribution post handler on new sites (existing demo pages are kept) and by `scripts/table_demo_content.py` (REST) on existing sites. The script now also creates the CSV table demo and replaces a demo page that is locked in the editor. https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/827 @reekitconcept [#827](https://github.com/kitconcept/kitconcept.intranet/issue/827)
- Add `collective.taxonomy` 4.1.0 to the distribution, installed by default and via an upgrade step on existing sites. @sneridagh 
- Added a notification center (MVP): the content's authors are notified about likes, edits and workflow transitions, via the new `@notifications` and `@notifications-settings` REST services. The `enable_notification_center` setting in the Intranet Settings turns it on or off; it's on for new sites and turned off when upgrading. Scripts can pause it with `notifications_paused()`. The example content includes demo activity for `a.becker`, and `make notifications-demo` resets it. @sneridagh 
- Watch content: logged-in users can watch a content item and get an email when a published version of it changes. Adds the `@watch` service, the `watchers` index, the "Watched by me" listing criterion and the "Enable Watching Content" setting. @sneridagh 

## 3.9.0 (2026-11-16)

No significant changes.


## 3.8.0 (2026-11-12)


### Bugfix

- Update to kitconcept.core 2.1.2 and Plone 6.2.3. @davisagli 


### Internal

- Acceptance backend: pass the robot server its listener port as `LISTENER_PORT` (the variable it reads); `LISTEN_PORT` was ignored. @reekitconcept 

## 3.7.0 (2026-11-05)


### Feature

- Add kitconcept.maintenancebanner add-on. (Note: Run the upgrade steps for kitconcept.intranet to install it.) @Tishasoumya-02 
- Update kitconcept.plate to 1.0.0a39. Improves email notifications for mentions. @davisagli 


### Bugfix

- Exclude mentioned users from extracted task text while retaining task assignees. 
- Fixed broken mention portraits in the example content, which pointed to `localhost:3000`. @iFlameing 
- Include the portrait of creators (byline), CLM authors, responsible and feedback persons (clm) and task assignees, so person pills show the placeholder avatar instead of a broken image for users without a portrait. @iFlameing 
- Update to kitconcept.plate 1.0.0a40. Fixes i18n. @davisagli 


### Internal

- Wiki demo content: the six-column budget table of "Projektbudget 2026" is shown wide; the `table()` helper takes a `width`. @reekitconcept [#823](https://github.com/kitconcept/kitconcept.intranet/issue/823)
- Wiki table demo content: the budget table uses the new "Medium" width step. @reekitconcept [#825](https://github.com/kitconcept/kitconcept.intranet/issue/825)

## 3.6.1 (2026-10-26)


### Bugfix

- Update to Plone 6.2.2.1. This includes security fixes for certifi, pip, plone.app.content, and Pillow. @davisagli 

## 3.6.0 (2026-10-23)

No significant changes.


## 3.5.0 (2026-10-22)


### Feature

- Bump `kitconcept.keywordmanager` version to 1.0.0a4. @jnptk 


### Internal

- Update kitconcept.plate to 1.0.0a38, which adds the `@inline-comments` REST service. @sneridagh 
- Update kitconcept.voltolighttheme to 8.1.2. @sneridagh 

## 3.4.0 (2026-10-19)

No significant changes.


## 3.3.0 (2026-10-13)


### Feature

- Example content: the budget demo page "Projektbudget 2026" ships its "Gesamt" row as footer row with sum cells; the wiki content helper takes a footer row with Sum cells. @reekitconcept [#750](https://github.com/kitconcept/kitconcept.intranet/issue/750)
- Add `@type-workflow` endpoint to change workflows per content type. @jnptk 
- Set the password of all example content demo users to `password`, documented them in the README, made Anna Becker, Clara Nguyen and Max Berger Site Administrators, and completed the missing profile data of the demo persons. @sneridagh 


### Bugfix

- Use the default list layout for the Persons tab in the Solr search results. @danalvrz 


### Internal

- Update kitconcept.plate to 1.0.0a37 and kitconcept.voltolighttheme to 8.1.0. @iFlameing 
- Update kitconcept.voltolighttheme to 8.1.1. @sneridagh 

## 3.2.0 (2026-10-13)


### Feature

- Add a path restriction setting for each content type in the types control panel. @davisagli [#553](https://github.com/kitconcept/kitconcept.intranet/issue/553)
- Example content: the GreenCat workspace gets a CSV file ("Projektbudget 2026 (CSV)") and the Wiki Page "Projektbudget aus CSV-Datei" that shows it with the new CSV table block. @reekitconcept [#751](https://github.com/kitconcept/kitconcept.intranet/issue/751)
- Add "implicitly addable" setting to the types control panel. @davisagli 
- Add example of Table variation for Listing Block. @danalvrz 
- Index Plate todo items as Inline Tasks with assignment, workspace and assignee display names, due dates, completion timestamps, and searchable text. @davisagli 
- Update kitconcept.keywordmanager to 1.0.0a3. @jnptk 

## 3.1.0 (2026-10-08)


### Feature

- Add `plone.recyclebin` to the distribution and install its default profile on new and upgraded sites. [#691](https://github.com/kitconcept/kitconcept.intranet/issue/691)
- History diff demo page: blocks are stored the way the editor stores them (width on every block, no list start of 1, a quote instead of a wide paragraph), so an edit in the editor shows only the real change in the diff. @reekitconcept [#714](https://github.com/kitconcept/kitconcept.intranet/issue/714)
- Add `kitconcept.keywordmanager` package. @jnptk 


### Internal

- Update kitconcept.plate to 1.0.0a32. @sneridagh 
- Update kitconcept.plate to 1.0.0a33. @sneridagh 
- Update kitconcept.plate to 1.0.0a34. @sneridagh 
- Update kitconcept.plate to 1.0.0a35. @sneridagh 
- Update kitconcept.plate to 1.0.0a36. @sneridagh 

## 3.0.3 (2026-10-02)


### Feature

- Two wiki-table demo pages ("Projektbudget 2026", "Teilnehmende Konsortialtreffen") in the GreenCat workspace, created by the distribution post handler on new sites and by `scripts/table_demo_content.py` (REST) on existing sites. Wiki Pages created by the demo-content code now carry the title block the editor expects; the history-diff demo page could not be saved in the editor before. @reekitconcept [#655](https://github.com/kitconcept/kitconcept.intranet/issue/655)
- The wiki-table demo page "Teilnehmende Konsortialtreffen" gets a list of open items for sorting and filtering and a meeting agenda with a merged cell; `scripts/table_demo_content.py` recreates both demo pages on existing sites. @reekitconcept [#666](https://github.com/kitconcept/kitconcept.intranet/issue/666)


### Internal

- Update @kitconcept-volto-solr to 3.0.0-alpha.3. @iRohitSingh [#solr-3.0.0a3](https://github.com/kitconcept/kitconcept.intranet/issue/solr-3.0.0a3)
- Update the backend to kitconcept.plate 1.0.0a30. @reekitconcept [#360](https://github.com/kitconcept/kitconcept.intranet/issue/360)
- The REST scripts `scripts/table_demo_content.py` and `scripts/diff_demo_content.py` use `requests` through a shared client, `kitconcept.intranet.utils.plone_client`, and send a browser User-Agent, because sites behind Cloudflare (the kitconcept cluster) block bot-like ones; override it with `--user-agent` or `$PLONE_CLIENT_USER_AGENT`. @reekitconcept 


### Tests

- Add `scripts/export_acceptance_fixtures.py`, which exports the wiki table and history diff demo content as JSON fixtures for the Playwright acceptance tests. @reekitconcept [#667](https://github.com/kitconcept/kitconcept.intranet/issue/667)

## 3.0.2 (2026-09-22)


### Feature

- History-diff demo page "Jour fixe KW 38": created with four versions and change notes by the distribution post handler on new sites, and by `scripts/diff_demo_content.py` (REST) on existing sites. @reekitconcept [#642](https://github.com/kitconcept/kitconcept.intranet/issue/642)

## 3.0.1 (2026-09-18)


### Internal

- Update to core 2.1.0 @sneridagh 

## 3.0.0 (2026-09-17)


### Feature

- Sync the `/personen` persons with Plone users in the example content: add the missing Jutta Halmbach person (with portrait), assign usernames to the persons that had none, and seed the matching member accounts in `principals.json` so every person profile has a user (Max Berger included) and a portrait via `sync_person_portraits`. Also reassign the example content authored by `admin` randomly among `a.becker`, `m.berger` and `c.nguyen`. @sneridagh [#502](https://github.com/kitconcept/kitconcept.intranet/issue/502)


### Internal

- Update VLT final and core (Plone 6.2.2). @sneridagh 
- Update k.core @Tishasoumya-02 
- Update the backend to kitconcept.plate 1.0.0a28. @iFlameing 

## 3.0.0a5 (2026-09-11)


### Feature

- Populate Plone user portraits from the images of associated Person profiles when installing the example content. @sneridagh 


### Bugfix

- Standardize German Content Lifecycle Management labels and show the behavior's full name in the edit form. @sneridagh [#622](https://github.com/kitconcept/kitconcept.intranet/issue/622)
- Expose configured feedback-person metadata through the CLM expansion. @sneridagh 
- Show every configured CLM author in the content information and expose the person metadata required by the frontend. @sneridagh 


### Internal

- Upgrade kitconcept.core to 2.0.0b7 and Volto Light Theme to 8.0.0a32. @sneridagh 

## 3.0.0a4 (2026-09-10)


### Feature

- Update kitconcept.solr to 3.0.0a2 (suggestions include images by default). @reebalazs [#570](https://github.com/kitconcept/kitconcept.intranet/issue/570)
- New vocabulary kitconcept.intranet.vocabularies.creators: users who created content on the site (unique catalog Creator values with resolved full names), the data source for the search dialog's "Created by" filter. @reebalazs 


### Bugfix

- Fix the content review reminder email body: render the last-updated value as a date instead of the object repr, and add proper line and paragraph breaks (English and German) so the message is no longer a single run-on block. [#486](https://github.com/kitconcept/kitconcept.intranet/issue/486)
- Update kitconcept.solr to 3.0.0a1 (AI answers no longer cite context-less documents such as Images as sources). @reebalazs [#570](https://github.com/kitconcept/kitconcept.intranet/issue/570)
- Activate Solr during site creation only when the site was created with Solr support, and reindex the site in the same pass -- including the RAG chunks when AI search is enabled -- so search works without a manual reindex. @ericof 
- Give the two OpenStreetMap maps blocks on the QA maps page unique titles, so their iframes have unique title attributes (a11y frame-title-unique). 
- Remove the obsolete ``/features/block`` example branch while retaining the QA block fixtures. @sneridagh 


### Internal

- Adjust QA example content: rename QA section to "Quality Assurance", add missing block descriptions (banner, carousel, form, logos, rss), fix broken logo image references, add banner variations, add grey background variants (carousel, form, event calendar, maps) and an OpenStreetMap example to the maps block. 

## 3.0.0a3 (2026-08-27)


### Internal

- Update the backend to kitconcept.plate 1.0.0a24. @sneridagh 

## 3.0.0a2 (2026-08-26)

No significant changes.


## 3.0.0a1 (2026-08-24)


### Breaking

- Intranet v3 first iteration. @sneridagh [#399](https://github.com/kitconcept/kitconcept.intranet/issue/399)


### Feature

- Upgrade to use @kitconcept/volto-plate 1a20, with the new suggestions/comments. @sneridagh [#421](https://github.com/kitconcept/kitconcept.intranet/issue/421)
- Add Content Lifecycle Management at the end of the page @iRohitSingh [#431](https://github.com/kitconcept/kitconcept.intranet/issue/431)
- Restrict access to the intranet through permissions declared in `rolemap.xml` instead of binding a workflow to the Plone Site content type. An upgrade step updates existing sites. @ericof [#479](https://github.com/kitconcept/kitconcept.intranet/issue/479)
- Added a new `Subsite` content type, a folderish container acting as a navigation root, with its own header, footer, navigation and breadcrumbs. @ericof [#494](https://github.com/kitconcept/kitconcept.intranet/issue/494)
- Use the released kitconcept.solr==3.0.0a0 from PyPI (with AI/RAG search support) instead of the pinned git revision. @reebalazs [#595](https://github.com/kitconcept/kitconcept.intranet/issue/595)
- Add the AI search (RAG) test corpus as an optional second content set (backend/src/kitconcept/intranet/distributions/intranet/ai-content): a curated German knowledge corpus from the intranet demo site with golden questions, import-ai-content/update-ai-content make targets and demo-password alignment. Not imported by default; requires a fresh site without the standard example content. @reebalazs 
- Added the CLM (lifecycle management) fields to News Item and Event. @iFlameing 
- Added the CLM (lifecycle management) fields to Workspace and Wiki Page, and installed plone.app.iterate for working copy support. @iFlameing 
- Update to Volto 19.3.0, VLT 8a31 and volto-plate 1a21. @sneridagh 


### Bugfix

- Fixed the Person serializer to show the back button and able to add Image and file content type. @iFlameing [#467](https://github.com/kitconcept/kitconcept.intranet/issue/467)
- Enable edit-time versioning (`at_edit_autoversion` policy) for the `WikiPage` and `Workspace` content types so their history view records an entry for every edit. @iFlameing [#550](https://github.com/kitconcept/kitconcept.intranet/issue/550)
- Pin kitconcept.solr to a revision instead of the branch: backend, frontend and the solr image. Includes the Plate RAG chunking fix (kitconcept.solr#112). @reebalazs 
- Updated to latest @kitconcept/volto-plate. @sneridagh

  See https://github.com/kitconcept/volto-plate/releases/tag/1.0.0a19 


### Internal

- Add Example content for Workspaces @iRohitSingh [#418](https://github.com/kitconcept/kitconcept.intranet/issue/418)
- Add example content of Wiki Page Meeting Notes @iRohitSingh [#435](https://github.com/kitconcept/kitconcept.intranet/issue/435)
- Add example content of Meeting Notes and Wiki Page @iRohitSingh [#447](https://github.com/kitconcept/kitconcept.intranet/issue/447)
- Update example content of Meeting Notes Wiki Page @iRohitSingh [#454](https://github.com/kitconcept/kitconcept.intranet/issue/454)
- Add example content of wikipage in workspaces @iRohitSingh [#465](https://github.com/kitconcept/kitconcept.intranet/issue/465)
- Fix broken footer link and update banner block example content @iRohitSingh [#470](https://github.com/kitconcept/kitconcept.intranet/issue/470)
- Depend on the released `kitconcept.plate` 1.0.0a23 from PyPI instead of the source distribution vendored in `container/`. @ericof [#593](https://github.com/kitconcept/kitconcept.intranet/issue/593)
- Derive the backend Makefile settings (container image name, package name, Python and base package versions, example content path) from `uvx repoplone settings dump`, and fail early when `jq` is missing or the settings payload is empty. @ericof 
- Move the AI search (RAG) test corpus out of the distributed package into `backend/example_content/ai-content` and exclude `example_content` from the sdist. The corpus is copied into `/import` in the backend container image. @ericof 
- Update the kitconcept-solr pin to the current feature-ai-rag tip (hybrid retrieval and latest fixes included in CI and deployments). @reebalazs 
- Update the kitconcept-solr pin to the feature-ai-rag tip with the local-scoping support (@solr-suggest path_prefix), required by the workspace-scope tests and the deployment. @reebalazs 
- Update volto-plate to latest one. @iFlameing 


### Tests

- Upgrade pytest-plone to version 1.1.0 and drop the now-redundant local test fixtures. @ericof [#463](https://github.com/kitconcept/kitconcept.intranet/issue/463)

## 2.0.0a17 (2026-06-12)


### Bugfix

- Update kitconcept.solr to 2.0.0a14 @iRohitSingh 
- VLT 8a30 and Volto 19.1.4
  See https://github.com/plone/volto/releases/tag/19.1.4
  See https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a30 @sneridagh 

## 2.0.0a16 (2026-06-09)


### Bugfix

- Add missing translation for Responsibilities tab in Person profile. @danalvrz 
- Update to VLT and Volto 19.1.2. @sneridagh

  See https://github.com/plone/volto/releases/tag/19.1.2
  See https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a29 

## 2.0.0a15 (2026-05-12)


### Bugfix

- Update to kitconcept.voltolighttheme 8.0.0a27 (fix for redirect regression).
  @davisagli 

## 2.0.0a14 (2026-05-12)


### Bugfix

- Update to VLT 8a26.
  https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a26 @sneridagh 

## 2.0.0a13 (2026-05-06)


### Bugfix

- Fix the version of plone.app.querystring. @davisagli 

## 2.0.0a12 (2026-05-06)


### Bugfix

- Fix link to location from Event view. @davisagli 
- Update to Volto 19a33 and core2a16.
  https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a15
  https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a16 @sneridagh 

## 2.0.0a11 (2026-04-30)


### Breaking

- Migrate storage of location_reference and organisational_unit_reference fields to make them language-independent.
  There is an upgrade step which must be run to update existing content. @davisagli [#286](https://github.com/kitconcept/kitconcept.intranet/issue/286)


### Feature

- Use vocabularies for location and organisational unit search facets. @reebalazs [#286](https://github.com/kitconcept/kitconcept.intranet/issue/286)


### Bugfix

- Update to core 2a14 and vlt8a21 and Volto 19a29.
  See:
  https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a14
  https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a20
  https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a21
  @sneridagh 
- Upgrade to Volto 19a32 and VLT 8a24.
  https://github.com/plone/volto/releases/tag/19.0.0-alpha.31
  https://github.com/plone/volto/releases/tag/19.0.0-alpha.32
  https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a22
  https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a23
  https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a24 @sneridagh 

## 2.0.0a10 (2026-03-14)


### Feature

- Add kitconcept.contactblock. @iFlameing 


### Bugfix

- Add missing upgrade file(v20260217001) in upgrades/configure.zcml. @iFlameing 
- Update core 2a13 and vlt2a18. @sneridagh
  See:
  https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a13
  https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a18 
- Update to collective.solr 10.1.1 (fixes edge case with pagination). @davisagli 

## 2.0.0a9 (2026-03-05)


### Feature

- Update to VLT 8a17.
  See https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a17 @sneridagh [#vlt8a17](https://github.com/kitconcept/kitconcept.intranet/issue/vlt8a17)
- Added command for upgrading dependencies. @davisagli @sneridagh [#333](https://github.com/kitconcept/kitconcept.intranet/issue/333)
- Add current user querystring operation. @danalvrz 
- Add room and building facet fields for person solr search. @danalvrz 
- Update kitconcept-core to 2.0.0a12. @iFlameing 


### Bugfix

- Fix initial kitconcept.solr search config in newly created sites. @davisagli 


### Internal

- Support optional instance-local.yaml in the backed to override cookiecutter zope settings on a development install. @fredvd [#225](https://github.com/kitconcept/kitconcept.intranet/issue/225)
- Improve example content of Personalized Listings @iRohitSingh [#338](https://github.com/kitconcept/kitconcept.intranet/issue/338)
- Added more pt-br translations. @humanaice 
- Install kitconcept.solr by default for local development. @danalvrz 

## 2.0.0a8 (2026-02-05)


### Bugfix

- See https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a14 @sneridagh 


### Internal

- Add example content for Passive Targteing feature @iRohitSingh [#309](https://github.com/kitconcept/kitconcept.intranet/issue/309)
- Show intranet header in accpetance tests. @davisagli 

## 2.0.0a7 (2026-01-27)


### Feature

- Add Responsibilities field to Person content type. @danalvrz 


### Bugfix

- Update the footer colophon text in example content. @iFlameing 

## 2.0.0a6 (2026-01-26)


### Internal

- Resize images in the example content. @sneridagh [#305](https://github.com/kitconcept/kitconcept.intranet/issue/305)
- Regenerated .pot files (no string changes). @danalvrz 
- Update to k.core 2a9:
    https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a9 @sneridagh 

## 2.0.0a5 (2026-01-15)


### Internal

- Fixed bug where markdown inline links in descriptions are rendered as a separate paragraph @jackahl
  Use the CSS prop --breadcrumbs-foregound for breadcrumbs links as default, with --link-foreground-color as fallback. @danalvrz
  Removed `Contents` shadow in favor of the core implementation. @sneridagh
  New reindex script @davisagli @jnptk 

## 2.0.0a4 (2026-01-14)


### Breaking

- Convert organisational unit and location behaviors to support multiple values. There is an upgrade step which must be run to update existing content and indexes. @davisagli 


### Bugfix

- Fixed sticky menu cut off at the bottom on smaller screens @iRohitSingh
  Fixed double navigation in cards that contains inner links in its body. @sneridagh
  Fixed rearrangement of files in drag-and-drop of folderish content. @Tishasoumya-02 


### Internal

- Add example content for differentiate between technical and user-facing example content
  @iRohitSingh 

## 2.0.0a3 (2025-12-16)


### Feature

- Add option to sort listing blocks by user relevance (when solr is enabled). @davisagli [#207](https://github.com/kitconcept/kitconcept.intranet/issue/207)


### Bugfix

- Update to kitconcept.core 2.0.0a6 (rename Path criteria, fix validation of Person username). @davisagli 


### Internal

- Update kitconcept.solr to 2.0.0a8. @reebalazs 

## 2.0.0a2 (2025-12-09)


### Bugfix

- Update to core 2a5.
  https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a5 @sneridagh 

## 2.0.0a1 (2025-12-01)


### Bugfix

- Update kitconcept.solr to 2.0.0.a6 @reebalazs 


### Internal

- Hide secondary logo in mobile. Fixed teaser description update problem. Update core 2a4. @sneridagh 

## 2.0.0a0 (2025-11-13)


### Breaking

- Renamed code related to content lifecycle management from LCM to CLM. @iFlameing [#240](https://github.com/kitconcept/kitconcept.intranet/issue/240)
- Update to use Volto 19 and VLT 8. @sneridagh 


### Feature

- Add backend for content ratings, and enable discussion and ratings for the Page content type. @iFlameing [#185](https://github.com/kitconcept/kitconcept.intranet/issue/185)
- Add service for feedback form. @iFlameing [#240](https://github.com/kitconcept/kitconcept.intranet/issue/240)
- Add votes behaviour to all default Plone content type. @iFlameing 


### Bugfix

- Activate solr when creating a site with the setup_solr option enabled. @davisagli 


### Internal

- Update to Volto 19a13 VLT 8a6. @sneridagh [#282.vlt8a6volto19a13](https://github.com/kitconcept/kitconcept.intranet/issue/282.vlt8a6volto19a13)
- Enable solr by default in the beispiele image. @davisagli 
- Enable solr for demo site. @davisagli 
- Several fixes - Update Volto 18.29.0 and vlt 7.5.1. @sneridagh 

## 1.0.0b15 (2025-10-08)


### Bugfix

- Update to coreb5. @sneridagh 

## 1.0.0b14 (2025-10-07)


### Bugfix

- Fix phone icon not horizontally centered in the sticky menu. @tisto [#153](https://github.com/kitconcept/kitconcept.intranet/issue/153)
- Several fixes. Update to coreb4. @sneridagh [#265](https://github.com/kitconcept/kitconcept.intranet/issue/265)

## 1.0.0b13 (2025-10-01)

No significant changes.


## 1.0.0b12 (2025-10-01)


### Bugfix

- Added smartTextRenderer, fix icons in calendar, fix low res images in cards, fix regression in teasers in edit mode. @sneridagh 

## 1.0.0b11 (2025-09-29)


### Bugfix

- Update kitconcept.core to 1.0.0b1. @iFlameing [#258](https://github.com/kitconcept/kitconcept.intranet/issue/258)
- Fixed CSS issue with top blocks. Upgrade to core 1b2 (Volto 18.27.2 and VLT 7.1.0) @sneridagh 


### Internal

- Update example content. Use German names, fix multiple smaller issues. @tisto [#259](https://github.com/kitconcept/kitconcept.intranet/issue/259)

## 1.0.0b10 (2025-09-25)

No significant changes.


## 1.0.0b9 (2025-09-25)


### Bugfix

- Add Person job title to catalog metadata and default summary fields.
  There is an upgrade step to update the catalog.
  @davisagli 
- Include academic title in Person content title.
  There is an upgrade step to enable this and reindex existing Person content.
  @davisagli 
- Reset teaser button fix. Update to core 1b0. @sneridagh 


### Internal

- Add example content of volto form block and update example content of
  Person Profile @iRohitSingh [#244](https://github.com/kitconcept/kitconcept.intranet/issue/244)
- Add three location example content objects [#246](https://github.com/kitconcept/kitconcept.intranet/issue/246)
- Add job titles to person example content @tisto [#254](https://github.com/kitconcept/kitconcept.intranet/issue/254)
- Update to kitconcept.voltolighttheme 7.0.0b7 and kitconcept.core 1.0.0a31. @davisagli 

## 1.0.0b8 (2025-09-22)


### Feature

- Add a new behavior `kitconcept.intranet.person` with fields academic_title, job_title, department. @ericof [#134](https://github.com/kitconcept/kitconcept.intranet/issue/134)
- Add organisational_unit and location behaviors to Person content type. @iFlameing [#174](https://github.com/kitconcept/kitconcept.intranet/issue/174)
- Add german translation. @iFlameing [#176](https://github.com/kitconcept/kitconcept.intranet/issue/176)
- Add lcm behaviour and lcm service for inheritance. @iFlameing. [#178](https://github.com/kitconcept/kitconcept.intranet/issue/178)
- Added `kitconcept.person_squared_images` control panel setting for supporting person squared images option. @sneridagh [#181](https://github.com/kitconcept/kitconcept.intranet/issue/181)
- Add support for an autocomplete livesearch widget @reebalazs [#191](https://github.com/kitconcept/kitconcept.intranet/issue/191)
- Use new image field for persons. Upgrade to Plone 6.1.2, core 1a21, VLT7a26. @sneridagh [#201](https://github.com/kitconcept/kitconcept.intranet/issue/201)
- Add German and Brazilian Portuguese translation support. @ericof 
- Add IFrame block example content and IFrane allowed domains setting. @danalvrz 
- Add RSS service for RSS block. @danalvrz 
- Add a `byline` expander with details about the content creators for the byline. @davisagli 
- Create new sites in German by default. @davisagli 
- Implement SOLR support using kitconcept.solr. @ericof 
- Move the person square control panel field to have a dropdown, in order for it to be future proof. @sneridagh 
- Update kitconcept to 1.0.0a29 version. @iFlameing 


### Bugfix

- Fix site language settings not being honored. @ericof [#133](https://github.com/kitconcept/kitconcept.intranet/issue/133)
- Move Location and Organisational Unit fields to Categorization fieldset. @davisagli [#139](https://github.com/kitconcept/kitconcept.intranet/issue/139)
- Several misc fixes. Update to core 1a18 and VLT 7a25. @sneridagh [#196](https://github.com/kitconcept/kitconcept.intranet/issue/196)
- Change the Person `department` field to use Textarea instead of input. @iFlameing [#236](https://github.com/kitconcept/kitconcept.intranet/issue/236)
- Add missing translations. Includes updating to Volto 18.26.0, VLT 7.0.0b2, and kitconcept-core 1.0.0a25. @davisagli 
- Adjust Person schema. @davisagli 
- Change name of person_picture_aspect_ratio setting. @sneridagh 
- Fix registry settings after site creation. @ericof 
- Fix setting the logo on the Plone site root `logo` field. @ericof 
- Fixed CSS problem in Search block. @sneridagh 
- Fixed problem with Person still showing blocks. Update core to 1a27. @sneridagh 
- Fixed regression in person grid teasers in edit mode. @sneridagh 
- Fixed slider flag position in simple variant, and calendar block icon. @sneridagh 


### Internal

- Add Solr startup scripts for development. @ericof [#108](https://github.com/kitconcept/kitconcept.intranet/issue/108)
- Upgrade collective.person to version 1.0.0b1. @ericof [#134](https://github.com/kitconcept/kitconcept.intranet/issue/134)
- Update example content of grid block @iRohitSingh [#171](https://github.com/kitconcept/kitconcept.intranet/issue/171)
- Add example content for list with date variation for listing block @Tishasoumya-02 [#177](https://github.com/kitconcept/kitconcept.intranet/issue/177)
- Update example content of image block @iRohitSingh [#182](https://github.com/kitconcept/kitconcept.intranet/issue/182)
- Revert all the changes of feedback form. @iFlameing [#198](https://github.com/kitconcept/kitconcept.intranet/issue/198)
- Add example content of location content type @iRohitSingh [#202](https://github.com/kitconcept/kitconcept.intranet/issue/202)
- remove one empty h2 from example content @jackahl [#203](https://github.com/kitconcept/kitconcept.intranet/issue/203)
- Fix example content of person @iRohitSingh [#208](https://github.com/kitconcept/kitconcept.intranet/issue/208)
- Example content update: preview_image and description; remove duplicate images; polish slider block page. [#219](https://github.com/kitconcept/kitconcept.intranet/issue/219)
- Add white Plone logo to the footer. [#226](https://github.com/kitconcept/kitconcept.intranet/issue/226)
- Fix A11y headlines Unique headings in example content @iRohitSingh [#227](https://github.com/kitconcept/kitconcept.intranet/issue/227)
- Make all headings and ids in accordion example content unique @jackahl [#229](https://github.com/kitconcept/kitconcept.intranet/issue/229)
- Update example content of grid text @iRohitSingh [#231](https://github.com/kitconcept/kitconcept.intranet/issue/231)
- Remove the features transfered already to k.core. @sneridagh [#240](https://github.com/kitconcept/kitconcept.intranet/issue/240)
- Add RSS block example content @iRohitSingh 
- Add example content for Organisational Unit, Location content, Person content and listing criteria for them. @iFlameing 
- Add example content for organisational unit. @tisto 
- Fix the upgrade steps source and destination field. @iFlameing 
- Update example content , remove separator blocks from in-between teaser blocks @Tishasoumya-02 
- Update simple-slider example content and fix the remoteUrl which gets appended by /nohost/plone on updating example content @Tishasoumya-02 

## 1.0.0b7 (2025-08-05)


### Feature

- Added behavior for configuring blocks through the web. @sneridagh [#151](https://github.com/kitconcept/kitconcept.intranet/issue/151)
- Add organisational Unit content type. @iFlameing [#169](https://github.com/kitconcept/kitconcept.intranet/issue/169)
- Add Location content type. @iFlameing 
- Add `kitconcept.intranet.location` behavior. @iFlameing 
- Add `kitconcept.intranet.vocabularies.location` vocabulary. @iFlameing 


### Internal

- Add an event content type with same start and end date. @iFlameing [#149](https://github.com/kitconcept/kitconcept.intranet/issue/149)
- Publish example content. @sneridagh [#155](https://github.com/kitconcept/kitconcept.intranet/issue/155)
- Update example content of carousel block. @iRohitSingh [#157](https://github.com/kitconcept/kitconcept.intranet/issue/157)
- Update to latest VLT 7a19 and core 1a15. @sneridagh [#161](https://github.com/kitconcept/kitconcept.intranet/issue/161)
- Update example content. @iRohitSingh [#167](https://github.com/kitconcept/kitconcept.intranet/issue/167)
- Polish features section; move images to images folder; cleanup; reorder top-level entries. @tisto [#168](https://github.com/kitconcept/kitconcept.intranet/issue/168)


### Test

- Add kitconcept.intranet.testing.A11Y_TESTING fixture to be used with A11y tests. @ericof 
- Update Dockerfile.acceptance to be used in GHA. @ericof 

## 1.0.0b6 (2025-07-17)


### Feature

- Example content for Event Calendar. @iFlameing [#140](https://github.com/kitconcept/kitconcept.intranet/issue/140)


### Internal

- Fix acceptance fixture. @iRohitSingh @sneridagh [#137](https://github.com/kitconcept/kitconcept.intranet/issue/137)
- Remove temporarily unit tests related to content creation. @sneridagh [#137](https://github.com/kitconcept/kitconcept.intranet/issue/137)
- Added VLT example content under `/features/examples`. @sneridagh [#138](https://github.com/kitconcept/kitconcept.intranet/issue/138)
- Added new event calendar block.
  Added `footer_main_logo_inversed` image field to kitconcept.footer behavior, and related frontend code.
  Several fixes.
  Update to core 1a12. @sneridagh 
- Update to core 1a13. @sneridagh 


### Test

- Implement robotframework support for acceptance tests. @ericof 

## 1.0.0b5 (2025-06-30)


### Bugfix

- Fixed `remove-data` command. @sneridagh 
- Several bugfixes. Update to Volto 18.23.0 and kitconcept.core 1.0.0a9. @sneridagh 
- Update to kitconcept.core 1.0.0a10. @sneridagh 
- Update to kitconcept.core 1.0.0a11. @sneridagh 


### Internal

- Add example content of people, event and news item content type @iRohitSingh 


### Test

- Speedup test run. @ericof 

## 1.0.0b4 (2025-06-10)


### Bugfix

- Remove behaviors, since they are set in core. @sneridagh 


### Internal

- Add example content of Sticky menu ,Person content type and update footer example
  content and background color @iRohitSingh 
- Adds test to /@system get endpoint. @ericof 
- Update to kitconcept/core 1.0.0a8. @sneridagh 

## 1.0.0b3 (2025-05-23)


### Feature

- Support external authentication with pas.plugins.oidc and pas.plugins.authomatic. @ericof [#101](https://github.com/kitconcept/kitconcept.intranet/issue/101)
- Site creation form now allows you to select which type of authentication do you want to setup. @ericof 


### Bugfix

- Development: Fixed typos in backend/Makefile that prevented the creation of new sites. @ericof 


### Internal

- Moved c.person to k.core. @sneridagh 
- Upgrade kitconcept.core to version 1.0.0a5. @ericof 

## 1.0.0b2 (2025-05-15)


### Feature

- Upgrade kitconcept.core to version 1.0.0a3. @ericof 

## 1.0.0b1 (2025-05-13)


### Breaking

- The adoption of kitconcept.core breaks existing installations. Please refer to the documentation about how to migrate to this new version. @ericof 


### Feature

- Added control panel for global project intranet settings. @sneridagh [#98](https://github.com/kitconcept/kitconcept.intranet/issue/98)
- Use kitconcept.core version 1.0.0a2 @ericof 


### Internal

- Added missing update of `uv.lock`. @sneridagh 
- Pin Python version to 3.12 @ericof 

## 1.0.0a18 (2025-05-07)


### Internal

- Force Intranet header and intranet flag default content in example content. @sneridagh [#91](https://github.com/kitconcept/kitconcept.intranet/issue/91)
- Upgrade to VLT 6.0.0a24. @sneridagh 

## 1.0.0a17 (2025-04-02)


### Bugfix

- Container: Keep python packages installed by plone/server-builder image. @ericof [#89](https://github.com/kitconcept/kitconcept.intranet/issue/89)

## 1.0.0a16 (2025-04-02)

No significant changes.


## 1.0.0a15 (2025-04-02)


### Feature

- Upgrade Products.CMFPlone to version 6.1.1 @ericof [#86](https://github.com/kitconcept/kitconcept.intranet/issue/86)
- Force kitconcept.voltolighttheme version 6.0.0a21 @ericof 

## 1.0.0a14 (2025-04-02)

No significant changes.


## 1.0.0a13 (2025-04-01)

No significant changes.


## 1.0.0a12 (2025-03-25)


### Bugfix

- Fix hatchling packaging issue with building wheels. @ericof 

## 1.0.0a11 (2025-03-24)

No significant changes.


## 1.0.0a10 (2025-03-21)


### Breaking

- Upgrade to split customization behavior in several ones, and renamed them to use `voltolightheme`. @sneridagh [#77](https://github.com/kitconcept/kitconcept.intranet/issue/77)


### Feature

- Use released version of `kitconcept.voltolightheme`. @sneridagh [#77](https://github.com/kitconcept/kitconcept.intranet/issue/77)
- Remove local development of the customization behaviors after transfer them to `kitconcept.voltolightheme`. @sneridagh [#77](https://github.com/kitconcept/kitconcept.intranet/issue/77)


### Internal

- Add script to dump constraints from pyproject.toml to a constraints.txt file during Docker image build @ericof 
- Fix ruff configuration for isort @ericof 
- On GitHub, add a workflow to check a PR has changelog entries @ericof 
- Upgrade plone.distribution to version 3.1.1 @ericof 
- Upgrade plone.restapi to version 9.13.0 @ericof 

## 1.0.0a9 (2025-03-12)


### Feature

- Use plone.exportimport 1.1.0 @ericof


### Internal

- Add a target $(VENV_FOLDER) to the backend Makefile as an alias to install. @ericof


## 1.0.0a8 (2025-03-11)

### Feature

- Adds preview_image_link behavior to Link, Event, News Item, Image, File, Person content types @sneridagh


### Bugfix

- Upgrade to plone.autoinclude 2.0.0 [@ericof]


### Internal

- Refactor backend installation [@ericof] [#69](https://github.com/kitconcept/kitconcept.intranet/issue/69)


## 1.0.0a7 (2025-03-05)

No significant changes.


## 1.0.0a6 (2025-02-12)


### Feature

- Upgrade Plone to version 6.1.0 [@ericof] [#64](https://github.com/kitconcept/kitconcept.intranet/issue/64)

## 1.0.0a5 (2025-02-06)

No significant changes.


## 1.0.0a4 (2025-02-06)


### Internal

- Allow use of environment variables for create-site script [@ericof] [#55](https://github.com/kitconcept/kitconcept.intranet/issue/55)

## 1.0.0a3 (2024-10-01)


### Bugfix

- Generate Docker images on tag creation [@ericof] [#51](https://github.com/kitconcept/kitconcept.intranet/issue/51)


### Internal

- Fixes a warning in the Acceptance tests docker image creation [@ericof]
- Improve GHA to generate the backend Docker image [@ericof]
- Release ghcr.io/kitconcept/kitconcept-intranet-backend image with tags [@ericof]

## 1.0.0a0 (2024-10-01)


### Feature

- Initial version of kitconcept.intranet [@tisto] [#1](https://github.com/kitconcept/kitconcept.intranet/issue/1)
- Make public workflow the default workflow for new Intranets [@ericof] [#2](https://github.com/kitconcept/kitconcept.intranet/issue/2)
- Provide two options of workflow: One for public intranets, the other one for intranets that require authentication [@ericof] [#48](https://github.com/kitconcept/kitconcept.intranet/issue/48)


### Bugfix

- Fix dos_protection error [@reebalazs] [#9](https://github.com/kitconcept/kitconcept.intranet/issue/9)


### Internal

- Apply plone/meta [@ericof] [#7](https://github.com/kitconcept/kitconcept.intranet/issue/7)
- Upgrade backend to use ruff, hatch and uv [@ericof] [#49](https://github.com/kitconcept/kitconcept.intranet/issue/49)
