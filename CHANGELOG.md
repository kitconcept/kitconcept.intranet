# Changelog

<!-- towncrier release notes start -->
## 3.13.3 (2026-12-15)

### Backend

No significant changes.




### Frontend


#### Bugfix

- Fix dependency manifest used for downstream projects to match the actual installed versions. @davisagli 



### Project

No significant changes.




## 3.13.2 (2026-12-15)

### Backend


#### Bugfix

- Update to kitconcept.core 2.2.2 and Plone 6.2.4. Includes security fixes. @davisagli 



### Frontend

No significant changes.




### Project


#### Internal

- In the demo stack, add the cron worker to the public network so it can send email. @davisagli 



## 3.13.1 (2026-12-10)

### Backend


#### Bugfix

- Show a clear error when the website sender address is missing. @iRohitSingh 



### Frontend


#### Internal

- Updated `@kitconcept/volto-light-theme` to 8.3.1 and `@kitconcept/volto-heading-block` to 2.6.1. @sneridagh 



### Project

No significant changes.




## 3.13.0 (2026-12-10)

### Backend


#### Feature

- Added a private Dashboard content type with its own one-state workflow and a `@dashboard` service that creates it inside the user's Person. @iFlameing 
- Added notifications for due reviews, delegated reviews and feedback. @iFlameing 
- Added the `last_change_note` catalog metadata column with the newest change note. @iFlameing 


#### Bugfix

