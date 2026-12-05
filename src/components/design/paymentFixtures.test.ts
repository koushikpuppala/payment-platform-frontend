// covers: AC-10, AC-14
import { describe, expect, it } from 'vitest'
import { parseListQuery } from 'validations/listQuery'
import { DEMO_FILTER_IDS, DEMO_PAYMENTS, DEMO_SORTABLE, listDemoPayments } from './paymentFixtures'

const list = (params: Record<string, string>) =>
	listDemoPayments(
		parseListQuery(params, { sortAllowlist: DEMO_SORTABLE, filterIds: DEMO_FILTER_IDS }),
	)

describe('the gallery payments', () => {
	it('are 47 made up payments with unique references, newest first', () => {
		expect(DEMO_PAYMENTS).toHaveLength(47)
		expect(new Set(DEMO_PAYMENTS.map(payment => payment.reference)).size).toBe(47)
		expect(DEMO_PAYMENTS[0]?.createdAt > (DEMO_PAYMENTS[1]?.createdAt ?? '')).toBe(true)
	})

	it('hold whole minor units in INR and USD only', () => {
		for (const { amount } of DEMO_PAYMENTS) {
			expect(Number.isInteger(amount.amount)).toBe(true)
			expect(['INR', 'USD']).toContain(amount.currency)
		}
	})

	it('answer a list query like the backend: first page of 20, with the total', () => {
		const { rows, total } = list({})

		expect(rows).toHaveLength(20)
		expect(total).toBe(47)
	})

	it('give the short last page', () => {
		expect(list({ page: '3' }).rows).toHaveLength(7)
		expect(list({ page: '4' }).rows).toHaveLength(0)
	})

	it('filter by status', () => {
		const { rows, total } = list({ status: 'failed' })

		expect(total).toBe(rows.length)
		expect(rows.every(row => row.status === 'failed')).toBe(true)
	})

	it('sort ascending and descending, by text and by amount', () => {
		const names = list({ sort: 'customer', limit: '100' }).rows.map(row => row.customer)
		const amounts = list({ sort: '-amount', limit: '100' }).rows.map(row => row.amount.amount)

		expect(names).toEqual([...names].sort())
		expect(amounts).toEqual([...amounts].sort((a, b) => b - a))
	})

	it('ignore a sort that is not allowed', () => {
		expect(list({ sort: 'status' }).rows[0]).toEqual(DEMO_PAYMENTS[0])
	})

	it('keep the first day of a date range and leave the end exclusive', () => {
		const day = DEMO_PAYMENTS[0]?.createdAt.slice(0, 10) as string
		const earlier = DEMO_PAYMENTS[10]?.createdAt.slice(0, 10) as string
		const { rows } = list({ from: earlier, to: day, limit: '100' })

		expect(rows.length).toBeGreaterThan(0)
		expect(rows.every(row => row.createdAt >= `${earlier}T00:00:00.000Z`)).toBe(true)
		// `to` is the start of the day after the one chosen, so the whole chosen day is in.
		expect(rows.every(row => row.createdAt < nextDay(day))).toBe(true)
		expect(rows.some(row => row.createdAt.startsWith(day))).toBe(true)
	})
})

const nextDay = (day: string) =>
	new Date(Date.parse(`${day}T00:00:00.000Z`) + 86400000).toISOString()
