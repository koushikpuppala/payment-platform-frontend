import 'server-only'
import { AUTH_UNAVAILABLE_HEADER } from 'constants/auth'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { readSessionCookies } from 'lib/session'
import { headers } from 'next/headers'
import { cache } from 'react'
import type { CurrentUserResult } from 'types/auth'

/**
 * Who is signed in, as one of three answers (spec 0005 AC-21). One `GET /api/v1/auth/me` per request however many
 * components ask (React `cache`).
 *
 * - `unavailable` when `proxy.ts` set `x-auth-unavailable` (it could not renew the session because the backend did
 *   not answer), checked before the cookies, so a missing access cookie cannot turn that into a sign out.
 * - `signedOut` for no access cookie, or a 401 from the backend (a revoked, expired or suspended session).
 * - `user` for a 200.
 * - `unavailable` for anything else (a network failure, a timeout, a 5xx, a 429, a 400, 403 or 404, an unreadable
 *   answer), logged with its code. The visitor stays signed in.
 *
 * A loader, not a server action, so it is not a public endpoint. It reads request data, so the component that calls
 * it sits behind `Suspense` (Cache Components).
 */
export const getCurrentUser = cache(async (): Promise<CurrentUserResult> => {
	if ((await headers()).get(AUTH_UNAVAILABLE_HEADER)) return { status: 'unavailable' }

	const { access } = await readSessionCookies()

	if (!access) return { status: 'signedOut' }

	const result = await call(api.GET('/api/v1/auth/me'))

	if (result.ok) return { status: 'user', user: result.result }

	if (result.code === 'UNAUTHORIZED') return { status: 'signedOut' }

	console.error('Could not read the current user', {
		code: result.code,
		requestId: result.requestId,
	})

	return { status: 'unavailable' }
})
