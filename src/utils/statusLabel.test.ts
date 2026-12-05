// covers: AC-7
import { expect, it } from 'vitest'
import { statusLabel } from './statusLabel'

it.each([
	['paid', 'Paid'],
	['PENDING', 'Pending'],
	['in_progress', 'In progress'],
	['  failed ', 'Failed'],
	['', ''],
])('turns %j into %j', (input, expected) => {
	expect(statusLabel(input)).toBe(expected)
})
