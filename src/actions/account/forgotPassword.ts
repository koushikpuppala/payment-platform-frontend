'use server'

import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { messageForAuthCode } from 'lib/authMessages'
import type { AccountFormState } from 'types/account'
import { zodFieldErrors } from 'utils/zodErrors'
import { forgotPasswordSchema } from 'validations/account'

const text = (value: FormDataEntryValue | null): string => (typeof value === 'string' ? value : '')

/**
 * Asks for a password reset mail (spec 0007 child 0002 AC-4, AC-11). The answer is the same for every address that
 * is well formed, so the page never says whether an account exists. Validates again (every export here is a public
 * endpoint) and works without JavaScript.
 */
export const forgotPassword = async (
	_previous: AccountFormState,
	formData: FormData,
): Promise<AccountFormState> => {
	const parsed = forgotPasswordSchema.safeParse({ email: text(formData.get('email')) })

	if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) }

	const result = await call(api.POST('/api/v1/auth/forgot-password', { body: parsed.data }))

	if (!result.ok)
		return {
			error: { code: result.code, message: messageForAuthCode(result.code, result.message) },
		}

	return { done: true }
}
