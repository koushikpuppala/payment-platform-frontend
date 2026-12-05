'use client'

import { type RowData, type SortingState, useTable } from '@tanstack/react-table'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useTransition } from 'react'
import type { DataTableColumn, DataTableProps, ListUrlState } from 'types/dataTable'
import { parseListQuery } from 'validations/listQuery'
import { features } from './features'

const DAY = /^\d{4}-\d{2}-\d{2}$/

const columnId = <TData extends RowData>(column: DataTableColumn<TData>): string =>
	column.id ?? ('accessorKey' in column ? String(column.accessorKey) : '')

/**
 * The table's sorting, filters, dates and page, read from the address bar through
 * `parseListQuery` (so the browser address and the backend call agree), and written back only
 * when the person acts, never on mount. A write is `router.replace` inside a transition, so
 * `isPending` says the new rows are on their way.
 */
export const useListUrlState = <TData extends RowData>({
	columns,
	data,
	filters = [],
	totalCount,
}: DataTableProps<TData>): ListUrlState<TData> => {
	const pathname = usePathname()
	const router = useRouter()
	const searchParams = useSearchParams()
	const [isPending, startTransition] = useTransition()

	// A column is sortable when its id is in the backend allowlist. The page says so with `enableSorting`.
	const sortAllowlist = columns
		.filter(column => column.enableSorting !== false)
		.map(column => columnId(column))
		.filter(Boolean)
	const filterIds = filters.map(filter => filter.id)
	const query = parseListQuery(searchParams, { sortAllowlist, filterIds })

	const filterValues = Object.fromEntries(
		filterIds.map(id => [id, typeof query[id] === 'string' ? String(query[id]) : '']),
	)
	const rawFrom = searchParams.get('from') ?? ''
	const rawTo = searchParams.get('to') ?? ''
	const from = DAY.test(rawFrom) ? rawFrom : ''
	const to = DAY.test(rawTo) ? rawTo : ''

	const hrefOf = (params: URLSearchParams) => {
		const text = params.toString()

		return text ? `${pathname}?${text}` : pathname
	}
	const currentHref = hrefOf(new URLSearchParams(searchParams.toString()))

	const write = (patch: Record<string, string | undefined>, resetPage: boolean) => {
		const next = new URLSearchParams(searchParams.toString())

		for (const [key, value] of Object.entries(patch)) {
			if (value) next.set(key, value)
			else next.delete(key)
		}

		if (resetPage) next.delete('page')

		const href = hrefOf(next)

		if (href !== currentHref) startTransition(() => router.replace(href, { scroll: false }))
	}

	const hrefForPage = (page: number) => {
		const next = new URLSearchParams(searchParams.toString())

		if (page > 1) next.set('page', String(page))
		else next.delete('page')

		return hrefOf(next)
	}

	const sorting: SortingState = query.sort
		? [{ id: query.sort.replace(/^-/, ''), desc: query.sort.startsWith('-') }]
		: []

	const table = useTable({
		features,
		columns: columns.length ? columns : [{ accessorKey: '__empty', header: '' }],
		data,
		manualSorting: true,
		manualPagination: true,
		enableMultiSort: false,
		sortDescFirst: false,
		rowCount: totalCount,
		state: { sorting, pagination: { pageIndex: query.page - 1, pageSize: query.limit } },
		onSortingChange: updater => {
			const first = (typeof updater === 'function' ? updater(sorting) : updater)[0]

			write({ sort: first ? `${first.desc ? '-' : ''}${first.id}` : undefined }, true)
		},
	})

	return {
		table,
		page: query.page,
		limit: query.limit,
		from,
		to,
		filterValues,
		isPending,
		hrefForPage,
		setPage: page => write({ page: page > 1 ? String(page) : undefined }, false),
		setFilter: (id, value) => write({ [id]: value || undefined }, true),
		setDates: (nextFrom, nextTo) =>
			write({ from: nextFrom || undefined, to: nextTo || undefined }, true),
		clear: () =>
			write(
				Object.fromEntries(
					['sort', 'from', 'to', 'page', ...filterIds].map(key => [key, undefined]),
				),
				true,
			),
		hasActiveFilters:
			Boolean(query.sort || from || to) || Object.values(filterValues).some(value => value !== ''),
	}
}
