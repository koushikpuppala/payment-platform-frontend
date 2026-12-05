// covers: AC-4
import { expect, it } from 'vitest'
import { CURRENCY_LOCALES, MINOR_UNITS_PER_MAJOR } from './money'

it('groups rupees the Indian way and dollars the US way', () => {
	expect(CURRENCY_LOCALES).toEqual({ INR: 'en-IN', USD: 'en-US' })
})

it('counts one hundred minor units to a major unit for both currencies', () => {
	expect(MINOR_UNITS_PER_MAJOR).toBe(100)
})
