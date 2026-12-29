---
myst:
  html_meta:
    description: "Wiki tables feature: tables in Wiki Pages with a cell toolbar, drag and drop, widths, footer calculations, sorting and filtering for readers, and tables from CSV files."
    keywords: "wiki, table, cell toolbar, header row, footer row, sum, calculation, column width, sort, filter, CSV"
doc_type: feature
audience: user
status: draft
last_updated: 2026-12-23
---

# Wiki tables

:::{admonition} Feature summary
:class: note

**Status:** v3 · **Audience:** editors (editing), all users (sorting and
filtering) ·
**Interim source of truth**—canonical spec will move to the intranet.
:::

## Summary

Tables in {doc}`Wiki Pages <workspaces-and-wiki>` are edited directly in the
{doc}`Wiki Editor <wiki-editor>`. A toolbar below the table has everything that
changes the table: rows and columns, colors, borders, header and footer row,
and the width. A footer row can calculate its columns. In the published page,
readers sort and filter tables without changing them. A second kind of table,
the **CSV table**, shows a CSV file of the intranet and always has the file's
current content.

This page describes what wiki tables do and which rules they follow. For
instructions, see the {doc}`how-to guides for wiki pages </how-to-guides/wiki/index>`.

## Who it's for

- **Editors** who keep budgets, schedules, contact lists, or task lists in a
  wiki page.
- **Readers** who look for a row, or want the rows in another order.

## Capabilities

- Create a table from the **slash menu** or the **floating toolbar**, or paste
  one from a spreadsheet, a web page, or CSV text.
- Change rows, columns, cells, colors, and borders with the **cell toolbar**.
- **Drag** rows, columns, and whole tables to another place.
- Set the **width** of the table and of each column.
- **Calculate** sums, averages, and more in a footer row.
- **Sort and filter** in the published page.
- Show a **CSV file** as a table.

## The cell toolbar

The cell toolbar appears below the table as soon as the cursor is in one of its
cells. The name of a button shows when you point at it.

```{image} /_static/images/wiki-tables/cell-toolbar.png
:alt: A budget table in the editor with the cell toolbar below it. The buttons for the header row, the footer row, and the calculation are highlighted because they're on.
```

The buttons, from left to right:

| Button | German interface | What it does |
|--------|------------------|--------------|
| **Background color** | Hintergrundfarbe | Colors the cell or the selected cells. **Clear** (Farbe entfernen) removes the color. |
| **Merge cells** | Zellen verbinden | Merges the selected cells. Only there while several cells are selected. |
| **Cell borders** | Zellrahmen | Shows or hides the borders of the cell or the selected cells: top, right, bottom, left, none, or outside. |
| **Header row** | Kopfzeile | Makes the first row a header row, or an ordinary row again. |
| **Footer row** | Fußzeile | Adds an empty footer row at the bottom, or removes the footer row with its content. |
| **Calculation** | Berechnung | Chooses what the footer cell calculates. Only there while the cursor is in the footer row. |
| **Delete table** | Tabelle löschen | Deletes the whole table. |
| **Insert row before** | Zeile oberhalb einfügen | Adds a row above the cursor. |
| **Insert row after** | Zeile unterhalb einfügen | Adds a row below the cursor. |
| **Move row up** | Zeile nach oben verschieben | Moves the row one place up. |
| **Move row down** | Zeile nach unten verschieben | Moves the row one place down. |
| **Delete row** | Zeile löschen | Deletes the row. |
| **Insert column before** | Spalte links einfügen | Adds a column to the left of the cursor. |
| **Insert column after** | Spalte rechts einfügen | Adds a column to the right of the cursor. |
| **Move column left** | Spalte nach links verschieben | Moves the column one place to the left. |
| **Move column right** | Spalte nach rechts verschieben | Moves the column one place to the right. |
| **Delete column** | Spalte löschen | Deletes the column. |
| **Width: …** | Breite: … | Chooses the width of the table. The name includes the current width, such as **Width: Medium**. |
| **Centre table** | Tabelle zentrieren | Centers the table on the page, or aligns it with the text again. |

