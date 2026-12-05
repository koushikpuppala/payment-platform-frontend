export const DEFAULT_PAGE = 1
export const DEFAULT_LIMIT = 20
export const MAX_LIMIT = 100

/** The keys the parser owns. A filter can never use one of these names. */
export const RESERVED_QUERY_KEYS = ['page', 'limit', 'sort', 'from', 'to'] as const
