/**
 * OVERRIDE table-node-static.tsx
 * REASON: - Apply the stored column width as `width` on the cells (Plate
 *           only sets min/max width, which a fixed-layout table ignores), so
 *           resized columns render the same in the view as in the editor.
 *         - Render large tables in linear time. Plate's static cell asked
 *           the editor for its size and borders, which searched the whole
 *           table for the cell's row/column and the document for the
 *           cell's path, per cell: a pasted table with ~400 cells took
 *           40 s of server rendering. The table now computes every cell's
 *           row/column once and passes it down via context; the cell
 *           derives width, height and borders from that (same rules as
 *           Plate's getTableCellSize / getTableCellBorders).
 *         - Sorting and filtering in the view (client-side, never stored):
 *           sort buttons in the header row, a filter field above tables
 *           with more than a few rows. Off in the history diff
 *           (WikiTableViewContext) and for tables with merged cells. The
 *           server render is unsorted and unfiltered, so hydration matches.
 *         - The scroll container keeps the `overflow-x-auto` class next to
 *           Plate's `block-table__scroll`: theme/components/_wikiTable.scss
 *           and the acceptance tests find it by that class.
 *         Relative imports are made absolute (shadowed files resolve
 *         relative imports against this package). Everything else is
 *         unchanged.
 * FILE: https://github.com/plone/aurora/blob/plone-plate-1.0.0-alpha.36/packages/plate/components/ui/table-node-static.tsx
 * FILE VERSION: @plone/plate 1.0.0-alpha.36
 * DATE: 2026-12-09
 * TICKET: https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/655
 * DEVELOPER: @reekitconcept
 * CHANGELOG:
 *  - Rebase on @plone/plate 1.0.0-alpha.36: a cell's background color is
 *    set inline as `--block-table-cell-background` (was `--cellBackground`),
 *    the name `@plone/plate/styles/content.css` now reads. @sneridagh
 *  - Rebase on @plone/plate 1.0.0-alpha.26: the table is styled by
 *    `@plone/plate/styles/content.css` (`block-table__*` classes) instead of
 *    Tailwind utilities, and cell borders are `data-border-*` attributes
 *    (`cellBorderAttributes`). The old Tailwind border classes were no longer
 *    generated, so set borders didn't show (work item 832). @sneridagh
 *  - Rebase on @plone/plate 1.0.0-alpha.24 (no upstream changes to this
 *    file since 1.0.0-alpha.20). @sneridagh
 *  - The footer row (`footer: true`, see components/WikiTable/tableCalc.ts)
 *    is neither sorted nor filtered and stays last; while a filter hides
 *    rows, its calculated cells show the results over the visible rows
 *    (work item 750). @reekitconcept
 *  - The scroll container gets no inline left padding when there is no
 *    table indent (`disableMarginLeft`): its padding is the left area of a
 *    table wider than the room (theme/components/_wikiTable.scss), which an
 *    inline `padding-left: 0px` overrode.
 *    https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/836
 *    @reekitconcept
 *  - The cells of a top-level table on a step (no custom width) take their
 *    share of the table's width (`scaledCellWidth`), so the table renders
 *    the step's width with its stored column widths scaled to it; as px
 *    they made the table as wide as their sum. The per-table geometry is
 *    keyed by the cell node instead of its id: cells without an id
 *    (stored through the REST API) all took the last cell's position.
 *    https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/836
 *    @reekitconcept
 */

import * as React from 'react';

import type {
  TElement,
  TTableCellElement,
  TTableElement,
  TTableRowElement,
} from 'platejs';
import type { SlateElementProps } from 'platejs/static';

import { BaseTablePlugin, getTableColumnCount } from '@platejs/table';
import { NodeApi } from 'platejs';
import { SlateElement } from 'platejs/static';

import { BlockInnerContainer } from '@plone/plate/components/ui/block-inner-container';
import { cn } from '@plone/plate/lib/utils';
import {
  hasMergedCells,
  isHeaderRow,
} from '@kitconcept/intranet/components/WikiTable/tableMoves';
import {
  filterRowIndices,
  sortRowIndices,
  type SortDirection,
} from '@kitconcept/intranet/components/WikiTable/tableSort';
import {
  footerRowOver,
  isFooterRow,
} from '@kitconcept/intranet/components/WikiTable/tableCalc';
import { WikiTableViewContext } from '@kitconcept/intranet/components/WikiTable/tableViewContext';
import {
  cellWidthStyle,
  customWidthOf,
  scaledTableMinWidth,
} from '@kitconcept/intranet/components/WikiTable/wikiTableCustomWidth';
import {
  SortButton,
  TableFilterField,
} from '@kitconcept/intranet/components/WikiTable/TableViewControls';

