"use client";
import "../../client";

import {
  ExpandedState,
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getSortedRowModel,
  Header,
  Row,
  SortingState,
  TableState,
  useReactTable,
} from "@tanstack/react-table";

import { cn } from "@/index";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import React, { ReactNode, memo, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { DataListRetriever, TableContent, useListSortParam, useTableGenerator } from "../../hooks";
import { ModuleWithPermissions } from "../../permissions";
import {
  Button,
  Link,
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "../../shadcnui";
import { useIsMobile } from "../../utils/use-mobile";
import { MicroLabel } from "../typography";
import { ContentTableSearch } from "./ContentTableSearch";
import { ListLoadError } from "./ListLoadError";
import { ListLoading } from "./ListLoading";
import {
  type ColumnMeta,
  PHONE_CELL,
  PHONE_FULL,
  PHONE_HOVER,
  PHONE_PLACE,
  PHONE_ROW,
  handleRowClick,
  handleRowMouseDown,
  phoneCells,
} from "./phoneRow";
import { PhoneSortMenu, type PhoneSortOption } from "./PhoneSortMenu";
import { SortableHeader } from "./SortableHeader";
import { nextSortValue, sortFieldsOf, sortStateFor } from "./sorting";
import { usePhoneEmptyCells } from "./usePhoneEmptyCells";
import { useRowOpens } from "./useRowOpens";

const ARIA_SORT = { asc: "ascending", desc: "descending" } as const;

const EMPTY_ARRAY: any[] = [];

/** The library's own Create button is a `div` with a role. */
const FOCUSABLE =
  'button:not([disabled]), input:not([disabled]):not([type=hidden]), a[href], [role=button][tabindex="0"]:not([aria-disabled=true])';

function getGroupKeys(item: TableContent<any>, field: string): string[] {
  const value = item.jsonApiData[field];
  if (Array.isArray(value)) {
    return value.filter((v: any) => v && typeof v === "object" && "name" in v).map((v: any) => v.name ?? String(v.id));
  }
  if (value && typeof value === "object" && "name" in value) {
    return [value.name ?? String(value.id)];
  }
  return [String(value ?? "")];
}

export type GenerateTableStructureParams = {
  data: any[];
  toggleValueToFormIdsId: (id: string, name: string) => void;
  isSelected: (id: string) => boolean;
};

type ContentListTableProps = {
  title?: string;
  titleActions?: ReactNode;
  data: DataListRetriever<any>;
  tableGenerator?: never;
  tableGeneratorType: ModuleWithPermissions;
  fields: any[];
  checkedIds?: string[];
  toggleId?: (id: string) => void;
  functions?: ReactNode;
  filters?: ReactNode;
  allowSearch?: boolean;
  context?: Record<string, any>;
  expandable?: boolean;
  getSubRows?: (row: any) => any[];
  defaultExpanded?: boolean | ExpandedState;
  fullWidth?: boolean;
  /**
   * Title typography, opt-in and independent of `fullWidth`. Defaults to the
   * `fullWidth ? lg : sm` behaviour, so every existing caller is unchanged; pass
   * it only for the exception — a full-width list nested inside another surface
   * (the document browser's right pane), which needs `fullWidth` to drop the card
   * border but must keep the card-sized title of the panels around it.
   */
  titleSize?: "sm" | "lg";
  groupBy?: string;
  groupLabel?: (key: string) => ReactNode;
  groupOrder?: string[];
  hideHeader?: boolean;
  emptyState?: ReactNode;
  /**
   * Suppress the prev/next `TableFooter` even when the API returned
   * `links.next`. For capped lists (a dashboard block showing the first five
   * rows) whose header link goes to the full page instead.
   */
  hidePagination?: boolean;
  /** Replaces what a click on a row does. Without it, the click opens what the row's title opens. */
  onRowClick?: (rowData: any) => void;
  /**
   * What a click on a row opens instead of its title, when the title leads elsewhere.
   * Receives the row's `jsonApiData`; return undefined to keep the title. It is also a
   * link in the title cell, named `label`, for the keyboard and screen readers.
   * Not used with `onRowClick`.
   */
  rowTarget?: (rowData: any) => { href: string; label: string } | undefined;
  /**
   * Renders a full-width detail row under an expanded row. Receives the row's
   * `jsonApiData`. Setting it makes every row expandable; the row's own cell
   * toggles it via `row.getToggleExpandedHandler()`.
   */
  renderExpandedRow?: (rowData: any) => ReactNode;
  /**
   * Where a sortable column (`enableSorting: true`) sorts. `"server"` (default): a
   * header click sets the retriever's sort and the API orders the whole list.
   * `"client"`: for small, fully loaded tables only; the loaded rows are sorted in
   * the browser and the sort is kept in the page address under `sortKey`.
   */
  sortMode?: "server" | "client";
  /** Address key of the sort in `sortMode="client"` (`sort[<sortKey>]`). Required in client mode. */
  sortKey?: string;
  /**
   * Client mode only: sorts the loaded items itself (grouped tables that sort inside
   * their groups). Without it, rows are sorted by the column's accessor.
   */
  clientSort?: <T>(rows: T[], sort: string | undefined) => T[];
  /**
   * A summary (totals) row after the last row, keyed by column id. When set and the
   * table has rows, one `<TableRow data-testid="content-list-table-summary-row">` is
   * added with one cell per visible column (cell class = the column's `meta.className`);
   * a column without a key gets an empty cell. The row gets the muted background only: each cell's
   * content carries its own typography role (a number its numeric recipe, a note its caption).
   */
  summaryCells?: Record<string, ReactNode>;
  /**
   * Summary rows rendered after the `summaryCells` row, in order, whether or not the
   * table has rows (after the empty-state row when it has none). Each is one
   * `<TableRow data-testid={testId} className="bg-muted/50">` with one
   * `<TableCell>` per visible column (key = column id, class = the column's
   * `meta.className`, content `cells[column.id] ?? null`).
   * `isDataRow` marks a row that is part of the list's content (a catch-all group such as
   * "no category"): when one is present the table is not empty, so the empty state is not shown.
   */
  summaryRows?: { testId: string; cells: Record<string, ReactNode>; isDataRow?: boolean }[];
  /**
   * How the list looks on a phone. `"rows"` (default): each record is a two-line row,
   * placed from the columns and their `meta.phone` hints. `"table"`: the columns stay and
   * the table scrolls sideways, for figures that need comparing. A table with
   * `summaryCells` or `summaryRows` is always `"table"`.
   */
  phoneLayout?: "rows" | "table";
};

type CellRenderer = (context: unknown) => ReactNode;

const isClassComponent = (component: unknown): boolean =>
  typeof component === "function" &&
  !!(component as { prototype?: { isReactComponent?: unknown } }).prototype?.isReactComponent;

/**
 * Renders a column's `cell` through one component type that never changes.
 *
 * TanStack's `flexRender` mounts a function cell as a component. Every table
 * structure hook in this codebase recreates its column closures on each
 * render, so each render handed React a NEW component type per cell and React
 * unmounted and remounted every cell: an EditorSheet opened from a name cell
 * closed whenever the list re-rendered, for a socket event, an in-place row
 * update or a parent re-render (reproduced 2026-09-22 on the Playlists tab).
 * Calling the closure from here keeps the cell subtree alive across renders;
 * hooks inside a cell closure still work, since each StableCell instance
 * always runs the same closure shape.
 */
function StableCell({ render, context }: { render: CellRenderer; context: unknown }) {
  return <>{render(context)}</>;
}

function renderCell(cellDef: unknown, context: unknown): ReactNode {
  if (typeof cellDef === "function" && !isClassComponent(cellDef)) {
    return <StableCell render={cellDef as CellRenderer} context={context} />;
  }
  return flexRender(cellDef as any, context as any);
}

export const ContentListTable = memo(function ContentListTable(props: ContentListTableProps) {
  const { data, fields, checkedIds, toggleId, allowSearch, filters: _filters, fullWidth, onRowClick } = props;
  const t = useTranslations();
  const isMobile = useIsMobile();
  const [expanded, setExpanded] = useState<ExpandedState>(
    props.defaultExpanded === true ? true : typeof props.defaultExpanded === "object" ? props.defaultExpanded : {},
  );

  // Track which pagination direction is loading so we can show a spinner on that button
  const [pendingDirection, setPendingDirection] = useState<"prev" | "next" | null>(null);

  React.useEffect(() => {
    if (data.isLoaded) setPendingDirection(null);
  }, [data.isLoaded]);

  const isClientSort = props.sortMode === "client";
  const clientSortParam = useListSortParam({ sortKey: props.sortKey ?? "" });
  const activeSort = isClientSort ? clientSortParam.sort : data.sort;
  const { clientSort } = props;

  const sourceData = data?.data ?? EMPTY_ARRAY;
  const rowsToRender = useMemo(
    () => (isClientSort && clientSort ? clientSort(sourceData, activeSort) : sourceData),
    [isClientSort, clientSort, sourceData, activeSort],
  );

  const { data: tableData, columns: tableColumns } = useTableGenerator(props.tableGeneratorType, {
    data: rowsToRender,
    fields: fields,
    checkedIds: checkedIds,
    toggleId: toggleId,
    dataRetriever: data,
    context: props.context,
  });

  const columnVisibility = useMemo(
    () =>
      fields.reduce(
        (acc, columnId) => {
          acc[columnId] = true;
          return acc;
        },
        {} as Record<string, boolean>,
      ),
    [fields],
  );

  // Client mode without `clientSort`: TanStack sorts the loaded rows by the column the
  // address sort names. Server mode never sorts rows: the retriever owns the order.
  const clientSorting = useMemo((): SortingState | undefined => {
    if (!isClientSort || clientSort || !activeSort) return undefined;
    for (const column of tableColumns as Array<{ id?: string; accessorKey?: string; meta?: unknown }>) {
      const id = column.id ?? column.accessorKey;
      if (!id) continue;
      const direction = sortStateFor(activeSort, sortFieldsOf({ id, columnDef: { meta: column.meta } }));
      if (direction) return [{ id, desc: direction === "desc" }];
    }
    return undefined;
  }, [isClientSort, clientSort, activeSort, tableColumns]);

  const expansionEnabled = !!props.renderExpandedRow || !!props.expandable;
  const tableState: Partial<TableState> | undefined =
    expansionEnabled || isClientSort
      ? {
          ...(expansionEnabled && { expanded }),
          ...(isClientSort && { sorting: clientSorting ?? [] }),
        }
      : undefined;

  const table = useReactTable({
    data: tableData,
    columns: tableColumns,
    getCoreRowModel: getCoreRowModel(),
    ...(isClientSort ? { getSortedRowModel: getSortedRowModel(), manualSorting: false } : { manualSorting: true }),
    // Pagination is server-side (the data retriever), never TanStack's. Left on,
    // every core-row-model rebuild queues resetPageIndex -> setState -> re-render,
    // and the table generators rebuild their columns on every render, so it never
    // settles: a render loop that starves other updates (the current user never
    // committed, leaving the sidebar empty).
    autoResetPageIndex: false,
    // Key rows by record id so a row's state and expansion stay with its record when rows reorder or are removed.
    getRowId: (row: TableContent<any>, index: number, parent?: Row<TableContent<any>>) =>
      row.jsonApiData?.id ?? (parent ? `${parent.id}.${index}` : String(index)),
    ...(props.renderExpandedRow && {
      getExpandedRowModel: getExpandedRowModel(),
      getRowCanExpand: () => true,
      onExpandedChange: setExpanded,
    }),
    ...(props.expandable && {
      getExpandedRowModel: getExpandedRowModel(),
      getSubRows: props.getSubRows,
      onExpandedChange: setExpanded,
    }),
    ...(tableState && { state: tableState }),
    initialState: {
      columnVisibility,
    },
  });

  const rowModel = tableData ? table.getRowModel() : null;
  const loadFailed = data.error !== undefined;

  const groupedRows = useMemo(() => {
    if (!props.groupBy || !rowModel?.rows?.length) return null;

    const groupMap = new Map<string, typeof rowModel.rows>();
    for (const row of rowModel.rows) {
      const keys = getGroupKeys(row.original, props.groupBy!);
      for (const key of keys) {
        let list = groupMap.get(key);
        if (!list) {
          list = [];
          groupMap.set(key, list);
        }
        list.push(row);
      }
    }

    const order = props.groupOrder;
    const sortedKeys = [...groupMap.keys()].sort((a, b) => {
      if (order) {
        const ia = order.indexOf(a);
        const ib = order.indexOf(b);
        // keys absent from groupOrder sort last, alphabetically among themselves
        if (ia === -1 && ib === -1) return a.localeCompare(b);
        if (ia === -1) return 1;
        if (ib === -1) return -1;
        return ia - ib;
      }
      return a.localeCompare(b);
    });
    return sortedKeys.map((groupKey) => ({
      groupKey,
      rows: groupMap.get(groupKey)!,
    }));
  }, [props.groupBy, props.groupOrder, rowModel]);

  const rowsLayout = props.phoneLayout !== "table" && !props.summaryCells && !props.summaryRows;
  const bodyRef = useRef<HTMLTableSectionElement>(null);
  usePhoneEmptyCells(bodyRef, isMobile && rowsLayout);
  useRowOpens(bodyRef, !onRowClick);

  const titleId = useId();
  const barRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLSpanElement>(null);
  const sortFocused = useRef(false);

  // The sort menu goes when the width leaves the phone range. If it had focus, the next control in the bar gets it.
  useLayoutEffect(() => {
    if (isMobile || !sortFocused.current) return;
    sortFocused.current = false;
    const sortSlot = sortRef.current;
    if (!sortSlot) return;
    const controls = barRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [];
    for (const control of controls) {
      if (sortSlot.compareDocumentPosition(control) & Node.DOCUMENT_POSITION_FOLLOWING) {
        control.focus();
        return;
      }
    }
  }, [isMobile]);

  // `display` other than table drops the table roles in browsers, so rows layout writes them out.
  const groupProps: { role?: string; className?: string } = rowsLayout
    ? { role: "rowgroup", className: "max-md:block" }
    : {};
  const fullRowProps = rowsLayout ? { role: "row", className: "max-md:block" } : {};
  const fullCellRole = rowsLayout ? "cell" : undefined;
  const fullCellClass = rowsLayout ? PHONE_FULL : undefined;

  const places = phoneCells(
    table.getVisibleLeafColumns().map(({ id, columnDef }) => ({ id, meta: columnDef.meta as ColumnMeta })),
  );

  const rowEvents = (row: Row<any>) =>
    onRowClick
      ? { onClick: () => onRowClick(row.original.jsonApiData) }
      : { onClick: handleRowClick, onAuxClick: handleRowClick, onMouseDown: handleRowMouseDown };

  const headerLabel = (header: Header<any, unknown>): ReactNode =>
    header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext());

  /** The sort a column header offers, or undefined for a plain header. */
  const headerSort = (header: Header<any, unknown>) => {
    // Only an explicit `true` opts a column in: TanStack defaults a missing key to sortable.
    // A server-mode retriever without `setSort` (hand-built) cannot sort: plain header.
    if (header.isPlaceholder || header.column.columnDef.enableSorting !== true || (!isClientSort && !data.setSort)) {
      return undefined;
    }
    const sortFields = sortFieldsOf(header.column);
    return {
      direction: sortStateFor(activeSort, sortFields),
      defaultDirection: !isClientSort && !activeSort ? sortStateFor(data.defaultSort, sortFields) : undefined,
      onToggle: () => {
        const next = nextSortValue(activeSort, sortFields);
        if (isClientSort) clientSortParam.setSort(next);
        else data.setSort?.(next);
      },
    };
  };

  const phoneLabels: Record<string, ReactNode> = {};
  const sortOptions: PhoneSortOption[] = [];
  if (rowsLayout) {
    for (const header of table.getLeafHeaders()) {
      const { id, columnDef } = header.column;
      const meta = columnDef.meta as ColumnMeta | undefined;
      const label = meta?.phoneLabel ?? headerLabel(header);
      if (places[id]?.labelled) phoneLabels[id] = label;
      if (!isMobile || props.hideHeader) continue;
      if (meta?.phoneSort) {
        sortOptions.push({ id, ...meta.phoneSort });
        continue;
      }
      const sort = headerSort(header);
      if (sort) {
        const { onToggle, ...directions } = sort;
        sortOptions.push({ id, label, ...directions, onSelect: onToggle });
      }
    }
  }
  const sortMenu = sortOptions.length > 0 ? <PhoneSortMenu options={sortOptions} /> : null;

  const renderDataRow = (row: Row<any>) => {
    const target = onRowClick ? undefined : props.rowTarget?.(row.original.jsonApiData);
    return (
      <React.Fragment key={row.id}>
        <TableRow
          role={rowsLayout ? "row" : undefined}
          {...rowEvents(row)}
          className={cn("group", onRowClick && "hover:bg-muted/50 cursor-pointer", rowsLayout && PHONE_ROW)}
          style={rowsLayout && row.depth > 0 ? ({ "--phone-depth": row.depth } as React.CSSProperties) : undefined}
        >
          {row.getVisibleCells().map((cell) => {
            const meta = cell.column.columnDef.meta as ColumnMeta | undefined;
            const place = places[cell.column.id]?.cell;
            const phonePlace = rowsLayout ? place : undefined;
            const label = phoneLabels[cell.column.id];
            return (
              <TableCell
                key={cell.id}
                role={phonePlace && "cell"}
                data-row-cell={place}
                data-phone-cell={phonePlace}
                className={cn(meta?.className, PHONE_HOVER, phonePlace && [PHONE_CELL, PHONE_PLACE[phonePlace]])}
              >
                {label ? (
                  <span data-phone-label className="text-muted-foreground me-1 hidden text-xs max-md:inline">
                    {label}:
                  </span>
                ) : null}
                {renderCell(cell.column.columnDef.cell, cell.getContext())}
                {target && place === "title" ? (
                  <Link
                    href={target.href}
                    data-row-target
                    data-testid="list-row-target"
                    className="sr-only focus-visible:not-sr-only"
                  >
                    {target.label}
                  </Link>
                ) : null}
              </TableCell>
            );
          })}
        </TableRow>
        {props.renderExpandedRow && row.getIsExpanded() && (
          <TableRow data-testid="content-list-table-expanded-row" {...fullRowProps}>
            <TableCell
              colSpan={tableColumns.length}
              role={fullCellRole}
              className={cn("bg-muted/30 px-4 py-3", fullCellClass)}
            >
              {props.renderExpandedRow(row.original.jsonApiData)}
            </TableCell>
          </TableRow>
        )}
      </React.Fragment>
    );
  };

  const showFooter = !props.hidePagination && !!(data.next || data.previous);

  // The icon follows the title, not `fullWidth` on its own: a 24px icon beside a
  // 12px title is the mismatch the opt-in exists to avoid.
  const titleIsLarge = (props.titleSize ?? (fullWidth ? `lg` : `sm`)) === `lg`;

  const titleLabel = (
    <div
      className={cn(
        "text-muted-foreground flex items-center gap-x-2  font-light whitespace-nowrap",
        titleIsLarge ? `text-lg` : `text-sm`,
      )}
    >
      {props.titleActions}
      {props.tableGeneratorType.icon && (
        <props.tableGeneratorType.icon
          className={cn(`text-[color:var(--title-icon-color,var(--primary))]`, titleIsLarge ? `h-6 w-6` : `h-4 w-4`)}
        />
      )}
      <span id={titleId}>{props.title}</span>
    </div>
  );

  const hasOwnControls = !!(props.functions || props.filters || allowSearch);
  const hasTitleControls = hasOwnControls || !!sortMenu;
  const titleControls = (
    <>
      {/* Always here, so the menu's coming and going never remounts the controls after it.
          React sends the focus events of the menu's portal through it too. */}
      <span
        ref={sortRef}
        className="contents"
        onFocusCapture={() => {
          sortFocused.current = true;
        }}
        onBlurCapture={() => {
          sortFocused.current = false;
        }}
      >
        {sortMenu}
      </span>
      {props.filters}
      {props.functions}
      {/* `allowSearch !== false`, not `allowSearch`: the search box has
          always rendered here whenever `functions`/`filters` were set, and
          most callers rely on that without passing the flag. Gating on the
          flag alone (as the sibling ContentListGrid does) would silently
          remove search from every such list. This only lets a caller whose
          retriever ignores `search` — e.g. notifications, whose repository
          has no search param and no fulltext index — opt out of a control
          that would do nothing. */}
      {hasOwnControls && allowSearch !== false && <ContentTableSearch data={data} />}
    </>
  );

  return (
    <div data-help="list.table" className="flex w-full flex-col">
      {/* <div className="overflow-clip rounded-md border"> */}
      <div className={cn(`overflow-clip`, fullWidth ? `` : `rounded-md border`)}>
        {/* The title bar sits above the table at every width, so that crossing 768 px
            never remounts its controls: an open form or a typed search keeps its text.
            It wraps within the card, which clips, while the table scrolls sideways on its own. */}
        {props.title && (
          <div
            ref={barRef}
            data-testid="content-list-table-title-bar"
            className="bg-card text-primary flex flex-wrap items-center justify-end gap-2 border-b p-4 text-start font-bold md:rounded-t-lg md:text-xs md:whitespace-nowrap"
          >
            <div className="shrink-0 md:grow">{titleLabel}</div>
            {hasTitleControls && (
              <div className="max-md:ms-auto max-md:flex max-md:flex-wrap max-md:items-center max-md:justify-end max-md:gap-2 md:contents">
                {titleControls}
              </div>
            )}
          </div>
        )}
        {!props.title && sortMenu && <div className="flex justify-end p-2">{sortMenu}</div>}
        <Table
          aria-labelledby={props.title ? titleId : undefined}
          {...(rowsLayout && { "data-phone-layout": "rows", role: "table", className: "max-md:block" })}
        >
          <TableHeader className={cn("bg-muted font-semibold", rowsLayout && "max-md:hidden")}>
            {!props.hideHeader &&
              table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    const meta = header.column.columnDef.meta as ColumnMeta | undefined;
                    const label = headerLabel(header);
                    const sort = headerSort(header);
                    if (!sort) {
                      return (
                        <TableHead key={header.id} className={meta?.className}>
                          {label}
                        </TableHead>
                      );
                    }
                    return (
                      <TableHead
                        key={header.id}
                        className={meta?.className}
                        aria-sort={sort.direction ? ARIA_SORT[sort.direction] : "none"}
                      >
                        <SortableHeader
                          columnId={header.column.id}
                          label={label}
                          direction={sort.direction}
                          defaultDirection={sort.defaultDirection}
                          onToggle={sort.onToggle}
                        />
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
          </TableHeader>
          <TableBody
            ref={bodyRef}
            {...groupProps}
            className={cn("*:data-[row-opens]:cursor-pointer", groupProps.className)}
          >
            {loadFailed ? (
              // A failed load is said, not shown as an empty list: rows still held from an earlier load
              // would read as the answer to the request that failed.
              <TableRow {...fullRowProps}>
                <TableCell
                  colSpan={tableColumns.length}
                  role={fullCellRole}
                  className={cn("h-24 text-center", fullCellClass)}
                >
                  <ListLoadError />
                </TableCell>
              </TableRow>
            ) : data.ready !== false && !data.isLoaded && !rowModel?.rows?.length ? (
              // Nothing has answered yet: "no results" would be a claim about data still on its way.
              <TableRow {...fullRowProps}>
                <TableCell colSpan={tableColumns.length} role={fullCellRole} className={cn("h-24", fullCellClass)}>
                  <ListLoading />
                </TableCell>
              </TableRow>
            ) : rowModel && rowModel.rows?.length ? (
              groupedRows ? (
                groupedRows.map((group) => (
                  <React.Fragment key={group.groupKey}>
                    <TableRow {...fullRowProps}>
                      <TableCell
                        colSpan={tableColumns.length}
                        role={fullCellRole}
                        className={cn("bg-muted px-4 py-2", fullCellClass)}
                      >
                        <MicroLabel>{props.groupLabel?.(group.groupKey) ?? group.groupKey}</MicroLabel>
                      </TableCell>
                    </TableRow>
                    {group.rows.map(renderDataRow)}
                  </React.Fragment>
                ))
              ) : (
                rowModel.rows.map(renderDataRow)
              )
            ) : props.summaryRows?.some((summaryRow) => summaryRow.isDataRow) ? null : (
              <TableRow {...fullRowProps}>
                <TableCell
                  colSpan={tableColumns.length}
                  role={fullCellRole}
                  className={cn("h-24 text-center", fullCellClass)}
                >
                  {props.emptyState ??
                    (t.has("ui.empty_states.no_results") ? t("ui.empty_states.no_results") : "No results.")}
                </TableCell>
              </TableRow>
            )}
            {!loadFailed && rowModel?.rows?.length && props.summaryCells ? (
              <TableRow data-testid="content-list-table-summary-row" className="bg-muted/50">
                {table.getVisibleLeafColumns().map((column) => (
                  <TableCell key={column.id} className={(column.columnDef.meta as ColumnMeta | undefined)?.className}>
                    {props.summaryCells![column.id] ?? null}
                  </TableCell>
                ))}
              </TableRow>
            ) : null}
            {!loadFailed &&
              props.summaryRows?.map((summaryRow) => (
                <TableRow key={summaryRow.testId} data-testid={summaryRow.testId} className="bg-muted/50">
                  {table.getVisibleLeafColumns().map((column) => (
                    <TableCell key={column.id} className={(column.columnDef.meta as ColumnMeta | undefined)?.className}>
                      {summaryRow.cells[column.id] ?? null}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
          </TableBody>
          {showFooter && (
            <TableFooter {...groupProps}>
              <TableRow {...fullRowProps}>
                <TableCell
                  colSpan={tableColumns.length}
                  role={fullCellRole}
                  className={cn("bg-card py-4 text-end", fullCellClass)}
                >
                  <div className="flex items-center justify-end space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.preventDefault();
                        setPendingDirection("prev");
                        data.previous?.(true);
                      }}
                      disabled={!data.previous || pendingDirection !== null}
                    >
                      {pendingDirection === "prev" ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
                      )}
                    </Button>
                    {data.pageInfo && (
                      <span className="text-muted-foreground text-xs">
                        {`${data.pageInfo.startItem}-${data.pageInfo.endItem}${data.total ? ` of ${data.total}` : ""}`}
                      </span>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.preventDefault();
                        setPendingDirection("next");
                        data.next?.(true);
                      }}
                      disabled={!data.next || pendingDirection !== null}
                    >
                      {pendingDirection === "next" ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                      )}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            </TableFooter>
          )}
        </Table>
      </div>
    </div>
  );
});
