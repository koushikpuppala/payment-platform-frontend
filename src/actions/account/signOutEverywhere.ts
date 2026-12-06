'use server'

import { ROUTES } from 'constants/routes'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { clearSessionCookies } from 'lib/session'
import { redirect } from 'next/navigation'

/**
 * Signs out of every device (spec 0007 child 0002 AC-7, AC-11). The backend ends every session, this browser's included.
 * Whatever the backend answers, this browser's cookies are cleared and it goes to sign in: the person asked to leave.
 */
export const signOutEverywhere = async (): Promise<void> => {
	await call(api.POST('/api/v1/auth/logout-all'))
	await clearSessionCookies()

	// `redirect` works by throwing, so it stays outside any try block.
	redirect(ROUTES.signIn)
}
