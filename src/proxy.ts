import {
	ACCESS_COOKIE,
	AUTH_UNAVAILABLE_HEADER,
	EARLY_REFRESH_SECONDS,
	PATHNAME_HEADER,
	REFRESH_COOKIE,
} from 'constants/auth'
import { ROUTES } from 'constants/routes'
import { refreshSession } from 'lib/refreshSession'
import { sharedRefresh } from 'lib/sharedRefresh'
import { type NextRequest, NextResponse } from 'next/server'
import type { SessionTokens } from 'types/auth'
import { withCookies } from 'utils/cookieHeader'
import { buildForwardedHeaders } from 'utils/forwardedHeaders'
import { isProtectedPath } from 'utils/isProtectedPath'
import { sessionCookieOptions } from 'utils/sessionCookieOptions'
import { readTokenExpiry } from 'utils/tokenExpiry'

const isProduction = () => process.env.NODE_ENV === 'production'

// True when the access token is missing, cannot be read, or has less than the early window left.
const needsRefresh = (access: string | undefined): boolean => {
	const exp = readTokenExpiry(access)

	return exp === null || exp * 1000 - Date.now() < EARLY_REFRESH_SECONDS * 1000
}

// True when the access token can still be read and has not expired. Only the clock is checked: the backend decides.
const accessStillValid = (access: string | undefined): boolean => {
	const exp = readTokenExpiry(access)

	return exp !== null && exp * 1000 > Date.now()
}

const setCookies = (response: NextResponse, tokens: SessionTokens) => {
	response.cookies.set(
		ACCESS_COOKIE,
		tokens.accessToken,
		sessionCookieOptions(tokens.accessTokenExpiresIn, isProduction()),
	)

	// A null refresh token is the backend's grace answer: the cookie already in place stays.
	if (tokens.refreshToken !== null)
		response.cookies.set(
			REFRESH_COOKIE,
			tokens.refreshToken,
			sessionCookieOptions(tokens.refreshTokenExpiresIn, isProduction()),
		)
}

const clearCookies = (response: NextResponse) => {
	for (const name of [ACCESS_COOKIE, REFRESH_COOKIE])
		response.cookies.set(name, '', sessionCookieOptions(0, isProduction()))
}

/**
 * Runs before every page and server action (spec 0005 AC-18, AC-19). Two jobs:
 *
 * 1. Keep a signed in visitor signed in. When there is a refresh cookie and the access cookie is missing or has
 *    under a minute left (read by decoding `exp`, never verified), it renews the tokens here, before anything
 *    renders. The new token reaches the page being rendered by rewriting the request `cookie` header, and the
 *    browser by `Set-Cookie`.
 * 2. Send a visitor with no session away from a protected area, and tell layouts which path is being rendered
 *    (`x-pathname`), because a layout cannot read the path itself.
 *
 * Who the user is and what they may see is still decided by the backend on every call and by the layouts. The
 * proxy never decides access: a copied cookie gets nothing the backend would not give it. Node runtime, so it keeps
 * a process memory of refreshes in `sharedRefresh`: a deployment with more than one Next server instance only
 * shares that within one instance, and the backend's grace window covers the rest.
 */
export const proxy = async (request: NextRequest): Promise<NextResponse> => {
	const { pathname, search } = request.nextUrl
	const pathAndQuery = `${pathname}${search}`
	// Headers the layouts trust are set here and nowhere else: whatever a browser sent under these names is dropped.
	const requestHeaders = new Headers(request.headers)

	requestHeaders.set(PATHNAME_HEADER, pathAndQuery)
	requestHeaders.delete(AUTH_UNAVAILABLE_HEADER)

	const proceed = () => NextResponse.next({ request: { headers: requestHeaders } })

	const toSignIn = (params: Record<string, string>) => {
		const url = new URL(ROUTES.signIn, request.url)

		for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value)

		return NextResponse.redirect(url)
	}

	const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value

	if (!refreshToken) {
		// A visitor with no session may not enter a protected area. An access cookie alone cannot be renewed, so
		// it does not count: the backend would refuse it as soon as it expires.
		return isProtectedPath(pathname) ? toSignIn({ next: pathAndQuery }) : proceed()
	}

	if (!needsRefresh(request.cookies.get(ACCESS_COOKIE)?.value)) return proceed()

	// The request that started the refresh gets the new refresh token. Any repeat gets an access token only (its
	// `refreshToken` is null), so the cookie it leaves alone is the old one, and the starter's response sets the new.
	const { outcome } = await sharedRefresh(refreshToken, () =>
		refreshSession(refreshToken, buildForwardedHeaders(request.headers)),
	)

	if (outcome.ok) {
		const { tokens } = outcome.result

		requestHeaders.set(
			'cookie',
			withCookies(request.headers.get('cookie'), {
				[ACCESS_COOKIE]: tokens.accessToken,
				...(tokens.refreshToken === null ? {} : { [REFRESH_COOKIE]: tokens.refreshToken }),
			}),
		)

		const response = proceed()

		setCookies(response, tokens)

		return response
	}

	switch (outcome.code) {
		case 'INVALID_REFRESH_TOKEN':
		case 'ACCOUNT_SUSPENDED': {
			const suspended = outcome.code === 'ACCOUNT_SUSPENDED'

			if (!isProtectedPath(pathname)) {
				// A page that is open to signed out visitors (sign in, register, forgot, reset, verify): drop the dead cookies
				// and show it. A redirect would loop on the sign in page, and would carry a mailed token into the address.
				requestHeaders.set(
					'cookie',
					withCookies(request.headers.get('cookie'), {}, [ACCESS_COOKIE, REFRESH_COOKIE]),
				)

				const response = proceed()

				clearCookies(response)

				return response
			}

			const response = toSignIn(suspended ? { reason: 'suspended' } : { next: pathAndQuery })

			clearCookies(response)

			return response
		}
		default:
			// The backend could not be reached, answered 5xx, or rate limited this address. The session is fine, so
			// the cookies stay. When the access token still works, the page renders as usual and the next request tries
			// the refresh again. Only when it is missing or expired do the layouts show a retry instead of a sign in page.
			if (!accessStillValid(request.cookies.get(ACCESS_COOKIE)?.value))
				requestHeaders.set(AUTH_UNAVAILABLE_HEADER, '1')

			return proceed()
	}
}

export const config = {
	// Everything except Next's own files, the health route (the Docker health check) and static files.
	matcher: ['/((?!_next/|api/health|.*\\.[A-Za-z0-9]+$).*)'],
}
