---
myst:
  html_meta:
    description: "Wiki page history feature: every save is a version. Compare two versions side by side or in one text, see what changed, and go back to an earlier version."
    keywords: "wiki, history, version, revision, compare, difference, diff, restore, revert, changes"
doc_type: feature
audience: user
status: draft
last_updated: 2026-12-23
---

# Wiki page history

:::{admonition} Feature summary
:class: note

**Status:** v3 · **Audience:** editors ·
**Interim source of truth**—canonical spec will move to the intranet.
:::

## Summary

The intranet keeps every version of a {doc}`Wiki Page <workspaces-and-wiki>`. The
history lists the versions with their author, date, and change note. You can
compare any two versions. The comparison shows the page as readers see it and
marks what was added, removed, and changed, word by word. You can also go back to
an earlier version. Nothing is lost by that, because going back creates a new
version.

This page describes what the history does and which rules it follows. For
instructions, see {doc}`/how-to-guides/wiki/compare-versions`.

## Who it's for

- **Editors** who want to know what a colleague changed, or who want to undo a
  change after saving.

## Capabilities

- A **list of all versions** with author, date, and change note.
- **Compare** any two versions, side by side (split) or in one text (unified).
- **Look at** an earlier version of the page.
- **Go back** to an earlier version.

```{image} /_static/images/wiki-history/unified-view.png
:alt: The unified view of two versions. A heading is marked as changed with its old and new alignment, single words are marked as removed and added, and a new paragraph is marked as added.
```

## Behaviour & rules

:::{admonition} For QA and product owners
:class: tip
This section is the behavioural spec. Treat each rule as a testable assertion.
:::

### Versions

- Each save stores a version, even if nothing changed. The first version has the
  number 0.
- An inline comment on the published page also stores a version. A comparison
  with the version before it shows no change in the text.
- A change of the state, such as publishing, is listed in the history without a
  version number. It isn't a version, so it can't be compared.
- The change note is the text from the **Change Note** (Änderungsnotiz) field in
  the sidebar of the editor. It's empty if the editor left it empty.
- Everybody who may edit the page can see its history. Readers can't.

### Two views

| View | German interface | What it shows |
|------|------------------|---------------|
| **Split** | Aufsplitten | The base version on the left, the version you compare with on the right. The default. |
| **Unified** | Vereinigt | One text with everything that was removed and added |

In the split view, a paragraph that's in one version only has an empty box on the
other side: "Not in this version" (Nicht in dieser Version), or "Removed in this
version" (In dieser Version entfernt).

### How changes are marked

| Change | Mark |
|--------|------|
| Added words | Green background |
| Removed words | Red background, and crossed out in the unified view |
| Changed formatting, such as bold | Yellow background with a dotted line. Point at the text to see what changed. |
| A new paragraph, image, or other block | Green box with the label **Added** (Hinzugefügt) |
| A deleted block | Red box with the label **Removed** (Entfernt) |
| A block with other settings | Yellow box with the label **Changed** (Geändert) and the old and new setting |
| A link to another address | The old and the new address next to the link |

- Words are always marked as a whole, even if only one letter changed.
- The label of a changed block names the setting, for example "Alignment: Left →
  Centred" (Ausrichtung: Links → Zentriert) or "Block type: Paragraph → Quote"
  (Blocktyp: Absatz → Zitat).
- A setting that one of the versions doesn't have reads "not set" (nicht
  gesetzt).
- A block that moved is marked as removed at its old place and added at its new
  one.
- Empty paragraphs that were added or removed aren't shown.

(wiki-page-history-tables)=

### Tables

```{image} /_static/images/wiki-history/table-changes.png
:alt: The unified view of a table. A budget and the total that follows from it show the old and the new amount, and a row that changed places is red at its old place and green at its new one.
```

| Change | How it appears |
|--------|----------------|
| Text in a cell | The words are marked, as in a paragraph. |
| The result of a calculation | The old and the new result are marked, although nobody typed them. |
| A row or column added or removed | Its cells are green or red. |
| A row or column moved | It's red at its old place and green at its new one. The marked row can also be the neighbor that it changed places with. |
| Color or borders of a cell, header row on or off | The cells are yellow. |
| Merged cells | The merged cell is yellow, the cells that went into it are red. |
| Width of the table | The label shows both widths, for example "Width: Standard → Full width" (Breite: Standard → Volle Breite). "Standard" is the text width. |
| Widths of the columns | The label shows the old and new widths in pixels, after "Column widths" (Spaltenbreiten). |
| Table centered | The label shows "Alignment: Left → Centred" (Ausrichtung: Links → Zentriert). |

- The comparison always shows the saved order of the rows. It has no sort buttons
  and no filter field.
- In the split view, each side shows the table with the widths of its version.
- If one version changes the width or alignment of a table **and** something in
  its cells, the whole table is marked as removed and added.
- For a {ref}`CSV table <wiki-tables-csv>`, the history keeps the address of the
  file, not its content.

### Comments and suggestions

- Comments never count as a change. Commented text stays underlined, as in the
  published page.
- Suggested changes count as a change. Suggested text is shown as in the editor,
  and pointing at it tells what happened, such as "Suggested removal" (Löschung
  vorgeschlagen) or "Suggested insertion accepted" (Vorgeschlagene Einfügung
  angenommen).
- For a suggested formatting that's gone, the comparison can't tell whether it
  was accepted or rejected.

### Other fields of the page

- Changed fields, such as the description or the tags, are listed above the
  text, each with its old and new value.
- A date that isn't set reads "not set" (nicht gesetzt). For example, a page has
  no publishing date before it's published for the first time.

### Old versions

Wiki pages used to have callouts, a kind of highlighted box. Versions from that
time can still be compared. The text of a callout is shown as an ordinary
paragraph, and the label includes "Block type: Callout → Paragraph" (Blocktyp:
Hinweisbox → Absatz).

(wiki-page-history-revert)=

### Going back to an earlier version

- Going back creates a new version with the content of the earlier one. All
  versions after that one are kept.
- The new version gets a change note by itself, in the language of the site, such
  as "Zurückgesetzt auf Version 0" on a German site.
- The state of the page doesn't change. A published page stays published, and
  readers see the earlier content right away.

:::{admonition} Known limits
:class: warning

- **Changed rows and cells of a table are marked by color only.** There's no
  label that says what changed, for example which color a cell had before.
- **The formatting is named in English** in the note that appears when you point
  at the text, also in the German interface, for example `bold`.
- **Tags can stay after going back.** If the earlier version had no tags, the
  current tags are kept. Remove them in the editor.
- **An earlier version looks like the current page.** When you view one, nothing
  on the page says so. Only the address ends with `?version=` and the number.
:::

## Learn more

- **How-to**—{doc}`/how-to-guides/wiki/compare-versions`
- **Related feature**—{doc}`wiki-tables`
- **Related feature**—{doc}`wiki-editor` (comments and suggested changes)
- **Related feature**—{doc}`notification-center` (find out when somebody edits
  your page)
- **How-to**—{doc}`/how-to-guides/content/restore-deleted-content` (for deleted
  pages)
