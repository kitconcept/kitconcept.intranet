---
myst:
  html_meta:
    description: "Open the history of a wiki page, compare two versions, and go back to an earlier version."
    keywords: "how-to, wiki, history, version, compare, difference, restore, revert, undo"
doc_type: how-to
audience: editor
tags: [wiki, history]
last_updated: 2026-12-23
---

# Compare versions of a wiki page

This guide shows you how to see who changed a wiki page and what they changed,
and how to go back to an earlier version.

## Prerequisites

- You can edit the wiki page. Without that permission, there's no history in the
  toolbar.

## Leave a change note

A note makes a version easier to find later. When you edit a page, fill in the
**Change Note** (Änderungsnotiz) field in the sidebar before you save.

## Open the history

1. Open the wiki page.
2. In the toolbar, select **More** (Mehr), the three dots.
3. Select **History** (Historie).

```{image} /_static/images/wiki-history/versions.png
:alt: The history of a page with four versions. The menu of version 2 is open and offers to show the changes, view the version, or replace the current version with it.
```

The newest version is at the top. Lines without a number are changes of the
state, such as publishing.

## See what changed in one version

In the history, select the number of the version, or **View changes** (Änderungen
anzeigen) in the menu at the end of its line.

The page shows the difference between this version and the one before it. Version
0 has no version before it, so it offers no changes.

:::{tip}
A notification about an edit also has a **View changes** link. See
{doc}`/how-to-guides/notifications/read-notifications`.
:::

## Compare any two versions

1. Open the changes of any version.
2. Under **Base** (Basis), choose the older version.
3. Under **Compare** (Vergleichen), choose the newer version. **Current** is the
   newest one.

If you choose them the other way around, added text is marked as removed and
removed text as added.

## Switch the view

Select one of the buttons at the upper right:

- **Split** (Aufsplitten) shows the versions side by side.
- **Unified** (Vereinigt) shows one text with all changes. Use it for wide
  tables, and when your window is small.

```{image} /_static/images/wiki-history/split-view.png
:alt: The split view. Changed words are red on the left and green on the right, and an added paragraph has an empty box on the left.
```

Green is new, red was removed, and yellow has changed settings or formatting. For
all marks, and for how tables are compared, see
{doc}`/features/wiki-page-history`.

To return to the history, select the arrow in the toolbar.

## View an earlier version

In the history, open the menu at the end of the line and select **View this
revision** (Diese revision ansehen).

The page opens as it was at that time. Nothing on it says that it's an earlier
version. To return to the current one, select the page in the navigation tree.

## Go back to an earlier version

1. In the history, open the menu at the end of the line.
2. Select **Revert to this revision** (Die aktuelle Version durch diese
   ersetzen).

:::{warning}
This happens right away, without asking you to confirm. On a published page,
readers see the earlier version immediately.
:::

A new version with the earlier content appears at the top of the history. The
versions after it are kept. If you change your mind, go back to one of them in
the same way.

The current version has no such entry in its menu.

## Troubleshooting

**A version shows no changes.**
Somebody saved the page without changing it, or wrote a comment.

**A whole table is marked as removed and added.**
Its width or alignment and its content changed in the same version, or too much
of it changed. Compare the two tables yourself, or save such changes one
by one next time.

**The end of a line in the history isn't visible.**
Long change notes make the list wider than the window. Scroll sideways to reach
the menu.

**The page was deleted.**
A deleted page has no history that you can open. See
{doc}`/how-to-guides/content/restore-deleted-content`.

## See also

- {doc}`/features/wiki-page-history`
- {doc}`create-and-edit-tables`
