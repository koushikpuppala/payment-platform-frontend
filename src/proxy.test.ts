// @vitest-environment node
// covers: spec 0005 AC-18, AC-19 (early refresh, header rewrite, failure rules, redirects, matcher)
import { NextRequest } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearSharedRefreshes } from 'lib/sharedRefresh'
import type { RefreshOutcome } from 'types/auth'
import { config, proxy } from './proxy'

const refresh = vi.hoisted(() => ({ refreshSession: vi.fn() }))

vi.mock('lib/refreshSession', () => refresh)

const NOW = Date.UTC(2026, 11, 5, 10, 0, 0)

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')
// An access token that expires `seconds` from the fixed test time. The signature is never checked by the proxy.
const accessIn = (seconds: number) =>
	`${encode({ alg: 'HS256' })}.${encode({ exp: Math.floor(NOW / 1000) + seconds })}.sig`

const NEW = {
	accessToken: 'new-access',
	accessTokenExpiresIn: 900,
	refreshToken: 'new-refresh',
	refreshTokenExpiresIn: 604_800,
}
const ok = (tokens = NEW): RefreshOutcome => ({ ok: true, result: { tokens }, message: 'ok' })
const fail = (code: string): RefreshOutcome =>
	({ ok: false, code, message: 'no' }) as RefreshOutcome

const requestFor = (
	path: string,
	cookies: Record<string, string> = {},
	headers: Record<string, string> = {},
) =>
	new NextRequest(`http://localhost:3000${path}`, {
		headers: {
			...(Object.keys(cookies).length
				? {
						cookie: Object.entries(cookies)
							.map(([name, value]) => `${name}=${value}`)
							.join('; '),
					}
				: {}),
			...headers,
		},
	})

// What the page being rendered will see: Next puts overridden request headers on the response under this prefix.
const seenByPage = (response: Response, name: string) =>
	response.headers.get(`x-middleware-request-${name}`)
const setCookieOf = (response: Response, name: string) =>
	response.headers.getSetCookie().find(line => line.startsWith(`${name}=`))
const redirectTo = (response: Response) => new URL(response.headers.get('location') ?? '')

beforeEach(() => {
	vi.useFakeTimers({ toFake: ['Date'] })
	vi.setSystemTime(NOW)
	refresh.refreshSession.mockReset()
	clearSharedRefreshes()
})
afterEach(() => {
	vi.useRealTimers()
	vi.unstubAllEnvs()
})

describe('with no refresh cookie', () => {
	it.each([
		'/invoices',
		'/invoices/42',
		'/payments',
		'/staff/payments',
		'/admin',
		'/admin/gateways',
	])('sends a visitor from %s to sign in, remembering the page', async path => {
		const response = await proxy(requestFor(`${path}?page=2`))

		expect(response.status).toBe(307)
		expect(redirectTo(response).pathname).toBe('/sign-in')
		expect(redirectTo(response).searchParams.get('next')).toBe(`${path}?page=2`)
	})

	it.each(['/', '/sign-in', '/register', '/design', '/invoicesx', '/staffing'])(
		'lets a visitor see %s, and tells the layouts the path',
		async path => {
			const response = await proxy(requestFor(path))

			expect(response.status).toBe(200)
			expect(response.headers.get('location')).toBeNull()
			expect(seenByPage(response, 'x-pathname')).toBe(path)
		},
	)

	it('does not count an access cookie alone: it cannot be renewed', async () => {
		const response = await proxy(requestFor('/invoices', { pp_access: accessIn(600) }))

		expect(response.status).toBe(307)
		expect(refresh.refreshSession).not.toHaveBeenCalled()
	})

	it('passes the path with its query to the layouts', async () => {
		const response = await proxy(requestFor('/design?tab=a'))

		expect(seenByPage(response, 'x-pathname')).toBe('/design?tab=a')
	})
})

describe('when the access token is still good', () => {
	it('does not refresh with more than a minute left', async () => {
		const response = await proxy(
			requestFor('/invoices', { pp_refresh: 'r1', pp_access: accessIn(61) }),
		)

		expect(refresh.refreshSession).not.toHaveBeenCalled()
		expect(response.status).toBe(200)
		expect(response.headers.getSetCookie()).toEqual([])
	})
})