While several cells are selected, the buttons for rows, for columns, and for
deleting the table are hidden.

## Behaviour & rules

:::{admonition} For QA and product owners
:class: tip
This section is the behavioural spec. Treat each rule as a testable assertion.
:::

### New and pasted tables

- A new table has three columns and three rows. The first row is a header row.
- A pasted table keeps its header row if the source marks one, as Confluence and
  most web pages do. A range from a spreadsheet has none; turn on **Header row**
  after pasting.
- Pasted CSV text becomes a table when it has at least two rows and every row has
  the same number of values. The values are separated by semicolons, tabs, or
  commas. With commas, at least three columns are needed, because commas also
  separate words in ordinary text. The first row becomes the header row.
- A pasted table with many columns gets a wider width by itself: **Medium** from
  six columns, **Wide** from eight, and **Full width** from ten.
- Adding columns to a table never changes the width that you chose from the
  menu.

### Header and footer row

- Only the first row can be the header row, and only the last row can be the
  footer row.
- An inserted row is always an ordinary row.
- Neither row can be moved, and no row can be dragged above the header row or
  below the footer row.
- Without a header row, readers can't sort the table.

(wiki-tables-merged-cells)=

### Merged cells

- The merged cell holds the content of all the cells, each on its own line.
- A table with merged cells can't be sorted or filtered, and its columns can't
  be moved. Its rows can.

(wiki-tables-widths)=

### Widths

| Width | German interface | Size |
|-------|------------------|------|
| **Text width** | Lesespalte | As wide as the text, 780 pixels. The default. |
| **Medium** | Mittel | 1040 pixels |
| **Wide** | Breit | 1440 pixels |
| **Full width** | Vollbreite | From the left edge of the text to the right edge of the page |
| Custom width | — | The width in pixels that you set by dragging, at least the text width |

- A table starts at the left edge of the text and grows to the right, unless
  it's centered.
- A table with one of the four fixed widths is never wider than the space on the
  screen. On a small screen, several widths can therefore look the same.
- A table with a custom width keeps it. If it's wider than the space, it scrolls
  sideways inside the page, also into the space left of the text. The page
  itself never scrolls sideways.
- A column is at least 120 pixels wide. If the columns don't fit, the table
  scrolls sideways.
- A table inside a column of a column layout is as wide as that column. **Width**
  and **Centre table** are turned off there, with the hint "The table takes the
  width of the surrounding block" (Die Tabelle übernimmt die Breite des
  umgebenden Blocks).
- On a phone, every table is as wide as the screen and scrolls sideways.
- In print, a table is at most as wide as the paper, and its columns share that
  width.

(wiki-tables-numbers)=

### How numbers are read

Calculations and sorting read a number the way the **language of the page**
writes it. A page without a language uses the default language of the site. The
language of the interface makes no difference, so everybody gets the same
result.

| Language of the page | Notation | `1.200` means | `1,200` means |
|----------------------|----------|---------------|---------------|
| German | `1.200,50` | 1200 | 1.2 |
| English | `1,200.50` | 1.2 | 1200 |

- A regional language follows its region. Swiss German writes `1'200.50`, and
  Austrian German writes `1 200,50`. In both, `1.200` means 1.2.
- A space between thousands is read in every language, such as `1 200`.
- A number can have one of these units after it: `€`, `$`, `%`, `EUR`, `USD`, or
  `CHF`. A currency can also be in front of it, such as `€ 1.200` or `CHF 300`.
- A number with any other text isn't read as a number, such as `10 kg` or
  `(3)`.
- Dates are read as `31.12.2026`, `1.2.26`, or `2026-12-31`, in every language.
  Other forms, such as `12/31/2026`, count as text.

(wiki-tables-calculations)=

### Calculations

