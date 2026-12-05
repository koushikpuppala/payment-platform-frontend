// covers: AC-10
import { expect, it } from 'vitest'
import { shiftDay } from './shiftDay'

it.each([
	['2026-12-05', 1, '2026-12-06'],
	['2026-12-05', -1, '2026-12-04'],
	['2026-12-31', 1, '2027-01-01'],
	['2027-01-01', -1, '2026-12-31'],
	['2028-02-28', 1, '2028-02-29'],
	['2026-03-01', -1, '2026-02-28'],
	['2026-12-05', 0, '2026-12-05'],
])('moves %s by %i day to %s, in UTC with no time zone effect', (day, by, expected) => {
	expect(shiftDay(day, by)).toBe(expected)
})
