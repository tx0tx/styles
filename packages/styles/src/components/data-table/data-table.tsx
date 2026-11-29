"use client";

import {
  type CellContext,
  type ColumnDef,
  columnFilteringFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  functionalUpdate,
  globalFilteringFeature,
  type RowData,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  type Row as TableRowModel,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  type ComponentPropsWithoutRef,
  type ForwardedRef,
  forwardRef,
  type ReactElement,
  type ReactNode,
  type RefAttributes,
  useId,
  useMemo,
  useRef,
  version,
} from "react";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  ChevronUpIcon,
} from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Button } from "../button/button.tsx";
import { Checkbox } from "../checkbox/checkbox.tsx";
import { EmptyState } from "../empty-state/empty-state.tsx";
import { SearchInput } from "../search-input/search-input.tsx";
import { Select } from "../select/select.tsx";
import { Skeleton } from "../skeleton/skeleton.tsx";
import type { TableProps } from "../table/table.tsx";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../table/table.tsx";
import { VisuallyHidden } from "../visually-hidden/visually-hidden.tsx";

const FIRST_BOOLEAN_INERT_MAJOR = 19;

// Spacer rows only reserve scroll height. `inert` takes them out of the tab order and the
// accessibility tree. React 19 treats `inert` as a boolean attribute, where "" would mean false.
// React 18 does not know the attribute, so it only reaches the DOM as a string.
const INERT_ATTRIBUTE = (
  Number.parseInt(version, 10) >= FIRST_BOOLEAN_INERT_MAJOR ? { inert: true } : { inert: "" }
) as ComponentPropsWithoutRef<"tr">;

const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    basic: sortFn_basic,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
});
type Features = typeof features;

const DEFAULT_PAGE_SIZE = 10;
const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50];
const DEFAULT_LOADING_ROWS = 5;
const DEFAULT_ROW_HEIGHT = 44;
const DEFAULT_MAX_HEIGHT = 480;
const VIRTUAL_OVERSCAN = 8;
/** Rows shown at once when paging is off: TanStack treats an infinite page size as "everything". */
const UNPAGED = { pageIndex: 0, pageSize: Number.POSITIVE_INFINITY };
/** The header row is row 1; data rows follow it. */
const FIRST_DATA_ROW_INDEX = 2;
const EMPTY_SORTING: DataTableSort[] = [];
const EMPTY_COLUMN_FILTERS: DataTableColumnFilter[] = [];
const EMPTY_SELECTION: string[] = [];

export interface DataTableSort {
  /** Id of the sorted column. */
  id: string;
  /** True for descending order. */
  desc: boolean;
}

export interface DataTableColumnFilter {
  /** Id of the filtered column. */
  id: string;
  /** What the column's `filterFn` receives, or text to look for when it has none. */
  value: unknown;
}

export interface DataTablePagination {
  /** Zero-based index of the current page. */
  pageIndex: number;
  /** Rows per page. */
  pageSize: number;
}

export interface DataTableCellContext<TRow extends RowData, TValue = unknown> {
  /** What the column's `accessor` returned for this row. */
  value: TValue;
  /** The row's data. */
  row: TRow;
  /** Position of the row in `data`, before sorting and filtering. */
  rowIndex: number;
}

export interface DataTableColumn<TRow extends RowData, TValue = unknown> {
  /** Unique id. Sort and filter state refer to columns by it. */
  id: string;
  /** Column title. */
  header: ReactNode;
  /** Key of the row, or a function reading the value. Columns without one cannot be sorted or filtered. */
  accessor?: keyof TRow | ((row: TRow) => TValue);
  /** Renders the cell. Defaults to the accessor's value as text. */
  cell?: (context: DataTableCellContext<TRow, TValue>) => ReactNode;
  /** Lets people sort by this column. Needs an `accessor`. Defaults to false. */
  sortable?: boolean;
  /** Horizontal alignment of the header and cells. Defaults to "start"; use "end" for numbers. */
  align?: "start" | "center" | "end";
  /** Width of the column as a CSS length, or a number of pixels. */
  width?: string | number;
  /** Decides whether a row passes this column's filter. Without it the filter value is matched as text. */
  filterFn?: (row: TRow, filterValue: unknown) => boolean;
}

