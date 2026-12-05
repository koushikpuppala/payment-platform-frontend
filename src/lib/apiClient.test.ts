import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { apiFetch, backendFetch } from './apiClient'

const respond = (body: unknown, ok = true) =>
	vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok, json: async () => body }))

beforeEach(() => vi.unstubAllGlobals())
afterEach(() => vi.unstubAllGlobals())

it('returns the body when the API answers well', async () => {
	respond({ message: 'ok', result: [1] })

	expect(await apiFetch('/api/v1/invoices')).toEqual({ message: 'ok', result: [1] })
})

it('turns an error response into an error ApiResponse', async () => {
	respond({ message: 'Invoice not found.', error: true }, false)

	expect(await apiFetch('/api/v1/invoices/x')).toEqual({
		message: 'Invoice not found.',
		error: true,
	})
})

it('does not throw when the API cannot be reached', async () => {
	vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ECONNREFUSED')))

	expect(await apiFetch('/api/v1/invoices')).toEqual({
		message: 'Could not reach the API. Is the backend running?',
		error: true,
	})
})

it('always asks the backend and sends JSON', async () => {
	respond({ message: 'ok' })
	await apiFetch('/x', { method: 'POST', body: '{}' })

	expect(fetch).toHaveBeenCalledWith(
		expect.stringContaining('/x'),
		expect.objectContaining({
			cache: 'no-store',
			method: 'POST',
			headers: expect.objectContaining({ 'content-type': 'application/json' }),
		}),
	)
})

it('backendFetch never lets Next cache the answer', async () => {
	respond({ message: 'ok' })
	await backendFetch(new Request('http://backend.test/api/v1/audit-logs'))

	expect(fetch).toHaveBeenCalledWith(expect.any(Request), { cache: 'no-store' })
})

it('backendFetch answers a network failure with a synthetic 503 carrying NETWORK_ERROR', async () => {
	vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ECONNREFUSED')))

	const response = await backendFetch(new Request('http://backend.test/api/v1/audit-logs'))

	expect(response.status).toBe(503)
	expect(await response.json()).toMatchObject({
		error: true,
		code: 'NETWORK_ERROR',
		statusCode: 503,
		endpoint: 'GET /api/v1/audit-logs',
	})
})

it('backendFetch adds the service key when one is configured', async () => {
	vi.resetModules()
	vi.stubEnv('BACKEND_API_KEY', 'service-key')
	respond({ message: 'ok' })

	const { backendFetch: keyed } = await import('./apiClient')

	await keyed(new Request('http://backend.test/x'))

	const sent = vi.mocked(fetch).mock.calls[0]?.[0] as Request

	expect(sent.headers.get('x-api-key')).toBe('service-key')
	vi.unstubAllEnvs()
})
