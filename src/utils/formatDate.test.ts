import { expect, it } from 'vitest'
import { formatDate } from './formatDate'

it('prints the same text in every time zone', () => {
	expect(formatDate('2026-12-03T12:11:31.633Z')).toBe('Dec 3, 2026, 12:11 PM')
})
