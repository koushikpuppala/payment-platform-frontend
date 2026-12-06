'use server'

import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { messageForAuthCode } from 'lib/authMessages'
import type { AccountFormState } from 'types/account'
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
	const parsed = resetPasswordSchema.safeParse({
		token: text(formData.get('token')),
		password: text(formData.get('password')),
		confirmPassword: text(formData.get('confirmPassword')),
	})

	if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) }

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
