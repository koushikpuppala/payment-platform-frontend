/** What a Next.js page gets as `searchParams`, or what `useSearchParams()` gives a client component. */
export type SearchParamsInput =
	| Record<string, string | string[] | undefined>
	| Pick<URLSearchParams, 'get'>

export type ListQueryOptions = {
	/** The sort fields the backend accepts for this list. A leading `-` is allowed on top of these. */
	sortAllowlist: readonly string[]
	/** The filter names the backend accepts for this list. */
	filterIds: readonly string[]
}

/** The values to send to the backend list route. Nothing else ever gets through. */
export type ListQuery = {
	page: number
	limit: number
	sort?: string
	/** ISO 8601, start of the day in UTC. */
	from?: string
	/** ISO 8601, start of the day after the chosen one in UTC, so it is exclusive. */
	to?: string
} & Record<string, string | number | undefined>
