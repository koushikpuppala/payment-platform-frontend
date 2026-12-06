// covers: spec 0005 AC-18 (refreshSession adds no bearer, reads no cookies, sends the token in the body)
import { afterEach, expect, it, vi } from 'vitest'
import { refreshSession } from './refreshSession'

const readCookies = vi.hoisted(() => vi.fn())

vi.mock('next/headers', () => ({ cookies: readCookies, headers: readCookies }))

afterEach(() => vi.unstubAllGlobals())

const TOKENS = {
	accessToken: 'new-access',
	accessTokenExpiresIn: 900,
	refreshToken: 'new-refresh',
	refreshTokenExpiresIn: 604_800,
}

const sentRequest = () => vi.mocked(fetch).mock.calls[0]?.[0] as Request

it('posts the token in the body to the refresh route and returns the tokens', async () => {
	vi.stubGlobal(
		'fetch',
		vi.fn().mockResolvedValue(Response.json({ message: 'ok', result: { tokens: TOKENS } })),
	)

	const outcome = await refreshSession('old-token', { 'x-request-id': 'req_ABCDEFGH' })

	expect(outcome).toMatchObject({ ok: true, result: { tokens: TOKENS } })
	expect(sentRequest().method).toBe('POST')
	expect(new URL(sentRequest().url).pathname).toBe('/api/v1/auth/refresh')
	expect(await sentRequest().json()).toEqual({ refreshToken: 'old-token' })
})

it('adds no bearer, never reads cookies() or headers(), and forwards the headers it is given', async () => {
	vi.stubGlobal(
		'fetch',
		vi.fn().mockResolvedValue(Response.json({ message: 'ok', result: { tokens: TOKENS } })),
	)

	await refreshSession('old-token', {
		'x-request-id': 'req_ABCDEFGH',
		'x-forwarded-for': '198.51.100.7',
	})

	expect(readCookies).not.toHaveBeenCalled()
	expect(sentRequest().headers.has('authorization')).toBe(false)
	expect(sentRequest().headers.get('x-request-id')).toBe('req_ABCDEFGH')
	expect(sentRequest().headers.get('x-forwarded-for')).toBe('198.51.100.7')
	expect(sentRequest().headers.has('cookie')).toBe(false)
})

it('returns the backend refusal as a result, never throws', async () => {
	vi.stubGlobal(
		'fetch',
		vi
			.fn()
			.mockResolvedValue(
				Response.json(
					{ message: 'ended', error: true, code: 'INVALID_REFRESH_TOKEN', statusCode: 401 },
					{ status: 401 },
				),
			),
	)

	expect(await refreshSession('old-token', {})).toMatchObject({
		ok: false,
		code: 'INVALID_REFRESH_TOKEN',
	})
})

it('returns NETWORK_ERROR when the backend cannot be reached', async () => {
	vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ECONNREFUSED')))

	expect(await refreshSession('old-token', {})).toMatchObject({ ok: false, code: 'NETWORK_ERROR' })
})
