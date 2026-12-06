import 'server-only'
import { ACCESS_COOKIE, REFRESH_COOKIE } from 'constants/auth'
import { cookies } from 'next/headers'
import type { SessionCookieValues, SessionTokens } from 'types/auth'
import { sessionCookieOptions } from 'utils/sessionCookieOptions'

const isProduction = () => process.env.NODE_ENV === 'production'

/**
 * Stores the tokens of a register, sign in or refresh answer. A `null` refresh token is the backend's grace
 * answer: only the access token is new, and the refresh cookie already in place is kept.
 */
export const setSessionCookies = async (tokens: SessionTokens): Promise<void> => {
	const store = await cookies()

	store.set(
		ACCESS_COOKIE,
		tokens.accessToken,
		sessionCookieOptions(tokens.accessTokenExpiresIn, isProduction()),
	)

	if (tokens.refreshToken !== null)
		store.set(
			REFRESH_COOKIE,
			tokens.refreshToken,
			sessionCookieOptions(tokens.refreshTokenExpiresIn, isProduction()),
		)
}

/** Removes both cookies, with the flags they were set with so the browser matches them. */
export const clearSessionCookies = async (): Promise<void> => {
	const store = await cookies()

	for (const name of [ACCESS_COOKIE, REFRESH_COOKIE])
		store.set(name, '', sessionCookieOptions(0, isProduction()))
}

/** The raw cookie values, or undefined. Read only inside a request, behind `Suspense` (it is request data). */
export const readSessionCookies = async (): Promise<SessionCookieValues> => {
	const store = await cookies()

	return { access: store.get(ACCESS_COOKIE)?.value, refresh: store.get(REFRESH_COOKIE)?.value }
}
