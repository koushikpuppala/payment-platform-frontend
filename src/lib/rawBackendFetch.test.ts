// covers: spec 0005 AC-14, AC-18, AC-21 (the server adds the service key, the browser cannot choose it)
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const load = async (key: string) => {
	vi.resetModules()
	vi.stubEnv('BACKEND_API_KEY', key)

	return (await import('./rawBackendFetch')).rawBackendFetch
}

const answer = () =>
	vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ message: 'ok' })))
const sent = () => vi.mocked(fetch).mock.calls[0]?.[0] as Request
const options = () => vi.mocked(fetch).mock.calls[0]?.[1]

beforeEach(answer)
afterEach(() => {
	vi.unstubAllGlobals()
	vi.unstubAllEnvs()
})

describe('rawBackendFetch', () => {
	it('adds the service key when one is set', async () => {
		const rawBackendFetch = await load('service-key')

		await rawBackendFetch(new Request('http://backend.test/api/v1/auth/refresh'))

		expect(sent().headers.get('x-api-key')).toBe('service-key')
	})

	it('adds no key header when none is set (local development)', async () => {
		const rawBackendFetch = await load('')

		await rawBackendFetch(new Request('http://backend.test/api/v1/auth/refresh'))

		expect(sent().headers.has('x-api-key')).toBe(false)
	})

	it('wins over an x-api-key a caller put on the request or in the extra headers', async () => {
		const rawBackendFetch = await load('service-key')

		await rawBackendFetch(
			new Request('http://backend.test/x', { headers: { 'x-api-key': 'from-the-request' } }),
			{ 'x-api-key': 'from-the-extras' },
		)

		expect(sent().headers.get('x-api-key')).toBe('service-key')
	})

	it('adds the extra headers over the request headers, in any letter case', async () => {
		const rawBackendFetch = await load('service-key')

		await rawBackendFetch(
			new Request('http://backend.test/x', {
				headers: { 'X-Request-Id': 'old', 'content-type': 'application/json' },
			}),
			{ 'x-request-id': 'req_ABCDEFGH', authorization: 'Bearer abc' },
		)

		expect(sent().headers.get('x-request-id')).toBe('req_ABCDEFGH')
		expect(sent().headers.get('authorization')).toBe('Bearer abc')
		expect(sent().headers.get('content-type')).toBe('application/json')
	})

	it('keeps the method, the address and the body of the request', async () => {
		const rawBackendFetch = await load('service-key')

		await rawBackendFetch(
			new Request('http://backend.test/api/v1/auth/logout?x=1', {
				method: 'POST',
				body: JSON.stringify({ refreshToken: 'r' }),
				headers: { 'content-type': 'application/json' },
			}),
		)

		expect(sent().method).toBe('POST')
		expect(sent().url).toBe('http://backend.test/api/v1/auth/logout?x=1')
		expect(await sent().json()).toEqual({ refreshToken: 'r' })
	})

	it('never lets Next cache the answer', async () => {
		const rawBackendFetch = await load('service-key')

		await rawBackendFetch(new Request('http://backend.test/x'))

		expect(options()).toMatchObject({ cache: 'no-store' })
	})

	// covers: spec 0005 AC-18 (every backend call gives up after 5 seconds)
	describe('the time limit', () => {
		it('hands fetch a signal that gives up after 5 seconds', async () => {
			const timeout = vi.spyOn(AbortSignal, 'timeout')
			const rawBackendFetch = await load('service-key')

			await rawBackendFetch(new Request('http://backend.test/x'))

			expect(timeout).toHaveBeenCalledWith(5_000)
			expect(options()?.signal).toBeInstanceOf(AbortSignal)
		})

		it('answers the synthetic NETWORK_ERROR when the backend never answers, instead of waiting', async () => {
			vi.stubGlobal(
				'fetch',
				vi.fn(
					(_request: Request, init: RequestInit) =>
						new Promise((_resolve, reject) =>
							init.signal?.aborted
								? reject(init.signal.reason)
								: init.signal?.addEventListener('abort', () => reject(init.signal?.reason)),
						),
				),
			)
			// A signal that has already run out stands in for 5 seconds going by.
			vi.spyOn(AbortSignal, 'timeout').mockReturnValue(
				AbortSignal.abort(new DOMException('timed out', 'TimeoutError')),
			)

			const rawBackendFetch = await load('service-key')
			const response = await rawBackendFetch(
				new Request('http://backend.test/api/v1/auth/refresh', { method: 'POST' }),
			)

			expect(response.status).toBe(503)
			expect(await response.json()).toMatchObject({
				code: 'NETWORK_ERROR',
				endpoint: 'POST /api/v1/auth/refresh',
			})
		})

		it('also stops when the caller aborts first, without waiting for the limit', async () => {
			vi.stubGlobal(
				'fetch',
				vi.fn(
					(_request: Request, init: RequestInit) =>
						new Promise((_resolve, reject) =>
							init.signal?.aborted
								? reject(init.signal.reason)
								: init.signal?.addEventListener('abort', () => reject(init.signal?.reason)),
						),
				),
			)

			const rawBackendFetch = await load('service-key')
			const caller = new AbortController()
			const pending = rawBackendFetch(
				new Request('http://backend.test/x', { signal: caller.signal }),
			)

			caller.abort()

			expect((await pending).status).toBe(503)
		})
	})

	it('hands back the backend answer untouched', async () => {
		const rawBackendFetch = await load('service-key')
		const response = await rawBackendFetch(new Request('http://backend.test/x'))

		expect(await response.json()).toEqual({ message: 'ok' })
	})

	it('answers a network failure with a 503 that carries NETWORK_ERROR and the route, and does not throw', async () => {
		vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ECONNREFUSED')))

		const rawBackendFetch = await load('service-key')
		const response = await rawBackendFetch(
			new Request('http://backend.test/api/v1/auth/refresh', { method: 'POST' }),
		)
		const body = await response.json()

		expect(response.status).toBe(503)
		expect(body).toMatchObject({
			error: true,
			code: 'NETWORK_ERROR',
			statusCode: 503,
			endpoint: 'POST /api/v1/auth/refresh',
		})
	})

	it('does not put the service key, a token or the query string in the failure answer', async () => {
		vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ECONNREFUSED')))

		const rawBackendFetch = await load('service-key')
		const response = await rawBackendFetch(
			new Request('http://backend.test/api/v1/x?secret=1', {
				headers: { authorization: 'Bearer abc' },
			}),
		)
		const text = JSON.stringify(await response.json())

		expect(text).not.toContain('service-key')
		expect(text).not.toContain('Bearer')
		expect(text).not.toContain('secret=1')
	})
})
