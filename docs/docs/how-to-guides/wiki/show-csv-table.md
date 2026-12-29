---
myst:
  html_meta:
    description: "Show a CSV file of the intranet as a table in a wiki page."
    keywords: "how-to, wiki, CSV, table, file, spreadsheet, Excel, import"
doc_type: how-to
audience: editor
tags: [wiki, tables, csv]
last_updated: 2026-12-23
---

# Show a CSV file as a table

This guide shows you how to show a CSV file in a wiki page. The page always shows
the current content of the file. When the file changes, you don't need to edit
the page.

Use it for lists that come from another program or that are too long for the
editor. For a table that you want to edit in the page, see
{doc}`create-and-edit-tables`.

## Prerequisites

- You can edit the wiki page.
- The CSV file is uploaded to the intranet as a File, for example in the same
  workspace. See {doc}`/how-to-guides/content/drag-drop-files`.
- Your readers may view the file.

## Add the table

1. Open the wiki page in the editor.
2. Put the cursor in an empty line and type `/csv`.
3. Select **CSV table** (CSV-Tabelle).
   The page shows "Choose a CSV file in the sidebar." (Wählen Sie eine CSV-Datei
   in der Seitenleiste.)
4. In the sidebar, select the browse button in the **CSV file** (CSV-Datei) field
   and choose the file. You can also paste its address into the field.
5. Save the page.

```{image} /_static/images/wiki-tables/csv-table.png
:alt: A CSV table in the editor, with a filter field above it and the CSV-Datei field in the sidebar
```

## Update the data

Replace the file in the File item. The next time somebody opens the page, the
table shows the new content.

## Choose another file

1. In the editor, click the table.
2. In the sidebar, clear the **CSV file** (CSV-Datei) field and choose another
   file.
3. Save the page.

## Troubleshooting

Instead of the table, the page can show one of these messages:

**"The CSV file could not be loaded." (Die CSV-Datei konnte nicht geladen
werden.)**
The number after the message gives the reason. With 404, the file was deleted or
moved, or the address is wrong. With 401, the reader has no permission to view
the file. Publish the file or its folder, or choose another one.

**"The file is not a CSV file." (Die Datei ist keine CSV-Datei.)**
The file is a spreadsheet, a PDF, or an image. Export it as CSV in your
spreadsheet program, then upload the CSV file.

**"The CSV file holds no rows." (Die CSV-Datei enthält keine Zeilen.)**
The file is empty.

**"Only CSV files inside the intranet can be shown." (Es können nur CSV-Dateien
aus dem Intranet angezeigt werden.)**
The address belongs to another website. Upload the file to the intranet.

**All values are in a single column.**
The file uses a separator that isn't supported, such as `|`. Export it with
semicolons, tabs, or commas.

**Readers see nothing at all.**
No file is chosen yet. The hint to choose one is shown only in the editor.

## See also

- {ref}`wiki-tables-csv`
- {doc}`sort-and-filter-tables`
