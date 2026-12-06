'use server'

import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { messageForAuthCode } from 'lib/authMessages'
import { headers } from 'next/headers'
import type { AccountFormState } from 'types/account'
import { tokenFromReferer } from 'utils/tokenFromReferer'
import { zodFieldErrors } from 'utils/zodErrors'
import { resetPasswordSchema } from 'validations/account'

const text = (value: FormDataEntryValue | null): string => (typeof value === 'string' ? value : '')

/**
 * Chooses a new password from a reset link (spec 0007 child 0002 AC-5, AC-11). The token comes from a hidden field and
 * goes to the backend only. It never appears in the state this returns, in a log line or in the address after the
 * action. It does not sign anyone in: the person signs in with the new password.
 */
export const resetPassword = async (
	_previous: AccountFormState,
	formData: FormData,
): Promise<AccountFormState> => {
	// Without JavaScript the hidden field is empty: the token is then read from the page the form came from.
	const token = text(formData.get('token')) || tokenFromReferer((await headers()).get('referer'))

	const parsed = resetPasswordSchema.safeParse({
		token,
		password: text(formData.get('password')),
		confirmPassword: text(formData.get('confirmPassword')),
	})

	if (!parsed.success) {
		// A missing or cut token is the same refusal as a used link, with the way to ask for a new one. The form shows no
		// error under a token field, so it must not stay a field error.
		if (parsed.error.issues.some(issue => issue.path[0] === 'token'))
			return {
				error: {
					code: 'TOKEN_INVALID',
					message: messageForAuthCode('TOKEN_INVALID', 'This link is not valid any more.'),
				},
			}

		return { fieldErrors: zodFieldErrors(parsed.error) }
	}

	const result = await call(
		api.POST('/api/v1/auth/reset-password', {
			body: { token: parsed.data.token, password: parsed.data.password },
		}),
	)

	if (!result.ok)
		return {
			error: { code: result.code, message: messageForAuthCode(result.code, result.message) },
		}

	return { done: true }
}
