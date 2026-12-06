import {
	PASSWORD_MAX_LENGTH,
	PASSWORD_MIN_LENGTH,
	SIGN_IN_PASSWORD_MIN_LENGTH,
} from 'constants/auth'
import { email, password } from 'validations/auth'
import { z } from 'zod'

const newPassword = password(
	PASSWORD_MIN_LENGTH,
	PASSWORD_MAX_LENGTH,
	`Use at least ${PASSWORD_MIN_LENGTH} characters.`,
)

// A token is only checked for being present and not huge: the backend decides whether it is good.
const token = z.string().min(1).max(200)

export const forgotPasswordSchema = z.object({ email })

export const verifyEmailSchema = z.object({ token })

/** Reset: the token from the link, and a new password typed twice. */
export const resetPasswordSchema = z
	.object({ token, password: newPassword, confirmPassword: z.string() })
	.refine(value => value.password === value.confirmPassword, {
		path: ['confirmPassword'],
		message: 'The two passwords are not the same.',
	})

/** Change: the current password, and a new one typed twice. */
export const changePasswordSchema = z
	.object({
		currentPassword: password(
			SIGN_IN_PASSWORD_MIN_LENGTH,
			PASSWORD_MAX_LENGTH,
			'Enter your current password.',
		),
		newPassword,
		confirmPassword: z.string(),
	})
	.refine(value => value.newPassword === value.confirmPassword, {
		path: ['confirmPassword'],
		message: 'The two passwords are not the same.',
	})
