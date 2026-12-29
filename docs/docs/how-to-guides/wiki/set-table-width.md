---
myst:
  html_meta:
    description: "Make a wiki table and its columns wider or narrower, and center the table."
    keywords: "how-to, wiki, table, width, column width, resize, center, full width"
doc_type: how-to
audience: editor
tags: [wiki, tables]
last_updated: 2026-12-23
---

# Set the width of a table

This guide shows you how to change the width of a table and of its columns, and
how to center the table.

## Prerequisites

- You can edit the wiki page, and it's open in the editor.

## Choose a fixed width

1. Click a cell of the table.
2. In the toolbar below the table, select **Width** (Breite).
3. Choose **Text width** (Lesespalte), **Medium** (Mittel), **Wide** (Breit), or
   **Full width** (Vollbreite).

```{image} /_static/images/wiki-tables/width-menu.png
:alt: The width menu with the entries Lesespalte, Mittel, Breit, and Vollbreite. Mittel is chosen.
:width: 694px
```

For the sizes, see {ref}`wiki-tables-widths`. If two widths look the same, your
window is too small to show the difference.

## Drag the table to a width of your own

The table has a handle, a gray bar to the right of it.

1. Drag the handle to the left or right. A label shows the width.
2. Release the mouse button.

```{image} /_static/images/wiki-tables/width-handle.png
:alt: The blue handle to the right of a table while it's being dragged. A label shows 850px.
```

All columns become wider or narrower together.

- **Near a fixed width**, the table snaps to it, and the label shows its name.
- **At the edge of the page**, the table keeps growing while you hold the mouse
  button. Close to the edge it grows slowly, farther out fast. The label shows
  `›` or `››`. Pull the pointer back inside to stop, and farther to make the
  table narrower again.
- A table can't become narrower than the text.

The name of the width button now shows the size, such as **Width: 850px**.

## Go back to a fixed width

Choose one of the fixed widths from the **Width** (Breite) menu. It replaces your
own width.

## Change the width of a column

Drag the border on the right of the column.

- **A border between two columns:** one column becomes wider and the other one
  narrower. The label shows both widths. The table grows only when the other
  column has reached its smallest width, 120 pixels.
- **The border of the last column:** only this column changes, and the table
  changes with it. This border is the right edge of the table. The handle of
  the table is the gray bar next to it.

If a table has a fixed width, its columns keep their proportions when the width
changes.

## Center the table

1. Click a cell of the table.
2. Select **Centre table** (Tabelle zentrieren).

You see a difference only if the table is wider than the text. Select the button
again to align the table with the left edge of the text.

## Troubleshooting

**The table has no handle.**
The space for the page is narrower than the text column. Close the sidebar or
the navigation tree, or make the window wider.

**The width button is gray.**
The table is inside a column of a column layout and takes the width of that
column. To give it a width of its own, drag it out of the column.

**The table is cut off on the right.**
It's wider than the space. Scroll sideways inside the table. Readers can do the
same, also on a phone.

## See also

- {doc}`/features/wiki-tables`
- {doc}`create-and-edit-tables`
