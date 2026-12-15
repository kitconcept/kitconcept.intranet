# Changelog

<!-- You should *NOT* be adding new change log entries to this file.
     You should create a file in the news directory instead.
     For helpful instructions, please see:
     https://6.docs.plone.org/volto/developer-guidelines/contributing.html#create-a-pull-request
-->

<!-- towncrier release notes start -->

## 3.13.3 (2026-12-15)


### Bugfix

- Fix dependency manifest used for downstream projects to match the actual installed versions. @davisagli 

## 3.13.2 (2026-12-15)

No significant changes.


## 3.13.1 (2026-12-10)


### Internal

- Updated `@kitconcept/volto-light-theme` to 8.3.1 and `@kitconcept/volto-heading-block` to 2.6.1. @sneridagh 

## 3.13.0 (2026-12-10)


### Feature

- Added a "Last change note" column to the table listing variation. @iFlameing 
- Added a personal dashboard page at `<person>/dashboard` that shows the default Dashboard layout until the user edits it. @iFlameing 
- Added the review due, review delegated and feedback notifications, and hid the unused "Mark Changes Required" review action. @iFlameing 
- Enable the HTML block for Site Administrators @iRohitSingh 


### Bugfix

- Clicking a keyword at the bottom of a page lists only the pages with that keyword, also after changing the sort order or the tab: update @kitconcept/volto-solr to 3.0.0-alpha.4. https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/885 @reekitconcept [#885](https://github.com/kitconcept/kitconcept.intranet/issue/885)
- CSV table blocks in Wiki Pages load their file again for visitors who cannot edit the file, and when the block holds a download link of the file (both showed "The CSV file could not be loaded. (404)"). https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/887 @reekitconcept [#887](https://github.com/kitconcept/kitconcept.intranet/issue/887)
- Wiki Pages: pasting a large document with images no longer freezes the browser or loses images; the images upload one at a time with a progress message, and the page can't be saved until they are uploaded. https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/893 @reekitconcept [#893](https://github.com/kitconcept/kitconcept.intranet/issue/893)
- Back and Forward navigation return to the scroll position the page had, instead of the top of the page. A reload keeps the position too. @sneridagh 
- Fix Object Browser icon view in two columns @iRohitSingh 
- Rebased the wiki table shadows on @plone/plate 1.0.0-alpha.27, so the cell borders set in the table toolbar show again with its new content styles. Added an acceptance test for the cell borders and made the visual regression snapshots sensitive to light lines such as the cell borders. @sneridagh 
- The button of the Button block no longer stays dark after a mouse click, as if it were still pressed. It keeps the dark colours on hover, while pressed and on keyboard focus. @sneridagh 
- The wiki page view, its history diff and the open discussions count read the `main` region of wiki pages, and the legacy `__somersault__` block of pages not migrated yet. Pages saved by the new editor or migrated by the kitconcept.plate upgrade step showed nothing. @sneridagh 
- Wiki Pages: an image that can't be uploaded shows a short message naming the image instead of the server's error with its traceback. @reekitconcept 


### Internal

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

## 3.12.1 (2026-11-25)


### Bugfix

- Align the workspace header search field to the right again, next to the notification bell. @sneridagh 
- Center the header search again on desktop: the complementary logo column gets the same 300px as the larger logo column, so the search no longer sits 50px right of the middle. https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/871 @sneridagh 
- Fix horizontal scroll on mobile caused by the footer containers' side margins. @Tishasoumya-02 


### Internal

- Updated `@plone-collective/volto-authomatic` to 3.1.1. After login, an absolute `return_url` other than a loopback address now falls back to the site root, and a loopback `return_url` asks for explicit consent on the new `/login-consent` page, whose Allow button now hands the token to the local application. @ericof 

## 3.12.0 (2026-11-24)


### Feature

- Give the workspace area its own calm look, set apart from the portal: a warm light grey rail and navigation column, a white content area and top bar without separator lines, warm near-black text and no accent colour. https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/875 @sneridagh 
- Increased the maximum width of the header logo from 200px to 300px on desktop. @sneridagh 


### Bugfix

- Update to Volto 19.8.2. @sneridagh 


### Internal

- Update @kitconcept/core to 2.2.1, @kitconcept/volto-light-theme to 8.1.5, and the block add-ons to the versions VLT 8.1.5 uses, including @kitconcept/volto-highlight-block 5.3.0 and @kitconcept/volto-slider-block 7.2.0. @sneridagh 

## 3.11.0 (2026-11-20)


### Bugfix

- Wiki Page tables, follow-up of the width model review: a column delete on a table with a custom width but no stored column widths (set by the handle of #824) takes the deleted column's rendered width off the table instead of stretching the remaining columns; a drag on a step table clamped to the page no longer shows the stored column widths for one frame when it starts; a width drag follows only the pointer that started it; the first column's offset is measured also when every row has a merged cell; one shared cell width style for the editor and the view. https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/836 @reekitconcept [#836](https://github.com/kitconcept/kitconcept.intranet/issue/836)
- Fixed the sticky menu covering the maintenance banner. @iFlameing 
- Update `@eeacms/volto-taxonomy` to 7.1.0: the taxonomy settings no longer offer the field prefix, and deleting a term that content uses asks for confirmation. @sneridagh 
- Update to Volto 19.8.0. @sneridagh 
- Update to Volto 19.8.1. @sneridagh 


### Internal

- Updated the volto-image-editor version to 1.2.0. @TimoBroeskamp 

## 3.10.0 (2026-11-17)


### Feature

- Wiki Page tables, the width model of #828: a border between two columns moves width between the two columns and keeps the table's width (once the neighbour is at its minimum the table grows); the right edge is double, the last column's edge resizes that column and the table's handle scales all columns, both snap a width on a step to that step; a table can grow past the page, held past the edge it keeps growing (slowly within 24px, fast beyond); a table wider than the page scrolls into the area left of the text; a "Centre table" toggle centres a wide table in the editor and the view ("Alignment: Left → Centred" in the history). https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/836 @reekitconcept [#836](https://github.com/kitconcept/kitconcept.intranet/issue/836)
- Add `@eeacms/volto-taxonomy` 7.0.0 to the distribution. @sneridagh 
- Added a notification center (MVP): a bell with unread badge and dropdown in the header, a `/notifications` overview page with mark as read and per-type preferences. All of it is hidden when the notification center is turned off in the Intranet Settings. @sneridagh 
- Watch content: logged-in users can watch a content item with the eye toggle in "About this content" (or next to Like below the content) and get an email when it changes. @sneridagh 


### Bugfix

- Wiki Page history diff, split view: the older side draws a changed block with the older version's properties, so a table shows its own column widths, width and alignment on each side (both sides showed the newer ones). https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/852 @reekitconcept [#852](https://github.com/kitconcept/kitconcept.intranet/issue/852)

## 3.9.0 (2026-11-16)


### Bugfix

- Fix sidebar and popover menu issue in content reminder @Tishasoumya-02 
- Made the workspace navigation tree sticky and hid it in the control panel. @iFlameing 
- Update to Volto 19.7.1. @sneridagh 

## 3.8.0 (2026-11-12)


### Bugfix

- Update to Volto 19.7.0. @iFlameing 

## 3.7.0 (2026-11-05)


### Feature

- Wiki Page tables: a table can be wider than the reading column. The new "Width" group in the table cell toolbar offers Text width, Wide (up to 1280px) and Full width; a pasted table with 6 or more columns becomes wide, with 10 or more full width. In print a wide table shrinks to the page. @reekitconcept [#823](https://github.com/kitconcept/kitconcept.intranet/issue/823)
- Wiki Page tables: a resize handle on the right edge of a table sets a width of its own in px ("Resize table"); while dragging, the width snaps to Text width, Medium, Wide and Full width, and a drag that ends on one of them stores that step. The width menu shows the custom width and resets it to a step; stored column widths scale with the table; the view and the history diff show the width ("Width: Medium → 1180px"). https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/824 @reekitconcept [#824](https://github.com/kitconcept/kitconcept.intranet/issue/824)
- Wiki Page tables: a new width step "Medium" (1040px) between Text width and Wide, chosen like the other steps from the "Width" menu of the table toolbar; Wide is the layout width (1440px) again; a table wider than the text keeps a 10px margin to the sides of the content area; a pasted table with 6 or more columns becomes Medium, with 8 or more Wide, with 10 or more Full width. @reekitconcept [#825](https://github.com/kitconcept/kitconcept.intranet/issue/825)
- Add @kitconcept/volto-maintenance-banner add-on. @Tishasoumya-02 
- Made the workspace filters on the Tasks page and in the header search use the same searchable workspace menu as the sidebar switcher. @iFlameing 
- Update to @kitconcept/volto-plate 1.0.0-alpha.40. Adds colored initials when showing a person pill for a user with no portrait. @davisagli 
- Use the shared initials color palette for avatars in search results, header search, workspace markers and the navigation sidebar header. @iFlameing 


### Bugfix

- Wiki Page tables: in the editor, a table that fits no longer shows a horizontal scrollbar (the resize handle of the last column stuck out a few pixels). @reekitconcept [#783](https://github.com/kitconcept/kitconcept.intranet/issue/783)
- Fixed the byline showing the creators of a previously edited or added page after navigating away from the form. @iFlameing 
- Merged the volto-plate 1.0.0-alpha.39 discussion slot into the customized wiki editor kit, so comments on tables and code blocks are shown outside the table body and code. @Tishasoumya-02 
- Pass portraits from the backend data to PersonPill in the byline, About this content and tasks, so users without a portrait get the placeholder avatar instead of a broken image. In add mode, the byline now shows the current user as creator instead of the creators of the parent. @iFlameing 
- Update @kitconcept/volto-plate to 1.0.0-alpha.39. Fixes mention portraits on deployed sites, overflowing comment text, comment popover layout for tables and code blocks, and line-break suggestion indicators. @davisagli 

## 3.6.1 (2026-10-26)


### Bugfix

- Update to Volto 19.5.1 and rebuild the frontend image with Node 24.22.1. @davisagli 

## 3.6.0 (2026-10-23)


### Feature

- Added a search field, Portal/Workspaces sections and a scrollable list to the navigation tree workspace switcher. @iFlameing 

## 3.5.0 (2026-10-22)


### Feature

- Added a clear button to the header search field and a "Close search" button on the search page. @iFlameing 
- Bump `@kitconcept/volto-keywordmanager` to version 1.0.0-alpha.4. @jnptk 
- Update @kitconcept/volto-plate to 1.0.0-alpha.38: wiki pages support inline comments in view mode, and table of contents entries no longer show overlapping hover frames. The `PlateEditorRenderer` and `wiki-renderer` shadows are rebased on it. @sneridagh 


### Bugfix

- Hide images and files in the workspace navigation tree. @iFlameing 
- Update @kitconcept/volto-light-theme to 8.1.2: the sharing page matches the site layout width, the accordion width is fixed in edit mode, and the event calendar block variations are configured separately from the listing block ones. @sneridagh 

## 3.4.0 (2026-10-19)


### Feature

- Wiki Page tables: a footer cell can show, besides the sum, the average, the minimum, the maximum or the count of its column ("Calculation" menu in the cell toolbar); minimum and maximum also work on date columns; cells that cannot be used are skipped and the result says how many. In the view, while a filter hides rows, the footer shows the results over the visible rows. @reekitconcept [#750](https://github.com/kitconcept/kitconcept.intranet/issue/750)
- Wiki Page tables: in the editor, a footer cell with a calculation is marked light blue (computed, not editable by hand) or light red when the calculation has no result because the column holds nothing it can use; the view is unchanged. @reekitconcept [#750](https://github.com/kitconcept/kitconcept.intranet/issue/750)


### Bugfix

- Fix regression in merge in #426. @sneridagh 
- Hide content interactions and the parent's related items in add mode, and render related items at the default container width. @iFlameing 
- Update the navigation tree workflow state immediately after a workflow transition. @iFlameing 
- Use volto-plate PersonPill for intranet @iRohitSingh 

## 3.3.0 (2026-10-13)


### Feature

- Wiki Page tables: "Footer row" in the cell toolbar adds a footer row at the bottom of the table (and removes it again); a footer cell can show the sum of its column ("Sum" in the cell toolbar), updated while editing and stored with the page. The footer row is neither sorted nor filtered in the view. The demo page "Projektbudget 2026" ships its "Gesamt" row as footer with sums. @reekitconcept [#750](https://github.com/kitconcept/kitconcept.intranet/issue/750)
- Add a "Dashboard" link to the personal tools menu pointing to the current user's Person dashboard. @sneridagh [#758](https://github.com/kitconcept/kitconcept.intranet/issue/758)
- Add tab in ContentType.jsx customization to change workflows per content type. @jnptk 
- Update @kitconcept/volto-light-theme to 8.1.0. @iFlameing 


### Bugfix

- Make the "List with date" and "Table" listing variations available in listing blocks inside a Grid block. @danalvrz 
- Redesign the document byline to match the intranet 3.0 design. @iFlameing 
- Update @kitconcept/volto-plate to 1.0.0-alpha.37 @iFlameing 


### Internal

- Update @kitconcept/volto-light-theme to 8.1.1 and @kitconcept/volto-introduction-block to 1.4.2. @sneridagh 

## 3.2.0 (2026-10-13)


### Feature

- Wiki Page tables: CSV text pasted into a Wiki Page (from a file, a text editor or a spreadsheet export; semicolons, tabs or commas) becomes a table with a header row. @reekitconcept [#751](https://github.com/kitconcept/kitconcept.intranet/issue/751)
- Wiki Page tables: the new "CSV table" block (slash menu) shows a CSV file from inside the intranet as a read-only table with sorting and filtering; the file is read again whenever the page is shown. @reekitconcept [#751](https://github.com/kitconcept/kitconcept.intranet/issue/751)
- Add Table listing variation. @danalvrz 
- Add a Tasks view with My tasks and All tasks tabs, workspace filtering, task counts, source links, due dates, workspace and assignee columns. @davisagli 
- Show count of open inline comments in the byline. @davisagli 
- Update @kitconcept/volto-keywordmanager to 1.0.0a3. @jnptk 


### Bugfix

- Fix duplicate portrait image in Person search results. @davisagli [#763](https://github.com/kitconcept/kitconcept.intranet/issue/763)
- Wiki Pages: markdown (e.g. a markdown table) copied from a code editor such as VS Code or Cursor is parsed as markdown when pasted; before, it had to be pasted as plain text (Shift+Cmd+V). @reekitconcept 

## 3.1.0 (2026-10-08)


### Feature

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


### Bugfix

- Add 100px bottom padding to comments inside workspaces @iRohitSingh 
- Hide site footer when adding images or files in workspace content @iRohitSingh 
- Removed the misleading "@ mention a person" hint from the comment form placeholder. @iFlameing 
- Update @kitconcept/volto-light-theme to 8.0.2: the tags no longer overlap the last block of a page when that block has a background color. @sneridagh 
- Update @kitconcept/volto-plate to 1.0.0-alpha.34 (@plone/plate 1.0.0-alpha.24): the wiki editor sidebar follows the selected block (Block tab for images, Document tab for everything else) and no longer shows the unused Order tab, and the Plate editor strings are translatable. @sneridagh 
- Update @kitconcept/volto-plate to 1.0.0-alpha.36: pasted plain text keeps the style of where it lands, and the "Image" and "Diagram" slash menu items are translated. @sneridagh 


### Internal

- Added the quanta container to the shadowed search to take the correct styles. @TimoBroeskamp 
- Update @kitconcept/volto-logos-block to 4.0.1 @iRohitSingh 
- Updated Volto to 19.5.0. @iFlameing 

## 3.0.3 (2026-10-02)


### Feature

- Wiki Page tables look and behave like Confluence tables: full width, light grey cell grid, grey bold header row, compact hyphenated cells, row hover, in the editor and in the view (fixes the shifted borders and ~120px tall rows, #546). `/table` and a new "Insert table" toolbar button insert a 3 × 3 table with a header row; the cell toolbar gets a "Header row" toggle; Tab / Shift+Tab move between cells and Tab in the last cell appends a row; Backspace at the start of a cell no longer merges it into the previous cell; column widths are visible, persist and render the same in the view; wide tables scroll inside the page. @reekitconcept [#655](https://github.com/kitconcept/kitconcept.intranet/issue/655)
- Wiki Page tables: readers can sort by any column (German numbers, amounts and dates understood) and filter tables with more than five rows; editors can drag rows and columns to reorder them (mouse, touch, keyboard, screen readers, via react-aria) or use the new move buttons in the cell toolbar. Sorting and filtering are per visit and not stored; the history diff always shows the stored order. @reekitconcept [#666](https://github.com/kitconcept/kitconcept.intranet/issue/666)
- Wiki Page tables: the cell toolbar has icons that show the row or column being inserted or deleted (Tabler icons in the style of the Lucide set) instead of plain arrows next to the move arrows and a generic ✕; delete actions are red and come last in their group. @reekitconcept [#674](https://github.com/kitconcept/kitconcept.intranet/issue/674)


### Bugfix

- Hide navigation when adding a Workspace @iRohitSingh [#Hide_navigation](https://github.com/kitconcept/kitconcept.intranet/issue/Hide_navigation)
- Fix css of solr search @iRohitSingh [#solr_search](https://github.com/kitconcept/kitconcept.intranet/issue/solr_search)
- Fixed the caret sliding into place with an animation after pressing Enter on the last paragraph of a Wiki Page in edit mode. @sneridagh 


### Internal

- Updated `@plone-collective/volto-authomatic` to 3.0.0. @sneridagh [#authomatic-3.0.0](https://github.com/kitconcept/kitconcept.intranet/issue/authomatic-3.0.0)
- Update @kitconcept-volto-solr to 3.0.0-alpha.3. @iRohitSingh [#solr-3.0.0-alpha.3](https://github.com/kitconcept/kitconcept.intranet/issue/solr-3.0.0-alpha.3)
- Update @kitconcept/volto-plate to 1.0.0-alpha.30 (@plone/plate 1.0.0-alpha.20, Plate.js 53) and rebuild the wiki table shadows on the new upstream files. @reekitconcept [#360](https://github.com/kitconcept/kitconcept.intranet/issue/360)


### Tests

- Playwright acceptance tests for wiki tables (insert, editing, paste, sorting, filtering, moving rows and columns, search) and the Wiki Page history diff, following the manual test plans; the demo content is exported as JSON fixtures with `backend/scripts/export_acceptance_fixtures.py`. @reekitconcept [#667](https://github.com/kitconcept/kitconcept.intranet/issue/667)

## 3.0.2 (2026-09-22)


### Feature

- Render Wiki Page diffs with Plate's diff plugin instead of Volto's HTML string diff, which showed nothing for Plate content: word-level text changes, added and removed blocks, changed block settings ("Alignment: Left → Centred"), split and unified view, German labels. @reekitconcept [#639](https://github.com/kitconcept/kitconcept.intranet/issue/639)


### Bugfix

- Wiki Page diff: table rows, cells and columns are marked without breaking the table; image and callout settings get readable names; unset dates no longer show as 1 January 1970; added/removed rows are hidden on the other side of the split view; the diff renders with volto-plate 1.0.0-alpha.28 (toggle visibility provider). @reekitconcept [#642](https://github.com/kitconcept/kitconcept.intranet/issue/642)

## 3.0.1 (2026-09-18)

No significant changes.


## 3.0.0 (2026-09-17)


### Bugfix

- Update use of clickable_profile_link and PersonSummary @Tishasoumya-02 [#update-use-of-clickable-profileLinkandPersonSummary](https://github.com/kitconcept/kitconcept.intranet/issue/update-use-of-clickable-profileLinkandPersonSummary)
- Add missing placeholder image for Person content types @iRohitSingh [#395](https://github.com/kitconcept/kitconcept.intranet/issue/395)
- Fix person portraits leaking the internal backend URL in SSR: PersonPill now flattens the given portrait and falls back to the public `/@portrait/<id>` endpoint when it is still an absolute (internal) URL. @sneridagh [#502](https://github.com/kitconcept/kitconcept.intranet/issue/502)


### Internal

- Adjusted the container-width for the floating images to be default width. @TimoBroeskamp 
- Stamp the distribution's `volto_version` during release with `uvx repoplone deps stamp-volto-version` instead of an inline Node one-liner in `.release-it.json`. @sneridagh 
- Update @kitconcept/volto-plate to 1.0.0-alpha.28. @iFlameing 
- Update VLT final. @sneridagh 

## 3.0.0-alpha.5 (2026-09-11)


### Bugfix

- Fix broken Avatar pictures @iRohitSingh [#480](https://github.com/kitconcept/kitconcept.intranet/issue/480)
- Use the specified English and German labels for authors, the responsible person, and page feedback. @sneridagh [#622](https://github.com/kitconcept/kitconcept.intranet/issue/622)
- @kitconcept/volto-plate to 1.0.0-alpha.26. @sneridagh 
- Fix the Status icons in content folder @Tishasoumya-02 
- Show all configured CLM authors in the About This Content panel, fall back to content creators when no authors are set, and load user portraits through Volto's portrait middleware. @sneridagh 
- Show the configured feedback person as the effective feedback recipient, falling back to the responsible person. @sneridagh 
- Show the workspace navigation portal and hide the like/comment/share footer for content nested inside a workspace (not just the workspace and wiki pages themselves). @iFlameing 


### Internal

- Upgrade kitconcept-core to 2.0.0b7, Volto Light Theme to 8.0.0a32, and Volto Banner Block to 1.2.1. @sneridagh 

## 3.0.0-alpha.4 (2026-09-10)


### Feature

- Update @kitconcept/volto-solr to ^3.0.0-alpha.2. @reebalazs [#570](https://github.com/kitconcept/kitconcept.intranet/issue/570)
- Search dialog: the Type / Created by / Updated / Status filter chips are functional - they filter the livesearch, list real users, and travel to the results page URL so a reload reproduces the filtered results. @reebalazs 


### Bugfix

- Show CLM box in edit mode and hide it on the login page @iRohitSingh [#clm-edit-mode](https://github.com/kitconcept/kitconcept.intranet/issue/clm-edit-mode)
- Fix CLM feedback form @iRohitSingh [#feedback-form](https://github.com/kitconcept/kitconcept.intranet/issue/feedback-form)
- Remove the Feedback about this page link from the footer @iRohitSingh [#remove-footer-feedback](https://github.com/kitconcept/kitconcept.intranet/issue/remove-footer-feedback)
- Fix the CLM Content Owner (`responsible_person`) field showing a raw user id instead of the person's name after the value was changed and saved, and stop the inheritance hint from appearing for a content's own value (e.g. after clearing the field). @sneridagh [#496](https://github.com/kitconcept/kitconcept.intranet/issue/496)
- Update @kitconcept/volto-solr to ^3.0.0-alpha.1. @reebalazs [#570](https://github.com/kitconcept/kitconcept.intranet/issue/570)


### Internal

- Enforce the mandatory OVERRIDE header on shadowed components in CI (shadow-headers check). 


### Tests

- Add acceptance tests for the CLM `responsible_person` widget: the name is shown after a change+save, no inheritance hint for a content's own value, and the inheritance hint appears with the ancestor's name when the value is genuinely inherited. @sneridagh [#496](https://github.com/kitconcept/kitconcept.intranet/issue/496)
- Run block accessibility checks against the retained ``/qa/block`` fixtures and remove checks for fixtures that no longer exist. @sneridagh 

## 3.0.0-alpha.3 (2026-08-27)


### Bugfix

- Scope the sidebar top offset to the compact intranet header via a body class, so the sidebar is only pushed down when that header is present. @sneridagh 


### Internal

- Update the frontend development source to Volto 19.3.1 and @kitconcept/volto-plate to 1.0.0-alpha.24. @sneridagh 

## 3.0.0-alpha.2 (2026-08-26)


### Bugfix

- Fixed released-package builds by replacing the workspace-only VLT Header alias with component utility registration. @sneridagh 


### Internal

- Removed the stale `altVLT` alias from the ESLint import resolver, left over after the VLT Header alias was replaced by component utility registration. @ericof 

## 3.0.0-alpha.1 (2026-08-24)


### Breaking

- Intranet v3 first iteration. @sneridagh [#399](https://github.com/kitconcept/kitconcept.intranet/issue/399)


### Feature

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


### Bugfix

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


### Internal

- Depend on the released `@kitconcept/volto-plate` 1.0.0-alpha.23 from npm instead of the tarball vendored in `frontend/artifacts/`. @ericof [#593](https://github.com/kitconcept/kitconcept.intranet/issue/593)
- Avatar Fallback for personPill @Tishasoumya-02 
- Update volto-plate to latest one. @iFlameing 

## 2.0.0-alpha.17 (2026-06-12)

### Feature

- Update floated image styles. @danlavrz 
- Update post-footer component to follow improved implementation in VLT. @danalvrz 

### Bugfix

- Update kitconcept.solr to 2.0.0a14 @iRohitSingh 
- VLT 8a30 and Volto 19.1.4
  See https://github.com/plone/volto/releases/tag/19.1.4
  See https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a30 @sneridagh 

### Internal

- Hide Intranet header setting from root sidebar. @danalvrz 

## 2.0.0-alpha.16 (2026-06-09)

### Feature

- Improve look and feel of the feedback form to match VLT. @danalvrz 

### Bugfix

- Enable `doEmptySearch` so the search page returns all results for an empty search term, instead of an empty page. @reebalazs 
- Fixed accordion does not work with the "Order" tab. Use `@eea/volto-accordion-block` 12.0.0. @Tishasoumya-02 
- Hide the empty search tabs container on an empty search term, so it no longer renders as a stray grey rectangle. @reebalazs 
- Update to VLT and Volto 19.1.2. @sneridagh

  See https://github.com/plone/volto/releases/tag/19.1.2
  See https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a29 

## 2.0.0-alpha.15 (2026-05-12)

### Internal

- Update to volto-light-theme 8.0.0a27 (no significant changes). @davisagli 

## 2.0.0-alpha.14 (2026-05-12)

### Bugfix

- Update to VLT 8a26 and Volto 19a36.
  https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a26 @sneridagh 

### Internal

- Change default slate width to default width @iRohitSingh [#369](https://github.com/kitconcept/kitconcept.intranet/issue/369)

## 2.0.0-alpha.13 (2026-05-06)

### Internal

- Update kitconcept.core (no significant frontend change). @davisagli 

## 2.0.0-alpha.12 (2026-05-06)

### Bugfix

- Fix link to location from Event view. @davisagli 
- Update to Volto 19a33 and core2a16.
  https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a15
  https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a16 @sneridagh 

## 2.0.0-alpha.11 (2026-04-30)

### Feature

- Use vocabularies for location and organisational unit search facets. @reebalazs [#286](https://github.com/kitconcept/kitconcept.intranet/issue/286)
- Show disclaimer in personalized Search blocks. @danalvrz 

### Bugfix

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

### Internal

- Hide StickyFeedbackButton in edit mode.  @iRohitSingh 
- Save Volto version in package.json for later consumption. @sneridagh 
- Unhide change note field @iRohitSingh 

## 2.0.0-alpha.10 (2026-03-14)

### Feature

- Add ContactList block. @iFlameing [#contactlist](https://github.com/kitconcept/kitconcept.intranet/issue/contactlist)
- Added add-on @plone-collective/volto-image-editor. @sneridagh 

### Bugfix

- Fix colors in Person profile view. @danalvrz 
- Update core 2a13 and vlt2a18. @sneridagh
  See:
  https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a13
  https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a18 

## 2.0.0-alpha.9 (2026-03-05)

### Feature

- Update to VLT 8a17.
  See https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a17 @sneridagh [#vlt8a17](https://github.com/kitconcept/kitconcept.intranet/issue/vlt8a17)
- Added command for upgrading dependencies. @davisagli @sneridagh [#333](https://github.com/kitconcept/kitconcept.intranet/issue/333)
- Add custom Person view for solr search results and customized search tabs with icons. @danalvrz 
- Update kitconcept-core to 2.0.0a12. @iFlameing 

### Internal

- Added pt-br translations. @humanaice 
- Fixed a misleading translation (de). @jnptk 
- Regenerate lock file with no changes. @danalvrz 

## 2.0.0-alpha.8 (2026-02-05)

### Bugfix

- See https://github.com/kitconcept/volto-light-theme/releases/tag/8.0.0a14 @sneridagh 

### Internal

- Fix acceptance test for header search. @davisagli 

## 2.0.0-alpha.7 (2026-01-27)

### Feature

- Configure token widget for responsibilities field on Person content type. @danalvrz 

### Bugfix

- Fix flaky cypress test. @iFlameing 

## 2.0.0-alpha.6 (2026-01-26)

### Feature

- Add and register ListingBlockDisclaimer component for targeted listings. @danalvrz 

### Bugfix

- Fix repeated vocabulary request for each keystroke in a text block @Tishasoumya-02 [#306](https://github.com/kitconcept/kitconcept.intranet/issue/306)

### Internal

- Fix flaky preview-image-link cypress test @Tishasoumya-02 [#304](https://github.com/kitconcept/kitconcept.intranet/issue/304)
- Update to k.core 2a9:
    https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a9 @sneridagh 

## 2.0.0-alpha.5 (2026-01-15)

### Internal

- Fixed bug where markdown inline links in descriptions are rendered as a separate paragraph @jackahl
  Use the CSS prop --breadcrumbs-foregound for breadcrumbs links as default, with --link-foreground-color as fallback. @danalvrz
  Removed `Contents` shadow in favor of the core implementation. @sneridagh
  New reindex script @davisagli @jnptk 

## 2.0.0-alpha.4 (2026-01-14)

### Bugfix

- Fixed sticky menu cut off at the bottom on smaller screens @iRohitSingh
  Fixed double navigation in cards that contains inner links in its body. @sneridagh
  Fixed rearrangement of files in drag-and-drop of folderish content. @Tishasoumya-02 
- Update Person and Event views to support multiple values for organisational unit and location. @davisagli 

### Internal

- Add Cypress tests for Enter key behavior on focused blocks @iRohitSingh 

## 2.0.0-alpha.3 (2025-12-16)

### Internal

- Update to kitconcept.solr 2.0.0.alpha-7. @davisagli [#207](https://github.com/kitconcept/kitconcept.intranet/issue/207)
- Re-enable acceptance tests for Person content type. @davisagli 
- Update @kitconcept/volto-solr to 2.0.0-alpha.8. @reebalazs 

## 2.0.0-alpha.2 (2025-12-09)

### Bugfix

- Update to core 2a5.
  https://github.com/kitconcept/kitconcept-core/releases/tag/2.0.0a5 @sneridagh 

## 2.0.0-alpha.1 (2025-12-01)

### Bugfix

- Update kitconcept.solr to 2.0.0.a6 @reebalazs 

### Internal

- Hide secondary logo in mobile. Fixed teaser description update problem. Update core 2a4. @sneridagh 
- Rename internal package and folder for consistency. @sneridagh 

## 2.0.0-alpha.0 (2025-11-13)

### Breaking

- Update to use Volto 19 and VLT 8. @sneridagh 

### Feature

- Add Content Interactions component including rating, discussion, and sharing. @Tishasoumya-02, @iFlameing [#185](https://github.com/kitconcept/kitconcept.intranet/issue/185)
- Add Feedback Form @Tishasoumya-02 

### Bugfix

- Fix aria-label for search input when solr is enabled. @reekitconcept, @davisagli 

### Internal

- Update to Volto 19a13 VLT 8a6. @sneridagh [#282.vlt8a6volto19a13](https://github.com/kitconcept/kitconcept.intranet/issue/282.vlt8a6volto19a13)
- Added the prepublish script. 
- Several fixes - Update Volto 18.29.0 and vlt 7.5.1. @sneridagh 
- Update Share email text. @iFlameing 

## 1.0.0-beta.15 (2025-10-08)

### Bugfix

- Update to coreb5. @sneridagh 

## 1.0.0-beta.14 (2025-10-07)

### Bugfix

- Several fixes. Update to coreb4. @sneridagh [#265.1](https://github.com/kitconcept/kitconcept.intranet/issue/265.1)
- Show job title above the description. @sneridagh [#265.2](https://github.com/kitconcept/kitconcept.intranet/issue/265.2)

## 1.0.0-beta.13 (2025-10-01)

### Bugfix

- Added smartRenderer for customization of PersonSummary. @sneridagh 

## 1.0.0-beta.12 (2025-10-01)

### Bugfix

- Added smartTextRenderer, fix icons in calendar, fix low res images in cards, fix regression in teasers in edit mode. @sneridagh 

## 1.0.0-beta.11 (2025-09-29)

### Bugfix

- Fixed CSS issue with top blocks. Upgrade to core 1b2 (Volto 18.27.2 and VLT 7.1.0) @sneridagh 
- Fixed reset button in teasers using `preview_image_link`. Update to Volto 18.27.0. @sneridagh
  Redirect the user to homepage after logout. Update kitconcept-core to `1.0.0-beta.1`. @iFlameing 

## 1.0.0-beta.10 (2025-09-25)

### Bugfix

- Fix search input styles in header @reebalazs [#173](https://github.com/kitconcept/kitconcept.intranet/issue/173)

### Internal

- Fix cypress test for calendar block. @iFlameing 

## 1.0.0-beta.9 (2025-09-25)

### Bugfix

- Fix Person Profile View Tablet and Mobile View @iRohitSingh [#247](https://github.com/kitconcept/kitconcept.intranet/issue/247)
- Fix link font size of person view @iRohitSingh [#249](https://github.com/kitconcept/kitconcept.intranet/issue/249)
- Add Person job title to the summary used in listings and teasers. @davisagli 
- Don't link to Person profile view in listings and teasers. @davisagli 
- Fix correct import for custom search css @reebalazs 
- Reset teaser button fix. Update to core 1b0. @sneridagh 

## 1.0.0-beta.8 (2025-09-22)

### Feature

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

### Bugfix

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

### Internal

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

## 1.0.0-beta.7 (2025-08-05)

### Feature

- Added feature for configuring blocks through the web. @sneridagh [#151](https://github.com/kitconcept/kitconcept.intranet/issue/151)
- Include `volto-form-block` as add-on. @robgietema [#152](https://github.com/kitconcept/kitconcept.intranet/issue/152)
- Customize EventMetadata block to handle Location behavior. @ericof 

### Bugfix

- Fix extra request of Event Calendar block. @iFlameing [#149](https://github.com/kitconcept/kitconcept.intranet/issue/149)
- Fix EventMetaData view to display location. @danalvrz [#165](https://github.com/kitconcept/kitconcept.intranet/issue/165)

### Internal

- Added all add-ons, VLT and @kitconcept/core to the build, using mrs-developer. @sneridagh [#148](https://github.com/kitconcept/kitconcept.intranet/issue/148)
- Bring back core test acceptance to its original place. @sneridagh [#156](https://github.com/kitconcept/kitconcept.intranet/issue/156)
- Pin all the add-ons to a tag. @sneridagh [#158](https://github.com/kitconcept/kitconcept.intranet/issue/158)
- Add cypress test for sort_on and sort_order for eventCalendar Block. @iFlameing [#160](https://github.com/kitconcept/kitconcept.intranet/issue/160)
- Update to latest VLT 7a19 and core 1a15. @sneridagh [#161](https://github.com/kitconcept/kitconcept.intranet/issue/161)
- Update VLT to 7.0.0a20 and fix a11y test @iRohitSingh [#163](https://github.com/kitconcept/kitconcept.intranet/issue/163)
- Update A11y link @iRohitSingh [#167](https://github.com/kitconcept/kitconcept.intranet/issue/167)
- Modify A11y configuration in Makefile. @ericof 
- Remove Makefile targets related to running the backend as a container. @ericof 

## 1.0.0-beta.6 (2025-07-17)

### Internal

- Transfer and adjust acceptance tests from VLT. @iRohitSingh @sneridagh [#137](https://github.com/kitconcept/kitconcept.intranet/issue/137)
- Added new event calendar block.
  Added `footer_main_logo_inversed` image field to kitconcept.footer behavior, and related frontend code.
  Several fixes.
  Update to core 1a12. @sneridagh 
- Update to core 1a13. @sneridagh 

### Test

- Add cypress test for navigation_title, kicker and Breadcrumbs @iRohitSingh 

## 1.0.0-beta.5 (2025-06-30)

### Bugfix

- Fixed default `selectedItemAttrs` for Teaser to include Person specific attributes. Update to kitconcept.core 1.0.0a11. @sneridagh 
- Several bugfixes. Update to Volto 18.23.0 and kitconcept.core 1.0.0a9. @sneridagh 
- Several bugfixes. Update to kitconcept.core 1.0.0a10. @sneridagh 

## 1.0.0-beta.4 (2025-06-10)

### Internal

- Update to kitconcept/core 1.0.0a8. @sneridagh 

## 1.0.0-beta.3 (2025-05-23)

### Internal

- Upgrade @kitconcept/core to version 1.0.0-alpha.5. @ericof 
- Upgrade @plone/volto to version 18.22.0. @ericof 

## 1.0.0-beta.2 (2025-05-15)

### Feature

- Upgrade @kitconcept/core to version 1.0.0-alpha.3. @ericof 

### Internal

- Update to Volto 18.20.0 and remove duplicated add-ons declarations. @sneridagh [#102](https://github.com/kitconcept/kitconcept.intranet/issue/102)

## 1.0.0-beta.1 (2025-05-13)

### Breaking

- The adoption of @kitconcept/core could break existing customizations @ericof 

### Feature

- Added support for adding custom_css in a slot using Helmet @sneridagh 
- Use @kitconcept/core version 1.0.0-alpha.2 @ericof 

## 1.0.0-alpha.18 (2025-05-07)

### Internal

- Upgrade to VLT 6.0.0a24. @sneridagh 

## 1.0.0-alpha.17 (2025-04-02)

## 1.0.0-alpha.16 (2025-04-02)

## 1.0.0-alpha.15 (2025-04-02)

## 1.0.0-alpha.14 (2025-04-02)

### Feature

- Unify usage of header actions. @sneridagh [#85](https://github.com/kitconcept/kitconcept.intranet/issue/85)
- New site customization settings: `has_intranet_header`, `has_fat_menu`. @sneridagh [#85](https://github.com/kitconcept/kitconcept.intranet/issue/85)
- Update to VLT 6a21. @sneridagh [#88](https://github.com/kitconcept/kitconcept.intranet/issue/88)

### Internal

- Update to Volto 18.11.0 and VLT 6a20. @sneridagh [#85](https://github.com/kitconcept/kitconcept.intranet/issue/85)

## 1.0.0-alpha.13 (2025-04-01)

## 1.0.0-alpha.12 (2025-03-25)

### Feature

- Upgrade to VLT 6a19. @sneridagh [#84](https://github.com/kitconcept/kitconcept.intranet/issue/84)

## 1.0.0-alpha.11 (2025-03-24)

### Internal

- Update to use latest VLT 6a18. @sneridagh [#82](https://github.com/kitconcept/kitconcept.intranet/issue/82)

## 1.0.0-alpha.10 (2025-03-21)

### Internal

- Update to use Volto 18.10.1 and adjustments for new VLT package layout. @sneridagh [#77](https://github.com/kitconcept/kitconcept.intranet/issue/77)
- Move to a released version of `@kitconcept/volto-light-theme`. @sneridagh [#77](https://github.com/kitconcept/kitconcept.intranet/issue/77)
- On GitHub, add a workflow to check a PR has changelog entries @ericof 

## 1.0.0-alpha.9 (2025-03-12)

## 1.0.0-alpha.8 (2025-03-11)

### Feature

- Update @plone/volto to version 18.9.2 @sneridagh 
- Update volto-banner-block to latest, add dependencies. @sneridagh 

## 1.0.0-alpha.7 (2025-03-05)

## 1.0.0-alpha.6 (2025-02-12)

### Feature

- Upgrade Volto to version 18.8.2 [@ericof] [#65](https://github.com/kitconcept/kitconcept.intranet/issue/65)

### Bugfix

- Install corepack on the frontend image to avoid requiring internet connection during startup [@ericof] [#62](https://github.com/kitconcept/kitconcept.intranet/issue/62)

## 1.0.0-alpha.5 (2025-02-06)

### Internal

- Fix Docker image generation [@ericof] 

## 1.0.0-alpha.4 (2025-02-06)

## 1.0.0-alpha.3 (2024-10-01)

### Internal

- Release ghcr.io/kitconcept/kitconcept-intranet-frontend image with tags [@ericof] 

## 1.0.0-alpha.2 (2024-10-01)

### Bugfix

- Generate Docker images on tag creation [@ericof] [#51](https://github.com/kitconcept/kitconcept.intranet/issue/51)
- Fix Docker image creation for frontend [@ericof] [#52](https://github.com/kitconcept/kitconcept.intranet/issue/52)

## 1.0.0-alpha.1 (2024-10-01)

### Feature

- Initial version of kitconcept.intranet [@tisto] [#1](https://github.com/kitconcept/kitconcept.intranet/issue/1)