- Allow Site Administrators to create, update and delete taxonomies through the `@taxonomy` endpoints, which required the Manager role. @sneridagh [#881](https://github.com/kitconcept/kitconcept.intranet/issue/881)
- Clicking a keyword lists only the pages with that keyword again, also after changing the sort order: update kitconcept.solr and the Solr image to 3.0.0a4. https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/885 @reekitconcept [#885](https://github.com/kitconcept/kitconcept.intranet/issue/885)
- Fixed saving a content type layout in the types control panel. @iFlameing 
- Inline tasks, the example content and the demo content helpers use the `main` region of wiki pages (`@type: plate`), and still read the legacy `__somersault__` block of pages not migrated yet. Without it, the tasks of pages saved by the new editor or migrated by the kitconcept.plate upgrade step were no longer indexed. @sneridagh 
- Show a specific feedback error when no mail server is configured. @iRohitSingh 
- Use cataloged timestamps when creation, effective, or modification date metadata is missing from content listings. 


#### Internal

- Updated kitconcept.plate to 1.0.0a44. Its 1.0.0a43 upgrade step moves the Plate document of wiki pages to the `main` region with `@type: plate`. @sneridagh 
- Updated kitconcept.plate to 1.0.0a45. @sneridagh 
- Updated kitconcept.plate to 1.0.0a47. @sneridagh 
- Updated kitconcept.voltolighttheme to 8.3.0, whose demo content has the Infobox block page that VLT's shared acceptance tests check. @sneridagh 



### Frontend


#### Feature

- Added a "Last change note" column to the table listing variation. @iFlameing 
- Added a personal dashboard page at `<person>/dashboard` that shows the default Dashboard layout until the user edits it. @iFlameing 
- Added the review due, review delegated and feedback notifications, and hid the unused "Mark Changes Required" review action. @iFlameing 
- Enable the HTML block for Site Administrators @iRohitSingh 


#### Bugfix

- Clicking a keyword at the bottom of a page lists only the pages with that keyword, also after changing the sort order or the tab: update @kitconcept/volto-solr to 3.0.0-alpha.4. https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/885 @reekitconcept [#885](https://github.com/kitconcept/kitconcept.intranet/issue/885)
- CSV table blocks in Wiki Pages load their file again for visitors who cannot edit the file, and when the block holds a download link of the file (both showed "The CSV file could not be loaded. (404)"). https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/887 @reekitconcept [#887](https://github.com/kitconcept/kitconcept.intranet/issue/887)
- Wiki Pages: pasting a large document with images no longer freezes the browser or loses images; the images upload one at a time with a progress message, and the page can't be saved until they are uploaded. https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/893 @reekitconcept [#893](https://github.com/kitconcept/kitconcept.intranet/issue/893)
- Back and Forward navigation return to the scroll position the page had, instead of the top of the page. A reload keeps the position too. @sneridagh 
- Fix Object Browser icon view in two columns @iRohitSingh 
- Rebased the wiki table shadows on @plone/plate 1.0.0-alpha.27, so the cell borders set in the table toolbar show again with its new content styles. Added an acceptance test for the cell borders and made the visual regression snapshots sensitive to light lines such as the cell borders. @sneridagh 
- The button of the Button block no longer stays dark after a mouse click, as if it were still pressed. It keeps the dark colours on hover, while pressed and on keyboard focus. @sneridagh 
- The wiki page view, its history diff and the open discussions count read the `main` region of wiki pages, and the legacy `__somersault__` block of pages not migrated yet. Pages saved by the new editor or migrated by the kitconcept.plate upgrade step showed nothing. @sneridagh 
- Wiki Pages: an image that can't be uploaded shows a short message naming the image instead of the server's error with its traceback. @reekitconcept 


#### Internal

- Added the `test:visual` script for the Playwright visual regression tests of the example content, which replace the unused Cypress visual specs. @sneridagh 
- Port the intranet-only Cypress acceptance specs to Playwright and remove them. @sneridagh 
- Remove the DSGVO banner add-on again until consent for embedded content is properly implemented. @sneridagh 
- Run volto-light-theme's Playwright acceptance tests against the intranet in CI, move the accessibility checks of the intranet's own example content to Playwright, and remove the Cypress specs they replace. @sneridagh 
- Update `@kitconcept/volto-light-theme` to 8.2.1 and `@eeacms/volto-accordion-block` to 14.1.0. All of VLT's shared acceptance tests now pass on the intranet. @sneridagh 
- Updated @kitconcept/volto-plate to 1.0.0-alpha.44, on Plone Aurora 1.0.0-alpha.24 (`@plone/plate` 1.0.0-alpha.27): wiki pages store their Plate document in the `main` region with `@type: plate`, and are documented for agents in `@blocks-schema`. Added on-demand visual regression snapshots of the wiki blocks and tables (`make visual-baseline` / `make visual-compare`). @sneridagh 
- Updated `@kitconcept/volto-light-theme` to 8.3.0 and `@kitconcept/volto-highlight-block` to 5.4.0, and added `@kitconcept/volto-infobox-block` 1.0.0-alpha.1, now one of VLT's recommended add-ons. @sneridagh 
- Updated `@kitconcept/volto-plate` to 1.0.0-alpha.45, on Plone Aurora 1.0.0-alpha.36 (`@plone/plate` 1.0.0-alpha.36). The wiki table shadows set a cell's background color as `--block-table-cell-background`, the name `@plone/plate` now reads, so colored cells keep their color. @sneridagh 
- Updated volto-plate to 1.0.0-alpha.47, with drag and drop of blocks in the wiki editor and table of contents entries that link to their headings with a URL fragment. @sneridagh 
- Wait for pages to settle before taking visual regression screenshots, and balance the acceptance test shards by test instead of by file. @sneridagh 



### Project


#### Internal

- Use the Solr image 3.0.0a4 by default in the compose and stack files, in step with kitconcept.solr and volto-solr. @reekitconcept [#885](https://github.com/kitconcept/kitconcept.intranet/pull/885)
- Added visual regression tests of the example content in Playwright, compared nightly in CI against baselines in `kitconcept/kitconcept-intranet-visual-regression`, and removed the last of Cypress: the unused visual specs, its config and support files. @sneridagh 
- CI runs volto-light-theme's Playwright acceptance tests against the intranet, and the accessibility checks of the intranet's example content in Playwright, instead of the Cypress copies. @sneridagh 
- Fix flaky links in the CI test frontends by setting `RAZZLE_API_PATH`, wait for pages to settle before visual screenshots, report visual failures in the run summary instead of an issue, and split the intranet and VLT acceptance jobs into three shards. @sneridagh 
- Point the a11y acceptance frontend make targets at the a11y acceptance backend (`127.0.0.1:55001/plone`). @sneridagh 
- Remove the Cypress acceptance job: every intranet-only Cypress spec now runs as a Playwright test, and the intranet's Playwright tests run in two shards. @sneridagh 


#### Documentation

- Added docs for the personal dashboard. @iFlameing 
- Document the visual regression tests: how they and their baselines are set up, how to run them, update the baselines and add a page, and the testing part of the contributing guide. @sneridagh 
- Documented the review and feedback notifications in the notification center and content review docs. @iFlameing 



## 3.12.1 (2026-11-25)

### Backend


#### Bugfix

- On restricted sites, Managers and Site Administrators get access to the site root again, and content created under a role adopted by a logged-in user is recorded with that user as the workflow actor. Sites are upgraded automatically, and the upgrade only changes restricted sites. @ericof 


#### Internal

- Add example content pages created by users without portraits @iRohitSingh 



### Frontend


#### Bugfix

- Align the workspace header search field to the right again, next to the notification bell. @sneridagh 
- Center the header search again on desktop: the complementary logo column gets the same 300px as the larger logo column, so the search no longer sits 50px right of the middle. https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/871 @sneridagh 
- Fix horizontal scroll on mobile caused by the footer containers' side margins. @Tishasoumya-02 


#### Internal

- Updated `@plone-collective/volto-authomatic` to 3.1.1. After login, an absolute `return_url` other than a loopback address now falls back to the site root, and a loopback `return_url` asks for explicit consent on the new `/login-consent` page, whose Allow button now hands the token to the local application. @ericof 



### Project

No significant changes.




## 3.12.0 (2026-11-24)

### Backend


#### Internal

- Update kitconcept.core to 2.2.1, kitconcept.voltolighttheme to 8.1.5, pas.plugins.oidc to 2.1.0 and pas.plugins.authomatic to 3.1.0. @sneridagh 



### Frontend


#### Feature

- Give the workspace area its own calm look, set apart from the portal: a warm light grey rail and navigation column, a white content area and top bar without separator lines, warm near-black text and no accent colour. https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/875 @sneridagh 
- Increased the maximum width of the header logo from 200px to 300px on desktop. @sneridagh 


#### Bugfix

- Update to Volto 19.8.2. @sneridagh 


#### Internal

- Update @kitconcept/core to 2.2.1, @kitconcept/volto-light-theme to 8.1.5, and the block add-ons to the versions VLT 8.1.5 uses, including @kitconcept/volto-highlight-block 5.3.0 and @kitconcept/volto-slider-block 7.2.0. @sneridagh 



### Project


#### Documentation

- Document the site-wide `"*"` themes of the blocks configuration DSL, the keys a block allows to be changed (`ttwConfigurable`), such as the Highlight and Slider colors, and the checks on their values. @sneridagh 



## 3.11.0 (2026-11-20)

### Backend


#### Feature

- Watch content: watch emails now go through the MailHost's transactional queue instead of being sent after commit with `immediate=True`, the notifier keeps a reference to the changed object instead of looking it up again by UID, and `notifications_paused()` now also stops watch emails, so batch jobs don't email the watchers. https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/854 @sneridagh 


#### Bugfix

- Pin plone.restapi to 10.3.0. @sneridagh 
- Update `collective.taxonomy` to 4.1.1: changing the field prefix no longer leaves a listing criterion that returns all content, saving the taxonomy settings no longer empties the index, content is reindexed when terms are deleted or moved, and the taxonomy description is stored instead of showing the site description. @sneridagh 


#### Internal

- Add example content of users without the portrait image @iRohitSingh [#602](https://github.com/kitconcept/kitconcept.intranet/issue/602)



### Frontend


#### Bugfix

- Wiki Page tables, follow-up of the width model review: a column delete on a table with a custom width but no stored column widths (set by the handle of #824) takes the deleted column's rendered width off the table instead of stretching the remaining columns; a drag on a step table clamped to the page no longer shows the stored column widths for one frame when it starts; a width drag follows only the pointer that started it; the first column's offset is measured also when every row has a merged cell; one shared cell width style for the editor and the view. https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/836 @reekitconcept [#836](https://github.com/kitconcept/kitconcept.intranet/issue/836)
- Fixed the sticky menu covering the maintenance banner. @iFlameing 
- Update `@eeacms/volto-taxonomy` to 7.1.0: the taxonomy settings no longer offer the field prefix, and deleting a term that content uses asks for confirmation. @sneridagh 
- Update to Volto 19.8.0. @sneridagh 
- Update to Volto 19.8.1. @sneridagh 


#### Internal

- Updated the volto-image-editor version to 1.2.0. @TimoBroeskamp 



### Project


#### Documentation

- Watch content and notification center docs: explain the MailHost queue, pausing watch emails in batch jobs with `notifications_paused()`, and the known limits for UI bulk actions and the `watchers` index. @sneridagh 



## 3.10.0 (2026-11-17)

### Backend


#### Feature

- Example content: the Wiki Page "Tabellenbreiten" in the GreenCat workspace shows every width a wiki table can have, one table per case (text width, Medium, Wide, Full width, a custom width set by the resize handle, a centred table, a table wider than the page) and links to the other table demo pages; created by the distribution post handler on new sites (existing demo pages are kept) and by `scripts/table_demo_content.py` (REST) on existing sites. The script now also creates the CSV table demo and replaces a demo page that is locked in the editor. https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/827 @reekitconcept [#827](https://github.com/kitconcept/kitconcept.intranet/issue/827)
- Add `collective.taxonomy` 4.1.0 to the distribution, installed by default and via an upgrade step on existing sites. @sneridagh 
- Added a notification center (MVP): the content's authors are notified about likes, edits and workflow transitions, via the new `@notifications` and `@notifications-settings` REST services. The `enable_notification_center` setting in the Intranet Settings turns it on or off; it's on for new sites and turned off when upgrading. Scripts can pause it with `notifications_paused()`. The example content includes demo activity for `a.becker`, and `make notifications-demo` resets it. @sneridagh 
- Watch content: logged-in users can watch a content item and get an email when a published version of it changes. Adds the `@watch` service, the `watchers` index, the "Watched by me" listing criterion and the "Enable Watching Content" setting. @sneridagh 



### Frontend


#### Feature

- Wiki Page tables, the width model of #828: a border between two columns moves width between the two columns and keeps the table's width (once the neighbour is at its minimum the table grows); the right edge is double, the last column's edge resizes that column and the table's handle scales all columns, both snap a width on a step to that step; a table can grow past the page, held past the edge it keeps growing (slowly within 24px, fast beyond); a table wider than the page scrolls into the area left of the text; a "Centre table" toggle centres a wide table in the editor and the view ("Alignment: Left → Centred" in the history). https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/836 @reekitconcept [#836](https://github.com/kitconcept/kitconcept.intranet/issue/836)
- Add `@eeacms/volto-taxonomy` 7.0.0 to the distribution. @sneridagh 
- Added a notification center (MVP): a bell with unread badge and dropdown in the header, a `/notifications` overview page with mark as read and per-type preferences. All of it is hidden when the notification center is turned off in the Intranet Settings. @sneridagh 
- Watch content: logged-in users can watch a content item with the eye toggle in "About this content" (or next to Like below the content) and get an email when it changes. @sneridagh 


#### Bugfix

- Wiki Page history diff, split view: the older side draws a changed block with the older version's properties, so a table shows its own column widths, width and alignment on each side (both sides showed the newer ones). https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/852 @reekitconcept [#852](https://github.com/kitconcept/kitconcept.intranet/issue/852)



### Project


#### Documentation

- Added the Notification Center feature page with screenshots. @sneridagh 
- Added user and developer documentation for the notification center: a tutorial, how-to guides, explanations, and the REST API and component reference. @sneridagh 
- Document watching content: feature page, how-to guides for users and admins, and developer explanation and reference for the `@watch` endpoint, the watchers behavior and the `WatchButton` component. @sneridagh 



## 3.9.0 (2026-11-16)

### Backend

No significant changes.




### Frontend


#### Bugfix

- Fix sidebar and popover menu issue in content reminder @Tishasoumya-02 
- Made the workspace navigation tree sticky and hid it in the control panel. @iFlameing 
- Update to Volto 19.7.1. @sneridagh 



### Project

No significant changes.




## 3.8.0 (2026-11-12)

### Backend


#### Bugfix

- Update to kitconcept.core 2.1.2 and Plone 6.2.3. @davisagli 


#### Internal

- Acceptance backend: pass the robot server its listener port as `LISTENER_PORT` (the variable it reads); `LISTEN_PORT` was ignored. @reekitconcept 



### Frontend


#### Bugfix

- Update to Volto 19.7.0. @iFlameing 



### Project

No significant changes.




## 3.7.0 (2026-11-05)

### Backend


#### Feature

- Add kitconcept.maintenancebanner add-on. (Note: Run the upgrade steps for kitconcept.intranet to install it.) @Tishasoumya-02 
- Update kitconcept.plate to 1.0.0a39. Improves email notifications for mentions. @davisagli 


#### Bugfix

- Exclude mentioned users from extracted task text while retaining task assignees. 
- Fixed broken mention portraits in the example content, which pointed to `localhost:3000`. @iFlameing 
- Include the portrait of creators (byline), CLM authors, responsible and feedback persons (clm) and task assignees, so person pills show the placeholder avatar instead of a broken image for users without a portrait. @iFlameing 
- Update to kitconcept.plate 1.0.0a40. Fixes i18n. @davisagli 


#### Internal

- Wiki demo content: the six-column budget table of "Projektbudget 2026" is shown wide; the `table()` helper takes a `width`. @reekitconcept [#823](https://github.com/kitconcept/kitconcept.intranet/issue/823)
- Wiki table demo content: the budget table uses the new "Medium" width step. @reekitconcept [#825](https://github.com/kitconcept/kitconcept.intranet/issue/825)



### Frontend


#### Feature

- Wiki Page tables: a table can be wider than the reading column. The new "Width" group in the table cell toolbar offers Text width, Wide (up to 1280px) and Full width; a pasted table with 6 or more columns becomes wide, with 10 or more full width. In print a wide table shrinks to the page. @reekitconcept [#823](https://github.com/kitconcept/kitconcept.intranet/issue/823)
- Wiki Page tables: a resize handle on the right edge of a table sets a width of its own in px ("Resize table"); while dragging, the width snaps to Text width, Medium, Wide and Full width, and a drag that ends on one of them stores that step. The width menu shows the custom width and resets it to a step; stored column widths scale with the table; the view and the history diff show the width ("Width: Medium → 1180px"). https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/824 @reekitconcept [#824](https://github.com/kitconcept/kitconcept.intranet/issue/824)
- Wiki Page tables: a new width step "Medium" (1040px) between Text width and Wide, chosen like the other steps from the "Width" menu of the table toolbar; Wide is the layout width (1440px) again; a table wider than the text keeps a 10px margin to the sides of the content area; a pasted table with 6 or more columns becomes Medium, with 8 or more Wide, with 10 or more Full width. @reekitconcept [#825](https://github.com/kitconcept/kitconcept.intranet/issue/825)
- Add @kitconcept/volto-maintenance-banner add-on. @Tishasoumya-02 
- Made the workspace filters on the Tasks page and in the header search use the same searchable workspace menu as the sidebar switcher. @iFlameing 
- Update to @kitconcept/volto-plate 1.0.0-alpha.40. Adds colored initials when showing a person pill for a user with no portrait. @davisagli 
- Use the shared initials color palette for avatars in search results, header search, workspace markers and the navigation sidebar header. @iFlameing 


#### Bugfix

- Wiki Page tables: in the editor, a table that fits no longer shows a horizontal scrollbar (the resize handle of the last column stuck out a few pixels). @reekitconcept [#783](https://github.com/kitconcept/kitconcept.intranet/issue/783)
- Fixed the byline showing the creators of a previously edited or added page after navigating away from the form. @iFlameing 
- Merged the volto-plate 1.0.0-alpha.39 discussion slot into the customized wiki editor kit, so comments on tables and code blocks are shown outside the table body and code. @Tishasoumya-02 
- Pass portraits from the backend data to PersonPill in the byline, About this content and tasks, so users without a portrait get the placeholder avatar instead of a broken image. In add mode, the byline now shows the current user as creator instead of the creators of the parent. @iFlameing 
- Update @kitconcept/volto-plate to 1.0.0-alpha.39. Fixes mention portraits on deployed sites, overflowing comment text, comment popover layout for tables and code blocks, and line-break suggestion indicators. @davisagli 



### Project

No significant changes.




## 3.6.1 (2026-10-26)

### Backend


#### Bugfix

- Update to Plone 6.2.2.1. This includes security fixes for certifi, pip, plone.app.content, and Pillow. @davisagli 



### Frontend


#### Bugfix

- Update to Volto 19.5.1 and rebuild the frontend image with Node 24.22.1. @davisagli 



### Project

No significant changes.




## 3.6.0 (2026-10-23)

### Backend

No significant changes.




### Frontend


#### Feature

- Added a search field, Portal/Workspaces sections and a scrollable list to the navigation tree workspace switcher. @iFlameing 



### Project

No significant changes.




## 3.5.0 (2026-10-22)

### Backend


#### Feature

- Bump `kitconcept.keywordmanager` version to 1.0.0a4. @jnptk 


#### Internal

- Update kitconcept.plate to 1.0.0a38, which adds the `@inline-comments` REST service. @sneridagh 
- Update kitconcept.voltolighttheme to 8.1.2. @sneridagh 



### Frontend


#### Feature

- Added a clear button to the header search field and a "Close search" button on the search page. @iFlameing 
- Bump `@kitconcept/volto-keywordmanager` to version 1.0.0-alpha.4. @jnptk 
- Update @kitconcept/volto-plate to 1.0.0-alpha.38: wiki pages support inline comments in view mode, and table of contents entries no longer show overlapping hover frames. The `PlateEditorRenderer` and `wiki-renderer` shadows are rebased on it. @sneridagh 


#### Bugfix

- Hide images and files in the workspace navigation tree. @iFlameing 
- Update @kitconcept/volto-light-theme to 8.1.2: the sharing page matches the site layout width, the accordion width is fixed in edit mode, and the event calendar block variations are configured separately from the listing block ones. @sneridagh 



### Project

No significant changes.




## 3.4.0 (2026-10-19)

### Backend

No significant changes.




### Frontend


#### Feature

- Wiki Page tables: a footer cell can show, besides the sum, the average, the minimum, the maximum or the count of its column ("Calculation" menu in the cell toolbar); minimum and maximum also work on date columns; cells that cannot be used are skipped and the result says how many. In the view, while a filter hides rows, the footer shows the results over the visible rows. @reekitconcept [#750](https://github.com/kitconcept/kitconcept.intranet/issue/750)
- Wiki Page tables: in the editor, a footer cell with a calculation is marked light blue (computed, not editable by hand) or light red when the calculation has no result because the column holds nothing it can use; the view is unchanged. @reekitconcept [#750](https://github.com/kitconcept/kitconcept.intranet/issue/750)


#### Bugfix

- Fix regression in merge in #426. @sneridagh 
- Hide content interactions and the parent's related items in add mode, and render related items at the default container width. @iFlameing 
- Update the navigation tree workflow state immediately after a workflow transition. @iFlameing 
- Use volto-plate PersonPill for intranet @iRohitSingh 



### Project

No significant changes.




## 3.3.0 (2026-10-13)

### Backend


#### Feature

- Example content: the budget demo page "Projektbudget 2026" ships its "Gesamt" row as footer row with sum cells; the wiki content helper takes a footer row with Sum cells. @reekitconcept [#750](https://github.com/kitconcept/kitconcept.intranet/issue/750)
- Add `@type-workflow` endpoint to change workflows per content type. @jnptk 
- Set the password of all example content demo users to `password`, documented them in the README, made Anna Becker, Clara Nguyen and Max Berger Site Administrators, and completed the missing profile data of the demo persons. @sneridagh 


#### Bugfix

- Use the default list layout for the Persons tab in the Solr search results. @danalvrz 


#### Internal

- Update kitconcept.plate to 1.0.0a37 and kitconcept.voltolighttheme to 8.1.0. @iFlameing 
- Update kitconcept.voltolighttheme to 8.1.1. @sneridagh 



### Frontend


#### Feature

- Wiki Page tables: "Footer row" in the cell toolbar adds a footer row at the bottom of the table (and removes it again); a footer cell can show the sum of its column ("Sum" in the cell toolbar), updated while editing and stored with the page. The footer row is neither sorted nor filtered in the view. The demo page "Projektbudget 2026" ships its "Gesamt" row as footer with sums. @reekitconcept [#750](https://github.com/kitconcept/kitconcept.intranet/issue/750)
- Add a "Dashboard" link to the personal tools menu pointing to the current user's Person dashboard. @sneridagh [#758](https://github.com/kitconcept/kitconcept.intranet/issue/758)
- Add tab in ContentType.jsx customization to change workflows per content type. @jnptk 
- Update @kitconcept/volto-light-theme to 8.1.0. @iFlameing 


#### Bugfix

- Make the "List with date" and "Table" listing variations available in listing blocks inside a Grid block. @danalvrz 
- Redesign the document byline to match the intranet 3.0 design. @iFlameing 
- Update @kitconcept/volto-plate to 1.0.0-alpha.37 @iFlameing 


#### Internal

- Update @kitconcept/volto-light-theme to 8.1.1 and @kitconcept/volto-introduction-block to 1.4.2. @sneridagh 



### Project


#### Internal

- Make the release jobs and the final report wait for the Playwright acceptance tests, and list them in the report. @sneridagh 


#### Documentation

- Documented the demo users and their credentials in the README. @sneridagh 



## 3.2.0 (2026-10-13)

### Backend


#### Feature

- Add a path restriction setting for each content type in the types control panel. @davisagli [#553](https://github.com/kitconcept/kitconcept.intranet/issue/553)
- Example content: the GreenCat workspace gets a CSV file ("Projektbudget 2026 (CSV)") and the Wiki Page "Projektbudget aus CSV-Datei" that shows it with the new CSV table block. @reekitconcept [#751](https://github.com/kitconcept/kitconcept.intranet/issue/751)
- Add "implicitly addable" setting to the types control panel. @davisagli 
- Add example of Table variation for Listing Block. @danalvrz 
- Index Plate todo items as Inline Tasks with assignment, workspace and assignee display names, due dates, completion timestamps, and searchable text. @davisagli 
- Update kitconcept.keywordmanager to 1.0.0a3. @jnptk 



### Frontend


#### Feature

- Wiki Page tables: CSV text pasted into a Wiki Page (from a file, a text editor or a spreadsheet export; semicolons, tabs or commas) becomes a table with a header row. @reekitconcept [#751](https://github.com/kitconcept/kitconcept.intranet/issue/751)
- Wiki Page tables: the new "CSV table" block (slash menu) shows a CSV file from inside the intranet as a read-only table with sorting and filtering; the file is read again whenever the page is shown. @reekitconcept [#751](https://github.com/kitconcept/kitconcept.intranet/issue/751)
- Add Table listing variation. @danalvrz 
- Add a Tasks view with My tasks and All tasks tabs, workspace filtering, task counts, source links, due dates, workspace and assignee columns. @davisagli 
- Show count of open inline comments in the byline. @davisagli 
- Update @kitconcept/volto-keywordmanager to 1.0.0a3. @jnptk 


#### Bugfix

- Fix duplicate portrait image in Person search results. @davisagli [#763](https://github.com/kitconcept/kitconcept.intranet/issue/763)
- Wiki Pages: markdown (e.g. a markdown table) copied from a code editor such as VS Code or Cursor is parsed as markdown when pasted; before, it had to be pasted as plain text (Shift+Cmd+V). @reekitconcept 



### Project


#### Documentation

- Add developer docs about inline tasks. @davisagli 



## 3.1.0 (2026-10-08)

### Backend


#### Feature

- Add `plone.recyclebin` to the distribution and install its default profile on new and upgraded sites. [#691](https://github.com/kitconcept/kitconcept.intranet/issue/691)
- History diff demo page: blocks are stored the way the editor stores them (width on every block, no list start of 1, a quote instead of a wide paragraph), so an edit in the editor shows only the real change in the diff. @reekitconcept [#714](https://github.com/kitconcept/kitconcept.intranet/issue/714)
- Add `kitconcept.keywordmanager` package. @jnptk 


#### Internal

- Update kitconcept.plate to 1.0.0a32. @sneridagh 
- Update kitconcept.plate to 1.0.0a33. @sneridagh 
- Update kitconcept.plate to 1.0.0a34. @sneridagh 
- Update kitconcept.plate to 1.0.0a35. @sneridagh 
- Update kitconcept.plate to 1.0.0a36. @sneridagh 



### Frontend


#### Feature

- Add `@plone/volto-recyclebin` to the distribution and cover the basic delete and restore flow with Playwright. [#691](https://github.com/kitconcept/kitconcept.intranet/issue/691)
- Wiki Page diff: a changed word is marked as a whole ("liegt" → "steht") instead of only the characters that differ. @reekitconcept [#714](https://github.com/kitconcept/kitconcept.intranet/issue/714)
- Wiki Page diff: a link whose target changed is shown as one changed link with the old and the new URL, instead of the same link text removed and added. @reekitconcept [#714](https://github.com/kitconcept/kitconcept.intranet/issue/714)
- Wiki Page diff: a page that was created by code or imported no longer shows "Width: not set → Standard" on every block in the diff of its first save in the editor; the demo page stores the values the editor stores. @reekitconcept [#714](https://github.com/kitconcept/kitconcept.intranet/issue/714)
- Add `@eeacms/volto-pdf-block`. @davisagli 
- Add `@kitconcept/volto-keywordmanager` package. @jnptk 
- The search overlay renders a "Show all results" link at the bottom that opens the full results page. @danalvrz 
- Update @kitconcept/volto-plate to 1.0.0-alpha.32: content pasted from Word, LibreOffice or a web page keeps its images as image blocks, takes the styles of the wiki page, and its title becomes the title of the wiki page. @sneridagh 
- Update @kitconcept/volto-plate to 1.0.0-alpha.33: add a Diagram element to the wiki editor (slash menu "Diagram"), to write Mermaid, Graphviz or Flowchart code and see the rendered diagram. @sneridagh 
- Update @kitconcept/volto-plate to 1.0.0-alpha.35: resolved comment threads stay in the text and can be reopened, the toggle element is no longer offered in the wiki editor, comment and suggestion popovers behave correctly, and invalid Mermaid diagrams no longer leak error graphics onto the page. @sneridagh 
- Update @plone-collective/volto-image-editor to 1.1.0. @danalvrz 


#### Bugfix

- Add 100px bottom padding to comments inside workspaces @iRohitSingh 
- Hide site footer when adding images or files in workspace content @iRohitSingh 
- Removed the misleading "@ mention a person" hint from the comment form placeholder. @iFlameing 
- Update @kitconcept/volto-light-theme to 8.0.2: the tags no longer overlap the last block of a page when that block has a background color. @sneridagh 
- Update @kitconcept/volto-plate to 1.0.0-alpha.34 (@plone/plate 1.0.0-alpha.24): the wiki editor sidebar follows the selected block (Block tab for images, Document tab for everything else) and no longer shows the unused Order tab, and the Plate editor strings are translatable. @sneridagh 
- Update @kitconcept/volto-plate to 1.0.0-alpha.36: pasted plain text keeps the style of where it lands, and the "Image" and "Diagram" slash menu items are translated. @sneridagh 


#### Internal

- Added the quanta container to the shadowed search to take the correct styles. @TimoBroeskamp 
- Update @kitconcept/volto-logos-block to 4.0.1 @iRohitSingh 
- Updated Volto to 19.5.0. @iFlameing 



### Project


#### Documentation

- Document the recycle bin feature and how managers can restore deleted content. [#691](https://github.com/kitconcept/kitconcept.intranet/pull/691)



## 3.0.3 (2026-10-02)

### Backend


#### Feature

- Two wiki-table demo pages ("Projektbudget 2026", "Teilnehmende Konsortialtreffen") in the GreenCat workspace, created by the distribution post handler on new sites and by `scripts/table_demo_content.py` (REST) on existing sites. Wiki Pages created by the demo-content code now carry the title block the editor expects; the history-diff demo page could not be saved in the editor before. @reekitconcept [#655](https://github.com/kitconcept/kitconcept.intranet/issue/655)
- The wiki-table demo page "Teilnehmende Konsortialtreffen" gets a list of open items for sorting and filtering and a meeting agenda with a merged cell; `scripts/table_demo_content.py` recreates both demo pages on existing sites. @reekitconcept [#666](https://github.com/kitconcept/kitconcept.intranet/issue/666)


#### Internal

- Update @kitconcept-volto-solr to 3.0.0-alpha.3. @iRohitSingh [#solr-3.0.0a3](https://github.com/kitconcept/kitconcept.intranet/issue/solr-3.0.0a3)
- Update the backend to kitconcept.plate 1.0.0a30. @reekitconcept [#360](https://github.com/kitconcept/kitconcept.intranet/issue/360)
- The REST scripts `scripts/table_demo_content.py` and `scripts/diff_demo_content.py` use `requests` through a shared client, `kitconcept.intranet.utils.plone_client`, and send a browser User-Agent, because sites behind Cloudflare (the kitconcept cluster) block bot-like ones; override it with `--user-agent` or `$PLONE_CLIENT_USER_AGENT`. @reekitconcept 


#### Tests

- Add `scripts/export_acceptance_fixtures.py`, which exports the wiki table and history diff demo content as JSON fixtures for the Playwright acceptance tests. @reekitconcept [#667](https://github.com/kitconcept/kitconcept.intranet/issue/667)



### Frontend


#### Feature

- Wiki Page tables look and behave like Confluence tables: full width, light grey cell grid, grey bold header row, compact hyphenated cells, row hover, in the editor and in the view (fixes the shifted borders and ~120px tall rows, #546). `/table` and a new "Insert table" toolbar button insert a 3 × 3 table with a header row; the cell toolbar gets a "Header row" toggle; Tab / Shift+Tab move between cells and Tab in the last cell appends a row; Backspace at the start of a cell no longer merges it into the previous cell; column widths are visible, persist and render the same in the view; wide tables scroll inside the page. @reekitconcept [#655](https://github.com/kitconcept/kitconcept.intranet/issue/655)
- Wiki Page tables: readers can sort by any column (German numbers, amounts and dates understood) and filter tables with more than five rows; editors can drag rows and columns to reorder them (mouse, touch, keyboard, screen readers, via react-aria) or use the new move buttons in the cell toolbar. Sorting and filtering are per visit and not stored; the history diff always shows the stored order. @reekitconcept [#666](https://github.com/kitconcept/kitconcept.intranet/issue/666)
- Wiki Page tables: the cell toolbar has icons that show the row or column being inserted or deleted (Tabler icons in the style of the Lucide set) instead of plain arrows next to the move arrows and a generic ✕; delete actions are red and come last in their group. @reekitconcept [#674](https://github.com/kitconcept/kitconcept.intranet/issue/674)


#### Bugfix

- Hide navigation when adding a Workspace @iRohitSingh [#Hide_navigation](https://github.com/kitconcept/kitconcept.intranet/issue/Hide_navigation)
- Fix css of solr search @iRohitSingh [#solr_search](https://github.com/kitconcept/kitconcept.intranet/issue/solr_search)
- Fixed the caret sliding into place with an animation after pressing Enter on the last paragraph of a Wiki Page in edit mode. @sneridagh 


#### Internal

- Updated `@plone-collective/volto-authomatic` to 3.0.0. @sneridagh [#authomatic-3.0.0](https://github.com/kitconcept/kitconcept.intranet/issue/authomatic-3.0.0)
- Update @kitconcept-volto-solr to 3.0.0-alpha.3. @iRohitSingh [#solr-3.0.0-alpha.3](https://github.com/kitconcept/kitconcept.intranet/issue/solr-3.0.0-alpha.3)
- Update @kitconcept/volto-plate to 1.0.0-alpha.30 (@plone/plate 1.0.0-alpha.20, Plate.js 53) and rebuild the wiki table shadows on the new upstream files. @reekitconcept [#360](https://github.com/kitconcept/kitconcept.intranet/issue/360)


#### Tests

- Playwright acceptance tests for wiki tables (insert, editing, paste, sorting, filtering, moving rows and columns, search) and the Wiki Page history diff, following the manual test plans; the demo content is exported as JSON fixtures with `backend/scripts/export_acceptance_fixtures.py`. @reekitconcept [#667](https://github.com/kitconcept/kitconcept.intranet/issue/667)



### Project


#### Feature

- Wiki Page tables look and behave like Confluence tables: full width, light grey cell grid, grey bold header row, compact hyphenated cells, row hover, in the editor and in the view (fixes the shifted borders and ~120px tall rows, #546). `/table` and a new "Insert table" toolbar button insert a 3 × 3 table with a header row; the cell toolbar gets a "Header row" toggle; Tab / Shift+Tab move between cells and Tab in the last cell appends a row; Backspace at the start of a cell no longer merges it into the previous cell; column widths are visible, persist and render the same in the view; wide tables scroll inside the page. @reekitconcept [#655](https://github.com/kitconcept/kitconcept.intranet/pull/655)
- Wiki Page tables: readers can sort by any column (German numbers, amounts and dates understood) and filter tables with more than five rows; editors can drag rows and columns to reorder them (mouse, touch, keyboard, screen readers, via react-aria) or use the new move buttons in the cell toolbar. Sorting and filtering are per visit and not stored; the history diff always shows the stored order. @reekitconcept [#666](https://github.com/kitconcept/kitconcept.intranet/pull/666)
- Wiki Page tables: the cell toolbar has icons that show the row or column being inserted or deleted (Tabler icons in the style of the Lucide set) instead of plain arrows next to the move arrows and a generic ✕; delete actions are red and come last in their group. @reekitconcept [#674](https://github.com/kitconcept/kitconcept.intranet/pull/674)


#### Internal

- Split the A11y and the Main Tests acceptance tests in CI into two jobs each, and update `astral-sh/setup-uv` to v10.2.0. @sneridagh 


#### Documentation

- Replaced the hardcoded version numbers in the documentation with substitutions: `conf.py` now declares the intranet, Traefik, PostgreSQL, Solr and Tika versions in one place and feeds them to both the MyST substitutions and the source-replacement extension, so pages such as the demo stack guide no longer need a manual bump after every release. @ericof 


#### Tests

- Playwright acceptance tests for wiki tables (insert, editing, paste, sorting, filtering, moving rows and columns, search) and the Wiki Page history diff, following the manual test plans; the demo content is exported as JSON fixtures with `backend/scripts/export_acceptance_fixtures.py`. @reekitconcept [#667](https://github.com/kitconcept/kitconcept.intranet/pull/667)



## 3.0.2 (2026-09-22)

### Backend


#### Feature

- History-diff demo page "Jour fixe KW 38": created with four versions and change notes by the distribution post handler on new sites, and by `scripts/diff_demo_content.py` (REST) on existing sites. @reekitconcept [#642](https://github.com/kitconcept/kitconcept.intranet/issue/642)



### Frontend


#### Feature

- Render Wiki Page diffs with Plate's diff plugin instead of Volto's HTML string diff, which showed nothing for Plate content: word-level text changes, added and removed blocks, changed block settings ("Alignment: Left → Centred"), split and unified view, German labels. @reekitconcept [#639](https://github.com/kitconcept/kitconcept.intranet/issue/639)


#### Bugfix

- Wiki Page diff: table rows, cells and columns are marked without breaking the table; image and callout settings get readable names; unset dates no longer show as 1 January 1970; added/removed rows are hidden on the other side of the split view; the diff renders with volto-plate 1.0.0-alpha.28 (toggle visibility provider). @reekitconcept [#642](https://github.com/kitconcept/kitconcept.intranet/issue/642)



### Project


#### Feature

- Render Wiki Page diffs with Plate's diff plugin instead of Volto's HTML string diff, which showed nothing for Plate content: word-level text changes, added and removed blocks, changed block settings ("Alignment: Left → Centred"), split and unified view, German labels. @reekitconcept [#639](https://github.com/kitconcept/kitconcept.intranet/pull/639)
- Made the host port published by Traefik in `docker-compose.yml` configurable through the `STACK_PORT` environment variable, which still defaults to 80, so the demo stack can run behind a web server that terminates TLS. @ericof 
- Rewrote `docker-compose.yml` as a self-contained stack: the backend now runs against PostgreSQL/RelStorage with Solr and Tika services defined alongside it, Traefik moved to v3, and the Swarm cron job was replaced by an Ofelia scheduler driven by container labels. @ericof 


#### Bugfix

- Wiki Page diff for the pitch demo: structural nodes (table rows, columns) diff correctly, readable names for image and callout settings, unset dates shown as "not set". @reekitconcept [#642](https://github.com/kitconcept/kitconcept.intranet/pull/642)


#### Documentation

- Added a how-to guide for running the demo `docker-compose.yml` stack: downloading the file, a complete `.env` example with every supported environment variable, what the stack starts, the site created on the first start, how to serve it behind a web server that terminates TLS, and the limits of the demo (no production readiness, no AI features). @ericof 



## 3.0.1 (2026-09-18)

### Backend


#### Internal

- Update to core 2.1.0 @sneridagh 



### Frontend

No significant changes.




### Project

No significant changes.




## 3.0.0 (2026-09-17)

### Backend


#### Feature

- Sync the `/personen` persons with Plone users in the example content: add the missing Jutta Halmbach person (with portrait), assign usernames to the persons that had none, and seed the matching member accounts in `principals.json` so every person profile has a user (Max Berger included) and a portrait via `sync_person_portraits`. Also reassign the example content authored by `admin` randomly among `a.becker`, `m.berger` and `c.nguyen`. @sneridagh [#502](https://github.com/kitconcept/kitconcept.intranet/issue/502)


#### Internal

- Update VLT final and core (Plone 6.2.2). @sneridagh 
- Update k.core @Tishasoumya-02 
- Update the backend to kitconcept.plate 1.0.0a28. @iFlameing 



### Frontend


#### Bugfix

- Update use of clickable_profile_link and PersonSummary @Tishasoumya-02 [#update-use-of-clickable-profileLinkandPersonSummary](https://github.com/kitconcept/kitconcept.intranet/issue/update-use-of-clickable-profileLinkandPersonSummary)
- Add missing placeholder image for Person content types @iRohitSingh [#395](https://github.com/kitconcept/kitconcept.intranet/issue/395)
- Fix person portraits leaking the internal backend URL in SSR: PersonPill now flattens the given portrait and falls back to the public `/@portrait/<id>` endpoint when it is still an absolute (internal) URL. @sneridagh [#502](https://github.com/kitconcept/kitconcept.intranet/issue/502)


#### Internal

- Adjusted the container-width for the floating images to be default width. @TimoBroeskamp 
- Stamp the distribution's `volto_version` during release with `uvx repoplone deps stamp-volto-version` instead of an inline Node one-liner in `.release-it.json`. @sneridagh 
- Update @kitconcept/volto-plate to 1.0.0-alpha.28. @iFlameing 
- Update VLT final. @sneridagh 



### Project


#### Internal

- Update VScode settings. @sneridagh 
- Update k.core @Tishasoumya-02 



## 3.0.0a5 (2026-09-11)

### Backend


#### Feature

- Populate Plone user portraits from the images of associated Person profiles when installing the example content. @sneridagh 


#### Bugfix

- Standardize German Content Lifecycle Management labels and show the behavior's full name in the edit form. @sneridagh [#622](https://github.com/kitconcept/kitconcept.intranet/issue/622)
- Expose configured feedback-person metadata through the CLM expansion. @sneridagh 
- Show every configured CLM author in the content information and expose the person metadata required by the frontend. @sneridagh 


#### Internal

- Upgrade kitconcept.core to 2.0.0b7 and Volto Light Theme to 8.0.0a32. @sneridagh 



### Frontend


#### Bugfix

- Fix broken Avatar pictures @iRohitSingh [#480](https://github.com/kitconcept/kitconcept.intranet/issue/480)
- Use the specified English and German labels for authors, the responsible person, and page feedback. @sneridagh [#622](https://github.com/kitconcept/kitconcept.intranet/issue/622)
- @kitconcept/volto-plate to 1.0.0-alpha.26. @sneridagh 
- Fix the Status icons in content folder @Tishasoumya-02 
- Show all configured CLM authors in the About This Content panel, fall back to content creators when no authors are set, and load user portraits through Volto's portrait middleware. @sneridagh 
- Show the configured feedback person as the effective feedback recipient, falling back to the responsible person. @sneridagh 
- Show the workspace navigation portal and hide the like/comment/share footer for content nested inside a workspace (not just the workspace and wiki pages themselves). @iFlameing 


#### Internal

- Upgrade kitconcept-core to 2.0.0b7, Volto Light Theme to 8.0.0a32, and Volto Banner Block to 1.2.1. @sneridagh 



### Project


#### Documentation

- Refer to the CLM edit fieldset by its full Content Lifecycle Management name in the user and developer documentation. @sneridagh [#622](https://github.com/kitconcept/kitconcept.intranet/pull/622)



## 3.0.0a4 (2026-09-10)

### Backend


#### Feature

- Update kitconcept.solr to 3.0.0a2 (suggestions include images by default). @reebalazs [#570](https://github.com/kitconcept/kitconcept.intranet/issue/570)
- New vocabulary kitconcept.intranet.vocabularies.creators: users who created content on the site (unique catalog Creator values with resolved full names), the data source for the search dialog's "Created by" filter. @reebalazs 


#### Bugfix

- Fix the content review reminder email body: render the last-updated value as a date instead of the object repr, and add proper line and paragraph breaks (English and German) so the message is no longer a single run-on block. [#486](https://github.com/kitconcept/kitconcept.intranet/issue/486)
- Update kitconcept.solr to 3.0.0a1 (AI answers no longer cite context-less documents such as Images as sources). @reebalazs [#570](https://github.com/kitconcept/kitconcept.intranet/issue/570)
- Activate Solr during site creation only when the site was created with Solr support, and reindex the site in the same pass -- including the RAG chunks when AI search is enabled -- so search works without a manual reindex. @ericof 
- Give the two OpenStreetMap maps blocks on the QA maps page unique titles, so their iframes have unique title attributes (a11y frame-title-unique). 
- Remove the obsolete ``/features/block`` example branch while retaining the QA block fixtures. @sneridagh 


#### Internal

- Adjust QA example content: rename QA section to "Quality Assurance", add missing block descriptions (banner, carousel, form, logos, rss), fix broken logo image references, add banner variations, add grey background variants (carousel, form, event calendar, maps) and an OpenStreetMap example to the maps block. 



### Frontend


#### Feature

- Update @kitconcept/volto-solr to ^3.0.0-alpha.2. @reebalazs [#570](https://github.com/kitconcept/kitconcept.intranet/issue/570)
- Search dialog: the Type / Created by / Updated / Status filter chips are functional - they filter the livesearch, list real users, and travel to the results page URL so a reload reproduces the filtered results. @reebalazs 


#### Bugfix

- Show CLM box in edit mode and hide it on the login page @iRohitSingh [#clm-edit-mode](https://github.com/kitconcept/kitconcept.intranet/issue/clm-edit-mode)
- Fix CLM feedback form @iRohitSingh [#feedback-form](https://github.com/kitconcept/kitconcept.intranet/issue/feedback-form)
- Remove the Feedback about this page link from the footer @iRohitSingh [#remove-footer-feedback](https://github.com/kitconcept/kitconcept.intranet/issue/remove-footer-feedback)
- Fix the CLM Content Owner (`responsible_person`) field showing a raw user id instead of the person's name after the value was changed and saved, and stop the inheritance hint from appearing for a content's own value (e.g. after clearing the field). @sneridagh [#496](https://github.com/kitconcept/kitconcept.intranet/issue/496)
- Update @kitconcept/volto-solr to ^3.0.0-alpha.1. @reebalazs [#570](https://github.com/kitconcept/kitconcept.intranet/issue/570)


#### Internal

- Enforce the mandatory OVERRIDE header on shadowed components in CI (shadow-headers check). 


#### Tests

- Add acceptance tests for the CLM `responsible_person` widget: the name is shown after a change+save, no inheritance hint for a content's own value, and the inheritance hint appears with the ancestor's name when the value is genuinely inherited. @sneridagh [#496](https://github.com/kitconcept/kitconcept.intranet/issue/496)
- Run block accessibility checks against the retained ``/qa/block`` fixtures and remove checks for fixtures that no longer exist. @sneridagh 



### Project


#### Feature

- Update kitconcept.solr to 3.0.0a2: images appear in the livesearch suggestions by default, like on the results page (team decision from the ticket 570 review). @reebalazs [#570](https://github.com/kitconcept/kitconcept.intranet/pull/570)
- Search dialog filter chips: filter livesearch suggestions, search results, and the AI answer by content type, creator (multi-select with avatars and livesearch), last updated, and review state. @reebalazs [#585](https://github.com/kitconcept/kitconcept.intranet/pull/585)


#### Bugfix

- Update kitconcept.solr to 3.0.0a1: the AI answer no longer cites documents that contributed no context (e.g. Images) as sources. @reebalazs [#570](https://github.com/kitconcept/kitconcept.intranet/pull/570)


#### Internal

- Enforce the mandatory OVERRIDE header on shadowed components in CI (shadow-headers check). 


#### Documentation

- Add a Features documentation section: a product/feature catalog (outside the Diátaxis quadrants) that serves as an interim source of truth for users, QA, and product owners, with a hub page per feature (CLM, feedback, people & organisation, personalization, content review & reminders, likes, workspaces & wiki, wiki editor, search, and AI-assisted answers). [#486](https://github.com/kitconcept/kitconcept.intranet/pull/486)
- Build and publish the documentation to GitHub Pages at https://kitconcept.github.io/kitconcept.intranet/, replacing the Read the Docs setup. The docs build now runs in CI with warnings treated as errors. @ericof 
- Cleared every Vale style error in the documentation, linked the first use of VLT and CLM on each page to the glossary, and fixed the remaining Sphinx cross-reference and syntax-highlighting warnings so the documentation builds cleanly with warnings treated as errors. @ericof 



## 3.0.0a3 (2026-08-27)

### Backend


#### Internal

- Update the backend to kitconcept.plate 1.0.0a24. @sneridagh 



### Frontend


#### Bugfix

- Scope the sidebar top offset to the compact intranet header via a body class, so the sidebar is only pushed down when that header is present. @sneridagh 


#### Internal

- Update the frontend development source to Volto 19.3.1 and @kitconcept/volto-plate to 1.0.0-alpha.24. @sneridagh 



### Project


#### Documentation

- Document changelog fragment locations and PR guidance for agents in AGENTS.md. @sneridagh 



## 3.0.0a2 (2026-08-26)

### Backend

No significant changes.




### Frontend


#### Bugfix

- Fixed released-package builds by replacing the workspace-only VLT Header alias with component utility registration. @sneridagh 


#### Internal

- Removed the stale `altVLT` alias from the ESLint import resolver, left over after the VLT Header alias was replaced by component utility registration. @ericof 



### Project

No significant changes.




## 3.0.0a1 (2026-08-24)

### Backend


#### Breaking

- Intranet v3 first iteration. @sneridagh [#399](https://github.com/kitconcept/kitconcept.intranet/issue/399)


#### Feature

- Upgrade to use @kitconcept/volto-plate 1a20, with the new suggestions/comments. @sneridagh [#421](https://github.com/kitconcept/kitconcept.intranet/issue/421)
- Add Content Lifecycle Management at the end of the page @iRohitSingh [#431](https://github.com/kitconcept/kitconcept.intranet/issue/431)
- Restrict access to the intranet through permissions declared in `rolemap.xml` instead of binding a workflow to the Plone Site content type. An upgrade step updates existing sites. @ericof [#479](https://github.com/kitconcept/kitconcept.intranet/issue/479)
- Added a new `Subsite` content type, a folderish container acting as a navigation root, with its own header, footer, navigation and breadcrumbs. @ericof [#494](https://github.com/kitconcept/kitconcept.intranet/issue/494)
- Use the released kitconcept.solr==3.0.0a0 from PyPI (with AI/RAG search support) instead of the pinned git revision. @reebalazs [#595](https://github.com/kitconcept/kitconcept.intranet/issue/595)
- Add the AI search (RAG) test corpus as an optional second content set (backend/src/kitconcept/intranet/distributions/intranet/ai-content): a curated German knowledge corpus from the intranet demo site with golden questions, import-ai-content/update-ai-content make targets and demo-password alignment. Not imported by default; requires a fresh site without the standard example content. @reebalazs 
- Added the CLM (lifecycle management) fields to News Item and Event. @iFlameing 
- Added the CLM (lifecycle management) fields to Workspace and Wiki Page, and installed plone.app.iterate for working copy support. @iFlameing 
- Update to Volto 19.3.0, VLT 8a31 and volto-plate 1a21. @sneridagh 


#### Bugfix

- Fixed the Person serializer to show the back button and able to add Image and file content type. @iFlameing [#467](https://github.com/kitconcept/kitconcept.intranet/issue/467)
- Enable edit-time versioning (`at_edit_autoversion` policy) for the `WikiPage` and `Workspace` content types so their history view records an entry for every edit. @iFlameing [#550](https://github.com/kitconcept/kitconcept.intranet/issue/550)
- Pin kitconcept.solr to a revision instead of the branch: backend, frontend and the solr image. Includes the Plate RAG chunking fix (kitconcept.solr#112). @reebalazs 
- Updated to latest @kitconcept/volto-plate. @sneridagh

  See https://github.com/kitconcept/volto-plate/releases/tag/1.0.0a19 


#### Internal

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


#### Tests

- Upgrade pytest-plone to version 1.1.0 and drop the now-redundant local test fixtures. @ericof [#463](https://github.com/kitconcept/kitconcept.intranet/issue/463)



### Frontend


#### Breaking

- Intranet v3 first iteration. @sneridagh [#399](https://github.com/kitconcept/kitconcept.intranet/issue/399)


#### Feature

- Upgrade to use @kitconcept/volto-plate 1a20, with the new suggestions/comments. @sneridagh [#421](https://github.com/kitconcept/kitconcept.intranet/issue/421)
- Add Content Lifecycle Management at the end of the page @iRohitSingh [#431](https://github.com/kitconcept/kitconcept.intranet/issue/431)
- Add feedback form to AboutThisContent @iRohitSingh [#458](https://github.com/kitconcept/kitconcept.intranet/issue/458)
- Update comments layout, styling, and footer placement @iRohitSingh [#469](https://github.com/kitconcept/kitconcept.intranet/issue/469)
- Add new style for Content Lifecycle Management @iRohitSingh [#473](https://github.com/kitconcept/kitconcept.intranet/issue/473)
- Use the released @kitconcept/volto-solr ^3.0.0-alpha.0 from npm instead of the mrs.developer checkout. @reebalazs [#595](https://github.com/kitconcept/kitconcept.intranet/issue/595)
- Add Person Pill component and storybook test @Tishasoumya-02 
- Add new search and Breadcrumbs overlay for intranet v3 @iRohitSingh 
- Add rename, duplicate, and delete actions for items in the navigation tree. @iFlameing 
- Added Event and News Item to the AboutThisContent slot. @iFlameing 
- Added the CLM (lifecycle management) fields to Workspace and Wiki Page, and installed plone.app.iterate for working copy support. @iFlameing 
- Hide the site footer on Workspace and Wiki Page content types. @iFlameing 
- Integrate the AI search (RAG) feature branch: @kitconcept/volto-solr from the feature-ai-rag branch; no "Use AI" toggle — when the backend reports the feature available, the AI answer renders above the classic search results. @reebalazs 
- Show the current root (Workspace or site) as the top-level item in the navigation tree, so users can quickly jump back to it. @iFlameing 
- Update to Volto 19.3.0, VLT 8a31 and volto-plate 1a21. @sneridagh 
- Workspace search dialog per the approved design (internal ticket #426): live search results while typing (kitconcept.solr @solr-suggest), "Ask AI" button with the AI Overview answer panel and sources (@rag-search), Cmd+K/Ctrl+K shortcut, filter chips (visual, deferred backend). @reebalazs
  AI errors surface as a friendly localized message instead of the raw backend error (raw messages like embed timeouts under concurrent LLM load are logged to the console only, see internal ticket #515). 
- Workspace search dialog: the Workspace chip is the local/global scope switch — workspace scope (default) restricts livesearch and the Enter results page to the workspace subtree, "Intranet Portal" searches globally. Covered by a Cypress test and a backend @solr-suggest path_prefix test; requires the kitconcept.solr local-scoping support. @reebalazs 
- Workspace search dialog: the Workspace chip opens a scope dropdown - search everywhere or in any workspace you can access; result rows show their location and an empty scoped search offers "Search everywhere". @reebalazs 


#### Bugfix

- Fix alignment of List with Dates listing variation @iRohitSingh [#419](https://github.com/kitconcept/kitconcept.intranet/issue/419)
- Fix missing save button in users controlpanel @iRohitSingh [#423](https://github.com/kitconcept/kitconcept.intranet/issue/423)
- Use site title in workspace switcher @iRohitSingh [#429](https://github.com/kitconcept/kitconcept.intranet/issue/429)
- Fix Breadcrumb navigation styling @iRohitSingh [#431](https://github.com/kitconcept/kitconcept.intranet/issue/431)
- Fix new Breadcrumb navigation styling @iRohitSingh [#432](https://github.com/kitconcept/kitconcept.intranet/issue/432)
- Fix search results page container width @iRohitSingh [#433](https://github.com/kitconcept/kitconcept.intranet/issue/433)
- Fix align WikiPage document byline to default container width @iRohitSingh [#439](https://github.com/kitconcept/kitconcept.intranet/issue/439)
- Fix Navigation Tree Content type icon is moved to the right @iRohitSingh [#442](https://github.com/kitconcept/kitconcept.intranet/issue/442)
- Remove banner shadow when banner has no text @iRohitSingh [#445](https://github.com/kitconcept/kitconcept.intranet/issue/445)
- Remove Old CLM section @iRohitSingh [#460](https://github.com/kitconcept/kitconcept.intranet/issue/460)
- Add temporary fix for tailwind grid class conflict with listing grid variation. @danalvrz 
- Disabled the global focus-visible outline/box-shadow from core. @iFlameing 
- Exclude `ul.items` from the list padding/bullet fix so they don't get unwanted indentation. @iFlameing 
- Fix jumping of navigation tree filter @Tishasoumya-02 
- Fix selector to apply correct styles to Search block with dates variation. @danalvrz 
- Fix styles for slate date and slate mentions. @danlavrz 
- Fix tailwind conflict with content-upload img. @tishasoumya-02 
- Fix tailwind conflict with list styling. @danlavrz 
- Fix the navigation tree not detecting the active Workspace for pages nested underneath it, since the workspace lookup was restricted to direct children of the site root. @iFlameing 
- Fixed person portrait images resolving to the internal backend URL instead of the public site URL in server-side rendered pages. @iFlameing 
- Hide the navigation tree sidebar on the site home page. @iFlameing 
- Hide the navigation tree's existing children while adding a new Workspace, instead of showing the parent's unrelated content. @iFlameing 
- Navigation tree no longer shows an expand caret for folders that don't actually have any children. @iFlameing 
- Pin kitconcept.solr to a revision instead of the branch: backend, frontend and the solr image. Includes the Plate RAG chunking fix (kitconcept.solr#112). @reebalazs 
- Restore the top-level `Depth` field in the querystring widget when a path criterion is present, by overriding Volto's `QuerystringWidget` and reverting https://github.com/plone/volto/pull/8350. @ericof 
- Update to @kitconcept/core 2.0.0.alpha-6 (no significant changes). @davisagli 
- Updated to latest @kitconcept/volto-plate. @sneridagh

  See https://github.com/kitconcept/volto-plate/releases/tag/1.0.0a19 


#### Internal

- Depend on the released `@kitconcept/volto-plate` 1.0.0-alpha.23 from npm instead of the tarball vendored in `frontend/artifacts/`. @ericof [#593](https://github.com/kitconcept/kitconcept.intranet/issue/593)
- Avatar Fallback for personPill @Tishasoumya-02 
- Update volto-plate to latest one. @iFlameing 



### Project


#### Feature

- Switch kitconcept.solr to the released 3.0.0a0, with AI (RAG) search support: kitconcept.solr==3.0.0a0 from PyPI (replacing the pinned git revision), @kitconcept/volto-solr ^3.0.0-alpha.0 from npm (replacing the mrs.developer checkout), and the 3.0.0a0 Solr image in the dev compose and stack files. @reebalazs [#595](https://github.com/kitconcept/kitconcept.intranet/pull/595)


#### Bugfix

- Pin kitconcept.solr to a revision instead of the branch: backend, frontend and the solr image. Includes the Plate RAG chunking fix (kitconcept.solr#112). @reebalazs 


#### Internal

- Upgrade pytest-plone to version 1.1.0 and drop the now-redundant local test fixtures. @ericof [#463](https://github.com/kitconcept/kitconcept.intranet/pull/463)
- Added a manual deploy workflow and switched the tag-triggered deploy to 3.* releases. @ericof [#466](https://github.com/kitconcept/kitconcept.intranet/pull/466)
- Deployment workflows: forward the frontend and backend replica counts, the Solr image tag and the kitconcept.solr LLM endpoint settings to the deploy stacks, and add a manual deploy workflow targeting `*.kitconcept.io`. @ericof 
- Development and deployment stacks: parameterise the Solr and Tika image tags (`SOLR_TAG`, `TIKA_TAG`) and the frontend/backend replica counts, and pass the kitconcept.solr LLM endpoint settings (`KITCONCEPT_SOLR_LLM_URL`, `KITCONCEPT_SOLR_LLM_TOKEN`). @ericof 
- Development and deployment stacks: pass the kitconcept.solr LLM chat model setting (`KITCONCEPT_SOLR_LLM_CHAT_MODEL`) and forward it from the deploy workflows. @ericof 
- Development stack: use the feature-ai-rag Solr image (RAG chunk schema) and add solr-activate-and-reindex-with-rag[-clear] targets. @reebalazs 
- Dropped the `update-volto-plate` script and its `Makefile` target, no longer needed now that `volto-plate` is consumed from its public releases. @ericof 
- Moved `dependabot.yml` to `.github/`, where GitHub actually reads it, and labelled its pull requests with `skip changelog` so they are exempt from the changelog check. @ericof 
- Renamed the towncrier `test` fragment type to `tests`, and added it to the repository-level configuration. @ericof 
- Reworked the changelog CI workflow: the backend, frontend and repository checks now run as steps of a single job, derive their paths from `uvx repoplone settings dump`, and report their outcome in the workflow summary. @ericof 



## 2.0.0a17 (2026-06-12)

### Backend


#### Bugfix

- Update kitconcept.solr to 2.0.0a14 @iRohitSingh 
- VLT 8a30 and Volto 19.1.4
  See https://github.com/plone/volto/releases/tag/19.1.4
  See https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a30 @sneridagh 



### Frontend

#### Feature

- Update floated image styles. @danlavrz 
- Update post-footer component to follow improved implementation in VLT. @danalvrz 

#### Bugfix

- Update kitconcept.solr to 2.0.0a14 @iRohitSingh 
- VLT 8a30 and Volto 19.1.4
  See https://github.com/plone/volto/releases/tag/19.1.4
  See https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a30 @sneridagh 

#### Internal

- Hide Intranet header setting from root sidebar. @danalvrz 



### Project

No significant changes.




## 2.0.0a16 (2026-06-09)

### Backend


#### Bugfix

- Add missing translation for Responsibilities tab in Person profile. @danalvrz 
- Update to VLT and Volto 19.1.2. @sneridagh

  See https://github.com/plone/volto/releases/tag/19.1.2
  See https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a29 



### Frontend

#### Feature

- Improve look and feel of the feedback form to match VLT. @danalvrz 

#### Bugfix

- Enable `doEmptySearch` so the search page returns all results for an empty search term, instead of an empty page. @reebalazs 
- Fixed accordion does not work with the "Order" tab. Use `@eea/volto-accordion-block` 12.0.0. @Tishasoumya-02 
- Hide the empty search tabs container on an empty search term, so it no longer renders as a stray grey rectangle. @reebalazs 
- Update to VLT and Volto 19.1.2. @sneridagh

  See https://github.com/plone/volto/releases/tag/19.1.2
  See https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a29 



### Project


#### Internal

- Add some missing docs for feature implemented last year. @iFlameing 



## 2.0.0a15 (2026-05-12)

### Backend


#### Bugfix

- Update to kitconcept.voltolighttheme 8.0.0a27 (fix for redirect regression).
  @davisagli 



### Frontend

#### Internal

- Update to volto-light-theme 8.0.0a27 (no significant changes). @davisagli 



### Project


#### Bugfix

- Fix version of solr image. @davisagli 



## 2.0.0a14 (2026-05-12)

### Backend


#### Bugfix

- Update to VLT 8a26.
  https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a26 @sneridagh 



### Frontend

#### Bugfix

- Update to VLT 8a26 and Volto 19a36.
  https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a26 @sneridagh 

#### Internal

- Change default slate width to default width @iRohitSingh [#369](https://github.com/kitconcept/kitconcept.intranet/issue/369)



### Project

No significant changes.




## 2.0.0a13 (2026-05-06)

### Backend


#### Bugfix

- Fix the version of plone.app.querystring. @davisagli 



### Frontend

#### Internal

- Update kitconcept.core (no significant frontend change). @davisagli 



### Project

No significant changes.




## 2.0.0a12 (2026-05-06)

### Backend


#### Bugfix

- Fix link to location from Event view. @davisagli 
- Update to Volto 19a33 and core2a16.
  https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a15
  https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a16 @sneridagh 



### Frontend

#### Bugfix

- Fix link to location from Event view. @davisagli 
- Update to Volto 19a33 and core2a16.
  https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a15
  https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a16 @sneridagh 



### Project

No significant changes.




## 2.0.0a11 (2026-04-30)

### Backend


#### Breaking

- Migrate storage of location_reference and organisational_unit_reference fields to make them language-independent.
  There is an upgrade step which must be run to update existing content. @davisagli [#286](https://github.com/kitconcept/kitconcept.intranet/issue/286)


#### Feature

- Use vocabularies for location and organisational unit search facets. @reebalazs [#286](https://github.com/kitconcept/kitconcept.intranet/issue/286)


#### Bugfix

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



### Frontend

#### Feature

- Use vocabularies for location and organisational unit search facets. @reebalazs [#286](https://github.com/kitconcept/kitconcept.intranet/issue/286)
- Show disclaimer in personalized Search blocks. @danalvrz 

#### Bugfix

- Fix errors loading the translation view. @davisagli [#286](https://github.com/kitconcept/kitconcept.intranet/issue/286)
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

#### Internal

- Hide StickyFeedbackButton in edit mode.  @iRohitSingh 
- Save Volto version in package.json for later consumption. @sneridagh 
- Unhide change note field @iRohitSingh 



### Project


#### Bugfix

- Fix solr-stop Makefile target to also stop the tika container. @reebalazs [#286](https://github.com/kitconcept/kitconcept.intranet/pull/286)


#### Internal

- Add VLT, Core, and Intranet docs to a unified documentation system in the Intranet with a new layout. @iFlameing 



## 2.0.0a10 (2026-03-14)

### Backend


#### Feature

- Add kitconcept.contactblock. @iFlameing 


#### Bugfix

- Add missing upgrade file(v20260217001) in upgrades/configure.zcml. @iFlameing 
- Update core 2a13 and vlt2a18. @sneridagh
  See:
  https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a13
  https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a18 
- Update to collective.solr 10.1.1 (fixes edge case with pagination). @davisagli 



### Frontend

#### Feature

- Add ContactList block. @iFlameing [#contactlist](https://github.com/kitconcept/kitconcept.intranet/issue/contactlist)
- Added add-on @plone-collective/volto-image-editor. @sneridagh 

#### Bugfix

- Fix colors in Person profile view. @danalvrz 
- Update core 2a13 and vlt2a18. @sneridagh
  See:
  https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a13
  https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a18 



### Project


#### Bugfix

- Fix basic authentication not being set on backend deployments. @ericof [#331](https://github.com/kitconcept/kitconcept.intranet/pull/331)



## 2.0.0a9 (2026-03-05)

### Backend


#### Feature

- Update to VLT 8a17.
  See https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a17 @sneridagh [#vlt8a17](https://github.com/kitconcept/kitconcept.intranet/issue/vlt8a17)
- Added command for upgrading dependencies. @davisagli @sneridagh [#333](https://github.com/kitconcept/kitconcept.intranet/issue/333)
- Add current user querystring operation. @danalvrz 
- Add room and building facet fields for person solr search. @danalvrz 
- Update kitconcept-core to 2.0.0a12. @iFlameing 


#### Bugfix

- Fix initial kitconcept.solr search config in newly created sites. @davisagli 


#### Internal

- Support optional instance-local.yaml in the backed to override cookiecutter zope settings on a development install. @fredvd [#225](https://github.com/kitconcept/kitconcept.intranet/issue/225)
- Improve example content of Personalized Listings @iRohitSingh [#338](https://github.com/kitconcept/kitconcept.intranet/issue/338)
- Added more pt-br translations. @humanaice 
- Install kitconcept.solr by default for local development. @danalvrz 



### Frontend

#### Feature

- Update to VLT 8a17.
  See https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a17 @sneridagh [#vlt8a17](https://github.com/kitconcept/kitconcept.intranet/issue/vlt8a17)
- Added command for upgrading dependencies. @davisagli @sneridagh [#333](https://github.com/kitconcept/kitconcept.intranet/issue/333)
- Add custom Person view for solr search results and customized search tabs with icons. @danalvrz 
- Update kitconcept-core to 2.0.0a12. @iFlameing 

#### Internal

- Added pt-br translations. @humanaice 
- Fixed a misleading translation (de). @jnptk 
- Regenerate lock file with no changes. @danalvrz 



### Project


#### Internal

- GHA: Only run the tag workflow on tags starting with `2.`. @ericof 
- Update the dev Docker Compose configuration to activate solr by default, but not use a persistent volume. @danalvrz 



## 2.0.0a8 (2026-02-05)

### Backend


#### Bugfix

- See https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a14 @sneridagh 


#### Internal

- Add example content for Passive Targteing feature @iRohitSingh [#309](https://github.com/kitconcept/kitconcept.intranet/issue/309)
- Show intranet header in accpetance tests. @davisagli 



### Frontend

#### Bugfix

- See https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a14 @sneridagh 

#### Internal

- Fix acceptance test for header search. @davisagli 



### Project


#### Internal

- Demo sites: Ensure tika and solr services are always on an internal network. @ericof 



## 2.0.0a7 (2026-01-27)

### Backend


#### Feature

- Add Responsibilities field to Person content type. @danalvrz 


#### Bugfix

- Update the footer colophon text in example content. @iFlameing 



### Frontend

#### Feature

- Configure token widget for responsibilities field on Person content type. @danalvrz 

#### Bugfix

- Fix flaky cypress test. @iFlameing 



### Project


#### Feature

- Add docs about the Responsibilities field in Person content type. @danalvrz 



## 2.0.0a6 (2026-01-26)

### Backend


#### Internal

- Resize images in the example content. @sneridagh [#305](https://github.com/kitconcept/kitconcept.intranet/issue/305)
- Regenerated .pot files (no string changes). @danalvrz 
- Update to k.core 2a9:
    https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a9 @sneridagh 



### Frontend

#### Feature

- Add and register ListingBlockDisclaimer component for targeted listings. @danalvrz 

#### Bugfix

- Fix repeated vocabulary request for each keystroke in a text block @Tishasoumya-02 [#306](https://github.com/kitconcept/kitconcept.intranet/issue/306)

#### Internal

- Fix flaky preview-image-link cypress test @Tishasoumya-02 [#304](https://github.com/kitconcept/kitconcept.intranet/issue/304)
- Update to k.core 2a9:
    https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a9 @sneridagh 



### Project


#### Internal

- Removed coverage tests from CI. @sneridagh 



## 2.0.0a5 (2026-01-15)

### Backend


#### Internal

- Fixed bug where markdown inline links in descriptions are rendered as a separate paragraph @jackahl
  Use the CSS prop --breadcrumbs-foregound for breadcrumbs links as default, with --link-foreground-color as fallback. @danalvrz
  Removed `Contents` shadow in favor of the core implementation. @sneridagh
  New reindex script @davisagli @jnptk 



### Frontend

#### Internal

- Fixed bug where markdown inline links in descriptions are rendered as a separate paragraph @jackahl
  Use the CSS prop --breadcrumbs-foregound for breadcrumbs links as default, with --link-foreground-color as fallback. @danalvrz
  Removed `Contents` shadow in favor of the core implementation. @sneridagh
  New reindex script @davisagli @jnptk 



### Project

No significant changes.




## 2.0.0a4 (2026-01-14)

### Backend


#### Breaking

- Convert organisational unit and location behaviors to support multiple values. There is an upgrade step which must be run to update existing content and indexes. @davisagli 


#### Bugfix

- Fixed sticky menu cut off at the bottom on smaller screens @iRohitSingh
  Fixed double navigation in cards that contains inner links in its body. @sneridagh
  Fixed rearrangement of files in drag-and-drop of folderish content. @Tishasoumya-02 


#### Internal

- Add example content for differentiate between technical and user-facing example content
  @iRohitSingh 



### Frontend

#### Bugfix

- Fixed sticky menu cut off at the bottom on smaller screens @iRohitSingh
  Fixed double navigation in cards that contains inner links in its body. @sneridagh
  Fixed rearrangement of files in drag-and-drop of folderish content. @Tishasoumya-02 
- Update Person and Event views to support multiple values for organisational unit and location. @davisagli 

#### Internal

- Add Cypress tests for Enter key behavior on focused blocks @iRohitSingh 



### Project


#### Documentation

- Fix spelling. @davisagli 



## 2.0.0a3 (2025-12-16)

### Backend


#### Feature

- Add option to sort listing blocks by user relevance (when solr is enabled). @davisagli [#207](https://github.com/kitconcept/kitconcept.intranet/issue/207)


#### Bugfix

- Update to kitconcept.core 2.0.0a6 (rename Path criteria, fix validation of Person username). @davisagli 


#### Internal

- Update kitconcept.solr to 2.0.0a8. @reebalazs 



### Frontend

#### Internal

- Update to kitconcept.solr 2.0.0.alpha-7. @davisagli [#207](https://github.com/kitconcept/kitconcept.intranet/issue/207)
- Re-enable acceptance tests for Person content type. @davisagli 
- Update @kitconcept/volto-solr to 2.0.0-alpha.8. @reebalazs 



### Project


#### Bugfix

- Fix solr configuration for demo sites. @davisagli 


#### Internal

- Update kitconcept.solr to 2.0.0a8 and @kitconcept/volto-solr to 2.0.0-alpha.8. Add tika service for SOLR text extraction. @reebalazs 


#### Documentation

- Add docs for passive targeting. @davisagli [#207](https://github.com/kitconcept/kitconcept.intranet/pull/207)



## 2.0.0a2 (2025-12-09)

### Backend


#### Bugfix

- Update to core 2a5.
  https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a5 @sneridagh 



### Frontend

#### Bugfix

- Update to core 2a5.
  https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a5 @sneridagh 



### Project

No significant changes.




## 2.0.0a1 (2025-12-01)

### Backend


#### Bugfix

- Update kitconcept.solr to 2.0.0.a6 @reebalazs 


#### Internal

- Hide secondary logo in mobile. Fixed teaser description update problem. Update core 2a4. @sneridagh 



### Frontend

#### Bugfix

- Update kitconcept.solr to 2.0.0.a6 @reebalazs 

#### Internal

- Hide secondary logo in mobile. Fixed teaser description update problem. Update core 2a4. @sneridagh 
- Rename internal package and folder for consistency. @sneridagh 



### Project

No significant changes.




## 2.0.0a0 (2025-11-13)

### Backend


#### Breaking

- Renamed code related to content lifecycle management from LCM to CLM. @iFlameing [#240](https://github.com/kitconcept/kitconcept.intranet/issue/240)
- Update to use Volto 19 and VLT 8. @sneridagh 


#### Feature

- Add backend for content ratings, and enable discussion and ratings for the Page content type. @iFlameing [#185](https://github.com/kitconcept/kitconcept.intranet/issue/185)
- Add service for feedback form. @iFlameing [#240](https://github.com/kitconcept/kitconcept.intranet/issue/240)
- Add votes behaviour to all default Plone content type. @iFlameing 


#### Bugfix

- Activate solr when creating a site with the setup_solr option enabled. @davisagli 


#### Internal

- Update to Volto 19a13 VLT 8a6. @sneridagh [#282.vlt8a6volto19a13](https://github.com/kitconcept/kitconcept.intranet/issue/282.vlt8a6volto19a13)
- Enable solr by default in the beispiele image. @davisagli 
- Enable solr for demo site. @davisagli 
- Several fixes - Update Volto 18.29.0 and vlt 7.5.1. @sneridagh 



### Frontend

#### Breaking

- Update to use Volto 19 and VLT 8. @sneridagh 

#### Feature

- Add Content Interactions component including rating, discussion, and sharing. @Tishasoumya-02, @iFlameing [#185](https://github.com/kitconcept/kitconcept.intranet/issue/185)
- Add Feedback Form @Tishasoumya-02 

#### Bugfix

- Fix aria-label for search input when solr is enabled. @reekitconcept, @davisagli 

#### Internal

- Update to Volto 19a13 VLT 8a6. @sneridagh [#282.vlt8a6volto19a13](https://github.com/kitconcept/kitconcept.intranet/issue/282.vlt8a6volto19a13)
- Added the prepublish script. 
- Several fixes - Update Volto 18.29.0 and vlt 7.5.1. @sneridagh 
- Update Share email text. @iFlameing 



### Project


#### Breaking

- Added versions consistency check in mrs-developer. @sneridagh 


#### Internal

- Enable solr for demo site. @davisagli 
- Fix solr hostname for demo stack. @davisagli 


#### Documentation

- Add documentation for content interactions. @iFlameing [#185](https://github.com/kitconcept/kitconcept.intranet/pull/185)
- Add docs for Feedback Contact Form and CLM fields. @iFlameing 



## 1.0.0b15 (2025-10-08)

### Backend


#### Bugfix

- Update to coreb5. @sneridagh 



### Frontend

#### Bugfix

- Update to coreb5. @sneridagh 



### Project

No significant changes.




## 1.0.0b14 (2025-10-07)

### Backend


#### Bugfix

- Fix phone icon not horizontally centered in the sticky menu. @tisto [#153](https://github.com/kitconcept/kitconcept.intranet/issue/153)
- Several fixes. Update to coreb4. @sneridagh [#265](https://github.com/kitconcept/kitconcept.intranet/issue/265)



### Frontend

#### Bugfix

- Several fixes. Update to coreb4. @sneridagh [#265.1](https://github.com/kitconcept/kitconcept.intranet/issue/265.1)
- Show job title above the description. @sneridagh [#265.2](https://github.com/kitconcept/kitconcept.intranet/issue/265.2)



### Project

No significant changes.




## 1.0.0b13 (2025-10-01)

### Backend

No significant changes.




### Frontend

#### Bugfix

- Added smartRenderer for customization of PersonSummary. @sneridagh 



### Project

No significant changes.




## 1.0.0b12 (2025-10-01)

### Backend


#### Bugfix

- Added smartTextRenderer, fix icons in calendar, fix low res images in cards, fix regression in teasers in edit mode. @sneridagh 



### Frontend

#### Bugfix

- Added smartTextRenderer, fix icons in calendar, fix low res images in cards, fix regression in teasers in edit mode. @sneridagh 



### Project

No significant changes.




## 1.0.0b11 (2025-09-29)

### Backend


#### Bugfix

- Update kitconcept.core to 1.0.0b1. @iFlameing [#258](https://github.com/kitconcept/kitconcept.intranet/issue/258)
- Fixed CSS issue with top blocks. Upgrade to core 1b2 (Volto 18.27.2 and VLT 7.1.0) @sneridagh 


#### Internal

- Update example content. Use German names, fix multiple smaller issues. @tisto [#259](https://github.com/kitconcept/kitconcept.intranet/issue/259)



### Frontend

#### Bugfix

- Fixed CSS issue with top blocks. Upgrade to core 1b2 (Volto 18.27.2 and VLT 7.1.0) @sneridagh 
- Fixed reset button in teasers using `preview_image_link`. Update to Volto 18.27.0. @sneridagh
  Redirect the user to homepage after logout. Update kitconcept-core to `1.0.0-beta.1`. @iFlameing 



### Project

No significant changes.




## 1.0.0b10 (2025-09-25)

### Backend

No significant changes.




### Frontend

#### Bugfix

- Fix search input styles in header @reebalazs [#173](https://github.com/kitconcept/kitconcept.intranet/issue/173)

#### Internal

- Fix cypress test for calendar block. @iFlameing 



### Project

No significant changes.




## 1.0.0b9 (2025-09-25)

### Backend


#### Bugfix

- Add Person job title to catalog metadata and default summary fields.
  There is an upgrade step to update the catalog.
  @davisagli 
- Include academic title in Person content title.
  There is an upgrade step to enable this and reindex existing Person content.
  @davisagli 
- Reset teaser button fix. Update to core 1b0. @sneridagh 


#### Internal

- Add example content of volto form block and update example content of
  Person Profile @iRohitSingh [#244](https://github.com/kitconcept/kitconcept.intranet/issue/244)
- Add three location example content objects [#246](https://github.com/kitconcept/kitconcept.intranet/issue/246)
- Add job titles to person example content @tisto [#254](https://github.com/kitconcept/kitconcept.intranet/issue/254)
- Update to kitconcept.voltolighttheme 7.0.0b7 and kitconcept.core 1.0.0a31. @davisagli 



### Frontend

#### Bugfix

- Fix Person Profile View Tablet and Mobile View @iRohitSingh [#247](https://github.com/kitconcept/kitconcept.intranet/issue/247)
- Fix link font size of person view @iRohitSingh [#249](https://github.com/kitconcept/kitconcept.intranet/issue/249)
- Add Person job title to the summary used in listings and teasers. @davisagli 
- Don't link to Person profile view in listings and teasers. @davisagli 
- Fix correct import for custom search css @reebalazs 
- Reset teaser button fix. Update to core 1b0. @sneridagh 



### Project

No significant changes.




## 1.0.0b8 (2025-09-22)

### Backend


#### Feature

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


#### Bugfix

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


#### Internal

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



### Frontend

#### Feature

- Add sticky feedback button @iRohitSingh [#123](https://github.com/kitconcept/kitconcept.intranet/issue/123)
- Add a wrapper(InheritedFieldWrapper) for showing inheritedField description and add expanders of lcm. @iFlameing [#178](https://github.com/kitconcept/kitconcept.intranet/issue/178)
- Added support for squared person images in teaser and listings. @sneridagh [#181](https://github.com/kitconcept/kitconcept.intranet/issue/181)
- Move https://github.com/kitconcept/volto-light-theme/pull/614 to here.
  Added TTW ConfigInjector feature. @sneridagh [#186](https://github.com/kitconcept/kitconcept.intranet/issue/186)
- Additional solr updates @reebalazs [#191](https://github.com/kitconcept/kitconcept.intranet/issue/191)
- Use new image field for persons. Upgrade to Plone 6.1.2, core 1a21, VLT7a26. @sneridagh [#201](https://github.com/kitconcept/kitconcept.intranet/issue/201)
- Add custom view for Person content type. @danalvrz [#236](https://github.com/kitconcept/kitconcept.intranet/issue/236)
- Add German as a supported frontend language. @davisagli 
- Add IFrame block. @danalvrz 
- Add RSS block. @danalvrz 
- Add byline in a slot below the title. @Tishasoumya-02 
- Add documentByLine feature @Tishasoumya-02 
- Add listing template listing with Date and cypress test for the same @Tishasoumya-02 
- Implement SOLR support using @kitconcept/volto-solr version 2.0.0-alpha.2. @ericof 
- Move the person square control panel field to have a dropdown, in order for it to be future proof. @sneridagh 

#### Bugfix

- Fix extra pipe separator after "Log in" link. @davisagli [#138](https://github.com/kitconcept/kitconcept.intranet/issue/138)
- Upgrade @plone-collective/volto-authomatic to version 3.0.0-alpha.4. @ericof [#180](https://github.com/kitconcept/kitconcept.intranet/issue/180)
- Several misc fixes. Update to core 1a18 and VLT 7a25. @sneridagh [#196](https://github.com/kitconcept/kitconcept.intranet/issue/196)
- Fix console error in StickyFeedbackButton @iRohitSingh [#238](https://github.com/kitconcept/kitconcept.intranet/issue/238)
- Add missing translations. Includes updating to Volto 18.26.0, VLT 7.0.0b2, and kitconcept-core 1.0.0a25. @davisagli 
- Change name of person_picture_aspect_ratio setting. @sneridagh 
- Fixed CSS problem in Search block. @sneridagh 
- Fixed problem with Person still showing blocks. Update core to 1a27. @sneridagh 
- Fixed regression in person grid teasers in edit mode. @sneridagh 
- Fixed slider flag position in simple variant, and calendar block icon. @sneridagh 
- Hide Roles field from Person edit form. @davisagli 
- Update iframe block to version 2.3.2. @danalvrz 
- Use Image component for showing image in PersonView component. @iFlameing 

#### Internal

- Fix acceptance test stability. @davisagli [#139](https://github.com/kitconcept/kitconcept.intranet/issue/139)
- Fix A11y test @iRohitSingh [#171](https://github.com/kitconcept/kitconcept.intranet/issue/171)
- Add cypress test for location and organisational unit content type. @iFlameing [#172](https://github.com/kitconcept/kitconcept.intranet/issue/172)
- Add cypress test of organisational_unit and location behaviors of Person content type. @iFlameing [#174](https://github.com/kitconcept/kitconcept.intranet/issue/174)
- Fix A11y of image block @iRohitSingh [#182](https://github.com/kitconcept/kitconcept.intranet/issue/182)
- Revert all the changes of feedback form. @iFlameing [#198](https://github.com/kitconcept/kitconcept.intranet/issue/198)
- Add missing a11y test @iRohitSingh [#202](https://github.com/kitconcept/kitconcept.intranet/issue/202)
- remove empty text rule in gridtext axe test jackahl [#203](https://github.com/kitconcept/kitconcept.intranet/issue/203)
- remove unnecessary rule disabelings in axe tests to harden them @jackahl [#212](https://github.com/kitconcept/kitconcept.intranet/issue/212)
- add a check for succesfull content request on all axe a11y tests to avaoid checking the 404 page @jackahl [#217](https://github.com/kitconcept/kitconcept.intranet/issue/217)
- remove further axe rule disabelings @jackahl [#221](https://github.com/kitconcept/kitconcept.intranet/issue/221)
- Fix A11y headlines Unique headings in example content @iRohitSingh [#227](https://github.com/kitconcept/kitconcept.intranet/issue/227)
- remove unique-id rule disabling in accordion a11y block @jackahl [#229](https://github.com/kitconcept/kitconcept.intranet/issue/229)
- Fix A11y of grid text @iRohitSingh [#231](https://github.com/kitconcept/kitconcept.intranet/issue/231)
- Remove the features transfered already to k.core. @sneridagh [#240](https://github.com/kitconcept/kitconcept.intranet/issue/240)
- Add German Translation for List with date @Tishasoumya-02 
- Add cypress test for preview image link using Image Widget @Tishasoumya-02 
- Add cypress test for sticky Menu @Tishasoumya-02 
- Check for 200 status in a11y tests. @davisagli 
- Hide LCM field and StickyFeedbackButton slide from left. @iFlameing 
- Update example content for slider-simple @Tishasoumya-02 



### Project


#### Feature

- Additional solr updates @reebalazs [#191](https://github.com/kitconcept/kitconcept.intranet/pull/191)
- Add SOLR to docker-compose files. @ericof 


#### Internal

- Add Solr startup scripts for development. @ericof [#108](https://github.com/kitconcept/kitconcept.intranet/pull/108)
- Use persistent GH token when deploying so, that containers can move between swarm nodes. @fredvd 


#### Documentation

- Added documentation for the squared person images for teasers and listings. @sneridagh [#181](https://github.com/kitconcept/kitconcept.intranet/pull/181)



## 1.0.0b7 (2025-08-05)

### Backend


#### Feature

- Added behavior for configuring blocks through the web. @sneridagh [#151](https://github.com/kitconcept/kitconcept.intranet/issue/151)
- Add organisational Unit content type. @iFlameing [#169](https://github.com/kitconcept/kitconcept.intranet/issue/169)
- Add Location content type. @iFlameing 
- Add `kitconcept.intranet.location` behavior. @iFlameing 
- Add `kitconcept.intranet.vocabularies.location` vocabulary. @iFlameing 


#### Internal

- Add an event content type with same start and end date. @iFlameing [#149](https://github.com/kitconcept/kitconcept.intranet/issue/149)
- Publish example content. @sneridagh [#155](https://github.com/kitconcept/kitconcept.intranet/issue/155)
- Update example content of carousel block. @iRohitSingh [#157](https://github.com/kitconcept/kitconcept.intranet/issue/157)
- Update to latest VLT 7a19 and core 1a15. @sneridagh [#161](https://github.com/kitconcept/kitconcept.intranet/issue/161)
- Update example content. @iRohitSingh [#167](https://github.com/kitconcept/kitconcept.intranet/issue/167)
- Polish features section; move images to images folder; cleanup; reorder top-level entries. @tisto [#168](https://github.com/kitconcept/kitconcept.intranet/issue/168)


#### Test

- Add kitconcept.intranet.testing.A11Y_TESTING fixture to be used with A11y tests. @ericof 
- Update Dockerfile.acceptance to be used in GHA. @ericof 



### Frontend

#### Feature

- Added feature for configuring blocks through the web. @sneridagh [#151](https://github.com/kitconcept/kitconcept.intranet/issue/151)
- Include `volto-form-block` as add-on. @robgietema [#152](https://github.com/kitconcept/kitconcept.intranet/issue/152)
- Customize EventMetadata block to handle Location behavior. @ericof 

#### Bugfix

- Fix extra request of Event Calendar block. @iFlameing [#149](https://github.com/kitconcept/kitconcept.intranet/issue/149)
- Fix EventMetaData view to display location. @danalvrz [#165](https://github.com/kitconcept/kitconcept.intranet/issue/165)

#### Internal

- Added all add-ons, VLT and @kitconcept/core to the build, using mrs-developer. @sneridagh [#148](https://github.com/kitconcept/kitconcept.intranet/issue/148)
- Bring back core test acceptance to its original place. @sneridagh [#156](https://github.com/kitconcept/kitconcept.intranet/issue/156)
- Pin all the add-ons to a tag. @sneridagh [#158](https://github.com/kitconcept/kitconcept.intranet/issue/158)
- Add cypress test for sort_on and sort_order for eventCalendar Block. @iFlameing [#160](https://github.com/kitconcept/kitconcept.intranet/issue/160)
- Update to latest VLT 7a19 and core 1a15. @sneridagh [#161](https://github.com/kitconcept/kitconcept.intranet/issue/161)
- Update VLT to 7.0.0a20 and fix a11y test @iRohitSingh [#163](https://github.com/kitconcept/kitconcept.intranet/issue/163)
- Update A11y link @iRohitSingh [#167](https://github.com/kitconcept/kitconcept.intranet/issue/167)
- Modify A11y configuration in Makefile. @ericof 
- Remove Makefile targets related to running the backend as a container. @ericof 



### Project


#### Bugfix

- GHA: Fix actions/upload-artifact settings for the acceptance tests. @ericof 


#### Internal

- Configure CODEOWNERS to route pull request review requests. @ericof 
- GHA: Add acceptance and a11y tests to the workflow. @ericof 
- Refactor Makefile to handle Acceptance and A11y tests. @ericof 


#### Documentation

- Added documentation for configuring blocks through the web. @sneridagh [#151](https://github.com/kitconcept/kitconcept.intranet/pull/151)
- Add instructions on how to update example content. @tisto 



## 1.0.0b6 (2025-07-17)

### Backend


#### Feature

- Example content for Event Calendar. @iFlameing [#140](https://github.com/kitconcept/kitconcept.intranet/issue/140)


#### Internal

- Fix acceptance fixture. @iRohitSingh @sneridagh [#137](https://github.com/kitconcept/kitconcept.intranet/issue/137)
- Remove temporarily unit tests related to content creation. @sneridagh [#137](https://github.com/kitconcept/kitconcept.intranet/issue/137)
- Added VLT example content under `/features/examples`. @sneridagh [#138](https://github.com/kitconcept/kitconcept.intranet/issue/138)
- Added new event calendar block.
  Added `footer_main_logo_inversed` image field to kitconcept.footer behavior, and related frontend code.
  Several fixes.
  Update to core 1a12. @sneridagh 
- Update to core 1a13. @sneridagh 


#### Test

- Implement robotframework support for acceptance tests. @ericof 



### Frontend

#### Internal

- Transfer and adjust acceptance tests from VLT. @iRohitSingh @sneridagh [#137](https://github.com/kitconcept/kitconcept.intranet/issue/137)
- Added new event calendar block.
  Added `footer_main_logo_inversed` image field to kitconcept.footer behavior, and related frontend code.
  Several fixes.
  Update to core 1a12. @sneridagh 
- Update to core 1a13. @sneridagh 

#### Test

- Add cypress test for navigation_title, kicker and Breadcrumbs @iRohitSingh 



### Project


#### Internal

- Fix acceptance fixture. @iRohitSingh @sneridagh [#137](https://github.com/kitconcept/kitconcept.intranet/pull/137)


#### Documentation

- Added documentation infrastructure. @sneridagh 



## 1.0.0b5 (2025-06-30)

### Backend


#### Bugfix

- Fixed `remove-data` command. @sneridagh 
- Several bugfixes. Update to Volto 18.23.0 and kitconcept.core 1.0.0a9. @sneridagh 
- Update to kitconcept.core 1.0.0a10. @sneridagh 
- Update to kitconcept.core 1.0.0a11. @sneridagh 


#### Internal

- Add example content of people, event and news item content type @iRohitSingh 


#### Test

- Speedup test run. @ericof 



### Frontend

#### Bugfix

- Fixed default `selectedItemAttrs` for Teaser to include Person specific attributes. Update to kitconcept.core 1.0.0a11. @sneridagh 
- Several bugfixes. Update to Volto 18.23.0 and kitconcept.core 1.0.0a9. @sneridagh 
- Several bugfixes. Update to kitconcept.core 1.0.0a10. @sneridagh 



### Project


#### Internal

- Added convenience top Makefile for removing content data and create site. @sneridagh 
- Refactor GHA workflow to support deployments to all pushes to main. @ericof 
- Support deploying to additional targets. @ericof 



## 1.0.0b4 (2025-06-10)

### Backend


#### Bugfix

- Remove behaviors, since they are set in core. @sneridagh 


#### Internal

- Add example content of Sticky menu ,Person content type and update footer example
  content and background color @iRohitSingh 
- Adds test to /@system get endpoint. @ericof 
- Update to kitconcept/core 1.0.0a8. @sneridagh 



### Frontend

#### Internal

- Update to kitconcept/core 1.0.0a8. @sneridagh 



### Project

No significant changes.




## 1.0.0b3 (2025-05-23)

### Backend


#### Feature

- Support external authentication with pas.plugins.oidc and pas.plugins.authomatic. @ericof [#101](https://github.com/kitconcept/kitconcept.intranet/issue/101)
- Site creation form now allows you to select which type of authentication do you want to setup. @ericof 


#### Bugfix

- Development: Fixed typos in backend/Makefile that prevented the creation of new sites. @ericof 


#### Internal

- Moved c.person to k.core. @sneridagh 
- Upgrade kitconcept.core to version 1.0.0a5. @ericof 



### Frontend

#### Internal

- Upgrade @kitconcept/core to version 1.0.0-alpha.5. @ericof 
- Upgrade @plone/volto to version 18.22.0. @ericof 



### Project


#### Documentation

- Update README.md with screenshots of new site creation. @ericof [#101](https://github.com/kitconcept/kitconcept.intranet/pull/101)



## 1.0.0b2 (2025-05-15)

### Backend


#### Feature

- Upgrade kitconcept.core to version 1.0.0a3. @ericof 



### Frontend

#### Feature

- Upgrade @kitconcept/core to version 1.0.0-alpha.3. @ericof 

#### Internal

- Update to Volto 18.20.0 and remove duplicated add-ons declarations. @sneridagh [#102](https://github.com/kitconcept/kitconcept.intranet/issue/102)



### Project

No significant changes.




## 1.0.0b1 (2025-05-13)

### Backend


#### Breaking

- The adoption of kitconcept.core breaks existing installations. Please refer to the documentation about how to migrate to this new version. @ericof 


#### Feature

- Added control panel for global project intranet settings. @sneridagh [#98](https://github.com/kitconcept/kitconcept.intranet/issue/98)
- Use kitconcept.core version 1.0.0a2 @ericof 


#### Internal

- Added missing update of `uv.lock`. @sneridagh 
- Pin Python version to 3.12 @ericof 



### Frontend

#### Breaking

- The adoption of @kitconcept/core could break existing customizations @ericof 

#### Feature

- Added support for adding custom_css in a slot using Helmet @sneridagh 
- Use @kitconcept/core version 1.0.0-alpha.2 @ericof 



### Project


#### Internal

- Replace references to PLONE_VERSION (plone-version) by kc-version @ericof 



## 1.0.0a18 (2025-05-07)

### Backend


#### Internal

- Force Intranet header and intranet flag default content in example content. @sneridagh [#91](https://github.com/kitconcept/kitconcept.intranet/issue/91)
- Upgrade to VLT 6.0.0a24. @sneridagh 



### Frontend

#### Internal

- Upgrade to VLT 6.0.0a24. @sneridagh 



### Project

No significant changes.




## 1.0.0a17 (2025-04-02)

### Backend


#### Bugfix

- Container: Keep python packages installed by plone/server-builder image. @ericof [#89](https://github.com/kitconcept/kitconcept.intranet/issue/89)



### Frontend

No significant changes.


### Project

No significant changes.




## 1.0.0a16 (2025-04-02)

### Backend

No significant changes.




### Frontend

No significant changes.


### Project


#### Bugfix

- GHA: Fix issues with tag workflow @ericof 



## 1.0.0a15 (2025-04-02)

### Backend


#### Feature

- Upgrade Products.CMFPlone to version 6.1.1 @ericof [#86](https://github.com/kitconcept/kitconcept.intranet/issue/86)
- Force kitconcept.voltolighttheme version 6.0.0a21 @ericof 



### Frontend

No significant changes.


### Project


#### Internal

- GHA: Deploy only on new Tags, not on pushes to main @ericof 



## 1.0.0a14 (2025-04-02)

### Backend

No significant changes.




### Frontend

#### Feature

- Unify usage of header actions. @sneridagh [#85](https://github.com/kitconcept/kitconcept.intranet/issue/85)
- New site customization settings: `has_intranet_header`, `has_fat_menu`. @sneridagh [#85](https://github.com/kitconcept/kitconcept.intranet/issue/85)
- Update to VLT 6a21. @sneridagh [#88](https://github.com/kitconcept/kitconcept.intranet/issue/88)

#### Internal

- Update to Volto 18.11.0 and VLT 6a20. @sneridagh [#85](https://github.com/kitconcept/kitconcept.intranet/issue/85)



### Project

No significant changes.




## 1.0.0a13 (2025-04-01)

### Backend

No significant changes.




### Frontend

No significant changes.


### Project


#### Bugfix

- GHA: Fix manual_deploy workflow not working for branches other than main. @ericof 
- The docker-compose.yml shipped here does not need a database (or relstorage) @ericof 


#### Internal

- GHA: Update docker/build-push-action to v6 @ericof 
- Refactor container image creation for beispiele. @ericof 



## 1.0.0a12 (2025-03-25)

### Backend


#### Bugfix

- Fix hatchling packaging issue with building wheels. @ericof 



### Frontend

#### Feature

- Upgrade to VLT 6a19. @sneridagh [#84](https://github.com/kitconcept/kitconcept.intranet/issue/84)



### Project

No significant changes.




## 1.0.0a11 (2025-03-24)

### Backend

No significant changes.




### Frontend

#### Internal

- Update to use latest VLT 6a18. @sneridagh [#82](https://github.com/kitconcept/kitconcept.intranet/issue/82)



### Project


#### Internal

- Allow entries on the repository changelog @ericof 
- Fix backend service name reference on the frontend service. @ericof 
- GHA: Update changelog workflow. @ericof 
- Use beispile image, by default, for docker-compose.yml. @ericof 



## 1.0.0a10 (2025-03-21)

### Backend


#### Breaking

- Upgrade to split customization behavior in several ones, and renamed them to use `voltolightheme`. @sneridagh [#77](https://github.com/kitconcept/kitconcept.intranet/issue/77)


#### Feature

- Use released version of `kitconcept.voltolightheme`. @sneridagh [#77](https://github.com/kitconcept/kitconcept.intranet/issue/77)
- Remove local development of the customization behaviors after transfer them to `kitconcept.voltolightheme`. @sneridagh [#77](https://github.com/kitconcept/kitconcept.intranet/issue/77)


#### Internal

- Add script to dump constraints from pyproject.toml to a constraints.txt file during Docker image build @ericof 
- Fix ruff configuration for isort @ericof 
- On GitHub, add a workflow to check a PR has changelog entries @ericof 
- Upgrade plone.distribution to version 3.1.1 @ericof 
- Upgrade plone.restapi to version 9.13.0 @ericof 



### Frontend

#### Internal

- Update to use Volto 18.10.1 and adjustments for new VLT package layout. @sneridagh [#77](https://github.com/kitconcept/kitconcept.intranet/issue/77)
- Move to a released version of `@kitconcept/volto-light-theme`. @sneridagh [#77](https://github.com/kitconcept/kitconcept.intranet/issue/77)
- On GitHub, add a workflow to check a PR has changelog entries @ericof 



## 1.0.0a9 (2025-03-12)

### Backend


#### Feature

- Use plone.exportimport 1.1.0 @ericof 


#### Internal

- Add a target $(VENV_FOLDER) to the backend Makefile as an alias to install. @ericof 



### Frontend

No significant changes.


## 1.0.0a8 (2025-03-11)

### Backend


#### Feature

- Adds preview_image_link behavior to Link, Event, News Item, Image, File, Person content types @sneridagh 


#### Bugfix

- Upgrade to plone.autoinclude 2.0.0 [@ericof] 


#### Internal

- Refactor backend installation [@ericof] [#69](https://github.com/kitconcept/kitconcept.intranet/issue/69)



### Frontend

#### Feature

- Update @plone/volto to version 18.9.2 @sneridagh 
- Update volto-banner-block to latest, add dependencies. @sneridagh 



## 1.0.0a6 (2025-03-05)

### Backend

No significant changes.




### Frontend



## 1.0.0a5 (2025-02-12)

### Backend


#### Feature

- Upgrade Plone to version 6.1.0 [@ericof] [#64](https://github.com/kitconcept/kitconcept.intranet/issue/64)



### Frontend

#### Feature

- Upgrade Volto to version 18.8.2 [@ericof] [#65](https://github.com/kitconcept/kitconcept.intranet/issue/65)

#### Bugfix

- Install corepack on the frontend image to avoid requiring internet connection during startup [@ericof] [#62](https://github.com/kitconcept/kitconcept.intranet/issue/62)



## 1.0.0a4 (2025-02-06)

### Backend

No significant changes.




### Frontend

#### Internal

- Fix Docker image generation [@ericof] 



## 1.0.0a3 (2025-02-06)

### Backend


#### Internal

- Allow use of environment variables for create-site script [@ericof] [#55](https://github.com/kitconcept/kitconcept.intranet/issue/55)



### Frontend



## 1.0.0a2 (2024-10-01)

### Backend


#### Bugfix

- Generate Docker images on tag creation [@ericof] [#51](https://github.com/kitconcept/kitconcept.intranet/issue/51)


#### Internal

- Fixes a warning in the Acceptance tests docker image creation [@ericof] 
- Improve GHA to generate the backend Docker image [@ericof] 
- Release ghcr.io/kitconcept/kitconcept-intranet-backend image with tags [@ericof] 



### Frontend

#### Internal

- Release ghcr.io/kitconcept/kitconcept-intranet-frontend image with tags [@ericof] 



## 1.0.0a0 (2024-10-01)

### Backend


#### Feature

- Initial version of kitconcept.intranet [@tisto] [#1](https://github.com/kitconcept/kitconcept.intranet/issue/1)
- Make public workflow the default workflow for new Intranets [@ericof] [#2](https://github.com/kitconcept/kitconcept.intranet/issue/2)
- Provide two options of workflow: One for public intranets, the other one for intranets that require authentication [@ericof] [#48](https://github.com/kitconcept/kitconcept.intranet/issue/48)


#### Bugfix

- Fix dos_protection error [@reebalazs] [#9](https://github.com/kitconcept/kitconcept.intranet/issue/9)


#### Internal

- Apply plone/meta [@ericof] [#7](https://github.com/kitconcept/kitconcept.intranet/issue/7)
- Upgrade backend to use ruff, hatch and uv [@ericof] [#49](https://github.com/kitconcept/kitconcept.intranet/issue/49)



### Frontend

#### Feature

- Initial version of kitconcept.intranet [@tisto] [#1](https://github.com/kitconcept/kitconcept.intranet/issue/1)



