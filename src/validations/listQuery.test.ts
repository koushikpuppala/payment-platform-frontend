// covers: AC-14
import { describe, expect, it } from 'vitest'
import { parseListQuery } from './listQuery'

const OPTIONS = {
	sortAllowlist: ['createdAt', 'amount'],
	filterIds: ['status', 'gateway'],
} as const

describe('parseListQuery', () => {
	it('gives page 1 and limit 20 for an empty address', () => {
		expect(parseListQuery({}, OPTIONS)).toEqual({ page: 1, limit: 20 })
	})

	it('reads page, limit, sort and a filter from a list URL', () => {
		expect(
			parseListQuery({ page: '2', limit: '20', sort: '-createdAt', status: 'failed' }, OPTIONS),
		).toEqual({ page: 2, limit: 20, sort: '-createdAt', status: 'failed' })
	})

	it('reads a URLSearchParams too, as useSearchParams gives it', () => {
		expect(
			parseListQuery(new URLSearchParams('page=3&sort=amount&gateway=stripe'), OPTIONS),
		).toEqual({ page: 3, limit: 20, sort: 'amount', gateway: 'stripe' })
	})

	it('clamps limit to 100, and falls back to 20 for a limit it cannot use', () => {
		expect(parseListQuery({ limit: '500' }, OPTIONS).limit).toBe(100)
		expect(parseListQuery({ limit: '100' }, OPTIONS).limit).toBe(100)
		expect(parseListQuery({ limit: '1' }, OPTIONS).limit).toBe(1)
		expect(parseListQuery({ limit: '0' }, OPTIONS).limit).toBe(20)
		expect(parseListQuery({ limit: '-5' }, OPTIONS).limit).toBe(20)
		expect(parseListQuery({ limit: 'many' }, OPTIONS).limit).toBe(20)
		expect(parseListQuery({ limit: '2.5' }, OPTIONS).limit).toBe(20)
	})

	it('falls back to page 1 for a page below 1 or not a whole number', () => {
		for (const page of ['0', '-1', 'abc', '1.5', '', ' 2']) {
			expect(parseListQuery({ page }, OPTIONS).page, page).toBe(1)
		}
	})

	it('keeps a sort that is in the allowlist, with or without a minus, and drops any other', () => {
		expect(parseListQuery({ sort: 'amount' }, OPTIONS).sort).toBe('amount')
		expect(parseListQuery({ sort: '-amount' }, OPTIONS).sort).toBe('-amount')
		expect(parseListQuery({ sort: 'bogus' }, OPTIONS).sort).toBeUndefined()
		expect(parseListQuery({ sort: '-bogus' }, OPTIONS).sort).toBeUndefined()
		expect(parseListQuery({ sort: 'amount,createdAt' }, OPTIONS).sort).toBeUndefined()
		expect(parseListQuery({ sort: '--amount' }, OPTIONS).sort).toBeUndefined()
	})

	it('drops every key it was not told about', () => {
		const query = parseListQuery({ foo: '1', status: 'paid', admin: 'true' }, OPTIONS)

		expect(query).toEqual({ page: 1, limit: 20, status: 'paid' })
	})

	it('drops an empty filter', () => {
		expect(parseListQuery({ status: '', gateway: 'razorpay' }, OPTIONS)).toEqual({
			page: 1,
			limit: 20,
			gateway: 'razorpay',
		})
	})

	it('lets a filter never overwrite page, limit, sort, from or to', () => {
		const query = parseListQuery(
			{ page: '4', limit: '10' },
			{ sortAllowlist: [], filterIds: ['page', 'limit', 'sort', 'from', 'to'] },
		)

		expect(query).toEqual({ page: 4, limit: 10 })
	})

	it('takes the first value when a param appears twice', () => {
		expect(parseListQuery({ page: ['3', '9'], status: ['paid', 'failed'] }, OPTIONS)).toEqual({
			page: 3,
			limit: 20,
			status: 'paid',
		})
	})

	describe('dates', () => {
		it('turns from into the start of that day and to into the start of the next day, in UTC', () => {
			expect(parseListQuery({ from: '2026-12-01', to: '2026-12-05' }, OPTIONS)).toMatchObject({
				from: '2026-12-01T00:00:00.000Z',
				to: '2026-12-06T00:00:00.000Z',
			})
		})

		it('rolls to over a month end, a year end and a leap day', () => {
			expect(parseListQuery({ to: '2026-12-31' }, OPTIONS).to).toBe('2027-01-01T00:00:00.000Z')
			expect(parseListQuery({ to: '2028-02-28' }, OPTIONS).to).toBe('2028-02-29T00:00:00.000Z')
			expect(parseListQuery({ to: '2028-02-29' }, OPTIONS).to).toBe('2028-03-01T00:00:00.000Z')
		})

		it('keeps a lone from or a lone to', () => {
			expect(parseListQuery({ from: '2026-12-01' }, OPTIONS)).toMatchObject({
				from: '2026-12-01T00:00:00.000Z',
			})
			expect(parseListQuery({ from: '2026-12-01' }, OPTIONS).to).toBeUndefined()
			expect(parseListQuery({ to: '2026-12-01' }, OPTIONS).from).toBeUndefined()
		})

		it.each([
			'2026-13-01',
			'2026-02-31',
			'2026-00-10',
			'2026-1-1',
			'12/01/2026',
			'yesterday',
			'2026-12-01T10:00:00Z',
			'',
		])('drops the invalid date %j', value => {
			const query = parseListQuery({ from: value, to: value }, OPTIONS)

			expect(query.from).toBeUndefined()
			expect(query.to).toBeUndefined()
		})

		it('drops one invalid date and keeps the valid one', () => {
			const query = parseListQuery({ from: 'nope', to: '2026-12-05' }, OPTIONS)

			expect(query.from).toBeUndefined()
			expect(query.to).toBe('2026-12-06T00:00:00.000Z')
		})

		it('drops both dates when from is not before to', () => {
			for (const [from, to] of [
				['2026-12-05', '2026-12-05'],
				['2026-12-06', '2026-12-05'],
			]) {
				const query = parseListQuery({ from, to }, OPTIONS)

				expect(query.from, `${from} ${to}`).toBeUndefined()
				expect(query.to, `${from} ${to}`).toBeUndefined()
			}
		})
	})

	it('cleans the example of the spec: a limit over 100, an unknown key, a bad sort and one day twice', () => {
		const query = parseListQuery(
			{ limit: '500', foo: '1', sort: 'bogus', from: '2026-12-05', to: '2026-12-05' },
			OPTIONS,
		)

		expect(query).toEqual({ page: 1, limit: 100 })
	})
})

describe('parseListQuery with huge numbers', () => {
	it.each(['99999999999999999999', '9007199254740992', '1e3'])(
		'falls back to page 1 for page=%s',
		page => {
			expect(parseListQuery({ page }, OPTIONS).page).toBe(1)
		},
	)

	it('still accepts the largest safe page number', () => {
		expect(parseListQuery({ page: '9007199254740991' }, OPTIONS).page).toBe(9007199254740991)
	})

	it('clamps a limit past the safe range to 100, not to the default', () => {
		expect(parseListQuery({ limit: '99999999999999999999' }, OPTIONS).limit).toBe(100)
	})
})