type CellBorders = Partial<
  Record<'top' | 'right' | 'bottom' | 'left', { size?: number } | undefined>
>;

/** Marks the sides of a cell that have a border, for the content styles. */
export function cellBorderAttributes(borders?: CellBorders) {
  return {
    'data-border-top': borders?.top?.size ? '' : undefined,
    'data-border-right': borders?.right?.size ? '' : undefined,
    'data-border-bottom': borders?.bottom?.size ? '' : undefined,
    'data-border-left': borders?.left?.size ? '' : undefined,
  };
}

// OVERRIDE: per-table cell geometry, computed once (see REASON above).
type CellIndices = { row: number; col: number };
type TableGeometry = {
  // OVERRIDE (836): keyed by the cell node, not its id: cells without an
  // id (content stored through the REST API) all got the last cell's.
  indices: Map<TTableCellElement, CellIndices>;
  colSizes: number[];
  // OVERRIDE (836): a top-level table on a step (no custom width): its
  // cells take their share of the table's width, see `scaledCellWidth`.
  scaled: boolean;
  columns: number;
  rowSizes: (number | undefined)[];
  rowCount: number;
};
const TableGeometryContext = React.createContext<TableGeometry | null>(null);

// OVERRIDE: sorting state of a table, for its header cells.
type TableSort = {
  sort: { col: number; dir: SortDirection } | null;
  toggle: (col: number) => void;
  columns: string[];
};
const TableSortContext = React.createContext<TableSort | null>(null);

/** Tables with more body rows than this get a filter field. */
const FILTER_MIN_ROWS = 5;

function computeTableGeometry(
  table: TTableElement,
  getColSpan: (cell: TTableCellElement) => number,
  getRowSpan: (cell: TTableCellElement) => number,
): TableGeometry {
  // Same walk as Plate's computeCellIndices, for the whole table at once.
  const indices = new Map<TTableCellElement, CellIndices>();
  const skip: boolean[][] = [];
  const rows = table.children as TTableRowElement[];
  rows.forEach((row, rowIndex) => {
    let col = 0;
    for (const cell of row.children as TTableCellElement[]) {
      while (skip[rowIndex]?.[col]) col++;
      indices.set(cell, { row: rowIndex, col });
      const colSpan = getColSpan(cell);
      const rowSpan = getRowSpan(cell);
      for (let r = 0; r < rowSpan; r++) {
        skip[rowIndex + r] = skip[rowIndex + r] || [];
        for (let c = 0; c < colSpan; c++) skip[rowIndex + r][col + c] = true;
      }
      col += colSpan;
    }
  });
  return {
    indices,
    colSizes: (table.colSizes as number[] | undefined) ?? [],
    scaled: false,
    columns: getTableColumnCount(table),
    rowSizes: rows.map((row) => row.size as number | undefined),
    rowCount: rows.length,
  };
}

