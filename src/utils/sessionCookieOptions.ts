import type { SessionCookieOptions } from 'types/auth'

/**
 * The flags of both session cookies (spec 0005 AC-17): HttpOnly so browser scripts cannot read them, SameSite Lax,
 * the whole site, and Secure in production. `maxAge` is the backend's own count of seconds, never worked out from
 * this server's clock, so a clock that disagrees with the backend's cannot shorten or lengthen a cookie.
 * Used by server actions and by `proxy.ts`, so it is a plain function with no server only imports.
 */
export const sessionCookieOptions = (maxAge: number, secure: boolean): SessionCookieOptions => ({
	httpOnly: true,
	sameSite: 'lax',
	path: '/',
	secure,
	maxAge,
})
