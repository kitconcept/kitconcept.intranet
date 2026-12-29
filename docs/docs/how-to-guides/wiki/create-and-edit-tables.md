---
myst:
  html_meta:
    description: "Create a table in a wiki page, paste one from a spreadsheet, and change its rows, columns, and cells."
    keywords: "how-to, wiki, table, insert, paste, row, column, merge cells, move, drag and drop, keyboard"
doc_type: how-to
audience: editor
tags: [wiki, tables]
last_updated: 2026-12-23
---

# Create and edit tables

This guide shows you how to add a table to a wiki page and how to change its
rows, columns, and cells.

## Prerequisites

- You can edit the wiki page, and it's open in the editor.

## Create a table

### From the slash menu

1. Put the cursor in an empty line.
2. Type `/table` (`/tabelle`).
3. Select **Table** (Tabelle), or press {kbd}`Enter`.

```{image} /_static/images/wiki-tables/slash-menu.png
:alt: The slash menu with the entries Tabelle and CSV-Tabelle after typing /tab
:width: 560px
```

The table appears below the line. It has three columns, a header row, and two
more rows. The cursor is in the first cell, so you can start typing.

### From the floating toolbar

1. Select some text. The floating toolbar appears.
2. Select **Insert table** (Tabelle einfügen).

The table appears below the paragraph. Your text stays as it is.

### By pasting

1. Copy a range of cells in a spreadsheet, a table on a web page or in
   Confluence, or CSV text.
2. Put the cursor in an empty line of the wiki page.
3. Paste with {kbd}`Ctrl+V` ({kbd}`⌘+V` on a Mac).
4. If the first row holds the column names but doesn't look like a header row,
   turn on **Header row** (Kopfzeile) in the toolbar below the table.

A pasted table with many columns gets a wider width by itself. For the rules,
including which text counts as CSV, see {doc}`/features/wiki-tables`.

:::{tip}
To keep the table in a file and only show it in the page, see
{doc}`show-csv-table`.
:::

## Fill in the table

Click a cell and type. These keys work inside a table:

| Key | What it does |
|-----|--------------|
| {kbd}`Tab` | Goes to the next cell. In the last cell, it adds a row. |
| {kbd}`Shift+Tab` | Goes to the previous cell. |
| Arrow keys | Move through the text and on to the next cell. From the first and last row, they leave the table. |
| {kbd}`Enter` | Starts a new paragraph in the same cell. |
| {kbd}`Backspace`, {kbd}`Delete` | Delete text in the cell. At the edge of a cell, they do nothing, so cells never merge by accident. |
| {kbd}`Ctrl+Z` ({kbd}`⌘+Z`) | Undoes the last change to the table. |

A cell can hold formatted text, links, and lists, like the rest of the page.

## Add and delete rows and columns

1. Click a cell next to the place where you want the new row or column.
2. In the toolbar below the table, select one of the insert buttons, such as
   **Insert row after** (Zeile unterhalb einfügen) or **Insert column before**
   (Spalte links einfügen).

To delete the row or column of the cursor, select **Delete row** (Zeile löschen)
or **Delete column** (Spalte löschen).

For all buttons and their German names, see
{doc}`the cell toolbar </features/wiki-tables>`.

:::{note}
In a table with a footer row, add new rows from a cell above the footer row. A
row below it would end the footer.
:::

## Select several cells

- **With the mouse:** press in the first cell and drag to the last one.
- **With the keyboard:** hold {kbd}`Shift` and press the arrow keys.
- **All cells:** press {kbd}`Ctrl+A` ({kbd}`⌘+A`) once. Pressing it twice selects
  the whole page.

With several cells selected, you can:

- Format their text, for example with {kbd}`Ctrl+B` ({kbd}`⌘+B`).
- Empty them with {kbd}`Delete`.
- Copy or cut them, and paste them somewhere else.
- Color or merge them, or change their borders.

:::{warning}
When you paste cells or a table **into** a table, they replace the cells from the
cursor to the right and down. The table grows if they don't fit.
:::

## Merge cells

1. Select the cells. They must form a rectangle.
2. Select **Merge cells** (Zellen verbinden).

:::{warning}
You can't split a merged cell again. To get the cells back, undo right away with
{kbd}`Ctrl+Z` ({kbd}`⌘+Z`).

Don't merge cells across the full width of several rows: only one of the rows
is left.
:::

Readers can't sort or filter a table with merged cells.

## Change colors and borders

1. Click a cell, or select several cells.
2. Select **Background color** (Hintergrundfarbe) and choose a color. **Clear**
   (Farbe entfernen) removes it.
3. Select **Cell borders** (Zellrahmen) and turn single borders on or off. **No
   Border** (Kein Rahmen) hides them all, **Outside Borders** (Rahmen außen)
   changes the border around the selected cells.

## Turn the header row on or off

Select **Header row** (Kopfzeile). The first row becomes a header row, or an
ordinary row again. Its text stays.

Keep the header row if readers should be able to sort the table.

For the footer row, see {doc}`calculate-in-tables`.

## Move rows and columns

### By dragging

1. Point at the row. A grip appears to the left of it. For a column, point at
   its first cell. The grip appears above it.
2. Drag the grip to the new place. A blue line shows where the row or column
   lands.
3. Release the mouse button.

```{image} /_static/images/wiki-tables/drag-row.png
:alt: A row that's being dragged is pale, and a short blue line to the left of the table shows where it lands
```

```{image} /_static/images/wiki-tables/column-grip.png
:alt: The grip of a column above its header cell
```

### With the buttons

1. Click a cell in the row or column.
2. Select one of the arrow buttons: **Move row up** (Zeile nach oben
   verschieben), **Move row down** (Zeile nach unten verschieben), **Move column
   left** (Spalte nach links verschieben), or **Move column right** (Spalte nach
   rechts verschieben).

The cursor moves along, so you can select the button several times.

A column takes its width along. The header row and the footer row can't be
moved, and neither can the columns of a table with merged cells. The buttons are
gray when a move isn't possible.

## Move or delete the whole table

When you point at a table, its own handle appears: six dots at the left edge of
the page, slightly above the table. On a wide screen, it's some way to the left
of the table. Don't confuse it with the grips of the rows, which have a frame and
are right next to the table.

- **To move the table**, drag the handle up or down to another place in the page.
- **To delete the table**, click a cell and select **Delete table** (Tabelle
  löschen).
- **To select the table**, click its handle, or press {kbd}`Esc` while the cursor
  is in a cell. Then press {kbd}`Delete` to delete it.

## Troubleshooting

**The toolbar isn't there.**
It appears only while the cursor is in a cell. Click a cell.

**The buttons for rows and columns are missing.**
Several cells are selected. Click a single cell.

**The pasted text didn't become a table.**
The rows of the CSV text don't all have the same number of values, or it has only
two columns separated by commas. Use semicolons, or upload the file and
{doc}`show it as a table <show-csv-table>`.

**The editor is slow.**
Large tables slow the editor down. Split the table, or show a CSV file
instead.

## See also

- {doc}`/features/wiki-tables`
- {doc}`set-table-width`
- {doc}`calculate-in-tables`
- {doc}`/features/wiki-editor`