export function TableElementStatic({
  children,
  ...props
}: SlateElementProps<TTableElement>) {
  const { disableMarginLeft } = props.editor.getOptions(BaseTablePlugin);
  const marginLeft = disableMarginLeft ? 0 : props.element.marginLeft;
  // OVERRIDE
  const { api } = props.editor.getPlugin(BaseTablePlugin);
  const topLevel = props.path?.length === 1;
  const geometry = React.useMemo(
    () => ({
      ...computeTableGeometry(
        props.element,
        api.table.getColSpan,
        api.table.getRowSpan,
      ),
      // OVERRIDE (836)
      scaled: topLevel && customWidthOf(props.element) === null,
    }),
    [props.element, api, topLevel],
  );

  // OVERRIDE: sorting and filtering (see REASON).
  const { interactive } = React.useContext(WikiTableViewContext);
  const rows = props.element.children as TTableRowElement[];
  const header = isHeaderRow(rows[0]);
  const bodyStart = header ? 1 : 0;
  // OVERRIDE (750): the footer row is not part of the body.
  const bodyEnd =
    rows.length > 1 && isFooterRow(rows[rows.length - 1])
      ? rows.length - 1
      : rows.length;
  const texts = React.useMemo(
    () =>
      rows
        .slice(bodyStart, bodyEnd)
        .map((row) =>
          (row.children as TElement[]).map((cell) => NodeApi.string(cell)),
        ),
    [rows, bodyStart, bodyEnd],
  );
  // The rows arrive as Plate's <Children> element holding the row nodes
  // (next to what plugins render below the content); that element is
  // re-rendered with the rows in display order.
  const childList: React.ReactNode[] = Array.isArray(children)
    ? children
    : [children];
  const rowsAt = childList.findIndex((child) => {
    if (!React.isValidElement(child)) return false;
    const nodes = (child.props as { children?: unknown }).children;
    return (
      Array.isArray(nodes) &&
      nodes.length === rows.length &&
      nodes[0] === rows[0]
    );
  });
  const rowNodes =
    rowsAt >= 0 ? (childList[rowsAt] as React.ReactElement) : null;
  const canReorder =
    interactive && !!rowNodes && !hasMergedCells(props.element);
  const sortable = canReorder && header && texts.length >= 2;
  const filterable = canReorder && texts.length > FILTER_MIN_ROWS;
  const [sort, setSort] = React.useState<TableSort['sort']>(null);
  const [query, setQuery] = React.useState('');
  const order = React.useMemo(() => {
    let indices = sort
      ? sortRowIndices(texts, sort.col, sort.dir)
      : texts.map((_row, index) => index);
    if (query) {
      const keep = new Set(filterRowIndices(texts, query));
      indices = indices.filter((index) => keep.has(index));
    }
    return indices;
  }, [texts, sort, query]);
  const sortValue = React.useMemo<TableSort | null>(
    () =>
      sortable
        ? {
            sort,
            toggle: (col) =>
              setSort((current) =>
                current?.col !== col
                  ? { col, dir: 'ascending' }
                  : current.dir === 'ascending'
                    ? { col, dir: 'descending' }
                    : null,
              ),
            columns: (rows[0].children as TElement[]).map((cell) =>
              NodeApi.string(cell),
            ),
          }
        : null,
    [sortable, sort, rows],
  );
  // OVERRIDE (750): while a filter hides rows, the footer row's calculated
  // cells cover the visible rows only.
  const footerRows = React.useMemo(() => {
    const footer = rows.slice(bodyEnd);
    if (!query) return footer;
    const visible = order.map((row) => rows[bodyStart + row]);
    return footer.map((row) => footerRowOver(row, visible));
  }, [rows, bodyStart, bodyEnd, order, query]);
  // React.Children.map keeps the children keyed like the original list.
  // Plate's <Children> element takes the row nodes (not React nodes) as its
  // children, hence the cast.
  const displayed =
    rowNodes && (sort || query)
      ? React.Children.map(children, (child, index) =>
          index === rowsAt
            ? React.cloneElement(rowNodes, undefined, [
                ...rows.slice(0, bodyStart),
                ...order.map((row) => rows[bodyStart + row]),
                // OVERRIDE (750): the footer row stays last
                ...footerRows,
              ] as unknown as React.ReactNode)
            : child,
        )
      : children;

  return (
    <TableGeometryContext.Provider value={geometry}>
      <TableSortContext.Provider value={sortValue}>
        <SlateElement {...props}>
          <BlockInnerContainer>
            {/* OVERRIDE: filter field */}
            {filterable && (
              <TableFilterField
                value={query}
                onChange={setQuery}
                shown={order.length}
                total={texts.length}
              />
            )}
            <div
              // OVERRIDE: `overflow-x-auto` kept as a hook (see REASON)
              className="block-table__scroll overflow-x-auto"
              // OVERRIDE (836): no inline padding without an indent
              style={marginLeft ? { paddingLeft: marginLeft } : undefined}
            >
              <div className="block-table__wrapper">
                <table
                  className="block-table__table"
                  // OVERRIDE (836): a table on a step keeps each column at
                  // the minimum width (its cells are shares of its width)
                  style={
                    geometry.scaled
                      ? {
                          minWidth: scaledTableMinWidth(
                            geometry.colSizes,
                            geometry.columns,
                          ),
                        }
                      : undefined
                  }
                >
                  <tbody>{displayed}</tbody>
                </table>
              </div>
            </div>
          </BlockInnerContainer>
        </SlateElement>
      </TableSortContext.Provider>
    </TableGeometryContext.Provider>
  );
}

