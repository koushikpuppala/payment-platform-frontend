'use server'

import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { messageForAuthCode } from 'lib/authMessages'
import { headers } from 'next/headers'
import type { AccountFormState } from 'types/account'
import { tokenFromReferer } from 'utils/tokenFromReferer'
import { verifyEmailSchema } from 'validations/account'

const text = (value: FormDataEntryValue | null): string => (typeof value === 'string' ? value : '')

/**
 * Verifies an email address from a mailed link (spec 0007 child 0002 AC-2, AC-11). It runs only when the person presses
 * the button on the page, never when the link is opened, so a mail scanner that fetches links cannot use the token up.
 */
export const verifyEmail = async (
	_previous: AccountFormState,
	formData: FormData,
): Promise<AccountFormState> => {
	const parsed = verifyEmailSchema.safeParse({
		token: text(formData.get('token')) || tokenFromReferer((await headers()).get('referer')),
	})

	if (!parsed.success)
		return {
			error: {
				code: 'TOKEN_INVALID',
				message: messageForAuthCode('TOKEN_INVALID', 'This link is not valid any more.'),
			},
		}

	const result = await call(api.POST('/api/v1/auth/verify-email', { body: parsed.data }))

	if (!result.ok)
		return {
			error: { code: result.code, message: messageForAuthCode(result.code, result.message) },
		}

	return { done: true }
}
