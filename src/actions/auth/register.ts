'use server'

import { endExistingSession } from 'actions/auth/endExistingSession'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { messageForAuthCode } from 'lib/authMessages'
import { setSessionCookies } from 'lib/session'
import { redirect } from 'next/navigation'
import type { AuthFormState } from 'types/auth'
import { backendFieldErrors } from 'utils/backendFieldErrors'
import { landingPathFor } from 'utils/landingPath'
import { zodFieldErrors } from 'utils/zodErrors'
import { registerSchema } from 'validations/auth'

const text = (value: FormDataEntryValue | null): string => (typeof value === 'string' ? value : '')

/**
 * Registers a customer and signs them in (spec 0005 AC-1, AC-17, AC-20, AC-22). Validates again with zod (every
 * export here is a public endpoint), calls the backend, ends any session this browser already holds, puts the new
 * tokens in HttpOnly cookies and redirects. The body carries no role: the backend only ever makes a customer.
 * It never returns a token, and never echoes the password.
 */
export const register = async (
	_previous: AuthFormState,
	formData: FormData,
): Promise<AuthFormState> => {
	const values = { name: text(formData.get('name')), email: text(formData.get('email')) }
	const parsed = registerSchema.safeParse({ ...values, password: text(formData.get('password')) })

	if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error), values }

	const result = await call(api.POST('/api/v1/auth/register', { body: parsed.data }))

	if (!result.ok)
		return {
			error: { code: result.code, message: messageForAuthCode(result.code, result.message) },
			fieldErrors:
				result.code === 'VALIDATION_FAILED' ? backendFieldErrors(result.errors) : undefined,
			values,
		}

	// A browser that already holds a session ends it first, so it does not stay live under the new account.
	await endExistingSession()
	await setSessionCookies(result.result.tokens)

	// `redirect` works by throwing, so it stays outside any try block.
	redirect(landingPathFor(result.result.user.role))
}
