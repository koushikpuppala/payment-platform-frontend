import type { ZodError } from 'zod'
import type { FormErrors } from 'types/form'

/** Turns a zod error into `{ fieldName: 'first message' }` for the form to show. */
export const zodFieldErrors = <T>(error: ZodError): FormErrors<T> => {
	const errors: Record<string, string> = {}

	for (const issue of error.issues) {
		const field = String(issue.path[0] ?? '')

		if (field && !(field in errors)) errors[field] = issue.message
	}

	return errors as FormErrors<T>
}