export interface DataTableLabels<TRow extends RowData = RowData> {
  /** Accessible name of the search field. */
  search: string;
  /** Placeholder of the search field. */
  searchPlaceholder: string;
  /** Accessible name of the search field's clear button. */
  clearSearch: string;
  /** Accessible name of the header checkbox. */
  selectAll: string;
  /** Accessible name of a row checkbox, given the row and its zero-based position in `data`. */
  selectRow: (row: TRow, index: number) => string;
  /** Accessible name of the paging controls. */
  pagination: string;
  /** Text of the previous-page button. */
  previousPage: string;
  /** Text of the next-page button. */
  nextPage: string;
  /** Text between the paging buttons, given the one-based page and the page count. */
  pageStatus: (page: number, pageCount: number) => string;
  /** Label of the page size select. */
  pageSize: string;
  /** Announced to screen readers while `loading`. */
  loading: string;
  /** Accessible name of the scrollable region around the table. */
  scrollRegion: string;
  /** Title shown when `data` is empty. */
  emptyTitle: string;
  /** Title shown when filters leave no rows. */
  noResultsTitle: string;
  /** Hint shown when filters leave no rows. */
  noResultsDescription: string;
}

const DEFAULT_LABELS: DataTableLabels = {
  search: "Search table",
  searchPlaceholder: "Search",
  clearSearch: "Clear search",
  selectAll: "Select all rows on this page",
  selectRow: (_row, index) => `Select row ${index + 1}`,
  pagination: "Pagination",
  previousPage: "Previous",
  nextPage: "Next",
  pageStatus: (page, pageCount) => `Page ${page} of ${pageCount}`,
  pageSize: "Rows per page",
  loading: "Loading",
  scrollRegion: "Scrollable table",
  emptyTitle: "Nothing here yet",
  noResultsTitle: "No matching results",
  noResultsDescription: "Try a different search or clear the filters.",
};

