// covers: AC-5, AC-10
import { describe, expect, it } from 'vitest'
import { columnLabel } from './columnLabel'

describe('columnLabel', () => {
	it('uses the header when it is plain text', () => {
		expect(columnLabel({ id: 'customer', columnDef: { header: 'Customer' } })).toBe('Customer')
	})

	it('uses the id when the header is a function, never the code of the function', () => {
		const label = columnLabel({ id: 'customer', columnDef: { header: () => 'Customer' } })

		expect(label).toBe('customer')
		expect(label).not.toMatch(/=>|function/)
	})

	it.each([undefined, '', '   ', null, 5, {}])('uses the id when the header is %j', header => {
		expect(columnLabel({ id: 'amount', columnDef: { header } })).toBe('amount')
	})
})
