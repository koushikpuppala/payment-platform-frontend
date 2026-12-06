// covers: spec 0005 AC-21, AC-22 (best effort: it never throws, never blocks, never logs a secret)
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { endExistingSession } from './endExistingSession'

const cookie = vi.hoisted(() => ({ refresh: undefined as string | undefined }))

vi.mock('lib/session', () => ({ readSessionCookies: async () => ({ refresh: cookie.refresh }) }))
vi.mock('next/headers', () => ({
	cookies: async () => ({ get: () => undefined }),
	headers: async () => new Headers(),
}))

beforeEach(() => {
	cookie.refresh = 'the-refresh-token'
})
afterEach(() => {
	vi.unstubAllGlobals()
	vi.restoreAllMocks()
})

it('posts the refresh token to the logout route', async () => {
	vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ message: 'ok', result: null })))

	await endExistingSession()

	const request = vi.mocked(fetch).mock.calls[0]?.[0] as Request

	expect(new URL(request.url).pathname).toBe('/api/v1/auth/logout')
	expect(request.method).toBe('POST')
	expect(await request.json()).toEqual({ refreshToken: 'the-refresh-token' })
})

it('does nothing when the browser holds no session', async () => {
	cookie.refresh = undefined
	vi.stubGlobal('fetch', vi.fn())

	await endExistingSession()

	expect(fetch).not.toHaveBeenCalled()
})

it('logs the failure, and no token, when the backend cannot be reached, and does not throw', async () => {
	const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)

	vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ECONNREFUSED')))

	await expect(endExistingSession()).resolves.toBeUndefined()

	expect(log).toHaveBeenCalledTimes(1)
	expect(JSON.stringify(log.mock.calls)).toContain('NETWORK_ERROR')
	expect(JSON.stringify(log.mock.calls)).not.toContain('the-refresh-token')
})

it('logs a backend refusal too, and does not throw', async () => {
	const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)

	vi.stubGlobal(
		'fetch',
		vi
			.fn()
			.mockResolvedValue(
				Response.json(
					{ message: 'x', error: true, code: 'RATE_LIMITED', statusCode: 429 },
					{ status: 429 },
				),
			),
	)

	await expect(endExistingSession()).resolves.toBeUndefined()
	expect(JSON.stringify(log.mock.calls)).toContain('RATE_LIMITED')
})