export interface DataTableProps<TRow extends RowData>
  extends Omit<TableProps, "children" | "wrapperRef" | "scrollLabel"> {
  /** What each column shows and how it behaves. Define it outside the component or memoise it. */
  columns: ReadonlyArray<DataTableColumn<TRow>>;
  /** The rows. Keep the array stable between renders; a new array each render resets the page. */
  data: ReadonlyArray<TRow>;
  /** Returns a stable unique id for a row. Selection is stored by these ids. Defaults to the row's index. */
  getRowId?: (row: TRow, index: number) => string;
  /** Visible title above the table. */
  caption?: ReactNode;
  /** Controlled sort order. The first entry is the primary sort. */
  sorting?: DataTableSort[];
  /** Initial sort order when uncontrolled. */
  defaultSorting?: DataTableSort[];
  /** Called with the new sort order. Shift-click a header to add a secondary sort. */
  onSortingChange?: (sorting: DataTableSort[]) => void;
  /** Controlled text for the global filter, matched against every column with an accessor. */
  filter?: string;
  /** Initial global filter text when uncontrolled. */
  defaultFilter?: string;
  /** Called with the new global filter text. */
  onFilterChange?: (filter: string) => void;
  /** Controlled per-column filters. */
  columnFilters?: DataTableColumnFilter[];
  /** Initial per-column filters when uncontrolled. */
  defaultColumnFilters?: DataTableColumnFilter[];
  /** Called with the new per-column filters. Set one with your own control and a column `filterFn`. */
  onColumnFiltersChange?: (filters: DataTableColumnFilter[]) => void;
  /**
   * Shows a search field above the table that drives the global filter.
   * @default false
   */
  searchable?: boolean;
  /** Extra controls beside the search field, such as a status select. */
  toolbar?: ReactNode;
  /**
   * Splits rows into pages with a built-in pager. Ignored when `virtualize` is on.
   * @default true
   */
  paginated?: boolean;
  /** Controlled page index and size. */
  pagination?: DataTablePagination;
  /** Initial page index and size when uncontrolled. Defaults to the first page with 10 rows. */
  defaultPagination?: DataTablePagination;
  /** Called with the new page index and size. */
  onPaginationChange?: (pagination: DataTablePagination) => void;
  /**
   * Page sizes offered by the pager's select. The current size is always included.
   * @default [10, 25, 50]
   */
  pageSizeOptions?: number[];
  /**
   * Adds a checkbox column with a select-all-on-page header checkbox.
   * @default false
   */
  selectable?: boolean;
  /** Controlled ids of the selected rows. */
  selection?: string[];
  /** Initial selected row ids when uncontrolled. */
  defaultSelection?: string[];
  /** Called with the ids of every selected row, including rows on other pages. */
  onSelectionChange?: (selection: string[]) => void;
  /**
   * Replaces the rows with skeleton rows and sets `aria-busy`.
   * @default false
   */
  loading?: boolean;
  /**
   * How many skeleton rows to show while `loading`.
   * @default 5
   */
  loadingRows?: number;
  /** Content for an empty `data` array. Defaults to an EmptyState titled by `labels.emptyTitle`. */
  empty?: ReactNode;
  /**
   * Renders only the rows in view inside a scrolling area, for thousands of rows. Needs a fixed `rowHeight`.
   * @default false
   */
  virtualize?: boolean;
  /**
   * Height in pixels of every row when `virtualize` is on. Cells stay on one line so rows keep this height.
   * @default 44
   */
  rowHeight?: number;
  /**
   * Height in pixels at which the table scrolls when `virtualize` is on.
   * @default 480
   */
  maxHeight?: number;
  /** Replaces any of the built-in English strings. */
  labels?: Partial<DataTableLabels<TRow>>;
  /**
   * Element the page size popup is rendered into. Pass one inside a themed subtree so the popup inherits that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

function toTableColumn<TRow extends RowData>(
  column: DataTableColumn<TRow>,
): ColumnDef<Features, TRow, unknown> {
  const { accessor } = column;
  const accessorFn =
    typeof accessor === "function"
      ? accessor
      : accessor !== undefined
        ? (row: TRow) => row[accessor]
        : undefined;
  const { filterFn } = column;
  const shared = {
    id: column.id,
    header: () => column.header,
    cell: (context: CellContext<Features, TRow, unknown>) => {
      const value = context.getValue();
      if (column.cell) {
        return column.cell({ value, row: context.row.original, rowIndex: context.row.index });
      }
      return value === null || value === undefined ? "" : String(value);
    },
    enableSorting: column.sortable === true && accessorFn !== undefined,
    sortFn: "auto" as const,
    filterFn: filterFn
      ? (row: TableRowModel<Features, TRow>, _columnId: string, filterValue: unknown) =>
          filterFn(row.original, filterValue)
      : ("includesString" as const),
  };
  return accessorFn ? { ...shared, accessorFn } : shared;
}

/**
 * Paging rows are told apart by stripes that follow the DOM position. A spacer above the
 * rendered window shifts that position, so it uses one or two rows to keep each data row's parity.
 */
function topSpacerRowCount(firstIndex: number): number {
  if (firstIndex === 0) return 0;
  return firstIndex % 2 === 1 ? 1 : 2;
}

function sortAriaValue(direction: false | "asc" | "desc", sortable: boolean) {
  if (direction === "asc") return "ascending";
  if (direction === "desc") return "descending";
  return sortable ? "none" : undefined;
}

function DataTableRender<TRow extends RowData>(
  props: DataTableProps<TRow>,
  ref: ForwardedRef<HTMLTableElement>,
) {
  const {
    columns,
    data,
    getRowId,
    caption,
    sorting: sortingProp,
    defaultSorting,
    onSortingChange,
    filter: filterProp,
    defaultFilter,
    onFilterChange,
    columnFilters: columnFiltersProp,
    defaultColumnFilters,
    onColumnFiltersChange,
    searchable = false,
    toolbar,
    paginated = true,
    pagination: paginationProp,
    defaultPagination,
    onPaginationChange,
    pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
    selectable = false,
    selection: selectionProp,
    defaultSelection,
    onSelectionChange,
    loading = false,
    loadingRows = DEFAULT_LOADING_ROWS,
    empty,
    virtualize = false,
    rowHeight = DEFAULT_ROW_HEIGHT,
    maxHeight = DEFAULT_MAX_HEIGHT,
    labels: labelOverrides,
    container,
    stickyHeader = false,
    wrapperProps,
    ...tableProps
  } = useDefaults("DataTable", props);
  const labels: DataTableLabels<TRow> = { ...DEFAULT_LABELS, ...labelOverrides };
  const pageSizeLabelId = useId();
  const scrollRef = useRef<HTMLDivElement>(null);

  const [sorting, setSorting] = useControllableState<DataTableSort[]>({
    value: sortingProp,
    defaultValue: defaultSorting ?? EMPTY_SORTING,
    onChange: onSortingChange,
  });
  const [filter, setFilter] = useControllableState<string>({
    value: filterProp,
    defaultValue: defaultFilter ?? "",
    onChange: onFilterChange,
  });
  const [columnFilters, setColumnFilters] = useControllableState<DataTableColumnFilter[]>({
    value: columnFiltersProp,
    defaultValue: defaultColumnFilters ?? EMPTY_COLUMN_FILTERS,
    onChange: onColumnFiltersChange,
  });
  const [pagination, setPagination] = useControllableState<DataTablePagination>({
    value: paginationProp,
    defaultValue: defaultPagination ?? { pageIndex: 0, pageSize: DEFAULT_PAGE_SIZE },
    onChange: onPaginationChange,
  });
  const [selection, setSelection] = useControllableState<string[]>({
    value: selectionProp,
    defaultValue: defaultSelection ?? EMPTY_SELECTION,
    onChange: onSelectionChange,
  });

  const rowSelection = useMemo(
    () => Object.fromEntries(selection.map((id) => [id, true as const])),
    [selection],
  );
  const tableColumns = useMemo(() => columns.map(toTableColumn), [columns]);
  const definitions = useMemo(
    () => new Map(columns.map((column) => [column.id, column])),
    [columns],
  );
  const paging = paginated && !virtualize;

  const table = useTable({
    features,
    columns: tableColumns,
    data,
    ...(getRowId ? { getRowId } : {}),
    state: {
      sorting,
      columnFilters,
      globalFilter: filter,
      pagination: paging ? pagination : UNPAGED,
      rowSelection,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setFilter,
    onPaginationChange: setPagination,
    onRowSelectionChange: (updater) =>
      setSelection(Object.keys(functionalUpdate(updater, rowSelection))),
    globalFilterFn: "includesString",
    enableRowSelection: selectable,
    sortDescFirst: false,
  });

  const rows = table.getRowModel().rows;
  const virtualized = virtualize && !loading && rows.length > 0;
  const virtualizer = useVirtualizer({
    count: virtualized ? rows.length : 0,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => rowHeight,
    overscan: VIRTUAL_OVERSCAN,
    initialRect: { width: 0, height: maxHeight },
    getItemKey: (index) => rows[index]?.id ?? index,
  });
  const virtualItems = virtualized ? virtualizer.getVirtualItems() : [];
  const firstVirtualItem = virtualItems[0];
  const lastVirtualItem = virtualItems[virtualItems.length - 1];
  const spaceBefore = firstVirtualItem?.start ?? 0;
  const spaceAfter = lastVirtualItem ? virtualizer.getTotalSize() - lastVirtualItem.end : 0;

  const columnCount = columns.length + (selectable ? 1 : 0);
  const pageCount = Math.max(1, table.getPageCount());
  const allPageSelected = table.getIsAllPageRowsSelected();
  const somePageSelected = table.getIsSomePageRowsSelected() && !allPageSelected;
  const pageSizes = Array.from(new Set([...pageSizeOptions, pagination.pageSize])).sort(
    (a, b) => a - b,
  );

  const renderRow = (row: TableRowModel<Features, TRow>, position?: number) => (
    <TableRow
      key={row.id}
      selected={row.getIsSelected()}
      {...(position !== undefined
        ? {
            "aria-rowindex": position + FIRST_DATA_ROW_INDEX,
            style: { blockSize: rowHeight },
          }
        : {})}
    >
      {selectable ? (
        <TableCell className="jp-data-table__select">
          <Checkbox
            checked={row.getIsSelected()}
            disabled={!row.getCanSelect()}
            onCheckedChange={(checked) => row.toggleSelected(checked)}
            aria-label={labels.selectRow(row.original, row.index)}
          />
        </TableCell>
      ) : null}
      {row.getAllCells().map((cell) => (
        <TableCell key={cell.id} align={definitions.get(cell.column.id)?.align ?? "start"}>
          <table.FlexRender cell={cell} />
        </TableCell>
      ))}
    </TableRow>
  );

  const renderBody = () => {
    if (loading) {
      return Array.from({ length: loadingRows }, (_, rowIndex) => (
        <TableRow key={rowIndex}>
          {Array.from({ length: columnCount }, (_cell, cellIndex) => (
            <TableCell key={cellIndex}>
              <Skeleton />
            </TableCell>
          ))}
        </TableRow>
      ));
    }
    if (rows.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={columnCount}>
            {data.length === 0 ? (
              (empty ?? <EmptyState title={labels.emptyTitle} />)
            ) : (
              <EmptyState title={labels.noResultsTitle} description={labels.noResultsDescription} />
            )}
          </TableCell>
        </TableRow>
      );
    }
    if (!virtualized) return rows.map((row) => renderRow(row));
    return (
      <>
        {Array.from({ length: topSpacerRowCount(firstVirtualItem?.index ?? 0) }, (_, index) => (
          <tr
            key={`before-${index}`}
            className="jp-data-table__spacer"
            {...INERT_ATTRIBUTE}
            hidden={index > 0 || undefined}
            style={{ blockSize: spaceBefore }}
          >
            <td colSpan={columnCount} />
          </tr>
        ))}
        {virtualItems.map((item) => {
          const row = rows[item.index];
          return row ? renderRow(row, item.index) : null;
        })}
        <tr
          className="jp-data-table__spacer"
          style={{ blockSize: spaceAfter }}
          {...INERT_ATTRIBUTE}
        >
          <td colSpan={columnCount} />
        </tr>
      </>
    );
  };

  return (
    <div className="jp-data-table" data-virtualized={virtualize ? "" : undefined}>
      {searchable || toolbar ? (
        <div className="jp-data-table__toolbar">
          {searchable ? (
            <div className="jp-data-table__search">
              <SearchInput
                value={filter}
                onValueChange={setFilter}
                placeholder={labels.searchPlaceholder}
                aria-label={labels.search}
                clearLabel={labels.clearSearch}
              />
            </div>
          ) : null}
          {toolbar}
        </div>
      ) : null}
      <Table
        ref={ref}
        scrollLabel={labels.scrollRegion}
        wrapperRef={scrollRef}
        stickyHeader={stickyHeader || virtualize}
        wrapperProps={{
          ...wrapperProps,
          ...(virtualize ? { style: { maxBlockSize: maxHeight, ...wrapperProps?.style } } : {}),
        }}
        aria-busy={loading || undefined}
        {...(virtualized ? { "aria-rowcount": rows.length + 1 } : {})}
        {...tableProps}
      >
        {caption ? <caption className="jp-table__caption">{caption}</caption> : null}
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id} {...(virtualized ? { "aria-rowindex": 1 } : {})}>
              {selectable ? (
                <TableHead className="jp-data-table__select">
                  <Checkbox
                    checked={allPageSelected}
                    indeterminate={somePageSelected}
                    onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked)}
                    aria-label={labels.selectAll}
                  />
                </TableHead>
              ) : null}
              {group.headers.map((header) => {
                const definition = definitions.get(header.column.id);
                const canSort = header.column.getCanSort();
                const direction = header.column.getIsSorted();
                return (
                  <TableHead
                    key={header.id}
                    align={definition?.align ?? "start"}
                    aria-sort={sortAriaValue(direction, canSort)}
                    {...(definition?.width !== undefined
                      ? { style: { inlineSize: definition.width } }
                      : {})}
                  >
                    {canSort ? (
                      <button
                        type="button"
                        className="jp-data-table__sort"
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        <table.FlexRender header={header} />
                        {direction === "asc" ? (
                          <ChevronUpIcon className="jp-data-table__sort-icon" />
                        ) : direction === "desc" ? (
                          <ChevronDownIcon className="jp-data-table__sort-icon" />
                        ) : (
                          <ChevronsUpDownIcon className="jp-data-table__sort-icon" />
                        )}
                        {direction && sorting.length > 1 ? (
                          <span className="jp-data-table__sort-index" aria-hidden="true">
                            {header.column.getSortIndex() + 1}
                          </span>
                        ) : null}
                      </button>
                    ) : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>{renderBody()}</TableBody>
      </Table>
      <VisuallyHidden role="status">{loading ? labels.loading : ""}</VisuallyHidden>
      {paging ? (
        <nav className="jp-data-table__pager" aria-label={labels.pagination}>
          <div className="jp-data-table__page-size">
            <span id={pageSizeLabelId} className="jp-data-table__page-size-label">
              {labels.pageSize}
            </span>
            <Select
              size="sm"
              aria-labelledby={pageSizeLabelId}
              value={String(pagination.pageSize)}
              onValueChange={(next) => {
                if (next !== null) table.setPageSize(Number(next));
              }}
              items={pageSizes.map((size) => ({ value: String(size), label: String(size) }))}
              {...(container !== undefined ? { container } : {})}
            />
          </div>
          <span className="jp-data-table__page-status" aria-live="polite">
            {labels.pageStatus(pagination.pageIndex + 1, pageCount)}
          </span>
          <div className="jp-data-table__page-buttons">
            <Button
              variant="outline"
              tone="neutral"
              size="sm"
              startIcon={<ChevronLeftIcon />}
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
            >
              {labels.previousPage}
            </Button>
            <Button
              variant="outline"
              tone="neutral"
              size="sm"
              endIcon={<ChevronRightIcon />}
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
            >
              {labels.nextPage}
            </Button>
          </div>
        </nav>
      ) : null}
    </div>
  );
}

/** A table with sorting, filtering, paging, row selection and optional row virtualisation, driven by a simple column list. */
export const DataTable = forwardRef(DataTableRender) as <TRow extends RowData>(
  props: DataTableProps<TRow> & RefAttributes<HTMLTableElement>,
) => ReactElement | null;
