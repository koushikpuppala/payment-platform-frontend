import 'server-only'
import { getCurrentUser } from 'actions/auth/getCurrentUser'
import { PATHNAME_HEADER } from 'constants/auth'
import { ROUTES } from 'constants/routes'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import type { CurrentUser } from 'types/auth'

/**
 * The signed in user for a protected page, as the page's first step (spec 0005 AC-19).
 *
 * - A user: returned.
 * - Signed out (a revoked or suspended session whose cookies are still there): redirects to
 *   `/sign-in?next=<path>`, with the path from the `x-pathname` header `proxy.ts` sets. With no such header (the
 *   matcher skipped the path) it redirects to plain `/sign-in`. The sign in page checks `next` again.
 * - Unavailable: returns null, and the page draws `SessionUnavailable`. The visitor is still signed in.
 *
 * The check lives in the page, not the layout, because a layout does not run again on a soft navigation and does not
 * stop the page below it from running. Types make the null case hard to forget:
 * `const user = await requireUser(); if (!user) return <SessionUnavailable />`.
 * The data layer repeats the check where data is read, with the rows that read data. The backend stays the authority.
 */
export const requireUser = async (): Promise<CurrentUser | null> => {
	const result = await getCurrentUser()

	if (result.status === 'user') return result.user

	if (result.status === 'unavailable') return null

	const path = (await headers()).get(PATHNAME_HEADER)

	// `redirect` works by throwing, so nothing after it runs.
	redirect(path ? `${ROUTES.signIn}?next=${encodeURIComponent(path)}` : ROUTES.signIn)
}
