import { expect, it } from 'vitest'
import { formatDay } from './formatDay'

it('prints the UTC calendar day, whatever the time of day', () => {
	expect(formatDay('2026-11-30T09:00:00.000Z')).toBe('Nov 30, 2026')
	expect(formatDay('2026-11-30T23:59:59.000Z')).toBe('Nov 30, 2026')
	expect(formatDay('2026-12-01T00:00:00.000Z')).toBe('Dec 1, 2026')
})
