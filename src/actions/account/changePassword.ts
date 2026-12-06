'use server'

import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { messageForAuthCode } from 'lib/authMessages'
import type { AccountFormState } from 'types/account'
import { zodFieldErrors } from 'utils/zodErrors'
import { changePasswordSchema } from 'validations/account'

const text = (value: FormDataEntryValue | null): string => (typeof value === 'string' ? value : '')

/**
 * Changes the signed in user's password (spec 0007 child 0002 AC-6, AC-11). The backend ends their other sessions and
 * keeps this one. Neither password is ever returned or echoed back into the form.
 */
export const changePassword = async (
	_previous: AccountFormState,
	formData: FormData,
): Promise<AccountFormState> => {
	const parsed = changePasswordSchema.safeParse({
		currentPassword: text(formData.get('currentPassword')),
		newPassword: text(formData.get('newPassword')),
		confirmPassword: text(formData.get('confirmPassword')),
	})

	if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) }

	const result = await call(
		api.POST('/api/v1/auth/change-password', {
			body: { currentPassword: parsed.data.currentPassword, newPassword: parsed.data.newPassword },
		}),
	)

	if (!result.ok)
		return {
			error: { code: result.code, message: messageForAuthCode(result.code, result.message) },
			fieldErrors:
				result.code === 'CURRENT_PASSWORD_WRONG'
					? { currentPassword: messageForAuthCode(result.code, result.message) }
					: undefined,
		}

	return { done: true }
}
