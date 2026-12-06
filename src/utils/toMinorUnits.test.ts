// covers: spec 0008 G-AC-1 (the refund amount is typed in rupees and sent in paise, with no float)
import { expect, it } from 'vitest'
import { toMinorUnits } from './toMinorUnits'

it.each([
	['800', 80_000],
	['800.5', 80_050],
	['800.50', 80_050],
	['0.05', 5],
	[' 12 ', 1_200],
	['19.99', 1_999],
])('turns %s into %s minor units', (text, minor) => {
	expect(toMinorUnits(text)).toBe(minor)
})

it.each(['', '0', '0.00', '-5', '1.234', '1e3', 'abc', '1,000', '9999999999999'])(
	'refuses %s',
	text => {
		expect(toMinorUnits(text)).toBeNull()
	},
)
