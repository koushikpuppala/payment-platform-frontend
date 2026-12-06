// covers: spec 0005 AC-18, AC-21 (one /auth/me per request; user, signed out or unavailable, never a guess)
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const request = vi.hoisted(() => ({
	access: undefined as string | undefined,
	headers: new Headers(),
}))

vi.mock('next/headers', () => ({
	cookies: async () => ({
		get: (name: string) =>
			name === 'pp_access' && request.access ? { value: request.access } : undefined,
	}),
	headers: async () => request.headers,
}))
// React's `cache` only dedupes inside a render. Outside one it must still call through, one call per await.
vi.mock('react', async importOriginal => ({
	...(await importOriginal<typeof import('react')>()),
	cache: <T>(fn: T) => fn,
}))

const { getCurrentUser } = await import('./getCurrentUser')

const USER = { id: 'u1', email: 'asha@example.com', role: 'customer', name: 'Asha' }
const answerError = (code: string, status: number) =>
	vi.stubGlobal(
		'fetch',
		vi
			.fn()
			.mockResolvedValue(
				Response.json({ message: 'no', error: true, code, statusCode: status }, { status }),
			),
	)

beforeEach(() => {
	request.access = 'access-token'
	request.headers = new Headers()
	vi.spyOn(console, 'error').mockImplementation(() => undefined)
})
afterEach(() => {
	vi.unstubAllGlobals()
	vi.restoreAllMocks()
})

describe('getCurrentUser', () => {
	it('asks the backend with the bearer and answers the user for a 200', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue(Response.json({ message: 'ok', result: USER })),
		)

		expect(await getCurrentUser()).toEqual({ status: 'user', user: USER })

		const sent = vi.mocked(fetch).mock.calls[0]?.[0] as Request

		expect(new URL(sent.url).pathname).toBe('/api/v1/auth/me')
		expect(sent.headers.get('authorization')).toBe('Bearer access-token')
	})

	it('answers signed out for no access cookie, without calling the backend', async () => {
		request.access = undefined
		vi.stubGlobal('fetch', vi.fn())

		expect(await getCurrentUser()).toEqual({ status: 'signedOut' })
		expect(fetch).not.toHaveBeenCalled()
	})

	it('answers signed out for a 401: a revoked, expired or suspended session', async () => {
		answerError('UNAUTHORIZED', 401)

		expect(await getCurrentUser()).toEqual({ status: 'signedOut' })
		expect(console.error).not.toHaveBeenCalled()
	})

	it.each([
		['a server error', 'INTERNAL_ERROR', 500],
		['the service not ready', 'SERVICE_UNAVAILABLE', 503],
		['a rate limit', 'RATE_LIMITED', 429],
		['a 400', 'BAD_REQUEST', 400],
		['a 403', 'FORBIDDEN', 403],
		['a 404', 'NOT_FOUND', 404],
	])(
		'answers unavailable, not signed out, for %s, and logs its code',
		async (_label, code, status) => {
			answerError(code, status)

			expect(await getCurrentUser()).toEqual({ status: 'unavailable' })
			expect(console.error).toHaveBeenCalledWith(
				'Could not read the current user',
				expect.objectContaining({ code }),
			)
		},
	)

	it('answers unavailable when the backend cannot be reached', async () => {
		vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ECONNREFUSED')))

		expect(await getCurrentUser()).toEqual({ status: 'unavailable' })
	})

	it('answers unavailable for a body it cannot read', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue(new Response('<html>bad gateway</html>', { status: 502 })),
		)

		expect(await getCurrentUser()).toEqual({ status: 'unavailable' })
	})

	it('logs the code and the request id only: no token, no cookie, no email', async () => {
		answerError('INTERNAL_ERROR', 500)

		await getCurrentUser()

		const text = JSON.stringify(vi.mocked(console.error).mock.calls)

		expect(text).not.toContain('access-token')
		expect(text).not.toContain('asha@example.com')
		expect(text).not.toMatch(/bearer/i)
	})
})

describe('when proxy.ts could not renew the session', () => {
	beforeEach(() => {
		request.headers = new Headers({ 'x-auth-unavailable': '1' })
	})

	it('answers unavailable before it looks at the cookies, even with no access cookie', async () => {
		request.access = undefined
		vi.stubGlobal('fetch', vi.fn())

		expect(await getCurrentUser()).toEqual({ status: 'unavailable' })
		expect(fetch).not.toHaveBeenCalled()
	})

	it('answers unavailable even with an access cookie, and does not call the backend', async () => {
		vi.stubGlobal('fetch', vi.fn())

		expect(await getCurrentUser()).toEqual({ status: 'unavailable' })
		expect(fetch).not.toHaveBeenCalled()
	})
})