export function TableRowElementStatic(props: SlateElementProps) {
  return (
    <SlateElement
      {...props}
      as="tr"
      // OVERRIDE (750)
      className={cn(isFooterRow(props.element) && 'wiki-table-footer')}
    >
      {props.children}
    </SlateElement>
  );
}

export function TableCellElementStatic({
  isHeader,
  ...props
}: SlateElementProps<TTableCellElement> & {
  isHeader?: boolean;
}) {
  const { editor, element } = props;
  const { api } = editor.getPlugin(BaseTablePlugin);

  // OVERRIDE: O(1) per cell from the table's precomputed geometry; Plate's
  // api.table.getCellSize / getCellBorders remain the fallback outside a
  // TableElementStatic.
  const geometry = React.useContext(TableGeometryContext);
  const colSpan = api.table.getColSpan(element);
  const cellIndices = geometry?.indices.get(element);
  // OVERRIDE: sort button in the header row.
  const tableSort = React.useContext(TableSortContext);
  const sortColumn =
    tableSort && isHeader && cellIndices?.row === 0 ? cellIndices.col : null;
  const sortDirection =
    sortColumn !== null && tableSort?.sort?.col === sortColumn
      ? tableSort.sort.dir
      : null;
  let width: number;
  let minHeight: number | undefined;
  let borders: ReturnType<typeof api.table.getCellBorders>;
  if (geometry && cellIndices) {
    const { row, col } = cellIndices;
    width = geometry.colSizes
      .slice(col, col + colSpan)
      .reduce((total, size) => total + (size || 0), 0);
    minHeight = geometry.rowSizes[row];
    const border = (dir: 'bottom' | 'left' | 'right' | 'top') => ({
      color: element.borders?.[dir]?.color,
      size: element.borders?.[dir]?.size ?? 1,
      style: element.borders?.[dir]?.style,
    });
    borders = {
      bottom: border('bottom'),
      left: col === 0 ? border('left') : undefined,
      right: border('right'),
      top: row === 0 ? border('top') : undefined,
    };
  } else {
    ({ minHeight, width } = api.table.getCellSize({ element }));
    borders = api.table.getCellBorders({ element });
  }

  return (
    <SlateElement
      {...props}
      as={isHeader ? 'th' : 'td'}
      // OVERRIDE
      className={cn(sortColumn !== null && 'wiki-table-sortable')}
      style={
        {
          '--block-table-cell-background': element.background,
          // OVERRIDE (836): a table on a step: the cell's share of the
          // table's width (the step), not px that would widen the table.
          // OVERRIDE: px otherwise, the column width for the fixed table
          // layout. The same style as the editor (`cellWidthStyle`).
          ...cellWidthStyle(
            geometry?.scaled && cellIndices ? geometry.colSizes : null,
            geometry?.columns ?? 0,
            cellIndices?.col ?? 0,
            colSpan,
            width,
          ),
        } as unknown as React.CSSProperties
      }
      attributes={{
        ...props.attributes,
        colSpan,
        rowSpan: api.table.getRowSpan(element),
        ...cellBorderAttributes(borders),
        // OVERRIDE
        ...(sortColumn !== null
          ? { 'aria-sort': sortDirection ?? 'none' }
          : {}),
      }}
    >
      <div className="block-table__cell-content" style={{ minHeight }}>
        {props.children}
      </div>
      {/* OVERRIDE */}
      {sortColumn !== null && tableSort && (
        <SortButton
          column={tableSort.columns[sortColumn] ?? ''}
          direction={sortDirection}
          onPress={() => tableSort.toggle(sortColumn)}
        />
      )}
    </SlateElement>
  );
}

export function TableCellHeaderElementStatic(
  props: SlateElementProps<TTableCellElement>,
) {
  return <TableCellElementStatic {...props} isHeader />;
}
