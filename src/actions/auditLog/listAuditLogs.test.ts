import { afterEach, expect, it, vi } from 'vitest'
import { listAuditLogs } from './listAuditLogs'

// `backendFetch` reads who is asking from the request in flight. These tests run outside one, with nobody signed in.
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

it('asks for the first page of 20, newest first, and returns the rows with their paging', async () => {
	stub(
		Response.json({
			message: 'Audit logs fetched successfully.',
			result: [{ id: 'a' }],
			count: 1,
			pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
		}),
	)

	const result = await listAuditLogs()

	expect(sentUrl().pathname).toBe('/api/v1/audit-logs')
	expect(Object.fromEntries(sentUrl().searchParams)).toEqual({
		page: '1',
		limit: '20',
		sort: '-createdAt',
	})
	expect(result).toMatchObject({
		ok: true,
		result: [{ id: 'a' }],
		pagination: { total: 1 },
		message: 'Audit logs fetched successfully.',
	})
})

it('sends the filters it is given, and encodes a + in an offset', async () => {
	stub(
		Response.json({
			message: 'ok',
			result: [],
			count: 0,
			pagination: { page: 1, limit: 5, total: 0, totalPages: 1 },
		}),
	)

	await listAuditLogs({ limit: 5, action: 'UPDATE', from: '2026-12-01T05:30:00+05:30' })

	expect(sentUrl().searchParams.get('limit')).toBe('5')
	expect(sentUrl().searchParams.get('action')).toBe('UPDATE')
	// URLSearchParams decodes %2B back to +. A raw + would have come back as a space.
	expect(sentUrl().searchParams.get('from')).toBe('2026-12-01T05:30:00+05:30')
})

it('returns NETWORK_ERROR instead of throwing when the backend is down', async () => {
	stub(new Error('ECONNREFUSED'))

	expect(await listAuditLogs()).toMatchObject({ ok: false, code: 'NETWORK_ERROR' })
})
