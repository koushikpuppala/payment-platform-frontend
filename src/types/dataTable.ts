import type {
	ColumnDef,
	ReactTable,
	RowData,
	TableState as TanStackTableState,
} from '@tanstack/react-table'
import type { ReactNode } from 'react'
import type { features } from 'components/ui/dataTable/features'

/** The table features every data table turns on: sorting and paging, both done by the backend. */
export type AppFeatures = typeof features

export type TableInstance<TData extends RowData> = ReactTable<
	AppFeatures,
	TData,
	TanStackTableState<AppFeatures>
>

export type DataTableColumn<TData extends RowData> = ColumnDef<AppFeatures, TData>

/** The parts of a column the label helper reads. */
export type LabelledColumn = {
	id: string
	columnDef: { header?: unknown }
}

/** Set as a column's `meta` to line its heading and cells up. */
export type ColumnAlignMeta = {
	align?: 'right' | 'center'
}

export type TableFilterOption = {
	label: string
	/** The first option usually has the value `''`, which means no filter. */
	value: string
}

/** A filter above the table. Its `id` is the name of the query parameter, which the backend accepts. */
export type TableFilter = {
	id: string
	label: string
	options: TableFilterOption[]
}

export type DataTableProps<TData extends RowData> = {
	/**
	 * Columns with cell functions. A server page cannot pass these across, so each list defines
	 * them in a small `'use client'` wrapper that gets plain rows from the server page.
	 * A column is sortable only when its id is in the backend sort allowlist: set
	 * `enableSorting: false` on every other one.
	 */
	columns: DataTableColumn<TData>[]
	/** The rows of the current page, as the backend sent them. */
	data: TData[]
	/** The number of rows on all pages, from the backend (`pagination.total`). */
	totalCount: number
	filters?: TableFilter[]
	/** Buttons beside the filters, such as an export. */
	toolbarActions?: ReactNode
	/** Set while the rows are being fetched. The table is also loading while its own address change is pending. */
	loading?: boolean
	disableDateRange?: boolean
	/** Names the table for screen readers. */
	label?: string
}

/** What `useListUrlState` hands to the toolbar, the grid and the pager. All of it comes from the address bar. */
export type ListUrlState<TData extends RowData> = {
	table: TableInstance<TData>
	/** From 1. */
	page: number
	limit: number
	/** The raw `YYYY-MM-DD` values of the address bar, or `''`. */
	from: string
	to: string
	filterValues: Record<string, string>
	/** True while an address change started by this table is still pending. */
	isPending: boolean
	/** The address of a page, other parameters kept. */
	hrefForPage: (page: number) => string
	setPage: (page: number) => void
	setFilter: (id: string, value: string) => void
	setDates: (from: string, to: string) => void
	/** Removes sort, filters, dates and page. Other parameters stay. */
	clear: () => void
	hasActiveFilters: boolean
}

export type FilterSelectProps = {
	filter: TableFilter
	value: string
	onChange: (value: string) => void
}

export type ClearFilterButtonProps = {
	label: string
	onClick: () => void
}

export type DateRangeProps = {
	from: string
	to: string
	onChange: (from: string, to: string) => void
}

export type FilterControlsProps<TData extends RowData> = {
	state: ListUrlState<TData>
	options: Pick<DataTableProps<TData>, 'filters' | 'disableDateRange'>
}

export type DataGridProps<TData extends RowData> = {
	table: TableInstance<TData>
	loading: boolean
	placeholders: number
	label?: string
}

export type RecordCardsProps<TData extends RowData> = {
	table: TableInstance<TData>
	loading: boolean
	placeholders: number
	label?: string
}

export type PastTheEndProps = {
	totalPages: number
	firstPageHref: string
}

export type TableCountProps = {
	page: number
	limit: number
	totalCount: number
}
