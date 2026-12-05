'use client'

import { type RowData, type SortingState, useTable } from '@tanstack/react-table'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useOptimistic, useTransition } from 'react'
import type { DataTableColumn, DataTableProps, ListUrlState } from 'types/dataTable'
import { parseListQuery } from 'validations/listQuery'
import { features } from './features'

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

	// `useSearchParams` keeps the old address until a navigation has landed, and on a real list that
	// is a round trip to the backend. The address the person has asked for lives in an optimistic
	// value, which holds until the navigation lands and then gives way to the real one. Every change
	// starts from it, so a second quick change adds to the first instead of replacing it, and the
	// inputs keep showing what was chosen.
	const [search, setOptimisticSearch] = useOptimistic(searchParams.toString())
	const params = new URLSearchParams(search)

	// A column is sortable when its id is in the backend allowlist. The page says so with `enableSorting`.
	const sortAllowlist = columns
		.filter(column => column.enableSorting !== false)
		.map(column => columnId(column))
		.filter(Boolean)
	const filterIds = filters.map(filter => filter.id)
	const query = parseListQuery(params, { sortAllowlist, filterIds })

	const filterValues = Object.fromEntries(
		filterIds.map(id => [id, typeof query[id] === 'string' ? String(query[id]) : '']),
	)
	// Show only the dates `parseListQuery` kept, so the inputs and the backend call always agree: a
	// range it drops (from not before to, or a day that does not exist) shows as empty inputs.
	const from = query.from ? (params.get('from') ?? '') : ''
	const to = query.to ? (params.get('to') ?? '') : ''

	const hrefOf = (params: URLSearchParams) => {
		const text = params.toString()

		return text ? `${pathname}?${text}` : pathname
	}

	const write = (patch: Record<string, string | undefined>, resetPage: boolean) => {
		const next = new URLSearchParams(search)

		for (const [key, value] of Object.entries(patch)) {
			if (value) next.set(key, value)
			else next.delete(key)
		}

		if (resetPage) next.delete('page')

		const nextSearch = next.toString()

		if (nextSearch === search) return

		startTransition(() => {
			setOptimisticSearch(nextSearch)
			router.replace(hrefOf(next), { scroll: false })
		})
	}

	const hrefForPage = (page: number) => {
		const next = new URLSearchParams(search)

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
