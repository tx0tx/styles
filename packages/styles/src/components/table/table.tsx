import { type ComponentPropsWithoutRef, forwardRef, type Ref } from "react";
import { cx } from "../../internal/cx.ts";

export interface TableProps extends ComponentPropsWithoutRef<"table"> {
  /**
   * Cell padding.
   * @default "normal"
   */
  density?: "compact" | "normal" | "relaxed";
  /**
   * Shades every other body row.
   * @default false
   */
  striped?: boolean;
  /**
   * Draws a line between columns as well as between rows.
   * @default false
   */
  bordered?: boolean;
  /**
   * Highlights the body row under the pointer.
   * @default false
   */
  hoverable?: boolean;
  /**
   * Keeps the header row visible while the wrapper scrolls. Give the wrapper a height through `wrapperProps.style`.
   * @default false
   */
  stickyHeader?: boolean;
  /**
   * Accessible name of the scrollable wrapper. Translate it for other locales.
   * @default "Scrollable table"
   */
  scrollLabel?: string;
  /** Ref to the scrollable wrapper element. */
  wrapperRef?: Ref<HTMLDivElement>;
  /** Attributes for the scrollable wrapper, e.g. a `style` with `maxBlockSize`. */
  wrapperProps?: ComponentPropsWithoutRef<"div">;
}

/** Styled semantic table inside a keyboard-focusable, horizontally scrolling wrapper. */
export const Table = forwardRef<HTMLTableElement, TableProps>(function Table(
  {
    density = "normal",
    striped = false,
    bordered = false,
    hoverable = false,
    stickyHeader = false,
    scrollLabel = "Scrollable table",
    wrapperRef,
    wrapperProps = {},
    className,
    ...rest
  },
  ref,
) {
  const { className: wrapperClassName, ...wrapperRest } = wrapperProps;
  return (
    // biome-ignore lint/a11y/useSemanticElements: the wrapper stays a div so wrapperRef and wrapperProps keep their element type; role=region names the scroll area.
    <div
      ref={wrapperRef}
      className={cx("jp-table-scroll", wrapperClassName)}
      role="region"
      aria-label={scrollLabel}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region must be keyboard focusable.
      tabIndex={0}
      {...wrapperRest}
    >
      <table
        ref={ref}
        className={cx("jp-table", className)}
        data-density={density}
        data-striped={striped ? "" : undefined}
        data-bordered={bordered ? "" : undefined}
        data-hoverable={hoverable ? "" : undefined}
        data-sticky-header={stickyHeader ? "" : undefined}
        {...rest}
      />
    </div>
  );
});

export interface TableCaptionProps extends ComponentPropsWithoutRef<"caption"> {}

/** Names and describes the table. Screen readers announce it before the data. */
export const TableCaption = forwardRef<HTMLTableCaptionElement, TableCaptionProps>(
  function TableCaption({ className, ...rest }, ref) {
    return <caption ref={ref} className={cx("jp-table__caption", className)} {...rest} />;
  },
);

export interface TableHeaderProps extends ComponentPropsWithoutRef<"thead"> {}

/** Groups the header rows. */
export const TableHeader = forwardRef<HTMLTableSectionElement, TableHeaderProps>(
  function TableHeader({ className, ...rest }, ref) {
    return <thead ref={ref} className={cx("jp-table__header", className)} {...rest} />;
  },
);

export interface TableBodyProps extends ComponentPropsWithoutRef<"tbody"> {}

/** Groups the data rows. */
export const TableBody = forwardRef<HTMLTableSectionElement, TableBodyProps>(function TableBody(
  { className, ...rest },
  ref,
) {
  return <tbody ref={ref} className={cx("jp-table__body", className)} {...rest} />;
});

export interface TableFooterProps extends ComponentPropsWithoutRef<"tfoot"> {}

/** Groups the summary rows, such as totals. */
export const TableFooter = forwardRef<HTMLTableSectionElement, TableFooterProps>(
  function TableFooter({ className, ...rest }, ref) {
    return <tfoot ref={ref} className={cx("jp-table__footer", className)} {...rest} />;
  },
);

export interface TableRowProps extends ComponentPropsWithoutRef<"tr"> {
  /**
   * Marks the row as selected and tints it. Selection is announced by the row's own checkbox, not by this prop.
   * @default false
   */
  selected?: boolean;
}

/** One row of header, data or footer cells. */
export const TableRow = forwardRef<HTMLTableRowElement, TableRowProps>(function TableRow(
  { selected = false, className, ...rest },
  ref,
) {
  return (
    <tr
      ref={ref}
      className={cx("jp-table__row", className)}
      data-selected={selected ? "" : undefined}
      {...rest}
    />
  );
});

interface TableCellAlignment {
  /** Horizontal alignment of the content. Starts at the inline start, or at the end when `numeric`. */
  align?: "start" | "center" | "end";
  /**
   * Aligns to the inline end unless `align` says otherwise, and uses tabular figures so digits line up. Use for amounts and counts.
   * @default false
   */
  numeric?: boolean;
}

export interface TableHeadProps
  extends Omit<ComponentPropsWithoutRef<"th">, "scope" | "align">,
    TableCellAlignment {
  /**
   * What the header labels: a column or a row.
   * @default "col"
   */
  scope?: "col" | "row" | "colgroup" | "rowgroup";
}

/** A header cell. Associates its column (or row) with the data cells. */
export const TableHead = forwardRef<HTMLTableCellElement, TableHeadProps>(function TableHead(
  { align, numeric = false, scope = "col", className, ...rest },
  ref,
) {
  return (
    <th
      ref={ref}
      scope={scope}
      className={cx("jp-table__head", className)}
      data-align={align ?? (numeric ? "end" : "start")}
      data-numeric={numeric ? "" : undefined}
      {...rest}
    />
  );
});

export interface TableCellProps
  extends Omit<ComponentPropsWithoutRef<"td">, "align">,
    TableCellAlignment {}

/** A data cell. */
export const TableCell = forwardRef<HTMLTableCellElement, TableCellProps>(function TableCell(
  { align, numeric = false, className, ...rest },
  ref,
) {
  return (
    <td
      ref={ref}
      className={cx("jp-table__cell", className)}
      data-align={align ?? (numeric ? "end" : "start")}
      data-numeric={numeric ? "" : undefined}
      {...rest}
    />
  );
});