| Calculation | German interface | Result |
|-------------|------------------|--------|
| **None** | Keine | No calculation. The text in the cell stays, and you can edit it. |
| **Sum** | Summe | The sum of the numbers |
| **Average** | Durchschnitt | The average of the numbers, with one decimal more than they have |
| **Minimum** | Minimum | The smallest number, or the earliest date |
| **Maximum** | Maximum | The largest number, or the latest date |
| **Count** | Anzahl | How many cells aren't empty, whatever they hold |

- A calculation covers the column between the header row and the footer row.
- Empty cells don't count.
- A cell that can't be read is left out, and the result says so: `300 (1
  skipped)` on an English page, `300 (1 übersprungen)` on a German page.
- A sum or an average has a unit only if every number has the same one. A column
  with `10 €` and `20 $` gives `30`.
- If no cell of the column can be read, the result is empty.
- The result is updated with every change to the table, and it's saved with the
  page.
- Typing into a calculated cell is undone.

In the editor, a calculated cell is light blue. It's light red while its result
is empty. Readers don't see these colors.

(wiki-tables-sorting)=

### Sorting and filtering in the published page

- A table can be sorted if it has a header row, at least two other rows, and no
  merged cells.
- Selecting the sort button of a column sorts it in ascending order. Selecting it
  again sorts in descending order, and a third time brings back the original
  order.
- A column is sorted as numbers or as dates if all its cells are numbers or
  dates. A single cell with other text makes it a text column.
- Numbers inside a text are compared by value: `AP2` comes before `AP10`.
- Empty cells always come last.
- A filter field appears above a table with more than five rows, not counting the
  header and footer row.
- The filter shows the rows that contain every word you type, in any cell.
  Uppercase and lowercase make no difference.
- The header and footer row stay in their places and are never filtered out.
- While a filter is on, the calculations in the footer row cover the visible rows
  only.
- Sorting and filtering change nothing in the page. Other readers don't see
  them, and they're gone when you reload the page.

(wiki-tables-csv)=

### CSV tables

- The block stores only the address of the file. The table is read from the file
  each time somebody opens the page.
- Only files of the intranet can be shown.
- A reader needs permission to view the file, not only the page.
- The first row of the file is the header row. The values are separated by
  semicolons, tabs, or commas.
- The text encodings UTF-8, Windows-1252 (Excel on Windows), and UTF-16
  ("Unicode text") are recognized automatically.
- A CSV table can be sorted and filtered like any other table. It has no footer
  row, no width menu, and its cells can't be edited in the page.

:::{admonition} Known limits
:class: warning

- **Merged cells can't be split again.** The editor doesn't offer **Split cell**
  (Zelle teilen) at the moment. Undo the merge right away if you need the cells
  back.
- **Merging cells across whole rows can lose a row.** When the selection covers
  every column of several rows, only one row is left.
- **A row below the footer row ends the footer.** **Insert row after** in the
  footer row, or {kbd}`Tab` in its last cell, adds a row below it. The former
  footer row is then sorted and filtered like the others, and its results are no
  longer updated. Undo, or delete the new row.
- **A row above the header row ends the header.** **Insert row before** in the
  header row adds an ordinary row above it, and readers can't sort the table
  anymore. Undo, or delete the new row.
- **Large tables make the editor slow.** A table with 150 rows and six
  columns takes several seconds to open. For long lists, use a CSV table.
- **A long CSV file takes longer to show**, because the browser loads and shows
  all its rows.
:::

## Configuration

There's nothing to set up. Wiki tables are part of the editor of Wiki Pages.

## Learn more

- **How-to**—{doc}`/how-to-guides/wiki/create-and-edit-tables`
- **How-to**—{doc}`/how-to-guides/wiki/set-table-width`
- **How-to**—{doc}`/how-to-guides/wiki/calculate-in-tables`
- **How-to**—{doc}`/how-to-guides/wiki/show-csv-table`
- **How-to**—{doc}`/how-to-guides/wiki/sort-and-filter-tables`
- **Related feature**—{doc}`wiki-page-history` (how tables appear when you
  compare versions)
- **Related feature**—{doc}`wiki-editor`
