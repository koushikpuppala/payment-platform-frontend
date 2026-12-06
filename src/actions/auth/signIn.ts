'use server'

import { endExistingSession } from 'actions/auth/endExistingSession'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { messageForAuthCode } from 'lib/authMessages'
import { setSessionCookies } from 'lib/session'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import type { AuthFormState } from 'types/auth'
import { landingPathFor } from 'utils/landingPath'
import { nextFromReferer } from 'utils/nextFromReferer'
import { safeNextPath } from 'utils/safeNextPath'
import { zodFieldErrors } from 'utils/zodErrors'
import { signInSchema } from 'validations/auth'

const text = (value: FormDataEntryValue | null): string => (typeof value === 'string' ? value : '')

/**
 * Signs a visitor in (spec 0005 AC-3, AC-17, AC-20). Validates again with zod (every export here is a public
 * endpoint), calls the backend, puts the tokens in HttpOnly cookies and redirects. It never returns a token, and
 * never echoes the password. Written for `useActionState`, so the form also works with JavaScript off.
 */
export const signIn = async (
	_previous: AuthFormState,
	formData: FormData,
): Promise<AuthFormState> => {
	const email = text(formData.get('email'))
	const parsed = signInSchema.safeParse({ email, password: text(formData.get('password')) })

	if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error), values: { email } }

	const result = await call(api.POST('/api/v1/auth/login', { body: parsed.data }))

	if (!result.ok)
		return {
			error: { code: result.code, message: messageForAuthCode(result.code, result.message) },
			values: { email },
		}

	// A browser that already holds a session ends it first, so it does not stay live after someone signs in as
	// another user. After the backend accepted the credentials, so a mistyped password never signs anyone out.
	await endExistingSession()
	await setSessionCookies(result.result.tokens)

	// `redirect` works by throwing, so it stays outside any try block.
	// The hidden field when JavaScript ran, else the page the form was posted from (the no JavaScript fallback form).
	const next = text(formData.get('next')) || nextFromReferer((await headers()).get('referer'))

	redirect(safeNextPath(next) ?? landingPathFor(result.result.user.role))
}
