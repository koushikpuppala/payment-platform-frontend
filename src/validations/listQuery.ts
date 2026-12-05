import { DEFAULT_LIMIT, DEFAULT_PAGE, MAX_LIMIT, RESERVED_QUERY_KEYS } from 'constants/listQuery'
import type { ListQuery, ListQueryOptions, SearchParamsInput } from 'types/listQuery'

const DAY_MS = 24 * 60 * 60 * 1000

// A param can appear twice (`?page=1&page=2`). The first one counts.
const read = (params: SearchParamsInput, key: string): string | undefined => {
	if ('get' in params && typeof params.get === 'function') return params.get(key) ?? undefined

	const value = (params as Record<string, string | string[] | undefined>)[key]

	return Array.isArray(value) ? value[0] : value
}

const wholeNumber = (value: string | undefined): number | undefined =>
	value !== undefined && /^\d+$/.test(value) ? Number(value) : undefined

/** `2026-12-05` as a UTC time, or undefined when it is not a real calendar day (so not `2026-02-31`). */
const parseDay = (value: string | undefined): number | undefined => {
	const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})$/)

	if (!match) return undefined

	const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])]
	const time = Date.UTC(year, month - 1, day)
	const date = new Date(time)

	return date.getUTCFullYear() === year &&
		date.getUTCMonth() === month - 1 &&
		date.getUTCDate() === day
		? time
		: undefined
}

/**
 * The one place a list page turns the address bar into backend query values. The address bar is
 * untrusted: every key that is not `page`, `limit`, `sort`, `from`, `to` or a named filter is
 * dropped, `limit` is clamped to 100, `sort` must be in the allowlist (a leading `-` means
 * descending), and a date that is not a real day is dropped. `from` becomes the start of that day
 * in UTC and `to` the start of the next day, so `to` stays exclusive. When `from` is not before
 * `to` (compared as the two days written in the address bar) both are dropped.
 */
export const parseListQuery = (
	searchParams: SearchParamsInput,
	{ sortAllowlist, filterIds }: ListQueryOptions,
): ListQuery => {
	const query: ListQuery = { page: DEFAULT_PAGE, limit: DEFAULT_LIMIT }

	// Filters first, so a filter named like a reserved key can never overwrite it.
	for (const id of filterIds) {
		const value = read(searchParams, id)

		if (value && !(RESERVED_QUERY_KEYS as readonly string[]).includes(id)) query[id] = value
	}

	const page = wholeNumber(read(searchParams, 'page'))

	// A page past the safe integer range is not a page any list has, so it falls back to the default.
	if (page !== undefined && Number.isSafeInteger(page) && page >= 1) query.page = page

	const limit = wholeNumber(read(searchParams, 'limit'))

	if (limit !== undefined && limit >= 1) query.limit = Math.min(limit, MAX_LIMIT)

	const sort = read(searchParams, 'sort')

	if (sort && sortAllowlist.includes(sort.replace(/^-/, ''))) query.sort = sort

	const from = parseDay(read(searchParams, 'from'))
	const to = parseDay(read(searchParams, 'to'))

	if (from !== undefined && to !== undefined && from >= to) return query
	if (from !== undefined) query.from = new Date(from).toISOString()
	if (to !== undefined) query.to = new Date(to + DAY_MS).toISOString()

	return query
}
