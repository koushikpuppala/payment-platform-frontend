import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { apiFetch, backendFetch } from './apiClient'
import { rawBackendFetch } from './rawBackendFetch'

// What `next/headers` returns for the request in flight. Each test sets it.
const incoming = vi.hoisted(() => ({
	cookies: {} as Record<string, string>,
	headers: new Headers(),
	reads: 0,
}))

vi.mock('next/headers', () => ({
	cookies: async () => {
		incoming.reads++

		return {
			get: (name: string) =>
				name in incoming.cookies ? { value: incoming.cookies[name] } : undefined,
		}
	},
	headers: async () => incoming.headers,
}))

const respond = (body: unknown, ok = true) =>
	vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok, json: async () => body }))

beforeEach(() => {
	vi.unstubAllGlobals()
	incoming.cookies = {}
	incoming.headers = new Headers()
	incoming.reads = 0
})
afterEach(() => {
	vi.unstubAllGlobals()
	vi.unstubAllEnvs()
})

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

// covers: spec 0005 AC-18 (the older untyped helper gives up after 5 seconds too)
it('apiFetch gives up after 5 seconds and answers the unreachable message instead of hanging', async () => {
	const timeout = vi
		.spyOn(AbortSignal, 'timeout')
		.mockReturnValue(AbortSignal.abort(new DOMException('timed out', 'TimeoutError')))

	vi.stubGlobal(
		'fetch',
		vi.fn(
			(_url: string, init: RequestInit) =>
				new Promise((_resolve, reject) =>
					init.signal?.aborted
						? reject(init.signal.reason)
						: init.signal?.addEventListener('abort', () => reject(init.signal?.reason)),
				),
		),
	)

	expect(await apiFetch('/api/health/ready')).toEqual({
		message: 'Could not reach the API. Is the backend running?',
		error: true,
	})
	expect(timeout).toHaveBeenCalledWith(5_000)
	timeout.mockRestore()
})

it('apiFetch also stops when the caller aborts first', async () => {
	vi.stubGlobal(
		'fetch',
		vi.fn(
			(_url: string, init: RequestInit) =>
				new Promise((_resolve, reject) =>
					init.signal?.aborted
						? reject(init.signal.reason)
						: init.signal?.addEventListener('abort', () => reject(init.signal?.reason)),
				),
		),
	)

	const caller = new AbortController()
	const pending = apiFetch('/x', { signal: caller.signal })

	caller.abort()

	expect(await pending).toMatchObject({ error: true })
})

it('backendFetch never lets Next cache the answer', async () => {
	respond({ message: 'ok' })
	await backendFetch(new Request('http://backend.test/api/v1/audit-logs'))

	expect(fetch).toHaveBeenCalledWith(
		expect.any(Request),
		expect.objectContaining({ cache: 'no-store' }),
	)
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

// covers: spec 0005 AC-14, AC-21
const sentHeaders = () => {
	const request = vi.mocked(fetch).mock.calls[0]?.[0]

	if (!(request instanceof Request)) throw new Error('fetch was not called with a Request')

	return request.headers
}

it('backendFetch sends the access cookie as a bearer', async () => {
	respond({ message: 'ok' })
	incoming.cookies = { pp_access: 'the-access-token' }

	await backendFetch(new Request('http://backend.test/api/v1/auth/me'))

	expect(sentHeaders().get('authorization')).toBe('Bearer the-access-token')
})

it('backendFetch sends no bearer when nobody is signed in', async () => {
	respond({ message: 'ok' })

	await backendFetch(new Request('http://backend.test/api/v1/auth/me'))

	expect(sentHeaders().has('authorization')).toBe(false)
})

it('backendFetch forwards the rightmost address, the user agent and a fresh request id', async () => {
	vi.stubEnv('TRUSTED_PROXY_HOPS', '1')
	respond({ message: 'ok' })
	incoming.headers = new Headers({
		'x-forwarded-for': '203.0.113.50, 198.51.100.7',
		'user-agent': 'Browser/9.0',
	})

	await backendFetch(new Request('http://backend.test/api/v1/auth/me'))

	const headers = sentHeaders()

	expect(headers.get('x-forwarded-for')).toBe('198.51.100.7')
	expect(headers.get('x-client-user-agent')).toBe('Browser/9.0')
	expect(headers.get('x-request-id')).toMatch(/^[A-Za-z0-9_-]{8,64}$/)
})

it('rawBackendFetch reads nothing from the request in flight and adds no bearer', async () => {
	respond({ message: 'ok' })
	incoming.cookies = { pp_access: 'the-access-token' }

	await rawBackendFetch(new Request('http://backend.test/api/v1/auth/refresh'), {
		'x-request-id': 'req_ABCDEFGH',
	})

	expect(incoming.reads).toBe(0)
	expect(sentHeaders().has('authorization')).toBe(false)
	expect(sentHeaders().get('x-request-id')).toBe('req_ABCDEFGH')
})
