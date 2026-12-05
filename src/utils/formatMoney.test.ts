// covers: AC-4
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { formatMoney } from './formatMoney'

describe('formatMoney', () => {
	it.each([
		[{ amount: 12345600, currency: 'INR' }, '₹1,23,456.00'],
		[{ amount: 123456, currency: 'USD' }, '$1,234.56'],
		[{ amount: 0, currency: 'INR' }, '₹0.00'],
		[{ amount: -1000, currency: 'INR' }, '-₹10.00'],
	] as const)('shows %j as %s', (money, expected) => {
		expect(formatMoney(money)).toBe(expected)
	})

	it('groups INR the Indian way and USD the US way', () => {
		expect(formatMoney({ amount: 1234567890, currency: 'INR' })).toBe('₹1,23,45,678.90')
		expect(formatMoney({ amount: 1234567890, currency: 'USD' })).toBe('$12,345,678.90')
	})

	it('keeps two decimals and pads single digit minor units', () => {
		expect(formatMoney({ amount: 5, currency: 'INR' })).toBe('₹0.05')
		expect(formatMoney({ amount: 100, currency: 'USD' })).toBe('$1.00')
		expect(formatMoney({ amount: -5, currency: 'USD' })).toBe('-$0.05')
	})

	it('stays exact for the largest amount a number can hold, where a float would round', () => {
		// 9007199254740991 minor units = 90071992547409.91. A float division would show .92 or .90.
		expect(formatMoney({ amount: Number.MAX_SAFE_INTEGER, currency: 'USD' })).toBe(
			'$90,071,992,547,409.91',
		)
		expect(formatMoney({ amount: -Number.MAX_SAFE_INTEGER, currency: 'USD' })).toBe(
			'-$90,071,992,547,409.91',
		)
	})

	it.each([1.5, Number.NaN, Number.POSITIVE_INFINITY, 2 ** 60])(
		'refuses %s, which is not a whole number of minor units',
		amount => {
			expect(() => formatMoney({ amount, currency: 'INR' })).toThrow(RangeError)
		},
	)
})

describe('money is never formatted with a float', () => {
	const files = (dir: string): string[] =>
		readdirSync(dir).flatMap(name => {
			const path = join(dir, name)

			return statSync(path).isDirectory() ? files(path) : [path]
		})

	it('uses no toFixed and no parseFloat in the app source', () => {
		const offenders = files(join(process.cwd(), 'src'))
			.filter(path => /\.tsx?$/.test(path) && !/\.test\.|openapi\.generated/.test(path))
			.filter(path => /\.toFixed\(|parseFloat\(/.test(readFileSync(path, 'utf8')))

		expect(offenders).toEqual([])
	})
})
