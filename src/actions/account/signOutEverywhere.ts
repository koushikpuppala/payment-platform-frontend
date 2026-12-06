'use server'

import { ROUTES } from 'constants/routes'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { clearSessionCookies } from 'lib/session'
import { redirect } from 'next/navigation'
import type { AccountFormState } from 'types/account'

/**
 * Signs out of every device (spec 0007 child 0002 AC-7, AC-11). The backend ends every session, this browser's
 * included. Only when it says so are this browser's cookies cleared and the person sent to sign in. If the call
 * failed, nothing was revoked: the person stays signed in and is told, so they can try again instead of leaving
 * believing that someone else's session ended.
 */
export const signOutEverywhere = async (
	_previous: AccountFormState,
	_formData: FormData,
): Promise<AccountFormState> => {
	const result = await call(api.POST('/api/v1/auth/logout-all'))

	if (!result.ok)
		return {
			error: {
				code: result.code,
				message: 'We could not sign out your other devices. Try again.',
			},
		}

	await clearSessionCookies()

	// `redirect` works by throwing, so it stays outside any try block.
	redirect(ROUTES.signIn)
}
