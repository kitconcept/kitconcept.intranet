---
myst:
  html_meta:
    description: "Add a footer row to a wiki table and let it calculate sums, averages, minimum, maximum, or count."
    keywords: "how-to, wiki, table, footer row, sum, average, minimum, maximum, count, calculation"
doc_type: how-to
audience: editor
tags: [wiki, tables]
last_updated: 2026-12-23
---

# Calculate in a table

This guide shows you how to add a footer row to a table and let it calculate its
columns.

## Prerequisites

- You can edit the wiki page, and it's open in the editor.

## Add a footer row

1. Click a cell of the table.
2. In the toolbar below the table, select **Footer row** (Fußzeile).

An empty row appears at the bottom, and the cursor is in it. Type a label such as
"Total" in one of its cells.

## Calculate a column

1. Click the cell of the footer row below the column.
2. Select **Calculation** (Berechnung).
3. Choose **Sum** (Summe), **Average** (Durchschnitt), **Minimum**, **Maximum**,
   or **Count** (Anzahl).

```{image} /_static/images/wiki-tables/calculation-menu.png
:alt: The calculation menu open for a footer cell. Summe is chosen, and the footer shows 1.455.000 €.
```

The result appears in the cell. It changes whenever you change a number, and when
you add or delete rows.

Write numbers the way the language of the page does: `1.200,50 €` on a German
page, `1,200.50 €` on an English page. For all rules on numbers, units, and
dates, see {ref}`wiki-tables-numbers`.

:::{tip}
**Minimum** and **Maximum** also work for dates. They show the earliest or the
latest date.
:::

## Change or remove a calculation

1. Click the calculated cell.
2. Select **Calculation** (Berechnung).
3. Choose another calculation, or **None** (Keine).

With **None**, the last result stays as ordinary text that you can edit.

## Remove the footer row

Select **Footer row** (Fußzeile) again. The row disappears with everything in it.

## Troubleshooting

**There's no Calculation button.**
It's only there while the cursor is in the footer row. Click a cell of the footer
row.

**The result says `(1 skipped)` or `(1 übersprungen)`.**
The calculation left out a cell because it isn't a number, for example `n/a` or
`10 kg`. Correct the cell, or leave it as it is if that's what you want.

**The cell stays empty and is light red.**
No cell of the column can be read as a number.

**The result is far too small or too large.**
The numbers are probably written in the notation of another language. On an
English page, `1.200` means 1.2. Check the language of the page, or rewrite the
numbers.

**I can't type into the cell.**
A calculated cell always shows its result. Choose **None** (Keine) first.

**The result no longer changes.**
There's a row below the footer row, so it isn't a footer row anymore. Delete that
row.

## See also

- {ref}`wiki-tables-calculations`
- {doc}`create-and-edit-tables`
- {doc}`sort-and-filter-tables`
