import type { FieldError } from 'types/apiResult'
import type { AuthFormState } from 'types/auth'

const FIELDS = ['name', 'email', 'password'] as const

/**
 * The messages of a backend `VALIDATION_FAILED` answer, placed under the form fields they name. The form checks the
 * same rules first, so this only shows when the two disagree. A field the form does not have is dropped, and the
 * first message of a field wins.
 */
export const backendFieldErrors = (
	errors: FieldError[] | undefined,
): AuthFormState['fieldErrors'] => {
	const found: NonNullable<AuthFormState['fieldErrors']> = {}

	for (const { field, message } of errors ?? [])
		for (const name of FIELDS) if (field === name && !(name in found)) found[name] = message

	return Object.keys(found).length ? found : undefined
}
