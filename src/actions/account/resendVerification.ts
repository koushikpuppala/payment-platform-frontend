'use server'

import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { messageForAuthCode } from 'lib/authMessages'
import type { AccountFormState } from 'types/account'

/**
 * Sends the verification mail again to the signed in user (spec 0007 child 0002 AC-3, AC-11). It takes no input: the
 * backend knows who is calling from the session cookie.
 */
export const resendVerification = async (
	_previous: AccountFormState,
): Promise<AccountFormState> => {
	const result = await call(api.POST('/api/v1/auth/verify-email/resend'))

	if (!result.ok)
		return {
			error: { code: result.code, message: messageForAuthCode(result.code, result.message) },
		}

	return { done: true }
}
