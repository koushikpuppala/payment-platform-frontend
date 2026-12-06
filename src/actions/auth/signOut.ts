'use server'

import { endExistingSession } from 'actions/auth/endExistingSession'
import { ROUTES } from 'constants/routes'
import { clearSessionCookies } from 'lib/session'
import { redirect } from 'next/navigation'

/**
 * Signs out (spec 0005 AC-21). Ends the session on the backend as far as it can, always clears both cookies, and
 * always redirects to the sign in page. If the backend cannot be reached the failure is logged and the browser is
 * signed out anyway: the person asked to leave, and the session ends by itself at its idle expiry.
 * Needs no check of who is calling: all it can do is sign out the browser that asked.
 */
export const signOut = async (): Promise<void> => {
	await endExistingSession()
	await clearSessionCookies()

	// `redirect` works by throwing, so it stays outside any try block.
	redirect(ROUTES.signIn)
}
