import { afterEach, expect, it, vi } from 'vitest'
import { call } from './apiCall'
import { api } from './apiClient'

// `backendFetch` reads who is asking from the request in flight. These tests run outside one, with nobody signed in.
vi.mock('next/headers', () => ({
	cookies: async () => ({ get: () => undefined }),
	headers: async () => new Headers(),
}))

afterEach(() => vi.unstubAllGlobals())

const answer = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
	vi.stubGlobal(
		'fetch',
		vi.fn().mockResolvedValue(
			new Response(typeof body === 'string' ? body : JSON.stringify(body), {
				status,
				headers: { 'content-type': 'application/json', ...headers },
			}),
		),
	)

const errorBody = (code: string, message: string, extra: Record<string, unknown> = {}) => ({
	message,
	error: true,
	code,
	statusCode: 0,
	timestamp: '2026-12-05T10:00:00.000Z',
	endpoint: 'GET /api/v1/audit-logs',
	requestId: 'req-1',
	...extra,
})

const list = () => call(api.GET('/api/v1/audit-logs'))

it('returns the result, the pagination and the message of a success', async () => {
	const row = { id: 'a', action: 'CREATE', entity: 'note', entityId: '1' }

	answer({
		message: 'Audit logs fetched successfully.',
		result: [row],
		count: 1,
		pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
	})

	expect(await list()).toEqual({
		ok: true,
		result: [row],
		pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
		message: 'Audit logs fetched successfully.',
	})
})

it('returns an empty page as a success with no rows', async () => {
	answer({
		message: 'ok',
		result: [],
		count: 0,
		pagination: { page: 9, limit: 20, total: 0, totalPages: 1 },
	})

	expect(await list()).toMatchObject({ ok: true, result: [], pagination: { page: 9 } })
})

it('returns VALIDATION_FAILED with its field list and the request id (400)', async () => {
	const errors = [{ field: 'limit', message: 'limit must not be greater than 100' }]

	answer(errorBody('VALIDATION_FAILED', errors[0]?.message ?? '', { errors, statusCode: 400 }), 400)

	expect(await list()).toEqual({
		ok: false,
		code: 'VALIDATION_FAILED',
		errors,
		message: 'limit must not be greater than 100',
		requestId: 'req-1',
	})
})

it('keeps two different 409 codes apart', async () => {
	answer(errorBody('IDEMPOTENCY_KEY_IN_FLIGHT', 'Still processing.', { statusCode: 409 }), 409)
	expect(await list()).toMatchObject({ ok: false, code: 'IDEMPOTENCY_KEY_IN_FLIGHT' })

	answer(errorBody('CONFLICT', 'State conflict.', { statusCode: 409 }), 409)
	expect(await list()).toMatchObject({ ok: false, code: 'CONFLICT' })
})

it('returns a 422 with its own code', async () => {
	answer(errorBody('IDEMPOTENCY_KEY_REUSED', 'Different body.', { statusCode: 422 }), 422)

	expect(await list()).toMatchObject({ ok: false, code: 'IDEMPOTENCY_KEY_REUSED' })
})

it('takes the request id from the response header when the body has none', async () => {
	answer({ ...errorBody('NOT_FOUND', 'Gone.', { statusCode: 404 }), requestId: undefined }, 404, {
		'x-request-id': 'from-header',
	})

	expect(await list()).toMatchObject({ ok: false, code: 'NOT_FOUND', requestId: 'from-header' })
})

it('turns a network failure into NETWORK_ERROR and never throws', async () => {
	vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ECONNREFUSED')))

	expect(await list()).toMatchObject({
		ok: false,
		code: 'NETWORK_ERROR',
		message: 'Could not reach the API. Is the backend running?',
	})
})

it('treats an answer that is not the standard error body as unreadable', async () => {
	answer('<html>Bad gateway</html>', 502, { 'content-type': 'text/html' })

	expect(await list()).toMatchObject({ ok: false, code: 'NETWORK_ERROR' })
})

it('does not throw when a 200 body is not valid JSON', async () => {
	answer('{ not json', 200)

	expect(await list()).toMatchObject({ ok: false, code: 'NETWORK_ERROR' })
})
