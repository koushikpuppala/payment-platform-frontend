// covers: spec 0005 AC-17 (HttpOnly, SameSite Lax, Secure only when asked, Max-Age passed through)
import { expect, it } from 'vitest'
import { sessionCookieOptions } from './sessionCookieOptions'

it('builds HttpOnly, SameSite Lax, site wide cookies, Secure only when asked', () => {
	expect(sessionCookieOptions(60, false)).toEqual({
		httpOnly: true,
		sameSite: 'lax',
		path: '/',
		secure: false,
		maxAge: 60,
	})
	expect(sessionCookieOptions(60, true).secure).toBe(true)
})

it('passes the Max-Age through untouched, so only the backend count decides it', () => {
	expect(sessionCookieOptions(900, true).maxAge).toBe(900)
	expect(sessionCookieOptions(0, true).maxAge).toBe(0)
})