describe('refreshing before the page renders', () => {
	it.each([
		['the access cookie is missing', {}],
		['the access token expires in 59 seconds', { pp_access: accessIn(59) }],
		['the access token has already expired', { pp_access: accessIn(-30) }],
		['the access token cannot be read', { pp_access: 'garbage' }],
	])('refreshes when %s', async (_label, extra) => {
		refresh.refreshSession.mockResolvedValue(ok())

		const response = await proxy(requestFor('/invoices', { pp_refresh: 'old-refresh', ...extra }))

		expect(refresh.refreshSession).toHaveBeenCalledTimes(1)
		expect(refresh.refreshSession.mock.calls[0]?.[0]).toBe('old-refresh')
		expect(response.status).toBe(200)
	})

	it('hands the new token to this very render, and sets both cookies for the browser', async () => {
		refresh.refreshSession.mockResolvedValue(ok())

		const response = await proxy(
			requestFor('/invoices', {
				other: 'keep',
				pp_refresh: 'old-refresh',
				pp_access: accessIn(10),
			}),
		)
		const cookieHeader = seenByPage(response, 'cookie') ?? ''

		expect(cookieHeader).toContain('pp_access=new-access')
		expect(cookieHeader).toContain('pp_refresh=new-refresh')
		expect(cookieHeader).toContain('other=keep')
		expect(cookieHeader).not.toContain('old-refresh')

		const access = setCookieOf(response, 'pp_access') ?? ''
		const refreshCookie = setCookieOf(response, 'pp_refresh') ?? ''

		expect(access).toMatch(/Max-Age=900/i)
		expect(refreshCookie).toMatch(/Max-Age=604800/i)

		for (const line of [access, refreshCookie]) {
			expect(line).toMatch(/HttpOnly/i)
			expect(line).toMatch(/SameSite=lax/i)
			expect(line).toMatch(/Path=\//i)
		}
	})

	it('takes the cookie lifetimes from the backend answer, not from its own clock', async () => {
		refresh.refreshSession.mockResolvedValue(
			ok({ ...NEW, accessTokenExpiresIn: 123, refreshTokenExpiresIn: 456 }),
		)

		const response = await proxy(requestFor('/invoices', { pp_refresh: 'old-refresh' }))

		expect(setCookieOf(response, 'pp_access')).toMatch(/Max-Age=123/i)
		expect(setCookieOf(response, 'pp_refresh')).toMatch(/Max-Age=456/i)
	})

	it('sets only the access cookie for the grace answer and leaves the refresh cookie as it is', async () => {
		refresh.refreshSession.mockResolvedValue(ok({ ...NEW, refreshToken: null as never }))

		const response = await proxy(requestFor('/invoices', { pp_refresh: 'kept-refresh' }))
		const cookieHeader = seenByPage(response, 'cookie') ?? ''

		expect(setCookieOf(response, 'pp_access')).toBeDefined()
		expect(setCookieOf(response, 'pp_refresh')).toBeUndefined()
		expect(cookieHeader).toContain('pp_refresh=kept-refresh')
		expect(cookieHeader).toContain('pp_access=new-access')
	})

	it('forwards the address the trusted proxy count points at, and the user agent, to the backend', async () => {
		vi.stubEnv('TRUSTED_PROXY_HOPS', '1')
		refresh.refreshSession.mockResolvedValue(ok())

		await proxy(
			requestFor(
				'/invoices',
				{ pp_refresh: 'old' },
				{ 'x-forwarded-for': '1.1.1.1, 198.51.100.7', 'user-agent': 'Browser/9.0' },
			),
		)

		expect(refresh.refreshSession.mock.calls[0]?.[1]).toMatchObject({
			'x-forwarded-for': '198.51.100.7',
			'x-client-user-agent': 'Browser/9.0',
		})
	})

	// covers: spec 0005 AC-23 (a browser cannot choose the address the rate limits count)
	it('forwards no address at all with 0 trusted proxies, whatever the browser wrote', async () => {
		vi.stubEnv('TRUSTED_PROXY_HOPS', '0')
		refresh.refreshSession.mockResolvedValue(ok())

		await proxy(
			requestFor(
				'/invoices',
				{ pp_refresh: 'old' },
				{ 'x-forwarded-for': '6.6.6.6, 198.51.100.7' },
			),
		)

		expect(refresh.refreshSession.mock.calls[0]?.[1]).not.toHaveProperty('x-forwarded-for')
	})

	it('runs one refresh for requests that arrive together with the same token', async () => {
		let finish: (outcome: RefreshOutcome) => void = () => undefined

		refresh.refreshSession.mockReturnValue(
			new Promise<RefreshOutcome>(resolve => (finish = resolve)),
		)

		const pending = Promise.all([
			proxy(requestFor('/invoices', { pp_refresh: 'same' })),
			proxy(requestFor('/invoices/1', { pp_refresh: 'same' })),
			proxy(requestFor('/payments', { pp_refresh: 'same' })),
		])

		await vi.waitFor(() => expect(refresh.refreshSession).toHaveBeenCalledTimes(1))
		finish(ok())

		const responses = await pending

		expect(refresh.refreshSession).toHaveBeenCalledTimes(1)

		for (const response of responses)
			expect(seenByPage(response, 'cookie')).toContain('pp_access=new-access')
	})

	// covers: spec 0005 AC-18 (a repeat never receives a new refresh token)
	it('gives the new refresh token to the request that started the refresh, and an access token only to the repeats', async () => {
		let finish: (outcome: RefreshOutcome) => void = () => undefined

		refresh.refreshSession.mockReturnValue(
			new Promise<RefreshOutcome>(resolve => (finish = resolve)),
		)

		const starter = proxy(requestFor('/invoices', { pp_refresh: 'same', keep: '1' }))
		const repeat = proxy(requestFor('/invoices/1', { pp_refresh: 'same', keep: '1' }))

		await vi.waitFor(() => expect(refresh.refreshSession).toHaveBeenCalledTimes(1))
		finish(ok())

		const [first, second] = await Promise.all([starter, repeat])

		expect(setCookieOf(first, 'pp_refresh')).toMatch(/Max-Age=604800/i)
		expect(seenByPage(first, 'cookie')).toContain('pp_refresh=new-refresh')

		expect(setCookieOf(second, 'pp_access')).toBeDefined()
		expect(setCookieOf(second, 'pp_refresh')).toBeUndefined()
		// The repeat renders with the new access token and the old refresh token still in its cookie header.
		expect(seenByPage(second, 'cookie')).toContain('pp_access=new-access')
		expect(seenByPage(second, 'cookie')).toContain('pp_refresh=same')
		expect(seenByPage(second, 'cookie')).not.toContain('new-refresh')
		expect(JSON.stringify(second.headers)).not.toContain('new-refresh')
	})

	it('gives a duplicate that arrives after the call finished, within the window, an access token only and no backend call', async () => {
		refresh.refreshSession.mockResolvedValue(ok())

		await proxy(requestFor('/invoices', { pp_refresh: 'old' }))

		const late = await proxy(requestFor('/invoices', { pp_refresh: 'old' }))

		expect(refresh.refreshSession).toHaveBeenCalledTimes(1)
		expect(setCookieOf(late, 'pp_access')).toBeDefined()
		expect(setCookieOf(late, 'pp_refresh')).toBeUndefined()
		expect(seenByPage(late, 'cookie')).not.toContain('new-refresh')
	})

	it('answers a late duplicate from the kept result and never sends the old token again', async () => {
		refresh.refreshSession.mockResolvedValue(ok())

		await proxy(requestFor('/invoices', { pp_refresh: 'old' }))
		vi.setSystemTime(NOW + 9_000)

		const late = await proxy(requestFor('/invoices', { pp_refresh: 'old' }))

		expect(refresh.refreshSession).toHaveBeenCalledTimes(1)
		expect(seenByPage(late, 'cookie')).toContain('pp_access=new-access')
	})
})

describe('when the refresh fails', () => {
	it('clears both cookies and sends the visitor to sign in, remembering the page, on INVALID_REFRESH_TOKEN', async () => {
		refresh.refreshSession.mockResolvedValue(fail('INVALID_REFRESH_TOKEN'))

		const response = await proxy(requestFor('/invoices/7?tab=open', { pp_refresh: 'dead' }))

		expect(response.status).toBe(307)
		expect(redirectTo(response).pathname).toBe('/sign-in')
		expect(redirectTo(response).searchParams.get('next')).toBe('/invoices/7?tab=open')
		expect(setCookieOf(response, 'pp_access')).toMatch(/Max-Age=0/i)
		expect(setCookieOf(response, 'pp_refresh')).toMatch(/Max-Age=0/i)
	})

	it('clears both cookies and says the account is suspended on ACCOUNT_SUSPENDED, with no next page', async () => {
		refresh.refreshSession.mockResolvedValue(fail('ACCOUNT_SUSPENDED'))

		const response = await proxy(requestFor('/invoices', { pp_refresh: 'suspended' }))

		expect(redirectTo(response).pathname).toBe('/sign-in')
		expect(redirectTo(response).searchParams.get('reason')).toBe('suspended')
		expect(redirectTo(response).searchParams.has('next')).toBe(false)
		expect(setCookieOf(response, 'pp_access')).toMatch(/Max-Age=0/i)
		expect(setCookieOf(response, 'pp_refresh')).toMatch(/Max-Age=0/i)
	})

	it.each(['/sign-in', '/register'])(
		'on %s it clears the dead cookies and shows the page, instead of redirecting to itself',
		async path => {
			refresh.refreshSession.mockResolvedValue(fail('INVALID_REFRESH_TOKEN'))

			const response = await proxy(
				requestFor(path, { pp_refresh: 'dead', pp_access: 'x', keep: '1' }),
			)

			expect(response.status).toBe(200)
			expect(response.headers.get('location')).toBeNull()
			expect(setCookieOf(response, 'pp_refresh')).toMatch(/Max-Age=0/i)
			expect(seenByPage(response, 'cookie')).toBe('keep=1')
		},
	)

	it.each(['/forgot-password', '/reset-password', '/verify-email'])(
		'on %s it clears the dead cookies and shows the page, so a mailed token never goes into a sign in address',
		async path => {
			refresh.refreshSession.mockResolvedValue(fail('INVALID_REFRESH_TOKEN'))

			const response = await proxy(requestFor(`${path}?token=abc`, { pp_refresh: 'dead' }))

			expect(response.status).toBe(200)
			expect(response.headers.get('location')).toBeNull()
			expect(setCookieOf(response, 'pp_refresh')).toMatch(/Max-Age=0/i)
		},
	)

	it('does not mark the request unavailable when the refresh failed but the access token still works', async () => {
		refresh.refreshSession.mockResolvedValue(fail('NETWORK_ERROR'))

		const response = await proxy(
			requestFor('/invoices', { pp_refresh: 'fine', pp_access: accessIn(30) }),
		)

		expect(response.status).toBe(200)
		expect(seenByPage(response, 'x-auth-unavailable')).toBeNull()
		expect(response.headers.getSetCookie()).toEqual([])
	})

	it('marks the request unavailable when the refresh failed and the access token has expired', async () => {
		refresh.refreshSession.mockResolvedValue(fail('NETWORK_ERROR'))

		const response = await proxy(
			requestFor('/invoices', { pp_refresh: 'fine', pp_access: accessIn(-5) }),
		)

		expect(seenByPage(response, 'x-auth-unavailable')).toBe('1')
	})

	it.each([
		['NETWORK_ERROR', 'the backend cannot be reached'],
		['INTERNAL_ERROR', 'the backend answers 5xx'],
		['SERVICE_UNAVAILABLE', 'the backend is not ready'],
		['RATE_LIMITED', 'the address is rate limited'],
	])('keeps the cookies and marks the request unavailable on %s (%s)', async code => {
		refresh.refreshSession.mockResolvedValue(fail(code))

		const response = await proxy(requestFor('/invoices', { pp_refresh: 'fine' }))

		expect(response.status).toBe(200)
		expect(response.headers.getSetCookie()).toEqual([])
		expect(seenByPage(response, 'x-auth-unavailable')).toBe('1')
	})

	it('tries again on the next request after a transient failure', async () => {
		refresh.refreshSession.mockResolvedValueOnce(fail('NETWORK_ERROR')).mockResolvedValueOnce(ok())

		await proxy(requestFor('/invoices', { pp_refresh: 'fine' }))

		const second = await proxy(requestFor('/invoices', { pp_refresh: 'fine' }))

		expect(refresh.refreshSession).toHaveBeenCalledTimes(2)
		expect(seenByPage(second, 'cookie')).toContain('pp_access=new-access')
	})
})

describe('headers a browser must not be able to set', () => {
	it('overwrites x-pathname with the real path', async () => {
		const response = await proxy(requestFor('/design', {}, { 'x-pathname': '/admin' }))

		expect(seenByPage(response, 'x-pathname')).toBe('/design')
	})

	it('drops a browser sent x-auth-unavailable when nothing failed', async () => {
		const response = await proxy(requestFor('/design', {}, { 'x-auth-unavailable': '1' }))
		const kept = (response.headers.get('x-middleware-override-headers') ?? '').split(',')

		expect(kept).not.toContain('x-auth-unavailable')
		expect(seenByPage(response, 'x-auth-unavailable')).toBeNull()
	})
})

describe('matcher', () => {
	const [pattern] = config.matcher
	const matches = (path: string) => new RegExp(`^${pattern}$`).test(path)

	it.each([
		'/',
		'/invoices',
		'/invoices/42',
		'/sign-in',
		'/register',
		'/admin/gateways',
		'/design/table',
	])('runs on %s', path => expect(matches(path)).toBe(true))

	it.each([
		'/_next/static/chunks/main.js',
		'/_next/image',
		'/api/health',
		'/api/health/ready',
		'/favicon.ico',
		'/logo.png',
		'/fonts/inter.woff2',
	])('skips %s', path => expect(matches(path)).toBe(false))
})
