---
myst:
  html_meta:
    description: "Sort and filter a table while you read a wiki page."
    keywords: "how-to, wiki, table, sort, filter, search, read"
doc_type: how-to
audience: user
tags: [wiki, tables]
last_updated: 2026-12-23
---

# Sort and filter a table

This guide shows you how to find rows in a table while you read a wiki page. You
don't need permission to edit the page, and nothing you do here changes it.

```{image} /_static/images/wiki-tables/sort-and-filter.png
:alt: A table filtered by the word offen. The count says 4 von 8 Zeilen, and the arrow in the Fällig column shows that it's sorted by date.
```

## Sort by a column

1. Select the arrows next to the name of the column.
   The rows are sorted in ascending order, and the arrow points up.
2. Select it again for descending order.
3. Select it a third time to get the original order back.

Numbers are sorted by value and dates by time. Empty cells always come last. A
total at the bottom stays where it is.

## Filter the rows

1. Type into the **Filter rows…** (Zeilen filtern …) field above the table.
   Only the rows that contain all your words are left. Next to the field, you
   see how many, for example "4 of 8 rows" (4 von 8 Zeilen).
2. To see all rows again, select the **×** in the field or press {kbd}`Esc`.

You can combine the filter with sorting. If the table has a total at the bottom,
it's calculated for the visible rows.

## Troubleshooting

**The table has no arrows.**
It has no header row, or it has merged cells.

**There's no filter field.**
The table has five rows or fewer, or it has merged cells.

**The numbers aren't sorted by value.**
At least one cell of the column holds other text, so the column is sorted as
text. For the exact rules, see {ref}`wiki-tables-sorting`.

**The table is cut off on the right.**
Scroll sideways inside the table.

## See also

- {doc}`/features/wiki-tables`
