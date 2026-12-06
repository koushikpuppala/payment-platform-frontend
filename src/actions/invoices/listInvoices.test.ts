// covers: spec 0006 child 0001 AC-1, AC-7
import { afterEach, expect, it, vi } from 'vitest'
import { listInvoices } from './listInvoices'

vi.mock('next/headers', () => ({
	cookies: async () => ({ get: () => undefined }),
	headers: async () => new Headers(),
}))

afterEach(() => vi.unstubAllGlobals())

const stub = (response: Response | Error) =>
	vi.stubGlobal(
		'fetch',
		response instanceof Error
			? vi.fn().mockRejectedValue(response)
			: vi.fn().mockResolvedValue(response),
	)

const sentUrl = () => {
	const request = vi.mocked(fetch).mock.calls[0]?.[0]

	if (!(request instanceof Request)) throw new Error('fetch was not called with a Request')

	return new URL(request.url)
}

it('asks for the first page of 20, newest issued first, and returns the rows with their paging', async () => {
	stub(
		Response.json({
			message: 'Invoices fetched successfully.',
			result: [{ id: 'a' }],
			count: 1,
			pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
		}),
	)

	const result = await listInvoices()

	expect(sentUrl().pathname).toBe('/api/v1/invoices')
	expect(Object.fromEntries(sentUrl().searchParams)).toEqual({
		page: '1',
		limit: '20',
		sort: '-issuedAt',
	})
	expect(result).toMatchObject({ ok: true, result: [{ id: 'a' }], pagination: { total: 1 } })
})

it('sends the sort, the status and the page it is given', async () => {
	stub(
		Response.json({
			message: 'ok',
			result: [],
			count: 0,
			pagination: { page: 2, limit: 10, total: 0, totalPages: 1 },
		}),
	)

	await listInvoices({ page: 2, limit: 10, sort: 'dueAt', status: 'PAID' })

	expect(Object.fromEntries(sentUrl().searchParams)).toEqual({
		page: '2',
		limit: '10',
		sort: 'dueAt',
		status: 'PAID',
	})
})

it('turns an unreachable backend into a failure and never throws', async () => {
	stub(new TypeError('fetch failed'))

	expect(await listInvoices()).toMatchObject({ ok: false, code: 'NETWORK_ERROR' })
})
