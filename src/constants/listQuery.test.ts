// covers: AC-14
import { expect, it } from 'vitest'
import { DEFAULT_LIMIT, DEFAULT_PAGE, MAX_LIMIT, RESERVED_QUERY_KEYS } from './listQuery'

it('starts on page 1 with 20 rows, and never more than 100', () => {
	expect([DEFAULT_PAGE, DEFAULT_LIMIT, MAX_LIMIT]).toEqual([1, 20, 100])
	expect(DEFAULT_LIMIT).toBeLessThanOrEqual(MAX_LIMIT)
})

it('reserves the five names the backend list routes use', () => {
	expect([...RESERVED_QUERY_KEYS]).toEqual(['page', 'limit', 'sort', 'from', 'to'])
})
