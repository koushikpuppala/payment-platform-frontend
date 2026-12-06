import {
	EMAIL_MAX_LENGTH,
	NAME_MAX_LENGTH,
	PASSWORD_MAX_LENGTH,
	PASSWORD_MIN_LENGTH,
	SIGN_IN_PASSWORD_MIN_LENGTH,
} from 'constants/auth'
import { z } from 'zod'
import { codePointLength } from 'utils/codePointLength'

// Trimmed and lowercased like the backend does, so the same address is one address everywhere.
export const email = z
	.string()
	.trim()
	.toLowerCase()
	.min(1, 'Enter your email address.')
	.max(EMAIL_MAX_LENGTH, `Use at most ${EMAIL_MAX_LENGTH} characters.`)
	.pipe(z.email('Enter a valid email address.'))

// A password is never trimmed. Its length counts Unicode code points, the same way the backend counts it.
export const password = (min: number, max: number, tooShort: string) =>
	z
		.string()
		.refine(value => codePointLength(value) >= min, tooShort)
		.refine(value => codePointLength(value) <= max, `Use at most ${max} characters.`)

/** Sign in takes any password of 1 to 128 characters: the 12 character minimum is a register rule only. */
export const signInSchema = z.object({
	email,
	password: password(SIGN_IN_PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH, 'Enter your password.'),
})

// Trimmed, 1 to 100 characters, like the backend.
const name = z
	.string()
	.trim()
	.min(1, 'Enter your name.')
	.max(NAME_MAX_LENGTH, `Use at most ${NAME_MAX_LENGTH} characters.`)

/** Register: a name, an email and a password of 12 to 128 characters, with no composition rules. */
export const registerSchema = z.object({
	name,
	email,
	password: password(
		PASSWORD_MIN_LENGTH,
		PASSWORD_MAX_LENGTH,
		`Use at least ${PASSWORD_MIN_LENGTH} characters.`,
	),
})
